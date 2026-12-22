import { type SortState } from '@navikt/ds-react'

export type Comparator<T> = (a: T, b: T) => number
export type Direction = SortState['direction'] | 'ASC' | 'DESC'

const collator = new Intl.Collator('nb', { numeric: true })
const none = () => 0

export function unique<T>(items: readonly T[]): T[] {
  return [...new Set(items)]
}

/** Like Kotlin's associateBy: the last item wins for duplicate keys. */
export function associateBy<K extends PropertyKey, T>(
  items: Iterable<T>,
  keySelector: (item: T, index: number) => K
): Partial<Record<K, T>> {
  const result: Partial<Record<K, T>> = {}
  let index = 0
  for (const item of items) {
    result[keySelector(item, index++)] = item
  }
  return result
}

export function reverseComparator<T>(comparator: Comparator<T>): Comparator<T> {
  return (a, b) => comparator(b, a)
}

/** Like Kotlin's nullsFirst: null and undefined sort before all other values. */
export function nullsFirst<T>(compare: Comparator<T>): Comparator<T | null | undefined> {
  return (a, b) => {
    if (a == null && b == null) return 0
    if (a == null) return -1
    if (b == null) return 1
    return compare(a, b)
  }
}

export function directionalComparator<T>(direction: Direction, comparator: Comparator<T>): Comparator<T> {
  switch (direction) {
    case 'none':
      return none
    case 'descending':
    case 'DESC':
      return reverseComparator(comparator)
    case 'ascending':
    case 'ASC':
      return comparator
  }
}

/** Like Kotlin's compareBy: missing values come first ascending and last descending. */
export function comparator<T, U>(
  direction: Direction,
  selector: (item: T) => U | null | undefined,
  compare: Comparator<U>
): Comparator<T> {
  const compareValues = nullsFirst(compare)
  return directionalComparator(direction, (a, b) => compareValues(selector(a), selector(b)))
}

export const natural: Comparator<string | number | null | undefined> = nullsFirst<string | number>((a, b) => {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return collator.compare(String(a), String(b))
})

export function compareBy<T>(
  direction: Direction,
  selector: (item: T) => string | number | null | undefined
): Comparator<T> {
  return comparator(direction, selector, natural)
}

export function naturalBy<T>(selector: (item: T) => string | number | null | undefined): Comparator<T> {
  return compareBy('ascending', selector)
}

export function minBy<T, K>(items: readonly T[], selector: (item: T) => K, compare: Comparator<K>): T | undefined {
  let best: { item: T; key: K } | undefined
  for (const item of items) {
    const key = selector(item)
    if (best === undefined || compare(key, best.key) < 0) {
      best = { item, key }
    }
  }
  return best?.item
}

export function maxBy<T, K>(items: readonly T[], selector: (item: T) => K, compare: Comparator<K>): T | undefined {
  return minBy(items, selector, reverseComparator(compare))
}
