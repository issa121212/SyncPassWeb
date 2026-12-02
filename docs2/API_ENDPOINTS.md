# Contratos de encuestas

Los contratos se contrastaron con `Backend/src/main/java/com/duoc/cursos/controller/EventoController.java`, `dto/ApiDtos.java` y `service/EncuestaService.java` del repositorio SyncPass. Esta etapa no modifica el backend ni prueba su despliegue. Las rutas se agregan al origen configurado en el cliente HTTP existente.

## Endpoints utilizados

| Método y ruta                          | Uso                                                                 | Acceso                                                                                                        |
| -------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| GET `/api/eventos`                     | Seleccionar actividades y conocer inscripción/presencia del usuario | Sesión activa                                                                                                 |
| GET `/api/proyectos`                   | Comprobar responsable del evento en la interfaz docente             | Sesión activa; permisos definitivos en backend                                                                |
| GET `/api/usuarios/me`                 | Identificador del usuario actual                                    | Sesión activa                                                                                                 |
| GET `/api/eventos/{id}/asistencias/me` | Confirmar presencia y recuperar encuesta personal incluida          | PARTICIPANTE o alias ESTUDIANTE admitido por el contrato; la web ofrece respuesta a la capacidad PARTICIPANTE |
| PUT `/api/eventos/{id}/encuestas/me`   | Crear o actualizar la encuesta de su asistencia                     | PARTICIPANTE/alias admitido y presencia confirmada                                                            |
| GET `/api/eventos/{id}/encuestas`      | Consultar respuestas del evento                                     | DOCENTE responsable o ADMIN                                                                                   |

En la identidad funcional web ESTUDIANTE se normaliza como VOLUNTARIO/recepción. Esa capacidad por sí sola no habilita respuesta personal ni consulta de encuestas; se requiere el rol adicional correspondiente. No se eleva al usuario por seleccionar una vista.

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

Los ejemplos son ficticios. No contienen tokens ni evidencias de una ejecución real.

## Recuperación y listado

`AsistenciaPersonalResponse` exige los campos id, eventoId, estudiante, esPresente, marcadoEn y encuesta. `encuesta` es null si no existe o un `EncuestaResponse` completo. Los campos adicionales de asistencia del backend no se utilizan para habilitar respuesta. No hay endpoint nuevo de encuesta personal.

GET de encuestas devuelve un array de `EncuestaEventoResponse`: id, eventoId, estudiante (resumen id/nombre/email o null), satisfaccion, utilidad, comentarios y enviadoEn. El array vacío significa ausencia de respuestas. No devuelve agregados estadísticos.

`src/clients/surveys.ts` verifica con Zod las respuestas y que la asistencia o las encuestas recibidas correspondan al evento solicitado. `clients/http.ts` mantiene fetch, Bearer access token, timeout, cancelación y tratamiento común de errores. No se guardan credenciales en componentes.

## Errores y coherencia

- 400: datos inválidos; conservar campos para corregirlos.
- 401: sesión/token rechazado; no presentar el envío como exitoso.
- 403: rol o responsable insuficiente.
- 404 en asistencia personal: todavía no hay registro para el usuario/evento.
- 422 al guardar: presencia no confirmada según la regla del servicio.
- Error de red, 5xx o contrato incompatible: mostrar error y conservar borrador.

Las claves de consultas son `survey-personal/eventId` y `surveys/eventId`, dentro de la caché por sujeto autenticado. Después de guardar se invalidan esas consultas y las de eventos y asistentes. Las lecturas reciben AbortSignal; la escritura no se reintenta automáticamente.

## Pendiente de otras etapas

La compatibilidad de recepción web sin GPS se resolverá en la etapa 3. No se incluye una excepción geográfica en el cuerpo de la encuesta ni se modifica la validación móvil. Browser Mode y diagramas finales pertenecen al cierre de la secuencia.
