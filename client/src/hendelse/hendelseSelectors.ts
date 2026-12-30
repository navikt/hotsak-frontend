import {
  OppgavehendelseType,
  OppgavehendelseTypeLabel,
  oppgavehendelseTyperNyOppgave,
  type OppgavehendelseNyKommentar,
  type OppgavehendelseOppgaveOverførtSaksbehandler,
  type OppgavehendelseOppgaveTildeltSaksbehandler,
} from '../oppgave/oppgaveTypes'
import { SakshendelseType, SakshendelseTypeLabel, type SakshendelseNyttDokumentJournalført } from '../sak/sakTypes'
import type { NavIdent } from '../types/hotlibs'
import { isKeyOfObject } from '../utils/type'
import type { HendelseBase } from './hendelseTypes'

export function selectHendelseId(hendelse: HendelseBase) {
  return hendelse.id
}

export function selectHendelseTidspunkt(hendelse: HendelseBase) {
  return Temporal.Instant.from(hendelse.tidspunkt)
}

export function selectHendelseBeskrivelse(hendelse: HendelseBase): string | null {
  if (isKeyOfObject(hendelse.type, OppgavehendelseTypeLabel)) return OppgavehendelseTypeLabel[hendelse.type]
  if (isKeyOfObject(hendelse.type, SakshendelseTypeLabel)) return SakshendelseTypeLabel[hendelse.type]
  return null
}

export function isHendelseBeskrevet(hendelse: HendelseBase): boolean {
  return Boolean(selectHendelseBeskrivelse(hendelse))
}

export function isHendelseLest<T extends HendelseBase>(hendelse: T): hendelse is T & { lest: Instant } {
  return Boolean(hendelse.lest)
}

export function isHendelseUlest<T extends HendelseBase>(hendelse: T): hendelse is T & { lest?: undefined } {
  return !hendelse.lest
}

type HendelseNyOppgave = OppgavehendelseOppgaveTildeltSaksbehandler | OppgavehendelseOppgaveOverførtSaksbehandler

/**
 * Hendelsestyper som gjør at oppgaven merkes som ny for saksbehandler (hvis ulest).
 */
const hendelsestyperNyOppgave: readonly string[] = [
  OppgavehendelseType.OPPGAVE_OPPRETTET,
  OppgavehendelseType.OPPGAVE_TILDELT_SAKSBEHANDLER,
  OppgavehendelseType.OPPGAVE_OVERFØRT_SAKSBEHANDLER,
]
export function isHendelseNyOppgave(hendelse: HendelseBase): hendelse is HendelseNyOppgave {
  return hendelsestyperNyOppgave.includes(hendelse.type)
}

/**
 * Opprett predicate for å finne hendelser som gjør at oppgaven merkes som ny for saksbehandler.
 */
export function isHendelseNyOppgaveForSaksbehandler() {
  return (hendelse: HendelseBase): hendelse is HendelseNyOppgave =>
    isHendelseUlest(hendelse) && isHendelseNyOppgave(hendelse)
}

type HendelseVarsel = OppgavehendelseNyKommentar | SakshendelseNyttDokumentJournalført

/**
 * Hendelsestyper som vi varsler saksbehandler om (hvis ulest og utført av noen andre enn saksbehandler selv).
 */
const hendelsestyperVarsel: string[] = [
  ...oppgavehendelseTyperNyOppgave,
  OppgavehendelseType.NY_KOMMENTAR,
  SakshendelseType.NYTT_DOKUMENT_JOURNALFØRT,
]
export function isHendelseVarsel(hendelse: HendelseBase): hendelse is HendelseVarsel {
  return hendelsestyperVarsel.includes(hendelse.type)
}

/**
 * Opprett predicate for å finne hendelser som saksbehandler skal varsles om.
 */
export function isHendelseVarselForSaksbehandler(saksbehandlerId: NavIdent) {
  const predicates = [
    isHendelseBeskrevet,
    isHendelseUlest,
    isHendelseVarsel,
    (hendelse: HendelseBase) => hendelse.utførtAvId !== saksbehandlerId,
  ]
  return (hendelse: HendelseBase): hendelse is HendelseVarsel => predicates.every((predicate) => predicate(hendelse))
}
