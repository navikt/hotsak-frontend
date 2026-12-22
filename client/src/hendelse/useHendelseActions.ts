import useSWRMutation from 'swr/mutation'

import { useEffect } from 'react'
import { http } from '../io/HttpClient'
import type { HttpError } from '../io/HttpError'
import { selectHendelserOppgaveNyForSaksbehandler } from '../oppgave/oppgaveSelectors'
import { type Oppgave, type OppgaveBase } from '../oppgave/oppgaveTypes'
import { mutateMineHendelser } from './useHendelser'

export function useHendelseActions({ oppgaveId, sakId }: Partial<OppgaveBase>) {
  const put = (url: string, body?: unknown) => http.put(url, body).then(() => mutateMineHendelser())
  const del = (url: string) => http.delete(url).then(() => mutateMineHendelser())

  const oppgavehendelserKey = oppgaveId ? `/api/oppgaver/${oppgaveId}/hendelser` : null
  const merkAlleOppgavehendelserForOppgaveSomLest = useSWRMutation<void, HttpError, typeof oppgavehendelserKey>(
    oppgavehendelserKey,
    (url) => put(`${url}/lest`)
  )
  const merkOppgavehendelserSomLest = useSWRMutation<void, HttpError, string, ID[]>(
    '/api/oppgaver/hendelser',
    (url, { arg: body }) => put(`${url}/lest`, body)
  )
  const merkOppgavehendelseSomLest = useSWRMutation<void, HttpError, typeof oppgavehendelserKey, string>(
    oppgavehendelserKey,
    (url, { arg: oppgavehendelseId }) => put(`${url}/${oppgavehendelseId}/lest`)
  )
  const merkOppgavehendelseSomUlest = useSWRMutation<void, HttpError, typeof oppgavehendelserKey, string>(
    oppgavehendelserKey,
    (url, { arg: oppgavehendelseId }) => del(`${url}/${oppgavehendelseId}/lest`)
  )

  const sakshendelserKey = sakId ? `/api/sak/${sakId}/hendelser` : null
  const merkAlleSakshendelserForSakSomLest = useSWRMutation<void, HttpError, typeof sakshendelserKey>(
    sakshendelserKey,
    (url) => put(`${url}/lest`)
  )
  const merkSakshendelserSomLest = useSWRMutation<void, HttpError, string, ID[]>(
    '/api/sak/hendelser',
    (url, { arg: body }) => put(`${url}/lest`, body)
  )
  const merkSakshendelseSomLest = useSWRMutation<void, HttpError, typeof sakshendelserKey, string>(
    sakshendelserKey,
    (url, { arg: sakshendelseId }) => put(`${url}/${sakshendelseId}/lest`)
  )
  const merkSakshendelseSomUlest = useSWRMutation<void, HttpError, typeof sakshendelserKey, string>(
    sakshendelserKey,
    (url, { arg: sakshendelseId }) => del(`${url}/${sakshendelseId}/lest`)
  )

  return {
    /** Merk alle oppgavehendelser som lest basert på oppgave-ID. */
    merkAlleOppgavehendelserForOppgaveSomLest,
    /** Merk oppgavehendelser som lest basert på et sett av ID-er. */
    merkOppgavehendelserSomLest,
    /** Merk oppgavehendelsehendelse som lest basert på ID. */
    merkOppgavehendelseSomLest,
    /** Merk oppgavehendelsehendelse som ulest basert på ID. */
    merkOppgavehendelseSomUlest,

    /** Merk alle sakshendelser som lest basert på sak-ID. */
    merkAlleSakshendelserForSakSomLest,
    /** Merk sakshendelser som lest basert på et sett av ID-er. */
    merkSakshendelserSomLest,
    /** Merk sakshendelsehendelse som lest basert på ID. */
    merkSakshendelseSomLest,
    /** Merk sakshendelsehendelse som ulest basert på ID. */
    merkSakshendelseSomUlest,
  }
}

export type UseHendelseActionsResponse = ReturnType<typeof useHendelseActions>

export function useMerkOppgaveSomLest(oppgave: Oppgave) {
  const {
    merkOppgavehendelserSomLest: { trigger },
  } = useHendelseActions(oppgave)
  useEffect(() => {
    const hendelser = selectHendelserOppgaveNyForSaksbehandler(oppgave).map((hendelse) => hendelse.id)
    if (hendelser.length) {
      trigger(hendelser)
    }
  }, [oppgave, trigger])
}
