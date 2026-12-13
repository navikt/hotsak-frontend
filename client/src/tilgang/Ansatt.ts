import type { Enhet, Enhetsnummer, NavIdent } from '../types/hotlibs.ts'
import type { Adressebeskyttelse } from '../types/types.internal.ts'

export const AnsattGruppe = {
  TEAMDIGIHOT: 'TEAMDIGIHOT',
  HOTSAK_BRUKERE: 'HOTSAK_BRUKERE',
  HOTSAK_NASJONAL: 'HOTSAK_NASJONAL',
  HOTSAK_SAKSBEHANDLER: 'HOTSAK_SAKSBEHANDLER',
  BRILLEADMIN_BRUKERE: 'BRILLEADMIN_BRUKERE',
} as const
export type AnsattGruppe = Enum<typeof AnsattGruppe>

export function isNavIdent(value: unknown): value is NavIdent {
  if (typeof value !== 'string' || value.length !== 7) {
    return false
  }
  const [first, ...rest] = value.toUpperCase()
  return first >= 'A' && first <= 'Z' && rest.every((it) => it >= '0' && it <= '9')
}

export interface Ansatt {
  readonly id: NavIdent
  readonly navn: string
  readonly epost: string
}

export interface InnloggetAnsatt extends Ansatt {
  readonly grupper: ReadonlyArray<AnsattGruppe>
  readonly enheter: ReadonlyArray<Enhet>
  readonly gjeldendeEnhet: Enhet
  /**
   * Graderinger saksbehandler kan behandle.
   */
  readonly gradering: ReadonlyArray<Adressebeskyttelse>
  /**
   * Alle numre fra `enheter`.
   */
  readonly enhetsnumre: ReadonlyArray<Enhetsnummer>
  readonly erInnlogget?: boolean
}

export function isAnsattMedlemAvGruppe(ansatt: InnloggetAnsatt) {
  return (gruppe: AnsattGruppe) => ansatt.grupper.includes(gruppe)
}

export function isAnsattMedlemAvEnAvGrupper(ansatt: InnloggetAnsatt) {
  const isMedlemAvGruppe = isAnsattMedlemAvGruppe(ansatt)
  return (...grupper: AnsattGruppe[]) => grupper.some(isMedlemAvGruppe)
}

export function isAnsattTilknyttetEnhet(ansatt: InnloggetAnsatt) {
  return (enhetsnummer: Enhetsnummer) => ansatt.enheter.some((enhet) => enhet.nummer === enhetsnummer)
}

export function isAnsattTilknyttetEnAvEnheter(ansatt: InnloggetAnsatt) {
  const isTilknyttetEnhet = isAnsattTilknyttetEnhet(ansatt)
  return (...enhetsnumre: Enhetsnummer[]) => enhetsnumre.some(isTilknyttetEnhet)
}

export function isAnsattGjeldendeEnhetEnAv(ansatt: InnloggetAnsatt) {
  return (...enhetsnumre: Enhetsnummer[]) => enhetsnumre.includes(ansatt.gjeldendeEnhet.nummer)
}
