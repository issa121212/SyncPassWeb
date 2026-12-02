import { z } from 'zod'
import type { Role } from '../auth/identity'
import type { Evento } from './evento'
import type { Proyecto } from './proyecto'
import { canManageProject } from './evento'

const score = z.number().int().min(1).max(5)
export const surveyRequestSchema = z.object({
  satisfaccion: score,
  utilidad: score,
  comentarios: z.string().max(2000).nullable(),
})
export type EncuestaRequest = z.infer<typeof surveyRequestSchema>
export const surveyResponseSchema = surveyRequestSchema.extend({
  id: z.number().int().positive(),
  enviadoEn: z.iso.datetime({ offset: true }),
})
export type EncuestaResponse = z.infer<typeof surveyResponseSchema>
export const eventSurveySchema = surveyResponseSchema.extend({
  eventoId: z.number().int().positive(),
  estudiante: z
    .object({
      id: z.number().int().positive(),
      nombre: z.string(),
      email: z.string().nullable(),
    })
    .nullable(),
})
export type EncuestaEventoResponse = z.infer<typeof eventSurveySchema>

export function surveyCapabilities(roles: Role[]) {
  return {
    answer: roles.includes('PARTICIPANTE'),
    consult: roles.includes('DOCENTE') || roles.includes('ADMIN'),
  }
}

export function canConsultSurvey(
  event: Evento,
  roles: Role[],
  projects: Proyecto[],
  userId?: number,
) {
  return (
    roles.includes('ADMIN') ||
    projects.some(
      (project) => project.id === event.proyectoId && canManageProject(project, roles, userId),
    )
  )
}
