import Image from "next/image";
import Link from "next/link";
import type { Screening } from "@/domain/cinema";
import { formatShowDate, formatShowTime } from "@/features/shared/showtime";
import { ReservationForm } from "./reservation-form";

export function ReservationList({ reservations }: { reservations: Screening[] }) {
  if (!reservations.length) {
    return (
      <section className="empty-panel" aria-labelledby="empty-reservations">
        <h2 id="empty-reservations">Aún no tienes reservas</h2>
        <p>Elige una función en la cartelera para guardar tu cupo.</p>
        <Link href="/#cartelera" className="button primary">Explorar cartelera <span aria-hidden="true">↗</span></Link>
      </section>
    );
  }

  return (
    <ul className="reservation-list">
      {reservations.map((screening) => (
        <li className="reservation-item" key={screening.id}>
          <span className="reservation-poster">
            <Image src={screening.movie.posterPath} alt="" fill sizes="68px" />
          </span>
          <div className="reservation-film">
            <time dateTime={screening.startsAt.toISOString()}>
              {formatShowDate(screening.startsAt)} · {formatShowTime(screening.startsAt)}
            </time>
            <h2><Link href={`/funciones/${screening.slug}`}>{screening.movie.title}</Link></h2>
            <p>1 cupo reservado</p>
          </div>
          <ReservationForm mode="cancel" screeningId={screening.id} />
        </li>
      ))}
    </ul>
  );
}
