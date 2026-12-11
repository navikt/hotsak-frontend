import { BellIcon, ChatIcon, FileIcon } from '@navikt/aksel-icons'
import { Tag } from '@navikt/ds-react'
import { useMemo, type ReactNode } from 'react'

import { isHendelseOppgaveNyttForSaksbehandlerSelector, selectHendelseBeskrivelse } from '../hendelse/hendelseSelectors'
import { isOppgavehendelseNyKommentar, type Oppgave } from '../oppgave/oppgaveTypes'
import { isSakshendelseNyttDokumentJournalført } from '../sak/sakTypes'
import { useInnloggetAnsatt } from '../tilgang/useTilgang'

export interface OppgaveNyttProps {
  oppgave: Oppgave
}

export function OppgaveNytt({ oppgave }: OppgaveNyttProps) {
  const { hendelser = [] } = oppgave
  const { id: saksbehandlerId } = useInnloggetAnsatt()
  const ulesteHendelserPredicate = useMemo(
    () => isHendelseOppgaveNyttForSaksbehandlerSelector(saksbehandlerId),
    [saksbehandlerId]
  )
  const ulesteHendelser = useMemo(
    () => hendelser.filter(ulesteHendelserPredicate),
    [hendelser, ulesteHendelserPredicate]
  )
  if (!ulesteHendelser.length) return null
  const title = ulesteHendelser.map(selectHendelseBeskrivelse).join(', ')

  let icon: ReactNode = <BellIcon />
  if (ulesteHendelser.every(isOppgavehendelseNyKommentar)) {
    icon = <ChatIcon />
  } else if (ulesteHendelser.every(isSakshendelseNyttDokumentJournalført)) {
    icon = <FileIcon />
  }

  return (
    <Tag data-color="info" icon={icon} size="small" variant="moderate" title={title}>
      {ulesteHendelser.length}
    </Tag>
  )
}
