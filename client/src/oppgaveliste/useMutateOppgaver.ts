import { type Arguments, useSWRConfig } from 'swr'

import { type FinnOppgaverResponse, type Oppgave } from '../oppgave/oppgaveTypes.ts'
import { isString } from '../utils/type.ts'

export interface OptimistiskOppdatering {
  /** Pågående kall. Oppdateringen rulles tilbake hvis det feiler. */
  request: Promise<unknown>
  /** Kalles for hver oppgave i oppgavelistene. Returner oppgaven uendret hvis den ikke er berørt. */
  oppdater(oppgave: Oppgave): Oppgave
}

/**
 * Hent alle oppgavedata på nytt, eventuelt med optimistisk oppdatering av oppgavelistene først.
 */
export function useMutateOppgaver(): (optimistisk?: OptimistiskOppdatering) => Promise<void> {
  const { mutate } = useSWRConfig()

  const oppdaterOppgavelister = async ({ request, oppdater }: OptimistiskOppdatering) => {
    // Med filter gjenbruker SWR resultatet av optimisticData fra første treff for alle nøklene.
    // Vi bruker derfor filteret bare til å finne nøklene, og oppdaterer hver liste for seg.
    const nøkler: Arguments[] = []
    await mutate((key) => {
      if (Array.isArray(key) && key[0] === '/api/oppgaver/sok') nøkler.push(key)
      return false
    })
    await Promise.all(
      nøkler.map((nøkkel) =>
        mutate<FinnOppgaverResponse | undefined, unknown>(nøkkel, request, {
          // bygger på det som vises, slik at samtidige oppdateringer ikke overskriver hverandre
          optimisticData: (_, response) => response && { ...response, oppgaver: response.oppgaver.map(oppdater) },
          populateCache: false,
          rollbackOnError: true,
          revalidate: false,
        })
      )
    )
    // nødvendig når ingen oppgavelister ligger i cache
    await request
  }

  return async (optimistisk) => {
    try {
      if (optimistisk) await oppdaterOppgavelister(optimistisk)
    } finally {
      await mutate((key) => {
        const url = Array.isArray(key) ? key[0] : key
        return isString(url) && url.startsWith('/api/oppgaver')
      })
    }
  }
}
