import { Detail, VStack } from '@navikt/ds-react'

import { DokumentLink } from './DokumentLink'
import type { JournalpostDokument } from './dokumentTypes'

export function DokumentBeskrivelse(props: JournalpostDokument) {
  const { journalpostId, dokumentId, tittel } = props
  return (
    <VStack gap="space-4">
      <DokumentLink journalpostId={journalpostId} dokumentId={dokumentId}>
        {tittel}
      </DokumentLink>
      <DokumentAnnetInnhold {...props} />
    </VStack>
  )
}

function DokumentAnnetInnhold(props: JournalpostDokument) {
  const { logiskeVedlegg } = props
  if (!logiskeVedlegg?.length) return null
  const annetInnhold = logiskeVedlegg.map((it) => it.tittel).join(', ')
  return <Detail as="span">{`Annet innhold: ${annetInnhold}`}</Detail>
}
