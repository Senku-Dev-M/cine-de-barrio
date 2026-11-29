import Image from "next/image";
import Link from "next/link";
import type { Screening } from "@/domain/cinema";
import { formatShowDate, formatShowTime } from "@/features/shared/showtime";

export function Hero({ screening }: { screening?: Screening }) {
  if (!screening) {
    return (
      <section className="hero hero-empty">
        <div className="site-shell hero-inner">
          <div className="hero-content">
            <p className="eyebrow"><span className="red-dot" /> Cine independiente · La Paz</p>
            <h1>Cine de Barrio</h1>
            <p>La próxima programación aparecerá aquí.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-art">
        <Image
          src={screening.movie.slug === "ultimo-faro" ? "/posters/hero.webp" : screening.movie.posterPath}
          alt=""
          fill
          sizes="100vw"
          preload
        />
      </div>
      <div className="site-shell hero-inner">
        <div className="hero-content">
          <p className="eyebrow"><span className="red-dot" /> En foco · Función destacada</p>
          <h1 id="hero-title">{screening.movie.title}</h1>
          <p className="hero-meta">{screening.movie.genre} <span>·</span> {screening.movie.durationMinutes} min <span>·</span> {screening.movie.year}</p>
          <p className="hero-synopsis">{screening.movie.synopsis}</p>
          <div className="hero-actions">
            <Link href={`/funciones/${screening.slug}`} className="button primary">
              Ver función <span aria-hidden="true">↗</span>
            </Link>
            <time dateTime={screening.startsAt.toISOString()}>
              {formatShowDate(screening.startsAt)} · {formatShowTime(screening.startsAt)}
            </time>
          </div>
        </div>
      </div>
    </section>
  );
}
