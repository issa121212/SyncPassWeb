import { useId, useRef, useState } from 'react'
import { surveyRequestSchema } from '../../../types/encuesta'
import type { EncuestaRequest, EncuestaResponse } from '../../../types/encuesta'
import { errorMessage } from '../../../clients/http'
import Button from '../../atoms/Button'
import SurveyRating from '../../molecules/SurveyRating'

export type SurveyDraft = { satisfaccion: string; utilidad: string; comentarios: string }

export default function SurveyForm({
  existing,
  draft,
  onDraft,
  onSave,
  busy,
  blocked,
}: {
  existing: EncuestaResponse | null
  draft?: SurveyDraft
  onDraft: (draft: SurveyDraft) => void
  onSave: (request: EncuestaRequest) => Promise<EncuestaResponse>
  busy: boolean
  blocked: boolean
}) {
  const initial = draft ?? {
    satisfaccion: String(existing?.satisfaccion ?? ''),
    utilidad: String(existing?.utilidad ?? ''),
    comentarios: existing?.comentarios ?? '',
  }
  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const sending = useRef(false)
  const commentId = useId()
  const update = (field: keyof SurveyDraft, value: string) => {
    const next = { ...form, [field]: value }
    setForm(next)
    onDraft(next)
    setSaved(false)
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current || busy || blocked) return
    const parsed = surveyRequestSchema.safeParse({
      satisfaccion: Number(form.satisfaccion),
      utilidad: Number(form.utilidad),
      comentarios: form.comentarios.trim() || null,
    })
    if (!parsed.success) {
      setError(
        'Selecciona puntuaciones enteras de 1 a 5 y un comentario de hasta 2.000 caracteres.',
      )
      return
    }
    sending.current = true
    setError('')
    setSaved(false)
    try {
      await onSave(parsed.data)
      setSaved(true)
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      sending.current = false
    }
  }
  return (
    <form
      onSubmit={(event) => void submit(event)}
      aria-label="Encuesta de la actividad"
      aria-busy={busy}
      className="space-y-4"
    >
      <p className="text-sm text-muted">
        1 es la puntuación más baja y 5 la más alta. Puedes actualizar tu respuesta.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <SurveyRating
          label="Satisfacción"
          value={form.satisfaccion}
          onChange={(value) => update('satisfaccion', value)}
          disabled={busy || blocked}
        />
        <SurveyRating
          label="Utilidad"
          value={form.utilidad}
          onChange={(value) => update('utilidad', value)}
          disabled={busy || blocked}
        />
      </div>
      <div>
        <label htmlFor={commentId} className="mb-2 block text-sm font-medium">
          Comentario (opcional)
        </label>
        <textarea
          id={commentId}
          value={form.comentarios}
          onChange={(event) => update('comentarios', event.target.value)}
          maxLength={2000}
          rows={3}
          disabled={busy || blocked}
          aria-describedby={`${commentId}-help`}
          className="w-full rounded-xl border border-outline bg-white px-3 py-2 text-base"
        />
        <p id={`${commentId}-help`} className="mt-1 text-xs text-muted">
          Hasta 2.000 caracteres.
        </p>
      </div>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}
      {saved && (
        <output className="block text-sm font-semibold text-primary">
          Respuesta guardada y confirmada por el servidor.
        </output>
      )}
      <Button type="submit" busy={busy} disabled={blocked}>
        {busy ? 'Guardando…' : existing || saved ? 'Actualizar respuesta' : 'Enviar respuesta'}
      </Button>
    </form>
  )
}
