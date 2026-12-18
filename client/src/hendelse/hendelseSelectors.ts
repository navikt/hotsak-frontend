import { OppgavehendelseType, OppgavehendelseTypeLabel } from '../oppgave/oppgaveTypes'
import { SakshendelseType, SakshendelseTypeLabel } from '../sak/sakTypes'
import type { NavIdent } from '../types/hotlibs'
import { isKeyOfObject } from '../utils/type'
import type { HendelseBase } from './hendelseTypes'

export function selectHendelseId(hendelse: HendelseBase): string {
  return hendelse.id
}

export function selectHendelseBeskrivelse(hendelse: HendelseBase): string | null {
  if (isKeyOfObject(hendelse.type, OppgavehendelseTypeLabel)) return OppgavehendelseTypeLabel[hendelse.type]
  if (isKeyOfObject(hendelse.type, SakshendelseTypeLabel)) return SakshendelseTypeLabel[hendelse.type]
  return null
}

export function selectHasHendelseBeskrivelse(hendelse: HendelseBase): boolean {
  return selectHendelseBeskrivelse(hendelse) != null
}

export function selectIsHendelseLest(hendelse: HendelseBase): boolean {
  return Boolean(hendelse.lest)
}

export function selectIsHendelseUlest(hendelse: HendelseBase): boolean {
  return !hendelse.lest
}

/**
 * Typer hendelser som vi viser som "Nytt" for saksbehandler.
 */
const hendelseTypeOppgaveNytt: string[] = [
  OppgavehendelseType.OPPGAVE_TILDELT_SAKSBEHANDLER,
  OppgavehendelseType.OPPGAVE_OVERFØRT_SAKSBEHANDLER,
  OppgavehendelseType.NY_KOMMENTAR,

  SakshendelseType.NYTT_DOKUMENT_JOURNALFØRT,
]

export function selectIsHendelseTypeOppgaveNytt(hendelse: HendelseBase): boolean {
  return hendelseTypeOppgaveNytt.includes(hendelse.type)
}

export function isHendelseUtførtAvMedarbeiderSelector(saksbehandlerId: NavIdent) {
  return (hendelse: HendelseBase) => hendelse.utførtAvId !== saksbehandlerId
}

/**
 * Opprett predicate for å finne hendelser som saksbehandler skal varsles om.
 */
export function isHendelseOppgaveNyttForSaksbehandlerSelector(saksbehandlerId: NavIdent) {
  const selectIsHendelseUtførtAvMedarbeider = isHendelseUtførtAvMedarbeiderSelector(saksbehandlerId)
  const predicates = [
    selectHasHendelseBeskrivelse,
    selectIsHendelseUlest,
    selectIsHendelseTypeOppgaveNytt,
    selectIsHendelseUtførtAvMedarbeider,
  ]
  return (hendelse: HendelseBase) => predicates.every((predicate) => predicate(hendelse))
}
