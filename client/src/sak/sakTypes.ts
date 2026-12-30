import type { EventData } from '../event/eventTypes'
import type { HendelseBase } from '../hendelse/hendelseTypes'

export interface ArtikkellinjeSak {
  id: string
  hmsArtNr: string
  artikkelnavn: string
  antall: number
  finnesIOebs: boolean
  endretArtikkel?: EndretArtikkel
  type: 'HJELPEMIDDEL' | 'TILBEHØR'
}

export interface EndretArtikkel {
  id: string
  begrunnelse: EndretArtikkelBegrunnelse
  begrunnelseFritekst?: string
}

export const EndretArtikkelBegrunnelse = {
  LAGERVARE: 'LAGERVARE',
  ANNET: 'ANNET',
  ALTERNATIV_PRODUKT_LAGERVARE: 'ALTERNATIV_PRODUKT_LAGERVARE',
  ALTERNATIV_PRODUKT_ANNET: 'ALTERNATIV_PRODUKT_ANNET',
} as const
export type EndretArtikkelBegrunnelse = Enum<typeof EndretArtikkelBegrunnelse>

export const EndretArtikkelBegrunnelseLabel: Record<EndretArtikkelBegrunnelse, string> = {
  ALTERNATIV_PRODUKT_ANNET: 'Annet',
  ALTERNATIV_PRODUKT_LAGERVARE: 'Tilgjengelig på lager',
  ANNET: 'Annet',
  LAGERVARE: 'Tilgjengelig på lager',
}

export interface SakEventData extends EventData {
  sakId: string
}

export interface JournalpostSakFerdigstiltData extends SakEventData {
  oppgaveId?: string
}

export const SakEventType = {
  journalpostSakFerdigstilt: 'journalpostSakFerdigstilt',
} as const
export type SakEventType = Enum<typeof SakEventType>

export const SakshendelseType = {
  NYTT_DOKUMENT_JOURNALFØRT: 'NYTT_DOKUMENT_JOURNALFØRT',
} as const
export type SakshendelseType = Enum<typeof SakshendelseType>

export const SakshendelseTypeLabel = {
  [SakshendelseType.NYTT_DOKUMENT_JOURNALFØRT]: 'Nytt dokument i saken',
} as const satisfies Record<SakshendelseType, string>

export type SakshendelseId = `sakshendelse-${number}`

interface SakshendelseBase<Type extends SakshendelseType, Data extends object> extends HendelseBase<
  SakshendelseId,
  Type,
  Data
> {
  sakId: string
}

export type SakshendelseNyttDokumentJournalført = SakshendelseBase<
  'NYTT_DOKUMENT_JOURNALFØRT',
  {
    journalpostId: string
    hoveddokumentId?: string
    hoveddokumentTittel?: string
  }
>

export type Sakshendelse = SakshendelseNyttDokumentJournalført

export function isSakshendelseNyttDokumentJournalført(
  hendelse?: HendelseBase
): hendelse is SakshendelseNyttDokumentJournalført {
  return hendelse != null && hendelse.type === SakshendelseType.NYTT_DOKUMENT_JOURNALFØRT
}
