import { http, HttpResponse } from 'msw'

import { type UtbetalingerResponse } from '../../sak/utbetalinger/utbetalingTyper.ts'
import { lagUtbetalinger } from '../data/utbetalinger.ts'
import { delay } from './response'

export const utbetalingerHandlers = () => [
  http.post<never, { fnr: string }, UtbetalingerResponse>(`/api/person/utbetalinger`, async ({ request }) => {
    const { fnr } = await request.json()
    const utbetalinger = lagUtbetalinger(fnr)
    await delay(300)
    return HttpResponse.json({ utbetalinger })
  }),
]
