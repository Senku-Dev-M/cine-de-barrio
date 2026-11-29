---
name: cine-release
description: Publicar o verificar Cine de Barrio en Vercel y Supabase. Usar al preparar una entrega, configurar el entorno de producción o diagnosticar por qué el dominio estable no permite completar la reserva pública.
---

# Publicar Cine de Barrio

## Preparación

1. Confirma que el repositorio y la rama que observa Vercel corresponden a la entrega. Revisa el SHA, los cambios pendientes, la ejecución de GitHub Actions y el veredicto de Testing. Apunta una URL de producción anterior si hay un despliegue previo disponible para recuperación.
2. Identifica el proyecto de Vercel y el de Supabase por su nombre e identificador antes de cambiar nada. El esquema `cine` y el rol `cine_app` son la frontera operativa del proyecto. Si Postgres está compartido, comprueba que el rol solo dispone de los permisos necesarios y que `anon` y `authenticated` carecen de acceso al esquema.
3. Aplica las migraciones aprobadas antes del deploy que las necesita. Para cargar la demo, comprueba que queden próximas funciones en hora de La Paz. Ejecuta `scripts/db-setup.mjs` para una base desechable o el procedimiento de migración explícito del proveedor para un destino alojado.

## Variables

- Configura `DATABASE_URL` como variable sensible de **Production**. Debe usar el rol `cine_app` en el pooler de transacciones de Supabase.
- Añade `DATABASE_CA_CERT` con el PEM raíz que ofrece Supabase para su pooler. Elimina los parámetros SSL de la URL al configurar el PEM para que el driver preserve la comprobación de certificado y host.
- Confirma el acceso al esquema con el rol de aplicación desde un entorno que confíe en el PEM. Conserva las credenciales de administrador fuera del despliegue, logs, repo y evidencia.
- Si se usa el panel del proveedor, importa únicamente las variables de producción de esta app. Un formulario cargado o un build listo son señales intermedias. El flujo termina tras verificar el dominio.

## Verificar CB-08

1. Comprueba la configuración de Vercel Authentication del proyecto. Si el encargo exige desactivarla, verifica que el ajuste quede guardado en Deployment Protection. Identifica el alias estable de producción en Vercel. Abre ese dominio en un contexto privado sin cookies ni sesión de Vercel, y comprueba que el primer acceso muestra la cartelera. Confirma la visibilidad pública del repo de GitHub.
2. Abre una función futura con cupos. Entra como invitado, reserva, recarga, verifica la reserva en **Mis reservas** y cancélala. Confirma que vuelve el cupo y termina el recorrido sin una reserva de prueba activa. Valida que otro contexto limpio no herede la sesión.
3. Anota fecha UTC, SHA, alias estable, respuesta inicial, recorrido y resultado. Si falla, distingue protección de despliegue, build, configuración, TLS o comportamiento de la app. El HTTP 200 inicial acredita el acceso público. Marca CB-08 `PASS` solo cuando tanto el repo como el recorrido completo tengan evidencia y comparte entonces el alias verificado. Marca `FAIL` ante una mutación reproduciblemente fallida, aunque la comprobación local siga en `PASS`. Usa `BLOCKED` cuando falte acceso o evidencia para decidir.

Consulta [las directrices de Testing](../../../agents/DIRECTRICES.md) para la evidencia y [la verificación de Vercel](https://vercel.com/docs/deployment-protection) para identificar el estado de protección. Cuando corresponda, [los ajustes de TLS de Supabase](https://supabase.com/docs/guides/platform/ssl-enforcement) explican dónde obtener el certificado.
