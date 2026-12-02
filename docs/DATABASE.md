# Base de datos y almacenamiento

## PostgreSQL compartido

SyncPassWeb no ejecuta una base de datos propia. La aplicación web y SyncPass Android consumen la misma API (`fs2-api`), desplegada en EC2 detrás de Nginx y API Gateway, que persiste en un PostgreSQL compartido. Room y la cola offline pertenecen únicamente a Android; el navegador no replica esa base local.

El esquema se versiona con Flyway en el repositorio SyncPass (`Backend/src/main/resources/db/migration`), que incluye las migraciones `V1` a `V6`. La etapa 4 no consulta el historial de migraciones de la instancia viva. La aplicación web no crea, migra ni modifica el esquema: solo usa los endpoints HTTP existentes.

## Tablas relevantes

| Tabla                    | Uso principal                                                                  |
| ------------------------ | ------------------------------------------------------------------------------ |
| `usuarios`               | Identidad sincronizada desde Cognito (`cognito_sub`, `cognito_issuer`, email). |
| `usuario_roles`          | Roles normalizados de la identidad.                                            |
| `proyectos`              | Proyectos comunitarios y responsable.                                          |
| `eventos`                | Actividades, cupos, estado y geocerca (`latitud`, `longitud`, `radio_metros`). |
| `inscripciones`          | Relación evento/usuario; estado `ASISTIO` tras la recepción.                   |
| `asistencias`            | Presencia, marca temporal, ubicación y datos de validación geográfica.         |
| `encuestas`              | Respuesta de satisfacción/utilidad asociada a una asistencia.                  |
| `codigos_publicos`       | Códigos públicos de proyectos y eventos.                                       |
| `creaciones_operaciones` | Idempotencia de creaciones con `client_uuid`.                                  |

La migración `V3__attendance_location.sql` agregó a `asistencias` las columnas opcionales `ubicacion_en`, `validacion_geografica` y `motivo_geografico`. Las columnas `latitud`, `longitud` y `precision_metros` ya existían desde `V1`.

## Recepción web en la base compartida

El canal web reutiliza el mismo registro de asistencia y las mismas columnas:

- `es_presente = true` solo se persiste después de que el backend valida rol, responsable, titular del QR, evento, estado, cupo e idempotencia.
- `validacion_geografica = WEB_NO_VERIFICADA` y `motivo_geografico = PRESENCIA_ASUMIDA_POR_RECEPCION` registran que la ubicación no fue comprobada.
- `latitud`, `longitud`, `precision_metros` y `ubicacion_en` quedan nulos en recepción web: no se inventan coordenadas.
- `client_uuid` es único y permite reintentar con el mismo identificador sin duplicar la asistencia.
- `origen = QR` indica el mecanismo de captura, no una ubicación verificada.

Android conserva su comportamiento: con `ENFORCE`, una captura fuera de radio, sin datos, imprecisa o antigua se rechaza y no escribe presencia. La excepción web es una decisión de canal OAuth y no altera la geocerca global.

## Almacenamiento real del navegador

- La sesión OIDC se guarda en `sessionStorage` mediante `WebStorageStateStore` (`src/auth/config.ts`). Al cerrar la pestaña, la sesión deja de estar disponible para ese almacenamiento.
- La caché de React Query vive solo en memoria y se crea por sujeto autenticado (`src/providers/QueryProvider.tsx`, montado con la clave `profile.sub` en `RequireAuth`).
- No hay `localStorage` de negocio, IndexedDB, Service Worker ni cola offline web. No se persisten borradores tras recargar.
- Las variables `VITE_` son públicas y terminan en el cliente; no deben contener secretos, credenciales ni claves de AWS.

## Límites y activación pendiente

La configuración de producción no se modifica desde este repositorio. La excepción web se habilita en el backend con `ATTENDANCE_WEB_CLIENT_IDS` (vacía por defecto) y requiere que el cliente web esté incluido en `AWS_COGNITO_ALLOWED_CLIENT_IDS` y sea distinto de `AWS_COGNITO_CLIENT_ID` (Android). La base de datos no requiere migración adicional para esta etapa.

## Identidad de registros y formatos

Los identificadores de proyectos/eventos son únicos en el servidor, aunque sus nombres coincidan. Los códigos públicos y sus reservas pertenecen al backend; la web no inventa una clave por nombre ni mantiene una copia de esa tabla. Los DTO validan los campos que consume cada pantalla.

La fechaHora del evento es una fecha/hora local sin offset. Las marcas de asistencia y encuestas son instantes con zona. No convertir una en otra por mostrar ambas como fechas al usuario.
