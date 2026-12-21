import type { UtførtAvId } from '../tilgang/UtførtAv'

export interface HendelseBase<Type extends string = string, Data extends object = {}> {
  id: string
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
