import { Box, HStack } from '@navikt/ds-react'
import { useEffect, useRef, useState } from 'react'
import { Group, Panel, useDefaultLayout } from 'react-resizable-panels'

import { BrevPanel } from '../brev/BrevPanel.tsx'
import { isBreveditorbrev, isUsendtBreveditorbrev, isVedtaksbrev } from '../brev/brevSelectors.ts'
import { useBrevForSak } from '../brev/useBrev.ts'
import { environment } from '../environment.ts'
import { AsyncBoundary } from '../felleskomponenter/AsyncBoundary.tsx'
import { Personlinje } from '../felleskomponenter/personlinje/Personlinje.tsx'
import { Saksbehandlingsoppgave } from '../oppgave/oppgaveTypes.ts'
import { usePerson } from '../personoversikt/usePerson.ts'
import { useKontonummer } from '../saksbilde/useKontonummer.ts'
import { useSaksregler } from '../saksregler/useSaksregler.ts'
import { Innsenderbehovsmelding } from '../types/BehovsmeldingTypes.ts'
import { type Sak } from '../types/types.internal.ts'
import BehandlingPanel from './behandling/BehandlingPanel.tsx'
import { isBehandlingsutfallHenleggelse, isBehandlingsutfallVedtak } from './behandling/behandlingTyper.ts'
import { useBehandling } from './behandling/useBehandling.ts'
import { utledPengestøtte } from './behovsmelding/pengestøtte/pengestøtte.ts'
import { BehovsmeldingsPanel } from './BehovsmeldingsPanel.tsx'
import { GodkjennBestillingModal } from './bestilling/GodkjennBestillingModal.tsx'
import { useSakHotkeys } from './hotkeys/useSakHotkeys.ts'
import { KontaktinformasjonPanel } from './KontaktinformasjonPanel.tsx'
import { BrevManglerModal } from './modaler/BrevManglerModal.tsx'
import { BrukerManglerIOebsModal } from './modaler/BrukerManglerIOebsModal.tsx'
import { FattVedtakModal } from './modaler/FattVedtakModal.tsx'
import { HenleggModal } from './modaler/HenleggModal.tsx'
import { KontonummerManglerModal } from './modaler/KontonummerManglerModal.tsx'
import { KontonummerOppslagsfeilModal } from './modaler/KontonummerOppslagsfeilModal.tsx'
import { NotatIUtkastModal } from './modaler/NotatIUtkastModal.tsx'
import { OebsOppslagsfeilModal } from './modaler/OebsOppslagsfeilModal.tsx'
import { OverførTilGosysModal } from './modaler/OverførTilGosysModal.tsx'
import { OverførtilGosysValideringFeil } from './modaler/OverførtilGosysValideringFeil.tsx'
import { ResultatManglerModal } from './modaler/ResultatManglerModal.tsx'
import { UgyldigSnarveiModal } from './modaler/UgyldigSnarveiModal.tsx'
import { SendTilGodkjenningModal } from './modaler/SendTilGodkjenningModal.tsx'
import { SendtTilGodkjenningModal } from './modaler/SendtTilGodkjenningModal.tsx'
import { type SakModal, velgModal } from './modaler/velgModal.ts'
import { AvrundetPanel } from './paneler/AvrundetPanel.tsx'
import { ResizablePanel } from './paneler/ResizablePanel.tsx'
import { PapirsøknadPanel } from './PapirsøknadPanel.tsx'
import classes from './Sak.module.css'
import { useSakContext } from './SakContextType.ts'
import { SakKontrollPanel } from './SakKontrollPanel.tsx'
import { sidebarBredde } from './SakPanelTabTypes.tsx'
import { Sidebar } from './sidebars/Sidebar.tsx'
import { VertikalIkonBar } from './sidebars/VertikalIkonBar.tsx'
import { StickyBunnlinje } from './StickyBunnlinje.tsx'
import { useSidebar } from './useSidebar.ts'
import { useVelgFørsteDokumentForPapirsøknad } from './useVelgFørsteDokumentForPapirsøknad.ts'

function SakContent({
  oppgave,
  sak,
  behovsmelding,
}: {
  oppgave?: Saksbehandlingsoppgave
  sak: Sak
  behovsmelding: Innsenderbehovsmelding
}) {
  const [aktivModal, setAktivModal] = useState<SakModal | undefined>()
  const lukkModal = () => setAktivModal(undefined)
  const { personInfo, isLoading: personInfoLoading, manglerIOebs, oebsOppslagsfeil } = usePerson(sak.bruker.fnr)
  const { erPapirsøknad, erBestilling, harTilskudd } = useSaksregler()
  const { gjeldendeBehandling } = useBehandling()
  const mottakerFnr = harTilskudd ? utledPengestøtte(behovsmelding)?.mottaker.fnr : undefined
  const { error: kontonummerOppslagsfeil, manglerKontonummer } = useKontonummer(sak.sakId, mottakerFnr)
  useVelgFørsteDokumentForPapirsøknad()

  const {
    panelState,
    panelDispatch,
    totalVisibleMinWidth,
    henleggFormRef,
    sidebarOpenDefaultSizeRequestId,
    aktivSidebar,
  } = useSakContext()
  const { panels } = panelState

  const behandlingsutfall = gjeldendeBehandling?.utfall

  const { brevForSak, finnBrev } = useBrevForSak(sak.sakId)
  const vedtaksbrev = finnBrev(isVedtaksbrev)
  const breveditorbrev = brevForSak?.brev.filter(environment.isProd ? isBreveditorbrev : isUsendtBreveditorbrev) ?? []

  const gjenstående = gjeldendeBehandling?.gjenstående || []
  const gjenståendeForOverføringTilGosys = gjeldendeBehandling?.operasjoner.overfør.gjenstående || []

  useSakHotkeys({
    manglerIOebs,
    oebsOppslagsfeil,
    kontonummerOppslagsfeil: kontonummerOppslagsfeil !== undefined,
    manglerKontonummer,
    onVisModal: setAktivModal,
  })

  const { defaultLayout, onLayoutChanged } = useDefaultLayout({ groupId: 'sakv2', storage: localStorage })

  const behandlingsPanel = panels.behandlingspanel
  const behovsmeldingsPanel = panels.behovsmeldingspanel
  const dokumentPanel = panels.dokumentpanel
  const kontaktinformasjonPanel = panels.kontaktinformasjonpanel
  const sidePanel = panels.sidebarpanel
  const brevPanel = panels.brevpanel
  const harAutoÅpnetBrevpanel = useRef(false)

  useEffect(() => {
    if (vedtaksbrev && !harAutoÅpnetBrevpanel.current) {
      harAutoÅpnetBrevpanel.current = true
      panelDispatch({ type: 'SET_PANEL_VISIBILITY', panelId: 'brevpanel', visible: true })
    }
  }, [vedtaksbrev, panelDispatch])

  const { setSidebarPanel, handleSidebarResize } = useSidebar({
    sidePanelVisible: sidePanel.visible,
    sidePanelDefaultSize: sidebarBredde[aktivSidebar] ?? sidePanel.defaultSize,
    sidebarOpenDefaultSizeRequestId,
  })

  return (
    <Box background="neutral-moderate" className={classes.container} style={{ minWidth: `${totalVisibleMinWidth}px` }}>
      <HStack width="100%" wrap={false}>
        <Personlinje loading={personInfoLoading} person={personInfo} skjulTelefonnummer />
        <SakKontrollPanel />
      </HStack>
      <Box
        marginBlock="space-8 space-0"
        marginInline="space-8"
        className={`${classes.resizableArea} ${classes.sakHovedLayout}`}
      >
        <Group orientation="horizontal" defaultLayout={defaultLayout} onLayoutChanged={onLayoutChanged}>
          {behandlingsPanel.visible && (
            <Panel
              id="behandlingspanel"
              defaultSize={behandlingsPanel.defaultSize}
              minSize={`${behandlingsPanel.minWidth}${behandlingsPanel.minWidthUnit}`}
              groupResizeBehavior="preserve-pixel-size"
            >
              <AvrundetPanel>
                <BehandlingPanel oppgave={oppgave} sak={sak} behovsmelding={behovsmelding} />
              </AvrundetPanel>
            </Panel>
          )}
          <ResizablePanel panelId="brevpanel" panel={brevPanel} visible={brevPanel.visible}>
            <AvrundetPanel paddingBlock="space-4">
              <BrevPanel
                oppgave={oppgave}
                brev={breveditorbrev}
                initialBrevId={vedtaksbrev?.brevId ?? breveditorbrev[0]?.brevId ?? 'nytt-utkast'}
              />
            </AvrundetPanel>
          </ResizablePanel>
          <ResizablePanel
            panelId="dokumentpanel"
            panel={dokumentPanel}
            visible={dokumentPanel.visible && !erBestilling}
          >
            <AvrundetPanel>
              <PapirsøknadPanel />
            </AvrundetPanel>
          </ResizablePanel>
          <ResizablePanel
            panelId="behovsmeldingspanel"
            panel={behovsmeldingsPanel}
            visible={behovsmeldingsPanel.visible && !erPapirsøknad}
          >
            <AvrundetPanel>
              <BehovsmeldingsPanel sak={sak} behovsmelding={behovsmelding} />
            </AvrundetPanel>
          </ResizablePanel>
          <ResizablePanel
            panelId="kontaktinformasjonpanel"
            panel={kontaktinformasjonPanel}
            visible={kontaktinformasjonPanel.visible && !erPapirsøknad}
            groupResizeBehavior="preserve-pixel-size"
          >
            <AvrundetPanel>
              <KontaktinformasjonPanel sak={sak} behovsmelding={behovsmelding} />
            </AvrundetPanel>
          </ResizablePanel>

          <ResizablePanel
            panelId="sidebarpanel"
            panel={sidePanel}
            canShowResizeHandle={sidePanel.visible}
            panelRef={setSidebarPanel}
            defaultSize={sidePanel.visible ? (sidebarBredde[aktivSidebar] ?? sidePanel.defaultSize) : 0}
            collapsible
            collapsedSize={0}
            groupResizeBehavior="preserve-pixel-size"
            onResize={handleSidebarResize}
          >
            <div className={classes.sidebarPanel}>
              <Box
                background="default"
                paddingBlock="space-12 space-0"
                borderRadius="12 0 0 0"
                height="100%"
                borderColor="neutral-subtle"
                borderWidth="1 0 0 1"
              >
                <Sidebar oppgave={oppgave} />
              </Box>
            </div>
          </ResizablePanel>
        </Group>
        <VertikalIkonBar oppgave={oppgave} />
      </Box>
      <StickyBunnlinje oppgave={oppgave} sak={sak} onClick={() => modalVelger()} />
      {erBestilling && <GodkjennBestillingModal open={aktivModal === 'GODKJENN_BESTILLING'} onClose={lukkModal} />}
      <ResultatManglerModal open={aktivModal === 'RESULTAT_MANGLER'} onClose={lukkModal} />
      <BrukerManglerIOebsModal open={aktivModal === 'BRUKER_MANGLER_I_OEBS'} onClose={lukkModal} />
      <OebsOppslagsfeilModal open={aktivModal === 'OEBS_OPPSLAGSFEIL'} onClose={lukkModal} />
      <KontonummerOppslagsfeilModal open={aktivModal === 'KONTONUMMER_OPPSLAGSFEIL'} onClose={lukkModal} />
      <KontonummerManglerModal open={aktivModal === 'KONTONUMMER_MANGLER'} onClose={lukkModal} />
      {isBehandlingsutfallVedtak(behandlingsutfall) && (
        <BrevManglerModal
          open={aktivModal === 'BREV_MANGLER'}
          onClose={lukkModal}
          gjenstående={gjenstående}
          vedtaksresultat={behandlingsutfall.utfall}
        />
      )}
      {isBehandlingsutfallHenleggelse(behandlingsutfall) && (
        <BrevManglerModal
          open={aktivModal === 'BREV_MANGLER'}
          onClose={lukkModal}
          gjenstående={gjenstående}
          henleggelsesutfall={behandlingsutfall.utfall}
        />
      )}
      <NotatIUtkastModal open={aktivModal === 'NOTAT_IKKE_FERDIGSTILT'} onClose={lukkModal} />
      <UgyldigSnarveiModal open={aktivModal === 'UGYLDIG_SNARVEI'} onClose={lukkModal} />

      {isBehandlingsutfallVedtak(behandlingsutfall) && (
        <FattVedtakModal
          open={aktivModal === 'FATT_VEDTAK'}
          onClose={lukkModal}
          sak={sak}
          vedtaksresultat={behandlingsutfall.utfall}
        />
      )}
      {isBehandlingsutfallVedtak(behandlingsutfall) && (
        <SendTilGodkjenningModal
          open={aktivModal === 'SEND_TIL_GODKJENNING'}
          sak={sak}
          vedtaksresultat={behandlingsutfall.utfall}
          onClose={lukkModal}
          onSendt={() => setAktivModal('SENDT_TIL_GODKJENNING')}
        />
      )}
      <SendtTilGodkjenningModal open={aktivModal === 'SENDT_TIL_GODKJENNING'} />
      {isBehandlingsutfallHenleggelse(behandlingsutfall) && (
        <HenleggModal open={aktivModal === 'HENLEGG'} onClose={lukkModal} sak={sak} årsak={behandlingsutfall.utfall} />
      )}
      <OverførTilGosysModal open={aktivModal === 'OVERFØR_GOSYS'} onClose={lukkModal} />
      <OverførtilGosysValideringFeil
        gjenstående={gjenståendeForOverføringTilGosys}
        open={aktivModal === 'OVERFØRING_VALIDERINGSFEIL'}
        onClose={lukkModal}
      />
    </Box>
  )

  async function modalVelger() {
    const modal = velgModal({
      behandling: gjeldendeBehandling,
      manglerIOebs,
      oebsOppslagsfeil,
      kontonummerOppslagsfeil: kontonummerOppslagsfeil !== undefined,
      manglerKontonummer,
      harTilskudd,
    })
    if (modal === 'HENLEGG' && !(await henleggFormRef.current?.validate())) {
      return
    }
    setAktivModal(modal)
  }
}

export default function Sak({
  oppgave,
  sak,
  behovsmelding,
}: {
  oppgave?: Saksbehandlingsoppgave
  sak: Sak
  behovsmelding: Innsenderbehovsmelding
}) {
  return (
    <AsyncBoundary>
      <SakContent oppgave={oppgave} sak={sak} behovsmelding={behovsmelding} />
    </AsyncBoundary>
  )
}
