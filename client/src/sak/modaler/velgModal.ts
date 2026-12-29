import {
  type Behandling,
  Gjenstående,
  isBehandlingsutfallHenleggelse,
  isBehandlingsutfallOverføring,
  isBehandlingsutfallVedtak,
  VedtaksResultat,
} from '../behandling/behandlingTyper.ts'

export type SakModal =
  | 'RESULTAT_MANGLER'
  | 'OVERFØRING_VALIDERINGSFEIL'
  | 'OVERFØR_GOSYS'
  | 'BRUKER_MANGLER_I_OEBS'
  | 'OEBS_OPPSLAGSFEIL'
  | 'KONTONUMMER_OPPSLAGSFEIL'
  | 'KONTONUMMER_MANGLER'
  | 'BREV_MANGLER'
  | 'NOTAT_IKKE_FERDIGSTILT'
  | 'HENLEGG'
  | 'FATT_VEDTAK'
  | 'SEND_TIL_GODKJENNING'
  | 'SENDT_TIL_GODKJENNING'
  | 'UGYLDIG_SNARVEI'
  | 'GODKJENN_BESTILLING'

export interface VelgModalGrunnlag {
  behandling?: Behandling
  manglerIOebs: boolean
  oebsOppslagsfeil: boolean
  kontonummerOppslagsfeil: boolean
  manglerKontonummer: boolean
  harTilskudd: boolean
}

export function velgModal({
  behandling,
  manglerIOebs,
  oebsOppslagsfeil,
  kontonummerOppslagsfeil,
  manglerKontonummer,
  harTilskudd,
}: VelgModalGrunnlag): SakModal {
  const utfall = behandling?.utfall
  if (!behandling || !utfall) {
    return 'RESULTAT_MANGLER'
  }

  if (isBehandlingsutfallOverføring(utfall)) {
    return behandling.operasjoner.overfør.gjenstående.length > 0 ? 'OVERFØRING_VALIDERINGSFEIL' : 'OVERFØR_GOSYS'
  }

  const erVedtakSomIkkeErAvslag = isBehandlingsutfallVedtak(utfall) && utfall.utfall !== VedtaksResultat.AVSLÅTT
  if (oebsOppslagsfeil && erVedtakSomIkkeErAvslag) {
    return 'OEBS_OPPSLAGSFEIL'
  }

  if (manglerIOebs && erVedtakSomIkkeErAvslag) {
    return 'BRUKER_MANGLER_I_OEBS'
  }

  const { gjenstående } = behandling
  if (
    gjenstående.includes(Gjenstående.BREV_IKKE_FERDIGSTILT) ||
    gjenstående.includes(Gjenstående.BREV_MANGLER) ||
    gjenstående.includes(Gjenstående.UNDERVEISBREV_IKKE_SENDT)
  ) {
    return 'BREV_MANGLER'
  }

  if (gjenstående.includes(Gjenstående.NOTAT_IKKE_FERDIGSTILT)) {
    return 'NOTAT_IKKE_FERDIGSTILT'
  }

  // TODO Kontonummer mangler, også en del av gjenstående?
  if (harTilskudd && kontonummerOppslagsfeil && erVedtakSomIkkeErAvslag) {
    return 'KONTONUMMER_OPPSLAGSFEIL'
  }

  if (harTilskudd && manglerKontonummer && erVedtakSomIkkeErAvslag) {
    return 'KONTONUMMER_MANGLER'
  }

  if (isBehandlingsutfallHenleggelse(utfall)) {
    return 'HENLEGG'
  }

  return harTilskudd && isBehandlingsutfallVedtak(utfall) ? 'SEND_TIL_GODKJENNING' : 'FATT_VEDTAK'
}
