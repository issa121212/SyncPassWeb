# Documentación complementaria de SyncPassWeb

`docs/` contiene exclusivamente los ocho documentos principales de la estructura acordada: alcance, reglas, casos de uso, arquitectura, flujo de datos, base de datos, API y diseño. Esta carpeta `docs_2/` conserva el resto de la documentación y sus evidencias. No son dos versiones del mismo contenido.

La guía de lectura principal está en el [README del proyecto](../README.md#documentación).

## Material complementario

| Documento                                                | Contenido                                             |
| -------------------------------------------------------- | ----------------------------------------------------- |
| [TECHNOLOGIES.md](TECHNOLOGIES.md)                       | Librerías, versiones y conceptos TypeScript/React     |
| [TESTING_AND_LIMITATIONS.md](TESTING_AND_LIMITATIONS.md) | Tests, Browser Mode, cobertura, reportes y límites    |
| [VIEWS_AND_BACKLOG.md](VIEWS_AND_BACKLOG.md)             | Vistas implementadas, capturas y pendientes           |
| [RUN_AND_DEPLOYMENT.md](RUN_AND_DEPLOYMENT.md)           | Ejecución local, entorno, Cognito, Vercel, EC2 y CORS |
| [GITFLOW.md](GITFLOW.md)                                 | Ramas, revisión y entregas                            |
| [AI_WORKFLOW.md](AI_WORKFLOW.md)                         | Trabajo verificable con IA                            |
| [FIGMA_PROMPT.md](FIGMA_PROMPT.md)                       | Prompt conservado y enlace del prototipo              |

## Caso, prompts y evidencias

- [caso.md](caso.md): contexto original conservado, no instrucciones operativas.
- [Prompt inicial](prompts/01-PROMPT-INICIAL.md) y [prompt de desarrollo](prompts/02-PROMPT-DE-DESARROLLO.md): reconstrucciones explicativas conservadas. Reflejan un planteamiento anterior, por ejemplo React Router; el stack vigente es Wouter y está descrito en los documentos principales. No se ejecutan ni se presentan como transcripciones históricas.
- [Resumen de comprobaciones](evidence/testing-summary.json): resultados registrados y alcance de la medición.
- [Visor verificado](evidence/verified-browser-ui.png) y [capturas de vistas](VIEWS_AND_BACKLOG.md): implementación con datos ficticios; no equivalen a Figma ni a un ensayo con cuentas reales.

## Resultados y pendientes

La [revisión ampliada del 4 de diciembre](WEB_REVIEW_2026-12-04.md) registra
123 pruebas locales y 9 de Chromium aprobadas, 80,93 % de líneas y 81,03 % de
ramas. Separa las comprobaciones públicas reales de los flujos con HTTP y
sesiones controladas. Los resultados siguientes se conservan como históricos.

La ejecución nueva de cierre está en [FINAL_VALIDATION.md](FINAL_VALIDATION.md):
116 pruebas Node/jsdom y siete Chromium aprobadas, con 72,48 % de líneas.
Los números siguientes corresponden al registro histórico de la etapa 4.

Se registran 115 pruebas Node/jsdom y 7 de Chromium aprobadas. La cobertura Node/jsdom es 70,73 % de líneas; no se mezcla con Chromium ni JUnit del backend. Los comandos, denominadores y límites están en TESTING_AND_LIMITATIONS.md. Esta reorganización no afirma nuevas pruebas de infraestructura.

El enlace Figma y el ensayo físico de cámara/recepción de Preview están registrados en la matriz y la revisión ampliada. Siguen pendientes comprobaciones específicas de evaluación, más navegadores y los casos allí enumerados. La implementación y la Preview no se confunden con main publicado.

## Contenido conservado

El material útil de las antiguas docs y docs2 se integró en los documentos principales o complementarios según su tema. Se corrigieron las referencias obsoletas a React Router, ausencia de encuestas, layouts y services/http. El caso y los prompts reconstruidos se conservan como contexto original, sin confundirlos con el stack vigente. La carpeta docs2 ya no se utiliza; su historial permanece en Git.
