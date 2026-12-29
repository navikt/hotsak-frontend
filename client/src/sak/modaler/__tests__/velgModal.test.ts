import { describe, expect, test } from 'vitest'

import {
  type Behandling,
  type Behandlingsutfall,
  Gjenstående,
  GjenståendeOverfør,
  Henleggelsesårsak,
  OverførtTil,
  VedtaksResultat,
} from '../../behandling/behandlingTyper.ts'
import { velgModal, type VelgModalGrunnlag } from '../velgModal.ts'

const innvilget: Behandlingsutfall = { type: 'VEDTAK', utfall: VedtaksResultat.INNVILGET }
const avslått: Behandlingsutfall = { type: 'VEDTAK', utfall: VedtaksResultat.AVSLÅTT }
const henlagt: Behandlingsutfall = { type: 'HENLEGGELSE', utfall: Henleggelsesårsak.DUPLIKAT }
const overført: Behandlingsutfall = { type: 'OVERFØRING', utfall: OverførtTil.GOSYS }

function lagBehandling(
  utfall?: Behandlingsutfall,
  gjenstående: Gjenstående[] = [],
  overfør: GjenståendeOverfør[] = []
): Behandling {
  return {
    behandlingId: 1,
    gjenstående,
    utfallLåst: [],
    operasjoner: { overfør: { gjenstående: overfør }, angreVedtak: { angringLåst: [] } },
    utfall,
    sakId: '1',
    oppgaveId: 'E-1',
    opprettet: '2026-01-01T00:00:00Z',
  }
}

function velg(grunnlag: Partial<VelgModalGrunnlag>) {
  return velgModal({
    manglerIOebs: false,
    oebsOppslagsfeil: false,
    kontonummerOppslagsfeil: false,
    manglerKontonummer: false,
    harTilskudd: false,
    ...grunnlag,
  })
}

describe('velgModal', () => {
  test('viser resultat mangler uten behandling eller utfall', () => {
    expect(velg({})).toBe('RESULTAT_MANGLER')
    expect(velg({ behandling: lagBehandling() })).toBe('RESULTAT_MANGLER')
  })

  test('overføring til Gosys viser valideringsfeil når noe gjenstår', () => {
    expect(velg({ behandling: lagBehandling(overført) })).toBe('OVERFØR_GOSYS')
    expect(velg({ behandling: lagBehandling(overført, [], [GjenståendeOverfør.NOTATUTKAST_MÅ_SLETTES]) })).toBe(
      'OVERFØRING_VALIDERINGSFEIL'
    )
  })

  test('sperrer innvilgelse når bruker mangler i OeBS', () => {
    const behandling = lagBehandling(innvilget, [Gjenstående.BREV_MANGLER])
    expect(velg({ behandling, manglerIOebs: true, manglerKontonummer: true })).toBe('BRUKER_MANGLER_I_OEBS')
  })

  test('viser egen melding ved teknisk feil i OeBS-oppslag, men sperrer ikke avslag eller henleggelse', () => {
    expect(velg({ behandling: lagBehandling(innvilget), oebsOppslagsfeil: true })).toBe('OEBS_OPPSLAGSFEIL')
    expect(velg({ behandling: lagBehandling(avslått), oebsOppslagsfeil: true })).toBe('FATT_VEDTAK')
    expect(velg({ behandling: lagBehandling(henlagt), oebsOppslagsfeil: true })).toBe('HENLEGG')
  })

  test('sperrer innvilgelse av tilskudd når mottaker mangler kontonummer', () => {
    expect(velg({ behandling: lagBehandling(innvilget), harTilskudd: true, manglerKontonummer: true })).toBe(
      'KONTONUMMER_MANGLER'
    )
    expect(velg({ behandling: lagBehandling(avslått), harTilskudd: true, manglerKontonummer: true })).toBe(
      'SEND_TIL_GODKJENNING'
    )
    expect(
      velg({
        behandling: lagBehandling(innvilget, [Gjenstående.BREV_MANGLER]),
        harTilskudd: true,
        manglerKontonummer: true,
      })
    ).toBe('BREV_MANGLER')
  })

  test('viser egen melding ved feil i kontonummeroppslag for tilskudd', () => {
    expect(velg({ behandling: lagBehandling(innvilget), harTilskudd: true, kontonummerOppslagsfeil: true })).toBe(
      'KONTONUMMER_OPPSLAGSFEIL'
    )
  })

  test('sperrer ikke avslag eller henleggelse når bruker mangler i OeBS', () => {
    expect(velg({ behandling: lagBehandling(avslått), manglerIOebs: true })).toBe('FATT_VEDTAK')
    expect(velg({ behandling: lagBehandling(henlagt), manglerKontonummer: true })).toBe('HENLEGG')
  })

  test('krever ferdig brev før notat', () => {
    expect(
      velg({ behandling: lagBehandling(innvilget, [Gjenstående.NOTAT_IKKE_FERDIGSTILT, Gjenstående.BREV_MANGLER]) })
    ).toBe('BREV_MANGLER')
    expect(velg({ behandling: lagBehandling(henlagt, [Gjenstående.UNDERVEISBREV_IKKE_SENDT]) })).toBe('BREV_MANGLER')
    expect(velg({ behandling: lagBehandling(innvilget, [Gjenstående.NOTAT_IKKE_FERDIGSTILT]) })).toBe(
      'NOTAT_IKKE_FERDIGSTILT'
    )
  })

  test('tilskudd sendes til godkjenning ved både innvilgelse og avslag', () => {
    expect(velg({ behandling: lagBehandling(innvilget), harTilskudd: true })).toBe('SEND_TIL_GODKJENNING')
    expect(velg({ behandling: lagBehandling(avslått), harTilskudd: true })).toBe('SEND_TIL_GODKJENNING')
    expect(velg({ behandling: lagBehandling(henlagt), harTilskudd: true })).toBe('HENLEGG')
    expect(velg({ behandling: lagBehandling(innvilget) })).toBe('FATT_VEDTAK')
  })
})
