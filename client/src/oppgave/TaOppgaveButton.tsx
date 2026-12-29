import { Button, type ButtonProps } from '@navikt/ds-react'
import { type MouseEventHandler } from 'react'

import { useToast } from '../felleskomponenter/toast/useToast.ts'
import { HttpError } from '../io/HttpError.ts'
import { type Oppgave, type OppgaveId } from './oppgaveTypes.ts'
import classes from './TaOppgaveButton.module.css'
import { useOppgaveActions } from './useOppgaveActions.ts'

export interface TaOppgaveButtonProps {
  oppgave: Oppgave
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
  children?: string
  onOppgavetildeling?(oppgaveId: OppgaveId): void | Promise<void>
  onKonflikt?(oppgaveId: OppgaveId): void
}

export function TaOppgaveButton(props: TaOppgaveButtonProps) {
  const {
    oppgave,
    variant = 'secondary',
    size = 'small',
    children = 'Ta oppgave',
    onOppgavetildeling,
    onKonflikt,
  } = props
  const { endreOppgavetildeling } = useOppgaveActions(oppgave, false)
  const { showWarningToast, showErrorToast } = useToast()

  const onClick: MouseEventHandler<HTMLButtonElement> = async (event) => {
    event.stopPropagation()
    try {
      await endreOppgavetildeling.trigger({})
    } catch (err: unknown) {
      if (HttpError.isHttpError(err) && (err.isConflict() || err.isPreconditionFailed())) {
        showWarningToast('Oppgaven ble nettopp tatt av en kollega')
        onKonflikt?.(oppgave.oppgaveId)
        return
      }
      showErrorToast('Kunne ikke ta oppgaven. Prøv igjen.')
      return
    }
    if (onOppgavetildeling) {
      return onOppgavetildeling(oppgave.oppgaveId)
    }
  }

  return (
    <Button
      className={classes.root}
      type="button"
      name={children}
      variant={variant}
      size={size}
      disabled={endreOppgavetildeling.isMutating}
      loading={endreOppgavetildeling.isMutating}
      onClick={onClick}
    >
      {children}
    </Button>
  )
}
