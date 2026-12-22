import useSWR, { mutate } from 'swr'
import type { HttpError } from '../io/HttpError'
import type { FinnHendelserResponse } from './hendelseTypes'

export function useMineHendelser() {
  return useSWR<FinnHendelserResponse, HttpError>('/api/hendelser/mine')
}

export function mutateMineHendelser() {
  return mutate('/api/hendelser/mine')
}
