import type { Metadata } from "next";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/dm-sans/latin-700.css";
import { SiteHeader } from "@/features/shared/site-header";
import { SiteFooter } from "@/features/shared/site-footer";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Cine de Barrio · Cartelera independiente", template: "%s · Cine de Barrio" },
  description: "Cartelera de cine independiente en La Paz. Explora las funciones y reserva como invitado.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <a href="#contenido" className="skip-link">Saltar al contenido</a>
        <SiteHeader />
        <main id="contenido" tabIndex={-1}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
