import { ExternalLinkIcon, TimerPauseIcon, TimerStartIcon } from '@navikt/aksel-icons'
import { ActionMenu } from '@navikt/ds-react'
import { type ReactNode } from 'react'

import { useToast } from '../felleskomponenter/toast/useToast.ts'
import { HttpError } from '../io/HttpError.ts'
import { useUmami } from '../sporing/useUmami.ts'
import { OppgaveModalType, useOppgaveÅpneModalHandler } from './OppgaveContext.ts'
import { type Oppgave, type OppgaveId, Oppgavetype, Statuskategori } from './oppgaveTypes.ts'
import { mutateOppgave } from './useOppgave.ts'
import { useOppgaveActions } from './useOppgaveActions.ts'
import { useOppgaveregler } from './useOppgaveregler.ts'
import { useOppgaveUrl } from './useOppgaveUrl.ts'

export interface OppgaveMenuProps {
  oppgave: Oppgave
  onAction?(): unknown | Promise<unknown>
}

export function OppgaveMenu(props: OppgaveMenuProps) {
  const { oppgave, onAction } = props
  const {
    oppgaveErKlarTilBehandling,
    oppgaveErUnderBehandlingAvAnnenAnsatt,
    oppgaveErUnderBehandlingAvInnloggetAnsatt,
    oppgaveErPåVent,
  } = useOppgaveregler(oppgave)
  const { endreOppgavetildeling } = useOppgaveActions(oppgave)
  const { showWarningToast, showErrorToast } = useToast()

  if (!oppgave) {
    return null
  }

  if (oppgaveErKlarTilBehandling || oppgaveErUnderBehandlingAvAnnenAnsatt) {
    return (
      <OppgaveMenuGroup>
        <ActionMenu.Item
          onSelect={async () => {
            try {
              await endreOppgavetildeling.trigger({})
            } catch (err: unknown) {
              if (HttpError.isHttpError(err) && (err.isConflict() || err.isPreconditionFailed())) {
                showWarningToast('Oppgaven ble nettopp tatt eller endret av en kollega')
                await mutateOppgave(oppgave.oppgaveId)
                return
              }
              showErrorToast('Kunne ikke ta oppgaven. Prøv igjen.')
              return
            }
            if (onAction) return onAction()
          }}
        >
          {oppgaveErKlarTilBehandling ? 'Ta oppgaven' : 'Overta oppgaven'}
        </ActionMenu.Item>
        <GosysLinkItem oppgaveId={oppgave.oppgaveId} />
      </OppgaveMenuGroup>
    )
  }

  const isJournalføring = oppgave.kategorisering.oppgavetype === Oppgavetype.JOURNALFØRING
  return (
    <ActionMenu.Group label="Oppgave">
      {oppgaveErUnderBehandlingAvInnloggetAnsatt && oppgaveErPåVent && (
        <OppgaveModalActionMenuItem
          modal={OppgaveModalType.GJENOPPTA_OPPGAVE}
          underBehandlingAvInnloggetAnsatt
          icon={<TimerStartIcon />}
        >
          Gjenoppta oppgave
        </OppgaveModalActionMenuItem>
      )}
      {oppgaveErUnderBehandlingAvInnloggetAnsatt && !oppgaveErPåVent && (
        <OppgaveModalActionMenuItem
          modal={OppgaveModalType.SETT_PÅ_VENT}
          underBehandlingAvInnloggetAnsatt
          icon={<TimerPauseIcon />}
        >
          Sett på vent
        </OppgaveModalActionMenuItem>
      )}
      <OppgaveModalActionMenuItem
        modal={OppgaveModalType.ENDRE_OPPGAVE}
        underBehandlingAvInnloggetAnsatt={oppgaveErUnderBehandlingAvInnloggetAnsatt}
        disabled={oppgave.statuskategori === Statuskategori.AVSLUTTET}
      >
        Endre oppgaven
      </OppgaveModalActionMenuItem>
      {isJournalføring && (
        <OppgaveModalActionMenuItem
          modal={OppgaveModalType.OVERFØR_TIL_GOSYS}
          underBehandlingAvInnloggetAnsatt={oppgaveErUnderBehandlingAvInnloggetAnsatt}
        >
          Overfør til Gosys
        </OppgaveModalActionMenuItem>
      )}
      <GosysLinkItem oppgaveId={oppgave.oppgaveId} />
    </ActionMenu.Group>
  )
}

function OppgaveMenuGroup({ children }: { children: ReactNode }) {
  return <ActionMenu.Group label="Oppgave">{children}</ActionMenu.Group>
}

function OppgaveModalActionMenuItem({
  modal,
  underBehandlingAvInnloggetAnsatt,
  disabled,
  icon,
  children,
}: {
  modal: OppgaveModalType
  underBehandlingAvInnloggetAnsatt: boolean
  disabled?: boolean
  icon?: ReactNode
  children: ReactNode
}) {
  const åpneModal = useOppgaveÅpneModalHandler()
  const handleSelect = () => åpneModal(modal)
  return (
    <ActionMenu.Item disabled={!underBehandlingAvInnloggetAnsatt || disabled} onSelect={handleSelect} icon={icon}>
      {children}
    </ActionMenu.Item>
  )
}

function GosysLinkItem({ oppgaveId }: { oppgaveId: OppgaveId }) {
  const href = useOppgaveUrl(oppgaveId)
  const { logOppgaveÅpnetIGosys } = useUmami()
  return (
    <ActionMenu.Item
      as="a"
      href={href}
      target="_blank"
      onClick={logOppgaveÅpnetIGosys}
      icon={<ExternalLinkIcon />}
      iconPosition="right"
    >
      Åpne oppgaven i Gosys
    </ActionMenu.Item>
  )
}
