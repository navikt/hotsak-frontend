import useSWRMutation from 'swr/mutation'

import { useEffect } from 'react'
import { useSWRConfig } from 'swr'
import { http } from '../io/HttpClient'
import type { HttpError } from '../io/HttpError'
import { selectHendelserOppgaveNyForSaksbehandler } from '../oppgave/oppgaveSelectors'
import { type Oppgave } from '../oppgave/oppgaveTypes'
import { selectHendelseId } from './hendelseSelectors'
import type { HendelseId } from './hendelseTypes'

export function useHendelseActions() {
  const { mutate } = useSWRConfig()

  const mutateHendelser = () => mutate((key) => typeof key === 'string' && key.startsWith('/api/hendelser/'))

  const hendelserKey = '/api/hendelser'
  const merkHendelserSomLest = useSWRMutation<void, HttpError, typeof hendelserKey, HendelseId[]>(
    hendelserKey,
    (url, { arg: body }) => http.put(`${url}/lest`, body),
    {
      onSuccess() {
        mutateHendelser()
      },
    }
  )
  const merkHendelseSomLest = useSWRMutation<void, HttpError, typeof hendelserKey, HendelseId>(
    hendelserKey,
    (url, { arg: hendelseId }) => http.put(`${url}/${hendelseId}/lest`),
    {
      onSuccess() {
        mutateHendelser()
      },
    }
  )
  const merkHendelseSomUlest = useSWRMutation<void, HttpError, typeof hendelserKey, HendelseId>(
    hendelserKey,
    (url, { arg: hendelseId }) => http.delete(`${url}/${hendelseId}/lest`),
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
