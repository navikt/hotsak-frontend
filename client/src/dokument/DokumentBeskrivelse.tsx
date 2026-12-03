import { BodyShort, Detail, HStack, VStack, type BodyShortProps } from '@navikt/ds-react'

import { DokumentLink } from './DokumentLink'
import { JournalposttypeTag } from './DokumentTag'
import type { JournalpostDokument, Journalposttype } from './dokumentTypes'

export interface DokumentBeskrivelseProps extends JournalpostDokument {
  journalposttype?: Journalposttype
  size?: BodyShortProps['size']
}

export function DokumentBeskrivelse(props: DokumentBeskrivelseProps) {
  const { journalpostId, dokumentId, tittel, journalposttype, size = 'small' } = props
  return (
    <VStack gap="space-4">
      <BodyShort as={HStack} align="center" gap="space-12" size={size}>
        <DokumentLink journalpostId={journalpostId} dokumentId={dokumentId}>
          {tittel}
        </DokumentLink>
        <JournalposttypeTag journalposttype={journalposttype} size="xsmall" />
      </BodyShort>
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
