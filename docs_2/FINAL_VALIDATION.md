# Registro de validación de cierre

> Registro histórico. Los resultados y pendientes vigentes se consolidan en
> [WEB_REVIEW_2026-12-04.md](WEB_REVIEW_2026-12-04.md) y la
> [matriz actual](VIEWS_AND_BACKLOG.md). Las afirmaciones de pendiente siguientes
> describen su fecha original, no invalidan los ensayos posteriores. El enlace
> único de Figma proporcionado por el equipo está registrado en la matriz.

Fecha de revisión: 3 de diciembre de 2026, America/Santiago. Base actualizada:
`b1513b0` de origin/develop (PR #17). Código comprobado:
`973211a6e0c6610123d98fa553da94df4988e4ea`; los ajustes posteriores son
documentales. Rama: `fix/cierre-validacion-final-web`.

## Corrección y trazabilidad

Al renombrar un proyecto, los eventos podían conservar su `proyectoNombre`
anterior en caché. `useProjects` ahora invalida proyectos y eventos tras
guardar o eliminar y espera esa invalidación. Se añadió una prueba de
regresión con transporte falso que comprueba el nombre actualizado y que el
catálogo de eventos queda obsoleto para refrescarlo al consultarlo.

La [matriz de vistas](VIEWS_AND_BACKLOG.md#trazabilidad-de-cierre) relaciona
roles, rutas, archivos, evidencias y pendientes. No se recibieron enlaces
definitivos de Figma; están pendientes el archivo de diseño, el prototipo
navegable, acceso del evaluador y contraste de frames con la entrega.

## Configuración revisada

- `src/config/api.ts` y `.env.example` utilizan la entrada HTTPS de API
  Gateway `yw4llkw0lb.execute-api.us-east-1.amazonaws.com`, no la IP de EC2.
- `src/auth/config.ts` configura issuer y cliente web públicos de Cognito,
  Authorization Code con PKCE y almacenamiento OIDC en sessionStorage.
  Callback y logout usan el origen actual salvo sobrescritura pública.
- Wouter protege `/app` mediante `RequireAuth`: exige autenticación y sesión
  no vencida, conserva destino y recrea QueryProvider por sujeto.
- Vercel ejecuta `npm run build`, publica `dist` y reescribe rutas SPA
  excluyendo assets y favicon. La configuración está revisada, no ensayada
  como un nuevo despliegue.
- No se añadieron secretos ni variables. Los valores VITE_* son públicos.
  No se accedió ni se cambiaron variables de Vercel.

## Ejecución nueva de pruebas

Entorno local: Node v24.21.0, Vitest 5.0.5, V8 y Playwright 1.65.2.

| Comando                 | Resultado                                                                 |
| ----------------------- | ------------------------------------------------------------------------- |
| `npm run test:coverage` | 116 pruebas Node/jsdom aprobadas en 13 archivos; cero fallidas u omitidas |
| `npm run test:browser`  | Siete pruebas Chromium aprobadas; cero fallidas u omitidas                |
| `npm run build`         | TypeScript (`tsc -b`) y Vite aprobados; no hay script separado de tipos   |
| `npm run lint`          | Aprobado                                                                  |
| `npm run format:check`  | Aprobado                                                                  |
| `git diff --check`      | Aprobado                                                                  |

La prueba nueva falló inicialmente por consultar el estado React antes de su
notificación asíncrona; se corrigió esperando el resultado observable y se
repitió la suite completa. Browser Mode necesitó instalar su Chromium; la
ejecución posterior aprobó. No se atribuye aprobación a esos intentos fallidos.

| Métrica local V8 | Cubierto / total | Porcentaje |
| ---------------- | ---------------- | ---------- |
| Líneas           | 540 / 745        | 72,48 %    |
| Sentencias       | 590 / 830        | 71,08 %    |
| Funciones        | 204 / 290        | 70,34 %    |
| Ramas            | 606 / 833        | 72,74 %    |

Supera el mínimo de 30 % de la pauta. No se cambió el denominador ni las
exclusiones: `main.tsx` es arranque, archivos de prueba y fixtures Browser
Mode no son código de producción. El reporte Node no incluye cobertura de
Chromium, Android ni backend. App, configuración de autenticación,
ProjectsPage y ProjectForm siguen sin cobertura local Node; algunos
recorridos se ejercitan por separado en Chromium. No se presenta ese ensayo
como cobertura local ni como auditoría completa de requisitos.

Reportes completos regenerables e ignorados por Git:
`reports/unit/results.json`, `reports/coverage/index.html`,
`reports/coverage/coverage-summary.json` y `reports/browser/index.html`.
El resumen histórico en `evidence/testing-summary.json` conserva su fecha y
sus cifras anteriores. Las capturas existentes se conservaron sin sustituirlas
por imágenes generadas durante esta ejecución.

## Validación real y límites

| Entorno / rol                              | Resultado esperado                                                  | Observado | Evidencia y límite                                                                                                                 |
| ------------------------------------------ | ------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| API Gateway configurado / sin sesión       | Rechazo de GET `/api/eventos` sin token                             | HTTP 401  | Solicitud HTTP directa sin credenciales; no demuestra salud de PostgreSQL, Learner Lab o EC2 ni valida CORS                        |
| Cognito / docente, participante, recepción | Autenticación, permisos y consultas según rol                       | Pendiente | Requiere inicio de sesión por el usuario y cuentas de prueba                                                                       |
| EC2 / escrituras controladas               | Proyecto/evento, inscripción, presencia y encuesta coherentes       | Pendiente | No se crearon ni modificaron recursos remotos; no hay IDs nuevos que registrar                                                     |
| Recepción web sin GPS                      | Cliente OAuth web autorizado y asistencia confirmada                | Pendiente | No se verificó activación de ATTENDANCE_WEB_CLIENT_IDS; Android conserva ENFORCE                                                   |
| Permisos y errores reales                  | Rechazo por rol/propiedad, recuperación y reintento sin duplicación | Pendiente | Tests automatizados utilizan servicios simulados; faltan cuentas y datos controlados, incluidos dos docentes para probar propiedad |

### Ensayo manual docente posterior

El usuario confirmó Learner Lab/EC2 activos e inició sesión manualmente en
`http://localhost:5173`. Se observó el dashboard docente y la navegación a
proyectos. La consulta mostró «No se pudo conectar con el servidor» y no pudo
recuperar el perfil. No se guardaron recursos ni se publicaron datos personales.

Se comprobó el preflight OPTIONS de `/api/proyectos`, `/api/usuarios/me` y
`/api/eventos`, con Origin `http://localhost:5173`, método GET y cabecera
Authorization: todos devolvieron HTTP 200 sin Access-Control-Allow-Origin,
Access-Control-Allow-Headers ni Access-Control-Allow-Methods. Esa respuesta
no autoriza al navegador a realizar el GET autenticado. El bloqueo es
compatible con el error de conexión observado. Requiere revisión del entorno
por el equipo responsable; esta tarea no cambia backend ni API Gateway.

Login y dashboard docente quedan observados; consultas remotas, CRUD y demás
roles no se declaran aprobados. No se inspeccionaron ni copiaron tokens.

### Revalidación tras ajuste CORS por el usuario

El usuario agregó el origen local en API Gateway. El nuevo preflight de
`/api/proyectos` devolvió HTTP 200 con Allow-Origin `http://localhost:5173`,
Allow-Headers `authorization,content-type` y Allow-Methods `*`.

Al recargar `/app/proyectos`, la sesión docente se restauró y cargaron cinco
proyectos y su perfil sin el error anterior. Se consultó el catálogo de
eventos, con fechas y acciones; se observaron botones de eliminación
deshabilitados en registros con historial, sin intentar eliminarlos. La página
de recepción permitió consultar asistentes de un evento existente. La página
de encuestas cargó el selector de actividades; no se verificaron respuestas
de una actividad concreta.

Estos son resultados manuales del frontend local contra la API configurada,
no del despliegue Vercel. No se guardaron, cancelaron ni eliminaron registros,
ni se registraron asistencias. El bloqueo CORS observado inicialmente quedó
resuelto para estas lecturas. Siguen pendientes escrituras controladas, otros
roles, propiedad entre dos docentes y Figma. El cambio de infraestructura fue
realizado por el usuario, no por esta rama.

### Recorrido manual participante

El usuario cambió de cuenta y se observó el dashboard participante. La
navegación ya no ofrecía proyectos ni recepción. Se consultaron las
inscripciones y se generó visualmente el QR personal sin copiar su contenido
ni conservar capturas con el QR.

La lista distinguió «Asistencia registrada» de «Asistencia pendiente de
registrar». En encuestas se seleccionó el evento existente 10, sin presencia:
la pantalla indicó que recepción debe confirmarla y no ofreció enviar una
respuesta. En el evento existente 4 mostró presencia confirmada y el
formulario de satisfacción/utilidad habilitado. No se envió ninguna encuesta
ni se alteraron inscripciones o asistencias. La persistencia de una respuesta
nueva y la consulta posterior del docente siguen pendientes.

### Recorrido manual estudiante / recepción

Tras el inicio manual del usuario se observó el dashboard de estudiante /
recepción, con enlaces a eventos y asistencias. No ofrecía proyectos,
inscripciones ni encuestas en su navegación. La página de recepción cargó el
selector y los asistentes del evento existente 3, «Prueba de inscripción web».
Mostró «El evento está cancelado o finalizado. Puedes consultar su asistencia»
y no habilitó el lector ni el envío QR para ese estado.

No se cambió el estado del evento ni se enviaron asistencias. Para completar
el flujo de escritura se necesita identificar un evento abierto y una cuenta
participante de prueba autorizados, conservando sus identificadores. Siguen
pendientes el ensayo web sin GPS con respuesta confirmada, reintento real y
verificación desde participante/docente. La existencia de consultas aprobadas
no convierte esas escrituras pendientes en resultados comprobados.

### Inscripción controlada autorizada

El usuario creó «prueba fin» (evento 21), dejó la cuenta participante abierta
y autorizó expresamente inscribirla y registrar una asistencia de prueba.
El evento estaba EN_CURSO, con 10 cupos, 0 inscritos y 0 presentes. La fecha
visible era 15-02-2026 a las 14:00; no se modificó esa configuración.

Tras pulsar Inscribirme, el servidor confirmó la inscripción y la vista mostró
1 inscrito, 0 presentes, «Ya estás inscrito», «Asistencia pendiente de registrar»
e «Inscripción confirmada». No se infiere presencia ni se declara asistencia
registrada. La cuenta se identifica por su rol de prueba, sin publicar sus
datos personales o QR. La captura/registro de asistencia aún está pendiente.

### Ensayos adicionales reportados por el usuario

El 3 de diciembre de 2026 el usuario informó haber creado eventos, respondido
encuestas y cargado imágenes con QR válidos e inválidos, con funcionamiento
correcto según su observación. Aclaró que realizó las pruebas en localhost
y después abrió Vercel, donde observó la misma información.

Se registra como testimonio de validación manual del usuario, separado de los
recorridos observados por el asistente y de las pruebas con servicios
simulados. No se proporcionaron los IDs de todos los recursos, resultados
HTTP, capturas anonimizadas ni detalle de cada rechazo/confirmación. Por ello
no se atribuye prueba específica de idempotencia, geocerca Android,
propiedad entre docentes o configuración OAuth a este reporte.

La coincidencia de información respalda el uso de datos compartidos, pero no
demuestra que Vercel publique el commit de esta rama. La identificación del
commit desplegado y la validación posterior a la entrega aprobada siguen
pendientes. No se eliminaron registros para limpiar los ensayos.

### Referencia Figma actualizada

El enlace único proporcionado por el equipo y la selección de vistas se registran
en [VIEWS_AND_BACKLOG.md](VIEWS_AND_BACKLOG.md). La falta de inspección automática
no permite afirmar que el archivo no sea web por su nombre.

## Entrega condicionada

La PR hacia develop debe permanecer en borrador mientras faltan Figma y
validación real. Después de su aprobación y fusión, actualizar referencias,
revisar develop frente a main y versión, y preparar release según
[Gitflow](GITFLOW.md). No se inicia ahora esa entrega ni se crea tag.

Después de la fusión a main confirmada por el usuario, verificar rama de
producción de Vercel, commit desplegado, URL, rutas directas, Cognito, CORS y
recorrido por rol. Esa comprobación aún no se ejecutó. La entrega final no se
declara completa con estos pendientes.
