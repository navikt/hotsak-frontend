import useSWR from 'swr'

import type { HttpError } from '../io/HttpError'
import type { Journalpost } from '../types/types.internal'

export function useJournalposterForSak(sakId?: string) {
  const { data: journalposter = ingenJournalposter, ...rest } = useSWR<Journalpost[], HttpError>(() =>
    sakId ? `/api/sak/${sakId}/journalposter` : null
  )
  return { journalposter, ...rest }
}

const ingenJournalposter: never[] = []
