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
  const { id: ansattId } = useInnloggetAnsatt()
  const selectIsHendelseOppgaveNyttForSaksbehandler = useMemo(
    () => isHendelseOppgaveNyttForSaksbehandlerSelector(ansattId),
    [ansattId]
  )
  const nyeHendelser = useMemo(
    () => hendelser.filter(selectIsHendelseOppgaveNyttForSaksbehandler),
    [hendelser, selectIsHendelseOppgaveNyttForSaksbehandler]
  )
  if (!nyeHendelser.length) return null

  let icon: ReactNode = <BellIcon />
  if (nyeHendelser.every(isOppgavehendelseNyKommentar)) {
    icon = <ChatIcon />
  } else if (nyeHendelser.every(isSakshendelseNyttDokumentJournalført)) {
    icon = <FileIcon />
  }
  const title = nyeHendelser.map(selectHendelseBeskrivelse).join(', ')

  return (
    <Tag data-color="info" icon={icon} size="small" variant="moderate" title={title}>
      {nyeHendelser.length}
    </Tag>
  )
}
