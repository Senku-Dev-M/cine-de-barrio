import { randomUUID } from "node:crypto";
import { Pool } from "pg";

type DatabaseVariable = "DATABASE_URL" | "DATABASE_ADMIN_URL";

export function testDatabaseUrl(variable: DatabaseVariable) {
  const value = process.env[variable];
  if (!value) {
    throw new Error(`Configura ${variable} para la base de pruebas cine_de_barrio_test.`);
  }

  const url = new URL(value);
  if (!["127.0.0.1", "localhost"].includes(url.hostname) || url.pathname !== "/cine_de_barrio_test") {
    throw new Error(`Las pruebas necesitan una base desechable local en ${variable}.`);
  }

  return value;
}

export function openTestDatabase(variable: DatabaseVariable, max = 2) {
  return new Pool({ connectionString: testDatabaseUrl(variable), max, connectionTimeoutMillis: 5000 });
}

export async function createMovie(admin: Pool, prefix: string, title: string, genre: string) {
  const id = randomUUID();
  const slug = `${prefix}-${id.slice(0, 8)}`;
  await admin.query(
    `INSERT INTO cine.movies
       (id, slug, title, genre, synopsis, director, duration_minutes, year, poster_path)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [id, slug, title, genre, "Película del entorno de pruebas.", "Irene del Valle",
      95, 2025, "/posters/ultimo-faro.webp"],
  );
  return id;
}

export async function createScreening(
  admin: Pool,
  movieId: string,
  { capacity, startsAt }: { capacity: number; startsAt: Date },
) {
  const id = randomUUID();
  const slug = `prueba-${id.slice(0, 8)}`;
  await admin.query(
    `INSERT INTO cine.screenings (id, slug, movie_id, starts_at, capacity)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, slug, movieId, startsAt, capacity],
  );
  return { id, slug, path: `/funciones/${slug}`, startsAt };
}

export async function removeMovies(admin: Pool, movieIds: string[]) {
  if (movieIds.length === 0) return;

  await admin.query(
    `DELETE FROM cine.reservations
     WHERE screening_id IN (SELECT id FROM cine.screenings WHERE movie_id = ANY($1::uuid[]))`,
    [movieIds],
  );
  await admin.query("DELETE FROM cine.screenings WHERE movie_id = ANY($1::uuid[])", [movieIds]);
  await admin.query("DELETE FROM cine.movies WHERE id = ANY($1::uuid[])", [movieIds]);
}

export function daysFromNow(days: number) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

export function localDay(date: Date) {
  const fields = new Intl.DateTimeFormat("en", {
    timeZone: "America/La_Paz",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: "year" | "month" | "day") => fields.find((field) => field.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}
