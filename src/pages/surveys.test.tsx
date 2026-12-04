// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SurveysPage from './SurveysPage'
import QueryProvider from '../providers/QueryProvider'
import { useIdentity } from '../auth/useIdentity'
import type { Role } from '../auth/identity'
import { createHttpClient } from '../clients/http'
import { eventDefaults, eventPayload } from '../types/evento'
import type { Evento } from '../types/evento'
import type { EncuestaResponse } from '../types/encuesta'

vi.mock('../auth/useIdentity', () => ({ useIdentity: vi.fn() }))
vi.mock('../hooks/useHttpClient', () => ({
  useHttpClient: () => createHttpClient('https://api.example/', 'synthetic-test-token'),
}))
const ownProject = {
  id: 1,
  nombre: 'Comunidad',
  descripcion: null,
  areaTematica: null,
  unidadVecinal: null,
  fechaInicio: null,
  fechaFin: null,
  estado: 'PLANIFICADO',
  responsable: { id: 2, nombre: 'Ana', email: null },
}
const activity: Evento = {
  ...eventPayload({
    ...eventDefaults(),
    proyectoId: '1',
    nombre: 'Taller comunitario',
    fecha: '2026-12-04',
    hora: '14:00',
  }),
  id: 7,
  proyectoNombre: 'Comunidad',
  inscritos: 1,
  presentes: 1,
  qrContenido: 'EVENTO_7',
  inscrito: true,
  esPresente: true,
  encuestaRespondida: false,
}
const existing: EncuestaResponse = {
  id: 10,
  satisfaccion: 3,
  utilidad: 4,
  comentarios: 'Respuesta anterior',
  enviadoEn: '2026-12-01T18:30:00Z',
}
let present: boolean
let answer: EncuestaResponse | null
let personalStatus: number
let listStatus: number
let saveStatus: number
let releaseSave: (() => void) | undefined
let delaySave: boolean
let events: Evento[]
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status })
const role = (...roles: Role[]) =>
  vi
    .mocked(useIdentity)
    .mockReturnValue({ name: 'Ana', roles, role: roles[0]!, roleLabel: 'Prueba' })
beforeEach(() => {
  present = true
  answer = null
  personalStatus = 200
  listStatus = 200
  saveStatus = 200
  releaseSave = undefined
  delaySave = false
  events = [
    { ...activity },
    {
      ...activity,
      id: 8,
      nombre: 'Taller ajeno',
      proyectoId: 2,
      inscrito: false,
      esPresente: false,
    },
  ]
  role('PARTICIPANTE')
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: URL, options: RequestInit) => {
      expect((options.headers as Record<string, string>).Authorization).toBe(
        'Bearer synthetic-test-token',
      )
      if (url.pathname === '/api/eventos')
        return json(events.map((event) => ({ ...event, encuestaRespondida: Boolean(answer) })))
      if (url.pathname === '/api/proyectos')
        return json([
          ownProject,
          { ...ownProject, id: 2, responsable: { ...ownProject.responsable, id: 9 } },
        ])
      if (url.pathname === '/api/usuarios/me') return json({ id: 2, nombre: 'Ana' })
      const eventId = Number(url.pathname.split('/')[3])
      if (url.pathname.endsWith('/asistencias/me'))
        return personalStatus === 200
          ? json({
              id: 30,
              eventoId: eventId,
              estudiante: { id: 2, nombre: 'Ana', email: null },
              esPresente: present,
              marcadoEn: '2026-12-01T18:00:00Z',
              encuesta: answer,
            })
          : json({ mensaje: 'No se pudo comprobar la presencia' }, personalStatus)
      if (options.method === 'PUT') {
        if (delaySave)
          await new Promise<void>((resolve) => {
            releaseSave = resolve
          })
        if (saveStatus !== 200)
          return json(
            { mensaje: 'Solo puedes responder si estás marcado como presente' },
            saveStatus,
          )
        answer = { ...JSON.parse(String(options.body)), id: 10, enviadoEn: existing.enviadoEn }
        return json(answer)
      }
      if (url.pathname.endsWith('/encuestas'))
        return listStatus === 200
          ? json(
              answer
                ? [
                    {
                      ...answer,
                      eventoId: eventId,
                      estudiante: { id: 2, nombre: 'Ana', email: null },
                    },
                  ]
                : [],
            )
          : json(
              { mensaje: 'Solo el responsable del proyecto puede realizar esta acción' },
              listStatus,
            )
      throw new Error(`Solicitud inesperada: ${url.pathname}`)
    }),
  )
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
const mount = () =>
  render(
    <QueryProvider>
      <SurveysPage />
    </QueryProvider>,
  )
const select = async () => {
  const user = userEvent.setup()
  await user.selectOptions(await screen.findByLabelText('Actividad'), '7')
  return user
}
const writes = () => vi.mocked(fetch).mock.calls.filter(([, options]) => options?.method === 'PUT')

describe('encuestas de participantes', () => {
  it('no confunde inscripción con presencia confirmada y permite comprobarla de nuevo', async () => {
    present = false
    mount()
    const user = await select()
    await screen.findByText(/Tu presencia aún no está confirmada/)
    expect(screen.queryByRole('form')).toBeNull()
    present = true
    await user.click(screen.getByRole('button', { name: 'Comprobar presencia' }))
    await screen.findByRole('form', { name: 'Encuesta de la actividad' })
    expect(writes()).toHaveLength(0)
  })

  it('recupera la respuesta existente, evita doble envío y confirma la actualización del servidor', async () => {
    answer = { ...existing }
    delaySave = true
    mount()
    const user = await select()
    const comment = await screen.findByLabelText('Comentario (opcional)')
    expect((comment as HTMLTextAreaElement).value).toBe('Respuesta anterior')
    expect((screen.getByLabelText('Satisfacción') as HTMLSelectElement).value).toBe('3')
    await user.selectOptions(screen.getByLabelText('Satisfacción'), '5')
    await user.clear(comment)
    await user.type(comment, 'Actualizada')
    await user.dblClick(screen.getByRole('button', { name: 'Actualizar respuesta' }))
    expect(writes()).toHaveLength(1)
    expect((screen.getByLabelText('Actividad') as HTMLSelectElement).disabled).toBe(true)
    expect(JSON.parse(String(writes()[0]![1]?.body))).toEqual({
      satisfaccion: 5,
      utilidad: 4,
      comentarios: 'Actualizada',
    })
    releaseSave!()
    await screen.findByText('Respuesta guardada y confirmada por el servidor.')
    expect(answer?.satisfaccion).toBe(5)
  })

  it('conserva borrador ante rechazo y al cambiar de actividad, y permite reintentar', async () => {
    saveStatus = 422
    events = [{ ...activity }, { ...activity, id: 8, nombre: 'Otro taller' }]
    mount()
    const user = await select()
    await user.selectOptions(await screen.findByLabelText('Satisfacción'), '4')
    await user.selectOptions(screen.getByLabelText('Utilidad'), '5')
    await user.type(screen.getByLabelText('Comentario (opcional)'), 'No perder este texto')
    await user.click(screen.getByRole('button', { name: 'Enviar respuesta' }))
    await screen.findByRole('alert')
    expect(screen.queryByText(/Respuesta guardada/)).toBeNull()
    await user.selectOptions(screen.getByLabelText('Actividad'), '8')
    await user.selectOptions(screen.getByLabelText('Actividad'), '7')
    expect(
      ((await screen.findByLabelText('Comentario (opcional)')) as HTMLTextAreaElement).value,
    ).toBe('No perder este texto')
    saveStatus = 200
    await user.click(screen.getByRole('button', { name: 'Enviar respuesta' }))
    await screen.findByText(/Respuesta guardada y confirmada/)
    expect(writes()).toHaveLength(2)
  })

  it('trata la asistencia inexistente como pendiente y no habilita respuestas', async () => {
    personalStatus = 404
    mount()
    await select()
    await screen.findByText(/Todavía no tienes asistencia registrada/)
    expect(screen.queryByRole('form')).toBeNull()
    expect(writes()).toHaveLength(0)
  })
})

describe('consulta autorizada y cuentas multirrol', () => {
  it('filtra eventos ajenos del docente y muestra vacío o rechazo del servidor sin inventar respuestas', async () => {
    role('DOCENTE')
    mount()
    await waitFor(() =>
      expect(screen.getByRole('option', { name: /Taller comunitario/ })).toBeTruthy(),
    )
    expect(screen.queryByRole('option', { name: /Taller ajeno/ })).toBeNull()
    const user = await select()
    await screen.findByText('Aún no hay respuestas para este evento.')
    expect(
      vi.mocked(fetch).mock.calls.some(([url]) => String(url).endsWith('/asistencias/me')),
    ).toBe(false)
    listStatus = 403
    await user.click(screen.getByRole('button', { name: 'Actualizar respuestas' }))
    expect((await screen.findByRole('alert')).textContent).toContain('Solo el responsable')
    expect(screen.queryByText('Aún no hay respuestas para este evento.')).toBeNull()
  })

  it('permite a ADMIN consultar eventos de otros responsables', async () => {
    role('ADMIN')
    answer = { ...existing }
    mount()
    const user = await select()
    await user.selectOptions(screen.getByLabelText('Actividad'), '8')
    const section = await screen.findByRole('region', { name: 'Respuestas del evento' })
    await within(section).findByText('Respuesta anterior')
    expect(screen.queryByRole('region', { name: 'Mi respuesta' })).toBeNull()
  })

  it('conserva respuesta personal y consulta del docente a la vez, e invalida la lista tras guardar', async () => {
    role('DOCENTE', 'PARTICIPANTE')
    mount()
    const user = await select()
    const responses = await screen.findByRole('region', { name: 'Respuestas del evento' })
    await within(responses).findByText('Aún no hay respuestas para este evento.')
    await user.selectOptions(await screen.findByLabelText('Satisfacción'), '4')
    await user.selectOptions(screen.getByLabelText('Utilidad'), '5')
    await user.type(screen.getByLabelText('Comentario (opcional)'), 'Buena actividad')
    await user.click(screen.getByRole('button', { name: 'Enviar respuesta' }))
    await within(responses).findByText('Buena actividad')
    await screen.findByText(/Respuesta guardada y confirmada/)
    expect(within(responses).getByText('4 / 5')).toBeTruthy()
    expect(within(responses).getByText('5 / 5')).toBeTruthy()
  })

  it('no consulta datos para una cuenta de recepción sin otra capacidad', () => {
    role('VOLUNTARIO')
    mount()
    expect(screen.getByRole('heading', { name: 'Sección no disponible' })).toBeTruthy()
    expect(fetch).not.toHaveBeenCalled()
  })
})
