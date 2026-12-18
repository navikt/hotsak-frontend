import { ClockDashedIcon, PersonEnvelopeIcon, PersonGavelIcon } from '@navikt/aksel-icons'
import { Box, Button, Tooltip, VStack } from '@navikt/ds-react'
import { useEffect, useRef } from 'react'

import { useOppgavekommentarerForSak } from '../../oppgave/kommentar/useOppgavekommentarer'
import { Oppgavetype, type Saksbehandlingsoppgave } from '../../oppgave/oppgaveTypes'
import { useSak } from '../../saksbilde/useSak'
import { useSaksregler } from '../../saksregler/useSaksregler'
import { erTilskuddsak } from '../../saksregler/erTilskuddsak'
import { NotaterIcon } from '../notat/NotaterIcon'
import { UtlånsoversiktIcon } from '../notat/UtlånsoversiktIcon'
import { useNotater } from '../notat/useNotater'
import { PengestøtteIcon } from '../utbetalinger/PengestøtteIcon'
import { SidebarValg } from '../SakPanelTabTypes'
import { useSakContext } from '../SakContextType'
import classes from './VertikalIkonBar.module.css'

export interface VertikalIkonBarProps {
  oppgave?: Saksbehandlingsoppgave
}

export function VertikalIkonBar({ oppgave }: VertikalIkonBarProps) {
  const { sak } = useSak()
  const { aktivSidebar, setAktivSidebar, panelState } = useSakContext()
  const { antallKommentarer, harHentetKommentarer } = useOppgavekommentarerForSak(sak?.data.sakId)
  const sidePanel = panelState.panels.sidebarpanel
  const { antallNotater, harHentetNotater } = useNotater(sak?.data.sakId)
  const sidebarErInitialisert = useRef(false)
  const { harTilskudd } = useSaksregler()

  const totaltAntall = antallNotater + antallKommentarer
  const harTotrinnskontroll = erTilskuddsak(sak?.data) && !!sak.data.totrinnskontroll
  const erTotrinnsoppgave =
    oppgave?.kategorisering.oppgavetype === Oppgavetype.GODKJENNE_VEDTAK ||
    oppgave?.kategorisering.oppgavetype === Oppgavetype.BEHANDLE_UNDERKJENT_VEDTAK

  useEffect(() => {
    if (!sak || sidebarErInitialisert.current) return

    if (harTilskudd) {
      sidebarErInitialisert.current = true
      setAktivSidebar(erTotrinnsoppgave ? SidebarValg.TOTRINNSKONTROLL : SidebarValg.PENGESTØTTE)
      return
    }

    if (!harHentetNotater || !harHentetKommentarer) return

    sidebarErInitialisert.current = true
    if (totaltAntall > 0) {
      setAktivSidebar(SidebarValg.NOTATER)
    }
  }, [sak, harTilskudd, erTotrinnsoppgave, totaltAntall, harHentetNotater, harHentetKommentarer, setAktivSidebar])

  function velgSidebar(sidebar: SidebarValg) {
    sidebarErInitialisert.current = true
    setAktivSidebar(sidebar)
  }

  function aktivKlasse(sidebar: SidebarValg) {
    return sidePanel.visible && aktivSidebar === sidebar ? classes.aktiv : undefined
  }

  return (
    <Box
      background="default"
      paddingBlock="space-12 space-0"
      borderRadius="0 12 0 0"
      height="100%"
      borderColor="neutral-subtle"
      borderWidth="1 1 0 1"
    >
      <VStack align="center" gap="space-12" paddingInline="space-4">
        <Tooltip content="Sakshistorikk" placement="left">
          <Button
            onClick={() => velgSidebar(SidebarValg.SAKSHISTORIKK)}
            size="small"
            className={aktivKlasse(SidebarValg.SAKSHISTORIKK)}
            icon={<ClockDashedIcon title="Sakshistorikk" />}
            variant="tertiary"
            data-color="neutral"
          />
        </Tooltip>
        <Tooltip content="Utlånsoversikt" placement="left">
          <Button
            size="small"
            variant="tertiary"
            data-color="neutral"
            className={aktivKlasse(SidebarValg.HJELPEMIDDELOVERSIKT)}
            onClick={() => velgSidebar(SidebarValg.HJELPEMIDDELOVERSIKT)}
            icon={<UtlånsoversiktIcon />}
          />
        </Tooltip>
        {harTotrinnskontroll && (
          <Tooltip content="Totrinnskontroll" placement="left">
            <Button
              size="small"
              variant="tertiary"
              data-color="neutral"
              className={aktivKlasse(SidebarValg.TOTRINNSKONTROLL)}
              onClick={() => velgSidebar(SidebarValg.TOTRINNSKONTROLL)}
              icon={<PersonGavelIcon title="Totrinnskontroll" />}
            />
          </Tooltip>
        )}
        {harTilskudd && (
          <Tooltip content="Pengestøtte" placement="left">
            <Button
              size="small"
              variant="tertiary"
              data-color="neutral"
              className={aktivKlasse(SidebarValg.PENGESTØTTE)}
              onClick={() => velgSidebar(SidebarValg.PENGESTØTTE)}
              icon={<PengestøtteIcon />}
            />
          </Tooltip>
        )}
        <Tooltip content="Notater" placement="left">
          <Button
            size="small"
            variant="tertiary"
            data-color="neutral"
            className={aktivKlasse(SidebarValg.NOTATER)}
            onClick={() => velgSidebar(SidebarValg.NOTATER)}
            icon={<NotaterIcon oppgaveId={oppgave?.oppgaveId} sakId={sak?.data.sakId} />}
          />
        </Tooltip>
        <Tooltip content="Oppgaver og dokumenter på bruker" placement="left">
          <Button
            size="small"
            variant="tertiary"
            data-color="neutral"
            className={aktivKlasse(SidebarValg.OPPGAVER_OG_DOKUMENTER)}
            onClick={() => velgSidebar(SidebarValg.OPPGAVER_OG_DOKUMENTER)}
            icon={<PersonEnvelopeIcon />}
          />
        </Tooltip>
      </VStack>
    </Box>
  )
}
