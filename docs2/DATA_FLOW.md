# Flujo de datos

1. Una URL de `/app` pasa por `RequireAuth`. Si no hay sesión válida, se guarda la ruta local en el estado del historial y se redirige al acceso.
2. `LoginPage` entrega esa ruta a Cognito como estado OIDC. Al volver a `/auth/callback`, el proveedor procesa el código, restaura una ruta segura bajo `/app` y notifica a Wouter mediante `popstate`.
3. Con sesión vigente, `QueryProvider` se monta con una clave derivada de `profile.sub`; al cambiar de cuenta se crea otra caché. `IdentityProvider` deriva roles de los claims.
4. Los hooks crean servicios con `useHttpClient`. El cliente agrega `Authorization: Bearer`, omite cookies, combina cancelación del consumidor con timeout y normaliza errores de red y HTTP.
5. Los servicios validan la respuesta desconocida con Zod antes de entregarla a las vistas. El backend sigue siendo la autoridad final para autenticación y permisos.

## Convenciones para las siguientes etapas

- Toda ruta privada debe permanecer debajo de `RequireAuth`.
- Cada respuesta nueva debe validarse antes de entrar en la caché o en la interfaz.
- Las query keys no deben mezclar sujetos autenticados; conservar el límite de `QueryProvider` por `sub`.
- No colocar secretos en `VITE_`; solo valores que puedan ser públicos en el navegador.

## Encuestas — etapa 2

La página filtra eventos por capacidades y responsable. Al seleccionar una actividad personal se consulta su asistencia, incluida la encuesta anterior. Con presencia confirmada se habilita el formulario. Al guardar, el cliente valida Request/Response y el hook actualiza la encuesta personal e invalida consultas personales, respuestas, eventos y asistentes. El docente o ADMIN consulta el listado del evento mediante otro hook. Una cuenta multirrol puede ejecutar ambos flujos en la misma vista.

Los borradores por actividad son estado local de la página; no se guardan tokens ni se implementa una cola offline web. La integración de recepción sin GPS queda en la etapa 3.
