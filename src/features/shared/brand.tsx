import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Cine de Barrio, cartelera">
      <span className="brand-reel" aria-hidden="true"><span /></span>
      <span>Cine de <strong>Barrio</strong></span>
    </Link>
  );
}
