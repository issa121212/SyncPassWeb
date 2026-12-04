# Alcance y requisitos de SyncPassWeb

## Contexto del caso

[caso.md](../docs_2/caso.md) describe la gestión de actividades comunitarias con planillas dispersas, asistencia en papel, encuestas tardías y consolidación manual. Esto genera pérdida de evidencia, demoras y poca trazabilidad. SyncPassWeb adapta al navegador los procesos centrales de SyncPass Android y comparte su backend.

Los actores son docente/coordinación, estudiante voluntario/recepción y participante/beneficiario. ADMIN es un rol técnico adicional. La solución es académica; usar datos ficticios o anonimizados.

Las metas del caso sobre tiempos de acreditación, porcentajes de satisfacción, ahorro administrativo o disponibilidad no son resultados medidos por esta web.

## Alcance de la aplicación web

SyncPassWeb adapta los flujos de SyncPass al navegador con React, TypeScript, Wouter y Tailwind. Comparte Cognito, la API Java/Spring Boot y PostgreSQL con Android; no crea otro backend ni otra base de datos de negocio.

Incluye sesión OIDC/PKCE, dashboards por capacidades, CRUD de proyectos y eventos, inscripciones, QR personal, recepción confirmada y respuesta/consulta de encuestas. Los docentes administran sus proyectos; ADMIN tiene capacidades administrativas; recepción registra asistencia; el participante se inscribe y responde con presencia confirmada. Los roles adicionales no se pierden por tener un dashboard principal.

La documentación describe el código de la entrega y sus comprobaciones, no garantiza que cada cambio esté publicado en Vercel o activo en EC2. La recepción web se comprobó realmente en la Preview de develop el 4 de diciembre de 2026; el detalle y la procedencia de cada observación están en la [validación ampliada](../docs_2/WEB_REVIEW_2026-12-04.md). Esto no equivale a publicar develop en producción.

## Diferencias respecto a Android

| Aspecto               | SyncPass Android                                | SyncPassWeb                                                               |
| --------------------- | ----------------------------------------------- | ------------------------------------------------------------------------- |
| Lenguaje e interfaz   | Kotlin, Compose y Material                      | React, TypeScript y Tailwind                                              |
| Arquitectura de UI    | MVVM, ViewModels y StateFlow                    | Pages, componentes Atomic Design, hooks, contextos y estado remoto        |
| Navegación            | Pantallas nativas                               | Wouter y URLs protegidas                                                  |
| Persistencia local    | Room, caché y operaciones pendientes por cuenta | Caché React Query en memoria; sesión OIDC en sessionStorage               |
| Trabajo sin conexión  | Capturas y creaciones admitidas por su cola     | Sin escrituras offline ni cola; requiere confirmación de API              |
| Recintos              | CRUD local Android                              | Sin equivalente local web                                                 |
| Editor de eventos     | Pasos y formato de fecha/hora Android           | Formulario adaptable con controles date/time nativos                      |
| Ubicación y recepción | Geocerca Android según política del backend     | Recepción sin GPS solo para canal web autorizado; ubicación no comprobada |
| QR                    | Generación y escaneo nativo                     | QR en pantalla y lectura por cámara o imagen                              |
| Encuestas             | Respuesta y consulta según permisos             | Respuesta con presencia y consulta docente/ADMIN                          |
| Entrega               | APK                                             | Build estático en Vercel                                                  |
| Datos compartidos     | API y PostgreSQL                                | La misma API y PostgreSQL                                                 |

No hay actualización push entre ambos clientes: refrescar o invalidar consultas permite observar los cambios confirmados del otro.

## Fuera de alcance y pendientes

No incluye CRUD de usuarios, recintos locales web, cancelación individual de inscripción, PWA/cola offline, analítica o exportaciones no definidas por el contrato. No se promete SLA, disponibilidad absoluta sin conexión ni impacto del negocio medido.

El equipo proporcionó un enlace único de Figma con selección de vistas dentro del mismo archivo. Capturas y prototipo son evidencias distintas; la correspondencia y el [backlog verificable](../docs_2/VIEWS_AND_BACKLOG.md) separan implementación, ensayos realizados y comprobaciones de evaluación pendientes.

## Requerimientos funcionales y trazabilidad

| ID    | Requerimiento                                                                 | Vista o referencia           |
| ----- | ----------------------------------------------------------------------------- | ---------------------------- |
| RF-01 | Iniciar/cerrar sesión OIDC y proteger páginas con sesión vigente              | Login, callback, RequireAuth |
| RF-02 | Adaptar navegación por capacidades y mantener cuentas multirrol               | Dashboards y menú            |
| RF-03 | Gestionar proyectos según rol/responsable                                     | Proyectos                    |
| RF-04 | Gestionar eventos, cancelar y conservar historial                             | Eventos                      |
| RF-05 | Inscribirse y consultar actividades personales sin confundirlas con presencia | Eventos e inscripciones      |
| RF-06 | Mostrar QR personal del participante                                          | Inscripciones                |
| RF-07 | Recibir QR, confirmar y consultar asistentes autorizados                      | Recepción                    |
| RF-08 | Responder/actualizar encuesta con presencia confirmada                        | Encuesta personal            |
| RF-09 | Consultar respuestas de eventos autorizados                                   | Encuestas docente/ADMIN      |
| RF-10 | Mostrar carga, vacío, error y éxito sin perder borrador ante rechazo          | Formularios y listados       |

Casos de uso detallados: 03_USE_CASES_AND_FLOWS.md. Correspondencia visual y pendientes: ../docs_2/VIEWS_AND_BACKLOG.md.

## Requerimientos no funcionales

| ID     | Requerimiento y criterio                                                                                            |
| ------ | ------------------------------------------------------------------------------------------------------------------- |
| RNF-01 | TypeScript y responsabilidades separadas: pages, componentes Atomic Design, hooks, contextos, clientes y tipos      |
| RNF-02 | Seguridad: PKCE, access token y permisos finales en API; secretos fuera de VITE_                                    |
| RNF-03 | Adaptación y acceso por teclado: etiquetas, foco, controles legibles y scroll permitido por contenido/accesibilidad |
| RNF-04 | Rendimiento: carga diferida por página/lector QR y caché por usuario, sin optimizaciones especulativas              |
| RNF-05 | Coherencia: validar contratos, bloquear doble envío, conservar borrador e invalidar consultas tras guardar          |
| RNF-06 | Calidad reproducible: tests, cobertura delimitada, lint, formato y build; distinguir simulación de integración real |

Los criterios no equivalen a una auditoría completa de accesibilidad o rendimiento de producción. Los resultados y límites están en ../docs_2/TESTING_AND_LIMITATIONS.md.

## Ejecución y publicación

Vercel publica dist como SPA. El backend compartido se administra por separado en EC2. Variables públicas, callback, CORS y comprobación de rutas están en [RUN_AND_DEPLOYMENT.md](../docs_2/RUN_AND_DEPLOYMENT.md); el flujo de integración está en [GITFLOW.md](../docs_2/GITFLOW.md).

## Criterios de aceptación y estado de la entrega

- Sesión: sin login válido no se montan las páginas privadas ni sus consultas.
- Roles: una capacidad visual no sustituye el permiso comprobado por el servidor.
- Gestión: éxito únicamente después de respuesta válida de API; se conserva borrador ante errores.
- Asistencia: inscripción y presencia son distintas; repetir captura no debe duplicar al mismo participante/evento.
- Encuesta: requiere presencia confirmada; permite recuperar y actualizar la respuesta.
- Coherencia: los cambios entre dispositivos se observan al actualizar, no mediante push.
- Calidad: 123 pruebas locales y 9 Chromium aprobadas; 80,93 % de líneas y 81,03 % de ramas en la revisión registrada.

La Preview de develop revisada corresponde a `c81f754`; producción permanecía
en main `7d62391`. Las pruebas añadidas en esta rama no cambian el código
funcional servido por esa Preview. Main se prepara únicamente después de
revisión y aprobación de develop. La cobertura no garantiza ausencia de fallos.
