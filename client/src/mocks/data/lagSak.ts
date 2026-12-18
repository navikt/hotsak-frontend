import { formatISO, subMonths } from 'date-fns'

import { BehovsmeldingType, type Innsenderbehovsmelding, ProduktkategoriType } from '../../types/BehovsmeldingTypes.ts'
import { Kilde } from '../../types/hotlibs.ts'
import {
  type Barnebrillesak,
  type Hendelse,
  Kjønn,
  type Sak,
  type Tilskuddsak,
  Saksstatus,
  SaksstatusKategori,
  Sakstype,
  StegType,
  SøknadslinjeType,
} from '../../types/types.internal.ts'
import { BehovsmeldingCase } from './BehovsmeldingStore.ts'
import { lagTilfeldigBosted } from './bosted.ts'
import { enheter } from './enheter.ts'
import {
  lagTilfeldigBrukernummer,
  lagTilfeldigDato,
  lagTilfeldigFødselsdato,
  lagTilfeldigTelefonnummer,
} from './felles.ts'
import { fødselsdatoFraFødselsnummer, kjønnFraFødselsnummer, lagTilfeldigFødselsnummer } from './fødselsnummer.ts'
import { lagTilfeldigNavn } from './navn.ts'

export type LagretSak = LagretHjelpemiddelsak | LagretBarnebrillesak
export type InsertSak = InsertHjelpemiddelsak | InsertBarnebrillesak

export function erLagretHjelpemiddelsak(sak?: LagretSak | null): sak is LagretHjelpemiddelsak {
  return sak != null && sak.sakstype !== Sakstype.BARNEBRILLER
}

export function erInsertHjelpemiddelsak(sak?: InsertSak | null): sak is InsertHjelpemiddelsak {
  return sak != null && sak.sakstype !== Sakstype.BARNEBRILLER
}

export function erLagretBarnebrillesak(sak?: LagretSak | null): sak is LagretBarnebrillesak {
  return sak != null && sak.sakstype === Sakstype.BARNEBRILLER
}

export function erInsertBarnebrillesak(sak?: InsertSak | null): sak is InsertBarnebrillesak {
  return sak != null && sak.sakstype === Sakstype.BARNEBRILLER
}

export type LagretHjelpemiddelsak = Tilskuddsak & { journalposter?: string[] }
export type InsertHjelpemiddelsak = LagretHjelpemiddelsak & { behovsmeldingCasePath: string }

export function erTilskuddRimeligeHjelpemidler(behovsmelding: Innsenderbehovsmelding): boolean {
  // Eldre mock-filer mangler produktkategorier
  const produktkategorier = behovsmelding.hjelpemidler.produktkategorier ?? []
  return produktkategorier.some(
    (produktkategori) => produktkategori.type === ProduktkategoriType.TILSKUDD_RIMELIGE_HJELPEMIDLER
  )
}

export function lagHjelpemiddelsakForBehovsmeldingCase(
  behovsmeldingCasePath: string,
  behovsmeldingCase: BehovsmeldingCase,
  kommuner: Record<string, string> = {}
): InsertHjelpemiddelsak {
  const { behovsmelding, behovsmeldingGjelder, fnrBruker, fnrInnsender, opprettet } = behovsmeldingCase
  let sakstype: Sak['sakstype']
  const { type: behovsmeldingstype, bruker, levering } = behovsmelding
  switch (behovsmeldingstype) {
    case BehovsmeldingType.BESTILLING:
      sakstype = Sakstype.BESTILLING
      break
    case BehovsmeldingType.SØKNAD:
      sakstype = Sakstype.SØKNAD
      break
    default:
      throw new Error(`Ukjent behovsmeldingstype: ${behovsmeldingstype}`)
  }
  return {
    behovsmeldingCasePath,
    sakId: behovsmeldingCase.sakId,
    sakstype,
    søknadslinjer: erTilskuddRimeligeHjelpemidler(behovsmelding)
      ? [{ id: `${behovsmeldingCase.sakId}-1`, type: SøknadslinjeType.TILSKUDD_RIMELIGE_HJELPEMIDLER }]
      : undefined,
    saksstatus: Saksstatus.AVVENTER_SAKSBEHANDLER,
    saksstatusGyldigFra: opprettet,
    statuskategori: SaksstatusKategori.ÅPEN,
    opprettet,
    søknadGjelder: behovsmeldingGjelder,
    søknadMottatt: opprettet,
    bruker: {
      fnr: fnrBruker,
      navn: bruker.navn,
      fulltNavn: `${bruker.navn.fornavn} ${bruker.navn.etternavn}`,
      fødselsdato: fødselsdatoFraFødselsnummer(fnrBruker).toISOString(),
      kommune: bruker.kommunenummer
        ? { nummer: bruker.kommunenummer, navn: kommuner[bruker.kommunenummer] }
        : undefined,
      bydel: undefined,
      kjønn: kjønnFraFødselsnummer(fnrBruker),
      telefonnummer: behovsmelding.bruker.telefon,
      brukernummer: behovsmeldingCase.brukerManglerIOebs
        ? undefined
        : (bruker.brukernummer ?? lagTilfeldigBrukernummer()),
      kontonummer: undefined,
    },
    innsender: {
      fnr: fnrInnsender,
      navn: { fornavn: 'Frank', etternavn: 'Formidler' },
      fulltNavn: 'Frank Formidler',
    },
    enhet: enheter.itAvdelingen,
    kilde: Kilde.DIGITAL_BEHOVSMELDING,
    hast: levering?.hast
      ? {
          årsaker: levering.hast.hasteårsaker,
          begrunnelse: levering.hast.hastBegrunnelse,
        }
      : undefined,
  }
}

// START Barnebrillesak

export type LagretBarnebrillesak = Omit<Barnebrillesak, 'vilkårsgrunnlag' | 'vilkårsvurdering'>
export type InsertBarnebrillesak = LagretBarnebrillesak

export function lagBarnebrillesak(sakId: string): InsertBarnebrillesak {
  const fødselsdatoBruker = lagTilfeldigFødselsdato(10)
  const opprettet = lagTilfeldigDato(new Date().getFullYear()).toISOString()
  return {
    sakId,
    sakstype: Sakstype.BARNEBRILLER,
    saksstatus: Saksstatus.AVVENTER_SAKSBEHANDLER,
    saksstatusGyldigFra: opprettet,
    statuskategori: SaksstatusKategori.ÅPEN,
    opprettet,
    søknadGjelder: 'Briller til barn',
    søknadMottatt: opprettet,
    bruker: {
      fnr: lagTilfeldigFødselsnummer(fødselsdatoBruker),
      navn: lagTilfeldigNavn(),
      fødselsdato: formatISO(fødselsdatoBruker, { representation: 'date' }),
      kommune: {
        nummer: '9999',
        navn: lagTilfeldigBosted(),
      },
      telefonnummer: lagTilfeldigTelefonnummer(),
      kontonummer: '11111111113',
    },
    innsender: {
      fnr: lagTilfeldigFødselsnummer(42),
      navn: lagTilfeldigNavn(),
    },
    enhet: enheter.oslo,
    kilde: Kilde.JOURNALPOST,
    steg: StegType.INNHENTE_FAKTA,
    journalposter: [],
  }
}

// END Barnebrillesak

/**
 * Lager mock-saker for brukeren på journalføringssaken (9006),
 * slik at "Koble til sak"-funksjonaliteten i Journalføring har data å vise.
 */
export function lagJournalføringssaker(brukerFnr: string): InsertHjelpemiddelsak[] {
  const bruker = {
    fnr: brukerFnr,
    navn: { fornavn: 'Test', etternavn: 'Bruker' },
    fulltNavn: 'Test Bruker',
    fødselsdato: '1990-01-01',
    kjønn: Kjønn.UKJENT,
    telefonnummer: '99999999',
  }
  const innsender = {
    fnr: lagTilfeldigFødselsnummer(40),
    navn: { fornavn: 'Frank', etternavn: 'Formidler' },
    fulltNavn: 'Frank Formidler',
  }

  return [
    {
      behovsmeldingCasePath: '',
      sakId: '9901',
      sakstype: Sakstype.SØKNAD,
      saksstatus: Saksstatus.AVVENTER_SAKSBEHANDLER,
      saksstatusGyldigFra: new Date().toISOString(),
      statuskategori: SaksstatusKategori.ÅPEN,
      opprettet: new Date().toISOString(),
      søknadGjelder: 'Søknad om: rullestol',
      søknadMottatt: new Date().toISOString(),
      bruker,
      innsender,
      enhet: enheter.agder,
      kilde: Kilde.DIGITAL_BEHOVSMELDING,
    },
    {
      behovsmeldingCasePath: '',
      sakId: '9902',
      sakstype: Sakstype.SØKNAD,
      saksstatus: Saksstatus.TILDELT_SAKSBEHANDLER,
      saksstatusGyldigFra: subMonths(new Date(), 2).toISOString(),
      statuskategori: SaksstatusKategori.ÅPEN,
      opprettet: subMonths(new Date(), 2).toISOString(),
      søknadGjelder: 'Søknad om: elektrisk rullestol',
      søknadMottatt: subMonths(new Date(), 2).toISOString(),
      bruker,
      innsender,
      enhet: enheter.agder,
      kilde: Kilde.DIGITAL_BEHOVSMELDING,
    },
    {
      behovsmeldingCasePath: '',
      sakId: '9903',
      sakstype: Sakstype.BESTILLING,
      saksstatus: Saksstatus.FERDIGBEHANDLET,
      saksstatusGyldigFra: subMonths(new Date(), 6).toISOString(),
      statuskategori: SaksstatusKategori.LUKKET,
      opprettet: subMonths(new Date(), 6).toISOString(),
      søknadGjelder: 'Bestilling av: krykker',
      søknadMottatt: subMonths(new Date(), 6).toISOString(),
      bruker,
      innsender,
      enhet: enheter.agder,
      kilde: Kilde.DIGITAL_BEHOVSMELDING,
    },
  ]
}

export interface LagretSakshendelse extends Hendelse {
  sakId: string
}
export type InsertSakshendelse = Omit<LagretSakshendelse, 'id'>
