import useSWRImmutable from 'swr/immutable'
import { Målform } from '../brevTyper.ts'

// Typen krever lazy loading: hver mal blir en egen chunk. Med `eager: true` havner alle malene i bundlen og tsc feiler.
const maler: Record<string, () => Promise<string>> = import.meta.glob<string>('./maler/*.md', {
  query: '?raw',
  import: 'default',
})

export async function hentBrevmal(malnøkkel: string): Promise<string> {
  const lastMal = maler[`./maler/${malnøkkel}.md`]
  return lastMal ? lastMal() : ''
}

// Nynorsk-maler har samme nøkkel som bokmål-malen, med "-nn"-suffiks, f.eks. "innvilgelse-nn".
export function malnøkkelFor(key: string, målform?: Målform): string {
  return målform === Målform.NYNORSK ? `${key}-nn` : key
}

export function useBrevmal(key?: string, målform?: Målform) {
  const malnøkkel = key ? malnøkkelFor(key, målform) : undefined
  const { data } = useSWRImmutable(malnøkkel || null, hentBrevmal, {
    suspense: true,
  })
  return data
}
