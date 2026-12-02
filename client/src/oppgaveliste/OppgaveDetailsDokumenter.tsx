import { BodyLong, Box, HStack, Loader, VStack } from '@navikt/ds-react'

import { DokumentBeskrivelse } from '../dokument/DokumentBeskrivelse'
import { journalpostDokumentKey } from '../dokument/dokumentSelectors'
import { JournalposttypeTag } from '../dokument/DokumentTag'
import type { Journalpost } from '../dokument/dokumentTypes'
import { useJournalposterForSak } from '../sak/useJournalposterForSak'
import classes from './OppgaveDetailsDokumenter.module.css'
import { OppgaveDetailsItem } from './OppgaveDetailsItem'

export function OppgaveDetailsDokumenter({ sakId }: { sakId: string }) {
  const { journalposter, isLoading } = useJournalposterForSak(sakId)
  return (
    <OppgaveDetailsItem label="Dokumenter">
      {isLoading ? (
        <Loader />
      ) : (
        journalposter.map((journalpost) => (
          <VStack key={journalpost.journalpostId}>
            <OppgaveDetailsJournalpost {...journalpost} />
          </VStack>
        ))
      )}
    </OppgaveDetailsItem>
  )
}

function OppgaveDetailsJournalpost(props: Journalpost) {
  const { dokumenter, journalposttype } = props
  const [hoveddokument, ...vedlegg] = dokumenter
  return (
    <BodyLong as="ul" size="small" className={classes.dokumenter}>
      <HStack as="li" gap="space-12" align="start">
        <DokumentBeskrivelse {...hoveddokument} />
        <JournalposttypeTag journalposttype={journalposttype} />
      </HStack>
      {vedlegg.length > 0 && (
        <Box as="li" marginBlock="space-8">
          <Box as="ul" className={classes.vedlegg}>
            {vedlegg.map((dokument) => (
              <li key={journalpostDokumentKey(dokument)}>
                <DokumentBeskrivelse {...dokument} />
              </li>
            ))}
          </Box>
        </Box>
      )}
    </BodyLong>
  )
}
