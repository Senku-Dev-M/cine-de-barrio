import { Brand } from "./brand";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-shell footer-inner">
        <Brand />
        <p>Cartelera de demostración · Películas y funciones ficticias</p>
      </div>
    </footer>
  );
}
