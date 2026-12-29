import { Tag } from '@navikt/ds-react'
import { useCallback, useState } from 'react'

import { type Oppgave, Oppgavetype } from '../oppgave/oppgaveTypes.ts'
import { TaOppgaveButton } from '../oppgave/TaOppgaveButton.tsx'
import { useInnloggetAnsatt } from '../tilgang/useTilgang.ts'
import { useOppgavelisteHendelser, useOppgaveTattAvKollega } from './OppgavehendelserProvider.tsx'
import { ÅpneOppgave } from './ÅpneOppgave.tsx'

export interface TaEllerÅpneOppgaveProps {
  oppgave: Oppgave
}

export function TaEllerÅpneOppgave(props: TaEllerÅpneOppgaveProps) {
  const { oppgave } = props
  const { id: innloggetSaksbehandlerId } = useInnloggetAnsatt()
  const { registrerKonflikt } = useOppgavelisteHendelser()
  const tattAvKollega = useOppgaveTattAvKollega(oppgave.oppgaveId)
  const [isTildelt, setIsTildelt] = useState(false)
  const handleOppgavetildeling = useCallback(() => {
    setIsTildelt(true)
  }, [])
  if (isTildelt) {
    return <ÅpneOppgave oppgave={oppgave} />
  }
  const tildeltSaksbehandlerId = oppgave.tildeltSaksbehandler?.id
  if (tildeltSaksbehandlerId == null && tattAvKollega) {
    return (
      <Tag size="xsmall" variant="neutral">
        {tattAvKollega.tildeltSaksbehandler ? `Tatt av ${tattAvKollega.tildeltSaksbehandler}` : 'Tatt av kollega'}
      </Tag>
    )
  }
  const { kategorisering, totrinnskontroll } = oppgave
  // kan ikke godkjenne egen sak
  if (
    kategorisering.oppgavetype === Oppgavetype.GODKJENNE_VEDTAK &&
    totrinnskontroll?.saksbehandlerId === innloggetSaksbehandlerId
  ) {
    return <>-</>
  }

  return (
    <TaOppgaveButton
      oppgave={oppgave}
      variant="tertiary"
      size="xsmall"
      onOppgavetildeling={handleOppgavetildeling}
      onKonflikt={registrerKonflikt}
    >
      {tildeltSaksbehandlerId != null && tildeltSaksbehandlerId !== innloggetSaksbehandlerId ? 'Overta' : 'Ta oppgaven'}
    </TaOppgaveButton>
  )
}
