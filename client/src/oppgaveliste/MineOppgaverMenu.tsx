import { ActionMenu } from '@navikt/ds-react'
import { useMemo, useState } from 'react'

import { useHendelseActions } from '../hendelse/useHendelseActions.ts'
import { EndreOppgaveModal } from '../oppgave/EndreOppgaveModal.tsx'
import { selectSisteNyOppgaveHendelse } from '../oppgave/oppgaveSelectors.ts'
import { type Oppgave, Statuskategori } from '../oppgave/oppgaveTypes.ts'
import { useOppgaveActions } from '../oppgave/useOppgaveActions.ts'
import { OppgaveMenu } from './OppgaveMenu.tsx'
import { useMutateOppgaver } from './useMutateOppgaver.ts'

export interface MineOppgaverMenuProps {
  oppgave: Oppgave
}

export function MineOppgaverMenu(props: MineOppgaverMenuProps) {
  const { oppgave } = props
  const { fjernOppgavetildeling } = useOppgaveActions(oppgave)
  const mutateOppgaver = useMutateOppgaver()
  const [endreOppgaveOpen, setEndreOppgaveOpen] = useState(false)
  const sisteNyOppgaveHendelse = useMemo(() => selectSisteNyOppgaveHendelse(oppgave), [oppgave])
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
        {sisteNyOppgaveHendelse?.lest != null && (
          <ActionMenu.Item
            disabled={oppgave.statuskategori == Statuskategori.AVSLUTTET}
            onSelect={async () => {
              await merkOppgavehendelseSomUlest.trigger(sisteNyOppgaveHendelse.id)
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
