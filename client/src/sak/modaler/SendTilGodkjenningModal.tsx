import { VStack } from '@navikt/ds-react'

import { Tekst } from '../../felleskomponenter/typografi.tsx'
import { BekreftelsesDialog } from '../../saksbilde/komponenter/BekreftelsesDialog.tsx'
import { type Sak } from '../../types/types.internal.ts'
import { VedtaksResultat } from '../behandling/behandlingTyper.ts'
import { useBehandlingActions } from '../behandling/useBehandlingActions.ts'
import { BrevutsendingInfo } from './BrevutsendingInfo.tsx'

export interface SendTilGodkjenningModalProps {
  open: boolean
  sak: Sak
  vedtaksresultat: VedtaksResultat
  onClose(): void
  onSendt(): void
}

export function SendTilGodkjenningModal({
  open,
  sak,
  vedtaksresultat,
  onClose,
  onSendt,
}: SendTilGodkjenningModalProps) {
  const { ferdigstillBehandling, state } = useBehandlingActions()
  const erAvslag = vedtaksresultat === VedtaksResultat.AVSLÅTT

  return (
    <BekreftelsesDialog
      heading={erAvslag ? 'Vil du avslå og sende til godkjenning?' : 'Vil du innvilge og sende til godkjenning?'}
      bekreftButtonLabel="Send til godkjenning"
      open={open}
      width="700px"
      buttonSize="small"
      loading={state.loading}
      onBekreft={async () => {
        const sendt = await ferdigstillBehandling({})
        if (sendt) onSendt()
      }}
      onClose={onClose}
    >
      <VStack gap="space-16">
        <Tekst>
          {erAvslag
            ? 'Saken sendes til en annen saksbehandler for godkjenning før vedtaket fattes.'
            : 'Saken sendes til en annen saksbehandler for godkjenning før vedtaket om tilskudd fattes.'}
        </Tekst>
        <BrevutsendingInfo sak={sak} />
      </VStack>
    </BekreftelsesDialog>
  )
}
