import { vi } from 'vitest'
import { User } from 'oidc-client-ts'
import { useAuth } from 'react-oidc-context'
import type { Role } from '../auth/identity'
import type { EncuestaResponse } from '../types/encuesta'

export const project = {
  id: 4,
  nombre: 'Huerto de prueba',
  descripcion: 'Datos ficticios para pruebas de navegador.',
  areaTematica: null,
  unidadVecinal: null,
  fechaInicio: null,
  fechaFin: null,
  estado: 'PLANIFICADO',
  responsable: { id: 2, nombre: 'Docente de prueba', email: null },
}
export function createScenario() {
  return {
    registered: false,
    present: false,
    survey: null as EncuestaResponse | null,
    surveyStatus: 200,
    catalogStatus: 200,
    delaySurvey: false,
    releaseSurvey: undefined as (() => void) | undefined,
    calls: [] as { path: string; method: string; body: Record<string, unknown> }[],
  }
}
export type Scenario = ReturnType<typeof createScenario>

export function session(
  roles: Role[],
  options: { expired?: boolean; authenticated?: boolean; subject?: string } = {},
) {
  const user = new User({
    access_token: 'synthetic-browser-token',
    token_type: 'Bearer',
    expires_at: Math.floor(Date.now() / 1000) + (options.expired ? -60 : 3600),
    profile: {
      sub: options.subject ?? roles.join('-'),
      iss: 'https://identity.example',
      aud: 'test-web',
      exp: 9999999999,
      iat: 1,
      name: 'Cuenta de prueba',
      'cognito:groups': roles,
    },
  })
  vi.mocked(useAuth).mockReturnValue({
    user,
    isAuthenticated: options.authenticated ?? true,
    isLoading: false,
    activeNavigator: undefined,
    error: undefined,
    signinRedirect: vi.fn().mockResolvedValue(undefined),
    removeUser: vi.fn().mockResolvedValue(undefined),
  } as unknown as ReturnType<typeof useAuth>)
}

export function installApi(scenario: Scenario) {
  const original = globalThis.fetch
  const event = (id = 7) => ({
    id,
    proyectoId: id === 7 ? 4 : 5,
    proyectoNombre: id === 7 ? project.nombre : 'Proyecto ajeno',
    nombre: id === 7 ? 'Taller de prueba' : 'Actividad ajena',
    descripcion: null,
    fechaHora: '2026-12-03T10:30:00',
    cupos: 20,
    inscritos: scenario.registered ? 1 : 0,
    presentes: scenario.present ? 1 : 0,
    recinto: 'Sede comunitaria',
    direccion: null,
    latitud: null,
    longitud: null,
    radioMetros: 200,
    estado: 'PROGRAMADO',
    qrContenido: `EVENTO_${id}`,
    inscrito: id === 7 && scenario.registered,
    esPresente: id === 7 && scenario.present,
    encuestaRespondida: id === 7 && Boolean(scenario.survey),
  })
  const person = { id: 31, nombre: 'Participante de prueba', email: null }
  const attendance = () => ({
    id: 12,
    eventoId: 7,
    estudiante: person,
    esPresente: scenario.present,
    marcadoEn: '2026-12-02T12:00:00Z',
    encuesta: scenario.survey,
  })
  const json = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, options?: RequestInit) => {
      const url = new URL(input instanceof Request ? input.url : String(input), location.origin)
      if (!url.pathname.startsWith('/api/')) return original(input, options)
      const method = options?.method ?? 'GET'
      const body = options?.body
        ? (JSON.parse(String(options.body)) as Record<string, unknown>)
        : {}
      scenario.calls.push({ path: url.pathname, method, body })
      if (new Headers(options?.headers).get('Authorization') !== 'Bearer synthetic-browser-token')
        throw new Error('Token de prueba ausente')
      if (url.pathname === '/api/eventos') return json([event(), event(8)], scenario.catalogStatus)
      if (url.pathname === '/api/proyectos')
        return json([
          project,
          { ...project, id: 5, responsable: { ...project.responsable, id: 9 } },
        ])
      if (url.pathname === '/api/usuarios/me') return json({ id: 2, nombre: 'Docente de prueba' })
      if (url.pathname === '/api/usuarios/me/qr') return json({ contenido: 'ESTUDIANTE_31' })
      if (url.pathname === '/api/eventos/inscribirse') {
        scenario.registered = true
        return json(event())
      }
      if (url.pathname === '/api/eventos/7/asistentes')
        return json(
          scenario.registered
            ? [
                {
                  usuarioId: 31,
                  nombre: person.nombre,
                  email: null,
                  inscrito: true,
                  presente: scenario.present,
                  marcadoEn: scenario.present ? attendance().marcadoEn : null,
                },
              ]
            : [],
        )
      if (url.pathname === '/api/eventos/7/asistencias/escanear') {
        scenario.registered = true
        scenario.present = true
        return json(attendance())
      }
      if (url.pathname === '/api/eventos/7/asistencias/me')
        return scenario.registered ? json(attendance()) : json({ mensaje: 'Sin asistencia' }, 404)
      if (url.pathname === '/api/eventos/7/encuestas/me' && method === 'PUT') {
        if (scenario.delaySurvey)
          await new Promise<void>((resolve) => {
            scenario.releaseSurvey = resolve
          })
        if (!scenario.present || scenario.surveyStatus !== 200)
          return json({ mensaje: 'Presencia no confirmada por el servidor' }, 422)
        scenario.survey = {
          id: 10,
          satisfaccion: Number(body.satisfaccion),
          utilidad: Number(body.utilidad),
          comentarios: body.comentarios as string | null,
          enviadoEn: '2026-12-02T12:30:00Z',
        }
        return json(scenario.survey)
      }
      if (url.pathname === '/api/eventos/7/encuestas')
        return json(
          scenario.survey ? [{ ...scenario.survey, eventoId: 7, estudiante: person }] : [],
        )
      throw new Error(`Solicitud no prevista en la prueba: ${method} ${url.pathname}`)
    }),
  )
}
