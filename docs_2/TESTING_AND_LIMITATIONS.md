# Pruebas y limitaciones — etapa 4

> Registro histórico. Los resultados y pendientes vigentes se consolidan en
> [WEB_REVIEW_2026-12-04.md](WEB_REVIEW_2026-12-04.md) y la
> [matriz actual](VIEWS_AND_BACKLOG.md). Las afirmaciones de pendiente siguientes
> describen su fecha original, no invalidan los ensayos posteriores. El enlace
> único de Figma proporcionado por el equipo está registrado en la matriz.

Este documento conserva los resultados de la etapa 4. La ejecución posterior,
con la corrección de caché y 116 pruebas locales, se registra por separado en
[FINAL_VALIDATION.md](FINAL_VALIDATION.md).

## Estrategia

Se conservan las pruebas unitarias y de componentes/páginas en Node y jsdom, y se añade un conjunto pequeño de recorridos complementarios en Chromium real mediante Vitest Browser Mode y el proveedor Playwright. No se trasladan ni se duplican las 115 pruebas existentes para aumentar la cantidad.

Las siete pruebas de navegador comprueban comportamientos que importan al usuario: rutas y foco reales, diálogo HTML nativo, historial, ancho móvil, QR por imagen y colaboración entre pantallas. Usan `vitest-browser-react` y las interacciones nativas del proveedor; no reemplazan componentes de negocio con pantallas falsas.

La identidad OIDC y la API se controlan en `src/browser/fixtures.ts`. Todos los tokens y datos son ficticios. El test del flujo utiliza el QR generado por `qrcode.react`, lo convierte a PNG en canvas y lo lee con el lector real `@zxing/browser`. No utiliza cámara física ni se comunica con EC2.

## Instalación y comandos

Requiere la versión de Node declarada en package.json. Desde la raíz:

```powershell
npm ci
npx playwright install chromium
npm run test:unit
npm run test:browser
npm run test:coverage
npm run lint
npm run format:check
npm run build
```

`npm test` conserva las pruebas Node/jsdom. `npm run test:all` ejecuta esas pruebas y después Browser Mode. No hace falta iniciar el servidor de desarrollo: Vitest prepara su servidor de pruebas.

Para ver y volver a ejecutar las pruebas en el navegador:

```powershell
npm run test:browser:ui
```

Ese comando mantiene la sesión interactiva de pruebas abierta en una terminal. No es el sitio desplegado y no necesita iniciar sesión en Cognito. Chromium ejecuta las pruebas en segundo plano y el usuario consulta el visor desde su navegador habitual. Detenerlo con Ctrl+C al finalizar.

Se conserva `npm run test:browser:headed` como modo opcional para ver la ventana automatizada, pero no es necesario para consultar los resultados. Se separó del visor porque en este equipo la conexión del modo con ventana se cerró antes de recoger los tests; no se oculta ese error ni se presenta como una ejecución aprobada.

Abrir la URL completa que imprime la terminal, incluido `?token=...`: el visor de Vitest requiere su token local, distinto del de Cognito. No cerrar ni navegar manualmente la ventana de Chromium que ejecuta las pruebas mientras están en curso.

Si aparece `VITEST_BROWSER_CONNECTION_CLOSED`, revisar el mensaje anterior: puede haber una ventana cerrada o una recarga de Vite durante la optimización. La configuración precarga explícitamente React DOM, las dependencias de las páginas y el lector QR para evitar descubrimientos tardíos. Tras actualizar la configuración, detener la ejecución anterior con Ctrl+C y volver a iniciar el comando; utilizar la nueva URL completa de la terminal.

La precarga se verificó con una caché de optimización nueva y un puerto de validación separado: 7 pruebas Chromium aprobadas, sin recarga inesperada. También se comprobó la ejecución con UI y Chromium headless en modo watch: el visor mostró 7 Pass, 0 Fail y 7 Total. Hay una [captura del visor verificado](evidence/verified-browser-ui.png). El modo de ventana opcional no se declara corregido por esa comprobación.

## Reportes

- `reports/unit/results.json`: resultados de Node/jsdom.
- `reports/browser/index.html`: informe HTML de Browser Mode.
- `reports/browser/results.json`: resultados de Chromium.
- `reports/coverage/index.html`: informe V8 de cobertura Node/jsdom.
- `reports/coverage/coverage-summary.json`: métricas y denominadores.

Para servir el informe de navegador generado:

```powershell
npx vite preview --outDir reports/browser --port 4174 --strictPort
```

Abrir http://localhost:4174/. Estos reportes son archivos generados, ignorados por Git. Se conserva un [resumen verificable](evidence/testing-summary.json) y las [capturas de vistas](VIEWS_AND_BACKLOG.md) en docs_2. Las capturas se regeneran al ejecutar Browser Mode con datos controlados; no son mockups de Figma.

## Resultados registrados

| Comprobación            | Resultado                          |
| ----------------------- | ---------------------------------- |
| Node/jsdom              | 115 pruebas aprobadas; 12 archivos |
| Browser Mode / Chromium | 7 pruebas aprobadas; 1 archivo     |
| Fallos y omitidas       | 0 en ambos conjuntos               |
| Build TypeScript + Vite | Aprobado                           |
| Lint                    | Aprobado                           |
| Formato                 | Aprobado                           |

Cobertura del conjunto **Node/jsdom**, con todos los archivos fuente incluidos salvo `src/main.tsx`, archivos de tests y fixtures de navegador:

| Métrica    | Cubierto / total | Porcentaje |
| ---------- | ---------------- | ---------- |
| Líneas     | 527 / 745        | 70,73 %    |
| Sentencias | 575 / 830        | 69,27 %    |
| Ramas      | 604 / 833        | 72,50 %    |
| Funciones  | 196 / 290        | 67,58 %    |

No se suman porcentajes de Node, Chromium o JUnit del backend. Las siete pruebas de navegador no se incluyen en este porcentaje. Los archivos cargados solo por esas pruebas pueden aparecer como no cubiertos en el reporte Node; eso identifica el alcance de la medición y no se oculta excluyéndolos. Tampoco es una medida de cobertura de requisitos ni una garantía de ausencia de errores. No se impone un umbral de cobertura web que no haya sido acordado.

## Recorridos de navegador

1. Ruta privada sin sesión o con sesión vencida: login y conservación del destino; ninguna consulta de negocio.
2. Wouter: enlaces, ruta directa montada desde una URL interna, atrás/adelante con historial real, destino desconocido y foco principal.
3. Diálogo: apertura nativa, Tab, edición, Escape y devolución del foco.
4. Flujo entre actores: inscripción sin presencia → QR por imagen → confirmación de recepción sin GPS → encuesta → consulta del docente.
5. Móvil de 390 px: borrador ante 422, bloqueo de doble envío y selección durante guardado, sin desbordamiento horizontal del documento. Se permite desplazamiento vertical por contenido.
6. Cuenta multirrol: respuesta y consulta simultáneas; cambio de cuenta recrea la caché.
7. Recepción sin capacidad de encuesta: rechazo de vista; error controlado de cierre de sesión con posibilidad de reintento.

Las capturas de página completa conservan el ancho del escenario y amplían temporalmente la altura del iframe para incluir contenido. Las comprobaciones móviles se ejecutan antes en 390 × 844; el tamaño de la imagen completa no es el viewport utilizado para esas comprobaciones.

## Límites y pendientes reales

- Chromium es el navegador automatizado en esta etapa; Firefox, WebKit y dispositivos físicos no se declaran probados.
- El montaje de una URL directa no prueba el rewrite de Vercel ni una recarga de producción. Se conserva su configuración; hace falta ensayo desplegado para afirmarlo.
- Cognito, firma real del JWT, API Gateway, Nginx y PostgreSQL no intervienen en estos tests. Las reglas del servidor tienen sus propias pruebas en SyncPass.
- Falta activar o comprobar operativamente `ATTENDANCE_WEB_CLIENT_IDS` y ensayar tokens reales de web/Android en EC2. Esta etapa no despliega ni modifica esa configuración.
- La lectura de imagen es real, pero los permisos y apertura de una cámara física quedan para un ensayo manual.
- Se comprueba ancho móvil y foco, no auditoría completa WCAG, zoom en todas las vistas, teclado virtual o contraste de todos los estados.
- El logout externo de Cognito se cubre con pruebas de su URL y del manejo de error local; no se ejecuta la navegación al servicio real en Browser Mode.
- El prototipo Figma y su enlace final siguen pendientes. Hay un prompt y una matriz que los distinguen de las capturas implementadas.

No se modifica main ni se fusiona automáticamente. El cierre de esta etapa significa que código de pruebas y documentación están preparados para revisión; no convierte los pendientes operativos en pruebas realizadas.

## Lista de comprobación manual contra el entorno real

La siguiente guía integra las comprobaciones de la documentación anterior como tareas de ensayo, no como resultados de esta consolidación:

1. Entrar como docente: verificar dashboard, proyectos, eventos y recepción.
2. Crear un proyecto y evento ficticios, editarlos y refrescar.
3. Probar otro docente: el backend debe impedir modificar recursos ajenos.
4. Entrar como participante: no debe poder usar gestión aunque intente la ruta o petición HTTP.
5. Inscribirse y comprobar que presencia sigue separada.
6. Mostrar QR; con receptor autorizado, seleccionar el evento y leer código por cámara/imagen.
7. Confirmar asistencia y refrescar ambos clientes. Verificar que no se marque otro evento.
8. Reintentar captura y comprobar ausencia de duplicados. Probar QR vinculado a otro evento.
9. Rechazar cámara o usar PC sin cámara y comprobar alternativa por imagen.
10. Cancelar un evento de prueba mediante edición; probar restricciones de eliminación sin borrar información real.
11. Interrumpir API y comprobar mensajes, formularios conservados y ausencia de éxito ficticio.
12. Probar móvil/escritorio, teclado, foco, diálogos, recarga directa y cierre de sesión.

Utilizar datos ficticios y confirmar acciones destructivas sobre registros temporales identificados.

Agregar al recorrido responder/actualizar una encuesta con presencia y consultar sus puntuaciones como docente/ADMIN; probar 401/403 y conservación de borrador. El flujo real y la activación de recepción web siguen el backlog. El índice mantiene resultados actuales; las cifras históricas anteriores permanecen consultables en Git.

## Límites de producto conservados

No hay Room, cola offline, PWA, CRUD de recintos web, administración completa de usuarios, cancelación individual de inscripción o actualización push entre clientes. El QR personal no tiene firma/caducidad; la protección depende de autenticación y receptor autorizado. La caché no es un respaldo. La disponibilidad depende también del laboratorio e infraestructura y no acredita un SLA propio.
