import { ActionMenu } from '@navikt/ds-react'
import { useMemo, useState } from 'react'

import { EndreOppgaveModal } from '../oppgave/EndreOppgaveModal.tsx'
import { selectOppgavehendelseOppgaveOpprettet } from '../oppgave/oppgaveSelectors.ts'
import { type Oppgave, Statuskategori } from '../oppgave/oppgaveTypes.ts'
import { useOppgaveActions } from '../oppgave/useOppgaveActions.ts'
import { OppgaveMenu } from './OppgaveMenu.tsx'
import { useMutateOppgaver } from './useMutateOppgaver.ts'
import { useHendelseActions } from '../hendelse/useHendelseActions.ts'

export interface MineOppgaverMenuProps {
  oppgave: Oppgave
}

export function MineOppgaverMenu(props: MineOppgaverMenuProps) {
  const { oppgave } = props
  const { fjernOppgavetildeling } = useOppgaveActions(oppgave)
  const mutateOppgaver = useMutateOppgaver()
  const [endreOppgaveOpen, setEndreOppgaveOpen] = useState(false)
  const oppgavehendelseOppgaveOpprettet = useMemo(() => selectOppgavehendelseOppgaveOpprettet(oppgave), [oppgave])
  const { merkOppgavehendelseSomUlest } = useHendelseActions(oppgave)

  return (
    <>
      <OppgaveMenu>
        <ActionMenu.Item
          disabled={oppgave.statuskategori == Statuskategori.AVSLUTTET}
          onSelect={async () => {
            await fjernOppgavetildeling.trigger()
            await mutateOppgaver()
          }}
        >
          Fjern tildeling
        </ActionMenu.Item>
        {oppgavehendelseOppgaveOpprettet?.lest != null && (
          <ActionMenu.Item
            disabled={oppgave.statuskategori == Statuskategori.AVSLUTTET}
            onSelect={async () => {
              await merkOppgavehendelseSomUlest.trigger(oppgavehendelseOppgaveOpprettet.id)
              await mutateOppgaver()
            }}
          >
            Merk som ulest
          </ActionMenu.Item>
        )}
        <ActionMenu.Item
          disabled={oppgave.statuskategori == Statuskategori.AVSLUTTET}
          onSelect={() => setEndreOppgaveOpen(true)}
        >
          Endre oppgaven
        </ActionMenu.Item>
      </OppgaveMenu>
      {endreOppgaveOpen && <EndreOppgaveModal oppgave={oppgave} onClose={() => setEndreOppgaveOpen(false)} />}
    </>
  )
}
