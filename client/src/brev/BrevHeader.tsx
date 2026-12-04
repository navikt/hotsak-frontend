import { ChevronDownIcon, ChevronUpIcon, PlusCircleIcon, XMarkIcon } from '@navikt/aksel-icons'
import { Box, Button, HStack, Tabs, Tag } from '@navikt/ds-react'
import { type ReactNode } from 'react'

import { Strek } from '../felleskomponenter/Strek.tsx'
import { useClosePanel } from '../sak/paneler/usePanelHooks.ts'
import classes from './BrevHeader.module.css'
import { type Brev, BrevmalTekst } from './brevTyper.ts'

export interface BrevHeaderProps {
  brev: Brev[]
  valgtBrevId?: string
  onVelgBrev(brevId: string): void
  handlinger?: ReactNode
  oppgaveErUnderBehandlingAvInnloggetAnsatt?: boolean
  innstillingerÅpen: boolean
  onToggleInnstillinger(): void
  flereMottakere: boolean
}

export function BrevHeader({
  brev,
  valgtBrevId,
  onVelgBrev,
  handlinger,
  oppgaveErUnderBehandlingAvInnloggetAnsatt,
  innstillingerÅpen,
  onToggleInnstillinger,
  flereMottakere,
}: BrevHeaderProps) {
  const erUtkastValgt = brev.some((b) => b.brevId === valgtBrevId && b.brevstatus === 'UTKAST')
  const lukkBrevpanel = useClosePanel('brevpanel')

  return (
    <Box borderRadius="12" marginBlock="space-0 space-4">
      <HStack wrap={false}>
        <Tabs className={classes.tabs} value={valgtBrevId ?? ''} onChange={onVelgBrev} size="small">
          <Tabs.List>
            {brev.map((b) => (
              <Tabs.Tab key={b.brevId} value={b.brevId} label={BrevmalTekst[b.brevmal]} />
            ))}
            {oppgaveErUnderBehandlingAvInnloggetAnsatt && (
              <Tabs.Tab
                key="nytt-utkast"
                value="nytt-utkast"
                label="Nytt utkast"
                icon={<PlusCircleIcon fontSize="1.5rem" />}
              />
            )}
          </Tabs.List>
        </Tabs>
        <div className={classes.lukkKnapp}>
          <Button
            data-color="neutral"
            variant="tertiary"
            size="small"
            icon={<XMarkIcon title={`Lukk brevpanel`} fontSize="20px" />}
            onClick={lukkBrevpanel}
          />
        </div>
      </HStack>
      {valgtBrevId && valgtBrevId != 'nytt-utkast' && handlinger && (
        <Box padding="space-8">
          <HStack justify="space-between">
            <HStack gap="space-4">
              <>
                {erUtkastValgt && (
                  <Button
                    variant="tertiary"
                    size="small"
                    aria-expanded={innstillingerÅpen}
                    onClick={onToggleInnstillinger}
                    icon={
                      innstillingerÅpen ? <ChevronUpIcon fontSize="1.3rem" /> : <ChevronDownIcon fontSize="1.3rem" />
                    }
                  >
                    Innstillinger
                  </Button>
                )}

                {flereMottakere && (
                  <Tag variant="moderate" data-color="warning" size="small">
                    Flere mottakere
                  </Tag>
                )}
              </>
            </HStack>
            <HStack gap="space-4">{handlinger}</HStack>
          </HStack>
        </Box>
      )}
      {handlinger && <Strek style={{ marginBlock: 0 }} />}
    </Box>
  )
}
