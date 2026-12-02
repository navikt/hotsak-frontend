/**
 * Typer fra `hotsak-api/core`.
 */

import type { Personnavn } from './hotlibs'

export interface FødselsnummerOgNavn {
  fnr: string
  navn: Personnavn
  fulltNavn?: string
}

export interface KodeTerm {
  kode: string
  term: string
}
