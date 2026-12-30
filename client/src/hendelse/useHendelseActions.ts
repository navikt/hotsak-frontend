import useSWRMutation from 'swr/mutation'

import { useEffect } from 'react'
import { useSWRConfig } from 'swr'
import { http } from '../io/HttpClient'
import type { HttpError } from '../io/HttpError'
import { selectHendelserOppgaveNyForSaksbehandler } from '../oppgave/oppgaveSelectors'
import { type Oppgave } from '../oppgave/oppgaveTypes'
import { useMutateOppgaver } from '../oppgaveliste/useMutateOppgaver'
import { selectHendelseId } from './hendelseSelectors'
import type { HendelseId } from './hendelseTypes'

export function useHendelseActions() {
  const { mutate } = useSWRConfig()
  const mutateOppgaver = useMutateOppgaver()

  const mutateHendelser = () => mutate((key) => typeof key === 'string' && key.startsWith('/api/hendelser/'))

  const oppdaterLest = (request: Promise<void>, hendelseIder: HendelseId[], lest?: Instant) => {
    mutateOppgaver({
      request,
      oppdater: (oppgave) => settHendelserLest(oppgave, hendelseIder, lest),
    }).catch(() => {
      // feil fra request håndteres av useSWRMutation
    })
    return request
  }

  const hendelserKey = '/api/hendelser'
  const merkHendelserSomLest = useSWRMutation<void, HttpError, typeof hendelserKey, HendelseId[]>(
    hendelserKey,
    (url, { arg: body }) => oppdaterLest(http.put(`${url}/lest`, body), body, nå()),
    {
      onSuccess() {
        mutateHendelser()
      },
    }
  )
  const merkHendelseSomLest = useSWRMutation<void, HttpError, typeof hendelserKey, HendelseId>(
    hendelserKey,
    (url, { arg: hendelseId }) => oppdaterLest(http.put(`${url}/${hendelseId}/lest`), [hendelseId], nå()),
    {
      onSuccess() {
        mutateHendelser()
      },
    }
  )
  const merkHendelseSomUlest = useSWRMutation<void, HttpError, typeof hendelserKey, HendelseId>(
    hendelserKey,
    (url, { arg: hendelseId }) => oppdaterLest(http.delete(`${url}/${hendelseId}/lest`), [hendelseId]),
    {
      onSuccess() {
        mutateHendelser()
      },
    }
  )

  return {
    merkHendelserSomLest,
    merkHendelseSomLest,
    merkHendelseSomUlest,
  }
}

function nå(): Instant {
  return Temporal.Now.instant().toString()
}

function settHendelserLest(oppgave: Oppgave, hendelseIder: HendelseId[], lest?: Instant): Oppgave {
  if (!oppgave.hendelser?.some(({ id }) => hendelseIder.includes(id))) return oppgave
  return {
    ...oppgave,
    hendelser: oppgave.hendelser.map((hendelse) =>
      hendelseIder.includes(hendelse.id) ? { ...hendelse, lest: lest && (hendelse.lest ?? lest) } : hendelse
    ),
  }
}

export type UseHendelseActionsResponse = ReturnType<typeof useHendelseActions>

export function useMerkOppgaveSomLest(oppgave: Oppgave) {
  const {
    merkHendelserSomLest: { trigger },
  } = useHendelseActions()
  useEffect(() => {
    const hendelser = selectHendelserOppgaveNyForSaksbehandler(oppgave).map(selectHendelseId)
    if (hendelser.length) {
      trigger(hendelser)
    }
  }, [oppgave, trigger])
}
