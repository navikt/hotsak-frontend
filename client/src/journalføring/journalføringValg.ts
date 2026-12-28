import { addWeeks, formatISO, parseISO } from 'date-fns'

import { Målform } from '../brev/brevTyper.ts'
import { Oppgaveprioritet, Oppgavetype } from '../oppgave/oppgaveTypes.ts'
import { type Dokument, type Journalpost } from '../types/types.internal.ts'
import { normaliserDokumenttittel } from './dokumenttittelValidering.ts'
import { type JournalføringStandardverdier } from './journalføringStandardverdier.ts'
import {
  Sakstype,
  type JournalføringRequest,
  type JournalføringSaksgrunnlag,
  type JournalføringSkjemaVerdier,
  type SvartidsbrevValg,
  type TilordnetEnhet,
} from './journalføringTypes.ts'

export type Sakvalg =
  | {
      sakstype: typeof Sakstype.GENERELL_SAK
    }
  | {
      sakstype: typeof Sakstype.FAGSAK
      sakId: string
      fagsaksystem: string
    }

export const GOSYS_GENERELL_SAK: Sakvalg = {
  sakstype: Sakstype.GENERELL_SAK,
}

export function hentAnnetInnhold(dokument: Dokument): string[] {
  return dokument.logiskeVedlegg
    .map(({ tittel }) => tittel)
    .filter((tittel) => tittel.toLocaleLowerCase('nb') !== 'annen dokumentasjon')
}

export function byggDokumentPayload(
  journalpost: Journalpost,
  dokumentTitler: Record<string, string>,
  annetInnhold: Record<string, string[]>
): Pick<JournalføringRequest, 'tittel' | 'dokumenter'> {
  const tittel = normaliserDokumenttittel(
    dokumentTitler[journalpost.dokumenter[0]?.dokumentId ?? ''] ??
      journalpost.dokumenter[0]?.tittel ??
      journalpost.tittel
  )
  const dokumenter = journalpost.dokumenter.map((dok: Dokument) => ({
    dokumentId: dok.dokumentId,
    tittel: normaliserDokumenttittel(dokumentTitler[dok.dokumentId] ?? dok.tittel),
    annetInnhold: annetInnhold[dok.dokumentId] ?? hentAnnetInnhold(dok),
  }))
  return { tittel, dokumenter }
}

export function finnTildeltSaksbehandler(
  tilordnetEnhet: TilordnetEnhet,
  innloggetAnsattId: string,
  medarbeider?: string
): string | undefined {
  if (tilordnetEnhet === 'minOppgaveliste') return innloggetAnsattId
  if (tilordnetEnhet === 'medarbeidersOppgaveliste') return medarbeider
  return undefined
}

function tilISODato(dato: Date): string {
  return formatISO(dato, { representation: 'date' })
}

export function lagSkjemaverdier(
  journalpost: Journalpost,
  standardverdier: JournalføringStandardverdier,
  iDag: Date
): Partial<JournalføringSkjemaVerdier> {
  const mottattDato = parseISO(journalpost.datoOpprettet)
  return {
    tema: 'HJE',
    prioritet: Oppgaveprioritet.NORMAL,
    ...standardverdier,
    kommentar: '',
    dokumentkontroll: '',
    dokumentavvik: '',
    overstyrInnsynsregler: '',
    stønadsklassifisering: 'DA',
    stønadType: 'S',
    mottattDato: tilISODato(mottattDato),
    aktivFra: tilISODato(iDag),
    frist: tilISODato(addWeeks(mottattDato, 4)),
  }
}

export function byggSaksgrunnlag(
  verdier: JournalføringSkjemaVerdier,
  tildeltEnhet: string,
  innloggetAnsattId: string
): JournalføringSaksgrunnlag {
  return {
    tema: verdier.tema,
    prioritet: verdier.prioritet,
    oppgavetype: Oppgavetype.BEHANDLE_SAK,
    behandlingstype: verdier.behandlingstype,
    behandlingstema: verdier.behandlingstema,
    stønadsklassifisering: verdier.stønadsklassifisering,
    stønad: verdier.stønadType,
    kommentar: verdier.kommentar,
    mottattDato: verdier.mottattDato,
    aktivDato: verdier.aktivFra,
    fristDato: verdier.frist,
    tildeltEnhet,
    tildeltSaksbehandler: finnTildeltSaksbehandler(verdier.tilordnetEnhet, innloggetAnsattId, verdier.medarbeider),
    mappeId: verdier.mappeId,
  }
}

export function byggJournalføringSak(valgtSak: Sakvalg): NonNullable<JournalføringRequest['sak']> {
  if (valgtSak.sakstype === Sakstype.GENERELL_SAK) {
    return { sakstype: Sakstype.GENERELL_SAK }
  }

  return {
    sakstype: Sakstype.FAGSAK,
    fagsakId: valgtSak.sakId,
    fagsaksystem: valgtSak.fagsaksystem,
  }
}

export const STANDARD_SVARTID_UKER = 4

export function svartidsbrevKreverÅrsak(antallUker: number): boolean {
  return antallUker !== STANDARD_SVARTID_UKER
}

export function svartidsbrevManglerÅrsak({ antallUker, årsak }: SvartidsbrevValg): boolean {
  return svartidsbrevKreverÅrsak(antallUker) && !årsak.trim()
}

export function byggSvartidsbrev({ antallUker, målform, årsak }: SvartidsbrevValg) {
  return {
    antallUker: `${antallUker} ${målform === Målform.NYNORSK ? 'veker' : 'uker'}`,
    målform,
    årsak: svartidsbrevKreverÅrsak(antallUker) ? årsak.trim() : undefined,
  }
}
