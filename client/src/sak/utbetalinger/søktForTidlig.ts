import { addYears, isAfter, parseISO } from 'date-fns'

import { type Utbetaling, YTELSESTYPE_TILSKUDD } from './utbetalingTyper.ts'

const MINSTE_ANTALL_ÅR_MELLOM_TILSKUDD = 4

export interface ForrigeTilskudd {
  utbetaling: Utbetaling
  dato: string
  datotype: 'utbetalingsdato' | 'vedtaksdato'
}

export function finnForrigeTilskudd(utbetalinger: Utbetaling[]): ForrigeTilskudd | undefined {
  return utbetalinger
    .filter((utbetaling) => utbetaling.ytelsestype === YTELSESTYPE_TILSKUDD)
    .flatMap((utbetaling): ForrigeTilskudd[] => {
      if (utbetaling.utbetalingsdato) {
        return [{ utbetaling, dato: utbetaling.utbetalingsdato, datotype: 'utbetalingsdato' }]
      }
      if (utbetaling.vedtaksdato) {
        return [{ utbetaling, dato: utbetaling.vedtaksdato, datotype: 'vedtaksdato' }]
      }
      return []
    })
    .reduce<ForrigeTilskudd | undefined>(
      (siste, kandidat) => (!siste || isAfter(parseISO(kandidat.dato), parseISO(siste.dato)) ? kandidat : siste),
      undefined
    )
}

export function søktForTidlig(utbetalinger: Utbetaling[], iDag: Date = new Date()): ForrigeTilskudd | undefined {
  const forrige = finnForrigeTilskudd(utbetalinger)
  if (forrige && isAfter(addYears(parseISO(forrige.dato), MINSTE_ANTALL_ÅR_MELLOM_TILSKUDD), iDag)) {
    return forrige
  }
}
