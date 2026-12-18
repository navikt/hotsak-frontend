export const YTELSESTYPE_TILSKUDD = 'TILSKUDD_RIMELIGE_HJELPEMIDLER'

export interface Utbetaling {
  ytelsestype: string
  tittel: string | null
  beløp: number
  utbetalingsdato: string | null
  vedtaksdato: string | null
}

export interface UtbetalingerResponse {
  utbetalinger: Utbetaling[]
}
