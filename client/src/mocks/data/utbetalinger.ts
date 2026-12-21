import { addMonths, subMonths, subYears } from 'date-fns'

import { type Utbetaling, YTELSESTYPE_TILSKUDD } from '../../sak/utbetalinger/utbetalingTyper.ts'

export const FNR_TILSKUDD_SØKT_FOR_TIDLIG = '03078845127'
export const FNR_TILSKUDD_UTBETALT_FOR_OVER_4_ÅR_SIDEN = '17119145208'

const BELØP = 2210

function lagUtbetaling(
  ytelsestype: string,
  tittel: string | null,
  vedtaksdato: Date | null,
  utbetalingsdato: Date | null
): Utbetaling {
  return {
    ytelsestype,
    tittel,
    beløp: BELØP,
    vedtaksdato: vedtaksdato?.toISOString() ?? null,
    utbetalingsdato: utbetalingsdato?.toISOString() ?? null,
  }
}

function tilskudd(vedtaksdato: Date, utbetalingsdato: Date | null): Utbetaling {
  return lagUtbetaling(YTELSESTYPE_TILSKUDD, 'Tilskudd til rimelige hjelpemidler', vedtaksdato, utbetalingsdato)
}

// Datoene er relative til i dag, slik at casene alltid gir samme utfall av 4-årsregelen.
export function lagUtbetalinger(fnr: string, iDag: Date = new Date()): Utbetaling[] {
  switch (fnr) {
    case FNR_TILSKUDD_SØKT_FOR_TIDLIG:
      return [
        tilskudd(subYears(iDag, 2), addMonths(subYears(iDag, 2), 1)),
        lagUtbetaling('BARNEBRILLER', 'Briller til barn', subYears(iDag, 3), subYears(iDag, 3)),
        lagUtbetaling('ORTOPEDISKE_HJELPEMIDLER', null, subYears(iDag, 1), null),
      ]
    case FNR_TILSKUDD_UTBETALT_FOR_OVER_4_ÅR_SIDEN:
      return [tilskudd(subMonths(subYears(iDag, 4), 6), subMonths(subYears(iDag, 4), 5))]
    default:
      return []
  }
}
