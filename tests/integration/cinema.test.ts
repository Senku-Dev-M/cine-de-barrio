import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PostgresCinemaRepository } from "../../src/infrastructure/postgres/cinema-repository";
import { createMovie, createScreening, daysFromNow, localDay, openTestDatabase, removeMovies } from "../fixtures/postgres";

const alice = "a".repeat(64);
const bob = "b".repeat(64);

describe("repositorio de cine con PostgreSQL", () => {
  const admin = openTestDatabase("DATABASE_ADMIN_URL");
  const app = openTestDatabase("DATABASE_URL", 4);
  const repository = new PostgresCinemaRepository(app);
  const movieIds: string[] = [];
  let movieId: string;
  let suspenseId: string;

  beforeAll(async () => {
    movieId = await createMovie(admin, "cine-test-drama", "Drama de prueba", "Drama");
    movieIds.push(movieId);
    suspenseId = await createMovie(admin, "cine-test-suspenso", "Suspenso de prueba", "Suspenso");
    movieIds.push(suspenseId);
  });

  afterAll(async () => {
    try {
      await removeMovies(admin, movieIds);
    } finally {
      await Promise.all([admin.end(), app.end()]);
    }
  });

  it("CB-01 filtra por fecha de La Paz y género y excluye funciones iniciadas", async () => {
    const day = localDay(daysFromNow(5));
    const previousLocalDay = await createScreening(admin, movieId, {
      capacity: 4, startsAt: new Date(`${day}T03:59:59.000Z`),
    });
    const midnight = await createScreening(admin, movieId, {
      capacity: 4, startsAt: new Date(`${day}T04:00:00.000Z`),
    });
    const suspense = await createScreening(admin, suspenseId, {
      capacity: 4, startsAt: new Date(`${day}T04:00:00.000Z`),
    });
    const past = await createScreening(admin, movieId, { capacity: 4, startsAt: daysFromNow(-1) });

    const visible = (await repository.listScreenings({ date: day, genre: "Drama" })).map(({ id }) => id);
    expect(visible).toContain(midnight.id);
    expect(visible).not.toContain(previousLocalDay.id);
    expect(visible).not.toContain(suspense.id);
    expect((await repository.listScreenings({})).map(({ id }) => id)).not.toContain(past.id);
  });

  it("CB-03 aisla lectura y cancelación aunque las solicitudes reutilicen conexiones", async () => {
    const screening = await createScreening(admin, movieId, { capacity: 2, startsAt: daysFromNow(3) });
    await expect(repository.reserve(screening.id, alice)).resolves.toBe("reserved");

    const [mine, theirs] = await Promise.all([
      repository.listReservations(alice),
      repository.listReservations(bob),
    ]);
    expect(mine.map(({ id }) => id)).toContain(screening.id);
    expect(theirs.map(({ id }) => id)).not.toContain(screening.id);
    await expect(repository.cancel(screening.id, bob)).resolves.toBe("not_reserved");
    expect(await repository.findScreening(screening.slug)).toMatchObject({ remainingSeats: 1 });

    const { rows } = await app.query("SELECT id FROM cine.reservations WHERE screening_id = $1", [screening.id]);
    expect(rows).toHaveLength(0);
  });

  it("CB-04 mantiene una única reserva al repetir y no libera dos veces", async () => {
    const screening = await createScreening(admin, movieId, { capacity: 2, startsAt: daysFromNow(3) });
    const reservations = await Promise.all([
      repository.reserve(screening.id, alice),
      repository.reserve(screening.id, alice),
    ]);
    expect(reservations.sort()).toEqual(["already_reserved", "reserved"]);
    expect(await repository.findScreening(screening.slug)).toMatchObject({ remainingSeats: 1 });

    const cancellations = await Promise.all([
      repository.cancel(screening.id, alice),
      repository.cancel(screening.id, alice),
    ]);
    expect(cancellations.sort()).toEqual(["cancelled", "not_reserved"]);
    expect(await repository.findScreening(screening.slug)).toMatchObject({ remainingSeats: 2 });
  });

  it("CB-04 acepta exactamente una reserva concurrente por el último cupo", async () => {
    const screening = await createScreening(admin, movieId, { capacity: 1, startsAt: daysFromNow(3) });
    const lock = await admin.connect();
    let reservationResults = Promise.resolve<string[]>([]);
    try {
      await lock.query("BEGIN");
      await lock.query("SELECT pg_advisory_xact_lock(hashtextextended($1::uuid::text, 0))", [screening.id]);
      reservationResults = Promise.all([
        repository.reserve(screening.id, alice),
        repository.reserve(screening.id.toUpperCase(), bob),
      ]);
      await expect.poll(async () => {
        const { rows: [state] } = await admin.query<{ waiting: number }>(
          `SELECT count(*)::integer AS waiting
           FROM pg_locks l JOIN pg_stat_activity a ON l.pid = a.pid
           WHERE l.locktype = 'advisory' AND NOT l.granted
             AND a.usename = 'cine_app' AND a.datname = current_database()`,
        );
        return state.waiting;
      }, { timeout: 5000 }).toBe(2);
    } finally {
      try {
        await lock.query("ROLLBACK");
      } finally {
        lock.release();
        await reservationResults;
      }
    }

    expect((await reservationResults).sort()).toEqual(["reserved", "sold_out"]);
    const { rowCount } = await admin.query("SELECT 1 FROM cine.reservations WHERE screening_id = $1", [screening.id]);
    expect(rowCount).toBe(1);
    expect(await repository.findScreening(screening.slug)).toMatchObject({ remainingSeats: 0 });
  });

  it("CB-05 rechaza una función vencida e identifica una inexistente", async () => {
    const past = await createScreening(admin, movieId, { capacity: 1, startsAt: daysFromNow(-1) });
    await expect(repository.reserve(past.id, alice)).resolves.toBe("started");
    await expect(repository.reserve(randomUUID(), alice)).resolves.toBe("not_found");
    await expect(repository.findScreening("slug-inexistente")).resolves.toBeNull();
    const { rowCount } = await admin.query("SELECT 1 FROM cine.reservations WHERE screening_id = $1", [past.id]);
    expect(rowCount).toBe(0);
  });

  it("CB-07 limita los privilegios del rol de la app y la exposición pública", async () => {
    const { rows: [permissions] } = await app.query(
      `SELECT current_user AS role,
              pg_catalog.has_table_privilege(current_user, 'cine.movies', 'insert') AS edits_catalog,
              pg_catalog.has_table_privilege(current_user, 'cine.reservations', 'update') AS edits_reservations,
              pg_catalog.has_schema_privilege(current_user, 'cine', 'create') AS creates_objects,
              r.rolsuper OR r.rolbypassrls AS bypasses_rls
       FROM pg_roles r WHERE r.rolname = current_user`,
    );
    expect(permissions).toMatchObject({
      role: "cine_app",
      edits_catalog: false,
      edits_reservations: false,
      creates_objects: false,
      bypasses_rls: false,
    });
    const { rows: [exposure] } = await admin.query(
      `SELECT EXISTS (
        SELECT 1 FROM pg_namespace n CROSS JOIN LATERAL aclexplode(n.nspacl) AS acl
        WHERE n.nspname = 'cine' AND acl.grantee = 0
      ) AS public_grant`,
    );
    expect(exposure.public_grant).toBe(false);
  });
});
