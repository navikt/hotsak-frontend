import { useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

import { environment } from '../environment'
import { PersonContext } from './PersonContext'

export function PersonProvider({
  initialFnr = sessionFnr.get(),
  children,
}: {
  initialFnr?: string
  children: ReactNode
}) {
  const [fodselsnummer, setState] = useState(initialFnr)
  const parentSetFodselsnummer = useContext(PersonContext)?.setFodselsnummer

  const setFodselsnummer = useCallback(
    (fnr: string | ((gjeldende: string) => string)) => {
      if (typeof fnr === 'string') sessionFnr.set(fnr)
      setState(fnr)
      parentSetFodselsnummer?.(fnr)
    },
    [parentSetFodselsnummer]
  )

  const value = useMemo(() => ({ fodselsnummer, setFodselsnummer }), [fodselsnummer, setFodselsnummer])
  return <PersonContext value={value}>{children}</PersonContext>
}

const sessionFnr = {
  KEY: 'devFnr',
  get() {
    return sessionStorage.getItem(this.KEY) ?? ''
  },
  set(fnr: string) {
    if (window && environment.isLocal) sessionStorage.setItem(this.KEY, fnr)
  },
} as const
