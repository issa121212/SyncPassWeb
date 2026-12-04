import { useState } from 'react'
import { Link } from 'wouter'
import { useIdentity } from '../auth/useIdentity'
import { useEvents } from '../hooks/useEvents'
import { canConsultSurvey, surveyCapabilities } from '../types/encuesta'
import { errorMessage } from '../clients/http'
import PageLoading from '../components/atoms/PageLoading'
import Button from '../components/atoms/Button'
import PersonalSurvey from '../components/organisms/surveys/PersonalSurvey'
import SurveyResponses from '../components/organisms/surveys/SurveyResponses'
import type { SurveyDraft } from '../components/organisms/surveys/SurveyForm'

export default function SurveysPage() {
  const { roles } = useIdentity()
  const capabilities = surveyCapabilities(roles)
  if (!capabilities.answer && !capabilities.consult)
    return (
      <section>
        <h1 className="mb-3 text-3xl font-bold">Sección no disponible</h1>
        <p>
          Las encuestas están disponibles para participantes, docentes responsables y
          administración.
        </p>
        <Link href="/app" className="mt-4 inline-block text-primary underline">
          Volver al inicio
        </Link>
      </section>
    )
  return <SurveyWorkspace />
}

function SurveyWorkspace() {
  const { roles } = useIdentity()
  const capabilities = surveyCapabilities(roles)
  const ownership = capabilities.consult && !roles.includes('ADMIN')
  const { events, projects, me } = useEvents(ownership)
  const [selected, setSelected] = useState('')
  const [busy, setBusy] = useState(false)
  const [drafts, setDrafts] = useState<Record<number, SurveyDraft>>({})
  const ready = !ownership || (projects.isSuccess && me.isSuccess)
  const permissionError = ownership && (projects.isError || me.isError)
  const personal = (event: NonNullable<typeof events.data>[number]) =>
    capabilities.answer && (event.inscrito || event.esPresente)
  const consult = (event: NonNullable<typeof events.data>[number]) =>
    capabilities.consult &&
    ready &&
    canConsultSurvey(event, roles, projects.data ?? [], me.data?.id)
  const eligible = events.data?.filter((event) => personal(event) || consult(event)) ?? []
  const current = eligible.find((event) => String(event.id) === selected)
  return (
    <>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="mb-2 text-3xl font-bold sm:text-4xl">Encuestas</h1>
          <p className="max-w-2xl text-sm leading-7 text-muted">
            Comparte tu experiencia después de registrar tu asistencia o consulta las respuestas de
            los eventos que coordinas.
          </p>
        </div>
        <Button
          variant="secondary"
          disabled={
            busy || events.isFetching || (ownership && (projects.isFetching || me.isFetching))
          }
          onClick={() => {
            void events.refetch()
            if (ownership) {
              void projects.refetch()
              void me.refetch()
            }
          }}
        >
          Actualizar actividades
        </Button>
      </header>
      {(events.isPending || (ownership && !ready && !permissionError)) && <PageLoading />}
      {events.isError && (
        <p role="alert" className="mb-4 text-sm text-red-800">
          {errorMessage(events.error)}
        </p>
      )}
      {permissionError && (
        <p role="alert" className="mb-4 text-sm text-red-800">
          No se pudieron comprobar tus proyectos y permisos. Actualiza para volver a intentar.
        </p>
      )}
      {events.isSuccess && (
        <div className="mb-5 max-w-2xl">
          <label htmlFor="survey-event" className="mb-2 block text-sm font-medium">
            Actividad
          </label>
          <select
            id="survey-event"
            value={current ? selected : ''}
            onChange={(event) => setSelected(event.target.value)}
            disabled={busy}
            className="min-h-11 w-full rounded-xl border border-outline bg-white px-3 py-2 text-base"
          >
            <option value="">Selecciona una actividad</option>
            {eligible.map((event) => (
              <option key={event.id} value={event.id}>
                {event.nombre} — {event.proyectoNombre}
              </option>
            ))}
          </select>
          {!eligible.length && ready && (
            <output className="mt-3 block text-sm text-muted">
              No hay actividades disponibles: debes estar inscrito o coordinar un evento autorizado.
            </output>
          )}
        </div>
      )}
      {current && events.isSuccess && (
        <div
          className={`grid items-start gap-5 ${personal(current) && consult(current) ? 'xl:grid-cols-2' : 'max-w-3xl'}`}
        >
          {personal(current) && (
            <PersonalSurvey
              key={`personal-${current.id}`}
              eventId={current.id}
              draft={drafts[current.id]}
              onBusy={setBusy}
              onDraft={(draft) => setDrafts((previous) => ({ ...previous, [current.id]: draft }))}
            />
          )}
          {consult(current) && (
            <SurveyResponses key={`responses-${current.id}`} eventId={current.id} />
          )}
        </div>
      )}
    </>
  )
}
