import type { OppgavehendelseId } from '../oppgave/oppgaveTypes'
import type { SakshendelseId } from '../sak/sakTypes'
import type { UtførtAvId } from '../tilgang/UtførtAv'

export type HendelseId = OppgavehendelseId | SakshendelseId

export interface HendelseBase<
  ID extends HendelseId = HendelseId,
  Type extends string = string,
  Data extends object = {},
> {
  id: ID
  type: Type
  data: Data
  tidspunkt: Instant
  utførtAvId?: UtførtAvId
  lest?: Instant

  oppgaveId?: string
  sakId?: string
}

export interface FinnHendelserResponse {
  hendelser: HendelseBase[]
}
