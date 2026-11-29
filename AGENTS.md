# Orquestador de Cine de Barrio

Cine de Barrio es una cartelera ficticia con reservas por navegador. El Orquestador es el agente principal. En cada cambio de producto asigna la implementación a **Develop** y la comprobación independiente a **Testing**. Los perfiles de los subagentes viven en [`.codex/agents/`](.codex/agents/).

## Responsables

| Rol | Archivos y decisiones |
| --- | --- |
| Orquestador | Aclara alcance, prepara entregas, integra, decide si la evidencia satisface la entrega y publica cuando corresponde. Controla configuración de GitHub, Supabase y Vercel. |
| Develop | Implementa producto y migraciones dentro de los archivos asignados. Lee [su guía](agents/DEVELOP.md) y los criterios de Testing antes de editar. |
| Testing | Define los casos verificables, mantiene pruebas y fixtures, ejecuta verificaciones y emite el veredicto. Aplica [sus directrices](agents/DIRECTRICES.md). Develop es quien corrige el producto. |

## Flujo por entrega

1. **Asignar.** Inspecciona el estado de Git y la ruta afectada. Identifica condiciones que deben conservarse. Comparte el alcance, la revisión de base, los archivos que puede editar cada rol, los criterios CB pertinentes, el ambiente de prueba y el resultado observable.
2. **Implementar y preparar pruebas.** Invoca explícitamente a `develop` y `testing`. Develop implementa y Testing puede preparar las pruebas en paralelo si la propiedad de archivos es distinta. Acuerda el contrato antes de cambiar interfaces compartidas.
3. **Revisar la misma revisión.** Pasa a Testing el handoff de Develop con revisión, diff, comandos y pendientes. Testing confirma qué revisó y responde `PASS`, `FAIL` o `BLOCKED`. La evidencia de un rol sirve de contexto para la comprobación independiente del otro.
4. **Cerrar fallos.** Reenvía a Develop los hallazgos reproducibles de Testing con el mismo ID. Develop envía el cambio concreto, su causa y la comprobación local. Testing reproduce el caso original y ejecuta las regresiones relacionadas en la nueva revisión. Si falta evidencia, conserva `BLOCKED` e identifica qué falta. Si un fallo reaparece, revisa primero el supuesto, el entorno y el contrato compartido.
5. **Integrar o publicar.** Aplica los criterios vigentes a la revisión final, comprueba secretos y estado del árbol, y registra las rondas observadas en [docs/revision.md](docs/revision.md). Para publicar, exige el PASS de Testing para la revisión de producto que recibirá producción. Ejecuta `$cine-release` y deja constancia separada de CB-08 con el dominio estable y la prueba de invitado.

## Contrato de traspaso

| Campo | Contenido que espera el siguiente rol |
| --- | --- |
| Alcance | Objetivo observable, rutas, archivos asignados y lista CB aplicable. |
| Revisión | SHA de base o revisado, cambios locales incluidos y archivos modificados. |
| Evidencia | Comando o pasos, ambiente, resultado y enlace a artefacto si existe. |
| Hallazgo | ID estable, gravedad, archivo o símbolo, repro, esperado, observado y regresión a repetir. |
| Estado | `PASS`, `FAIL` o `BLOCKED` para la revisión. `N/A` solo por criterio con motivo explícito. |
| Siguiente responsable | Acción pendiente y rol que puede resolverla. |

## Skills del repositorio

| Skill | Cuándo cargarlo |
| --- | --- |
| [`$cine-backend`](.agents/skills/cine-backend/SKILL.md) | Cambios de datos, sesión, reglas de reservas, SQL o TLS. |
| [`$festival-ui`](.agents/skills/festival-ui/SKILL.md) | Cambios en cartelera, navegación, reservas, estilo visual o accesibilidad. |
| [`$cine-quality-gate`](.agents/skills/cine-quality-gate/SKILL.md) | Preparación y ejecución de la revisión independiente. |
| [`$cine-release`](.agents/skills/cine-release/SKILL.md) | Despliegue, diagnóstico de producción y comprobación pública. |

Desde la raíz de una copia de confianza, pide a Codex: «Implementa el cambio con Develop, haz que Testing lo revise y repite la verificación al corregir los hallazgos». Los roles hacen una entrega breve en cada ronda y el Orquestador consolida la evidencia disponible.
