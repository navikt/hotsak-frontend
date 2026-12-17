import useSWRImmutable from 'swr/immutable'

import { type HttpError } from '../io/HttpError.ts'
import { type LøpenummerResponse } from '../types/types.internal.ts'

const LØPENUMMER_LENGDE = 13

export function useLøpenummer(løpenummer?: string) {
  const normalisertLøpenummer = løpenummer?.trim().slice(0, LØPENUMMER_LENGDE)
  const key = normalisertLøpenummer ? `/api/journalpost/lopenummer/${encodeURIComponent(normalisertLøpenummer)}` : null
  const { data, error, isLoading } = useSWRImmutable<LøpenummerResponse, HttpError>(key)

  return {
    sakId: data?.sakId,
    error,
    isLoading,
  }
}
