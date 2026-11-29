import { isCalendarDate, isGenre, type ScreeningFilters } from "@/domain/cinema";
import { Filters } from "@/features/cartelera/filters";
import { Hero } from "@/features/cartelera/hero";
import { MovieGrid } from "@/features/cartelera/movie-grid";
import { dateInLaPaz } from "@/features/shared/showtime";
import { getCinema } from "@/infrastructure/cinema";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ fecha?: string | string[]; genero?: string | string[] }>;

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const { fecha, genero } = await searchParams;
  const filters: ScreeningFilters = {
    date: typeof fecha === "string" && isCalendarDate(fecha) ? fecha : undefined,
    genre: typeof genero === "string" && isGenre(genero) ? genero : undefined,
  };

  const cinema = getCinema();
  const [all, filtered] = await Promise.all([
    cinema.listScreenings(),
    filters.date || filters.genre ? cinema.listScreenings(filters) : Promise.resolve(null),
  ]);
  const featured = all.find((screening) => screening.movie.slug === "ultimo-faro") ?? all[0];
  const visible = filtered ?? all;
  const dates = new Map(all.map(({ startsAt }) => [dateInLaPaz(startsAt), startsAt]));
  if (filters.date && !dates.has(filters.date)) {
    dates.set(filters.date, new Date(filters.date + "T12:00:00.000Z"));
  }

  return (
    <>
      <Hero screening={featured} />
      <section id="cartelera" className="site-shell catalog" aria-labelledby="cartelera-title">
        <div className="catalog-head">
          <div>
            <p className="eyebrow"><span className="red-dot" /> Cine independiente · La Paz</p>
            <h2 id="cartelera-title">Cartelera</h2>
          </div>
          <p>{visible.length} {visible.length === 1 ? "función próxima" : "funciones próximas"}</p>
        </div>
        <Filters key={`${filters.date ?? ""}/${filters.genre ?? ""}`} filters={filters} dates={[...dates]} />
        <MovieGrid screenings={visible} />
      </section>
    </>
  );
}
