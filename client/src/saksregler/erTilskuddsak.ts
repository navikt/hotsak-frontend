import { type Sak, type SakBase, SøknadslinjeType, type Tilskuddsak } from '../types/types.internal.ts'

export function erTilskuddsak(sak?: SakBase): sak is Tilskuddsak {
  return !!(sak as Sak | undefined)?.søknadslinjer?.some(
    (linje) => linje.type === SøknadslinjeType.TILSKUDD_RIMELIGE_HJELPEMIDLER
  )
}
