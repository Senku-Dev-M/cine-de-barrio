import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatShowDate, formatShowTime } from "@/features/shared/showtime";
import { getCinema } from "@/infrastructure/cinema";

export const dynamic = "force-dynamic";

export default async function ScreeningPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cinema = getCinema();
  const screening = await cinema.findScreening(slug);
  if (!screening) notFound();

  const { movie } = screening;

  return (
    <div className="site-shell detail-page">
      <Link href="/#cartelera" className="back-link"><span aria-hidden="true">←</span> Cartelera</Link>
      <div className="detail-layout">
        <div className="detail-art">
          <Image src={movie.posterPath} alt="" fill sizes="(max-width: 720px) 92vw, 30vw" preload />
        </div>
        <div className="detail-content">
          <p className="eyebrow"><span className="red-dot" /> {movie.genre} · {movie.durationMinutes} min · {movie.year}</p>
          <h1>{movie.title}</h1>
          <p className="film-director">Dirección · {movie.director}</p>
          <p className="detail-synopsis">{movie.synopsis}</p>
          <section className="reservation-panel" aria-label="Horario de la función">
            <p>
              <time dateTime={screening.startsAt.toISOString()}>
                {formatShowDate(screening.startsAt)} · {formatShowTime(screening.startsAt)}
              </time>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
