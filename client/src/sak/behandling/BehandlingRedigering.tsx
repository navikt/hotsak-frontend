import {
  Box,
  Button,
  Heading,
  HelpText,
  HStack,
  InfoCard,
  InlineMessage,
  Radio,
  RadioGroup,
  Select,
  VStack,
} from '@navikt/ds-react'
import { useState } from 'react'

import { ExclamationmarkTriangleIcon } from '@navikt/aksel-icons'
import { GJELDENDE_STILARK_VERSJON } from '../../brev/breveditor/html/byggDokument.ts'
import { isVedtaksbrev } from '../../brev/brevSelectors.ts'
import { Målform } from '../../brev/brevTyper.ts'
import { SlettBrevModal } from '../../brev/SlettBrevModal.tsx'
import { useBrevForSak } from '../../brev/useBrev.ts'
import { useBrevActions } from '../../brev/useBrevActions.ts'
import { useToast } from '../../felleskomponenter/toast/useToast.ts'
import { TextContainer } from '../../felleskomponenter/typografi.tsx'
import { Saksbehandlingsoppgave } from '../../oppgave/oppgaveTypes.ts'
import { useSaksregler } from '../../saksregler/useSaksregler.ts'
import { useClosePanel, useSetPanelVisibility } from '../paneler/usePanelHooks.ts'
import { useSakContext } from '../SakContextType.ts'
import classes from './BehandlingPanel.module.css'
import {
  Gjenstående,
  Henleggelsesårsak,
  isBehandlingsutfallHenleggelse,
  isBehandlingsutfallOverføring,
  isBehandlingsutfallVedtak,
  OverførtTil,
  UtfallLåst,
  VedtaksResultat,
  type Behandling,
} from './behandlingTyper.ts'
import { HenleggForm } from './HenleggForm.tsx'
import { useBehandlingActions } from './useBehandlingActions.ts'
import { VisBrevKnapp } from './VisBrevKnapp.tsx'

export interface BehandlingRedigeringProps {
  oppgave?: Saksbehandlingsoppgave
  behandling?: Behandling
}

export function BehandlingRedigering({ oppgave, behandling }: BehandlingRedigeringProps) {
  const { henleggFormRef } = useSakContext()
  const closePanel = useClosePanel('brevpanel')
  const setBrevpanelVisibility = useSetPanelVisibility('brevpanel')
  const { harVedtaksbrev, finnBrev } = useBrevForSak(behandling?.sakId)
  const { ferdigstillBehandling, lagreBehandling } = useBehandlingActions()
  const vedtaksbrevId = finnBrev(isVedtaksbrev)?.brevId
  const { opprettBrevutkast, slettBrevutkast } = useBrevActions(oppgave, vedtaksbrevId)
  const { showSuccessToast } = useToast()
  const [målform, setMålform] = useState<Målform>(Målform.BOKMÅL)

  const vedtaksresultat = isBehandlingsutfallVedtak(behandling?.utfall) ? behandling.utfall.utfall : undefined
  const henleggelseUtfall = isBehandlingsutfallHenleggelse(behandling?.utfall) ? behandling.utfall : undefined
  const erBehandlingsutfallOverføring = behandling?.utfall && isBehandlingsutfallOverføring(behandling.utfall)
  const erHenleggelse = henleggelseUtfall != null
  const gjenstående = behandling?.gjenstående || []
  const brevPåkrevd = gjenstående.includes(Gjenstående.BREV_MANGLER)

  // todo -> sjekk brevene på saken direkte?
  const harBrevutkast = !!behandling?.utfallLåst?.includes(UtfallLåst.HAR_VEDTAKSBREV)
  const kanOppretteBrev = !harBrevutkast
  const brevutkastFerdigstilt = harBrevutkast && !gjenstående.includes(Gjenstående.BREV_IKKE_FERDIGSTILT)

  const handleSlettBrevutkast = async () => {
    if (!harVedtaksbrev) return
    await slettBrevutkast.trigger()
    closePanel()
  }

  const handleOpprettBrevutkast = async () => {
    if (behandling) {
      await opprettBrevutkast.trigger({
        brevutkast: {
          brevmal: 'BREVEDITOR_VEDTAKSBREV',
          brevmalVersjon: GJELDENDE_STILARK_VERSJON,
          målform,
          data: {},
        },
        behandlingId: behandling.behandlingId.toString(),
      })
      setBrevpanelVisibility(true)
    }
  }

  const henlegg = async () => {
    await ferdigstillBehandling.trigger({})
    if (!harVedtaksbrev) closePanel()
    showSuccessToast('Saken er henlagt')
  }

  const lagreHenleggelse = (utfall: Henleggelsesårsak | undefined, begrunnelse?: string) =>
    lagreBehandling.trigger({ type: 'HENLEGGELSE', utfall, begrunnelse })

  const lagreOverføring = () => lagreBehandling.trigger({ type: 'OVERFØRING', utfall: OverførtTil.GOSYS })

  return (
    <VStack gap="space-16" paddingInline="space-0 space-8">
      <VedtaksResultatVelger
        behandling={behandling}
        utfall={vedtaksresultat}
        erHenleggelse={erHenleggelse}
        harBrevutkast={harBrevutkast}
        onSlettBrevutkast={handleSlettBrevutkast}
      />
      {(vedtaksresultat || erHenleggelse || erBehandlingsutfallOverføring) && (
        <TextContainer>
          <Box paddingInline="space-8 space-0">
            <VStack gap="space-12">
              {(erHenleggelse || erBehandlingsutfallOverføring) && (
                <HenleggForm
                  ref={henleggFormRef}
                  onHenleggelse={henlegg}
                  onSave={lagreHenleggelse}
                  onOverføringValgt={lagreOverføring}
                  defaultÅrsak={erBehandlingsutfallOverføring ? undefined : henleggelseUtfall?.utfall}
                  defaultBegrunnelse={erBehandlingsutfallOverføring ? undefined : henleggelseUtfall?.begrunnelse}
                  overføringTilGosys={erBehandlingsutfallOverføring === true}
                  sakId={behandling?.sakId}
                />
              )}

              {!isBehandlingsutfallOverføring(behandling?.utfall) && (
                <Heading level="2" size="xsmall">
                  {erHenleggelse ? 'Brev' : 'Vedtaksbrev'}
                </Heading>
              )}

              {!harBrevutkast && !erHenleggelse && (
                <UnderrettBruker vedtaksresultat={vedtaksresultat} brevPåkrevd={brevPåkrevd} />
              )}

              {!harBrevutkast && erHenleggelse && (
                <TextContainer>
                  <InlineMessage status="info" size="small">
                    {brevPåkrevd
                      ? 'Du må sende brev om henleggelsen når søknaden er trukket av brukeren.'
                      : 'Du må selv vurdere om det er behov for å sende brev om henleggelsen.'}
                  </InlineMessage>
                </TextContainer>
              )}

              {kanOppretteBrev && !isBehandlingsutfallOverføring(behandling?.utfall) && (
                <VStack gap="space-8">
                  <RadioGroup
                    legend="Målform"
                    size="small"
                    value={målform}
                    onChange={(value: Målform) => setMålform(value)}
                  >
                    <Radio value={Målform.BOKMÅL}>Bokmål</Radio>
                    <Radio value={Målform.NYNORSK}>Nynorsk</Radio>
                  </RadioGroup>
                  <div>
                    <Button
                      variant={
                        (vedtaksresultat && brevPåkrevd) ||
                        henleggelseUtfall?.utfall === Henleggelsesårsak.SØKNAD_TRUKKET
                          ? 'primary'
                          : 'secondary'
                      }
                      size="small"
                      loading={opprettBrevutkast.isMutating}
                      onClick={handleOpprettBrevutkast}
                    >
                      {erHenleggelse ? 'Opprett brev' : 'Opprett vedtaksbrev'}
                    </Button>
                  </div>
                </VStack>
              )}

              {harVedtaksbrev && <VisBrevKnapp erHenleggelse={erHenleggelse} />}

              {brevutkastFerdigstilt && (
                <InlineMessage status="info" size="small">
                  Du har markert brevet som ferdigstilt, og kan gå videre til å fatte vedtaket. Brevet blir lagt til
                  utsending etter at vedtaket er fattet.
                </InlineMessage>
              )}

              {harBrevutkast && !brevutkastFerdigstilt && (
                <InlineMessage status="info" size="small">
                  Ferdigstill utkastet i brevpanelet. Brevet blir lagt til utsending etter at vedtaket er fattet.
                </InlineMessage>
              )}
            </VStack>
          </Box>
        </TextContainer>
      )}
      {isBehandlingsutfallOverføring(behandling?.utfall) && (
        <InfoCard data-color="warning">
          <InfoCard.Header icon={<ExclamationmarkTriangleIcon aria-hidden />}>
            <InfoCard.Title>Du må overføre saken til Gosys og rydde opp i dokumentene</InfoCard.Title>
          </InfoCard.Header>
          <InfoCard.Content>
            Hotsak mangler funksjonalitet for å håndtere avvik. Du må overføre saken til Gosys og følge rutinen som
            gjelder for håndtering av denne typen avvik.
          </InfoCard.Content>
        </InfoCard>
      )}
    </VStack>
  )
}

function UnderrettBruker({
  vedtaksresultat,
  brevPåkrevd,
}: {
  vedtaksresultat?: VedtaksResultat
  brevPåkrevd: boolean
}) {
  if (!vedtaksresultat) {
    return null
  }

  let tekst: string
  switch (vedtaksresultat) {
    case VedtaksResultat.INNVILGET:
      tekst = brevPåkrevd
        ? 'Du må sende vedtaksbrev ved innvilgelse av tilskudd.'
        : 'Du må selv vurdere om det er behov for å sende vedtaksbrev.'
      break
    case VedtaksResultat.DELVIS_INNVILGET:
      tekst = 'Du må sende vedtaksbrev ved delvis innvilgelse.'
      break
    case VedtaksResultat.AVSLÅTT:
      tekst = 'Du må sende vedtaksbrev ved avslag.'
      break
    default:
      return null
  }

  return (
    <TextContainer>
      <InlineMessage status="info" size="small">
        {tekst}
      </InlineMessage>
    </TextContainer>
  )
}

function VedtaksResultatVelger({
  behandling,
  utfall,
  erHenleggelse,
  harBrevutkast,
  onSlettBrevutkast,
}: {
  behandling?: Behandling
  utfall?: VedtaksResultat
  erHenleggelse: boolean
  harBrevutkast: boolean
  onSlettBrevutkast(): Promise<void>
}) {
  const { lagreBehandling } = useBehandlingActions()
  const { harTilskudd } = useSaksregler()
  const [visSlettBrevutkastModal, setVisSlettBrevutkastModal] = useState(false)

  const HENLEGGELSE_VALUE = 'HENLEGGELSE'
  const erBehandlingsutfallOverføring = behandling?.utfall && isBehandlingsutfallOverføring(behandling.utfall)
  const currentValue = erBehandlingsutfallOverføring
    ? OverførtTil.GOSYS
    : erHenleggelse
      ? HENLEGGELSE_VALUE
      : (utfall ?? '')

  return (
    <>
      <HStack gap="space-2" paddingInline="space-8 space-0">
        <Heading size="xsmall" level="2" spacing={false}>
          Vurderingen din
        </Heading>
        <HelpText title="Vurderingsinformasjon">
          {harTilskudd
            ? 'Vurder om søknaden skal innvilges, avslås eller henlegges. '
            : 'Vurder om søknaden skal innvilges, delvis innvilges, avslås eller henlegges. '}
          Resultatet du setter blir først synlig for brukeren dagen etter at du har ferdigstilt saken i Hotsak.
        </HelpText>
      </HStack>
      <VStack paddingInline="space-8 space-0" gap="space-12">
        <Select
          size="small"
          label="Resultat"
          readOnly={harBrevutkast || erBehandlingsutfallOverføring}
          className={classes.selectAuto}
          value={currentValue}
          autoComplete="off"
          onChange={async (e) => {
            const value = e.target.value
            if (value === currentValue) {
              return
            }
            if (value === HENLEGGELSE_VALUE) {
              await lagreBehandling.trigger({ type: HENLEGGELSE_VALUE, utfall: undefined })
            } else if (value !== '') {
              await lagreBehandling.trigger({ utfall: value as VedtaksResultat, type: 'VEDTAK' })
            } else {
              await lagreBehandling.trigger(undefined)
            }
          }}
        >
          <option value="">-- Velg resultat --</option>
          <option value={VedtaksResultat.INNVILGET}>Innvilget</option>
          {!harTilskudd && <option value={VedtaksResultat.DELVIS_INNVILGET}>Delvis innvilget</option>}
          <option value={VedtaksResultat.AVSLÅTT}>Avslått</option>
          <option value={HENLEGGELSE_VALUE}>Henlagt</option>
          {erBehandlingsutfallOverføring && <option value={OverførtTil.GOSYS}>Overført til Gosys</option>}
        </Select>
        {harBrevutkast && (
          <div>
            <Button variant="tertiary" size="small" onClick={() => setVisSlettBrevutkastModal(true)}>
              Endre vurdering
            </Button>
          </div>
        )}
      </VStack>
      <SlettBrevModal
        heading="Du må slette brevutkastet ditt før du kan endre resultatet"
        tekst="Du har begynt på et utkast til vedtaksbrev. Dette må slettes før du kan endre resultatet. Hvis du sletter brevet, kan det ikke gjenopprettes."
        width="700px"
        loading={false} // fixme
        open={visSlettBrevutkastModal}
        onClose={() => setVisSlettBrevutkastModal(false)}
        onBekreft={async () => {
          await onSlettBrevutkast()
          setVisSlettBrevutkastModal(false)
        }}
      />
    </>
  )
}
