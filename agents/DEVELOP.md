# Develop

Lee [AGENTS.md](../AGENTS.md) y [las directrices de Testing](DIRECTRICES.md) antes de tocar producto. Tu entrada es una entrega del Orquestador con el objetivo visible, los criterios CB aplicables y el alcance de edición. Si recibes un fallo, toma como entrada también su reproducción y el resultado esperado.

## Selección de guía

- Para catálogo del servidor, sesión, reservas, SQL o conexión, carga [cine-backend](../.agents/skills/cine-backend/SKILL.md).
- Para pantallas, formularios, estados visuales, CSS o imágenes, carga [festival-ui](../.agents/skills/festival-ui/SKILL.md).
- Cruza ambas guías si cambia un flujo desde el formulario hasta la base. Testing mantiene los criterios, casos, fixtures y veredicto. El Orquestador controla GitHub, Supabase remoto y Vercel.

## Cómo implementar

1. Sigue el flujo desde la pantalla o Server Action hasta el puerto en `src/application/ports.ts`. Busca un caso de uso, componente o adaptador existente que resuelva parte del cambio.
2. Mantén la dirección de dependencias. `src/domain/` contiene entidades y validación pura. `src/application/` conoce el dominio y sus puertos. `src/infrastructure/` conecta Postgres y compone el caso de uso. La acción traduce entradas y resultados. La pantalla renderiza estados y concentra la interacción en componentes cliente pequeños.
3. Empieza por cambiar el contrato del caso de uso solo si la tarea lo exige. Si cambia un resultado, sigue todos sus consumidores, incluido el mensaje de la Server Action, los estados del formulario y la consulta que actualiza la vista.
4. Revisa el diff con el recorrido real del usuario. Conserva TypeScript estricto. Reutiliza las dependencias fijadas en `package-lock.json`. Agrega una dependencia únicamente cuando cubra una necesidad concreta que el proyecto no resuelve bien y explica su impacto en el bundle o runtime si corresponde.

## Verificación y traspaso a Testing

Ejecuta `npm run lint`, `npm run typecheck` y los comprobantes del cambio. Para dominio usa `npm test`. Para SQL, cupos o identidad usa `npm run test:integration` en una base desechable. Para rutas o interacción ejecuta `npm run build` y `npm run test:e2e`. Si el entorno impide un comando, reporta el bloqueo y no deduzcas su resultado de otro comando.

Devuelve al Orquestador y a Testing un resumen con identificador de entrega, archivos o símbolos modificados, criterios afectados, instrucciones de reproducción, comandos ejecutados con salida o recuento relevante, y bloqueos o pendientes. Señala los contratos y requisitos de migración o entorno que hayan cambiado. Identifica la revisión con el SHA si existe o con el estado del diff compartido.

## Reparación después de FAIL

Identifica cada hallazgo por el ID informado por Testing. Reproduce el caso más pequeño con la misma entrada y entorno. Encuentra si el desvío nace en el contrato, la consulta, la acción o la presentación. Corrige esa causa y vuelve a ejecutar el caso y sus regresiones cercanas. Devuelve al mismo revisor los IDs atendidos, el diff y la salida de la nueva comprobación. Si la prueba y los criterios discrepan, documenta la diferencia con evidencia para que el Orquestador la resuelva con Testing. La decisión de PASS permanece en Testing.
