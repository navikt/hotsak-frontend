import useSWRMutation from 'swr/mutation'

import { useEffect } from 'react'
import { http } from '../io/HttpClient'
import type { HttpError } from '../io/HttpError'
import { isOppgavehendelseOppgaveOpprettet, type Oppgave, type OppgaveBase } from '../oppgave/oppgaveTypes'

export function useHendelseActions({ oppgaveId, sakId }: Partial<OppgaveBase>) {
  const oppgavehendelserKey = oppgaveId ? `/api/oppgaver/${oppgaveId}/hendelser` : null
  const merkOppgavehendelseSomLest = useSWRMutation<void, HttpError, string | null, string>(
    oppgavehendelserKey,
    (url, { arg: oppgavehendelseId }) => http.put(`${url}/${oppgavehendelseId}/lest`)
  )
  const merkOppgavehendelseSomUlest = useSWRMutation<void, HttpError, string | null, string>(
    oppgavehendelserKey,
    (url, { arg: oppgavehendelseId }) => http.delete(`${url}/${oppgavehendelseId}/lest`)
  )

  const sakshendelserKey = sakId ? `/api/sak/${sakId}/hendelser` : null
  const merkSakshendelseSomLest = useSWRMutation<void, HttpError, string | null, string>(
    sakshendelserKey,
    (url, { arg: sakshendelseId }) => http.put(`${url}/${sakshendelseId}/lest`)
  )
  const merkSakshendelseSomUlest = useSWRMutation<void, HttpError, string | null, string>(
    sakshendelserKey,
    (url, { arg: sakshendelseId }) => http.delete(`${url}/${sakshendelseId}/lest`)
  )

  return {
    merkOppgavehendelseSomLest,
    merkOppgavehendelseSomUlest,

    merkSakshendelseSomLest,
    merkSakshendelseSomUlest,
  }
}

export type UseHendelseActionsResponse = ReturnType<typeof useHendelseActions>

export function useMerkOppgaveSomLest(oppgave: Oppgave) {
  const {
    merkOppgavehendelseSomLest: { trigger },
  } = useHendelseActions(oppgave)
  useEffect(() => {
    const hendelse = oppgave.hendelser.find(isOppgavehendelseOppgaveOpprettet)
    if (hendelse && !hendelse.lest) {
      trigger(hendelse.id)
    }
  }, [oppgave, trigger])
}
