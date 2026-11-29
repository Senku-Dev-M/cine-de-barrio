# Registro de revisión

## Productos de los tres roles

El Orquestador configuró los perfiles, entregó a Develop y Testing los criterios compartidos y coordinó el despliegue. Develop implementó la app y las migraciones. Testing preparó una base desechable, las suites de Vitest y Playwright y el flujo de CI.

## Primera revisión

- **CB-07 · FAIL.** Testing ejecutó `npm run lint` y encontró una llamada a `Date.now()` durante el render de `screening-reservation.tsx`. La regla `react-hooks/purity` exige que el componente renderice a partir de sus entradas. Testing remitió el fallo a Develop para mover el cálculo a un límite del servidor.
- Vitest pasó 6 pruebas unitarias y 6 de integración con PostgreSQL. La integración incluyó dos conexiones distintas esperando por el último cupo, cancelación repetida, aislamiento del invitado, control de permisos y el cambio de día en La Paz.


## Correcciones y segunda revisión

- Develop trasladó el cálculo de función iniciada al servidor. Testing volvió a ejecutar lint y verificó que la corrección conservaba las reglas de reserva.
- **CB-06 · FAIL.** Las primeras comprobaciones con Axe a 390 y 1440 píxeles detectaron `label-content-name-mismatch` en enlaces de horarios. La etiqueta accesible no incluía la fecha que mostraba el enlace. Develop corrigió el nombre accesible para que partiera de la fecha y la hora visibles.
- Tras los ajustes, Testing verificó de nuevo la versión final, incluida la configuración TLS del adaptador. El resultado fue **PASS para CB-01 a CB-07**. Pasaron lint, tipos, build y 18 pruebas, repartidas en 7 unitarias, 6 de integración con PostgreSQL y 5 de Playwright. Los recorridos incluyeron teclado, dos contextos separados y comprobaciones de Axe en las tres pantallas a 390 y 1440 píxeles.

## Revisión de los perfiles y skills

Testing comparó las guías nuevas con el código y las pruebas. Su revisión corrigió la descripción de la prueba de concurrencia para reflejar dos conexiones independientes y comprobó que el skill de publicación exigiera completar la reserva y cancelación en el dominio público para cerrar CB-08. Se validaron cuatro skills con YAML válido, ambos perfiles TOML y los enlaces internos.
