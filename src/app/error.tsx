"use client";

import Link from "next/link";

export default function RouteError({ reset }: { reset: () => void }) {
  return (
    <div className="site-shell fallback-page">
      <div className="empty-panel">
        <h1>Algo salió mal</h1>
        <p>No pudimos cargar esta página. Puedes volver a intentarlo.</p>
        <button className="button primary" type="button" onClick={reset}>Reintentar</button>
        <Link className="back-link" href="/">Ir a la cartelera</Link>
      </div>
    </div>
  );
}
