import useSWRMutation from 'swr/mutation'

import type { ISvar } from '../innsikt/Besvarelse.ts'
import { http } from '../io/HttpClient.ts'
import type { HttpError } from '../io/HttpError.ts'
import { useOppgave } from '../oppgave/useOppgave.ts'
import { type Totrinnskontroll, type TotrinnskontrollData } from '../types/types.internal.ts'

export function useSakActions() {
  const { oppgave, mutate: mutateOppgave } = useOppgave()
  const { oppgaveId, versjon, sakId } = oppgave ?? {}

  const sakKey = sakId ? `/api/sak/${sakId}` : null

  const overførSakTilGosys = useSWRMutation<void, HttpError, typeof sakKey, ISvar[]>(
    sakKey,
    (key, { arg: tilbakemelding }) => http.put(`${key}/tilbakeforing`, { oppgaveId, tilbakemelding }, { versjon }),
    {
      async onSuccess() {
        await mutateOppgave()
      },
    }
  )

  const opprettTotrinnskontroll = useSWRMutation<Totrinnskontroll, HttpError, typeof sakKey>(
    sakKey,
    (key) => http.post(`${key}/kontroll`, { oppgaveId }, { versjon }), // totrinnskontroll
    {
      async onSuccess() {
        await mutateOppgave()
      },
    }
  )

  const fullførTotrinnskontroll = useSWRMutation<void, HttpError, typeof sakKey, TotrinnskontrollData>(
    sakKey,
    (key, { arg: data }) => http.put(`${key}/kontroll`, { oppgaveId, ...data }, { versjon }), // totrinnskontroll
    {
      async onSuccess() {
        await mutateOppgave()
      },
    }
  )

  return {
    overførSakTilGosys,
    opprettTotrinnskontroll,
    fullførTotrinnskontroll,
  }
}
