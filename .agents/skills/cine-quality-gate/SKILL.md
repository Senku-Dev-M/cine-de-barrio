---
name: cine-quality-gate
description: Revisa la aceptación y las regresiones de Cine de Barrio con Vitest, PostgreSQL y Playwright. Úsalo al recibir una entrega de Develop, reproducir un hallazgo CB o emitir el veredicto de Testing.
---

# Verificar Cine de Barrio

Lee las [Directrices de Testing](../../../agents/DIRECTRICES.md) para obtener criterios CB, comandos, entorno de pruebas y formato del informe. Tómalas como fuente de verdad sobre aceptación.

1. Confirma qué revisión estás probando, cuáles son los cambios locales y qué criterios cubre la entrega. Lee el diff y las pruebas relevantes. Asocia el cambio a una evidencia de comportamiento, como el cupo visible o el límite transaccional.
2. Reproduce el caso en el nivel que pueda demostrarlo. Usa Vitest para validación y casos de uso, PostgreSQL real en loopback para RLS y reservas concurrentes, y Playwright contra el build para sesiones, teclado y resultado de las mutaciones. Aísla las sesiones con dos contextos de navegador y comprueba el último cupo con conexiones concurrentes.
3. Revisa si el cambio debilitó la señal de una prueba. Conserva el caso fallido y su evidencia. Ejecuta las regresiones relacionadas tras la corrección y completa la secuencia de aceptación sobre la revisión final.
4. Devuelve **PASS**, **FAIL** o **BLOCKED** con revisión, criterios, comandos, resultados y evidencias. Cuando el resultado sea FAIL, conserva un ID estable para cada hallazgo y devuelve la corrección de producto a Develop por medio del Orquestador.

Usa una base desechable que coincida con el nombre y host exigidos por los fixtures. Mantén los secretos fuera de las evidencias. CB-08 se verifica con la URL pública y el flujo real de reserva bajo responsabilidad del Orquestador.
