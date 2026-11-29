import Image from "next/image";
import Link from "next/link";
import type { Screening } from "@/domain/cinema";
import { formatShowDate, formatShowTime } from "@/features/shared/showtime";

function MovieCard({ showings }: { showings: Screening[] }) {
  const first = showings[0];
  const { movie } = first;

  return (
    <li className="movie-card">
      <Link className="poster-link" href={`/funciones/${first.slug}`} aria-label={`Ver función de ${movie.title}`}>
        <span className="movie-poster">
          <Image src={movie.posterPath} alt="" fill sizes="(max-width: 575px) 92vw, (max-width: 930px) 46vw, 30vw" />
        </span>
        <span className="poster-arrow" aria-hidden="true">↗</span>
      </Link>
      <div className="movie-card-info">
        <p className="film-meta">{movie.genre} <span>·</span> {movie.durationMinutes} min</p>
        <h3><Link href={`/funciones/${first.slug}`}>{movie.title}</Link></h3>
        <ul className="showings" aria-label={`Horarios de ${movie.title}`}>
          {showings.map((showing) => (
            <li key={showing.id}>
              <Link
                href={`/funciones/${showing.slug}`}
              >
                <time dateTime={showing.startsAt.toISOString()}>
                  {formatShowDate(showing.startsAt, true)} · {formatShowTime(showing.startsAt)}
                </time>
                {showing.remainingSeats === 0 && <span className="card-sold-out">Agotada</span>}
                <span className="visually-hidden"> · {movie.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

export function MovieGrid({ screenings }: { screenings: Screening[] }) {
  const movies = new Map<string, Screening[]>();
  for (const screening of screenings) {
    const group = movies.get(screening.movie.slug) ?? [];
    group.push(screening);
    movies.set(screening.movie.slug, group);
  }

  if (!movies.size) {
    return (
      <section className="empty-panel" aria-labelledby="empty-title">
        <h3 id="empty-title">No hay funciones para esta selección</h3>
        <p>Prueba con otra fecha o género para encontrar una película.</p>
        <Link href="/#cartelera" className="button subtle">Ver toda la cartelera</Link>
      </section>
    );
  }

  return (
    <ul className="movie-grid">
      {[...movies].map(([slug, showings]) => <MovieCard key={slug} showings={showings} />)}
    </ul>
  );
}
