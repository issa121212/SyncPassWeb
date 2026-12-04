# Reglas de negocio de SyncPassWeb

## Roles y navegación

identity.ts normaliza los grupos de Cognito con equivalencias del backend: docente/profesor/coordinador -> DOCENTE; estudiante/alumno/monitor/recepción -> VOLUNTARIO; beneficiario/asistente -> PARTICIPANTE; administrador -> ADMIN y DOCENTE. Sin grupos reconocidos se utiliza PARTICIPANTE. El rol prioritario del dashboard es ADMIN, DOCENTE, VOLUNTARIO y PARTICIPANTE.

| Función web                   | Participante      | Estudiante/voluntario               | Docente                              | ADMIN                               |
| ----------------------------- | ----------------- | ----------------------------------- | ------------------------------------ | ----------------------------------- |
| Ver eventos                   | Sí                | Sí                                  | Sí                                   | Sí                                  |
| Gestión de proyectos          | No                | No                                  | Propios                              | Todos según reglas                  |
| Crear/editar eventos          | No                | No                                  | Proyectos propios                    | Sí                                  |
| Cancelar/eliminar eventos     | No                | No                                  | Propios y restricciones de historial | Sí, con restricciones               |
| Inscribirse/ver inscripciones | Sí                | No por ese rol únicamente           | No por ese rol únicamente            | No por ese rol únicamente           |
| Mostrar QR personal           | Sí                | No por ese rol únicamente           | No por ese rol únicamente            | No por ese rol únicamente           |
| Recepción de asistencia       | No                | Sí                                  | Proyectos propios                    | Sí                                  |
| Responder encuesta            | Sí, con presencia | Solo con rol PARTICIPANTE adicional | Solo con rol PARTICIPANTE adicional  | Solo con rol PARTICIPANTE adicional |
| Consultar encuestas           | No                | No por ese rol únicamente           | Proyectos propios                    | Eventos autorizados por la API      |

Las cuentas con varios roles combinan permisos. El backend comprueba cada solicitud. Aunque la API permite consultar proyectos a usuarios autenticados, la sección web de gestión se ofrece a coordinación.

La capacidad de responder encuesta requiere PARTICIPANTE y presencia confirmada; la consulta de respuestas requiere DOCENTE responsable o ADMIN. Una cuenta con roles adicionales puede disponer de ambas capacidades.

## Identidad y capacidades

La sesión OIDC debe estar activa y no vencida. Wouter mantiene `/app/encuestas` dentro de `RequireAuth`. Los roles se obtienen del contexto de identidad y se evalúan como un conjunto, no solo por el rol principal del dashboard.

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
- Android conserva ENFORCE en eventos con zona configurada: fuera de radio, sin datos, impreciso o antiguo se rechaza sin escribir presencia. Los eventos sin zona conservan la decisión SIN_ZONA del backend.
- La idempotencia usa `clientUuid` único. Un reintento con el mismo UUID devuelve la asistencia previa; uno asociado a otro registro responde 409.
- Solo se anuncia éxito cuando el servidor devuelve `esPresente=true` para el evento solicitado.

Los diálogos de confirmación de eliminación y cancelación existentes se conservan con sus formularios y foco. Guardar una encuesta es una operación actualizable: se confirma mediante el resultado del servidor, sin agregar un diálogo de confirmación innecesario.

## Proyectos y eventos

- La identidad de propietario se compara por identificador de usuario, nunca por el nombre visible. El backend vuelve a comprobar rol y responsable al escribir.
- Un proyecto con eventos asociados no se elimina: el servidor rechaza la operación.
- La fecha de fin de un proyecto no puede ser anterior a su fecha de inicio cuando ambas están definidas.
- Crear/editar un evento exige permisos sobre su proyecto. Si cambia de proyecto, se necesitan permisos sobre el origen y el destino.
- Un evento con historial no se elimina desde la interfaz; se cancela por edición del estado CANCELADO, conservando inscripciones y asistencias. El servidor decide conflictos concurrentes.
- Cero cupos significa sin límite. Las validaciones impiden cupos inválidos y el servidor controla disponibilidad e inscritos.
- Fecha y hora del evento son LocalDateTime sin zona. No convertir automáticamente ese valor a UTC. Las marcas de asistencia y encuesta son instantes con zona.
- Las coordenadas opcionales del editor deben aparecer juntas o ambas vacías. Los límites de latitud, longitud y radio se validan en el formulario y en la API. El editor de un evento no acredita que su receptor o participante se encuentre allí.

## Inscripción y credenciales QR

El participante se inscribe con el QR del evento si estado y cupos lo permiten. Inscribir no confirma presencia. El servidor puede inscribir implícitamente durante recepción si hay cupos; no se exige una inscripción manual previa en todos los casos.

El QR personal identifica a su titular y se aplica al evento elegido por recepción. El prefijo histórico ESTUDIANTE no convierte al participante en recepción. Los formatos vinculados a evento deben coincidir con el destino. El QR no lleva access tokens ni garantiza firma/caducidad; puede copiarse y depende de un receptor autorizado.

## Casos de identidad y sesión

| Caso                                              | Comportamiento y límite                                                                                                                             |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cuenta inexistente o contraseña incorrecta        | Cognito no completa la autenticación. La web no crea una sesión de negocio ni sustituye ese rechazo por un usuario local.                           |
| Cuenta sin confirmar o recuperación de contraseña | Depende de los flujos y configuración de Cognito. No se implementa una gestión propia de contraseñas en React. No se ensayaron todos esos desafíos. |
| Sin grupos reconocidos                            | Una identidad ya autenticada se presenta como PARTICIPANTE; no se convierte en docente o ADMIN. El backend aplica su propia normalización.          |
| Sesión local vencida                              | RequireAuth devuelve al acceso y conserva un destino seguro bajo /app.                                                                              |
| Renovación fallida con token local aún vigente    | AuthBoundary no oculta una sesión todavía válida solo por un error de renovación; la API puede rechazarla y mostrar el error.                       |
| API devuelve 401                                  | La operación no se confirma. Se pide cerrar sesión y volver a ingresar; no se promete una renovación transparente exitosa.                          |
| API devuelve 403                                  | Puede faltar rol o responsabilidad. Un 403 de CORS debe diagnosticarse aparte de un rechazo de negocio.                                             |
| Cambio de cuenta                                  | QueryProvider se recrea por sub para no compartir la caché de negocio entre identidades.                                                            |
| Cerrar sesión                                     | Primero se elimina la sesión local y después se navega al logout de Cognito. No significa revocación inmediata de todos los JWT ya emitidos.        |

La web no ofrece un formulario propio de alta de usuarios ni asignación de roles.
Que Hosted UI muestre una opción de registro depende de Cognito; no se declara
un registro público completo ensayado en esta entrega.

## Alcance de la idempotencia observada

El reintento de una captura conserva su UUID; un nuevo escaneo puede tener otro
UUID. El backend también reconoce la presencia ya registrada para el mismo
participante/evento. En el ensayo físico de Prueba B el usuario repitió lectura
y confirmación y comunicó que el contador permaneció en un presente. Eso no
acredita todas las carreras concurrentes ni todos los conflictos de UUID.
