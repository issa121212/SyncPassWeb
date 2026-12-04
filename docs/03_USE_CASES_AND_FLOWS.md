# Casos de uso, flujos y guía de uso

## Flujo compartido

Docente crea → participante se inscribe → recepción registra → participante responde → docente consulta.

La inscripción, la recepción y las encuestas son pasos distintos. El estado de presencia proviene del backend. La recepción web sin GPS usa una excepción explícita de canal en el backend. El 4 de diciembre se ensayaron acceso, recepción y encuesta en la Preview con API real; cada resultado observado o comunicado se distingue en la [validación ampliada](../docs_2/WEB_REVIEW_2026-12-04.md).

## Acceso y tareas de coordinación

### Iniciar y cerrar sesión

Abrir la raíz, pulsar Continuar con Cognito y autenticarse con una cuenta de prueba. El callback vuelve al área correspondiente. Una sesión ya abierta en Cognito puede evitar que vuelva a pedir contraseña.

El saludo usa name, luego given_name/email y finalmente Usuario. No utiliza el sub como nombre. Cerrar sesión mediante el botón de la interfaz para limpiar la sesión y gestionar la salida de Cognito. No basta cambiar de URL para cambiar de usuario.

### Crear o modificar un proyecto

Entrar a Proyectos desde coordinación, crear un registro con nombre y datos del contrato y guardar. Para editar, abrir la acción de la tarjeta. Eliminar exige confirmación y se rechaza si hay eventos asociados. Una cuenta que no es responsable ni ADMIN no puede modificarlo.

### Crear, editar o cancelar un evento

Seleccionar un proyecto administrable por nombre, completar fecha y hora separadas, cupos y ubicación opcional y guardar. La edición precarga datos. Cambiar de proyecto requiere permisos sobre ambos. Cancelar se realiza editando el estado a CANCELADO; eliminar requiere confirmación y ausencia de historial incompatible. Un rechazo conserva el formulario y su borrador.

Los formularios web utilizan controles nativos y diseño adaptable: no son el editor Android de tres pasos. El docente también dispone de consulta de encuestas y recepción según sus permisos; ADMIN comparte el dashboard de coordinación.

### Inscribirse y mostrar el QR

El participante entra a Eventos, elige una actividad habilitada y se inscribe. En Mis inscripciones consulta el estado de presencia y muestra su QR a recepción. No hay automarcación ni cancelación individual de inscripción en la entrega. El dashboard incluye Eventos, Inscripciones y Encuestas.

### Usar web y teléfono juntos

Si el PC no tiene cámara, iniciar participante en la web y mostrar su QR. En el teléfono, entrar en Android como voluntario o docente responsable, abrir el evento correcto y escanear. Ambos clientes deben consumir la misma API.

La credencial personal `ESTUDIANTE_<id>` se aplica al evento seleccionado por recepción. El prefijo es histórico; su titular debe ser un participante. El QR Android vinculado `SYNC_PASS:ASISTENCIA:<eventoId>:<usuarioId>` se valida contra el evento de destino y se rechaza si es otro.

No hace falta inscribirse manualmente antes de todo escaneo: el servidor puede crear la inscripción si hay cupos y el estado lo permite.

## CU-01: responder una actividad

Actor: participante con sesión vigente.

1. Abre Encuestas desde el menú o el enlace de una inscripción con presencia.
2. Selecciona una actividad inscrita o con presencia registrada. El enlace lleva a la sección; la actividad se elige explícitamente.
3. La página consulta la asistencia personal. Si no existe o no está confirmada, explica la condición y ofrece comprobarla de nuevo.
4. Con presencia confirmada, completa satisfacción, utilidad y comentario opcional.
5. Envía. Los controles y la selección de actividad quedan bloqueados durante la operación.
6. Tras recibir una respuesta válida, la página confirma el guardado y actualiza las consultas relacionadas.

Alternativas: error de red, sesión, permisos o regla de negocio: mostrar el mensaje y conservar el borrador. No afirmar que se guardó si el servidor rechazó o devolvió datos incompatibles. Tras un error de conexión puede haberse procesado la solicitud: comprobar la respuesta al recuperar conexión; PUT actualiza la encuesta de la misma asistencia.

## CU-02: recuperar y actualizar

Actor: participante con una encuesta anterior.

1. Elige la actividad.
2. La encuesta incluida en la asistencia personal precarga sus puntuaciones y comentario.
3. Cambia los campos y pulsa Actualizar respuesta.
4. El servidor actualiza la encuesta asociada a su asistencia; la web confirma el resultado.

Un borrador local por actividad tiene prioridad sobre la precarga mientras la página permanece montada para evitar sobrescribir una edición con una recarga de consultas. Al abandonar la página, la siguiente entrada vuelve a obtener la respuesta del servidor.

## CU-03: consultar respuestas

Actor: docente responsable o ADMIN.

1. Abre Encuestas.
2. El docente ve solo eventos pertenecientes a proyectos donde coincide su identificador de usuario con el responsable. ADMIN puede seleccionar los eventos del catálogo sin ese filtro.
3. Selecciona uno y se solicita GET de encuestas del evento.
4. La página muestra puntuaciones, comentarios y fecha recibidos. Si no hay respuestas, muestra un estado vacío.
5. Puede actualizar la consulta. Si la API devuelve 403, se muestra el rechazo y no se presenta la información anterior como una consulta válida.

## CU-04: cuenta multirrol

Actor: cuenta que es participante y docente o ADMIN.

La página ofrece tanto Mi respuesta como Respuestas del evento cuando ambas capacidades correspondan a la actividad seleccionada. El rol principal no oculta la capacidad secundaria. Guardar la respuesta personal actualiza también la lista visible de respuestas de ese evento.

## CU-05: registrar asistencia por web

Actor: docente responsable, ADMIN o recepción autorizada.

1. Abre Control de asistencia y elige un evento habilitado para su rol o proyecto.
2. El sistema muestra los asistentes y, si el evento está programado o en curso, permite leer el QR por cámara o imagen.
3. Lee el QR del participante. El cliente valida el formato y el evento antes de continuar.
4. Confirma la captura. El envío incluye el QR, un `clientUuid`, la marca temporal y `esPresente`, sin coordenadas.
5. El backend valida permisos, titular, evento, estado, cupos e idempotencia. En canal web autorizado registra la ubicación como no verificada; en Android aplica la geocerca.
6. Solo con una respuesta válida se anuncia la asistencia y se actualizan asistentes y eventos.

Alternativas: QR inválido o de otro evento: se rechaza sin enviar. Error de red o 5xx: se conserva la captura y se permite reintentar con el mismo UUID. QR correspondiente a un registro distinto: el servidor responde 409 y no se anuncia éxito. Cámara denegada: se ofrece leer una imagen. Evento cerrado: solo se consulta la asistencia existente.

La captura no se presenta como ubicación comprobada. El cierre de cámara ocurre al leer, al cambiar de evento y al desmontar la vista.

## Estados y casos borde

- Carga: indicador accesible mientras se consultan eventos, permisos, asistencia o respuestas.
- Vacío: ausencia de actividades elegibles o de respuestas del evento.
- Error: red, 401/403, asistencia inexistente o contrato incompatible; no inventar datos.
- Éxito: respuesta validada del servidor y consultas relacionadas invalidadas.
- Cambio de actividad: borradores independientes dentro de la página; nunca precargar una respuesta de un evento distinto.
- Recepción sin otra capacidad: no se monta el área de encuestas ni se solicitan datos de esa sección.
- Navegación: `/app/encuestas` usa Wouter y conserva protección OIDC, títulos, foco del contenido principal y enlace de regreso al inicio.

## Verificación realizada y pendiente

Las pruebas automatizadas usan Vitest, Testing Library, jsdom y un fetch controlado. Comprueban permisos y estados de la vista sin Cognito ni EC2 reales; la recepción cubre confirmación, reintento, errores, liberación de cámara y ausencia de éxito ficticio. Las pruebas de backend usan JWT sintéticos y no se suman a la cobertura React.

Browser Mode y los modelos C4 están en ../docs_2/TESTING_AND_LIMITATIONS.md y ARCHITECTURE.md; los límites de las comprobaciones reales siguen explícitos.

## Diagnóstico de errores habituales

- 401: sesión/token no válido para API; cerrar sesión y volver a entrar.
- 403: rol insuficiente o proyecto ajeno.
- 409: historial o relaciones impiden la operación.
- 422: evento cerrado, cupo agotado u otra regla del negocio.
- Sin cámara: usar una imagen del QR o escanear desde otro dispositivo.
- Sin servidor: no se confirma la escritura; refrescar después de recuperar el servicio.

Una lista con datos de caché no demuestra conexión actual. La información recibida puede quedar visible junto al aviso de error.

Guía operativa: [RUN_AND_DEPLOYMENT.md](../docs_2/RUN_AND_DEPLOYMENT.md). Los mensajes y estados no sustituyen las comprobaciones de permisos en el servidor.

## CU-06: acceso fallido o sesión interrumpida

Actor: persona que intenta entrar o usuario cuya sesión deja de ser válida.

1. La raíz ofrece Continuar con Cognito; no recoge contraseñas en un formulario propio.
2. Si no se puede abrir el login, se informa y se habilita reintento conservando destino.
3. Si Cognito rechaza la cuenta o sus credenciales, no existe un login exitoso de la web.
4. Si falla el retorno OIDC y no hay sesión vigente, AuthBoundary muestra recuperación hacia inicio.
5. Si la API rechaza una operación con 401, no se simula guardado: el usuario debe recuperar su acceso.

La confirmación de cuenta, MFA y recuperación externa se rigen por Cognito y no
se presentan como pantallas implementadas dentro de SyncPassWeb.

## CU-07: backend inaccesible o cámara no disponible

Si el catálogo falla, se muestra error y se permite actualizar; datos cacheados
no son una lectura nueva. Si una escritura pierde la conexión, puede haber
llegado al servidor: actualizar antes de repetir una creación y reutilizar la
captura/UUID cuando el flujo de recepción permite reintento. No hay cola offline web.

La cámara requiere HTTPS y permiso. Si falla, se ofrece imagen del QR; esa
alternativa tampoco confirma presencia sin API. La foto se decodifica localmente;
se envía el texto QR, no el archivo de imagen. Al salir se liberan recursos.

## Ensayo físico complementario

PC: participante2 con QR visible. Moto g82: recepción desde la misma Preview web.
Evento: Prueba B. El usuario confirmó lectura y presencia desde cámara física;
el asistente actualizó el PC y observó dos inscritos, un presente y encuesta
habilitada. El usuario informó reescaneo sin aumento del contador y respuesta
y actualización de encuesta reflejadas. No se atribuye a este ensayo un CRUD
docente completo ni el logout externo de todos los dispositivos.
