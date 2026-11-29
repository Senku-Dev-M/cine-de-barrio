# Directrices de Testing

Testing mantiene los criterios, las pruebas, los fixtures y el veredicto. Develop corrige el código de producto y comunica las comprobaciones que ejecutó. El Orquestador coordina la revisión, registra las rondas reales y verifica la publicación.

## Criterios de aceptación

| ID | Criterio | Evidencia esperada |
| --- | --- | --- |
| CB-01 | Cartelera abierta sin sesión. Los filtros por fecha y género, fichas de función y estados vacíos son coherentes. | Playwright sobre cartelera y filtros. Integración con el límite de medianoche de La Paz y exclusión de funciones pasadas. |
| CB-02 | Contexto nuevo entra como invitado, reserva, recarga, ve su reserva, cancela y recupera disponibilidad. | Playwright desde un contexto limpio. El caso actual comprueba el cupo visible en la secuencia de 2 a 1 y de vuelta a 2. |
| CB-03 | Dos contextos de navegador tienen reservas aisladas. Identidad derivada de cookie HttpOnly. Ninguna mutación acepta la identidad del invitado desde el formulario. | Dos contextos y dos cookies distintas. Prueba de lectura y cancelación con otro invitado. Inspección de Server Actions para verificar el origen de la identidad. |
| CB-04 | Solicitudes repetidas del mismo invitado y función dejan una sola reserva. Para dos invitados que compiten por el último cupo exactamente uno reserva. La cancelación no libera dos veces. | Integración con conexiones concurrentes, un ganador, una fila de reserva y disponibilidad final coherente. |
| CB-05 | Una función iniciada no admite reservas. Entradas inválidas, funciones inexistentes y cupos agotados muestran estados comprensibles. | Validación de entradas en Vitest. Integración para función iniciada e inexistente. Playwright para estado visible y respuesta de función inexistente. |
| CB-06 | La ruta pública y el flujo de reserva son utilizables con teclado y a 390 y 1440 píxeles. Las imágenes tienen el tratamiento accesible correspondiente y el foco es visible. | Recorrido con Tab y Enter. Axe WCAG 2.x A/AA en las tres pantallas a ambos anchos. Inspección del foco, el recorte y el desbordamiento para cambios visuales. |
| CB-07 | Pasan lint, tipos, build, pruebas de casos de uso, integración Postgres y Playwright. El repositorio está libre de secretos y las tablas quedan fuera de la Data API. | Salidas reales de los comandos, revisión del diff, permisos del rol de aplicación y esquema privado de Postgres. Para producción, el Orquestador confirma la configuración de exposición. |
| CB-08 | Después de desplegar, el dominio estable abre desde incógnito sin cuenta de Vercel y permite reservar y cancelar. El repositorio público abre sin invitación. | El Orquestador registra URL estable, revisión y flujo desde un contexto limpio con el cupo restituido. Verifica también el enlace público del repositorio. |

## Ejecución reproducible

El contrato de CI está en [.github/workflows/ci.yml](../.github/workflows/ci.yml). Usa Node.js 24 y los scripts del repositorio. En Windows puedes sustituir `npm` y `npx` por `npm.cmd` y `npx.cmd`.

1. Instala con `npm ci` cuando el lockfile haya cambiado o falten dependencias. Ejecuta `npm run lint`, `npm run typecheck` y `npm test`.
2. Provisiona PostgreSQL 17 desechable. Ejecuta `npm run db:setup` y `npm run test:integration`.
3. Ejecuta `npm run build`, instala Chromium con `npx playwright install --only-shell chromium` si falta y ejecuta `npm run test:e2e`. En un Linux limpio, añade `--with-deps` a la instalación del navegador. Playwright levanta ese build en `127.0.0.1:3100`.
4. Para reproducir un fallo puntual, usa `npm run test:integration -- -t "último cupo"` o `npm run test:e2e -- --grep "CB-06"`. Ejecuta el caso original y las comprobaciones relacionadas al recibir una corrección. Antes del PASS de una entrega de producto, verifica de nuevo la suite completa en la revisión final. Evita ejecutar builds o generar tipos en la misma copia mientras otro agente usa `.next`.

Los fixtures de [tests/fixtures/postgres.ts](../tests/fixtures/postgres.ts) requieren el nombre `cine_de_barrio_test` en loopback y limpian únicamente los registros que crean. Además del seed de la app, las suites crean funciones futuras, vencidas y agotadas con IDs propios. Usa el rol `cine_app` para las consultas de aplicación y reserva el rol administrador para la preparación y limpieza de fixtures.

Las siguientes credenciales son sintéticas y se usan únicamente con el contenedor local de pruebas. Si el puerto ya está en uso, verifica que pertenezca a tu contenedor de pruebas o elige otro puerto y actualiza ambas URLs.

```powershell
docker run --rm -d --name cine-de-barrio-quality-pg -e POSTGRES_DB=cine_de_barrio_test -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=cine-local-admin -p 127.0.0.1:55437:5432 postgres:17-alpine
docker exec cine-de-barrio-quality-pg pg_isready -U postgres -d cine_de_barrio_test
$env:DATABASE_ADMIN_URL = 'postgresql://postgres:cine-local-admin@127.0.0.1:55437/cine_de_barrio_test'
$env:DATABASE_URL = 'postgresql://cine_app:cine-local-test@127.0.0.1:55437/cine_de_barrio_test'
$env:DATABASE_APP_PASSWORD = 'cine-local-test'
# Deja la CA en blanco para que Next.js no cargue la CA remota desde .env.local.
$env:DATABASE_CA_CERT = ' '
npm.cmd run db:setup
```

Antes de `db:setup`, espera a que `pg_isready` confirme la conexión y verifica que la URL de administrador apunta al contenedor de pruebas. Mantén las pruebas automáticas alejadas de datos reales, credenciales de producción y configuraciones de despliegue. Al terminar, puedes parar el contenedor de QA que tú iniciaste.

## Revisión y traspaso

- Fija los CB aplicables y lee el diff y las pruebas antes de emitir un veredicto. Registra el commit y cualquier cambio local relevante. Un resultado de otra revisión o de otro entorno solo sirve como antecedente.
- Conserva la fuerza de las pruebas. Rechaza saltos, expectativas más débiles, mocks de la base donde se necesita verificar transacciones, reintentos que oculten fallos y silenciamiento de alertas de accesibilidad. Si hay un cambio autorizado en el requisito, actualiza el criterio y su prueba de forma explícita.
- Un fallo de producto o una pérdida de cobertura demostrada es **FAIL**. Si falta acceso, un servicio o un artefacto necesario y aún no hay un fallo comprobado, el estado es **BLOCKED**. **PASS** exige evidencia vigente para cada comprobación aplicable. Usa **N/A** solo a nivel de comprobación y explica el motivo.
- Devuelve el informe al Orquestador. Develop recibe el hallazgo por medio del Orquestador y devuelve el ID corregido, archivos y resultados. Mantén el ID hasta que Testing compruebe el caso y su regresión. Conserva la evidencia real de cada ronda.

Incluye en cada informe la revisión, el entorno, los CB revisados y el veredicto global. Para cada comprobación registra el ID, el comando o pasos, el resultado, el código de salida y recuento cuando existan, y la referencia a la evidencia. Para cada hallazgo añade ID estable, gravedad, CB, archivo o símbolo, reproducción, esperado, observado y prueba que debe repetirse. En **BLOCKED**, indica la dependencia y a quién corresponde resolverla.

Usa logs, capturas o trazas únicamente cuando ayuden a verificar el resultado. Playwright guarda trazas de fallo en `test-results/`. Antes de compartir evidencia, retira valores de entorno, cookies y cualquier dato de sesión. Axe cubre comprobaciones automatizables y se complementa con el recorrido de teclado y la inspección visual.
