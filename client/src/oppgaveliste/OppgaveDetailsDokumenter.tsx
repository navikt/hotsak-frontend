import { HStack, Loader, VStack } from '@navikt/ds-react'

import { DokumentBeskrivelse } from '../dokument/DokumentBeskrivelse'
import { journalpostDokumentKey } from '../dokument/dokumentSelectors'
import { JournalposttypeTag } from '../dokument/DokumentTag'
import type { Journalpost } from '../dokument/dokumentTypes'
import { FormatDate } from '../felleskomponenter/format/FormatDate'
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
          <VStack key={journalpost.journalpostId} as="ul" className={classes.dokumenter} gap="space-12">
            <OppgaveDetailsJournalpost {...journalpost} />
          </VStack>
        ))
      )}
    </OppgaveDetailsItem>
  )
}

function OppgaveDetailsJournalpost(props: Journalpost) {
  const { journalpostOpprettetTid, dokumenter, journalposttype } = props
  return (
    <HStack as="li" align={dokumenter.length === 1 ? 'center' : 'start'} gap="space-16">
      <FormatDate date={journalpostOpprettetTid} />
      {dokumenter.length > 0 && (
        <VStack as="ul" className={classes.dokumenter} gap="space-8">
          {dokumenter.map((dokument) => (
            <li key={journalpostDokumentKey(dokument)}>
              <DokumentBeskrivelse {...dokument} />
            </li>
          ))}
        </VStack>
      )}
      <div>
        <JournalposttypeTag journalposttype={journalposttype} size="xsmall" />
      </div>
    </HStack>
  )
}
