# SyncPassWeb — etapas 1 y 2

Esta carpeta documenta la evolución de SyncPassWeb en cuatro etapas. Conserva `docs/` como documentación histórica; este índice describe la secuencia actual.

La etapa 1 está integrada en develop: sustituye React Router por Wouter, mantiene protección OIDC, cliente HTTP, hooks y providers. La etapa 2 incorpora Atomic Design y respuesta/consulta de encuestas en `/app/encuestas`.

Flujo: docente crea → participante se inscribe → recepción registra → participante responde → docente consulta. La presencia confirmada es requisito para responder; docente responsable y ADMIN consultan respuestas autorizadas. Las cuentas multirrol conservan ambas capacidades.

La compatibilidad de recepción web sin GPS se resolverá en la etapa 3. Esta entrega no modifica backend ni despliega. Browser Mode y diagramas finales se completan en la etapa 4.

Documentos:

- `01_SCOPE_AND_REQUIREMENTS.md`: alcance y criterios.
- `02_BUSINESS_RULES.md`: roles, responsable, presencia y reglas de encuestas.
- `03_USE_CASES_AND_FLOWS.md`: flujo compartido, alternativas y casos borde.
- `API_ENDPOINTS.md`: endpoints reales, tipos y errores.
- `DESIGN_SYSTEM.md`: Atomic Design, adaptación y accesibilidad.
- `ARCHITECTURE.md`: límites de responsabilidades y rutas.
- `DATA_FLOW.md`: sesión, navegación y solicitudes.

## Validación de la etapa 2

`npm test`: 115 pruebas aprobadas, sin fallos. Se adaptó la navegación de participantes y se conservaron las pruebas de proyectos, eventos, QR e inscripciones. Las pruebas nuevas verifican presencia, recuperación/actualización, doble envío, borrador, autorización, cuentas multirrol y actualización de la lista tras guardar.

Las comprobaciones usan fetch controlado y jsdom, sin credenciales ni escritura en EC2. No constituyen un ensayo real de Cognito, API Gateway o recepción completa. `npm run build`, `npm run lint`, `npm run format:check` y `git diff --check` también finalizaron correctamente. Los resultados y pendientes se registran en la PR hacia develop.
