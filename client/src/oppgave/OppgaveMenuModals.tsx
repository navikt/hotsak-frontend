import { type SpørreundersøkelseId } from '../innsikt/spørreundersøkelser.ts'
import { EndreOppgaveFraOppgave } from './EndreOppgaveFraOppgave.tsx'
import { GjenopptaOppgaveModal } from './GjenopptaOppgaveModal.tsx'
import { type Oppgave } from './oppgaveTypes.ts'
import { OverførOppgaveTilGosysModal } from './OverførOppgaveTilGosysModal.tsx'
import { SettPåVentModal } from './SettPåVentModal.tsx'

export interface OppgaveMenuModalsProps {
  oppgave: Oppgave
  spørreundersøkelseId?: SpørreundersøkelseId
}

export function OppgaveMenuModals(props: OppgaveMenuModalsProps) {
  const { oppgave, spørreundersøkelseId } = props
  return (
    <>
      <SettPåVentModal oppgave={oppgave} />
      <GjenopptaOppgaveModal oppgave={oppgave} />
      <EndreOppgaveFraOppgave oppgave={oppgave} />
      <OverførOppgaveTilGosysModal oppgave={oppgave} spørreundersøkelseId={spørreundersøkelseId} />
    </>
  )
}
