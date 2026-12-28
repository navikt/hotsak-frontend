import { createContext, type Dispatch, useCallback, useContext } from 'react'

export const OppgaveModalType = {
  SETT_PÅ_VENT: 'SETT_PÅ_VENT',
  GJENOPPTA_OPPGAVE: 'GJENOPPTA_OPPGAVE',
  ENDRE_OPPGAVE: 'ENDRE_OPPGAVE',
  OVERFØR_TIL_GOSYS: 'OVERFØR_TIL_GOSYS',
} as const
export type OppgaveModalType = Enum<typeof OppgaveModalType>

export interface OppgaveState {
  isOppgaveContext: boolean
  åpenModal?: OppgaveModalType
  sakId?: string
  kommentar: {
    tekst: string
  }
}

const initialState: OppgaveState = {
  isOppgaveContext: false,
  kommentar: {
    tekst: '',
  },
}

export const OppgaveContext = createContext<OppgaveState>(initialState)
OppgaveContext.displayName = 'OppgaveContext'

export const OppgaveDispatch = createContext<Dispatch<OppgaveAction>>((state) => state)
OppgaveContext.displayName = 'OppgaveDispatch'

export function useOppgaveContext(): OppgaveState {
  return useContext(OppgaveContext)
}

export function useOppgaveDispatch(): Dispatch<OppgaveAction> {
  return useContext(OppgaveDispatch)
}

export function useOppgaveÅpneModalHandler() {
  const dispatch = useOppgaveDispatch()
  return useCallback(
    (åpenModal: OppgaveModalType) =>
      dispatch({
        type: 'åpneModal',
        åpenModal,
      }),
    [dispatch]
  )
}

export function useOppgaveLukkModalHandler() {
  const dispatch = useOppgaveDispatch()
  return useCallback(
    () =>
      dispatch({
        type: 'lukkModal',
      }),
    [dispatch]
  )
}

export interface OppgaveBaseAction {
  type: 'åpneModal' | 'lukkModal' | 'kommentar' | 'sakEndret'
}

export interface OppgaveÅpneModalAction extends OppgaveBaseAction {
  type: 'åpneModal'
  åpenModal: OppgaveModalType
}

export interface OppgaveLukkModalAction extends OppgaveBaseAction {
  type: 'lukkModal'
}

export interface OppgaveKommentarAction extends OppgaveBaseAction {
  type: 'kommentar'
  tekst: string
}

export interface OppgaveSakEndretAction extends OppgaveBaseAction {
  type: 'sakEndret'
  sakId?: string
}

export type OppgaveAction =
  OppgaveÅpneModalAction | OppgaveLukkModalAction | OppgaveKommentarAction | OppgaveSakEndretAction
