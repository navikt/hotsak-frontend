import { type Brev, BreveditorbrevUtenVedtak, Brevmal, Brevstatus } from './brevTyper'

export function isBrevmal(brevmal: Brevmal) {
  return (brev: Brev) => brev.brevmal === brevmal
}

export function isBrevmalOneOf(...brevmaler: Brevmal[]) {
  return (brev: Brev) => brevmaler.some((brevmal) => brev.brevmal === brevmal)
}

export function isBrevstatus(brevstatus: Brevstatus) {
  return (brev: Brev) => brev.brevstatus === brevstatus
}

export const isBrevstatusUtkast = isBrevstatus(Brevstatus.UTKAST)
export const isBrevstatusFerdigstilt = isBrevstatus(Brevstatus.FERDIGSTILT)
export const isBrevstatusDistribuert = isBrevstatus(Brevstatus.DISTRIBUERT)

export const isVedtaksbrev = isBrevmal(Brevmal.BREVEDITOR_VEDTAKSBREV)
export const isBreveditorbrev = isBrevmalOneOf(Brevmal.BREVEDITOR_VEDTAKSBREV, ...BreveditorbrevUtenVedtak)
export const isUsendtBreveditorbrev = (brev: Brev) =>
  isBreveditorbrev(brev) && brev.brevstatus !== Brevstatus.DISTRIBUERT

export const isBrevmalBarnebrillerVedtak = isBrevmalOneOf(
  Brevmal.BARNEBRILLER_VEDTAK_INNVILGELSE,
  Brevmal.BARNEBRILLER_VEDTAK_AVSLAG,
  Brevmal.BARNEBRILLER_VEDTAK_AVSLAG_MANGLENDE_OPPLYSNINGER
)

// Formidler er alltid mottaker (ikke bare kopimottaker) av disse brevene
export function erFormidlerAlltidMottaker(brevmal?: Brevmal): boolean {
  return brevmal === Brevmal.BREVEDITOR_INNHENTE_OPPLYSNINGER
}
