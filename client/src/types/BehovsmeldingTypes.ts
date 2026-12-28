import type { Bydel, Kilde, Kommune, Kommunenummer, Personnavn, Veiadresse } from './hotlibs.ts'
import type { Kanal } from './types.internal.ts'

export interface BehovsmeldingBase {
  id: string
  type: BehovsmeldingType
  innsendingsdato: LocalDate
  innsendingstidspunkt?: Instant
  prioritet: Prioritet
  hjmBrukersFnr: string
  skjemaversjon: number
  kilde: Kilde
  isDigitalBehovsmelding: boolean
}

/**
 * Også kjent som "Digital behovsmelding".
 */
export interface Innsenderbehovsmelding extends BehovsmeldingBase {
  bruker: Bruker
  brukersituasjon: Brukersituasjon
  hjelpemidler: Hjelpemidler
  levering: Levering
  innsender: Innsender
  saksbehandlingvarsel: Varsel[]
  kilde: 'DIGITAL_BEHOVSMELDING'
  isDigitalBehovsmelding: true
}

export interface Innsender {
  roller?: Innsenderrolletype[]
  erKommunaltAnsatt?: boolean
  kurs: Godkjenningskurs[]
  sjekketUtlånsoversiktForKategorier?: string[]
}

export const Innsenderrolletype = {
  BESTILLER: 'BESTILLER',
  KOMMUNAL_FORMIDLER: 'KOMMUNAL_FORMIDLER',
  IKKE_KOMMUNAL_FORMIDLER: 'IKKE_KOMMUNAL_FORMIDLER',
} as const
export type Innsenderrolletype = Enum<typeof Innsenderrolletype>

export interface Godkjenningskurs {
  id: number
  title: string
  kilde: string
}

/**
 * "Behovsmelding" basert på journalpost, f.eks. papirsøknad eller FyllUt-SendInn-søknad.
 *
 * NB! Denne modellen brukes også for barnebriller.
 */
export interface IkkeBehovsmelding extends BehovsmeldingBase {
  kanal?: Kanal
  kilde: 'JOURNALPOST'
  isDigitalBehovsmelding: false
}

export type Behovsmelding = Innsenderbehovsmelding | IkkeBehovsmelding

export const BehovsmeldingType = {
  SØKNAD: 'SØKNAD',
  BESTILLING: 'BESTILLING',
  BYTTE: 'BYTTE',
  BRUKERPASSBYTTE: 'BRUKERPASSBYTTE',
} as const
export type BehovsmeldingType = Enum<typeof BehovsmeldingType>

export const Prioritet = {
  NORMAL: 'NORMAL',
  HAST: 'HAST',
} as const
export type Prioritet = Enum<typeof Prioritet>

export const Bruksarena = {
  EGET_HJEM: 'EGET_HJEM',
  EGET_HJEM_IKKE_AVLASTNING: 'EGET_HJEM_IKKE_AVLASTNING',
  OMSORGSBOLIG_BOFELLESKAP_SERVICEBOLIG: 'OMSORGSBOLIG_BOFELLESKAP_SERVICEBOLIG',
  BARNEHAGE: 'BARNEHAGE',
  GRUNN_ELLER_VIDEREGÅENDESKOLE: 'GRUNN_ELLER_VIDEREGÅENDESKOLE',
  GRUNN_ELLER_VIDEREGÅENDE_SKOLE: 'GRUNN_ELLER_VIDEREGÅENDE_SKOLE',
  SKOLEFRITIDSORDNING: 'SKOLEFRITIDSORDNING',
  INSTITUSJON: 'INSTITUSJON',
  INSTITUSJON_BARNEBOLIG: 'INSTITUSJON_BARNEBOLIG',
  INSTITUSJON_BARNEBOLIG_KUN_PERSONLIG_BRUK: 'INSTITUSJON_BARNEBOLIG_KUN_PERSONLIG_BRUK',
} as const
export type Bruksarena = Enum<typeof Bruksarena>

export type Bytte = {
  hmsnr: string
  serienr?: string
  hjmNavn: string
  hjmKategori: string
  årsak?: BytteÅrsak
  erTilsvarende: boolean
}

export const BytteÅrsak = {
  UTSLITT: 'UTSLITT',
  VOKST_FRA: 'VOKST_FRA',
  ENDRINGER_I_INNBYGGERS_FUNKSJON: 'ENDRINGER_I_INNBYGGERS_FUNKSJON',
  FEIL_STØRRELSE: 'FEIL_STØRRELSE',
  VURDERT_SOM_ØDELAGT_AV_LOKAL_TEKNIKER: 'VURDERT_SOM_ØDELAGT_AV_LOKAL_TEKNIKER',
} as const
export type BytteÅrsak = Enum<typeof BytteÅrsak>

export interface Levering {
  hjelpemiddelformidler: Hjelpemiddelformidler
  oppfølgingsansvarlig?: Oppfølgingsansvarlig
  annenOppfølgingsansvarlig?: AnnenOppfølgingsansvarlig
  utleveringsmåte?: Utleveringsmåte
  annenUtleveringsadresse?: Veiadresse
  annenUtleveringskommune?: Kommune
  annenUtleveringsbydel?: Bydel
  annenUtleveringMottaker?: string
  utleveringKontaktperson?: Kontaktperson
  annenKontaktperson?: AnnenKontaktperson
  utleveringMerknad?: string
  hast?: Hast
  automatiskUtledetTilleggsinfo: LeveringTilleggsinfo[]
}

export const Oppfølgingsansvarlig = {
  HJELPEMIDDELFORMIDLER: 'HJELPEMIDDELFORMIDLER',
  ANNEN_OPPFØLGINGSANSVARLIG: 'ANNEN_OPPFØLGINGSANSVARLIG',
} as const
export type Oppfølgingsansvarlig = Enum<typeof Oppfølgingsansvarlig>

export const Kontaktperson = {
  HJELPEMIDDELBRUKER: 'HJELPEMIDDELBRUKER',
  HJELPEMIDDELFORMIDLER: 'HJELPEMIDDELFORMIDLER',
  ANNEN_KONTAKTPERSON: 'ANNEN_KONTAKTPERSON',
} as const
export type Kontaktperson = Enum<typeof Kontaktperson>

export interface Hjelpemiddelformidler {
  navn: Personnavn
  arbeidssted: string
  stilling: string
  telefon: string
  adresse: Veiadresse
  epost: string
  treffesEnklest: string
  kommunenavn?: string
  kommunenummer?: string
}

export const Utleveringsmåte = {
  FOLKEREGISTRERT_ADRESSE: 'FOLKEREGISTRERT_ADRESSE',
  ANNEN_BRUKSADRESSE: 'ANNEN_BRUKSADRESSE',
  HJELPEMIDDELSENTRALEN: 'HJELPEMIDDELSENTRALEN',
} as const
export type Utleveringsmåte = Enum<typeof Utleveringsmåte>

export interface AnnenOppfølgingsansvarlig {
  navn: Personnavn
  arbeidssted: string
  stilling: string
  telefon: string
  ansvarFor: string
  epost?: string
  erGjortOppmerksomPåOpplæringsansvar?: boolean
  godkjenningskursResultat?: GodkjenningskursSjekk[]
}

export interface GodkjenningskursSjekk {
  kursId: number
  tittel: string
  gjennomført: boolean
}

export interface AnnenKontaktperson {
  navn: Personnavn
  telefon: string
}

export const LeveringTilleggsinfo = {
  UTLEVERING_KALENDERAPP: 'UTLEVERING_KALENDERAPP',
  ALLE_HJELPEMIDLER_ER_UTLEVERT: 'ALLE_HJELPEMIDLER_ER_UTLEVERT',
} as const
export type LeveringTilleggsinfo = Enum<typeof LeveringTilleggsinfo>

export interface Hast {
  hasteårsaker: Hasteårsak[]
  hastBegrunnelse?: string
}

export const Hasteårsak = {
  UTVIKLING_AV_TRYKKSÅR: 'UTVIKLING_AV_TRYKKSÅR',
  TERMINALPLEIE: 'TERMINALPLEIE',
  UTSKRIVING_FRA_SYKEHUS_SOM_IKKE_KAN_PLANLEGGES: 'UTSKRIVING_FRA_SYKEHUS_SOM_IKKE_KAN_PLANLEGGES',
  UTSKRIVING_FRA_SYKEHUS_SOM_IKKE_KAN_PLANLEGGES_V2: 'UTSKRIVING_FRA_SYKEHUS_SOM_IKKE_KAN_PLANLEGGES_V2',
  UTSKRIVING_FRA_SYKEHUS_SOM_IKKE_KAN_PLANLEGGES_V3: 'UTSKRIVING_FRA_SYKEHUS_SOM_IKKE_KAN_PLANLEGGES_V3',
  RASK_FORVERRING_AV_ALVORLIG_DIAGNOSE: 'RASK_FORVERRING_AV_ALVORLIG_DIAGNOSE',
  ANNET: 'ANNET',
} as const
export type Hasteårsak = Enum<typeof Hasteårsak>

export interface Bruker {
  fnr: string
  navn: Personnavn
  signaturtype: Signaturtype
  telefon?: string
  veiadresse?: Veiadresse
  kommunenummer?: Kommunenummer
  brukernummer?: string
  kilde?: Brukerkilde
  legacyopplysninger: EnkelOpplysning[]
}

export const Signaturtype = {
  BRUKER_BEKREFTER: 'BRUKER_BEKREFTER',
  FULLMAKT: 'FULLMAKT',
  FRITAK_FRA_FULLMAKT: 'FRITAK_FRA_FULLMAKT',
  IKKE_INNHENTET_FORDI_BYTTE: 'IKKE_INNHENTET_FORDI_BYTTE',
  IKKE_INNHENTET_FORDI_BRUKERPASSBYTTE: 'IKKE_INNHENTET_FORDI_BRUKERPASSBYTTE',
  IKKE_INNHENTET_FORDI_KUN_TILBEHØR: 'IKKE_INNHENTET_FORDI_KUN_TILBEHØR',
  IKKE_INNHENTET_FORDI_KUN_TILBEHØR_V2: 'IKKE_INNHENTET_FORDI_KUN_TILBEHØR_V2', // Med bekreftelse fra formidler om at innbygger er kjent med at tilbehøret meldes behov om
  IKKE_INNHENTET_FORDI_KUN_TILBEHØR_V3: 'IKKE_INNHENTET_FORDI_KUN_TILBEHØR_V3',
} as const
export type Signaturtype = Enum<typeof Signaturtype>

export const Brukerkilde = {
  PDL: 'PDL',
  FORMIDLER: 'FORMIDLER',
} as const
export type Brukerkilde = Enum<typeof Brukerkilde>

export interface Brukersituasjon {
  vilkår: Vilkår[]
  funksjonsnedsettelser: Funksjonsnedsettelse[]
  funksjonsbeskrivelse?: Funksjonsbeskrivelse
}

export interface Funksjonsbeskrivelse {
  innbyggersVarigeFunksjonsnedsettelse: InnbyggersVarigeFunksjonsnedsettelse
  diagnose?: string
  beskrivelse: string
}

export const InnbyggersVarigeFunksjonsnedsettelse = {
  ALDERDOMSSVEKKELSE: 'ALDERDOMSSVEKKELSE',
  ANNEN_VARIG_DIAGNOSE: 'ANNEN_VARIG_DIAGNOSE',
  ANNEN_DIAGNOSE: 'ANNEN_DIAGNOSE',
  UAVKLART: 'UAVKLART',
  UAVKLART_V2: 'UAVKLART_V2',
} as const
export type InnbyggersVarigeFunksjonsnedsettelse = Enum<typeof InnbyggersVarigeFunksjonsnedsettelse>

export const Funksjonsnedsettelse = {
  BEVEGELSE: 'BEVEGELSE',
  HØRSEL: 'HØRSEL',
  KOGNISJON: 'KOGNISJON',
  SYN: 'SYN',
  KOMMUNIKASJON: 'KOMMUNIKASJON',
} as const
export type Funksjonsnedsettelse = Enum<typeof Funksjonsnedsettelse>

export const BrukersituasjonVilkår = {
  NEDSATT_FUNKSJON: 'NEDSATT_FUNKSJON',
  STØRRE_BEHOV: 'STØRRE_BEHOV',
  PRAKTISKE_PROBLEM: 'PRAKTISKE_PROBLEM',
  PRAKTISKE_PROBLEMER_I_DAGLIGLIVET_V1: 'PRAKTISKE_PROBLEMER_I_DAGLIGLIVET_V1',
  VESENTLIG_OG_VARIG_NEDSATT_FUNKSJONSEVNE_V1: 'VESENTLIG_OG_VARIG_NEDSATT_FUNKSJONSEVNE_V1',
  KAN_IKKE_LØSES_MED_ENKLERE_HJELPEMIDLER_V1: 'KAN_IKKE_LØSES_MED_ENKLERE_HJELPEMIDLER_V1',
  I_STAND_TIL_Å_BRUKE_HJELPEMIDLENE_V1: 'I_STAND_TIL_Å_BRUKE_HJELPEMIDLENE_V1',
  I_STAND_TIL_Å_BRUKE_HJELPEMIDLENE_V2: 'I_STAND_TIL_Å_BRUKE_HJELPEMIDLENE_V2',
} as const
export type BrukersituasjonVilkår = Enum<typeof BrukersituasjonVilkår>

export interface Vilkår {
  vilkårtype: BrukersituasjonVilkår
  tekst: LokalisertTekst
}

export interface Hjelpemidler {
  hjelpemidler: Hjelpemiddel[]
  tilbehør: Tilbehør[]
  produktkategorier: Produktkategori[]
  totaltAntall: number
}

export interface Produktkategori {
  id: string
  type: ProduktkategoriType
  navn: string
  antall: number
  delkontrakttittel: string
  bruksarenaer: Bruksarena[]
  opplysninger: Opplysning[]
  hjelpemidler?: ProduktlisteItem[]
  tilbehør?: ProduktlisteItem[]
}

export const ProduktkategoriType = {
  LYDOVERFØRINGSANLEGG: 'LYDOVERFØRINGSANLEGG',
  DØRAUTOMATIKK: 'DØRAUTOMATIKK',
  STELLEBORD_VEGGMONTERT: 'STELLEBORD_VEGGMONTERT',
  KROPPSTØRKER: 'KROPPSTØRKER',
  SPYL_OG_TØRKEFUNKSJON: 'SPYL_OG_TØRKEFUNKSJON',
  TILSKUDD_RIMELIGE_HJELPEMIDLER: 'TILSKUDD_RIMELIGE_HJELPEMIDLER',
  BADEKAR: 'BADEKAR',
  STASJONÆR_RAMPE: 'STASJONÆR_RAMPE',
} as const
export type ProduktkategoriType = Enum<typeof ProduktkategoriType>

export interface ProduktlisteItem {
  hmsArtNr: string
  navn: string
  antall: number
  opplysninger: Opplysning[]
}

export interface Hjelpemiddel {
  hjelpemiddelId: string
  antall: number
  produkt: HjelpemiddelProdukt
  tilbehør: Tilbehør[]
  bytter: Bytte[]
  bruksarenaer: Bruksarena[]
  utlevertinfo: Utlevertinfo
  opplysninger: Opplysning[]
  varsler: Varsel[]
  saksbehandlingvarsel?: Varsel[]
}

export interface HjelpemiddelProdukt {
  hmsArtNr: string
  artikkelnavn: string
  iso8: string
  iso8Tittel: string
  /**
   * Tom streng for saker sendt inn før ca. 2026-01-09.
   */
  iso8KortTittel: string
  rangering?: number
  delkontrakttittel: string
  sortimentkategori: string // fra digithot-sortiment
  delkontraktId?: string
}

export interface Tilbehør {
  hmsArtNr: string
  tilbehørId?: string
  navn: string
  iso6?: string
  antall: number
  opplysninger?: Opplysning[]
  begrunnelse?: string
  fritakFraBegrunnelseÅrsak?: FritakFraBegrunnelseÅrsak
  saksbehandlingvarsel?: Varsel[]
}

export const FritakFraBegrunnelseÅrsak = {
  ER_PÅ_BESTILLINGSORDNING: 'ER_PÅ_BESTILLINGSORDNING',
  ER_SELVFORKLARENDE_TILBEHØR: 'ER_SELVFORKLARENDE_TILBEHØR',
  IKKE_I_PILOT: 'IKKE_I_PILOT',
} as const
export type FritakFraBegrunnelseÅrsak = Enum<typeof FritakFraBegrunnelseÅrsak>

export interface Utlevertinfo {
  alleredeUtlevertFraHjelpemiddelsentralen: boolean
  utleverttype?: UtlevertType
  overførtFraBruker?: string
  annenKommentar?: string
}

export const UtlevertType = {
  FREMSKUTT_LAGER: 'FREMSKUTT_LAGER',
  KORTTIDSLÅN: 'KORTTIDSLÅN',
  OVERFØRT: 'OVERFØRT',
  ANNET: 'ANNET',
} as const
export type UtlevertType = Enum<typeof UtlevertType>

export const OpplysningId = {
  LAVERE_RANGERING_BEGRUNNELSE: 'LAVERE_RANGERING_BEGRUNNELSE',
  TILSKUDD_RIMELIGE_HJELPEMIDLER_UTBETALES_TIL: 'TILSKUDD_RIMELIGE_HJELPEMIDLER_UTBETALES_TIL',
  TILSKUDD_RIMELIGE_HJELPEMIDLER_MOTTAKER_FORNAVN: 'TILSKUDD_RIMELIGE_HJELPEMIDLER_MOTTAKER_FORNAVN',
  TILSKUDD_RIMELIGE_HJELPEMIDLER_MOTTAKER_ETTERNAVN: 'TILSKUDD_RIMELIGE_HJELPEMIDLER_MOTTAKER_ETTERNAVN',
  TILSKUDD_RIMELIGE_HJELPEMIDLER_MOTTAKER_FNR: 'TILSKUDD_RIMELIGE_HJELPEMIDLER_MOTTAKER_FNR',
} as const
export type OpplysningId = Enum<typeof OpplysningId>

export interface Opplysning {
  ledetekst: LokalisertTekst
  innhold: Tekst[]
  /**
   * Mangler i eldre behovsmeldinger. Da er innholdstype LISTE hvis innhold har flere elementer, ellers TEKST.
   */
  innholdstype?: OpplysningInnholdstype
  key?: OpplysningKey
}

export const OpplysningInnholdstype = {
  TEKST: 'TEKST',
  LISTE: 'LISTE',
  NØKKEL_VERDI: 'NØKKEL_VERDI',
} as const
export type OpplysningInnholdstype = Enum<typeof OpplysningInnholdstype>

export interface OpplysningKey {
  id: OpplysningId | string
  versjon: number
}

export interface EnkelOpplysning {
  ledetekst: LokalisertTekst
  innhold: LokalisertTekst
}

export interface Varsel {
  tekst: LokalisertTekst
  type: Varseltype
}

export const Varseltype = {
  INFO: 'INFO',
  WARNING: 'WARNING',
} as const
export type Varseltype = Enum<typeof Varseltype>

export interface LokalisertTekst {
  nb: string
  nn: string
}

export interface Tekst {
  fritekst?: string
  forhåndsdefinertTekst?: LokalisertTekst
  begrepsforklaring?: LokalisertTekst
  /**
   * Brukes bare ved innholdstype NØKKEL_VERDI.
   */
  ledetekst?: LokalisertTekst
}
