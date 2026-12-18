import { describe, expect, test } from 'vitest'

import { søktForTidlig } from '../søktForTidlig.ts'
import { type Utbetaling, YTELSESTYPE_TILSKUDD } from '../utbetalingTyper.ts'

const iDag = new Date('2026-06-15T12:00:00Z')

function tilskudd(utbetalingsdato: string | null, vedtaksdato: string | null = null): Utbetaling {
  return { ytelsestype: YTELSESTYPE_TILSKUDD, tittel: null, beløp: 2210, utbetalingsdato, vedtaksdato }
}

describe('søktForTidlig', () => {
  test('er ikke for tidlig uten tidligere tilskudd', () => {
    expect(søktForTidlig([], iDag)).toBeUndefined()
  })

  test('er for tidlig når siste utbetaling er under fire år gammel', () => {
    const resultat = søktForTidlig([tilskudd('2020-01-01T00:00:00Z'), tilskudd('2023-03-01T00:00:00Z')], iDag)
    expect(resultat).toMatchObject({ dato: '2023-03-01T00:00:00Z', datotype: 'utbetalingsdato' })
  })

  test('er ikke for tidlig når det har gått fire år eller mer', () => {
    expect(søktForTidlig([tilskudd('2022-06-15T12:00:00Z')], iDag)).toBeUndefined()
    expect(søktForTidlig([tilskudd('2021-01-01T00:00:00Z')], iDag)).toBeUndefined()
  })

  test('bruker vedtaksdato når utbetalingsdato mangler', () => {
    expect(søktForTidlig([tilskudd(null, '2024-01-01T00:00:00Z')], iDag)).toMatchObject({ datotype: 'vedtaksdato' })
  })

  test('ser bort fra andre ytelser og utbetalinger uten dato', () => {
    const annenYtelse: Utbetaling = { ...tilskudd('2025-01-01T00:00:00Z'), ytelsestype: 'ANNEN' }
    expect(søktForTidlig([annenYtelse, tilskudd(null, null)], iDag)).toBeUndefined()
  })
})
