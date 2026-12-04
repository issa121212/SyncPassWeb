import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { cleanup, render } from 'vitest-browser-react'
import { useAuth } from 'react-oidc-context'
import App from '../App'
import { createScenario, installApi, session } from './fixtures'
import type { Scenario } from './fixtures'
import '../index.css'

vi.mock('react-oidc-context', () => ({ useAuth: vi.fn() }))
let scenario: Scenario
const originalUrl = location.href
const navigate = (path: string) => {
  history.replaceState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
const nav = () => page.getByRole('navigation', { name: 'Navegación principal' })
const capture = async (name: string) => {
  const { innerWidth: width, innerHeight: height } = window
  window.scrollTo({ top: 0, behavior: 'instant' })
  // Expand the test iframe for the capture so content below its viewport is not
  // replaced by the white background of the test runner. Restore the tested size.
  await page.viewport(
    width,
    Math.min(3000, Math.max(height, document.documentElement.scrollHeight)),
  )
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  await page.screenshot({ path: `../../docs_2/evidence/views/${name}.png` })
  await page.viewport(width, height)
}
beforeEach(async () => {
  scenario = createScenario()
  installApi(scenario)
  session(['DOCENTE'])
  navigate('/app')
  await page.viewport(1366, 900)
})
afterEach(async () => {
  await cleanup()
  vi.unstubAllGlobals()
  history.replaceState({}, '', originalUrl)
})

test('una ruta privada exige sesión vigente y conserva el destino del acceso', async () => {
  session(['PARTICIPANTE'], { authenticated: false })
  navigate('/app/encuestas')
  const view = await render(<App />)
  await expect.element(page.getByRole('button', { name: 'Continuar con Cognito' })).toBeVisible()
  expect(location.pathname).toBe('/')
  expect(history.state.returnTo).toBe('/app/encuestas')
  expect(scenario.calls).toHaveLength(0)
  await capture('01-login')
  await view.unmount()
  session(['PARTICIPANTE'], { expired: true })
  navigate('/app/eventos')
  await render(<App />)
  await expect.element(page.getByRole('button', { name: 'Continuar con Cognito' })).toBeVisible()
  expect(scenario.calls).toHaveLength(0)
})

test('Wouter navega con historial real, recupera foco y abre una ruta directa', async () => {
  await render(<App />)
  await expect
    .element(page.getByRole('heading', { name: 'Herramientas de coordinación' }))
    .toBeVisible()
  await capture('02-dashboard-docente')
  await nav()
    .getByRole('link', { name: /Proyectos/ })
    .click()
  await expect
    .element(page.getByRole('heading', { name: 'Proyectos comunitarios', exact: true }))
    .toBeVisible()
  await expect.element(page.getByRole('main')).toHaveFocus()
  await capture('03-proyectos')
  await nav()
    .getByRole('link', { name: /Eventos/ })
    .click()
  await expect
    .element(page.getByRole('heading', { name: 'Eventos y talleres', exact: true }))
    .toBeVisible()
  await capture('04-eventos')
  history.back()
  await expect
    .element(page.getByRole('heading', { name: 'Proyectos comunitarios', exact: true }))
    .toBeVisible()
  history.forward()
  await expect
    .element(page.getByRole('heading', { name: 'Eventos y talleres', exact: true }))
    .toBeVisible()
  await cleanup()
  navigate('/app/encuestas')
  await render(<App />)
  await expect.element(page.getByRole('heading', { name: 'Encuestas', exact: true })).toBeVisible()
  navigate('/ruta-inexistente')
  await expect
    .element(page.getByRole('heading', { name: 'Herramientas de coordinación' }))
    .toBeVisible()
})

test('el diálogo nativo permite teclado, mantiene el foco y devuelve el foco al cerrar', async () => {
  navigate('/app/proyectos')
  await render(<App />)
  const opener = page.getByRole('button', { name: 'Nuevo proyecto' })
  await opener.click()
  await expect.element(page.getByRole('dialog', { name: 'Nuevo proyecto' })).toBeVisible()
  await expect.element(page.getByRole('button', { name: 'Cerrar ventana' })).toHaveFocus()
  await userEvent.keyboard('{Tab}')
  await expect.element(page.getByLabelText('Nombre del proyecto *')).toHaveFocus()
  await page.getByLabelText('Nombre del proyecto *').fill('Borrador de prueba')
  await capture('05-formulario-proyecto')
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  await expect.element(opener).toHaveFocus()
})

async function personalQrFile() {
  const svg = document.querySelector('svg')
  if (!svg) throw new Error('No se renderizó el QR personal')
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }),
  )
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 448
    canvas.height = 448
    canvas.getContext('2d')!.drawImage(image, 0, 0, 448, 448)
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((result) => {
        if (result) resolve(result)
      }, 'image/png'),
    )
    return new File([blob], 'qr-participante.png', { type: 'image/png' })
  } finally {
    URL.revokeObjectURL(url)
  }
}

test('inscripción, QR real por imagen, recepción, encuesta y consulta colaboran en Chromium', async () => {
  session(['PARTICIPANTE'])
  navigate('/app')
  await render(<App />)
  await expect.element(page.getByRole('heading', { name: 'Tu participación' })).toBeVisible()
  await capture('06-dashboard-participante')
  await nav()
    .getByRole('link', { name: /Eventos/ })
    .click()
  await page.getByRole('button', { name: 'Inscribirme en Taller de prueba', exact: true }).click()
  await expect.element(page.getByText('Inscripción confirmada.')).toBeVisible()
  expect(scenario.present).toBe(false)
  await nav()
    .getByRole('link', { name: /Inscripciones/ })
    .click()
  await expect
    .element(page.getByRole('img', { name: 'QR personal para registrar tu asistencia' }))
    .toBeVisible()
  await capture('07-inscripciones-qr')
  const image = await personalQrFile()
  await cleanup()
  session(['VOLUNTARIO'])
  navigate('/app')
  await render(<App />)
  await expect.element(page.getByRole('heading', { name: 'Recepción y actividades' })).toBeVisible()
  await capture('08-dashboard-recepcion')
  await nav()
    .getByRole('link', { name: /Asistencias/ })
    .click()
  await page.getByLabelText('Evento', { exact: true }).selectOptions('7')
  await page.getByLabelText('Leer una imagen del QR').upload(image)
  await expect.element(page.getByRole('button', { name: 'Confirmar asistencia' })).toBeVisible()
  expect(
    scenario.calls.filter((call) => call.method === 'POST' && call.path.includes('/escanear')),
  ).toHaveLength(0)
  await page.getByRole('button', { name: 'Confirmar asistencia' }).click()
  await expect
    .element(page.getByText('Asistencia confirmada: Participante de prueba.'))
    .toBeVisible()
  const scan = scenario.calls.find((call) => call.path.endsWith('/escanear'))!
  expect(Object.keys(scan.body).sort()).toEqual([
    'clientUuid',
    'codigoQr',
    'esPresente',
    'marcadoEn',
  ])
  expect(scan.body.codigoQr).toBe('ESTUDIANTE_31')
  await capture('09-recepcion-confirmada')
  await cleanup()
  session(['PARTICIPANTE'])
  navigate('/app/encuestas')
  await render(<App />)
  await page.getByLabelText('Actividad').selectOptions('7')
  await page.getByLabelText('Satisfacción').selectOptions('5')
  await page.getByLabelText('Utilidad').selectOptions('4')
  await page.getByLabelText('Comentario (opcional)').fill('Comentario de prueba del flujo completo')
  await page.getByRole('button', { name: 'Enviar respuesta' }).click()
  await expect
    .element(page.getByText('Respuesta guardada y confirmada por el servidor.'))
    .toBeVisible()
  await capture('10-encuesta-participante')
  await cleanup()
  session(['DOCENTE'])
  navigate('/app/encuestas')
  await render(<App />)
  await page.getByLabelText('Actividad').selectOptions('7')
  await expect.element(page.getByText('Comentario de prueba del flujo completo')).toBeVisible()
  await expect
    .element(page.getByRole('option', { name: /Actividad ajena/ }))
    .not.toBeInTheDocument()
  await capture('11-encuestas-docente')
})

test('formulario móvil conserva borrador ante rechazo y bloquea envío simultáneo sin overflow horizontal', async () => {
  scenario.registered = true
  scenario.present = true
  scenario.surveyStatus = 422
  session(['PARTICIPANTE'])
  navigate('/app/encuestas')
  await page.viewport(390, 844)
  await render(<App />)
  await page.getByLabelText('Actividad').selectOptions('7')
  await page.getByLabelText('Satisfacción').selectOptions('4')
  await page.getByLabelText('Utilidad').selectOptions('5')
  const comment = page.getByLabelText('Comentario (opcional)')
  await comment.fill('Conservar mi borrador')
  await page.getByRole('button', { name: 'Enviar respuesta' }).click()
  await expect
    .element(page.getByRole('alert'))
    .toHaveTextContent('Presencia no confirmada por el servidor')
  await expect.element(comment).toHaveValue('Conservar mi borrador')
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
  await capture('12-encuesta-movil-error')
  scenario.surveyStatus = 200
  scenario.delaySurvey = true
  await page.getByRole('button', { name: 'Enviar respuesta' }).dblClick()
  await expect.element(page.getByRole('button', { name: 'Guardando…' })).toBeDisabled()
  await expect.element(page.getByLabelText('Actividad')).toBeDisabled()
  expect(scenario.calls.filter((call) => call.method === 'PUT')).toHaveLength(2)
  scenario.releaseSurvey!()
  await expect
    .element(page.getByText('Respuesta guardada y confirmada por el servidor.'))
    .toBeVisible()
})

test('la cuenta multirrol consulta y responde; cambiar de cuenta vacía su caché', async () => {
  scenario.registered = true
  scenario.present = true
  session(['DOCENTE', 'PARTICIPANTE'], { subject: 'cuenta-a' })
  navigate('/app/encuestas')
  const view = await render(<App />)
  await page.getByLabelText('Actividad').selectOptions('7')
  await expect.element(page.getByRole('region', { name: 'Mi respuesta' })).toBeVisible()
  await expect.element(page.getByRole('region', { name: 'Respuestas del evento' })).toBeVisible()
  await capture('13-encuestas-multirrol')
  scenario.registered = false
  scenario.present = false
  session(['PARTICIPANTE'], { subject: 'cuenta-b' })
  await view.rerender(<App />)
  await expect
    .element(
      page.getByText(
        'No hay actividades disponibles: debes estar inscrito o coordinar un evento autorizado.',
      ),
    )
    .toBeVisible()
  await expect.element(page.getByRole('region', { name: 'Mi respuesta' })).not.toBeInTheDocument()
})

test('la ruta de encuestas rechaza recepción y un error de logout permite reintentar', async () => {
  session(['VOLUNTARIO'])
  navigate('/app/encuestas')
  await render(<App />)
  await expect.element(page.getByRole('heading', { name: 'Sección no disponible' })).toBeVisible()
  expect(scenario.calls).toHaveLength(0)
  await capture('14-seccion-no-disponible')
  vi.mocked(useAuth().removeUser).mockRejectedValue(new Error('Error controlado'))
  await page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect
    .element(page.getByRole('alert'))
    .toHaveTextContent('No se pudo cerrar la sesión. Inténtalo nuevamente.')
  await expect.element(page.getByRole('button', { name: 'Cerrar sesión' })).toBeEnabled()
})

test('las vistas de cada rol caben a 320 px y mantienen controles utilizables al rotar', async () => {
  const routes = [
    {
      roles: ['DOCENTE'] as const,
      paths: ['/app', '/app/proyectos', '/app/eventos', '/app/encuestas'],
    },
    {
      roles: ['PARTICIPANTE'] as const,
      paths: ['/app', '/app/eventos', '/app/inscripciones', '/app/encuestas'],
    },
    { roles: ['VOLUNTARIO'] as const, paths: ['/app', '/app/asistencias'] },
  ]
  for (const { roles, paths } of routes) {
    session([...roles])
    for (const path of paths) {
      navigate(path)
      await page.viewport(320, 640)
      await render(<App />)
      await expect.element(page.getByRole('main')).toBeVisible()
      await expect.element(page.getByRole('button', { name: 'Cerrar sesión' })).toBeEnabled()
      // Let the lazy page replace its loading fallback before measuring layout.
      await expect.element(page.getByRole('main').getByRole('heading').first()).toBeVisible()
      expect(document.documentElement.scrollWidth, `${roles}: ${path}`).toBeLessThanOrEqual(320)
      await page.viewport(844, 390)
      await expect.element(page.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible()
      expect(document.documentElement.scrollWidth, `horizontal: ${path}`).toBeLessThanOrEqual(844)
      await cleanup()
    }
  }
})

test('un fallo al abrir Cognito conserva el destino y permite reintentar el acceso', async () => {
  session(['PARTICIPANTE'], { authenticated: false })
  navigate('/app/inscripciones')
  vi.mocked(useAuth().signinRedirect).mockRejectedValueOnce(new Error('Conexión de prueba'))
  await render(<App />)
  await page.getByRole('button', { name: 'Continuar con Cognito' }).click()
  await expect
    .element(page.getByRole('alert'))
    .toHaveTextContent(
      'No se pudo abrir el inicio de sesión. Comprueba tu conexión e inténtalo de nuevo.',
    )
  await expect.element(page.getByRole('button', { name: 'Continuar con Cognito' })).toBeEnabled()
  await page.getByRole('button', { name: 'Continuar con Cognito' }).click()
  expect(useAuth().signinRedirect).toHaveBeenLastCalledWith({
    state: { returnTo: '/app/inscripciones' },
  })
  await expect.element(page.getByRole('button', { name: 'Abriendo Cognito…' })).toBeDisabled()
})
