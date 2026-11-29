# Cine de Barrio

Cartelera de cine independiente con películas ficticias y funciones en hora de La Paz. Desde la cartelera puedes filtrar por fecha o género, abrir una función y reservar un cupo como invitado. En **Mis reservas** puedes consultar tu selección y liberar el cupo. La sesión consiste en una cookie del mismo navegador y no requiere correo ni contraseña.

## Tres agentes

- [Orquestador](AGENTS.md) define entregas, coordina los traspasos y verifica la publicación.
- [Develop](agents/DEVELOP.md) implementa producto siguiendo las directrices de Testing.
- [Testing](agents/DIRECTRICES.md) escribe pruebas, revisa las entregas y devuelve resultados reproducibles.

Los perfiles de Codex están en [`.codex/agents`](.codex/agents). El [registro de revisión](docs/revision.md) documenta la interacción real entre los tres roles.

Los [skills del repositorio](.agents/skills) guían cambios de backend, interfaz y accesibilidad, revisión independiente y publicación. [AGENTS.md](AGENTS.md) indica cómo invocarlos y qué evidencia intercambia cada rol.

## Arquitectura

Next.js App Router y Node 24 comparten un único despliegue. Los casos de uso reciben repositorios y el adaptador PostgreSQL vive en el servidor. La interfaz se agrupa por funcionalidad. PostgreSQL conserva la disponibilidad mediante una restricción única y una transacción serializada por función. La huella de la sesión restringe la selección y cancelación de reservas mediante RLS.

Los pósteres y la imagen de portada se generaron para la demo. Las historias, los personajes y los nombres de directores son ficticios. Barlow Condensed y DM Sans se sirven localmente.

## Ejecutar en local

Necesitas Node.js 24, npm y una base PostgreSQL de desarrollo. Puedes levantar una base desechable con Docker. Define una contraseña local antes de iniciar el contenedor.

```powershell
$env:POSTGRES_PASSWORD = 'cine-local-admin'
docker run --name cine-de-barrio-local -p 127.0.0.1:55438:5432 --env POSTGRES_PASSWORD --env POSTGRES_DB=cine_de_barrio -d postgres:17-alpine
docker exec cine-de-barrio-local pg_isready -U postgres -d cine_de_barrio
```

Copia `.env.example` a `.env.local` y establece las siguientes variables con los valores de tu base de desarrollo.

| Variable | Uso |
| --- | --- |
| `DATABASE_ADMIN_URL` | Conexión de PostgreSQL administradora para preparar esquema y datos en local. |
| `DATABASE_APP_PASSWORD` | Contraseña de desarrollo para el rol dedicado `cine_app`. |
| `DATABASE_URL` | Conexión de aplicación de `cine_app`. Es un secreto del servidor. |
| `DATABASE_CA_CERT` | Certificado raíz PEM de Supabase para verificar TLS en producción. Se omite para el contenedor local. |

Por ejemplo, con el contenedor anterior, usa el usuario `postgres` para la URL administradora y `cine_app` para la de aplicación. Ambas apuntan a `127.0.0.1:55438/cine_de_barrio`. La contraseña de aplicación debe coincidir con `DATABASE_APP_PASSWORD`.

```sh
npm ci
npm run db:setup
npm run dev
```

Abre [localhost:3000](http://localhost:3000). El script de preparación crea el esquema y carga la programación inicial en una base vacía. Las migraciones y los datos ficticios están en [supabase/](supabase/). Para desplegar, configura en Vercel el secreto `DATABASE_URL` de Supavisor en modo transacción, sin parámetros SSL en la URL, junto con el PEM `DATABASE_CA_CERT`. El cliente exige la verificación del certificado y del host.

## Verificación

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Los pasos de [GitHub Actions](.github/workflows/ci.yml) muestran el entorno desechable y la secuencia de integración y Playwright. Crea una base separada para esas pruebas. Sus fixtures reinician datos de Cine de Barrio y el entorno debe ser de prueba.
