# Vistas implementadas, evidencia y backlog

## Cómo leer esta matriz

Las capturas provienen de Chromium y del código real, usando cuentas y respuestas ficticias. Son evidencia visual de implementación, no una reconstrucción de un prototipo aprobado. El enlace de Figma todavía no se proporcionó: el prototipo queda pendiente para todas las vistas, con [prompt de preparación](FIGMA_PROMPT.md).

| Vista / ruta                           | Funcionalidad implementada                                                   | Evidencia                                                                                                              | Pendiente específico                                                   |
| -------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Login `/`                              | Acceso Cognito y manejo de error; protección de rutas                        | [Login](evidence/views/01-login.png)                                                                                   | Ensayo real de login/logout y enlace de Figma                          |
| Callback `/auth/callback`              | Procesamiento OIDC y estado de carga                                         | Código `auth/config.ts` y pruebas de retorno seguro                                                                    | No tiene vista final independiente ni captura de callback real         |
| Inicio docente/ADMIN `/app`            | Accesos de coordinación según capacidades                                    | [Docente](evidence/views/02-dashboard-docente.png)                                                                     | ADMIN comparte layout; no se afirma captura separada por rol           |
| Inicio participante `/app`             | Actividades, inscripciones y encuestas                                       | [Participante](evidence/views/06-dashboard-participante.png)                                                           | Ensayo con cuenta real                                                 |
| Inicio estudiante/recepción `/app`     | Eventos y recepción; capacidades adicionales si es multirrol                 | [Recepción](evidence/views/08-dashboard-recepcion.png)                                                                 | Ensayo con cuenta real                                                 |
| Proyectos `/app/proyectos`             | Consulta, CRUD, validación y restricciones por responsable                   | [Listado](evidence/views/03-proyectos.png), [formulario](evidence/views/05-formulario-proyecto.png)                    | Recorrido CRUD real en API y Figma                                     |
| Eventos `/app/eventos`                 | Consulta, búsqueda, CRUD, cancelación y bloqueo de eliminación con historial | [Eventos](evidence/views/04-eventos.png)                                                                               | Datos reales, estados y comprobación de permisos en backend desplegado |
| Inscripciones `/app/inscripciones`     | Consulta personal, inscripción, estado de presencia y QR                     | [Inscripciones y QR](evidence/views/07-inscripciones-qr.png)                                                           | No incluye cola offline web                                            |
| Recepción `/app/asistencias`           | Selección de evento, lectura por cámara/imagen, confirmación y asistentes    | [Recepción confirmada](evidence/views/09-recepcion-confirmada.png)                                                     | Activación web sin GPS, tokens reales y cámara física                  |
| Encuesta personal `/app/encuestas`     | Presencia, precarga, respuesta/actualización y borrador ante error           | [Confirmación](evidence/views/10-encuesta-participante.png), [error móvil](evidence/views/12-encuesta-movil-error.png) | Ensayo real contra API                                                 |
| Consulta de encuestas `/app/encuestas` | Respuestas, puntuaciones y comentarios autorizados                           | [Docente](evidence/views/11-encuestas-docente.png)                                                                     | No hay estadísticas o exportaciones inventadas                         |
| Encuestas multirrol `/app/encuestas`   | Respuesta y consulta disponibles al mismo tiempo                             | [Multirrol](evidence/views/13-encuestas-multirrol.png)                                                                 | Ensayo con cuentas reales multirrol                                    |
| Sección restringida `/app/:module`     | Mensaje de sección inexistente/no autorizada y retorno                       | [Sin capacidad](evidence/views/14-seccion-no-disponible.png)                                                           | No sustituye el 403 de la API                                          |
| Ruta desconocida                       | Regreso seguro mediante Wouter                                               | Prueba de navegador del historial                                                                                      | No se presenta como una página 404 independiente                       |

El callback y los estados de carga/error no se describen como módulos de negocio adicionales. Los formularios de crear/editar reutilizan organismos y diálogos; no se cuentan como páginas enrutadas independientes.

## Backlog priorizado

| Prioridad | Trabajo pendiente                                                     | Evidencia para cerrarlo                                                  |
| --------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Alta      | Configurar o verificar excepción web en EC2 conservando ENFORCE móvil | Registrar configuración no secreta y resultados con ambos clientes OAuth |
| Alta      | Ensayar flujo compartido con API real y datos de prueba               | Inscripción, presencia, encuesta y consulta coherentes en web/Android    |
| Alta      | Confirmar login, logout, callback y recarga interna en Vercel         | Ejecución real sin registrar tokens ni contraseñas                       |
| Media     | Figma de las vistas y estados                                         | Enlace del prototipo y correspondencia con esta matriz                   |
| Media     | Cámara física, teclado virtual, zoom y más navegadores                | Dispositivo/navegador, escenario y resultado documentados                |
| Futura    | Paginación si la cantidad de datos lo exige                           | Medición de tamaño y decisión de UX                                      |
| Futura    | Exportaciones o analítica de encuestas                                | Requisitos y contrato definidos antes de implementarlos                  |

Los pendientes no se marcan como hechos por existir un mock o una captura. Esta etapa no añade registro offline, encuestas estadísticas ni funcionalidades fuera del contrato del backend.
