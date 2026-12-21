import { useMemo } from 'react'
import useSwr from 'swr'

import { http } from '../../io/HttpClient.ts'
import type { HttpError } from '../../io/HttpError.ts'
import { useSak } from '../../saksbilde/useSak.ts'
import { useSaksregler } from '../../saksregler/useSaksregler.ts'
import { type ForrigeTilskudd, søktForTidlig } from './søktForTidlig.ts'
import { type Utbetaling, type UtbetalingerResponse } from './utbetalingTyper.ts'

export function useTilskuddsutbetalinger(): {
  utbetalinger?: Utbetaling[]
  forrigeTilskudd?: ForrigeTilskudd
  error?: HttpError
  isLoading: boolean
} {
  const { sak } = useSak()
  const { harTilskudd } = useSaksregler()
  const fnr = harTilskudd ? sak?.data.bruker.fnr : undefined

  const { data, error, isLoading } = useSwr<UtbetalingerResponse, HttpError, [string, string] | null>(
    fnr ? ['/api/person/utbetalinger', fnr] : null,
    ([url, fnr]) => http.post<{ fnr: string }, UtbetalingerResponse>(url, { fnr })
  )
  const utbetalinger = data?.utbetalinger
  const forrigeTilskudd = useMemo(() => (utbetalinger ? søktForTidlig(utbetalinger) : undefined), [utbetalinger])

  return { utbetalinger, forrigeTilskudd, error, isLoading }
}
