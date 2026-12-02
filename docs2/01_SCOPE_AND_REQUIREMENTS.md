# Alcance y requisitos

## Implementado en la etapa 1

- Wouter gestiona la ruta de acceso, el callback de Cognito, rutas privadas, parámetros, redirecciones y la ruta desconocida.
- Las páginas privadas no se montan sin una sesión activa y no vencida.
- La ruta solicitada se conserva en `history.state` antes de iniciar sesión y se recupera tras el callback OIDC.
- El layout autenticado, los enlaces, el historial del navegador, las recargas directas y la carga diferida se mantienen compatibles con una SPA.
- La caché de React Query se crea por sujeto autenticado para impedir el cruce de datos entre cuentas.
- El cliente HTTP conserva Bearer, cancelación, timeout, errores comunes y validación de respuestas mediante esquemas Zod en cada servicio.

## Fuera de alcance

No se altera la autorización del backend, los contratos públicos de API ni el flujo de Cognito.

## Implementado en la etapa 2

- Componentes organizados en atoms, molecules, organisms y templates, reutilizando formularios y layout existentes.
- Página protegida de encuestas con Wouter y navegación por capacidades.
- Participante: consulta de presencia, recuperación de respuesta, creación/actualización, validación y conservación del borrador ante errores.
- Docente responsable y ADMIN: consulta de respuestas autorizadas. Capacidades simultáneas para cuentas multirrol.
- Tipos y cliente de encuestas con Zod, coordinación mediante hooks e invalidación de consultas relacionadas.
- Diseño adaptable, etiquetas, foco, estados de carga/vacío/error/éxito y bloqueo de envíos simultáneos.

## Implementado en la etapa 3

- Recepción de asistencia por cámara o imagen desde la web, con selección explícita de evento y confirmación previa al envío.
- Contrato de escaneo sin coordenadas para el canal web: `codigoQr`, `clientUuid`, `marcadoEn` y `esPresente`. No se inventan ni se presentan ubicaciones como comprobadas.
- Reintento con el mismo `clientUuid` y sin reintento automático; liberación de cámara al leer, cambiar de evento o desmontar.
- Excepción de backend por `client_id` de access token verificado, con allowlist explícita. Android conserva `ENFORCE` y sus rechazos geográficos.
- La activación en Cognito/EC2 y la prueba con tokens reales no forman parte de esta entrega.

## Implementado en la etapa 4

- Browser Mode con Chromium real, reporte HTML, pruebas de navegación/foco y flujo con respuestas controladas.
- Cobertura V8 del conjunto Node/jsdom, con denominadores y límites explícitos.
- Modelado C4 C1, C2 y C3 en ARCHITECTURE.md.
- Trazabilidad de vistas con capturas reales, capacidades, evidencia y backlog.
- Prompt para Figma, claramente separado del prototipo pendiente.

No se despliega ni se modifica `main` en esta entrega. La activación de recepción web y el ensayo real de Cognito/EC2 siguen siendo tareas operativas pendientes.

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

Casos de uso detallados: 03_USE_CASES_AND_FLOWS.md. Correspondencia visual y pendientes: VIEWS_AND_BACKLOG.md.

## Requerimientos no funcionales

| ID     | Requerimiento y criterio                                                                                            |
| ------ | ------------------------------------------------------------------------------------------------------------------- |
| RNF-01 | TypeScript y responsabilidades separadas: pages, componentes Atomic Design, hooks, contextos, clientes y tipos      |
| RNF-02 | Seguridad: PKCE, access token y permisos finales en API; secretos fuera de VITE_                                    |
| RNF-03 | Adaptación y acceso por teclado: etiquetas, foco, controles legibles y scroll permitido por contenido/accesibilidad |
| RNF-04 | Rendimiento: carga diferida por página/lector QR y caché por usuario, sin optimizaciones especulativas              |
| RNF-05 | Coherencia: validar contratos, bloquear doble envío, conservar borrador e invalidar consultas tras guardar          |
| RNF-06 | Calidad reproducible: tests, cobertura delimitada, lint, formato y build; distinguir simulación de integración real |

Los criterios no equivalen a una auditoría completa de accesibilidad o rendimiento de producción. Los resultados y límites están en TESTING_AND_LIMITATIONS.md.

## Despliegue

Vercel ejecuta `npm run build`, publica `dist` y reescribe las rutas de aplicación a `index.html`, sin interceptar los assets compilados ni el favicon. Las URLs de callback y logout proceden de variables de entorno públicas o del origen actual. No deben incluirse secretos en variables `VITE_`.
