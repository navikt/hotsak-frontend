import { createContext } from 'react'

import type { Enhetsnummer } from '../types/hotlibs.ts'
import type { InnloggetAnsatt } from './Ansatt.ts'

export interface TilgangContextType {
  innloggetAnsatt: InnloggetAnsatt
  setValgtEnhet(nummer: Enhetsnummer): Promise<void>
}

export const initialState: TilgangContextType = {
  innloggetAnsatt: {
    id: '',
    navn: '',
    epost: '',
    grupper: [],
    enheter: [],
    gjeldendeEnhet: {
      nummer: '' as Enhetsnummer,
      navn: '',
    },
    gradering: [],
    enhetsnumre: [],
  },
  async setValgtEnhet() {},
}

export const TilgangContext = createContext<TilgangContextType>(initialState)
TilgangContext.displayName = 'Tilgang'
