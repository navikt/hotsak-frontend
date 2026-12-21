import { Button, Dialog, Heading, HStack } from '@navikt/ds-react'
import { useNavigate } from 'react-router'

import { Tekst } from '../../felleskomponenter/typografi.tsx'
import { usePersonContext } from '../../personoversikt/PersonContext.tsx'
import { useNavigerTilPersonoversikt } from '../../personoversikt/personoversiktNavigering.ts'

export function SendtTilGodkjenningModal({ open }: { open: boolean }) {
  const navigate = useNavigate()
  const { fodselsnummer } = usePersonContext()
  const navigerTilPersonoversikt = useNavigerTilPersonoversikt()

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen} size="medium">
      <Dialog.Popup position="center" closeOnOutsideClick={false} width="large">
        <Dialog.Header withClosebutton={false}>
          <Dialog.Title>
            <Heading level="1" size="small">
              Saken er sendt til godkjenning
            </Heading>
          </Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <Tekst>En annen saksbehandler må godkjenne vedtaket før det fattes.</Tekst>
        </Dialog.Body>
        <Dialog.Footer>
          <HStack gap="space-16" align="center" justify="center" wrap={false}>
            <Button variant="tertiary" size="small" onClick={() => navigerTilPersonoversikt(fodselsnummer)}>
              Til personoversikten
            </Button>
            <Button variant="tertiary" size="small" onClick={() => navigate('/oppgaver/mine')}>
              Til mine oppgaver
            </Button>
            <Button variant="primary" size="small" onClick={() => navigate('/oppgaver/enhetens')}>
              Til enhetens oppgaver
            </Button>
          </HStack>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  )
}
