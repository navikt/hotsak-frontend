import { http, HttpResponse } from 'msw'

import { type Poststed } from '../../types/types.internal.ts'

const poststeder: Record<string, Poststed> = {
  '0123': { postnummer: '0123', poststed: 'OSLO', kommunenummer: '0301', kommunenavn: 'Oslo' },
  '0550': { postnummer: '0550', poststed: 'OSLO', kommunenummer: '0301', kommunenavn: 'Oslo' },
  '4006': { postnummer: '4006', poststed: 'STAVANGER', kommunenummer: '1103', kommunenavn: 'Stavanger' },
  '5003': { postnummer: '5003', poststed: 'BERGEN', kommunenummer: '4601', kommunenavn: 'Bergen' },
  '7010': { postnummer: '7010', poststed: 'TRONDHEIM', kommunenummer: '5001', kommunenavn: 'Trondheim' },
  '9008': { postnummer: '9008', poststed: 'TROMSØ', kommunenummer: '5501', kommunenavn: 'Tromsø' },
}

export function oppslagHandlers() {
  return [
    http.get<{ postnummer: string }>('/api/oppslag/poststeder/:postnummer', ({ params }) => {
      const treff = poststeder[params.postnummer] ?? {
        postnummer: params.postnummer,
        poststed: 'OSLO',
        kommunenummer: '0301',
        kommunenavn: 'Oslo',
      }
      return HttpResponse.json(treff)
    }),
  ]
}
