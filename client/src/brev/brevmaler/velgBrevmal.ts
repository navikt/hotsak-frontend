import {
  type Behandlingsutfall,
  isBehandlingsutfallHenleggelse,
  isBehandlingsutfallVedtak,
  VedtaksResultat,
} from '../../sak/behandling/behandlingTyper.ts'
import { Brevmal } from '../brevTyper.ts'

export interface Brevmalkontekst {
  brevmal?: Brevmal
  utfall?: Behandlingsutfall
  harTilskudd: boolean
}

export interface Brevmalregel {
  /**
   * Navn på malfilen i `./maler`, uten `.md`. Nynorsk-varianten må ligge i `<mal>-nn.md`.
   */
  mal: string
  predikat(kontekst: Brevmalkontekst): boolean
}

function erBrevmal(brevmal: Brevmal) {
  return (kontekst: Brevmalkontekst) => kontekst.brevmal === brevmal
}

function erVedtak(resultat: VedtaksResultat) {
  return ({ utfall }: Brevmalkontekst) => isBehandlingsutfallVedtak(utfall) && utfall.utfall === resultat
}

function erTilskuddsvedtak(resultat: VedtaksResultat) {
  return (kontekst: Brevmalkontekst) => kontekst.harTilskudd && erVedtak(resultat)(kontekst)
}

/**
 * Regler for valg av brevmal i breveditoren. Første regel som treffer, vinner, mer spesifikke regler må stå først.
 */
export const brevmalregler: readonly Brevmalregel[] = [
  { mal: 'svartidsbrev', predikat: erBrevmal(Brevmal.BREVEDITOR_SVARTIDSBREV) },
  { mal: 'svartidsbrev-journalføring', predikat: erBrevmal(Brevmal.BREVEDITOR_SVARTIDSBREV_JOURNALFØRING) },
  { mal: 'svartidsbrev-journalføring-enkel', predikat: erBrevmal(Brevmal.BREVEDITOR_SVARTIDSBREV_JOURNALFØRING_ENKEL) },
  { mal: 'innhente-opplysninger', predikat: erBrevmal(Brevmal.BREVEDITOR_INNHENTE_OPPLYSNINGER) },
  { mal: 'innvilgelse-tilskudd-rimelige-hjelpemidler', predikat: erTilskuddsvedtak(VedtaksResultat.INNVILGET) },
  { mal: 'avslag-tilskudd-rimelige-hjelpemidler', predikat: erTilskuddsvedtak(VedtaksResultat.AVSLÅTT) },
  { mal: 'innvilgelse', predikat: erVedtak(VedtaksResultat.INNVILGET) },
  { mal: 'delvis-innvilgelse-bruker-har-ikke-rett', predikat: erVedtak(VedtaksResultat.DELVIS_INNVILGET) },
  { mal: 'avslag-bruker-har-ikke-rett', predikat: erVedtak(VedtaksResultat.AVSLÅTT) },
  { mal: 'henleggelse', predikat: ({ utfall }) => isBehandlingsutfallHenleggelse(utfall) },
]

export function velgBrevmal(kontekst: Brevmalkontekst): string | undefined {
  return brevmalregler.find((regel) => regel.predikat(kontekst))?.mal
}
