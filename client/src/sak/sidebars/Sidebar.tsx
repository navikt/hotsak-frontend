import { ChevronRightIcon } from '@navikt/aksel-icons'
import { Box, Button } from '@navikt/ds-react'

import { ScrollablePanel } from '../../felleskomponenter/ScrollablePanel'
import { Oppgavestatus, Oppgavetype, type Saksbehandlingsoppgave } from '../../oppgave/oppgaveTypes'
import { Historikk } from '../../saksbilde/høyrekolonne/historikk/Historikk'
import { useUtlånoversikt } from '../../saksbilde/høyrekolonne/hjelpemiddeloversikt/useUtlånoversikt'
import { useSak } from '../../saksbilde/useSak'
import { Saksstatus } from '../../types/types.internal'
import { Notater } from '../notat/Notater'
import { useClosePanel } from '../paneler/usePanelHooks'
import { SidebarValg } from '../SakPanelTabTypes'
import { useSakContext } from '../SakContextType'
import { UtbetalingerPanel } from '../utbetalinger/UtbetalingerPanel'
import { TotrinnskontrollPanel } from '../totrinnskontroll/TotrinnskontrollPanel'
import { OppgaverOgDokumenter } from './OppgaverOgDokumenter'
import classes from './Sidebar.module.css'
import { SidebarPanel } from './SidebarPanel'
import { Utlånsoversikt } from './Utlånsoversikt'
import { erTilskuddsak } from '../../saksregler/erTilskuddsak'

export interface SidebarProps {
  oppgave?: Saksbehandlingsoppgave
}

export function Sidebar({ oppgave }: SidebarProps) {
  const { aktivSidebar } = useSakContext()
  const { sak } = useSak()
  useUtlånoversikt(sak?.data.bruker.fnr, sak?.data.vedtak?.vedtaksgrunnlag)
  const closePanel = useClosePanel('sidebarpanel')

  function renderActivePanel() {
    switch (aktivSidebar) {
      case SidebarValg.SAKSHISTORIKK:
        return <Historikk />
      case SidebarValg.HJELPEMIDDELOVERSIKT:
        return <Utlånsoversikt />
      case SidebarValg.NOTATER:
        return (
          <SidebarPanel tittel="Notater">
            <Notater oppgave={oppgave} />
          </SidebarPanel>
        )
      case SidebarValg.PENGESTØTTE:
        return <UtbetalingerPanel />
      case SidebarValg.TOTRINNSKONTROLL:
        return (
          <TotrinnskontrollPanel
            oppgave={oppgave}
            sak={erTilskuddsak(sak?.data) ? sak.data : undefined}
            klarTilGodkjenning={
              erÅpenGodkjenningsoppgave(oppgave) &&
              (sak?.data.saksstatus === Saksstatus.AVVENTER_GODKJENNER ||
                sak?.data.saksstatus === Saksstatus.TILDELT_GODKJENNER)
            }
            bekreftelsestekst="Vedtaket blir fattet og saken ferdigstilles. Vedtaksbrevet sendes til bruker."
          />
        )
      case SidebarValg.OPPGAVER_OG_DOKUMENTER:
        return <OppgaverOgDokumenter />
      default:
        return null
    }
  }

  return (
    <Box background="default" height="100%" position="relative" paddingBlock="space-0 space-36">
      <Button
        data-color="neutral"
        variant="tertiary"
        size="small"
        icon={<ChevronRightIcon title={`Skjul sidepanel`} fontSize="20px" />}
        onClick={closePanel}
        className={classes.closeButton}
      />
      <ScrollablePanel>{renderActivePanel()}</ScrollablePanel>
    </Box>
  )
}

function erÅpenGodkjenningsoppgave(oppgave?: Saksbehandlingsoppgave) {
  return (
    oppgave?.kategorisering.oppgavetype === Oppgavetype.GODKJENNE_VEDTAK &&
    oppgave.oppgavestatus !== Oppgavestatus.FERDIGSTILT &&
    oppgave.oppgavestatus !== Oppgavestatus.FEILREGISTRERT
  )
}
