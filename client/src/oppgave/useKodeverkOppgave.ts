import { useMemo } from 'react'
import useSWRImmutable from 'swr/immutable'

import { createUrl } from '../io/HttpClient.ts'
import type { KodeTerm } from '../types/core.ts'
import type { KodeverkGjelder } from './oppgaveTypes.ts'

export function useKodeverkBehandlingstyper(): ReadonlyArray<KodeTerm> {
  const { data } = useSWRImmutable<KodeTerm[]>('/api/kodeverk/behandlingstyper')
  return data ?? noData
}

export function useKodeverkGjelder(behandlingstype?: string): ReadonlyArray<KodeverkGjelder> {
  const url = createUrl('/api/kodeverk/gjelder', { behandlingstype })
  const { data } = useSWRImmutable<KodeverkGjelder[]>(url)
  return data ?? noData
}

export interface GjelderOption {
  label: string
  value: string
  /** Normalisert søketekst uten «|» for kryssfelt-søk (f.eks. «rullestol barn») */
  searchTerms: string
}

/**
 * Returnerer alle Gjelder-kombinasjoner som memoiserte {@link GjelderOption}-objekter,
 * sortert alfabetisk på behandlingstema og deretter behandlingstype.
 */
export function useGjelderOptions(): GjelderOption[] {
  const alleGjelder = useKodeverkGjelder()

  return useMemo(
    () =>
      alleGjelder
        .filter((gjelder) => gjelder.behandlingstema != null || gjelder.behandlingstype != null)
        .sort((a, b) => {
          const temasammenligning = sammenlignTerm(a.behandlingstema?.term, b.behandlingstema?.term)
          if (temasammenligning !== 0) return temasammenligning
          return sammenlignTerm(a.behandlingstype?.term, b.behandlingstype?.term)
        })
        .map((gjelder) => {
          const behandlingstema = gjelder.behandlingstema?.term ?? ''
          const behandlingstype = gjelder.behandlingstype?.term ?? ''
          const label =
            behandlingstema && behandlingstype
              ? `${behandlingstema} | ${behandlingstype}`
              : behandlingstema || behandlingstype
          return {
            label,
            value: `${gjelder.behandlingstema?.kode ?? ''}|${gjelder.behandlingstype?.kode ?? ''}`,
            searchTerms: `${behandlingstema} ${behandlingstype}`.toLowerCase().trim(),
          }
        }),
    [alleGjelder]
  )
}

/** Sorterer «/» som mellomrom, slik at «Briller/linser» kommer før «Briller til barn». */
function sammenlignTerm(a = '', b = ''): number {
  return a.replaceAll('/', ' ').localeCompare(b.replaceAll('/', ' '), 'nb')
}

// TODO preload
export function useKodeverkDokumenttitler(): string[] {
  const { data } = useSWRImmutable<string[]>('/api/kodeverk/dokumenttitler')
  return data ?? []
}

export function useKodeverkOppgavetype(): ReadonlyArray<KodeTerm> {
  const url = createUrl('/api/kodeverk/oppgavetype')
  const { data } = useSWRImmutable<KodeTerm[]>(url)
  return data ?? noData
}

const noData: ReadonlyArray<never> = []

export function harBehandlingstema(
  gjelder: KodeverkGjelder
): gjelder is KodeverkGjelder & { behandlingstema: KodeTerm } {
  return gjelder.behandlingstema != null
}

export function harBehandlingstype(
  gjelder: KodeverkGjelder
): gjelder is KodeverkGjelder & { behandlingstype: KodeTerm } {
  return gjelder.behandlingstype != null
}
