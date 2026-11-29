import Link from "next/link";
import type { Screening } from "@/domain/cinema";
import { formatShowDate, formatShowTime } from "@/features/shared/showtime";
import { ReservationForm } from "./reservation-form";

export function ScreeningReservation({ screening, guest, reserved }: {
  screening: Screening;
  guest: boolean;
  reserved: boolean;
}) {
  const started = screening.hasStarted;
  const available = screening.remainingSeats;
  const canReserve = !started && available > 0;

  return (
    <section className="reservation-panel" aria-labelledby="reservation-heading">
      <p className="eyebrow"><span className="red-dot" /> La Paz · Hora local</p>
      <h2 id="reservation-heading">Esta función</h2>
      <time dateTime={screening.startsAt.toISOString()}>
        {formatShowDate(screening.startsAt)} · {formatShowTime(screening.startsAt)}
      </time>
      <p className="seat-count">
        {started ? "Esta función ya empezó" : available > 0
          ? `${available} ${available === 1 ? "cupo disponible" : "cupos disponibles"}`
          : "Función agotada"}
      </p>
      {reserved && (
        <div className="reserved-panel">
          <p role="status">Cupo reservado</p>
          <Link href="/mis-reservas" className="button subtle">Ver mis reservas <span aria-hidden="true">↗</span></Link>
        </div>
      )}
      {!reserved && canReserve && (guest
        ? <ReservationForm mode="reserve" screeningId={screening.id} />
        : <>
            <ReservationForm mode="guest" />
            <p className="reservation-note">Puedes reservar sin cuenta. Tus reservas quedan asociadas a este navegador.</p>
          </>)}
    </section>
  );
}
