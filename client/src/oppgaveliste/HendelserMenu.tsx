import { BellIcon, CheckmarkIcon } from '@navikt/aksel-icons'
import { Badge, BodyShort, Box, Button, Detail, Dialog, HStack, VStack } from '@navikt/ds-react'
import { useCallback, useState } from 'react'

import { FormatDateTime } from '../felleskomponenter/format/FormatDateTime'
import { RouterLink } from '../felleskomponenter/router'
import { selectHendelseBeskrivelse } from '../hendelse/hendelseSelectors'
import type { HendelseBase } from '../hendelse/hendelseTypes'
import { useMineHendelser } from '../hendelse/useHendelser'
import classes from './HendelserMenu.module.css'

export function HendelserMenu() {
  const [open, setOpen] = useState(false)
  const { data: { hendelser } = { hendelser: [] } } = useMineHendelser()
  const toggle = useCallback(() => {
    setOpen((state) => !state)
  }, [])
  return (
    <>
      <Badge count={hendelser.length}>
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
              {hendelser.map((hendelse) => (
                <HStack key={hendelse.id} as="li" align="center" justify="space-between">
                  <Box>
                    <Detail>
                      <FormatDateTime dateTime={hendelse.tidspunkt} />
                    </Detail>
                    <HendelseBeskrivelse {...hendelse} />
                  </Box>
                  {!hendelse.lest && (
                    <Box>
                      <Button size="xsmall" variant="secondary" icon={<CheckmarkIcon />}>
                        Merk som lest
                      </Button>
                    </Box>
                  )}
                </HStack>
              ))}
            </VStack>
          </Dialog.Body>
          <Dialog.Footer>
            <Button size="xsmall" variant="secondary" icon={<CheckmarkIcon />}>
              Merk alle som lest
            </Button>
            <Dialog.CloseTrigger>
              <Button size="xsmall">Lukk</Button>
            </Dialog.CloseTrigger>
          </Dialog.Footer>
        </Dialog.Popup>
      </Dialog>
    </>
  )
}

function HendelseBeskrivelse(hendelse: HendelseBase) {
  const beskrivelse = selectHendelseBeskrivelse(hendelse)
  if (hendelse.oppgaveId) {
    return <RouterLink to={`/oppgave/${hendelse.oppgaveId}`}>{beskrivelse}</RouterLink>
  }
  if (hendelse.sakId) {
    return <RouterLink to={`/sak/${hendelse.sakId}`}>{beskrivelse}</RouterLink>
  }
  return <BodyShort>{selectHendelseBeskrivelse(hendelse)}</BodyShort>
}
