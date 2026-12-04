# Flujo de datos

1. Una URL de `/app` pasa por `RequireAuth`. Si no hay sesión válida, se guarda la ruta local en el estado del historial y se redirige al acceso.
2. `LoginPage` entrega esa ruta a Cognito como estado OIDC. Al volver a `/auth/callback`, el proveedor procesa el código, restaura una ruta segura bajo `/app` y notifica a Wouter mediante `popstate`.
3. Con sesión vigente, `QueryProvider` se monta con una clave derivada de `profile.sub`; al cambiar de cuenta se crea otra caché. `IdentityProvider` deriva roles de los claims.
4. Los hooks crean servicios con `useHttpClient`. El cliente agrega `Authorization: Bearer`, omite cookies, combina cancelación del consumidor con timeout y normaliza errores de red y HTTP.
5. Los servicios validan la respuesta desconocida con Zod antes de entregarla a las vistas. El backend sigue siendo la autoridad final para autenticación y permisos.

## Convenciones de mantenimiento

- Toda ruta privada debe permanecer debajo de `RequireAuth`.
- Cada respuesta nueva debe validarse antes de entrar en la caché o en la interfaz.
- Las query keys no deben mezclar sujetos autenticados; conservar el límite de `QueryProvider` por `sub`.
- No colocar secretos en `VITE_`; solo valores que puedan ser públicos en el navegador.

## Encuestas

La página filtra eventos por capacidades y responsable. Al seleccionar una actividad personal se consulta su asistencia, incluida la encuesta anterior. Con presencia confirmada se habilita el formulario. Al guardar, el cliente valida Request/Response y el hook actualiza la encuesta personal e invalida consultas personales, respuestas, eventos y asistentes. El docente o ADMIN consulta el listado del evento mediante otro hook. Una cuenta multirrol puede ejecutar ambos flujos en la misma vista.

Los borradores por actividad son estado local de la página; no se guardan tokens ni se implementa una cola offline web.

## Recepción web

1. `AttendancePage` consulta eventos y, cuando corresponde, proyectos y el usuario actual para filtrar por responsable. El evento se elige explícitamente.
2. `AttendanceConsole` pide la lista de asistentes y habilita cámara o imagen solo para eventos `PROGRAMADO` o `EN_CURSO`.
3. El QR se valida en el cliente antes de enviar (`ESTUDIANTE_{id}` o formato legado del mismo evento). La captura no se envía hasta que el usuario confirma.
4. El POST usa el access token OIDC (`Authorization: Bearer`) y el cuerpo `{ codigoQr, clientUuid, marcadoEn, esPresente:true }`, sin coordenadas.
5. El backend valida rol, responsable, titular, evento, estado, cupo e idempotencia. Para el canal web autorizado registra la ubicación como no verificada; para Android conserva la geocerca.
6. Con `esPresente=true` y `eventoId` coincidente, el hook actualiza la caché de asistentes e invalida `attendance` y `events`. Un reintento reutiliza el mismo `clientUuid`.
7. La cámara se libera al leer un QR, al cambiar de evento o al desmontar el componente mediante `AbortController` y `MediaStreamTrack.stop()`.

El navegador no inventa coordenadas, no presenta la recepción web como ubicación comprobada y no persiste una cola offline. La sesión OIDC vive en `sessionStorage`; la caché de consultas, en memoria y por sujeto autenticado.

## Guardar un evento y actualizar la vista

EventForm valida el estado de formulario. eventPayload forma el cuerpo tipado, concatena fecha/hora y transforma números/vacíos. EventsPage coordina la acción, useEvents ejecuta la mutación y eventService usa clients/http. El servicio valida la respuesta con Zod antes de que React Query actualice la caché y la vista.

Si el servidor rechaza la operación, la interfaz conserva el formulario y muestra el error, incluidos errores por campo cuando el contrato los provee. No se crea un éxito local que sustituya a la API.

## Estado de UI y estado remoto

useState conserva campos y selección; useRef protege acciones frente a pulsaciones inmediatas repetidas. React Query guarda los resultados remotos. El staleTime general es de 30 segundos y las escrituras no tienen reintento automático; la consulta de asistencia de encuesta usa staleTime=0 para comprobar presencia de nuevo.

La caché vive en memoria y se recrea por sujeto autenticado. Las claves contienen la entidad/evento; no es obligatorio repetir el sub en todas las claves porque el proveedor ya aísla las cuentas. No copiar indiscriminadamente resultados a estados locales ni presentar una lista cacheada como disponibilidad actual del servidor.

## Desconexión, cancelación y cambio de identidad

Las lecturas reciben AbortSignal para cancelar trabajo que ya no corresponde.
El cliente combina esa señal con un timeout de 20 segundos. No hay reintento
automático de escrituras. Una respuesta incompatible se rechaza antes de
entrar en la caché; no se transforma silenciosamente en una lista vacía exitosa.

El flujo de captura conserva el UUID durante un reintento. La cámara tiene
su propio ciclo de apertura y liberación. Ninguno de esos estados sobrevive
como cola duradera al cierre de la pestaña. Los borradores de encuesta se
conservan en memoria por actividad mientras la página permanece montada.

La actualización desde otro dispositivo requiere refetch/invalidation o la
acción Actualizar. En Prueba B el PC mostró inicialmente datos anteriores;
al actualizar mostró asistencia registrada y enlace de encuesta. Es coherencia
por consulta, no un canal de tiempo real ni una notificación push.
