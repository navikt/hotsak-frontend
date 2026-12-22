import { BellIcon, ChatIcon, FileIcon } from '@navikt/aksel-icons'
import { Tag } from '@navikt/ds-react'
import { useMemo, type ReactNode } from 'react'

import { isHendelseVarselForSaksbehandler, selectHendelseBeskrivelse } from '../hendelse/hendelseSelectors'
import { isOppgavehendelseNyKommentar, type Oppgave } from '../oppgave/oppgaveTypes'
import { isSakshendelseNyttDokumentJournalført } from '../sak/sakTypes'
import { useInnloggetAnsatt } from '../tilgang/useTilgang'

export interface OppgaveVarselProps {
  oppgave: Oppgave
}

export function OppgaveVarsel({ oppgave }: OppgaveVarselProps) {
  const { hendelser = [] } = oppgave
  const { id: saksbehandlerId } = useInnloggetAnsatt()
  const isHendelseVarsel = useMemo(() => isHendelseVarselForSaksbehandler(saksbehandlerId), [saksbehandlerId])
  const varsler = useMemo(() => hendelser.filter(isHendelseVarsel), [hendelser, isHendelseVarsel])
  if (!varsler.length) return null

  let icon: ReactNode = <BellIcon />
  if (varsler.every(isOppgavehendelseNyKommentar)) {
    icon = <ChatIcon />
  } else if (varsler.every(isSakshendelseNyttDokumentJournalført)) {
    icon = <FileIcon />
  }
  const title = varsler.map(selectHendelseBeskrivelse).join(', ')

  return (
    <Tag data-color="info" icon={icon} size="small" variant="moderate" title={title}>
      {varsler.length}
    </Tag>
  )
}
