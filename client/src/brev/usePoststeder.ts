import useSWRImmutable from 'swr/immutable'
import { type HttpError } from '../io/HttpError.ts'
import { type Poststed } from '../types/types.internal.ts'

export function usePoststed(postnummer: string) {
  const trimmed = postnummer.trim()
  const key = /^\d{4}$/.test(trimmed) ? `/api/oppslag/poststeder/${trimmed}` : null
  return useSWRImmutable<Poststed, HttpError>(key, { shouldRetryOnError: false })
}
