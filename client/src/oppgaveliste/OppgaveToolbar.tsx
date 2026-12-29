import { ArrowsCirclepathIcon, TrashIcon } from '@navikt/aksel-icons'
import { Box, Button, Detail, HGrid, HStack, Tabs } from '@navikt/ds-react'

import {
  useDataGridFilterResetAllHandler,
  useIsDataGridFiltered,
} from '../felleskomponenter/data/DataGridFilterContext.ts'
import { Eksperiment } from '../felleskomponenter/Eksperiment.tsx'
import { HendelserMenu } from './HendelserMenu.tsx'
import { OppgaveColumnMenu } from './OppgaveColumnMenu.tsx'
import { OppgaveToolbarTab, useOppgavelisteContext, useOppgavelisteTabChangeHandler } from './OppgavelisteContext.tsx'
import classes from './OppgaveToolbar.module.css'
import { useOppgavelisteHotkeys } from './useOppgavelisteHotkeys.ts'

export interface OppgaveToolbarProps {
  antallOppgaver: number
  antallHastesaker: number
  antallAktive: number
  antallPåVent: number
  antallFerdigstilte?: number
  antallViste?: number
  antallEndringer?: number
  onOppdater?(): void | Promise<void>
  ferdigstilte?: boolean
  loading?: boolean
}

export function OppgaveToolbar(props: OppgaveToolbarProps) {
  const {
    antallHastesaker,
    antallAktive,
    antallPåVent,
    antallFerdigstilte,
    antallViste,
    antallEndringer,
    onOppdater,
    ferdigstilte,
    loading,
  } = props
  const { currentTab } = useOppgavelisteContext()
  const antallIFanen = {
    [OppgaveToolbarTab.AKTIVE]: antallAktive,
    [OppgaveToolbarTab.HASTESAKER]: antallHastesaker,
    [OppgaveToolbarTab.PÅ_VENT]: antallPåVent,
    [OppgaveToolbarTab.FERDIGSTILTE]: antallFerdigstilte,
  }[currentTab]
  const handleTabChanged = useOppgavelisteTabChangeHandler()
  const isDataGridFiltered = useIsDataGridFiltered(currentTab)
  const handleFilterResetAll = useDataGridFilterResetAllHandler(currentTab)
  useOppgavelisteHotkeys()
  return (
    <Box borderColor="neutral-subtleA" borderWidth="0 0 2 0" className={classes.root} padding="space-8">
      <HGrid columns="1fr 1fr" align="center" className={classes.grid}>
        <Box>
          {!loading && antallViste != null && antallIFanen != null && (
            <Detail>
              Viser {antallViste} av {antallIFanen} oppgaver
            </Detail>
          )}
        </Box>
        <HStack gap="space-32" align="center" justify="end" wrap={false}>
          {!loading && (
            <Tabs value={currentTab} size="small" onChange={handleTabChanged}>
              <Tabs.List>
                <Tabs.Tab value={OppgaveToolbarTab.AKTIVE} label={`Aktive (${antallAktive})`} />
                <Tabs.Tab value={OppgaveToolbarTab.HASTESAKER} label={`Hastesaker (${antallHastesaker})`} />
                <Tabs.Tab value={OppgaveToolbarTab.PÅ_VENT} label={`På vent (${antallPåVent})`} />
                {ferdigstilte && (
                  <Tabs.Tab value={OppgaveToolbarTab.FERDIGSTILTE} label={`Ferdigstilte (${antallFerdigstilte})`} />
                )}
              </Tabs.List>
            </Tabs>
          )}
          <HStack gap="space-8" align="center" justify="end" wrap={false}>
            {antallEndringer != null && antallEndringer > 0 && onOppdater && (
              <Button
                type="button"
                size="xsmall"
                variant="secondary"
                icon={<ArrowsCirclepathIcon aria-hidden="true" />}
                onClick={onOppdater}
              >
                Oppdater ({antallEndringer})
              </Button>
            )}
            <Button
              data-color="danger"
              type="button"
              size="xsmall"
              variant="tertiary"
              icon={<TrashIcon aria-hidden="true" />}
              onClick={handleFilterResetAll}
              disabled={!isDataGridFiltered}
              title={isDataGridFiltered ? undefined : 'Ingen filtre valgt'}
            >
              Fjern alle filtre
            </Button>
            <OppgaveColumnMenu />
            <Eksperiment>
              <HendelserMenu />
            </Eksperiment>
          </HStack>
        </HStack>
      </HGrid>
    </Box>
  )
}
