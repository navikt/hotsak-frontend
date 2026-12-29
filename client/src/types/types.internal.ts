import type { JournalpostDokument, Journalposttype } from '../dokument/dokumentTypes.ts'
import type { Ansatt } from '../tilgang/Ansatt.ts'
import type { Bydel, Enhet, HarPersonnavn, Kilde, Kommune, Personnavn } from './hotlibs.ts'

// todo -> fjern og importer direkte
export type { JournalpostDokument as Dokument, Journalpost } from '../dokument/dokumentTypes.ts'

export interface SakResponse<T extends SakBase> {
  data: T
  tilganger: Tilgang
}

export type Tilgang = {
  [key in TilgangType]: TilgangResultat
}

export const TilgangType = {
  KAN_BEHANDLE_SAK: 'KAN_BEHANDLE_SAK',
  KAN_GODKJENNE_VEDTAK: 'KAN_GODKJENNE_VEDTAK',
  KAN_HENLEGGE_SAK: 'KAN_HENLEGGE_SAK',
} as const
export type TilgangType = Enum<typeof TilgangType>

export const TilgangResultat = {
  TILLAT: 'TILLAT',
  NEKT: 'NEKT',
} as const
export type TilgangResultat = Enum<typeof TilgangResultat>

export interface SakBase {
  sakId: string
  sakstype: Sakstype
  saksstatus: Saksstatus
  saksstatusGyldigFra: string
  statuskategori: SaksstatusKategori
  opprettet: string
  søknadGjelder: string
  søknadMottatt: string
  bruker: Bruker
  innsender: Innsender
  enhet: Enhet
  vedtak?: VedtakType
  kilde: Kilde
  kanal?: Kanal
}

/**
 * Sak for digital behovsmeldig pt.
 */
export interface Sak extends SakBase {
  sakstype: typeof Sakstype.BESTILLING | typeof Sakstype.SØKNAD
  søknadslinjer?: Søknadslinje[]
  hast?: Hast
}

export interface Tilskuddsak extends Sak {
  totrinnskontroll?: Totrinnskontroll
}

export interface Søknadslinje {
  id: string
  type: SøknadslinjeType
}

export const SøknadslinjeType = {
  HJELPEMIDDEL: 'HJELPEMIDDEL',
  TILBEHØR: 'TILBEHØR',
  TILSKUDD_RIMELIGE_HJELPEMIDLER: 'TILSKUDD_RIMELIGE_HJELPEMIDLER',
} as const
export type SøknadslinjeType = Enum<typeof SøknadslinjeType>

export interface Barnebrillesak extends SakBase {
  sakstype: typeof Sakstype.BARNEBRILLER
  steg: StegType
  vilkårsgrunnlag?: Vilkårsgrunnlag
  vilkårsvurdering?: Vilkårsvurdering
  journalposter: string[]
  utbetalingsmottaker?: Utbetalingsmottaker
  totrinnskontroll?: Totrinnskontroll
  kilde: 'JOURNALPOST'
}

export interface Hast {
  årsaker: Hasteårsak[]
  begrunnelse?: string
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

export interface Totrinnskontroll {
  saksbehandler: Saksbehandler
  godkjenner?: Saksbehandler
  resultat?: TotrinnskontrollVurdering
  begrunnelse?: string
  opprettet?: string
  godkjent?: string
}

export interface Vilkårsvurdering {
  id: string
  sakId: string
  opprettet: string
  resultat: VilkårsResultat
  data?: Satsberegning
  vilkår: Vilkår[]
}

export interface Satsberegning {
  sats: SatsType
  satsBeløp: number
  satsBeskrivelse: string
  beløp: string
}

export interface Vilkår extends Vurdering {
  id: string
  vilkårId: string
  beskrivelse: string
  maskinellVurdering?: Vurdering
  manuellVurdering?: Vurdering
  lovReferanse?: string
  lovdataLenke?: string
  grunnlag: Record<string, string | number>
}

export interface Grunnlag {
  bestillingsdato?: string
  eksisterendeVedtakDato?: string
  barnetsAlder?: string
  datoOrdningenStartet?: string
  seksMånederSiden?: string
}

export interface GrunnlagMetadata {
  etikett: string
  lagtInnAvSaksbehandler: boolean
  beskrivelse: string
  transform?(verdi: string | number): string | number
}

export type GrunnlagType = keyof Grunnlag

export const VilkårsResultat = {
  JA: 'JA',
  NEI: 'NEI',
  KANSKJE: 'KANSKJE',
  OPPLYSNINGER_MANGLER: 'OPPLYSNINGER_MANGLER',
} as const
export type VilkårsResultat = Enum<typeof VilkårsResultat>

export interface RegistrerSøknadData {
  målform: MålformType
  brilleseddel: Brilleseddel
  bestillingsdato: Date
  bestiltHosOptiker: VurderingData
  komplettBrille: VurderingData
  kjøptBrille: KjøptBrille
}

export interface KjøptBrille {
  vilkårOppfylt?: VilkårsResultat | ''
  brillepris: string
}

export interface Brillegrunnlag {
  brilleseddel: Brilleseddel
  bestillingsdato: Date
  brillepris: string
  bestiltHosOptiker: Vurdering
  komplettBrille: Vurdering
}

export interface VurderingData {
  vilkårOppfylt?: VilkårsResultat | ''
  begrunnelse?: string
}

export interface Vurdering {
  vilkårOppfylt?: VilkårsResultat
  begrunnelse?: string
}

export interface OppdaterVilkårData {
  resultatSaksbehandler: VilkårsResultat | ''
  begrunnelseSaksbehandler: string
}

export interface TotrinnskontrollData {
  resultat: TotrinnskontrollVurdering | ''
  begrunnelse?: string
}

export const TotrinnskontrollVurdering = {
  GODKJENT: 'GODKJENT',
  RETURNERT: 'RETURNERT',
} as const
export type TotrinnskontrollVurdering = Enum<typeof TotrinnskontrollVurdering>

export interface OppdaterVilkårRequest {
  resultatSaksbehandler: VilkårsResultat
  begrunnelseSaksbehandler: string
}

export interface KontonummerRequest {
  fnr: string
  sakId: string
}

export interface KontonummerResponse {
  fnr?: string
  navn?: string
  kontonummer?: string
}

export type Utbetalingsmottaker = KontonummerResponse

export interface LøpenummerResponse {
  sakId?: string
}

export interface VurderVilkårRequest {
  sakId: string | number
  sakstype: Sakstype
  målform: MålformType
  data: {
    brilleseddel?: Brilleseddel
    bestillingsdato?: string
    brillepris?: string
    bestiltHosOptiker: VurderingData
    komplettBrille: VurderingData
    kjøptBrille?: VurderingData
  }
}

export type Vilkårsgrunnlag = VurderVilkårRequest

export const MålformType = {
  BOKMÅL: 'BOKMÅL',
  NYNORSK: 'NYNORSK',
} as const
export type MålformType = Enum<typeof MålformType>

export type Diopter = string | number

export interface Brilleseddel {
  høyreSfære: Diopter
  høyreSylinder: Diopter
  venstreSfære: Diopter
  venstreSylinder: Diopter
  bestillingsdato?: string
}

export const StegType = {
  INNHENTE_FAKTA: 'INNHENTE_FAKTA',
  VURDERE_VILKÅR: 'VURDERE_VILKÅR',
  FATTE_VEDTAK: 'FATTE_VEDTAK',
  GODKJENNE: 'GODKJENNE',
  REVURDERE: 'REVURDERE',
  FERDIG_BEHANDLET: 'FERDIG_BEHANDLET',
} as const
export type StegType = Enum<typeof StegType>

export const StepType = {
  REGISTRER: 1,
  VILKÅR: 2,
  FATTE_VEDTAK: 3,
} as const
export type StepType = Enum<typeof StepType>

export interface BeregnSatsResponse {
  sats: SatsType
  satsBeskrivelse: string
  satsBeløp: number
}

export type BeregnSatsRequest = Brilleseddel

export const SatsType = {
  SATS_1: 'SATS_1',
  SATS_2: 'SATS_2',
  SATS_3: 'SATS_3',
  SATS_4: 'SATS_4',
  SATS_5: 'SATS_5',
  INGEN: 'INGEN',
} as const
export type SatsType = Enum<typeof SatsType>

export interface AdressebeskyttelseOgSkjerming {
  gradering?: Adressebeskyttelse[]
  skjermet: boolean
}

export interface Innsender extends HarPersonnavn {
  fnr: string
  fulltNavn?: string
}

export interface Bruker extends HarPersonnavn {
  fnr: string
  fulltNavn?: string
  fødselsdato: string
  kommune?: Kommune
  bydel?: Bydel
  kjønn?: Kjønn
  telefonnummer?: string
  brukernummer?: string
  kontonummer?: string
}

export const Adressebeskyttelse = {
  FORTROLIG: 'FORTROLIG',
  STRENGT_FORTROLIG: 'STRENGT_FORTROLIG',
  STRENGT_FORTROLIG_UTLAND: 'STRENGT_FORTROLIG_UTLAND',
  UGRADERT: 'UGRADERT',
} as const
export type Adressebeskyttelse = Enum<typeof Adressebeskyttelse>

export const AdressebeskyttelseAlert = {
  [Adressebeskyttelse.FORTROLIG]: 'Fortrolig adresse',
  [Adressebeskyttelse.STRENGT_FORTROLIG]: 'Strengt fortrolig adresse',
  [Adressebeskyttelse.STRENGT_FORTROLIG_UTLAND]: 'Strengt fortrolig adresse utland',
}

export const VedtaksgrunnlagType = {
  UTLAANSHISTORIKK: 'UTLAANSHISTORIKK',
  HØREAPPARATVEDTAK: 'HØREAPPARATVEDTAK',
} as const
export type VedtaksgrunnlagType = Enum<typeof VedtaksgrunnlagType>

export interface VedtaksgrunnlagBase {
  type: VedtaksgrunnlagType
}

export interface VedtaksgrunnlagUtlånsoversikt extends VedtaksgrunnlagBase {
  type: typeof VedtaksgrunnlagType.UTLAANSHISTORIKK
  data?: HjelpemiddelArtikkel[]
}

export interface VedtaksgrunnlagHøreapparatvedtak extends VedtaksgrunnlagBase {
  type: typeof VedtaksgrunnlagType.HØREAPPARATVEDTAK
  data?: HøreapparatVedtak
}

export interface HøreapparatVedtak {
  harVedtak: boolean
  vedtaksdato?: string
}

export interface Hendelse {
  id: string
  hendelse: string
  opprettet: string
  bruker?: string
  detaljer?: string
  lenke?: SakshistorikkLenke
  mottakere?: SakshistorikkMottaker[]
}

export interface SakshistorikkLenke {
  tittel: string
  lenke: string
  type: SakshistorikkLenkeType
}

export interface SakshistorikkMottaker {
  mottakertype: Mottaker
  navn?: string
  kanal?: Brevkanal
  kanalnavn?: string
  adresse?: string
  dokumentÅpnet?: boolean
  dokumentÅpnetTidspunkt?: Instant
}

export const Brevkanal = {
  ALTINN: 'ALTINN',
  EESSI: 'EESSI',
  EIA: 'EIA',
  EKST_OPPS: 'EKST_OPPS',
  LOKAL_UTSKRIFT: 'LOKAL_UTSKRIFT',
  NAV_NO: 'NAV_NO',
  SENTRAL_UTSKRIFT: 'SENTRAL_UTSKRIFT',
  SDP: 'SDP',
  SKAN_NETS: 'SKAN_NETS',
  SKAN_PEN: 'SKAN_PEN',
  SKAN_IM: 'SKAN_IM',
  TRYGDERETTEN: 'TRYGDERETTEN',
  HELSENETTET: 'HELSENETTET',
  INGEN_DISTRIBUSJON: 'INGEN_DISTRIBUSJON',
  NAV_NO_UINNLOGGET: 'NAV_NO_UINNLOGGET',
  INNSENDT_NAV_ANSATT: 'INNSENDT_NAV_ANSATT',
  NAV_NO_CHAT: 'NAV_NO_CHAT',
  NAV_NO_UTEN_VARSLING: 'NAV_NO_UTEN_VARSLING',
  DPVT: 'DPVT',
  DPO: 'DPO',
  E_POST: 'E_POST',
  ALTINN_INNBOKS: 'ALTINN_INNBOKS',
  HR_SYSTEM_API: 'HR_SYSTEM_API',
  UKJENT: 'UKJENT',
} as const
export type Brevkanal = Enum<typeof Brevkanal>

export const SakshistorikkLenkeType = {
  BREV: 'BREV',
} as const
export type SakshistorikkLenkeType = Enum<typeof SakshistorikkLenkeType>

export interface Varsel {
  tittel: string
  beskrivelse: string[]
}

export interface BrevTekst {
  sakId: string
  målform: MålformType
  data: { dokumenttittel?: string; brevtekst?: string; value?: [{ children?: [{ text?: string }] }] }
  brevtype: string
  ferdigstilt?: boolean
}

export interface HjelpemiddelArtikkel {
  antall: number
  antallEnhet: string
  isoKode: string
  isoKategori: string
  beskrivelse: string
  hmsnr: string
  serieNr?: string
  datoUtsendelse: string
  ordrenummer?: string
  status: string
  grunndataBeriket: boolean
  grunndataProduktNavn?: string
  grunndataBeskrivelse?: string
  grunndataKategori?: string
  grunndataBilde?: string
  grunndataKategoriKortnavn?: string
  hjelpemiddeldatabasenURL?: string
}

export interface VedtakType {
  vedtaksdato: string
  vedtaksstatus: VedtakStatusType
  saksbehandlerId: string
  saksbehandlerNavn: string
  søknadId: string
  vedtaksgrunnlag?: VedtaksgrunnlagBase[]
}

export const FritakFraBegrunnelseÅrsak = {
  ER_PÅ_BESTILLINGSORDNING: 'ER_PÅ_BESTILLINGSORDNING',
  IKKE_I_PILOT: 'IKKE_I_PILOT',
  ER_SELVFORKLARENDE_TILBEHØR: 'ER_SELVFORKLARENDE_TILBEHØR',
} as const
export type FritakFraBegrunnelseÅrsak = Enum<typeof FritakFraBegrunnelseÅrsak>

export const Kanal = {
  NAV_NO: 'NAV_NO',
  SKAN_IM: 'SKAN_IM',
} as const
export type Kanal = Enum<typeof Kanal>

export const Brevkode = {
  INNHENTE_OPPLYSNINGER_BARNEBRILLER: 'innhente_opplysninger_barnebriller',
} as const
export type Brevkode = Enum<typeof Brevkode>

export interface Saksdokument extends JournalpostDokument {
  sakId: string
  type: Journalposttype
  saksbehandler: Saksbehandler
  opprettet: string
  originalTekst?: SaksdokumentOriginalTekst
}

export interface SaksdokumentOriginalTekst {
  dokumenttittel: string
  brevtekst: string
}

export interface Saksbehandler extends Ansatt {}

export const Sakstype = {
  BARNEBRILLER: 'BARNEBRILLER',
  BESTILLING: 'BESTILLING',
  SØKNAD: 'SØKNAD',
} as const
export type Sakstype = Enum<typeof Sakstype>

export const Saksstatus = {
  MOTTATT: 'MOTTATT',

  UNDER_BEHANDLING: 'UNDER_BEHANDLING',

  AVVENTER_SAKSBEHANDLER: 'AVVENTER_SAKSBEHANDLER',
  TILDELT_SAKSBEHANDLER: 'TILDELT_SAKSBEHANDLER',

  AVVENTER_GODKJENNER: 'AVVENTER_GODKJENNER',
  TILDELT_GODKJENNER: 'TILDELT_GODKJENNER',

  AVVENTER_DOKUMENTASJON: 'AVVENTER_DOKUMENTASJON',

  FERDIGBEHANDLET: 'FERDIGBEHANDLET',
  OVERFØRT_GOSYS: 'OVERFØRT_GOSYS',
  ANNULLERT: 'ANNULLERT',
} as const
export type Saksstatus = Enum<typeof Saksstatus>

/**
 * NB! Heter Saksstatus.Statuskategori i backend.
 */
export const SaksstatusKategori = {
  PÅ_VENT: 'PÅ_VENT',
  ÅPEN: 'ÅPEN',
  LUKKET: 'LUKKET',
} as const
export type SaksstatusKategori = Enum<typeof SaksstatusKategori>

export const SaksstatusLabel = new Map<Saksstatus, string>([
  [Saksstatus.MOTTATT, 'Mottatt'],
  [Saksstatus.UNDER_BEHANDLING, 'Under behandling'],
  [Saksstatus.AVVENTER_SAKSBEHANDLER, 'Til behandling'],
  [Saksstatus.TILDELT_SAKSBEHANDLER, 'Under behandling'],
  [Saksstatus.AVVENTER_GODKJENNER, 'Til godkjenning'],
  [Saksstatus.TILDELT_GODKJENNER, 'Under godkjenning'],
  [Saksstatus.AVVENTER_DOKUMENTASJON, 'Avventer opplysninger'],
  [Saksstatus.FERDIGBEHANDLET, 'Ferdigbehandlet'],
  [Saksstatus.OVERFØRT_GOSYS, 'Overført til Gosys'],
  [Saksstatus.ANNULLERT, 'Annullert'],
])

export const VedtakStatusType = {
  INNVILGET: 'INNVILGET',
  AVSLÅTT: 'AVSLÅTT',
  DELVIS_INNVILGET: 'DELVIS_INNVILGET',
} as const
export type VedtakStatusType = Enum<typeof VedtakStatusType>

export const VedtakStatusLabel = new Map<VedtakStatusType, string>([
  [VedtakStatusType.INNVILGET, 'Innvilget'],
  [VedtakStatusType.AVSLÅTT, 'Avslått'],
  [VedtakStatusType.DELVIS_INNVILGET, 'Delvis innvilget'],
])

export const Kjønn = {
  MANN: 'MANN',
  KVINNE: 'KVINNE',
  UKJENT: 'UKJENT',
} as const
export type Kjønn = Enum<typeof Kjønn>

export interface Produkt {
  hmsArtNr: string
  artikkelnavn: string
  isotittel: string
  leverandør?: string
  produktUrl: string
  produktbildeUri?: string
  delkontrakter: Delkontrakt[]
}

export interface Delkontrakt {
  rangering: number
  posttittel?: string
}

export const OmrådeFilter = {
  ALLE: 'ALLE',
  BEVEGELSE: 'BEVEGELSE',
  HØRSEL: 'HØRSEL',
  KOGNISJON: 'KOGNISJON',
  SYN: 'SYN',
  KOMMUNIKASJON: 'KOMMUNIKASJON',
} as const
export type OmrådeFilter = Enum<typeof OmrådeFilter>

export const OmrådeFilterLabel = new Map<string, string>([
  [OmrådeFilter.ALLE, 'Alle'],
  [OmrådeFilter.BEVEGELSE, 'Bevegelse'],
  [OmrådeFilter.HØRSEL, 'Hørsel'],
  [OmrådeFilter.KOGNISJON, 'Kognisjon'],
  [OmrådeFilter.SYN, 'Syn'],
])

export const HøyrekolonneTabs = {
  SAKSHISTORIKK: 'SAKSHISTORIKK',
  HJELPEMIDDELOVERSIKT: 'HJELPEMIDDELOVERSIKT',
  NOTATER: 'NOTATER',
  TOTRINNSKONTROLL: 'TOTRINNSKONTROLL',
  SEND_BREV: 'SEND_BREV',
} as const
export type HøyrekolonneTabs = Enum<typeof HøyrekolonneTabs>

export const Brevtype = {
  BARNEBRILLER_VEDTAK: 'BARNEBRILLER_VEDTAK',
  BARNEBRILLER_INNHENTE_OPPLYSNINGER: 'BARNEBRILLER_INNHENTE_OPPLYSNINGER',
  JOURNALFØRT_NOTAT: 'JOURNALFØRT_NOTAT',
  BREVEDITOR_VEDTAKSBREV: 'BREVEDITOR_VEDTAKSBREV',
} as const
export type Brevtype = Enum<typeof Brevtype>

export const BrukernummerStatus = {
  FUNNET: 'FUNNET',
  IKKE_FUNNET: 'IKKE_FUNNET',
  FEIL: 'FEIL',
} as const
export type BrukernummerStatus = Enum<typeof BrukernummerStatus>

export interface Brukernummer {
  brukernummer?: string
  status: BrukernummerStatus
}

export interface Person extends HarPersonnavn {
  fnr: string
  fødselsdato?: string
  dødsdato?: string
  brukernummer?: Brukernummer
  telefonnummer?: string
  kjønn: Kjønn
  kommune?: Kommune
  bydel?: Bydel
  vergemål?: Vergemål[]
  gradering?: Adressebeskyttelse
  isSkjermet: boolean
}

export interface Vergemål {
  type?: string
  fnr?: string
  navn?: Personnavn
}

export const Mottaker = {
  VERGE: 'VERGE',
  BRUKER: 'BRUKER',
  FORMIDLER: 'FORMIDLER',
} as const
export type Mottaker = Enum<typeof Mottaker>

export interface HjelpemiddelProdukt {
  hmsnr: string
  navn: string
}

export const RessursStatus = {
  FEILET: 'FEILET',
  FUNKSJONELL_FEIL: 'FUNKSJONELL_FEIL',
  HENTER: 'HENTER',
  IKKE_HENTET: 'IKKE_HENTET',
  IKKE_TILGANG: 'IKKE_TILGANG',
  SUKSESS: 'SUKSESS',
} as const
export type RessursStatus = Enum<typeof RessursStatus>

export type Ressurs<T> =
  | {
      status: typeof RessursStatus.IKKE_HENTET
    }
  | {
      status: typeof RessursStatus.HENTER
    }
  | {
      data: T
      status: typeof RessursStatus.SUKSESS
    }
  | {
      frontendFeilmelding: string
      status: typeof RessursStatus.IKKE_TILGANG
    }
  | {
      frontendFeilmelding: string
      status: typeof RessursStatus.FEILET
    }
  | {
      frontendFeilmelding: string
      status: typeof RessursStatus.FUNKSJONELL_FEIL
    }

export interface Poststed {
  postnummer: string
  poststed: string
  kommunenummer: string
  kommunenavn: string
}
