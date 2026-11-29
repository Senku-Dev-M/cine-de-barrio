---
name: festival-ui
description: Mantener el skin Festival nocturno de Cine de Barrio en la cartelera, la ficha de función y las reservas de invitado, con imágenes, accesibilidad y revisión responsive.
---

# Festival nocturno

El evaluador llega sin sesión. Puede explorar la cartelera, filtrar, abrir una función, entrar como invitado, reservar y cancelar desde Mis reservas. Mantén reconocibles esas acciones y el estado de cada cupo.

## Rutas y componentes

- `src/app/page.tsx` compone el destacado, los filtros GET `fecha` y `genero` y `#cartelera`. `src/features/cartelera/` agrupa el destacado, los controles y las tarjetas por película. Cada horario enlaza a su propia función.
- `src/app/funciones/[slug]/page.tsx` presenta datos de película y el panel de función. Modela disponible, agotada, iniciada y reservada en `src/features/reservas/screening-reservation.tsx`. Usa `hasStarted` del servidor. `Date.now()` durante el render ya provocó un fallo de pureza y duplica la regla de Postgres.
- `src/app/mis-reservas/page.tsx` usa la lista de reservas y su estado vacío. Reutiliza la navegación y el formato de hora de `src/features/shared/`. Canaliza las mutaciones por `ReservationForm` y sus Server Actions, con estado pendiente y mensaje legible. Ante un cambio en el flujo, recorre también la sesión nueva, la recarga y la cancelación.

## Color, imágenes y estructura

- Conserva las variables en `src/app/globals.css`: fondo tinta, texto marfil, acento bermellón, Barlow Condensed en titulares y DM Sans en controles y texto. Las fuentes locales se sirven con `@fontsource`. Mantén el destacado principal con jerarquía editorial y el resto de la cartelera fácil de escanear.
- Usa WebP local en `public/posters/` y `next/image` con `sizes` según el ancho real. En el destacado de El último faro, `hero.webp` es la imagen horizontal. Para tarjetas y fichas usa el póster vertical de cada película. Comprueba la silueta principal y la legibilidad del texto en recortes de escritorio y móvil. Prepara assets originales si el cambio incorpora una película.
- Prueba imágenes sin texto alternativo redundante cuando el título visible ya comunica lo mismo. En enlaces que contienen solo el póster, conserva un nombre accesible con el título. En enlaces de horario, deriva el nombre del texto visible de fecha, hora y estado. Si hace falta contexto, agrega el título al final con `.visually-hidden`. Un `aria-label` con fecha larga en lugar de la fecha impresa ya causó un fallo de coincidencia para control por voz.

## Revisión de interfaz

1. Ejecuta `npm run lint`, `npm run typecheck` y `npm run build`. Usa datos de prueba con disponibilidad real para el arranque de navegador.
2. Abre cartelera, ficha y reservas a 390 y 1440 px. Mira el recorte, carga de imágenes, orden de lectura, foco visible, textos de error y espacios sin desbordamiento. Repite el trayecto de invitado con Tab y Enter. Conserva `prefers-reduced-motion` donde agregues transiciones.
3. Corre `npm run test:e2e` con la base desechable preparada. `tests/e2e/cartelera.spec.ts` cubre el flujo y los escaneos Axe. Para cambios puramente visuales, complementa esos resultados con inspección de las pantallas afectadas. Devuelve rutas, tamaños y resultados comprobados a Testing.
