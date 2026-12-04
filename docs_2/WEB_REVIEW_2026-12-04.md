# Revisión ampliada de SyncPassWeb — 4 de diciembre de 2026

## Base y alcance

Base: `origin/develop`, `c81f754`. Rama local: `fix/revision-integral-web`.
No se modificó main, no se publicó un despliegue y no se alteraron registros productivos.

Esta revisión añade pruebas de comportamiento; no cambia el código funcional.
Las pruebas automatizadas utilizan sesiones y respuestas HTTP controladas. Las
comprobaciones públicas de infraestructura indicadas más abajo sí se ejecutaron
contra las direcciones publicadas.

## Resultados reproducibles

| Comprobación            | Resultado                                                           |
| ----------------------- | ------------------------------------------------------------------- |
| `npm ci`                | Correcto; auditoría de instalación sin vulnerabilidades notificadas |
| `npm run build`         | Correcto, TypeScript y construcción Vite                            |
| `npm run lint`          | Correcto, sin advertencias                                          |
| `npm run format:check`  | Correcto                                                            |
| `npm run test:coverage` | 123 pruebas aprobadas, 14 archivos                                  |
| `npm run test:browser`  | 9 pruebas aprobadas en Chromium                                     |
| Cobertura de líneas     | 603/745 = 80,93 %                                                   |
| Cobertura de ramas      | 675/833 = 81,03 %                                                   |
| Cobertura de funciones  | 230/290 = 79,31 %                                                   |
| Cobertura de sentencias | 657/830 = 79,15 %                                                   |

La medición corresponde a Node/jsdom y lógica compartida; no se mezcla con la
ejecución Chromium. Los reportes completos se generan localmente en
`reports/coverage/index.html`, `reports/unit/results.json` y `reports/browser/index.html`.
Se mantienen ignorados por Git para evitar publicar archivos generados con rutas locales.

## Comportamientos comprobados

La suite existente verifica eventos, inscripciones, recepción, QR por imagen,
encuestas, identidad, rutas y contratos HTTP. Esta ampliación incorpora:

- Crear y editar proyectos, buscar por nombre y eliminar tras confirmación.
- Validar fechas antes de escribir y conservar el borrador ante rechazo remoto.
- Reintentar una creación después de corregir el error.
- Mantener proyecto y diálogo cuando el servidor rechaza eliminar por historial.
- Evitar solicitudes de creación simultáneas mientras se espera la respuesta.
- Negar gestión a participantes sin efectuar consultas HTTP desde esa página.
- Restringir edición al responsable y permitir gestión administrativa.
- Recuperar lecturas fallidas y mantener bloqueada la edición si falla el perfil.
- Revisar diez combinaciones de rol y ruta a 320 × 640 y 844 × 390: sin
  desbordamiento horizontal del documento y con cierre de sesión utilizable.
- Recuperar un fallo controlado al abrir Cognito, conservar el destino privado
  y permitir reintento.

La prueba de rotación cambia dimensiones del viewport: no simula el teclado
virtual de un teléfono físico ni todos los tamaños de fuente del sistema.
La navegación horizontal deliberada del menú móvil no se confunde con
desbordamiento horizontal de toda la página.

Durante la elaboración de la nueva prueba de login se corrigió una expectativa
de texto incompleta del test. No fue un fallo del login de la aplicación. La
ejecución final completa quedó aprobada.

## Comprobaciones públicas reales, sin credenciales

| Solicitud                                             | Resultado observado                              |
| ----------------------------------------------------- | ------------------------------------------------ |
| Vercel `/app/encuestas`                               | 200, documento HTML disponible para ruta directa |
| API Gateway `/api/health`                             | 200                                              |
| API Gateway `/api/eventos`, sin token                 | 401                                              |
| Preflight con origen `http://localhost:5173`          | 200 y origen permitido correcto                  |
| Preflight con origen `https://syncpassweb.vercel.app` | 200 y origen permitido correcto                  |
| Preflight con origen ajeno `https://example.org`      | 403                                              |
| API Gateway `/v3/api-docs`                            | 200                                              |
| API Gateway `/swagger-ui/index.html`                  | 200                                              |

`/actuator/health` devolvió 404 a través del Gateway. El endpoint público
`/api/health` sí respondió 200; no se interpreta el primer resultado como
caída del backend. Obtener el HTML de Swagger no implica una prueba autenticada
de todos sus endpoints.

## Límites y validación adicional

### Seguimiento: acceso real de la Preview

Después de esta revisión se inició sesión realmente como estudiante/recepción
en la Preview de develop. Se detectó `403 Invalid CORS request`: el origen ya
estaba permitido en API Gateway, pero faltaba en Spring Boot.

Con autorización del usuario se añadió exclusivamente
`https://syncpassweb-git-develop-pet-sitter.vercel.app` a
`CORS_ALLOWED_ORIGINS` en la configuración privada de EC2. Se conservó una
copia privada previa y se reinició el servicio con comprobación de salud.
No se reemplazó el JAR ni se modificó la base de datos.

Los preflight de Preview, producción y localhost devolvieron 200; un origen
ajeno continuó devolviendo 403. Tras recargar la sesión real en el navegador,
la sección Asistencias cargó el selector con los eventos del backend.
Esto confirma login y lectura real para esta sesión, no una prueba física de
cámara ni de escritura de asistencia. Los límites siguientes corresponden a
la ejecución automatizada inicial.

No se realizó en esta revisión un nuevo ciclo de escritura con cuentas reales
en EC2. No se utilizaron ni exportaron tokens personales. Quedan fuera de esta
ejecución el login real de Cognito, cámara física, Safari/Firefox, teclado virtual,
lector de pantalla y un nuevo flujo completo productivo por cada rol.

Las siete pruebas originales de Chromium incluyen un flujo completo con QR real
decodificado desde una imagen y datos ficticios. No deben presentarse como un
ensayo completo contra AWS. Una cobertura mayor no garantiza ausencia de errores.

Para continuar la validación real, iniciar sesión en la candidata local con los
roles disponibles y utilizar exclusivamente registros de prueba identificables.
Los cambios locales de esta revisión necesitan su PR a develop antes de formar
parte de la versión compartida. Main y producción conservan su estado previo.

## Ensayo físico y encuesta posterior

Entorno observado en Vercel: Preview de develop `c81f754`. Producción main
seguía en `7d62391`. La base funcional de Preview es la misma utilizada para
esta ampliación de pruebas; los cambios de esta rama son pruebas y documentación.

| Paso                              | Evidencia y resultado                                                                                                                               |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login de recepción y participante | Sesiones reales observadas en la Preview; sin exportar tokens.                                                                                      |
| Preparación                       | PC con participante2 y QR personal; evento Prueba B, identificador 6.                                                                               |
| Cámara física                     | Usuario confirmó que abrió, leyó el QR y permitió confirmar desde Moto g82/Chrome.                                                                  |
| Persistencia                      | Tras Actualizar en PC, el asistente observó 2 inscritos, 1 presente, Asistencia registrada y enlace Responder encuesta.                             |
| Segundo escaneo                   | Usuario informó que pudo repetir lectura/confirmación y el contador permaneció en 1 presente.                                                       |
| Encuesta                          | Usuario confirmó que la respuesta se reflejaba y también su actualización; no se atribuyen valores exactos ni una inspección docente independiente. |

No se crearon capturas públicas de la sesión real ni se copió su QR. El origen
web autorizado fue admitido sin cambiar ENFORCE Android. No se ejecutó aquí
una nueva prueba de ubicación Android ni una consulta SQL de geovalidación:
los valores de política se documentan por contrato/configuración, no como
columnas verificadas en esta captura física.

Los pendientes vigentes son los de [VIEWS_AND_BACKLOG.md](VIEWS_AND_BACKLOG.md).
Esta sección amplía la ejecución inicial; cuando arriba se indica falta de
cámara/login real se refiere al alcance de aquella ejecución automatizada,
no al estado posterior a este ensayo acompañado.
