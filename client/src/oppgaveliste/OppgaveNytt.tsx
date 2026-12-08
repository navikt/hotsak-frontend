import { BellIcon } from '@navikt/aksel-icons'
import { Tag } from '@navikt/ds-react'
import { useMemo } from 'react'
import { isHendelseOppgaveNyttForSaksbehandlerSelector, selectHendelseBeskrivelse } from '../hendelse/hendelseSelectors'
import type { Oppgave } from '../oppgave/oppgaveTypes'
import { useInnloggetAnsatt } from '../tilgang/useTilgang'

export type OppgaveNyttProps = Oppgave

export function OppgaveNytt({ hendelser = [] }: OppgaveNyttProps) {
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
  return (
    <Tag data-color="info" icon={<BellIcon />} size="small" variant="moderate" title={title}>
      {ulesteHendelser.length}
    </Tag>
  )
}
