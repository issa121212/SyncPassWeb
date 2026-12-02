# Sistema de componentes — Atomic Design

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

La validación automatizada de esta etapa usa jsdom y no demuestra medidas visuales, permisos de cámara reales ni comportamiento de teclado móvil. La configuración definitiva de Browser Mode se completa en la etapa 4. No se generan diagramas finales aquí.
