import { useId } from 'react'
import { useEventSurveys } from '../../../hooks/useSurveys'
import { errorMessage } from '../../../clients/http'
import PageLoading from '../../atoms/PageLoading'
import Button from '../../atoms/Button'

export default function SurveyResponses({ eventId }: { eventId: number }) {
  const query = useEventSurveys(eventId)
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      className="rounded-2xl border border-outline bg-white p-5 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id={titleId} className="text-xl font-semibold">
          Respuestas del evento
        </h2>
        <Button variant="secondary" busy={query.isFetching} onClick={() => void query.refetch()}>
          Actualizar respuestas
        </Button>
      </div>
      {query.isPending && <PageLoading />}
      {query.isError && (
        <p role="alert" className="text-sm text-red-800">
          {errorMessage(query.error)}
        </p>
      )}
      {query.isSuccess &&
        (query.data.length ? (
          <ul className="list-none space-y-4 p-0">
            {query.data.map((answer) => (
              <li key={answer.id} className="rounded-xl border border-outline p-4">
                <h3 className="font-semibold wrap-anywhere">
                  {answer.estudiante?.nombre || 'Participante'}
                </h3>
                <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  <div>
                    <dt className="text-muted">Satisfacción</dt>
                    <dd>{answer.satisfaccion} / 5</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Utilidad</dt>
                    <dd>{answer.utilidad} / 5</dd>
                  </div>
                </dl>
                <p className="mt-3 text-sm wrap-anywhere whitespace-pre-wrap">
                  {answer.comentarios || 'Sin comentario.'}
                </p>
                <p className="mt-2 text-xs text-muted">
                  Enviada:{' '}
                  <time dateTime={answer.enviadoEn}>
                    {new Date(answer.enviadoEn).toLocaleString('es')}
                  </time>
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <output className="block text-sm text-muted">
            Aún no hay respuestas para este evento.
          </output>
        ))}
    </section>
  )
}
