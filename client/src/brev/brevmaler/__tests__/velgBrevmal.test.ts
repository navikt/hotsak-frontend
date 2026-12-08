import { describe, expect, it } from 'vitest'

import {
  type Behandlingsutfall,
  Bestillingsresultat,
  Henleggelsesårsak,
  OverførtTil,
  VedtaksResultat,
} from '../../../sak/behandling/behandlingTyper.ts'
import { Brevmal, Målform } from '../../brevTyper.ts'
import { hentBrevmal, malnøkkelFor } from '../useBrevmal.ts'
import { brevmalregler, velgBrevmal } from '../velgBrevmal.ts'

function velg(brevmal: Brevmal | undefined, utfall: Behandlingsutfall | undefined) {
  return velgBrevmal({ brevmal, utfall, harTilskudd: false })
}

const utfall = {
  ingen: undefined,
  innvilget: { type: 'VEDTAK', utfall: VedtaksResultat.INNVILGET },
  delvisInnvilget: { type: 'VEDTAK', utfall: VedtaksResultat.DELVIS_INNVILGET },
  avslått: { type: 'VEDTAK', utfall: VedtaksResultat.AVSLÅTT },
  henlagtTrukket: { type: 'HENLEGGELSE', utfall: Henleggelsesårsak.SØKNAD_TRUKKET },
  henlagtUtenÅrsak: { type: 'HENLEGGELSE', utfall: undefined },
  overført: { type: 'OVERFØRING', utfall: OverførtTil.GOSYS },
  bestilling: { type: 'BESTILLING', utfall: Bestillingsresultat.GODKJENT },
} satisfies Record<string, Behandlingsutfall | undefined>

type Utfallnavn = keyof typeof utfall
const alleUtfall = Object.entries(utfall) as [Utfallnavn, Behandlingsutfall | undefined][]

describe('valg av brevmal', () => {
  describe.each([
    [Brevmal.BREVEDITOR_SVARTIDSBREV, 'svartidsbrev'],
    [Brevmal.BREVEDITOR_SVARTIDSBREV_JOURNALFØRING, 'svartidsbrev-journalføring'],
    [Brevmal.BREVEDITOR_SVARTIDSBREV_JOURNALFØRING_ENKEL, 'svartidsbrev-journalføring-enkel'],
    [Brevmal.BREVEDITOR_INNHENTE_OPPLYSNINGER, 'innhente-opplysninger'],
  ])('underveisbrev %s', (brevmal, forventet) => {
    it.each(alleUtfall)('velger samme mal ved utfall %s', (_, behandlingsutfall) => {
      expect(velg(brevmal, behandlingsutfall)).toBe(forventet)
    })
  })

  const forventetForVedtaksbrev: Record<Utfallnavn, string | undefined> = {
    ingen: undefined,
    innvilget: 'innvilgelse',
    delvisInnvilget: 'delvis-innvilgelse-bruker-har-ikke-rett',
    avslått: 'avslag-bruker-har-ikke-rett',
    henlagtTrukket: 'henleggelse',
    henlagtUtenÅrsak: 'henleggelse',
    overført: undefined,
    bestilling: undefined,
  }

  describe.each([
    Brevmal.BREVEDITOR_VEDTAKSBREV,
    undefined,
    Brevmal.BARNEBRILLER_VEDTAK_INNVILGELSE,
    Brevmal.BARNEBRILLER_INNHENTE_OPPLYSNINGER,
  ])('brevmal %s', (brevmal) => {
    it.each(alleUtfall)('utfall %s', (navn, behandlingsutfall) => {
      expect(velg(brevmal, behandlingsutfall)).toBe(forventetForVedtaksbrev[navn])
    })
  })
})

describe('valg av brevmal for tilskudd til rimelige hjelpemidler', () => {
  function velgTilskudd(brevmal: Brevmal | undefined, behandlingsutfall: Behandlingsutfall | undefined) {
    return velgBrevmal({ brevmal, utfall: behandlingsutfall, harTilskudd: true })
  }

  it('velger tilskuddsmal ved innvilgelse og avslag', () => {
    expect(velgTilskudd(Brevmal.BREVEDITOR_VEDTAKSBREV, utfall.innvilget)).toBe(
      'innvilgelse-tilskudd-rimelige-hjelpemidler'
    )
    expect(velgTilskudd(Brevmal.BREVEDITOR_VEDTAKSBREV, utfall.avslått)).toBe('avslag-tilskudd-rimelige-hjelpemidler')
  })

  it('bruker vanlig henleggelsesmal', () => {
    expect(velgTilskudd(Brevmal.BREVEDITOR_VEDTAKSBREV, utfall.henlagtTrukket)).toBe('henleggelse')
  })

  it('underveisbrev påvirkes ikke av utfall', () => {
    expect(velgTilskudd(Brevmal.BREVEDITOR_SVARTIDSBREV, utfall.innvilget)).toBe('svartidsbrev')
    expect(velgTilskudd(Brevmal.BREVEDITOR_INNHENTE_OPPLYSNINGER, utfall.avslått)).toBe('innhente-opplysninger')
  })
})

describe('malfiler', () => {
  const malnavn = brevmalregler.map((regel) => regel.mal)

  it('dekker alle maler som ble valgt før refaktoreringen', () => {
    expect(malnavn).toEqual(
      expect.arrayContaining([
        'svartidsbrev',
        'svartidsbrev-journalføring',
        'svartidsbrev-journalføring-enkel',
        'innhente-opplysninger',
        'innvilgelse',
        'delvis-innvilgelse-bruker-har-ikke-rett',
        'avslag-bruker-har-ikke-rett',
        'henleggelse',
      ])
    )
  })

  describe.each([Målform.BOKMÅL, Målform.NYNORSK])('%s', (målform) => {
    it.each(malnavn)('%s har innhold', async (navn) => {
      const mal = await hentBrevmal(malnøkkelFor(navn, målform))
      expect(mal.trim()).not.toBe('')
    })
  })
})
