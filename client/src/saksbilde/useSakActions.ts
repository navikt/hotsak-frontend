import useSWRMutation from 'swr/mutation'

import type { ISvar } from '../innsikt/Besvarelse.ts'
import { http } from '../io/HttpClient.ts'
import type { HttpError } from '../io/HttpError.ts'
import { useOppgave } from '../oppgave/useOppgave.ts'
import { useMutateBehandling } from '../sak/behandling/useBehandling.ts'
import { type Totrinnskontroll, type TotrinnskontrollData } from '../types/types.internal.ts'

export interface OpprettTotrinnskontrollRequest {
  oppgaveId: string
}

export interface FullførTotrinnskontrollRequest extends TotrinnskontrollData {
  oppgaveId: string
}

export function useSakActions() {
  const { oppgave, mutate: mutateOppgave } = useOppgave()
  const mutateBehandling = useMutateBehandling()
  const { oppgaveId, versjon, sakId } = oppgave ?? {}

  const sakKey = sakId ? `/api/sak/${sakId}` : null

  const overførSakTilGosys = useSWRMutation<void, HttpError, typeof sakKey, ISvar[]>(
    sakKey,
    async (key, { arg: tilbakemelding }) => {
      await http.put(`${key}/tilbakeforing`, { oppgaveId, tilbakemelding }, { versjon }) // overforing
      await mutateOppgave()
    }
  )

  const opprettTotrinnskontroll = useSWRMutation<Totrinnskontroll, HttpError, typeof sakKey>(sakKey, async (key) => {
    const response = await http.post<OpprettTotrinnskontrollRequest, Totrinnskontroll>(
      `${key}/kontroll`,
      { oppgaveId },
      { versjon }
    ) // totrinnskontroll
    await mutateOppgave()
    return response
  })

  const fullførTotrinnskontroll = useSWRMutation<void, HttpError, typeof sakKey, TotrinnskontrollData>(
    sakKey,
    async (key, { arg: data }) => {
      await http.put<FullførTotrinnskontrollRequest>(`${key}/kontroll`, { oppgaveId, ...data }, { versjon }) // totrinnskontroll
      await Promise.all([mutateOppgave(), ...(sakId ? [mutateBehandling(sakId)] : [])])
    }
  )

  return {
    overførSakTilGosys,
    opprettTotrinnskontroll,
    fullførTotrinnskontroll,
  }
}
