import Link from "next/link";
import { Brand } from "./brand";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-shell header-inner">
        <Brand />
        <nav aria-label="Navegación principal" className="site-nav">
          <Link href="/#cartelera">Cartelera</Link>
          <Link href="/mis-reservas" className="ticket-link">
            <span className="ticket-mark" aria-hidden="true" />
            Mis reservas
          </Link>
        </nav>
      </div>
    </header>
  );
}
