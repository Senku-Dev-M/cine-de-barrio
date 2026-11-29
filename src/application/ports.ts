import type { CancelResult, ReserveResult, Screening, ScreeningFilters } from "../domain/cinema";

export interface CinemaRepository {
  listScreenings(filters: ScreeningFilters): Promise<Screening[]>;
  findScreening(slug: string): Promise<Screening | null>;
  listReservations(guestHash: string): Promise<Screening[]>;
  reserve(screeningId: string, guestHash: string): Promise<ReserveResult>;
  cancel(screeningId: string, guestHash: string): Promise<CancelResult>;
}
