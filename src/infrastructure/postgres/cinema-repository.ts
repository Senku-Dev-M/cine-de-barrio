import type { Pool, PoolClient } from "pg";
import type { CinemaRepository } from "../../application/ports";
import type { CancelResult, Genre, ReserveResult, Screening, ScreeningFilters } from "../../domain/cinema";

interface ScreeningRow {
  id: string;
  slug: string;
  starts_at: Date;
  has_started: boolean;
  capacity: number;
  remaining_seats: number;
  movie_slug: string;
  title: string;
  genre: Genre;
  synopsis: string;
  director: string;
  duration_minutes: number;
  year: number;
  poster_path: string;
}

const screenings = `
  select s.id, s.slug, s.starts_at, s.capacity,
    s.starts_at <= statement_timestamp() as has_started,
    cine.remaining_seats(s.id) as remaining_seats,
    m.slug as movie_slug, m.title, m.genre, m.synopsis, m.director,
    m.duration_minutes, m.year, m.poster_path
  from cine.screenings s
  join cine.movies m on m.id = s.movie_id
`;

function toScreening(row: ScreeningRow): Screening {
  return {
    id: row.id,
    slug: row.slug,
    startsAt: row.starts_at,
    hasStarted: row.has_started,
    capacity: row.capacity,
    remainingSeats: row.remaining_seats,
    movie: {
      slug: row.movie_slug,
      title: row.title,
      genre: row.genre,
      synopsis: row.synopsis,
      director: row.director,
      durationMinutes: row.duration_minutes,
      year: row.year,
      posterPath: row.poster_path,
    },
  };
}

export class PostgresCinemaRepository implements CinemaRepository {
  constructor(private readonly pool: Pool) {}

  async listScreenings({ date, genre }: ScreeningFilters): Promise<Screening[]> {
    const result = await this.pool.query<ScreeningRow>(
      screenings + `
        where s.starts_at > statement_timestamp()
          and ($1::date is null or (
            s.starts_at >= ($1::date::timestamp at time zone 'America/La_Paz')
            and s.starts_at < (($1::date + 1)::timestamp at time zone 'America/La_Paz')
          ))
          and ($2::text is null or m.genre = $2)
        order by s.starts_at, s.id
      `,
      [date ?? null, genre ?? null],
    );
    return result.rows.map(toScreening);
  }

  async findScreening(slug: string): Promise<Screening | null> {
    const result = await this.pool.query<ScreeningRow>(screenings + " where s.slug = $1", [slug]);
    return result.rows[0] ? toScreening(result.rows[0]) : null;
  }

  listReservations(guestHash: string): Promise<Screening[]> {
    return this.asGuest(guestHash, async (client) => {
      const result = await client.query<ScreeningRow>(
        screenings + `
          join cine.reservations r on r.screening_id = s.id and r.guest_hash = $1
          order by s.starts_at, s.id
        `,
        [guestHash],
      );
      return result.rows.map(toScreening);
    });
  }

  reserve(screeningId: string, guestHash: string): Promise<ReserveResult> {
    return this.asGuest(guestHash, async (client) => {
      await this.lockScreening(client, screeningId);

      const { rows: [screening] } = await client.query<{
        started: boolean;
        already_reserved: boolean;
        remaining_seats: number;
      }>(
        `select s.starts_at <= clock_timestamp() as started,
            exists (
              select 1 from cine.reservations where screening_id = s.id and guest_hash = $2
            ) as already_reserved,
            cine.remaining_seats(s.id) as remaining_seats
          from cine.screenings s where s.id = $1`,
        [screeningId, guestHash],
      );

      if (!screening) return "not_found";
      if (screening.started) return "started";
      if (screening.already_reserved) return "already_reserved";
      if (screening.remaining_seats <= 0) return "sold_out";

      await client.query(
        "insert into cine.reservations (screening_id, guest_hash) values ($1, $2)",
        [screeningId, guestHash],
      );
      return "reserved";
    });
  }

  cancel(screeningId: string, guestHash: string): Promise<CancelResult> {
    return this.asGuest(guestHash, async (client) => {
      await this.lockScreening(client, screeningId);

      const screening = await client.query("select 1 from cine.screenings where id = $1", [screeningId]);
      if (!screening.rowCount) return "not_found";

      const result = await client.query(
        "delete from cine.reservations where screening_id = $1 and guest_hash = $2",
        [screeningId, guestHash],
      );
      return result.rowCount ? "cancelled" : "not_reserved";
    });
  }

  private async lockScreening(client: PoolClient, screeningId: string) {
    // Canonicalize the UUID before hashing so alternative input casing shares the same lock.
    await client.query("select pg_advisory_xact_lock(hashtextextended($1::uuid::text, 0))", [screeningId]);
  }

  private async asGuest<T>(guestHash: string, work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    let reusable = false;
    try {
      await client.query("begin");
      await client.query("select set_config('cine.guest_hash', $1, true)", [guestHash]);
      const result = await work(client);
      await client.query("commit");
      reusable = true;
      return result;
    } catch (error) {
      try {
        await client.query("rollback");
        reusable = true;
      } catch {
        // Drop a connection that could not be restored to an idle transaction state.
      }
      throw error;
    } finally {
      client.release(!reusable);
    }
  }
}
