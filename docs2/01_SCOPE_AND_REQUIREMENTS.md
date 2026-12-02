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

Browser Mode y diagramas finales se completan en la etapa 4. No se despliega ni se modifica `main` en esta entrega.

## Despliegue

Vercel ejecuta `npm run build`, publica `dist` y reescribe las rutas de aplicación a `index.html`, sin interceptar los assets compilados ni el favicon. Las URLs de callback y logout proceden de variables de entorno públicas o del origen actual. No deben incluirse secretos en variables `VITE_`.
