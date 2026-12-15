import { useNavigate } from 'react-router'
import useSWRMutation from 'swr/mutation'

import { useMutateBrevForSak } from '../../brev/useBrev'
import { useToast } from '../../felleskomponenter/toast/useToast'
import { http } from '../../io/HttpClient'
import type { HttpError } from '../../io/HttpError'
import { useOppgave } from '../../oppgave/useOppgave'
import { mutateSak } from '../../saksbilde/mutateSak'
import { useBehandling } from '../behandling/useBehandling'

export interface AngreRequest {
  årsak: string
}

export interface AngreResponse {
  nyOppgaveId: string
}

export function useAngreVedtak() {
  const { oppgave } = useOppgave()
  const { versjon, sakId } = oppgave ?? {}
  const { gjeldendeBehandling } = useBehandling()
  const mutateBrevForSak = useMutateBrevForSak()
  const { showSuccessToast, showErrorToast } = useToast()
  const navigate = useNavigate()

  const behandlingKey = gjeldendeBehandling ? `/api/sak/${sakId}/behandling/${gjeldendeBehandling.behandlingId}` : null

  const angreVedtak = useSWRMutation<AngreResponse, HttpError, typeof behandlingKey, AngreRequest>(
    behandlingKey,
    async (key, { arg: body }) => {
      const response = await http.post<AngreRequest, AngreResponse>(`${key}/angring`, body, { versjon })
      if (sakId) {
        await Promise.all([mutateSak(sakId), mutateBrevForSak(sakId)])
      }
      return response
    },
    {
      onSuccess(data) {
        showSuccessToast('Vedtaket er angret og ny oppgave er aktiv')
        navigate(`/oppgave/${data.nyOppgaveId}`)
      },
      onError() {
        showErrorToast('Kunne ikke angre vedtaket')
      },
    }
  )

  return {
    angreVedtak,
  }
}
