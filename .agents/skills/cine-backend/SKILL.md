---
name: cine-backend
description: Mantener el backend de Cine de Barrio para catálogo, sesiones de invitado, reservas, transacciones, RLS, migraciones o conexión Postgres en Supabase y Vercel.
---

# Backend de Cine de Barrio

Antes de editar, identifica si la tarea cambia la regla de negocio, el adaptador SQL o la composición del servidor. Aplica solamente las secciones que correspondan.

| Entrada | Código que conviene seguir |
| --- | --- |
| Filtro de fecha, slug o estado de reserva | `src/domain/cinema.ts` → `src/application/cinema.ts` → `src/application/ports.ts` |
| Sesión o mutación de invitado | `src/features/sesion/guest.ts` → `src/features/reservas/actions.ts` → casos de uso |
| Consulta, bloqueo, política o rol | `src/infrastructure/postgres/cinema-repository.ts` → `supabase/migrations/` |
| Error al conectar en runtime | `src/infrastructure/cinema.ts` → `.env.example` → sección de entorno en `README.md` |

## Reservas y catálogo

- Conserva las reglas puras en el dominio y los puertos sin tipos de Next.js ni Postgres. Usa los resultados de dominio para distinguir la función inexistente, iniciada, agotada y repetida sin filtrar excepciones a la pantalla.
- Usa `timestamptz` para el inicio. El filtro de fecha representa el día de `America/La_Paz` y se traduce a un rango semiabierto. Conserva la validación de fecha real y el rechazo del año cero. El repositorio devuelve `hasStarted` a la presentación y el guardado vuelve a consultar el reloj de Postgres dentro de la transacción.
- La sesión crea un token aleatorio en una cookie `HttpOnly`, `SameSite=Lax` y `Secure` en producción. Calcula la huella SHA-256 en el servidor. El formulario solo identifica la función. La huella de invitado y la conexión permanecen en servidor.
- Las operaciones privadas toman un cliente del pool, abren transacción y fijan `cine.guest_hash` con `set_config(..., true)` para que RLS se aplique a esa transacción. Pasan por `asGuest` en el adaptador. Conserva el rollback y descarta la conexión cuando no se puede volver a un estado reutilizable.
- Para reservar o cancelar, toma el mismo `pg_advisory_xact_lock` por UUID canónico antes de verificar capacidad o modificar filas. Mantén validación, conteo y escritura en esa transacción. `UNIQUE(screening_id, guest_hash)` cubre los duplicados. El rol de app ve sus propias reservas por RLS y consulta disponibilidad total mediante `cine.remaining_seats`, que devuelve solo un agregado. Mantén esquema privado, grants mínimos y `search_path` fijo para esa función.

## Migración y conexión

- Prepara una migración nueva para cambios de esquema. Comprueba tanto el arranque desde una base vacía como la aplicación de la migración sobre el esquema previo. `npm run db:setup` inicializa una base local y aprovisiona el rol dedicado. Si `cine.movies` ya existe, el script no aplica el historial de migración. `supabase/seed.sql` carga datos ficticios y usa slugs estables para reejecución.
- En Vercel usa el pool transaccional de Supavisor, el rol `cine_app`, el pool pequeño de `pg` y consultas parametrizadas sin nombres. El runtime requiere `DATABASE_URL` y usa `DATABASE_CA_CERT` para verificar la CA oficial de Supabase. Con CA explícita, conserva `rejectUnauthorized: true` y la exclusión de parámetros SSL en la URI para evitar que `pg` reemplace la configuración TLS. Separa las variables de preparación de las del runtime.
- Si falla el arranque remoto, distingue un error de variables, DNS, TLS, credenciales y permisos antes de cambiar configuración. Comprueba host, puerto y rol por metadatos y verifica conectividad con una consulta mínima bajo el rol de aplicación. Reporta qué se comprobó sin imprimir DSN, secretos ni cookies. La configuración y migración de entornos compartidos corresponden al Orquestador.

## Prueba que demuestra el cambio

- Usa `npm test` para entradas y traducción de resultados. Usa `npm run test:integration` en Postgres desechable para comprobar límite, permisos, RLS y duración de contexto. Ejecuta la prueba concurrente con dos conexiones independientes cuando cambies los bloqueos. La definición técnica está en `tests/integration/cinema.test.ts`.
- Para cambios de runtime, ejecuta `npm run build` y arranca con `npm start` conectado a una base desechable. Abre la cartelera, consulta una función y comprueba que las mutaciones llegan a la base y actualizan cupos. El build puede pasar sin verificar conectividad y se necesita una solicitud real para comprobarla.
- Cuando cambia el contrato del formulario, solicita también `npm run test:e2e`. Usa los criterios pertinentes de `agents/DIRECTRICES.md` al documentar el traspaso.
