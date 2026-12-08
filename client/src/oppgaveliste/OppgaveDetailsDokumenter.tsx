import { Button, HStack, Loader, VStack } from '@navikt/ds-react'

import { useMemo } from 'react'
import { DokumentBeskrivelse } from '../dokument/DokumentBeskrivelse'
import { journalpostDokumentKey } from '../dokument/dokumentSelectors'
import { JournalposttypeTag } from '../dokument/DokumentTag'
import type { Journalpost } from '../dokument/dokumentTypes'
import { Eksperiment } from '../felleskomponenter/Eksperiment'
import { FormatDate } from '../felleskomponenter/format/FormatDate'
import type { HendelseBase } from '../hendelse/hendelseTypes'
import type { UseHendelseActionsResponse } from '../hendelse/useHendelseActions'
import { isSakshendelseNyttDokumentJournalført } from '../sak/sakTypes'
import { useJournalposterForSak } from '../sak/useJournalposterForSak'
import classes from './OppgaveDetailsDokumenter.module.css'
import { OppgaveDetailsItem } from './OppgaveDetailsItem'

export function OppgaveDetailsDokumenter({
  sakId,
  hendelser = [],
  merkSakshendelseSomLest,
}: {
  sakId: string
  hendelser?: HendelseBase[]
  merkSakshendelseSomLest: UseHendelseActionsResponse['merkSakshendelseSomLest']
}) {
  const { journalposter, isLoading } = useJournalposterForSak(sakId)
  return (
    <OppgaveDetailsItem label="Dokumenter">
      {isLoading ? (
        <Loader />
      ) : (
        journalposter.map((journalpost) => (
          <VStack key={journalpost.journalpostId} as="ul" className={classes.dokumenter} gap="space-12">
            <OppgaveDetailsJournalpost
              {...journalpost}
              hendelser={hendelser}
              merkSakshendelseSomLest={merkSakshendelseSomLest}
            />
          </VStack>
        ))
      )}
    </OppgaveDetailsItem>
  )
}

interface OppgaveDetailsJournalpostProps extends Journalpost {
  hendelser?: HendelseBase[]
  merkSakshendelseSomLest: UseHendelseActionsResponse['merkSakshendelseSomLest']
}

function OppgaveDetailsJournalpost(props: OppgaveDetailsJournalpostProps) {
  const {
    journalpostId,
    datoOpprettet: journalpostOpprettetTid,
    dokumenter,
    journalposttype,
    hendelser,
    merkSakshendelseSomLest,
  } = props

  const nyttDokumentJournalførtHendelse = useMemo(() => {
    if (!hendelser?.length) return
    return hendelser.filter(isSakshendelseNyttDokumentJournalført).find((it) => it.data.journalpostId === journalpostId)
  }, [hendelser, journalpostId])

  return (
    <HStack as="li" align="start" gap="space-16">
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
      {nyttDokumentJournalførtHendelse && (
        <Eksperiment>
          <div>
            <Button
              type="button"
              size="xsmall"
              variant="tertiary"
              onClick={() => {
                merkSakshendelseSomLest.trigger(nyttDokumentJournalførtHendelse.id)
              }}
            >
              Merk som lest
            </Button>
          </div>
        </Eksperiment>
      )}
    </HStack>
  )
}
