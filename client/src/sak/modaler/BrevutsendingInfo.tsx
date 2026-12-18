import { InfoCard } from '@navikt/ds-react'

import { useBrevForSak } from '../../brev/useBrev.ts'
import { Tekst } from '../../felleskomponenter/typografi.tsx'
import { usePerson } from '../../personoversikt/usePerson.ts'
import { type Sak } from '../../types/types.internal.ts'

export interface BrevutsendingInfoProps {
  sak: Sak
  varslerVedtaksresultat?: boolean
}

export function BrevutsendingInfo({ sak, varslerVedtaksresultat = true }: BrevutsendingInfoProps) {
  const { harVedtaksbrev } = useBrevForSak(sak.sakId)
  const { personInfo } = usePerson(sak.bruker.fnr)
  const harVerge = (personInfo?.vergemål?.length ?? 0) > 0

  if (!harVedtaksbrev) return null

  return (
    <InfoCard data-color="info" size="small">
      <InfoCard.Header>
        <InfoCard.Title>Du er i ferd med å sende ut et brev til bruker{harVerge ? ' og verge' : ''}</InfoCard.Title>
      </InfoCard.Header>
      <InfoCard.Content>
        <Tekst>
          Brevet vil bli sendt ut neste virkedag.
          {varslerVedtaksresultat && ' Innbygger vil da få varsel om vedtaksresultatet.'}
        </Tekst>
      </InfoCard.Content>
    </InfoCard>
  )
}
