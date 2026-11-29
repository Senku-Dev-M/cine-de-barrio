import { isCalendarDate, isGenre, type ScreeningFilters } from "../domain/cinema";
import type { CinemaRepository } from "./ports";

const screeningIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const guestHashPattern = /^[0-9a-f]{64}$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function createCinemaUseCases(repository: CinemaRepository) {
  return {
    listScreenings(filters: ScreeningFilters = {}) {
      const validFilters: ScreeningFilters = {};
      if (filters.date && isCalendarDate(filters.date)) validFilters.date = filters.date;
      if (filters.genre && isGenre(filters.genre)) validFilters.genre = filters.genre;
      return repository.listScreenings(validFilters);
    },
    findScreening(slug: string) {
      if (slug.length > 100 || !slugPattern.test(slug)) return Promise.resolve(null);
      return repository.findScreening(slug);
    },
    listReservations(guestHash: string) {
      if (!guestHashPattern.test(guestHash)) return Promise.resolve([]);
      return repository.listReservations(guestHash);
    },
    reserve(screeningId: string, guestHash: string) {
      if (!screeningIdPattern.test(screeningId) || !guestHashPattern.test(guestHash)) {
        return Promise.resolve("invalid" as const);
      }
      return repository.reserve(screeningId, guestHash);
    },
    cancel(screeningId: string, guestHash: string) {
      if (!screeningIdPattern.test(screeningId) || !guestHashPattern.test(guestHash)) {
        return Promise.resolve("invalid" as const);
      }
      return repository.cancel(screeningId, guestHash);
    },
  };
}
