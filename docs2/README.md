# SyncPassWeb — etapas 1 a 4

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
- `TESTING_AND_LIMITATIONS.md`: Browser Mode, comandos, reportes, cobertura y límites.
- `VIEWS_AND_BACKLOG.md`: matriz de vistas, capturas implementadas y pendientes.
- `FIGMA_PROMPT.md`: solicitud preparada para el prototipo todavía pendiente.

Los modelos C4 C1, C2 y C3 se encuentran en `ARCHITECTURE.md`, adaptados al frontend web y al backend compartido. No se agrega un archivo paralelo de arquitectura o alcance en español.

## Validación de la etapa 3

El frontend se verificó con fetch controlado y jsdom: `npm test` ejecutó 12 archivos y 115 pruebas aprobadas, sin fallos. Se conservaron las pruebas de proyectos, eventos, QR, inscripciones y encuestas; la recepción cubre confirmación única, reintento con el mismo UUID, errores, cierre de cámara y ausencia de éxito ficticio. El cuerpo enviado por la web no incluye coordenadas.

`npm run lint`, `npm run format:check` y `npm run build` finalizaron correctamente. El build mantiene las páginas y el lector QR en chunks diferidos.

La verificación del backend fusionado hasta PR #24 registró 62 casos JUnit: 0 fallos, 0 errores y 5 omitidos por requerir PostgreSQL/Docker. Esos resultados no se suman a la cobertura React ni se presentan como integración PostgreSQL aprobada.

Las comprobaciones de esa etapa no constituyen un ensayo real de Cognito, API Gateway, cámara física ni recepción en EC2.

## Cierre técnico de la etapa 4

Se incorporan Vitest Browser Mode con Playwright/Chromium, un informe HTML, cobertura V8 del conjunto Node/jsdom, modelos C4 y matriz de trazabilidad con 14 capturas de código real. La etapa parte de develop después de la fusión de la etapa 3; no incorpora trabajo local de otras secuencias.

- Node/jsdom: 115 pruebas aprobadas.
- Chromium: 7 recorridos aprobados, incluido QR real por imagen y colaboración entre actores con API controlada.
- Cobertura Node/jsdom: 70,73 % de líneas; ver denominadores y exclusiones en TESTING_AND_LIMITATIONS.md.
- Build, lint y formato comprobados; resultados reproducibles en los scripts de package.json y en evidence/testing-summary.json.

Queda como operación pendiente activar o comprobar `ATTENDANCE_WEB_CLIENT_IDS` en el backend y ensayar tokens reales Android/web, cámara física y login/recarga en Vercel. Figma sigue pendiente y se distingue de las capturas de implementación. No se modifica `main`, Cognito o EC2 ni se despliega desde esta entrega.
