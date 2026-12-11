import { useDebugValue } from 'react'
import { useParams } from 'react-router'
import useSWR, { mutate, preload } from 'swr'
import useSWRImmutable from 'swr/immutable'

import { http } from '../io/HttpClient.ts'
import type { HttpError } from '../io/HttpError.ts'
import { type Oppgave, type OppgaveId, type OppgaveMappe, type OppgaveMapperResponse } from './oppgaveTypes.ts'

export function useOppgaveId(): OppgaveId | undefined {
  const { oppgaveId } = useParams<{ oppgaveId: OppgaveId | string }>()
  useDebugValue(oppgaveId)
  return oppgaveId
}

export function useOppgave() {
  const oppgaveId = useOppgaveId()
  const { data: oppgave, ...rest } = useSWR<Oppgave, HttpError>(oppgaveId ? `/api/oppgaver/${oppgaveId}` : null, {
    suspense: true,
  })
  return {
    oppgave: oppgave as Oppgave,
    ...rest,
  }
}

const ingenMapper: never[] = []
export function useOppgaveMapper(): ReadonlyArray<OppgaveMappe> {
  const { data } = useSWRImmutable<OppgaveMapperResponse>('/api/oppgaver/mapper')
  return data?.mapper ?? ingenMapper
}

const ingenNøkkelord: never[] = []
export function useOppgaveNøkkelord(): ReadonlyArray<string> {
  const { data } = useSWRImmutable<string[]>('/api/oppgaver/nokkelord')
  return data ?? ingenNøkkelord
}

export function preloadOppgave(oppgaveId: OppgaveId) {
  return preload(`/api/oppgaver/${oppgaveId}`, http.get)
}

export function mutateOppgave(oppgaveId: OppgaveId, oppgave?: Oppgave) {
  if (oppgave === undefined) {
    return mutate(`/api/oppgaver/${oppgaveId}`)
  } else {
    return mutate(`/api/oppgaver/${oppgaveId}`, oppgave)
  }
}
