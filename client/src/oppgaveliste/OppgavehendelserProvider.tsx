import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { type OppgaveId } from '../oppgave/oppgaveTypes.ts'
import { useOppgavehendelserForEnhet } from '../oppgave/useOppgavehendelser.ts'
import { useInnloggetAnsatt } from '../tilgang/useTilgang.ts'

export interface TattAvKollega {
  tildeltSaksbehandler?: string
}

interface OppgavehendelserContextValue {
  tattAvKollega: ReadonlyMap<OppgaveId, TattAvKollega>
  registrerKonflikt(oppgaveId: OppgaveId): void
  tømEndringer(): void
}

const tomtMap: ReadonlyMap<OppgaveId, TattAvKollega> = new Map()

const OppgavehendelserContext = createContext<OppgavehendelserContextValue>({
  tattAvKollega: tomtMap,
  registrerKonflikt() {},
  tømEndringer() {},
})

export function OppgavehendelserProvider({ children }: { children: ReactNode }) {
  const { id: innloggetAnsattId } = useInnloggetAnsatt()
  const hendelse = useOppgavehendelserForEnhet()
  const [tattAvKollega, setTattAvKollega] = useState<ReadonlyMap<OppgaveId, TattAvKollega>>(tomtMap)

  useEffect(() => {
    if (!hendelse) return
    const { oppgaveId, tildeltSaksbehandler } = hendelse
    setTattAvKollega((prev) => {
      if (tildeltSaksbehandler && tildeltSaksbehandler !== innloggetAnsattId) {
        const next = new Map(prev)
        next.set(oppgaveId, { tildeltSaksbehandler })
        return next
      }
      if (!prev.has(oppgaveId)) {
        return prev
      }
      const next = new Map(prev)
      next.delete(oppgaveId)
      return next
    })
  }, [hendelse, innloggetAnsattId])

  const registrerKonflikt = useCallback((oppgaveId: OppgaveId) => {
    setTattAvKollega((prev) => {
      const next = new Map(prev)
      if (!next.has(oppgaveId)) {
        next.set(oppgaveId, {})
      }
      return next
    })
  }, [])

  const tømEndringer = useCallback(() => {
    setTattAvKollega(tomtMap)
  }, [])

  const value = useMemo<OppgavehendelserContextValue>(
    () => ({
      tattAvKollega,
      registrerKonflikt,
      tømEndringer,
    }),
    [tattAvKollega, registrerKonflikt, tømEndringer]
  )

  return <OppgavehendelserContext value={value}>{children}</OppgavehendelserContext>
}

export function useOppgavelisteHendelser(): OppgavehendelserContextValue {
  return useContext(OppgavehendelserContext)
}

export function useOppgaveTattAvKollega(oppgaveId: OppgaveId): TattAvKollega | undefined {
  const { tattAvKollega } = useContext(OppgavehendelserContext)
  return tattAvKollega.get(oppgaveId)
}
