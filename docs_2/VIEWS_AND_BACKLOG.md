# Trazabilidad visual y backlog de SyncPassWeb

## Cómo revisar el prototipo

El enlace único proporcionado por el equipo es
[Figma de SyncPass](https://www.figma.com/make/uPPTpKXtZsQYqNmkykbHjO/SyncPass-Mobile-Design-System). Abrirlo y seleccionar dentro la vista que
se desee comparar. No se requiere una URL distinta por frame. El nombre del
archivo no determina por sí solo su alcance; el equipo indicó que contiene
las vistas correspondientes. Queda por comprobar acceso del evaluador y
correspondencia visual completa; no se afirma una inspección automatizada de Figma.

Las capturas siguientes se obtuvieron del código en Chromium con datos
ficticios. No son exportaciones de Figma ni fotografías del ensayo real.

## Trazabilidad de cierre

| ID / vista a seleccionar en Figma         | Rol y ruta                                                | Código                                                                            | Captura implementada                                            | Estado y límite                                                                                             |
| ----------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| WEB-01 Acceso                             | Público, `/`                                              | [LoginPage](../src/pages/LoginPage.tsx)                                           | [01 login](evidence/views/01-login.png)                         | Implementado; login real observado. Recuperación de cuenta/MFA completos no ensayados.                      |
| WEB-02 Retorno de login                   | Sesión, `/auth/callback`                                  | [config OIDC](../src/auth/config.ts)                                              | Sin captura final separada: transición                          | Implementado y retorno real observado; no es un módulo de negocio adicional.                                |
| WEB-03 Inicio docente/ADMIN               | Coordinación, `/app`                                      | [DashboardDocente](../src/pages/DashboardDocente.tsx)                             | [02 docente](evidence/views/02-dashboard-docente.png)           | Implementado; ADMIN comparte composición. No hay captura ADMIN independiente.                               |
| WEB-04 Inicio participante                | Participante, `/app`                                      | [DashboardParticipante](../src/pages/DashboardParticipante.tsx)                   | [06 participante](evidence/views/06-dashboard-participante.png) | Implementado y sesión real de participante2 observada.                                                      |
| WEB-05 Inicio recepción                   | Estudiante/voluntario, `/app`                             | [DashboardEstudiante](../src/pages/DashboardEstudiante.tsx)                       | [08 recepción](evidence/views/08-dashboard-recepcion.png)       | Implementado; sesión real de recepción observada.                                                           |
| WEB-06 Listado de proyectos               | Docente/responsable o ADMIN, `/app/proyectos`             | [ProjectsPage](../src/pages/ProjectsPage.tsx)                                     | [03 proyectos](evidence/views/03-proyectos.png)                 | CRUD, búsqueda y permisos probados con HTTP controlado; no nuevo CRUD real completo en este ensayo.         |
| WEB-07 Crear/editar proyecto              | Coordinación, diálogo                                     | [ProjectForm](../src/components/organisms/projects/ProjectForm.tsx)               | [05 formulario](evidence/views/05-formulario-proyecto.png)      | Validación, borrador, conflicto y doble envío comprobados. Misma forma para crear/editar.                   |
| WEB-08 Eventos                            | Consulta autenticada y gestión autorizada, `/app/eventos` | [EventsPage](../src/pages/EventsPage.tsx)                                         | [04 eventos](evidence/views/04-eventos.png)                     | Catálogo real observado; CRUD/cancelación probados con datos controlados.                                   |
| WEB-09 Crear/editar/cancelar evento       | Docente responsable/ADMIN, diálogo                        | [EventForm](../src/components/organisms/events/EventForm.tsx)                     | Sin captura específica; 04 contextualiza el listado             | Implementado y probado; falta imagen específica del formulario y confirmación, no el código del formulario. |
| WEB-10 Inscripciones y QR                 | Participante, `/app/inscripciones`                        | [RegistrationsPage](../src/pages/RegistrationsPage.tsx)                           | [07 QR](evidence/views/07-inscripciones-qr.png)                 | QR personal y estado real observados; no publica QR de la cuenta real.                                      |
| WEB-11 Cámara y confirmación de recepción | Docente/ADMIN/voluntario, `/app/asistencias`              | [AttendanceConsole](../src/components/organisms/attendance/AttendanceConsole.tsx) | [09 confirmada](evidence/views/09-recepcion-confirmada.png)     | Cámara física y confirmación comunicadas por usuario; presencia observada en PC.                            |
| WEB-12 Lista de asistentes y reescaneo    | Recepción autorizada, `/app/asistencias`                  | [AttendancePage](../src/pages/AttendancePage.tsx)                                 | [09 recepción](evidence/views/09-recepcion-confirmada.png)      | Usuario confirmó reescaneo sin duplicar: un presente. No prueba todas las carreras concurrentes.            |
| WEB-13 Responder/actualizar encuesta      | Participante con presencia, `/app/encuestas`              | [PersonalSurvey](../src/components/organisms/surveys/PersonalSurvey.tsx)          | [10 respuesta](evidence/views/10-encuesta-participante.png)     | Guardado y actualización reflejados según ensayo informado por usuario.                                     |
| WEB-14 Consulta de encuestas              | Docente responsable/ADMIN, `/app/encuestas`               | [SurveyResponses](../src/components/organisms/surveys/SurveyResponses.tsx)        | [11 docente](evidence/views/11-encuestas-docente.png)           | Implementada y probada; no se atribuye al asistente inspección real de dos docentes.                        |
| WEB-15 Error y borrador móvil             | Participante, `/app/encuestas`                            | [SurveyForm](../src/components/organisms/surveys/SurveyForm.tsx)                  | [12 error móvil](evidence/views/12-encuesta-movil-error.png)    | Rechazo, conservación y reintento automatizados; no es pérdida real de conexión del teléfono.               |
| WEB-16 Cuenta multirrol                   | Capacidades acumuladas, `/app/encuestas`                  | [SurveysPage](../src/pages/SurveysPage.tsx)                                       | [13 multirrol](evidence/views/13-encuestas-multirrol.png)       | Implementado y automatizado; ensayo real de cuenta multirrol no realizado aquí.                             |
| WEB-17 Sección restringida                | Sesión sin capacidad, `/app/:module`                      | [ModulePage](../src/pages/ModulePage.tsx)                                         | [14 restringida](evidence/views/14-seccion-no-disponible.png)   | Guarda de UI comprobada; no sustituye autorización de API.                                                  |
| WEB-18 Navegación y adaptación            | Todos los roles, rutas privadas                           | [DashboardLayout](../src/components/templates/DashboardLayout.tsx)                | 02, 06, 08 y 12 anteriores                                      | Historial, foco y anchos 320/844 px comprobados; teclado virtual y auditoría WCAG completa pendientes.      |

Las capturas reutilizadas se indican: no se presenta una misma imagen como
evidencia de estados visuales diferentes. Las filas sin captura requieren una
imagen específica si el evaluador exige cobertura visual exhaustiva.

## Hechos comprobados y evidencia

- Pruebas actuales: 123 locales y 9 Chromium; métricas y alcance en
  [WEB_REVIEW_2026-12-04.md](WEB_REVIEW_2026-12-04.md).
- Login y lectura reales en Preview develop `c81f754`, distintos de producción main `7d62391`.
- CORS de Preview corregido en Spring Boot, conservando producción y localhost.
- Cámara física, asistencia y reescaneo: confirmación del usuario más presencia
  observada en PC para Prueba B. Encuesta y actualización: confirmadas por usuario.
- No se suben credenciales, tokens, coordenadas ni el QR real reutilizable.

## Backlog de validación y entrega

| ID    | Pendiente                                  | Criterio para cerrarlo                                                                                          |
| ----- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| EV-01 | Acceso externo a Figma y comparación final | Evaluador abre el enlace único y encuentra cada vista; revisar correspondencia y diferencias.                   |
| EV-02 | Capturas específicas faltantes             | Añadir editor de evento, confirmaciones y estados propios que no tienen imagen individual, con datos ficticios. |
| EV-03 | Logout real y recuperación de acceso       | Ensayar cierre Cognito y acceso posterior; cuenta no confirmada/MFA solo si el entorno lo utiliza.              |
| EV-04 | Ampliar compatibilidad                     | Safari/Firefox, permiso de cámara denegado, teclado virtual, zoom y lector de pantalla.                         |
| EV-05 | Responsabilidad con dos docentes reales    | Un segundo docente no puede modificar o consultar gestión de recursos ajenos; no sustituir por test de UI.      |
| EV-06 | Integración final de entrega               | Revisar PR a develop; después aprobar paso a main, verificar commit de producción y repetir smoke test.         |

Login de Preview, cámara física y encuesta ya no se presentan como completamente
pendientes. Esos ensayos tampoco cierran automáticamente todos los casos del backlog.

## Backlog futuro de producto: no implementado

| ID    | Propuesta                                         | Alcance actual                                                                         |
| ----- | ------------------------------------------------- | -------------------------------------------------------------------------------------- |
| BF-01 | Paginación o virtualización si aumenta el volumen | Sin páginas por decisión actual de UX; evaluar antes de introducirlas.                 |
| BF-02 | Exportación y analítica de encuestas              | Se muestran respuestas del contrato, sin agregados o exportación nueva.                |
| BF-03 | Cola offline/PWA web                              | No existe; las escrituras requieren API disponible.                                    |
| BF-04 | QR firmado con caducidad                          | No existe en la entrega; el QR actual depende de receptor autenticado y reglas de API. |

Estos elementos no son botones ocultos ni tareas ya hechas en código. No se
incorporan nuevas funcionalidades por documentarlas como propuestas.
