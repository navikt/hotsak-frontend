import { useMemo } from 'react'

import { type Oppgave, Oppgavetype, Statuskategori } from '../oppgave/oppgaveTypes.ts'
import { useOppgavesøk } from '../oppgave/useOppgavesøk.ts'

export function useOppgaverPerSak(brukerId?: string) {
  const { data, error } = useOppgavesøk(
    brukerId
      ? {
          brukerId,
          statuskategori: Statuskategori.ÅPEN,
          oppgavetype: [Oppgavetype.BEHANDLE_SAK],
          alleFagsystemer: true,
          pageNumber: 1,
          pageSize: 1000,
        }
      : undefined,
    { keepPreviousData: false }
  )

  const oppgaverPerSak = useMemo(() => {
    const resultat = new Map<string, Oppgave>()
    for (const oppgave of data?.oppgaver ?? []) {
      const sakId = oppgave.sakId || oppgave.eksternSakId
      if (sakId && !resultat.has(sakId)) {
        resultat.set(sakId, oppgave)
      }
    }
    return resultat
  }, [data])

  return { oppgaverPerSak, oppgaverFeil: error }
}
