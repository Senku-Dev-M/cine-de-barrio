import Link from "next/link";
import { Brand } from "./brand";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-shell header-inner">
        <Brand />
        <nav aria-label="Navegación principal" className="site-nav">
          <Link href="/#cartelera">Cartelera</Link>
        </nav>
      </div>
    </header>
  );
}
