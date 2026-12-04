import { useId, useState } from 'react'
import { ApiError, errorMessage } from '../../../clients/http'
import { usePersonalSurvey } from '../../../hooks/useSurveys'
import PageLoading from '../../atoms/PageLoading'
import Button from '../../atoms/Button'
import SurveyForm from './SurveyForm'
import type { SurveyDraft } from './SurveyForm'

export default function PersonalSurvey({
  eventId,
  draft,
  onDraft,
  onBusy,
}: {
  eventId: number
  draft?: SurveyDraft
  onDraft: (draft: SurveyDraft) => void
  onBusy: (busy: boolean) => void
}) {
  const { attendance, save } = usePersonalSurvey(eventId)
  const [started, setStarted] = useState(false)
  const titleId = useId()
  const data = attendance.data
  const present = attendance.isSuccess && data?.esPresente === true
  const noAttendance =
    attendance.isError && attendance.error instanceof ApiError && attendance.error.status === 404
  return (
    <section
      aria-labelledby={titleId}
      className="rounded-2xl border border-outline bg-white p-5 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id={titleId} className="text-xl font-semibold">
          Mi respuesta
        </h2>
        <Button
          variant="secondary"
          disabled={save.isPending || attendance.isFetching}
          onClick={() => void attendance.refetch()}
        >
          Comprobar presencia
        </Button>
      </div>
      {attendance.isPending && <PageLoading />}
      {attendance.isError && (
        <p role={noAttendance ? 'status' : 'alert'} className="mb-4 text-sm text-red-800">
          {noAttendance
            ? 'Todavía no tienes asistencia registrada para esta actividad. Consulta con recepción.'
            : errorMessage(attendance.error)}
        </p>
      )}
      {attendance.isSuccess && (
        <p className="mb-4 text-sm text-muted">
          {present
            ? 'Presencia confirmada. Puedes responder la encuesta.'
            : 'Tu presencia aún no está confirmada. Recepción debe registrarla antes de responder.'}
        </p>
      )}
      {(started || present) && (
        <SurveyForm
          existing={data?.encuesta ?? null}
          draft={draft}
          onDraft={onDraft}
          busy={save.isPending}
          blocked={!present || attendance.isFetching}
          onSave={async (request) => {
            setStarted(true)
            onBusy(true)
            try {
              return await save.mutateAsync(request)
            } finally {
              onBusy(false)
            }
          }}
        />
      )}
    </section>
  )
}
