export const GENRES = ["Drama", "Misterio", "Comedia", "Suspenso", "Documental", "Romance"] as const;

export type Genre = (typeof GENRES)[number];

export interface Movie {
  slug: string;
  title: string;
  genre: Genre;
  synopsis: string;
  director: string;
  durationMinutes: number;
  year: number;
  posterPath: string;
}

export interface Screening {
  id: string;
  slug: string;
  startsAt: Date;
  hasStarted: boolean;
  capacity: number;
  remainingSeats: number;
  movie: Movie;
}

export interface ScreeningFilters {
  date?: string;
  genre?: Genre;
}

export type ReserveResult = "reserved" | "already_reserved" | "sold_out" | "started" | "not_found" | "invalid";
export type CancelResult = "cancelled" | "not_reserved" | "not_found" | "invalid";

export function isGenre(value: string): value is Genre {
  return GENRES.some((genre) => genre === value);
}

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000-")) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
