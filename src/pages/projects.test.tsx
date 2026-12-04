// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProjectsPage from './ProjectsPage'
import QueryProvider from '../providers/QueryProvider'
import { useIdentity } from '../auth/useIdentity'
import { createHttpClient } from '../clients/http'
import type { Proyecto } from '../types/proyecto'

vi.mock('../auth/useIdentity', () => ({ useIdentity: vi.fn() }))
vi.mock('../hooks/useHttpClient', () => ({
  useHttpClient: () => createHttpClient('https://api.example/', 'synthetic-test-token'),
}))
const initial: Proyecto = {
  id: 4,
  nombre: 'Huerto comunitario',
  descripcion: null,
  areaTematica: null,
  unidadVecinal: null,
  fechaInicio: null,
  fechaFin: null,
  estado: 'PLANIFICADO',
  responsable: { id: 2, nombre: 'Ana', email: null },
}
let projects: Proyecto[]
let writeStatus: number
let profileError: boolean
let readError: boolean
let release: (() => void) | undefined
let blockWrite: boolean
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const identity = (roles: ('DOCENTE' | 'ADMIN' | 'PARTICIPANTE')[]) =>
  vi.mocked(useIdentity).mockReturnValue({
    roles,
    name: 'Ana',
    role: roles.includes('DOCENTE') ? 'DOCENTE' : 'PARTICIPANTE',
    roleLabel: 'Prueba',
  })
beforeEach(() => {
  projects = [{ ...initial }]
  writeStatus = 200
  profileError = false
  readError = false
  blockWrite = false
  release = undefined
  identity(['DOCENTE'])
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value() {
      this.setAttribute('open', '')
    },
  })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value() {
      this.removeAttribute('open')
    },
  })
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: URL, options: RequestInit) => {
      if (url.pathname === '/api/usuarios/me')
        return profileError ? json({}, 503) : json({ id: 2, nombre: 'Ana' })
      if (options.method === 'GET') return readError ? json({}, 503) : json(projects)
      if (blockWrite)
        await new Promise<void>((resolve) => {
          release = resolve
        })
      if (writeStatus !== 200)
        return json(
          {
            mensaje: 'El proyecto conserva eventos asociados.',
            detalles: { nombre: 'Revisa el nombre' },
          },
          writeStatus,
        )
      const id = Number(url.pathname.split('/').pop())
      if (options.method === 'DELETE') {
        projects = projects.filter((item) => item.id !== id)
        return new Response(null, { status: 204 })
      }
      const project = {
        ...initial,
        ...JSON.parse(String(options.body)),
        id: options.method === 'POST' ? 8 : id,
      }
      projects = [...projects.filter((item) => item.id !== project.id), project]
      return json(project)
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
      <ProjectsPage />
    </QueryProvider>,
  )

it('crea, edita, busca y elimina un proyecto después de confirmarlo', async () => {
  const user = userEvent.setup()
  mount()
  await screen.findByRole('button', { name: 'Editar Huerto comunitario' })
  await user.click(screen.getByRole('button', { name: 'Nuevo proyecto' }))
  await user.type(screen.getByLabelText('Nombre del proyecto *'), 'Biblioteca vecinal')
  await user.click(screen.getByRole('button', { name: 'Crear proyecto' }))
  await screen.findByText('Proyecto creado correctamente.')
  await user.click(screen.getByRole('button', { name: 'Editar Biblioteca vecinal' }))
  await user.selectOptions(screen.getByLabelText('Estado'), 'EN_CURSO')
  await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))
  await screen.findByText('Proyecto actualizado correctamente.')
  expect(projects.find((p) => p.id === 8)?.estado).toBe('EN_CURSO')
  await user.type(screen.getByLabelText('Buscar proyectos'), 'biblioteca')
  expect(screen.queryByRole('heading', { name: initial.nombre })).toBeNull()
  await user.click(screen.getByRole('button', { name: 'Eliminar Biblioteca vecinal' }))
  expect(projects).toHaveLength(2)
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Eliminar proyecto' }),
  )
  await screen.findByText('Proyecto eliminado correctamente.')
  expect(projects).toHaveLength(1)
})

it('valida fechas y conserva el borrador tras un rechazo del servidor para reintentar', async () => {
  const user = userEvent.setup()
  mount()
  await user.click(screen.getByRole('button', { name: 'Nuevo proyecto' }))
  await user.type(screen.getByLabelText('Nombre del proyecto *'), 'Borrador')
  await user.type(screen.getByLabelText('Fecha de inicio'), '2026-12-10')
  await user.type(screen.getByLabelText('Fecha de fin'), '2026-12-01')
  await user.click(screen.getByRole('button', { name: 'Crear proyecto' }))
  await screen.findByText('La fecha de fin no puede ser anterior a la fecha de inicio.')
  expect(projects).toHaveLength(1)
  await user.clear(screen.getByLabelText('Fecha de fin'))
  writeStatus = 400
  await user.click(screen.getByRole('button', { name: 'Crear proyecto' }))
  await screen.findByText('Revisa el nombre')
  expect((screen.getByLabelText('Nombre del proyecto *') as HTMLInputElement).value).toBe(
    'Borrador',
  )
  writeStatus = 200
  await user.click(screen.getByRole('button', { name: 'Crear proyecto' }))
  await screen.findByText('Proyecto creado correctamente.')
})

it('conserva el proyecto y el diálogo cuando el servidor impide eliminarlo por historial', async () => {
  const user = userEvent.setup()
  mount()
  await user.click(await screen.findByRole('button', { name: 'Eliminar Huerto comunitario' }))
  writeStatus = 409
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Eliminar proyecto' }),
  )
  await screen.findByText('El proyecto conserva eventos asociados.')
  expect(projects).toHaveLength(1)
  expect(screen.getByRole('dialog')).toBeTruthy()
})

it('impide doble envío mientras la creación espera respuesta', async () => {
  const user = userEvent.setup()
  mount()
  await user.click(screen.getByRole('button', { name: 'Nuevo proyecto' }))
  await user.type(screen.getByLabelText('Nombre del proyecto *'), 'Una sola creación')
  blockWrite = true
  await user.dblClick(screen.getByRole('button', { name: 'Crear proyecto' }))
  expect((screen.getByRole('button', { name: 'Guardando…' }) as HTMLButtonElement).disabled).toBe(
    true,
  )
  expect(
    vi.mocked(fetch).mock.calls.filter(([, options]) => options?.method === 'POST'),
  ).toHaveLength(1)
  release?.()
  await screen.findByText('Proyecto creado correctamente.')
})

it('niega gestión a participantes sin consultar HTTP', () => {
  identity(['PARTICIPANTE'])
  mount()
  expect(screen.getByText('No tienes acceso a la gestión de proyectos.')).toBeTruthy()
  expect(fetch).not.toHaveBeenCalled()
})

it('limita edición al responsable y permite al administrador gestionar proyectos ajenos', async () => {
  projects[0] = { ...initial, responsable: { id: 9, nombre: 'Otro docente', email: null } }
  const first = mount()
  await screen.findByRole('heading', { name: initial.nombre })
  expect(screen.queryByRole('button', { name: `Editar ${initial.nombre}` })).toBeNull()
  first.unmount()
  identity(['ADMIN', 'DOCENTE'])
  mount()
  await screen.findByRole('button', { name: `Editar ${initial.nombre}` })
})

it('recupera una lectura fallida al actualizar y bloquea edición sin comprobar el perfil', async () => {
  const user = userEvent.setup()
  readError = true
  profileError = true
  mount()
  await screen.findByText(
    'No se pudo comprobar tu perfil. Actualiza para habilitar la edición de tus proyectos.',
  )
  expect(screen.getAllByRole('alert').length).toBeGreaterThan(0)
  readError = false
  await user.click(screen.getByRole('button', { name: 'Actualizar' }))
  await screen.findByRole('heading', { name: initial.nombre })
  expect(screen.queryByRole('button', { name: `Editar ${initial.nombre}` })).toBeNull()
})
