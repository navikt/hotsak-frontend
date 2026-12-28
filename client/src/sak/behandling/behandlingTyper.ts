import type { UtførtAvId } from '../../tilgang/UtførtAv.ts'

export interface Behandling {
  behandlingId: number // egentlig string fra backend
  gjenstående: Gjenstående[]
  utfallLåst: UtfallLåst[]
  operasjoner: Operasjoner
  utfall?: Behandlingsutfall
  utførtAv?: UtførtAvId
  sakId: string
  oppgaveId: string
  opprettet: string
  midlertidigFerdigstiltTidspunkt?: string
  ferdigstiltTidspunkt?: string
}

export interface FerdigstiltBehandling extends Behandling {
  utfall: Behandlingsutfall
  utførtAv: UtførtAvId
  midlertidigFerdigstiltTidspunkt: string
}

export function isBehandlingFerdigstilt(behandling?: Behandling): behandling is FerdigstiltBehandling {
  if (!behandling) return false
  return (
    behandling.utfallLåst.includes(UtfallLåst.MIDLERTIDIG_FERDIGSTILT) ||
    behandling.utfallLåst.includes(UtfallLåst.FERDIGSTILT)
  )
}

export interface OpprettBehandlingRequest {
  oppgaveId: string
  utfall?: Behandlingsutfall
}

export type EndreBehandlingRequest = Omit<OpprettBehandlingRequest, 'oppgaveId'>

export interface FerdigstillBehandlingRequest {
  problemsammendrag?: string
  postbegrunnelse?: string
  utleveringMerknad?: string
  kontaktopplysninger?: string
}

export type BehandlingsutfallType = VedtaksResultat | Bestillingsresultat | Henleggelsesårsak | OverførtTil

interface Utfall<T extends BehandlingsutfallType | undefined> {
  utfall: T
  type: 'VEDTAK' | 'BESTILLING' | 'HENLEGGELSE' | 'OVERFØRING'
}

export type BehandlingsutfallVedtak = Utfall<VedtaksResultat>

export interface Avvisningsårsak {
  årsak: string
  begrunnelse?: string
}

export interface BehandlingsutfallBestilling extends Utfall<Bestillingsresultat> {
  type: 'BESTILLING'
  utleveringsmerknad?: string
  avvisningsårsak?: Avvisningsårsak
}

export interface BehandlingsutfallHenleggelse extends Utfall<Henleggelsesårsak | undefined> {
  type: 'HENLEGGELSE'
  begrunnelse?: string
}

export type BehandlingsutfallOverføring = Utfall<OverførtTil>

export type Behandlingsutfall =
  BehandlingsutfallVedtak | BehandlingsutfallBestilling | BehandlingsutfallHenleggelse | BehandlingsutfallOverføring

export function isBehandlingsutfallVedtak(utfall?: Behandlingsutfall): utfall is BehandlingsutfallVedtak {
  return utfall != null && utfall.type === 'VEDTAK'
}

export function isBehandlingsutfallBestilling(utfall?: Behandlingsutfall): utfall is BehandlingsutfallBestilling {
  return utfall != null && utfall.type === 'BESTILLING'
}

export function isBehandlingsutfallHenleggelse(utfall?: Behandlingsutfall): utfall is BehandlingsutfallHenleggelse {
  return utfall != null && utfall.type === 'HENLEGGELSE'
}

export function isBehandlingsutfallOverføring(utfall?: Behandlingsutfall): utfall is BehandlingsutfallOverføring {
  return utfall != null && utfall.type === 'OVERFØRING'
}

export interface Operasjoner {
  // vedtak:
  overfør: { gjenstående: GjenståendeOverfør[] }
  // endreUtfall:
  angreVedtak: { angringLåst: AngringLåst[] }
}

export const GjenståendeOverfør = {
  BREV_MÅ_SLETTES: 'BREV_MÅ_SLETTES',
  BREV_MÅ_ÅPNES_FOR_REDIGERING_OG_SLETTES: 'BREV_MÅ_ÅPNES_FOR_REDIGERING_OG_SLETTES',
  NOTATUTKAST_MÅ_SLETTES: 'NOTATUTKAST_MÅ_SLETTES',
  UNDERVEISBREV_MÅ_SENDES_ELLER_SLETTES: 'UNDERVEISBREV_MÅ_SENDES_ELLER_SLETTES',
} as const
export type GjenståendeOverfør = Enum<typeof GjenståendeOverfør>

export interface BehandlingerForSak {
  behandlinger: Behandling[]
}

// todo -> bruke samme navn som i backend `Vedtaksresultat`
export const VedtaksResultat = {
  INNVILGET: 'INNVILGET',
  AVSLÅTT: 'AVSLÅTT',
  DELVIS_INNVILGET: 'DELVIS_INNVILGET',
} as const
export type VedtaksResultat = Enum<typeof VedtaksResultat>

export const Bestillingsresultat = {
  GODKJENT: 'GODKJENT',
  AVVIST: 'AVVIST',
} as const
export type Bestillingsresultat = Enum<typeof Bestillingsresultat>

export const Henleggelsesårsak = {
  BRUKER_ER_DØD: 'BRUKER_ER_DØD',
  DUPLIKAT: 'DUPLIKAT',
  FEIL_BRUKER: 'FEIL_BRUKER',
  SØKNAD_TRUKKET: 'SØKNAD_TRUKKET',
  TRUKKET_AV_BEGRUNNER: 'TRUKKET_AV_BEGRUNNER',
  FLERE_SØKNADER_SAMME_BEHOV: 'FLERE_SØKNADER_SAMME_BEHOV',
  ANNET: 'ANNET',
} as const
export type Henleggelsesårsak = Enum<typeof Henleggelsesårsak>

export const OverførtTil = {
  GOSYS: 'GOSYS',
} as const
export type OverførtTil = Enum<typeof OverførtTil>

export const Gjenstående = {
  BREV_MANGLER: 'BREV_MANGLER',
  BREV_IKKE_FERDIGSTILT: 'BREV_IKKE_FERDIGSTILT',
  UTFALL_MANGLER: 'UTFALL_MANGLER',
  NOTAT_IKKE_FERDIGSTILT: 'NOTAT_IKKE_FERDIGSTILT',
  UNDERVEISBREV_IKKE_SENDT: 'UNDERVEISBREV_IKKE_SENDT',
} as const
export type Gjenstående = Enum<typeof Gjenstående>

export const UtfallLåst = {
  FERDIGSTILT: 'FERDIGSTILT',
  HAR_VEDTAKSBREV: 'HAR_VEDTAKSBREV',
  MIDLERTIDIG_FERDIGSTILT: 'MIDLERTIDIG_FERDIGSTILT',
} as const
export type UtfallLåst = Enum<typeof UtfallLåst>

export const AngringLåst = {
  ANGRE_TID_UTLØPT: 'ANGRE_TID_UTLØPT',
} as const
export type AngringLåst = Enum<typeof AngringLåst>
