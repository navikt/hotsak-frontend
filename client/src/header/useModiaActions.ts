import useSWR from 'swr'
import useSWRMutation from 'swr/mutation'

import { http } from '../io/HttpClient.ts'
import type { HttpError } from '../io/HttpError.ts'
import type { Fødselsnummer } from '../types/hotlibs.ts'

export function useModiaActions() {
  const modiaContextKey = '/modiacontextholder-api/api/context'
  const modiaContextResponse = useSWR<ModiaContext, HttpError>(modiaContextKey)

  const settAktivBruker = useSWRMutation<ModiaContext, HttpError, string, Fødselsnummer>(
    modiaContextKey,
    (key, { arg: verdi }) =>
      http.post(key, {
        verdi,
        eventType: 'NY_AKTIV_BRUKER',
      })
  )

  return {
    gjeldendeModiaContext: modiaContextResponse.data ?? emptyModiaContext,
    settAktivBruker,
  }
}

export interface ModiaContext {
  aktivBruker?: string
  aktivEnhet?: string
  aktivGruppeId?: string
}

const emptyModiaContext: Readonly<ModiaContext> = {}
