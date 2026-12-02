import { describe, expect, it, vi } from 'vitest'
import { surveyClient } from './surveys'
import type { HttpClient } from './http'
import { surveyRequestSchema } from '../types/encuesta'

describe('contratos de encuestas', () => {
  it('rechaza puntuaciones fuera de rango, decimales y comentarios excesivos antes de enviar', async () => {
    const http = vi.fn<HttpClient>()
    const client = surveyClient(http)
    const valid = { satisfaccion: 4, utilidad: 5, comentarios: null }
    expect(surveyRequestSchema.safeParse({ ...valid, satisfaccion: 0 }).success).toBe(false)
    expect(surveyRequestSchema.safeParse({ ...valid, utilidad: 6 }).success).toBe(false)
    expect(surveyRequestSchema.safeParse({ ...valid, utilidad: 2.5 }).success).toBe(false)
    await expect(client.save(7, { ...valid, comentarios: 'x'.repeat(2001) })).rejects.toThrow()
    expect(http).not.toHaveBeenCalled()
  })

  it('no presenta como propias respuestas de otro evento', async () => {
    const http = vi.fn<HttpClient>().mockResolvedValue([
      {
        id: 1,
        eventoId: 8,
        estudiante: null,
        satisfaccion: 3,
        utilidad: 4,
        comentarios: null,
        enviadoEn: '2026-12-01T18:30:00Z',
      },
    ])
    await expect(surveyClient(http).list(7)).rejects.toThrow('otro evento')
  })
})
