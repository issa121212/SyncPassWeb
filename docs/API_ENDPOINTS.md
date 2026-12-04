# Contratos de API

Los contratos se contrastaron con `Backend/src/main/java/com/duoc/cursos/controller/EventoController.java`, `UsuarioController.java`, `dto/ApiDtos.java`, `service/AsistenciaService.java`, `service/AttendanceLocationPolicy.java`, `security/CognitoAccessTokenValidator.java` y `config/SecurityConfig.java` del repositorio SyncPass. La recepción web sin GPS corresponde al backend fusionado hasta PR #24; este frontend no modifica ese backend.

## Autenticación y cliente HTTP

auth/config.ts configura OIDC: Authorization Code, PKCE habilitado, scope openid, sin client secret y sin consulta adicional userInfo. El issuer es el del user pool; el dominio de login es otro endpoint. Los clientes Android y web son distintos dentro del mismo pool.

El usuario OIDC y el estado temporal se guardan en sessionStorage mediante WebStorageStateStore. La renovación silenciosa está habilitada en la biblioteca; su resultado depende de tokens y configuración Cognito. Si falla, la app gestiona la sesión y puede requerir autenticación nueva. No es una sesión cifrada mediante Keystore como Android. sessionStorage es accesible a JavaScript del mismo origen; no protege frente a XSS.

onSigninCallback limpia parámetros temporales y recupera una ruta de retorno controlada. RequireAuth protege navegación autenticada. Los roles del navegador determinan presentación; Spring Security valida criptográficamente firma, issuer, expiración, token_use y client_id del access token. El ID token se utiliza para identidad visible, no para autorizar la API.

clients/http.ts utiliza fetch con Authorization Bearer, Accept JSON y Content-Type cuando hay cuerpo. No envía cookies (`credentials: omit`), rechaza redirecciones y limita rutas a `/api/`. Combina cancelación externa con timeout de 20 segundos.

Un DELETE 204 no intenta leer JSON. ApiError conserva status y errores por campo. Los 5xx se muestran con un mensaje genérico, sin detalles internos. Zod valida las respuestas antes de utilizarlas. No hay reintentos automáticos de escrituras que puedan duplicar acciones.

## Endpoints utilizados

| Método y ruta                                 | Uso                                                                 | Acceso                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| GET `/api/eventos`                            | Seleccionar actividades y conocer inscripción/presencia del usuario | Sesión activa                                                           |
| GET `/api/proyectos`                          | Comprobar responsable del evento en la interfaz docente             | Sesión activa; permisos definitivos en backend                          |
| GET `/api/usuarios/me`                        | Identificador y perfil del usuario actual                           | Sesión activa                                                           |
| GET `/api/usuarios/me/qr`                     | Obtener el QR personal del participante                             | PARTICIPANTE                                                            |
| GET `/api/eventos/{id}/asistentes`            | Listar inscritos y presencia                                        | DOCENTE/ADMIN/VOLUNTARIO; DOCENTE solo en proyectos que administra      |
| POST `/api/eventos/{id}/asistencias/escanear` | Registrar presencia a partir de un QR                               | DOCENTE/ADMIN/VOLUNTARIO; DOCENTE responsable y nunca el propio titular |
| GET `/api/eventos/{id}/asistencias/me`        | Confirmar presencia y recuperar encuesta personal incluida          | PARTICIPANTE o alias ESTUDIANTE admitido por el contrato                |
| PUT `/api/eventos/{id}/encuestas/me`          | Crear o actualizar la encuesta de su asistencia                     | PARTICIPANTE/alias admitido y presencia confirmada                      |
| GET `/api/eventos/{id}/encuestas`             | Consultar respuestas del evento                                     | DOCENTE responsable o ADMIN                                             |

## Operaciones de gestión e inscripción

| Método y ruta                 | Uso                                 | Acceso                    |
| ----------------------------- | ----------------------------------- | ------------------------- |
| POST /api/proyectos           | Crear proyecto                      | DOCENTE/ADMIN             |
| PUT /api/proyectos/{id}       | Editar proyecto                     | Responsable/ADMIN         |
| DELETE /api/proyectos/{id}    | Eliminar sin eventos asociados      | Responsable/ADMIN         |
| POST /api/eventos             | Crear evento                        | DOCENTE responsable/ADMIN |
| PUT /api/eventos/{id}         | Editar o cancelar por estado        | Responsable/ADMIN         |
| DELETE /api/eventos/{id}      | Eliminar sin historial incompatible | Responsable/ADMIN         |
| POST /api/eventos/inscribirse | Inscribir al usuario actual         | PARTICIPANTE              |

El backend también ofrece GET de detalle de evento; las pantallas actuales obtienen el catálogo mediante GET /api/eventos. La web no consume los endpoints de cola de sincronización móvil ni CRUD local de recintos.

En la identidad funcional web ESTUDIANTE se normaliza como VOLUNTARIO/recepción. Esa capacidad por sí sola no habilita respuesta personal ni consulta de encuestas; se requiere el rol adicional correspondiente. No se eleva al usuario por seleccionar una vista.

## Recepción de asistencia

`POST /api/eventos/{id}/asistencias/escanear` acepta el cuerpo `AsistenciaRequest`. La web envía únicamente:

```json
{
  "codigoQr": "ESTUDIANTE_31",
  "clientUuid": "6f1c2b1e-4d5a-4e8b-9c7d-2a1f0e9b3c44",
  "marcadoEn": "2026-12-03T12:30:00Z",
  "esPresente": true
}
```

No envía `latitud`, `longitud`, `precisionMetros` ni `ubicacionEn`. `clientUuid` debe ser un UUID generado por el cliente y se reutiliza en cada reintento. `marcadoEn` es la fecha declarada por el cliente. El canal web autorizado retorna su decisión antes de las comprobaciones geográficas y temporales; no se afirma que valide la antigüedad de esa captura. Android sí aplica esos límites cuando hay una zona configurada y la política es ENFORCE.

Respuesta 200 (`AsistenciaResponse`):

```json
{
  "id": 12,
  "eventoId": 7,
  "estudiante": { "id": 31, "nombre": "Participante de prueba", "email": null },
  "esPresente": true,
  "marcadoEn": "2026-12-03T12:30:00Z",
  "latitud": null,
  "longitud": null,
  "precisionMetros": null,
  "origen": "QR",
  "encuesta": null
}
```

El cliente valida que `eventoId` coincida y que `esPresente` sea `true`; de lo contrario no anuncia éxito. Los ejemplos son ficticios y no contienen tokens ni evidencias reales.

### Canal web y geocerca

- Android conserva la política `ENFORCE` en eventos con zona configurada: sin coordenadas, fuera de radio, con precisión insuficiente o ubicación antigua, la asistencia se rechaza con 422 y no se escribe presencia. Un evento sin zona sigue la decisión SIN_ZONA del backend.
- El canal web se identifica con el `client_id` de un access token ya autenticado por Resource Server y una allowlist explícita (`ATTENDANCE_WEB_CLIENT_IDS`). No se confía en `Origin`, `User-Agent` ni un campo `WEB` del cuerpo.
- En ese canal, el backend registra `validacion_geografica=WEB_NO_VERIFICADA` y `motivo_geografico=PRESENCIA_ASUMIDA_POR_RECEPCION`, sin inventar coordenadas.
- `client_id` distingue un cliente OAuth, no demuestra que el programa se ejecute físicamente en un navegador ni la ubicación real del receptor o participante.

## Reglas e idempotencia

- El QR debe corresponder a un participante. Formatos aceptados: `ESTUDIANTE_{id}` y el legado `SYNC_PASS:ASISTENCIA:{eventoId}:{usuarioId}`; en el formato legado el evento debe coincidir.
- El receptor no puede registrar su propia asistencia.
- Si la asistencia ya está presente, el backend devuelve el registro existente sin duplicar.
- Si el mismo `clientUuid` se repite para el mismo evento y estudiante, devuelve la asistencia previa; si pertenece a otro registro, responde 409.
- El profesor responsable se valida contra el proyecto del evento; ADMIN, VOLUNTARIO y la capacidad de recepción no requieren esa comprobación adicional.
- Evento `CANCELADO` o `FINALIZADO` no admite nuevas asistencias (422).
- Un evento con cupos llenos rechaza la inscripción implícita (422).
- Al confirmar, el frontend actualiza la caché de asistentes e invalida `attendance` y `events`.

## PUT de respuesta personal

`EncuestaRequest` en `src/types/encuesta.ts` valida este cuerpo:

```json
{
  "satisfaccion": 5,
  "utilidad": 4,
  "comentarios": "Actividad útil"
}
```

Ambas puntuaciones son enteros de 1 a 5; comentarios acepta null o texto de hasta 2.000 caracteres. El backend admite además `enviadoEn` opcional, pero este cliente lo omite para que el servidor asigne la fecha.

Respuesta 200 (`EncuestaResponse`):

```json
{
  "id": 10,
  "satisfaccion": 5,
  "utilidad": 4,
  "comentarios": "Actividad útil",
  "enviadoEn": "2026-12-01T18:30:00Z"
}
```

## Recuperación y listado

`AsistenciaPersonalResponse` exige los campos id, eventoId, estudiante, esPresente, marcadoEn y encuesta. `encuesta` es null si no existe o un `EncuestaResponse` completo. Los campos adicionales de asistencia del backend no se utilizan para habilitar respuesta. No hay endpoint nuevo de encuesta personal.

GET de encuestas devuelve un array de `EncuestaEventoResponse`: id, eventoId, estudiante (resumen id/nombre/email o null), satisfaccion, utilidad, comentarios y enviadoEn. El array vacío significa ausencia de respuestas. No devuelve agregados estadísticos.

`src/clients/surveys.ts` y `src/services/attendance.ts` verifican con Zod las respuestas y que la asistencia o las encuestas recibidas correspondan al evento solicitado. `clients/http.ts` mantiene fetch, Bearer access token, timeout, cancelación y tratamiento común de errores. No se guardan credenciales en componentes.

## Errores y coherencia

- 400: datos inválidos o QR mal formado; conservar campos para corregirlos.
- 401: sesión/token rechazado; no presentar el envío como exitoso.
- 403: rol o responsable insuficiente, o intento de autorregistro del receptor.
- 404: evento no encontrado; en asistencia personal, todavía no hay registro para el usuario/evento.
- 409: reutilización de `clientUuid` asociada a otro registro.
- 422: evento cerrado, sin cupos, QR de otro evento, presencia no confirmada o rechazo geográfico Android.
- Error de red, 5xx o contrato incompatible: mostrar error y conservar la captura para reintentar con el mismo UUID.

Las claves de consultas son `attendance/eventId`, `personal-qr`, `survey-personal/eventId` y `surveys/eventId`, dentro de la caché por sujeto autenticado. Las lecturas reciben AbortSignal; las escrituras no se reintentan automáticamente.

## Estado operativo y evidencia

`ATTENDANCE_WEB_CLIENT_IDS` se configura en el backend de EC2 usando los identificadores de App Clients definidos en Cognito; no es una variable que se configure dentro de Cognito. La recepción real desde la Preview se confirmó el 4 de diciembre. Las solicitudes reales usaron la sesión del navegador sin extraer sus tokens. Browser Mode sigue utilizando identidad y HTTP controlados: no se confunden esas dos evidencias. Ver [revisión ampliada](../docs_2/WEB_REVIEW_2026-12-04.md).

## Ejemplos de gestión e inscripción

En Postman definir baseUrl, proyectoId, eventoId y accessToken. Seleccionar el método en el control de método, sin escribir POST dentro de la URL. Usar Bearer Token y Content-Type application/json para cuerpos.

POST `{{baseUrl}}/api/proyectos`; el mismo cuerpo completo se utiliza para PUT de detalle:

```json
{
  "nombre": "Proyecto académico",
  "descripcion": "Datos ficticios para demostración",
  "areaTematica": "Tecnología",
  "unidadVecinal": "Unidad de prueba",
  "fechaInicio": "2026-12-01",
  "fechaFin": "2026-12-31",
  "estado": "PLANIFICADO"
}
```

POST `{{baseUrl}}/api/eventos`, reemplazando proyectoId por el identificador real del proyecto de prueba:

```json
{
  "proyectoId": 1,
  "nombre": "Taller académico",
  "descripcion": "Ejemplo",
  "fechaHora": "2026-12-04T14:00:00",
  "cupos": 30,
  "recinto": "Recinto ficticio",
  "direccion": null,
  "latitud": null,
  "longitud": null,
  "radioMetros": 200,
  "estado": "PROGRAMADO"
}
```

Para editar utilizar PUT `/api/eventos/{id}` con los datos completos. Cancelar cambia estado a CANCELADO; no existe un endpoint separado `/cancelar`. Estados: PROGRAMADO, EN_CURSO, FINALIZADO y CANCELADO. El payload fechaHora es LocalDateTime sin zona, no convertir a UTC.

Inscripción del participante:

```json
{ "codigoQr": "EVENTO_1" }
```

El ejemplo de escaneo y el contrato de encuesta están en sus secciones anteriores. Los identificadores y valores son ficticios; las fechas del evento no se convierten a UTC.

## Seguridad de la publicación y credenciales QR

CORS autoriza orígenes de navegador; no reemplaza JWT ni bloquea por sí solo Postman. Producción usa HTTPS y cabeceras nosniff, no-referrer y X-Frame-Options DENY definidas en vercel.json. Estas cabeceras no equivalen a una auditoría completa ni a una CSP.

Los QR son identificadores de participante, sin firma o caducidad criptográfica. La operación exige un receptor autorizado, pero el código puede copiarse. No incluir secretos en variables VITE_, logs, capturas ni ejemplos. Las credenciales de PostgreSQL y claves PEM permanecen en la infraestructura privada.

## Diagnóstico de Preview, CORS y Swagger

El callback registrado para la Preview es su origen más `/auth/callback`;
el cierre de sesión utiliza origen más `/`. Ambos deben coincidir con Cognito.
El origen sin barra final debe estar permitido tanto en API Gateway como en
Spring Boot. Un preflight que devuelve `Invalid CORS request` puede proceder
de Spring aunque Gateway agregue Access-Control-Allow-Origin.

En esta revisión se corrigió esa lista privada y se verificó preflight 200
para Preview, localhost y producción, manteniendo 403 para un origen ajeno.
Esto no convierte CORS en autorización: clientes externos aún requieren JWT
y permisos de negocio. No se habilitó un origen comodín para resolver el problema.

Swagger del backend está en
[Swagger UI](https://yw4llkw0lb.execute-api.us-east-1.amazonaws.com/swagger-ui/index.html)
y su contrato en
[OpenAPI](https://yw4llkw0lb.execute-api.us-east-1.amazonaws.com/v3/api-docs).
Ambos respondieron 200 en la revisión; consultar la interfaz no equivale a
ejecutar todos los métodos ni a incorporar Swagger dentro del frontend React.
