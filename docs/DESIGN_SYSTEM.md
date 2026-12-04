# Sistema de componentes — Atomic Design

La [matriz de trazabilidad de cierre](../docs_2/VIEWS_AND_BACKLOG.md#trazabilidad-de-cierre)
relaciona cada vista con sus roles, ruta, archivo y evidencia. El equipo proporcionó un enlace único de Figma para elegir las vistas dentro del archivo. La matriz lo registra sin exigir un enlace distinto por frame; el acceso del evaluador y la correspondencia final deben revisarse visualmente.

Se conserva React, TypeScript, Tailwind y la identidad visual existente. Atomic Design organiza componentes por su responsabilidad visual, sin dividir cada etiqueta HTML ni introducir archivos que solo reexportan otro componente.

## Estructura aplicada

| Nivel                   | Componentes                                                                                                                                    | Responsabilidad                                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `components/atoms/`     | Button, PageLoading                                                                                                                            | Acción básica con variantes/estado ocupado e indicador de carga accesible                                    |
| `components/molecules/` | SurveyRating, Modal, DashboardHeading, WelcomePanel, PreparationNotice, SignOutButton                                                          | Agrupaciones pequeñas con un propósito: campo puntuado, diálogo con foco, cabecera, aviso o acción de sesión |
| `components/organisms/` | Formularios y tarjetas de proyectos/eventos; registro, QR y consola de recepción; DashboardCards; PersonalSurvey, SurveyForm y SurveyResponses | Piezas funcionales completas que componen controles y datos                                                  |
| `components/templates/` | DashboardLayout, AppErrorBoundary                                                                                                              | Marco autenticado común y contención de errores de la aplicación                                             |
| `pages/`                | Vistas existentes y SurveysPage                                                                                                                | Composición de vistas enrutadas con Wouter y selección de capacidades                                        |

DashboardLayout se mueve desde layouts a templates; el resto de componentes se reubica sin duplicar sus implementaciones. Los imports se actualizan y las pruebas existentes verifican que la reorganización no rompa proyectos, eventos, inscripción y recepción.

## Encuestas

- SurveyRating agrupa etiqueta, selección requerida y escala 1–5.
- SurveyForm conserva campos, valida antes de enviar y bloquea envíos simultáneos.
- PersonalSurvey coordina el estado de asistencia con `usePersonalSurvey` y compone el formulario.
- SurveyResponses muestra una lista semántica de respuestas del servidor con puntuaciones, comentarios y fecha.
- SurveysPage compone selección de actividad y secciones según las capacidades. Una cuenta multirrol puede ver ambas; una sola capacidad utiliza un ancho de lectura limitado sin reservar una columna vacía.

## Accesibilidad y adaptación

Se conservan el foco visible global, controles de al menos 44 px, etiquetas asociadas por id, formularios nombrados, regiones con título, mensajes de error con alert y confirmaciones/carga con output. Se usan botones y selects nativos para mantener teclado y foco. Los diálogos existentes conservan su gestión de foco y retorno al elemento anterior. La navegación del layout mantiene el foco en el contenido principal.

Los dos campos puntuados se colocan en una columna en pantallas estrechas y dos cuando hay espacio. Las secciones de cuentas multirrol pueden mostrarse lado a lado en pantallas amplias. El comentario admite varias líneas; los comentarios largos se ajustan al ancho y no se interpretan como HTML.

No hay altura fija ni overflow oculto en la página de encuestas. Se evita scroll artificial y se permite el desplazamiento necesario por contenido, teclado, zoom o accesibilidad. El listado no incorpora paginación ni gráficos no solicitados.

## Estados

La carga, vacío, error, presencia pendiente y éxito son explícitos. Durante el guardado se deshabilitan los campos y el cambio de actividad. Los borradores se conservan por actividad en memoria mientras se permanece en la página. La respuesta del servidor y sus permisos tienen prioridad sobre una suposición de la interfaz.

La validación automatizada de esta etapa usa jsdom y no demuestra medidas visuales, permisos de cámara reales ni comportamiento de teclado móvil. Browser Mode está incorporado con los límites de ../docs_2/TESTING_AND_LIMITATIONS.md. Los modelos C4 están en ARCHITECTURE.md.

## Identidad visual y adaptación al navegador

index.css define tokens Tailwind para colores y tipografía: primary #4f608e, contenedor #bdccff, canvas #faf8ff y tarjetas #e1e2ec. La intención es mantener afinidad con Android y una identidad azul consistente en la web. Android puede variar por su tema dinámico; no se promete igualdad de píxel entre plataformas.

Tailwind 4 se integra con @tailwindcss/vite. Las clases se aplican en componentes; CSS global contiene tokens, foco y movimiento reducido. No se utiliza Bootstrap ni Material UI.

La base es móvil. sm adapta espacios y tipografía; md transforma la navegación superior en barra lateral; lg amplía la distribución de escritorio y xl permite listas en varias columnas. Se utilizan minmax(0,1fr), min-w-0, wrap y tarjetas para controlar contenido largo.

Los puntos de quiebre estándar de Tailwind son sm 40rem, md 48rem, lg 64rem y xl 80rem. No hay una colección adicional de media queries manuales para replicar esos cambios; las variantes generan las reglas responsivas. Sí existe una regla explícita prefers-reduced-motion.

Se reduce el scroll innecesario mediante distribución y anchos máximos. No se elimina el desplazamiento de listas o diálogos. La navegación móvil puede desplazarse horizontalmente dentro de su propia lista cuando no cabe; esto es distinto de desbordar toda la página.

## Formularios de proyectos y eventos

ProjectForm y EventForm usan React Hook Form, zodResolver y esquemas Zod. Campos tienen etiquetas y errores asociados. Los formularios separan fecha y hora usando input date/time; el navegador y su idioma determinan su representación visual. No se utiliza la máscara de dígitos de Android ni el editor de tres pasos.

eventPayload concatena fecha/hora y convierte números/vacíos según el contrato. Valida longitudes, rangos, cupos, radio y pares de coordenadas. El backend vuelve a validar. Los errores de API se muestran sin cerrar el formulario como si hubiera éxito.

El modal utiliza dialog.showModal, título accesible, estado aria-busy y restauración del foco al cerrar. Limita altura a 90dvh y permite scroll interno. La cancelación con Escape se controla durante envío. Los botones no envían acciones duplicadas mientras están ocupados.

## Semántica, renderización y recursos

La estructura usa encabezado, navegación, main, secciones y listas. DashboardLayout incluye enlace Ir al contenido y foco del contenido al navegar. usePageNavigation actualiza título y navegación. El foco es visible, los controles tienen nombres y los mensajes usan alert/output cuando corresponde.

Los iconos decorativos se ocultan a lectores de pantalla. Se respeta reducción de movimiento. Estas medidas son una base de accesibilidad, no una certificación WCAG ni una auditoría con todos los lectores de pantalla.

Las páginas del área autenticada se cargan con lazy y Suspense. La página de login no necesita descargar inicialmente todo el dashboard. El lector ZXing se importa cuando se elige leer un QR. AppErrorBoundary captura errores de renderizado; no sustituye el manejo específico de errores HTTP.

QueryClient mantiene el estado remoto y una ventana staleTime de 30 segundos. Las mutaciones actualizan/invalidadan las consultas afectadas. Los proveedores se recrean por cuenta, evitando reutilizar caché de negocio de otro usuario. No se persiste esa caché en localStorage ni se usa como base offline.

Los campos/selecciones usan estado local. Las listas usan claves estables. Los efectos gestionan navegación, foco y recursos; no se añade memoización indiscriminada. StrictMode ayuda a detectar problemas de ciclo de vida en desarrollo.

## Cámara e imagen

El servicio QR libera tracks, controles y srcObject al terminar, cancelar o fallar. También maneja un permiso que termina de resolverse después de salir de la vista. Una imagen se procesa en el navegador mediante URL temporal que después se revoca; no se sube como imagen al backend. Se admite imagen de hasta 10 MB y se envía solo el contenido QR validado.

No se necesita cámara para mostrar QR personal. Abrir una cámara exige permiso y contexto seguro (HTTPS o localhost admitido por el navegador). La asistencia solo se envía después de la confirmación del receptor.

## Límites de rendimiento

El cliente tiene timeout y cancelación y no repite escrituras automáticamente. No existe un benchmark de carga ni una promesa de renderizado instantáneo. Las listas dependen del tamaño de respuesta del servidor y no implementan virtualización/paginación completa. Si la API falla, los datos de caché pueden seguir visibles con advertencia, pero una escritura no se considera confirmada sin servidor.

## Prototipo y evidencia visual de la entrega

[Abrir el prototipo Figma proporcionado por el equipo](https://www.figma.com/make/uPPTpKXtZsQYqNmkykbHjO/SyncPass-Mobile-Design-System).
Su nombre de archivo no se utiliza para descartarlo como evidencia web. El
equipo indicó que contiene las vistas seleccionables; esta revisión no afirma
haber inspeccionado automáticamente todas ellas ni el acceso de un evaluador externo.

La [matriz](../docs_2/VIEWS_AND_BACKLOG.md) enlaza las catorce capturas
existentes y el código correspondiente. Para evaluar, abrir ese único Figma,
seleccionar la vista indicada y compararla con su captura. Callback, confirmaciones
y variantes sin captura específica se identifican expresamente; no se inventan imágenes.

La cámara física fue utilizada por el usuario en Moto g82/Chrome desde Preview;
el asistente observó después la presencia en el PC. No se generaliza ese ensayo
a Safari, Firefox, permiso denegado o todos los estados del teclado virtual.
