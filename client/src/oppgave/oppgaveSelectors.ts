import { parseISO } from 'date-fns'

import { OPPGAVE_FILTER_OPTION_TOMME } from '../oppgaveliste/useOppgaveFilterOptions.ts'
import { type Saksstatus } from '../types/types.internal.ts'
import {
  isOppgavehendelseOppgaveOpprettet,
  type Oppgave,
  type OppgavehendelseOppgaveOpprettet,
  type OppgaveId,
  Oppgaveprioritet,
  type Oppgavetype,
} from './oppgaveTypes.ts'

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

export function selectIsHastesak(it: Oppgave): boolean {
  return it.prioritet === Oppgaveprioritet.KRITISK || it.prioritet === Oppgaveprioritet.HØY
}

export function selectIsAktiv(it: Oppgave): boolean {
  return !it.isPåVent
}

export function selectIsPåVent(it: Oppgave): boolean {
  return it.isPåVent === true
}

export function selectOppgavehendelseOppgaveOpprettet(it: Oppgave): OppgavehendelseOppgaveOpprettet | undefined {
  return it.hendelser.find(isOppgavehendelseOppgaveOpprettet)
}

export function selectIsOppgavehendelseOppgaveOpprettetLest(it: Oppgave): boolean {
  const hendelse = selectOppgavehendelseOppgaveOpprettet(it)
  if (!hendelse) return true
  return Boolean(hendelse.lest)
}

export function selectIsOppgavehendelseOppgaveOpprettetUlest(it: Oppgave): boolean {
  return !selectIsOppgavehendelseOppgaveOpprettetLest(it)
}
