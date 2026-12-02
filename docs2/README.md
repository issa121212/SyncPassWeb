# SyncPassWeb — etapas 1 a 3

Esta carpeta documenta la evolución de SyncPassWeb en cuatro etapas. Conserva `docs/` como documentación histórica; este índice describe la secuencia actual.

La etapa 1 está integrada en develop: sustituye React Router por Wouter, mantiene protección OIDC, cliente HTTP, hooks y providers. La etapa 2 incorpora Atomic Design y respuesta/consulta de encuestas en `/app/encuestas`. La etapa 3 habilita la recepción web sin GPS con una excepción explícita de backend por cliente OAuth, conservando la geocerca Android.

Flujo: docente crea → participante se inscribe → recepción registra → participante responde → docente consulta. La presencia confirmada es requisito para responder; docente responsable y ADMIN consultan respuestas autorizadas. Las cuentas multirrol conservan ambas capacidades.

En la recepción web el navegador no envía coordenadas ni las inventa. El backend registra la presencia como `WEB_NO_VERIFICADA`/`PRESENCIA_ASUMIDA_POR_RECEPCION` cuando el access token pertenece a un cliente web autorizado. Esto identifica un cliente OAuth, no demuestra ubicación ni dispositivo físico.

Documentos:

- `01_SCOPE_AND_REQUIREMENTS.md`: alcance y criterios.
- `02_BUSINESS_RULES.md`: roles, responsable, presencia y reglas de encuestas y recepción.
- `03_USE_CASES_AND_FLOWS.md`: flujo compartido, alternativas y casos borde.
- `API_ENDPOINTS.md`: endpoints reales, contratos, errores e idempotencia.
- `DESIGN_SYSTEM.md`: Atomic Design, adaptación y accesibilidad.
- `ARCHITECTURE.md`: límites de responsabilidades, rutas, seguridad y rendimiento.
- `DATA_FLOW.md`: sesión, navegación, recepción y solicitudes.
- `DATABASE.md`: PostgreSQL compartido y almacenamiento real del navegador.
- `TECHNOLOGIES.md`: stack y conceptos TypeScript/React.
- `AI_WORKFLOW.md`: trabajo verificable con IA y límites de la evidencia.

## Validación de la etapa 3

El frontend se verificó con fetch controlado y jsdom: `npm test` ejecutó 12 archivos y 115 pruebas aprobadas, sin fallos. Se conservaron las pruebas de proyectos, eventos, QR, inscripciones y encuestas; la recepción cubre confirmación única, reintento con el mismo UUID, errores, cierre de cámara y ausencia de éxito ficticio. El cuerpo enviado por la web no incluye coordenadas.

`npm run lint`, `npm run format:check` y `npm run build` finalizaron correctamente. El build mantiene las páginas y el lector QR en chunks diferidos.

La verificación del backend fusionado hasta PR #24 registró 62 casos JUnit: 0 fallos, 0 errores y 5 omitidos por requerir PostgreSQL/Docker. Esos resultados no se suman a la cobertura React ni se presentan como integración PostgreSQL aprobada.

Las comprobaciones no constituyen un ensayo real de Cognito, API Gateway, cámara física ni recepción en EC2. La activación de `ATTENDANCE_WEB_CLIENT_IDS`, la prueba con tokens reales de Android y web, y Browser Mode quedan como operación y etapa 4. No se modifican `main`, Cognito ni EC2 desde esta entrega.
