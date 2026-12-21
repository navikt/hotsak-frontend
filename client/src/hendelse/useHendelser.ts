import useSWR from 'swr'
import type { HttpError } from '../io/HttpError'
import type { FinnHendelserResponse } from './hendelseTypes'

export function useHendelser() {
  return useSWR<FinnHendelserResponse, HttpError>('/api/ansatte/meg/hendelser')
}
