import type { Fagsaksystem } from '../kodeverk/kodeverkTypes'
import type { FødselsnummerOgNavn, KodeTerm } from '../types/core'

export interface Journalpost {
  journalpostId: string
  journalposttype?: Journalposttype
  journalstatus?: Journalstatus
  journalpostOpprettetTid: Instant
  datoJournalført?: Instant
  tittel?: string
  tema?: KodeTerm
  behandlingstema?: KodeTerm
  kanal: KodeTerm // optional i backend
  innsender: FødselsnummerOgNavn // optional i backend
  bruker?: FødselsnummerOgNavn
  /** Settes kun hvis journalposten er tilknyttet en Hotsak-sak. */
  sakId?: string
  sak?: JournalpostSak | null
  dokumenter: JournalpostDokument[]
  innsynsregel: KodeTerm
  fnrInnsender: string // optional i backend
  fnrBruker: string // optional i backend
}

export interface JournalpostDokument {
  journalpostId: string
  dokumentId: string
  brevkode?: string
  tittel: string // optional i backend
  logiskeVedlegg: LogiskVedlegg[]
}

export interface LogiskVedlegg {
  vedleggId: string
  tittel: string // optional i backend
}

export interface JournalpostSak {
  fagsakId?: string | null
  fagsaksystem?: 'HJELPEMIDLER' | string | null
  datoOpprettet?: Instant | null
}

export const Journalposttype = {
  /** @deprecated */
  I: 'I',
  INNGÅENDE: 'INNGÅENDE',
  /** @deprecated */
  U: 'U',
  UTGÅENDE: 'UTGÅENDE',
  /** @deprecated */
  N: 'N',
  NOTAT: 'NOTAT',
} as const
export type Journalposttype = Enum<typeof Journalposttype>

export const Journalstatus = {
  MOTTATT: 'MOTTATT',
  /** @deprecated */
  JOURNALFOERT: 'JOURNALFOERT',
  JOURNALFØRT: 'JOURNALFØRT',
  FERDIGSTILT: 'FERDIGSTILT',
  EKSPEDERT: 'EKSPEDERT',
  UNDER_ARBEID: 'UNDER_ARBEID',
  FEILREGISTRERT: 'FEILREGISTRERT',
  /** @deprecated */
  UTGAAR: 'UTGAAR',
  UTGÅR: 'UTGÅR',
  AVBRUTT: 'AVBRUTT',
  UKJENT_BRUKER: 'UKJENT_BRUKER',
  RESERVERT: 'RESERVERT',
  OPPLASTING_DOKUMENT: 'OPPLASTING_DOKUMENT',
  UKJENT: 'UKJENT',
} as const
export type Journalstatus = Enum<typeof Journalstatus>
