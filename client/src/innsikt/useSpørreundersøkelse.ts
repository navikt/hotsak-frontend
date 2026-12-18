import { useMemo } from 'react'
import { useInnloggetAnsatt } from '../tilgang/useTilgang'
import type { IBesvarelse } from './Besvarelse'
import { type ISpørreundersøkelse, type SpørreundersøkelseId, spørreundersøkelser } from './spørreundersøkelser'

export function useSpørreundersøkelse(spørreundersøkelseId: SpørreundersøkelseId): {
  spørreundersøkelse: ISpørreundersøkelse
  defaultValues: IBesvarelse
} {
  const { gjeldendeEnhet } = useInnloggetAnsatt()
  const enhetsnummer = gjeldendeEnhet.nummer

  return useMemo(() => {
    const skjema = spørreundersøkelser[spørreundersøkelseId]
    const spørreundersøkelse = typeof skjema === 'function' ? skjema(enhetsnummer) : skjema
    return {
      spørreundersøkelse,
      defaultValues: spørreundersøkelse.spørsmål.reduce<IBesvarelse>((defaultValues) => {
        return defaultValues
      }, {}),
    }
  }, [enhetsnummer, spørreundersøkelseId])
}
