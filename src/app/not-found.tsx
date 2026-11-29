import Link from "next/link";

export default function NotFound() {
  return (
    <div className="site-shell fallback-page">
      <div className="empty-panel">
        <h1>Función no encontrada</h1>
        <p>Consulta la cartelera para elegir otra función.</p>
        <Link href="/#cartelera" className="button primary">Volver a la cartelera</Link>
      </div>
    </div>
  );
}
