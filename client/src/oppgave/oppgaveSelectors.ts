import { parseISO } from 'date-fns'

import {
  isHendelseNyOppgave,
  isHendelseNyOppgaveForSaksbehandler,
  selectHendelseTidspunkt,
} from '../hendelse/hendelseSelectors.ts'
import { OPPGAVE_FILTER_OPTION_TOMME } from '../oppgaveliste/useOppgaveFilterOptions.ts'
import { type Saksstatus } from '../types/types.internal.ts'
import { maxBy } from '../utils/array.ts'
import { type Oppgave, type OppgaveId, Oppgaveprioritet, type Oppgavetype } from './oppgaveTypes.ts'

export function selectOppgaveId(it: Oppgave): OppgaveId {
  return it.oppgaveId
}

export function selectSakId(it: Oppgave): ID {
  return it.sakId ?? ''
}

export function selectTildeltSaksbehandlerNavn(it: Oppgave): string {
  return it.tildeltSaksbehandler?.navn || OPPGAVE_FILTER_OPTION_TOMME
}

export function selectOppgavetype(it: Oppgave): Oppgavetype {
  return it.kategorisering.oppgavetype
}

export function selectBehandlingstemaTerm(it: Oppgave): string {
  return it.kategorisering.behandlingstema?.term || OPPGAVE_FILTER_OPTION_TOMME
}

export function selectBehandlingstypeTerm(it: Oppgave): string {
  return it.kategorisering.behandlingstype?.term || OPPGAVE_FILTER_OPTION_TOMME
}

const ingenNøkkelord: readonly string[] = []
export function selectNøkkelord(it: Oppgave): ReadonlyArray<string> {
  return it.nøkkelord || ingenNøkkelord
}

export function selectMappenavn(it: Oppgave): string {
  return it.mappenavn || OPPGAVE_FILTER_OPTION_TOMME
}

export function selectPrioritet(it: Oppgave): Oppgaveprioritet {
  return it.prioritet
}

export function selectInnsenderNavn(it: Oppgave): string {
  return it.innsender?.fulltNavn ?? OPPGAVE_FILTER_OPTION_TOMME
}

export function selectBrukerFødselsnummer(it: Oppgave): string | undefined {
  return it.bruker?.fnr
}

export function selectBrukerFødselsdato(it: Oppgave): Date | undefined {
  if (it.bruker?.fødselsdato) {
    return parseISO(it.bruker.fødselsdato)
  }
}

export function selectBrukerAlder(it: Oppgave): number | undefined {
  return it.bruker?.alder
}

export function selectBrukerKommuneNavn(it: Oppgave): string {
  return it.bruker?.kommune?.navn || OPPGAVE_FILTER_OPTION_TOMME
}

export function selectSaksstatus(it: Oppgave): Saksstatus | string {
  return it.sak?.saksstatus || OPPGAVE_FILTER_OPTION_TOMME
}

export function selectFerdigstiltTidspunkt(it: Oppgave): string | undefined {
  return it.ferdigstiltTidspunkt
}

export function isOppgaveHastesak(it: Oppgave): boolean {
  return it.prioritet === Oppgaveprioritet.KRITISK || it.prioritet === Oppgaveprioritet.HØY
}

export function isOppgaveAktiv(it: Oppgave): boolean {
  return !it.isPåVent
}

export function isOppgavePåVent(it: Oppgave): boolean {
  return it.isPåVent === true
}

export function selectHendelserOppgaveNyForSaksbehandler(it: Oppgave) {
  return it.hendelser.filter(isHendelseNyOppgaveForSaksbehandler())
}

export function isOppgaveNyForSaksbehandler(it: Oppgave): boolean {
  return selectHendelserOppgaveNyForSaksbehandler(it).length > 0
}

export function selectSisteNyOppgaveHendelse(it: Oppgave) {
  const hendelser = it.hendelser.filter(isHendelseNyOppgave)
  return maxBy(hendelser, selectHendelseTidspunkt, Temporal.Instant.compare)
}
