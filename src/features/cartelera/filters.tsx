import Link from "next/link";
import { GENRES, type ScreeningFilters } from "@/domain/cinema";
import { formatShowDate } from "@/features/shared/showtime";

export function Filters({ filters, dates }: {
  filters: ScreeningFilters;
  dates: [string, Date][];
}) {
  return (
    <form className="filters" action="/#cartelera" method="get" aria-label="Filtros de cartelera">
      <div className="filter-field">
        <label htmlFor="fecha">Fecha</label>
        <select id="fecha" name="fecha" defaultValue={filters.date ?? ""}>
          <option value="">Todas las fechas</option>
          {dates.map(([day, date]) => <option key={day} value={day}>{formatShowDate(date)}</option>)}
        </select>
      </div>
      <div className="filter-field">
        <label htmlFor="genero">Género</label>
        <select id="genero" name="genero" defaultValue={filters.genre ?? ""}>
          <option value="">Todos los géneros</option>
          {GENRES.map((genre) => <option key={genre} value={genre}>{genre}</option>)}
        </select>
      </div>
      <button type="submit" className="button subtle filter-submit">Filtrar</button>
      {(filters.date || filters.genre) && <Link className="clear-filters" href="/#cartelera">Quitar filtros</Link>}
    </form>
  );
}
