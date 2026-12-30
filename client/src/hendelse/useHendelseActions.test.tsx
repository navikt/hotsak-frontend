import { act, renderHook, waitFor } from '@testing-library/react'
import { type ReactNode } from 'react'
import { SWRConfig } from 'swr'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { http } from '../io/HttpClient'
import { type FinnOppgaverRequest, type Oppgave } from '../oppgave/oppgaveTypes'
import { useOppgavesøk } from '../oppgave/useOppgavesøk'
import type { HendelseBase, HendelseId } from './hendelseTypes'
import { useHendelseActions } from './useHendelseActions'

vi.mock('../io/HttpClient', () => ({
  http: { post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}))

const tidligereLest = '2026-01-01T12:00:00Z'
const listeA = { pageNumber: 1 } as FinnOppgaverRequest
const listeB = { pageNumber: 2 } as FinnOppgaverRequest

function lagOppgave(oppgaveId: string, ...hendelser: Array<[HendelseId, string?]>) {
  return { oppgaveId, hendelser: hendelser.map(([id, lest]) => ({ id, lest }) as HendelseBase) } as Oppgave
}

function wrapper({ children }: { children: ReactNode }) {
  return <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>{children}</SWRConfig>
}

async function renderOppgavelister() {
  const { result } = renderHook(
    () => ({ a: useOppgavesøk(listeA), b: useOppgavesøk(listeB), actions: useHendelseActions() }),
    { wrapper }
  )
  await waitFor(() => {
    expect(result.current.a.data).toBeDefined()
    expect(result.current.b.data).toBeDefined()
  })
  const lest = (liste: 'a' | 'b') =>
    result.current[liste].data?.oppgaver.flatMap((oppgave) => oppgave.hendelser.map((hendelse) => hendelse.lest))
  return { result, lest }
}

describe('useHendelseActions', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(http.post).mockImplementation(async (_, request) => ({
      oppgaver:
        request === listeA
          ? [lagOppgave('1', ['oppgavehendelse-1'], ['oppgavehendelse-2'])]
          : [lagOppgave('2', ['oppgavehendelse-3', tidligereLest])],
    }))
  })

  it('merker hendelsen som lest før kallet er ferdig, uten å blande oppgavelistene', async () => {
    const { promise, resolve } = Promise.withResolvers<void>()
    vi.mocked(http.put).mockReturnValue(promise)
    const { result, lest } = await renderOppgavelister()

    act(() => void result.current.actions.merkHendelseSomLest.trigger('oppgavehendelse-1'))

    await waitFor(() => expect(lest('a')).toEqual([expect.any(String), undefined]))
    expect(result.current.b.data?.oppgaver[0].oppgaveId).toBe('2')
    expect(http.post).toHaveBeenCalledTimes(2)

    await act(async () => resolve())
    await waitFor(() => expect(http.post).toHaveBeenCalledTimes(4))
  })

  it('beholder tidspunktet for hendelser som allerede er lest', async () => {
    vi.mocked(http.put).mockReturnValue(new Promise(() => {}))
    const { result, lest } = await renderOppgavelister()

    act(() => void result.current.actions.merkHendelserSomLest.trigger(['oppgavehendelse-1', 'oppgavehendelse-3']))

    await waitFor(() => expect(lest('a')).toEqual([expect.any(String), undefined]))
    expect(lest('b')).toEqual([tidligereLest])
  })

  it('beholder første oppdatering når en ny starter før den er ferdig', async () => {
    vi.mocked(http.put).mockReturnValue(new Promise(() => {}))
    const { result, lest } = await renderOppgavelister()

    act(() => void result.current.actions.merkHendelseSomLest.trigger('oppgavehendelse-1'))
    await waitFor(() => expect(lest('a')).toEqual([expect.any(String), undefined]))
    act(() => void result.current.actions.merkHendelseSomLest.trigger('oppgavehendelse-2'))

    await waitFor(() => expect(lest('a')).toEqual([expect.any(String), expect.any(String)]))
  })

  it('merker hendelsen som ulest og ruller tilbake når kallet feiler', async () => {
    const { promise, reject } = Promise.withResolvers<void>()
    vi.mocked(http.delete).mockReturnValue(promise)
    const { result, lest } = await renderOppgavelister()

    act(() => {
      void result.current.actions.merkHendelseSomUlest.trigger('oppgavehendelse-3', { throwOnError: false })
    })
    await waitFor(() => expect(lest('b')).toEqual([undefined]))

    await act(async () => reject(new Error('Feil')))
    await waitFor(() => expect(lest('b')).toEqual([tidligereLest]))
    expect(result.current.actions.merkHendelseSomUlest.error).toBeDefined()
  })
})
