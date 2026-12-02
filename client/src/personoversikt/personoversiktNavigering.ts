import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router'

/**
 * Fnr følger historikkoppføringen (history.state), slik at personoversikten viser riktig person ved
 * tilbake/frem i nettleseren. Fnr havner ikke i URL-en eller i localStorage.
 *
 * Aktiv person i PersonContext settes ikke her, men av Personlinje når personen faktisk vises.
 */
export interface PersonoversiktState {
  fnr: string
}

export const personoversiktSti = '/personoversikt/oppgaver'

export function personoversiktState(fnr: string): PersonoversiktState {
  return { fnr }
}

export function usePersonoversiktFnr(): string {
  const { state } = useLocation()
  return isPersonoversiktState(state) ? state.fnr : ''
}

export function useNavigerTilPersonoversikt() {
  const navigate = useNavigate()
  return useCallback((fnr: string) => navigate(personoversiktSti, { state: personoversiktState(fnr) }), [navigate])
}

function isPersonoversiktState(state: unknown): state is PersonoversiktState {
  return typeof state === 'object' && state !== null && typeof (state as PersonoversiktState).fnr === 'string'
}
