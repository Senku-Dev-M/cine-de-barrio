import type { Metadata } from "next";
import Link from "next/link";
import { ReservationList } from "@/features/reservas/reservation-list";
import { getGuestHash } from "@/features/sesion/guest";
import { getCinema } from "@/infrastructure/cinema";

export const metadata: Metadata = { title: "Mis reservas" };
export const dynamic = "force-dynamic";

export default async function ReservationsPage() {
  const guestHash = await getGuestHash();
  const reservations = guestHash ? await getCinema().listReservations(guestHash) : [];

  return (
    <div className="site-shell reservations-page">
      <Link href="/#cartelera" className="back-link"><span aria-hidden="true">←</span> Cartelera</Link>
      <div className="inner-heading">
        <p className="eyebrow"><span className="red-dot" /> Tu sesión de invitado</p>
        <h1>Mis reservas</h1>
        <p>Aquí puedes consultar o liberar los cupos que reservaste desde este navegador.</p>
      </div>
      <ReservationList reservations={reservations} />
    </div>
  );
}
