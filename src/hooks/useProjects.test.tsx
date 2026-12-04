// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useProjects } from './useProjects'
import { createHttpClient } from '../clients/http'
import { projectDefaults } from '../types/proyecto'

vi.mock('./useHttpClient', () => ({
  useHttpClient: () => createHttpClient('https://api.example/', 'synthetic-test-token'),
}))
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('renombrar un proyecto actualiza su lista y deja obsoletos los eventos con su nombre anterior', async () => {
  let name = 'Nombre anterior'
  const project = () => ({
    id: 4,
    nombre: name,
    descripcion: null,
    areaTematica: null,
    unidadVecinal: null,
    fechaInicio: null,
    fechaFin: null,
    estado: 'PLANIFICADO',
    responsable: null,
  })
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: URL, options: RequestInit) => {
      if (options.method === 'PUT') name = 'Nombre corregido'
      return new Response(
        JSON.stringify(
          url.pathname.endsWith('/me')
            ? { id: 2, nombre: 'Docente de prueba' }
            : options.method === 'PUT'
              ? project()
              : [project()],
        ),
      )
    }),
  )
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  client.setQueryData(['events'], [{ id: 7, proyectoNombre: name }])
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  const { result } = renderHook(() => useProjects(), { wrapper })
  await waitFor(() => expect(result.current.projects.isSuccess).toBe(true))
  await act(async () => {
    await result.current.save.mutateAsync({
      id: 4,
      form: { ...projectDefaults(), nombre: 'Nombre corregido' },
    })
  })
  await waitFor(() => expect(result.current.projects.data?.[0]?.nombre).toBe('Nombre corregido'))
  expect(client.getQueryState(['events'])?.isInvalidated).toBe(true)
  client.clear()
})
