import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { surveyClient } from '../clients/surveys'
import { ApiError } from '../clients/http'
import { useHttpClient } from './useHttpClient'
import type { EncuestaRequest } from '../types/encuesta'
import type { AsistenciaPersonalResponse } from '../types/asistencia'

export function usePersonalSurvey(eventId: number) {
  const service = surveyClient(useHttpClient())
  const client = useQueryClient()
  const attendance = useQuery({
    queryKey: ['survey-personal', eventId],
    queryFn: ({ signal }) => service.personalAttendance(eventId, signal),
    staleTime: 0,
  })
  const save = useMutation({
    mutationFn: (request: EncuestaRequest) => {
      if (!attendance.isSuccess || !attendance.data.esPresente)
        throw new ApiError('Confirma tu presencia antes de responder.', 422)
      return service.save(eventId, request)
    },
    retry: false,
    onSuccess: async (survey) => {
      client.setQueryData<AsistenciaPersonalResponse>(['survey-personal', eventId], (previous) =>
        previous ? { ...previous, encuesta: survey } : previous,
      )
      await Promise.all([
        client.invalidateQueries({ queryKey: ['survey-personal', eventId] }),
        client.invalidateQueries({ queryKey: ['surveys', eventId] }),
        client.invalidateQueries({ queryKey: ['events'] }),
        client.invalidateQueries({ queryKey: ['attendance', eventId] }),
      ])
    },
  })
  return { attendance, save }
}

export function useEventSurveys(eventId: number) {
  const service = surveyClient(useHttpClient())
  return useQuery({
    queryKey: ['surveys', eventId],
    queryFn: ({ signal }) => service.list(eventId, signal),
  })
}
