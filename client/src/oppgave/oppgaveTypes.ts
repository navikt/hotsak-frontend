import type { Pageable } from '../felleskomponenter/Page.ts'
import type { HendelseBase } from '../hendelse/hendelseTypes.ts'
import type { KodeTerm } from '../types/core.ts'
import type { Bydel, Enhet, Enhetsnummer, Kommune, NavIdent, Personnavn } from '../types/hotlibs.ts'
import type { Saksbehandler, Saksstatus, Sakstype } from '../types/types.internal'
import type { IntervalString } from '../utils/dato.ts'

/**
 * Oppgave-ID fra Oppgave-API.
 */
export type OppgaveId = string

export const Oppgavetype = {
  JOURNALFØRING: 'JOURNALFØRING',
  BEHANDLE_SAK: 'BEHANDLE_SAK',
  GODKJENNE_VEDTAK: 'GODKJENNE_VEDTAK',
  BEHANDLE_UNDERKJENT_VEDTAK: 'BEHANDLE_UNDERKJENT_VEDTAK',
  VURDER_KONSEKVENS_YTELSE: 'VURDER_KONSEKVENS_YTELSE',
} as const
export type Oppgavetype = Enum<typeof Oppgavetype>

export const OppgavetypeLabel: Record<Oppgavetype, string> = {
  JOURNALFØRING: 'Journalføring',
  BEHANDLE_SAK: 'Behandle sak',
  GODKJENNE_VEDTAK: 'Godkjenne vedtak',
  BEHANDLE_UNDERKJENT_VEDTAK: 'Behandle underkjent vedtak',
  VURDER_KONSEKVENS_YTELSE: 'Vurder konsekvens for ytelse',
}

export const Oppgavestatus = {
  // kun v1
  OPPRETTET: 'OPPRETTET',
  ÅPNET: 'ÅPNET',
  UNDER_BEHANDLING: 'UNDER_BEHANDLING',

  // kun v2
  ÅPEN: 'ÅPEN',

  // v1 og v2
  FERDIGSTILT: 'FERDIGSTILT',
  FEILREGISTRERT: 'FEILREGISTRERT',
} as const
export type Oppgavestatus = Enum<typeof Oppgavestatus>

export const OppgavestatusLabel: Record<Oppgavestatus, string> = {
  OPPRETTET: 'Mottatt',
  ÅPNET: 'Mottatt',
  UNDER_BEHANDLING: 'Under behandling',

  ÅPEN: 'Åpen',
  FERDIGSTILT: 'Ferdigstilt',
  FEILREGISTRERT: 'Feilregistrert',
}

export const Statuskategori = {
  ÅPEN: 'ÅPEN',
  AVSLUTTET: 'AVSLUTTET',
} as const
export type Statuskategori = Enum<typeof Statuskategori>

export const Oppgaveprioritet = {
  KRITISK: 'KRITISK',
  HØY: 'HØY',
  NORMAL: 'NORMAL',
  LAV: 'LAV',
} as const
export type Oppgaveprioritet = Enum<typeof Oppgaveprioritet>

export const OppgaveprioritetLabel: Record<Oppgaveprioritet, string> = {
  KRITISK: 'Kritisk',
  HØY: 'Høy',
  NORMAL: 'Normal',
  LAV: 'Lav',
}

export interface OppgaveBase {
  oppgaveId: OppgaveId
  versjon: number

  /**
   * NB! Journalføringsoppgaver har ikke `sakId`.
   */
  sakId?: string
}

export interface Oppgave extends OppgaveBase {
  oppgavestatus: Oppgavestatus
  statuskategori: Statuskategori

  prioritet: Oppgaveprioritet
  beskrivelse?: string
  kategorisering: Oppgavekategorisering
  nøkkelord?: string[]

  // fordeling
  tildeltEnhet: Enhet
  tildeltSaksbehandler?: Saksbehandler
  mappeId?: string
  mappenavn?: string

  // behandlingsperiode
  aktivDato: string
  fristDato?: string

  // tidspunkter
  opprettetTidspunkt?: string
  endretTidspunkt?: string
  ferdigstiltTidspunkt?: string

  // tilknytning
  fnr?: string
  bruker?: OppgaveBruker
  innsender?: OppgaveInnsender
  journalpostId?: string
  sak?: OppgaveSak
  eksternSakId?: string
  behandlesAvApplikasjon?: string

  // totrinnskontroll
  totrinnskontroll?: OppgaveTotrinnskontroll

  // utvidelser
  hendelser: HendelseBase[]

  // flagg
  isBehandlesAvApplikasjonHotsak: boolean
  isJournalføringsoppgave: boolean
  isPåVent?: boolean
}

export interface OppgaveMappe {
  id: number
  enhet: string
  navn: string
  tema: string
  versjon: number
  opprettetAv: string
  opprettetTidspunkt: string
  endretAv: string | null
  endretTidspunkt: string | null
}

export interface OppgaveMapperResponse {
  totalElements: number
  mapper: OppgaveMappe[]
}

export interface Journalføringsoppgave extends Oppgave {
  kategorisering: Oppgavekategorisering<typeof Oppgavetype.JOURNALFØRING>
  journalpostId: string
}

export type SaksbehandlingOppgavetype =
  typeof Oppgavetype.BEHANDLE_SAK | typeof Oppgavetype.GODKJENNE_VEDTAK | typeof Oppgavetype.BEHANDLE_UNDERKJENT_VEDTAK

export interface SaksbehandlingsoppgaveBase extends OppgaveBase {
  sakId: string
}

export interface Saksbehandlingsoppgave extends Oppgave {
  kategorisering: Oppgavekategorisering<SaksbehandlingOppgavetype>
  sakId: string
  sak: OppgaveSak
}

export function isJournalføringsoppgave(oppgave: Oppgave): oppgave is Journalføringsoppgave {
  return oppgave.kategorisering.oppgavetype === Oppgavetype.JOURNALFØRING
}

export function isSaksbehandlingsoppgave(oppgave: Oppgave): oppgave is Saksbehandlingsoppgave {
  return oppgave.kategorisering.oppgavetype !== Oppgavetype.JOURNALFØRING
}

export interface KodeverkGjelder {
  behandlingstema?: KodeTerm | null
  behandlingstype?: KodeTerm | null
}

export interface Oppgavekategorisering<T extends Oppgavetype = Oppgavetype> {
  oppgavetype: T
  behandlingstema?: KodeTerm
  behandlingstype?: KodeTerm
  tema: 'HJE' | string
}

export interface OppgaveBruker {
  fnr: string
  navn: Personnavn
  fulltNavn: string
  fødselsdato?: string
  alder?: number
  kommune?: Kommune
  bydel?: Bydel
  brukernummer?: string
}

export interface OppgaveInnsender {
  fnr: string
  navn: Personnavn
  fulltNavn: string
}

export interface OppgaveSak {
  sakId: string
  sakstype: Sakstype
  saksstatus: Saksstatus
  søknadId: string
  søknadGjelder: string
}

export interface OppgaveTotrinnskontroll {
  saksbehandlerId: string
  godkjennerId?: string
}

export interface FinnOppgaverRequest {
  statuskategori?: Statuskategori
  prioritet?: Oppgaveprioritet[]

  // kategorisering
  oppgavetype?: Oppgavetype[]
  behandlingstema?: string[]
  behandlingstype?: string[]

  // tilknytning
  brukerId?: string
  journalpostId?: string[]
  sakId?: string[]

  // fordeling
  tildelt?: OppgaveTildelt
  tildeltSaksbehandler?: string[]
  mappeId?: string[]

  alleFagsystemer?: boolean

  // tidspunkter
  opprettetIntervall?: IntervalString
  aktivIntervall?: IntervalString
  fristIntervall?: IntervalString
  ferdigstiltIntervall?: IntervalString

  // sortering
  sorteringsfelt?: 'FRIST' | 'OPPRETTET_TIDSPUNKT'
  sorteringsrekkefølge?: 'ASC' | 'DESC'

  pageNumber?: number
  pageSize?: number
}

export interface FinnOppgaverResponse extends Pageable {
  oppgaver: Oppgave[]
}

export const OppgaveTildelt = {
  INGEN: 'INGEN',
  MEDARBEIDER: 'MEDARBEIDER',
  MEG: 'MEG',
} as const
export type OppgaveTildelt = Enum<typeof OppgaveTildelt>

/**
 * Koblingen mellom sak og oppgave som lagres i Hotsak.
 */
export interface Oppgavetilknytning {
  oppgaveId: OppgaveId
  sakId: string
  oppgavetype: Oppgavetype
  opprettet: string
  ferdigstilt?: string
  feilregistrert?: string
  statuskategori: Statuskategori
}

export const OppgavehendelseType = {
  OPPGAVE_OPPRETTET: 'OPPGAVE_OPPRETTET',
  OPPGAVE_FERDIGSTILT: 'OPPGAVE_FERDIGSTILT',
  OPPGAVE_FEILREGISTRERT: 'OPPGAVE_FEILREGISTRERT',

  OPPGAVE_TILDELT_SAKSBEHANDLER: 'OPPGAVE_TILDELT_SAKSBEHANDLER',
  OPPGAVE_OVERFØRT_SAKSBEHANDLER: 'OPPGAVE_OVERFØRT_SAKSBEHANDLER',

  OPPGAVE_TILDELT_ENHET: 'OPPGAVE_TILDELT_ENHET',
  OPPGAVE_OVERFØRT_ENHET: 'OPPGAVE_OVERFØRT_ENHET',

  NY_KOMMENTAR: 'NY_KOMMENTAR',
} as const
export type OppgavehendelseType = Enum<typeof OppgavehendelseType>

export const OppgavehendelseTypeLabel = {
  [OppgavehendelseType.OPPGAVE_OPPRETTET]: 'Ny oppgave',
  [OppgavehendelseType.OPPGAVE_FERDIGSTILT]: 'Oppgaven ble ferdigstilt',
  [OppgavehendelseType.OPPGAVE_FEILREGISTRERT]: 'Oppgaven ble feilregistrert',

  [OppgavehendelseType.OPPGAVE_TILDELT_SAKSBEHANDLER]: 'Oppgave tildelt deg',
  [OppgavehendelseType.OPPGAVE_OVERFØRT_SAKSBEHANDLER]: 'Oppgave overført deg',

  [OppgavehendelseType.OPPGAVE_TILDELT_ENHET]: 'Oppgave tildelt enhet',
  [OppgavehendelseType.OPPGAVE_OVERFØRT_ENHET]: 'Oppgave overført enhet',

  [OppgavehendelseType.NY_KOMMENTAR]: 'Ny kommentar',
} as const satisfies Record<OppgavehendelseType, string>

export const oppgavehendelseTyperNyOppgave: readonly string[] = [
  OppgavehendelseType.OPPGAVE_OPPRETTET,
  OppgavehendelseType.OPPGAVE_TILDELT_SAKSBEHANDLER,
  OppgavehendelseType.OPPGAVE_OVERFØRT_SAKSBEHANDLER,
]

export type OppgavehendelseId = `oppgavehendelse-${number}`

interface OppgavehendelseBase<Type extends OppgavehendelseType, Data extends object> extends HendelseBase<
  OppgavehendelseId,
  Type,
  Data
> {
  oppgaveId: string
}

export type OppgavehendelseOppgaveOpprettet = OppgavehendelseBase<'OPPGAVE_OPPRETTET', never>
export type OppgavehendelseOppgaveFerdigstilt = OppgavehendelseBase<'OPPGAVE_FERDIGSTILT', never>
export type OppgavehendelseOppgaveFeilregistrert = OppgavehendelseBase<'OPPGAVE_FEILREGISTRERT', never>

export type OppgavehendelseOppgaveTildeltSaksbehandler = OppgavehendelseBase<
  'OPPGAVE_TILDELT_SAKSBEHANDLER',
  { tilSaksbehandlerId: NavIdent }
>
export type OppgavehendelseOppgaveOverførtSaksbehandler = OppgavehendelseBase<
  'OPPGAVE_OVERFØRT_SAKSBEHANDLER',
  { fraSaksbehandlerId: NavIdent; tilSaksbehandlerId: NavIdent }
>

export type OppgavehendelseOppgaveTildeltEnhet = OppgavehendelseBase<
  'OPPGAVE_TILDELT_ENHET',
  { fraSaksbehandlerId: NavIdent }
>
export type OppgavehendelseOppgaveOverførtEnhet = OppgavehendelseBase<
  'OPPGAVE_OVERFØRT_ENHET',
  { fraEnhet: Enhetsnummer; tilEnhet: Enhetsnummer }
>

export type OppgavehendelseNyKommentar = OppgavehendelseBase<
  'NY_KOMMENTAR',
  {
    tekst: string
  }
>

export type Oppgavehendelse =
  | OppgavehendelseOppgaveOpprettet
  | OppgavehendelseOppgaveFerdigstilt
  | OppgavehendelseOppgaveFeilregistrert
  | OppgavehendelseOppgaveTildeltSaksbehandler
  | OppgavehendelseOppgaveOverførtSaksbehandler
  | OppgavehendelseOppgaveTildeltEnhet
  | OppgavehendelseOppgaveOverførtEnhet
  | OppgavehendelseNyKommentar

export function isOppgavehendelseOppgaveOpprettet(
  hendelse?: HendelseBase
): hendelse is OppgavehendelseOppgaveOpprettet {
  return hendelse != null && hendelse.type === OppgavehendelseType.OPPGAVE_OPPRETTET
}

export function isOppgavehendelseOppgaveFerdigstilt(
  hendelse?: HendelseBase
): hendelse is OppgavehendelseOppgaveFerdigstilt {
  return hendelse != null && hendelse.type === OppgavehendelseType.OPPGAVE_FERDIGSTILT
}

export function isOppgavehendelseOppgaveFeilregistrert(
  hendelse?: HendelseBase
): hendelse is OppgavehendelseOppgaveFeilregistrert {
  return hendelse != null && hendelse.type === OppgavehendelseType.OPPGAVE_FEILREGISTRERT
}

export function isOppgavehendelseOppgaveTildeltSaksbehandler(
  hendelse?: HendelseBase
): hendelse is OppgavehendelseOppgaveTildeltSaksbehandler {
  return hendelse != null && hendelse.type === OppgavehendelseType.OPPGAVE_TILDELT_SAKSBEHANDLER
}

export function isOppgavehendelseOppgaveOverførtSaksbehandler(
  hendelse?: HendelseBase
): hendelse is OppgavehendelseOppgaveOverførtSaksbehandler {
  return hendelse != null && hendelse.type === OppgavehendelseType.OPPGAVE_OVERFØRT_SAKSBEHANDLER
}

export function isOppgavehendelseNyOppgave(
  hendelse?: HendelseBase
): hendelse is
  | OppgavehendelseOppgaveOpprettet
  | OppgavehendelseOppgaveTildeltSaksbehandler
  | OppgavehendelseOppgaveOverførtSaksbehandler {
  return hendelse != null && oppgavehendelseTyperNyOppgave.includes(hendelse.type)
}

export function isOppgavehendelseNyKommentar(hendelse?: HendelseBase): hendelse is OppgavehendelseNyKommentar {
  return hendelse != null && hendelse.type === OppgavehendelseType.NY_KOMMENTAR
}
