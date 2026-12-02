import { z } from 'zod'
import { ApiError } from './http'
import type { HttpClient } from './http'
import { personalAttendanceSchema } from '../types/asistencia'
import { eventSurveySchema, surveyRequestSchema, surveyResponseSchema } from '../types/encuesta'
import type { EncuestaRequest } from '../types/encuesta'

function decode<T>(schema: z.ZodType<T>, payload: unknown): T {
  const result = schema.safeParse(payload)
  if (!result.success)
    throw new ApiError('La respuesta del servidor no tiene el formato esperado.', 0)
  return result.data
}

export function surveyClient(http: HttpClient) {
  return {
    async personalAttendance(eventId: number, signal?: AbortSignal) {
      const result = decode(
        personalAttendanceSchema,
        await http(`/api/eventos/${eventId}/asistencias/me`, { signal }),
      )
      if (result.eventoId !== eventId)
        throw new ApiError('La asistencia recibida corresponde a otro evento.', 0)
      return result
    },
    async list(eventId: number, signal?: AbortSignal) {
      const result = decode(
        z.array(eventSurveySchema),
        await http(`/api/eventos/${eventId}/encuestas`, { signal }),
      )
      if (result.some((item) => item.eventoId !== eventId))
        throw new ApiError('Las respuestas recibidas corresponden a otro evento.', 0)
      return result
    },
    async save(eventId: number, request: EncuestaRequest) {
      return decode(
        surveyResponseSchema,
        await http(`/api/eventos/${eventId}/encuestas/me`, {
          method: 'PUT',
          body: surveyRequestSchema.parse(request),
        }),
      )
    },
  }
}
