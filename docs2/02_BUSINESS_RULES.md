# Reglas de negocio — etapas 2 y 3

## Identidad y capacidades

La sesión OIDC debe estar activa y no vencida. Wouter mantiene `/app/encuestas` dentro de `RequireAuth`. Los roles se obtienen del contexto de identidad y se evalúan como un conjunto, no solo por el rol principal del dashboard.

| Capacidad                          | Participante                 | Docente                                  | ADMIN                                    | Estudiante/recepción      |
| ---------------------------------- | ---------------------------- | ---------------------------------------- | ---------------------------------------- | ------------------------- |
| Responder o actualizar su encuesta | Sí, con presencia confirmada | Si además es participante                | Si además es participante                | Si además es participante |
| Consultar respuestas del evento    | No                           | Solo proyectos de los que es responsable | Todos los eventos autorizados por la API | No                        |

Una cuenta multirrol puede tener ambas capacidades en la misma página. La condición de responsable se comprueba con la identidad de `/api/usuarios/me` y el responsable del proyecto; no con nombres ni correos. Si falla la comprobación, no se monta la consulta del docente. ADMIN no necesita esa consulta adicional para establecer su capacidad. El backend vuelve a validar cada operación.

## Encuestas

- Inscribirse no equivale a estar presente. La lista de eventos permite elegir actividades inscritas o con presencia, pero el formulario se habilita a partir de `GET /api/eventos/{id}/asistencias/me` y `esPresente=true`.
- No se envía una encuesta si falla la consulta de asistencia. Un 404 de ese endpoint se presenta como asistencia todavía no registrada. Un 401, 403 u otro error se informa sin simular presencia.
- Satisfacción y utilidad son enteros obligatorios entre 1 y 5.
- El comentario es opcional, con máximo de 2.000 caracteres. Se recorta el espacio exterior y un comentario vacío se envía como `null`.
- El backend permite crear o actualizar una misma respuesta mediante PUT. La respuesta existente se obtiene en `AsistenciaResponse.encuesta`; no se inventa una ruta GET de encuesta personal.
- No se exige que el evento esté finalizado ni se bloquea por `encuestaRespondida`: esas restricciones no existen en el servicio de encuestas revisado. La presencia y los permisos son la condición definitiva del servidor.
- La web no asigna ID ni fecha de envío: utiliza los valores devueltos por el servidor.
- Las respuestas del docente muestran solo los datos disponibles: persona, puntuaciones, comentario y fecha. No se calculan promedios ni estadísticas.

## Escrituras, errores y caché

El envío usa un bloqueo inmediato con una referencia, además del estado pendiente de React Query. Se deshabilitan controles y cambio de actividad mientras se guarda. No se reintentan escrituras automáticamente. Solo se anuncia éxito después de validar la respuesta del servidor.

Los campos no se limpian ante un rechazo. Los borradores se conservan por actividad mientras se permanece en la página, incluso al cambiar de actividad y regresar. Son estado en memoria: no hay persistencia offline, no se garantizan tras recargar o salir de la página y no se comparte estado entre cuentas.

Después de guardar se actualiza la respuesta personal y se invalidan asistencia personal, respuestas del evento, eventos y asistentes. La caché sigue dentro de `QueryProvider`, recreado por sujeto autenticado.

## Recepción web

- Solo DOCENTE, ADMIN y VOLUNTARIO pueden escanear; el endpoint exige esos roles y el servicio vuelve a validar responsable y titular. El receptor no puede registrar su propia asistencia.
- El QR debe pertenecer a un participante y, en el formato legado, al evento seleccionado. Un evento cancelado o finalizado no admite nuevas asistencias.
- Si la persona no estaba inscrita, se inscribe al confirmar presencia y se respetan los cupos.
- La web no envía coordenadas. El backend registra `WEB_NO_VERIFICADA` y `PRESENCIA_ASUMIDA_POR_RECEPCION` solo si el access token pertenece a un cliente web autorizado.
- La excepción identifica un cliente OAuth; no demuestra ubicación ni dispositivo físico. No se presenta la recepción web como geolocalización comprobada.
- Android conserva la geocerca `ENFORCE`: fuera de radio, sin datos, impreciso o antiguo se rechaza sin escribir presencia.
- La idempotencia usa `clientUuid` único. Un reintento con el mismo UUID devuelve la asistencia previa; uno asociado a otro registro responde 409.
- Solo se anuncia éxito cuando el servidor devuelve `esPresente=true` para el evento solicitado.

Los diálogos de confirmación de eliminación y cancelación existentes se conservan con sus formularios y foco. Guardar una encuesta es una operación actualizable: se confirma mediante el resultado del servidor, sin agregar un diálogo de confirmación innecesario.
