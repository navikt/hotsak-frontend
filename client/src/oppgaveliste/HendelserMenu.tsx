import { BellIcon, CheckmarkIcon } from '@navikt/aksel-icons'
import { Badge, BodyShort, Box, Button, Detail, Dialog, Heading, HStack, VStack } from '@navikt/ds-react'
import { useCallback, useMemo, useState } from 'react'

import { FormatDateTime } from '../felleskomponenter/format/FormatDateTime'
import { MutationTriggerButton } from '../felleskomponenter/MutationTriggerButton'
import { RouterLink } from '../felleskomponenter/router'
import { isHendelseUlest, selectHendelseBeskrivelse, selectHendelseId } from '../hendelse/hendelseSelectors'
import type { HendelseBase } from '../hendelse/hendelseTypes'
import { useHendelseActions } from '../hendelse/useHendelseActions'
import { useMineHendelser } from '../hendelse/useHendelser'
import { isOppgavehendelseNyKommentar } from '../oppgave/oppgaveTypes'
import { isSakshendelseNyttDokumentJournalført } from '../sak/sakTypes'
import classes from './HendelserMenu.module.css'

export function HendelserMenu() {
  const { merkHendelserSomLest } = useHendelseActions()
  const { data: { hendelser } = { hendelser: ingenHendelser } } = useMineHendelser()
  const ulesteHendelser = useMemo(() => hendelser.filter(isHendelseUlest), [hendelser])
  const [open, setOpen] = useState(false)
  const toggle = useCallback(() => {
    setOpen((state) => !state)
  }, [])
  return (
    <>
      <Badge count={ulesteHendelser.length}>
        <Button size="xsmall" variant="tertiary" icon={<BellIcon />} onClick={toggle}>
          Varsler
        </Button>
      </Badge>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Popup position="right" withBackdrop={false}>
          <Dialog.Header>
            <Dialog.Title>Varsler</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body>
            <VStack as="ul" className={classes.hendelser} gap="space-24">
              {ulesteHendelser.map((hendelse) => (
                <HStack key={hendelse.id} as="li" align="start" justify="space-between">
                  <VStack gap="space-4">
                    <HStack align="center" gap="space-8">
                      <Detail>{hendelse.utførtAvId || 'Automatisk prosess'}</Detail>
                      <Detail>|</Detail>
                      <FormatDateTime as={Detail} dateTime={hendelse.tidspunkt} />
                    </HStack>
                    <VStack gap="space-8">
                      <HendelseBeskrivelse {...hendelse} />
                      <HendelseDetaljer {...hendelse} />
                      <HendelseLink {...hendelse} />
                    </VStack>
                  </VStack>
                  {!hendelse.lest && (
                    <Box>
                      <MerkSomLestButton {...hendelse} />
                    </Box>
                  )}
                </HStack>
              ))}
            </VStack>
          </Dialog.Body>
          <Dialog.Footer>
            <MutationTriggerButton
              size="xsmall"
              variant="secondary"
              icon={<CheckmarkIcon />}
              mutation={merkHendelserSomLest}
              arg={() => ulesteHendelser.map(selectHendelseId)}
            >
              Merk alle som lest
            </MutationTriggerButton>
            <Dialog.CloseTrigger>
              <Button size="xsmall">Lukk</Button>
            </Dialog.CloseTrigger>
          </Dialog.Footer>
        </Dialog.Popup>
      </Dialog>
    </>
  )
}

const ingenHendelser: never[] = []

function HendelseBeskrivelse(hendelse: HendelseBase) {
  return <Heading size="xsmall">{selectHendelseBeskrivelse(hendelse)}</Heading>
}

function HendelseLink(hendelse: HendelseBase) {
  if (hendelse.oppgaveId) {
    return (
      <BodyShort size="small">
        <RouterLink to={`/oppgave/${hendelse.oppgaveId}`}>Gå til oppgaven</RouterLink>
      </BodyShort>
    )
  }
  if (hendelse.sakId) {
    return (
      <BodyShort size="small">
        <RouterLink to={`/sak/${hendelse.sakId}`}>Gå til saken</RouterLink>
      </BodyShort>
    )
  }
  return null
}

function HendelseDetaljer(hendelse: HendelseBase) {
  if (isOppgavehendelseNyKommentar(hendelse)) {
    return <BodyShort size="small">{hendelse.data.tekst}</BodyShort>
  }
  if (isSakshendelseNyttDokumentJournalført(hendelse)) {
    return <BodyShort size="small">{hendelse.data.hoveddokumentTittel}</BodyShort>
  }
  return null
}

function MerkSomLestButton(props: HendelseBase) {
  const { merkHendelseSomLest } = useHendelseActions()
  return (
    <MutationTriggerButton
      size="xsmall"
      variant="secondary"
      icon={<CheckmarkIcon />}
      mutation={merkHendelseSomLest}
      arg={props.id}
    >
      Merk som lest
    </MutationTriggerButton>
  )
}
