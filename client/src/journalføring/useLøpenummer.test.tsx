import { renderHook, waitFor } from '@testing-library/react'
import { type ReactNode } from 'react'
import { SWRConfig } from 'swr'
import { describe, expect, it, vi } from 'vitest'

import { useLøpenummer } from './useLøpenummer.ts'

function lagWrapper(fetcher: (url: string) => Promise<unknown>) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <SWRConfig value={{ provider: () => new Map(), fetcher }}>{children}</SWRConfig>
  }
}

describe('useLøpenummer', () => {
  it('henter sakId for 13-sifret løpenummer', async () => {
    const fetcher = vi.fn().mockResolvedValue({ sakId: '12345' })

    const { result } = renderHook(() => useLøpenummer('  2026121600035  '), {
      wrapper: lagWrapper(fetcher),
    })

    await waitFor(() => {
      expect(result.current.sakId).toBe('12345')
    })
    expect(fetcher).toHaveBeenCalledWith('/api/journalpost/lopenummer/2026121600035')
  })

  it('stripper 14. kontrollsiffer fra skannet referansenr', async () => {
    const fetcher = vi.fn().mockResolvedValue({ sakId: '12345' })

    const { result } = renderHook(() => useLøpenummer('20261216000357'), {
      wrapper: lagWrapper(fetcher),
    })

    await waitFor(() => {
      expect(result.current.sakId).toBe('12345')
    })
    expect(fetcher).toHaveBeenCalledWith('/api/journalpost/lopenummer/2026121600035')
  })

  it('returnerer undefined når backend ikke finner sak', async () => {
    const fetcher = vi.fn().mockResolvedValue({})

    const { result } = renderHook(() => useLøpenummer('ukjent'), {
      wrapper: lagWrapper(fetcher),
    })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })
    expect(result.current.sakId).toBeUndefined()
  })

  it('kaller ikke API når løpenummer mangler eller kun er mellomrom', () => {
    const fetcher = vi.fn()

    const { result: tom } = renderHook(() => useLøpenummer('   '), {
      wrapper: lagWrapper(fetcher),
    })
    const { result: udefinert } = renderHook(() => useLøpenummer(undefined), {
      wrapper: lagWrapper(fetcher),
    })

    expect(fetcher).not.toHaveBeenCalled()
    expect(tom.current.sakId).toBeUndefined()
    expect(udefinert.current.sakId).toBeUndefined()
  })
})
