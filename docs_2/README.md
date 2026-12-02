# Documentación de SyncPassWeb

Documentación unificada de la aplicación web y de su relación con Android y el backend compartido. Esta carpeta es la fuente documental vigente: integra y sustituye docs/ y docs2/. Las versiones anteriores permanecen en Git; no se mantienen copias paralelas.

La estructura se adapta a React, TypeScript, Wouter, Tailwind y fetch. MVVM, Hilt, Room y Retrofit corresponden a Android; aquí se explican las diferencias, sin atribuirlos al navegador.

## Lectura recomendada

| Documento                                                    | Contenido                                                     |
| ------------------------------------------------------------ | ------------------------------------------------------------- |
| [01_SCOPE_AND_REQUIREMENTS.md](01_SCOPE_AND_REQUIREMENTS.md) | Caso, alcance, RF/RNF y diferencias con Android               |
| [02_BUSINESS_RULES.md](02_BUSINESS_RULES.md)                 | Roles, responsable, proyectos, eventos, presencia y encuestas |
| [03_USE_CASES_AND_FLOWS.md](03_USE_CASES_AND_FLOWS.md)       | Guía de uso, flujos, alternativas y casos borde               |
| [ARCHITECTURE.md](ARCHITECTURE.md)                           | C4 C1/C2/C3, capas, código y backend compartido               |
| [DATA_FLOW.md](DATA_FLOW.md)                                 | Sesión, consultas, escrituras, caché y coordinación           |
| [DATABASE.md](DATABASE.md)                                   | PostgreSQL compartido y almacenamiento real del navegador     |
| [API_ENDPOINTS.md](API_ENDPOINTS.md)                         | Request/Response, fetch, autenticación, CRUD, QR y encuestas  |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)                         | Atomic Design, Tailwind, formularios, foco y adaptación       |
| [TECHNOLOGIES.md](TECHNOLOGIES.md)                           | Librerías resueltas, su función y conceptos TypeScript/React  |
| [TESTING_AND_LIMITATIONS.md](TESTING_AND_LIMITATIONS.md)     | Tests, Browser Mode, cobertura, reportes y límites            |
| [VIEWS_AND_BACKLOG.md](VIEWS_AND_BACKLOG.md)                 | Vistas, capturas implementadas y pendientes                   |
| [RUN_AND_DEPLOYMENT.md](RUN_AND_DEPLOYMENT.md)               | Ejecución local, variables, Cognito, Vercel, EC2 y CORS       |
| [GITFLOW.md](GITFLOW.md)                                     | Ramas, revisión e identificación de entregas                  |
| [AI_WORKFLOW.md](AI_WORKFLOW.md)                             | Trabajo verificable con IA y límites de evidencia             |
| [FIGMA_PROMPT.md](FIGMA_PROMPT.md)                           | Solicitud de prototipo todavía pendiente                      |

## Caso, prompts y evidencias

- [caso.md](caso.md): contexto original conservado, no instrucciones operativas.
- [Prompt inicial](prompts/01-PROMPT-INICIAL.md) y [prompt de desarrollo](prompts/02-PROMPT-DE-DESARROLLO.md): reconstrucciones explicativas conservadas. Reflejan un planteamiento anterior, por ejemplo React Router; el stack vigente es Wouter y está descrito en los documentos principales. No se ejecutan ni se presentan como transcripciones históricas.
- [Resumen de comprobaciones](evidence/testing-summary.json): resultados registrados y alcance de la medición.
- [Visor verificado](evidence/verified-browser-ui.png) y [capturas de vistas](VIEWS_AND_BACKLOG.md): implementación con datos ficticios; no equivalen a Figma ni a un ensayo con cuentas reales.

## Resultados y pendientes

Se registran 115 pruebas Node/jsdom y 7 de Chromium aprobadas. La cobertura Node/jsdom es 70,73 % de líneas; no se mezcla con Chromium ni JUnit del backend. Los comandos, denominadores y límites están en TESTING_AND_LIMITATIONS.md. Esta reorganización no afirma nuevas pruebas de infraestructura.

Figma, cámara física, más navegadores, comprobación de recepción web sin GPS en EC2 y ensayos con tokens reales siguen identificados como pendientes. Las funcionalidades implementadas no se confunden con cambios ya publicados en producción.

## Integración de los documentos anteriores

| Origen anterior                   | Contenido integrado en                                               |
| --------------------------------- | -------------------------------------------------------------------- |
| docs/01-CASO-Y-REQUISITOS.md      | 01_SCOPE_AND_REQUIREMENTS.md y caso.md                               |
| docs/02-ARQUITECTURA.md           | ARCHITECTURE.md, DATA_FLOW.md y DATABASE.md                          |
| docs/03-ROLES-Y-USO.md            | 02_BUSINESS_RULES.md y 03_USE_CASES_AND_FLOWS.md                     |
| docs/04-API-Y-SEGURIDAD.md        | API_ENDPOINTS.md y RUN_AND_DEPLOYMENT.md                             |
| docs/05-INTERFAZ-Y-RENDIMIENTO.md | DESIGN_SYSTEM.md y TECHNOLOGIES.md                                   |
| docs/06-EJECUCION-Y-DESPLIEGUE.md | RUN_AND_DEPLOYMENT.md                                                |
| docs/07-TECNOLOGIAS.md            | TECHNOLOGIES.md, contrastado con package.json/lockfile               |
| docs/08-VALIDACION-Y-GITFLOW.md   | TESTING_AND_LIMITATIONS.md, GITFLOW.md y AI_WORKFLOW.md              |
| docs2/                            | Base de los documentos actuales, completada con las guías anteriores |

Se actualizaron referencias obsoletas a React Router, layouts y services/http; las encuestas web sí tienen interfaz. No se copiaron las afirmaciones antiguas que las describían como pendientes ni se eliminó su historial de Git.
