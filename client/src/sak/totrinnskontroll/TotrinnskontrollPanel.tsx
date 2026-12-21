import { VStack } from '@navikt/ds-react'

import { Tekst } from '../../felleskomponenter/typografi'
import { type Saksbehandlingsoppgave } from '../../oppgave/oppgaveTypes.ts'
import { useOppgaveregler } from '../../oppgave/useOppgaveregler.ts'
import { Saksstatus, TotrinnskontrollVurdering } from '../../types/types.internal'
import { SidebarPanel } from '../sidebars/SidebarPanel.tsx'
import { TotrinnskontrollForm } from './TotrinnskontrollForm'
import { TotrinnskontrollLesevisning } from './TotrinnskontrollLesevisning'
import { type SakMedTotrinnskontroll } from './totrinnskontrollTyper.ts'

export interface TotrinnskontrollPanelProps {
  oppgave?: Saksbehandlingsoppgave
  sak?: SakMedTotrinnskontroll
  error?: unknown
  klarTilGodkjenning: boolean
  bekreftelsestekst: string
}

export function TotrinnskontrollPanel({
  oppgave,
  sak,
  error,
  klarTilGodkjenning,
  bekreftelsestekst,
}: TotrinnskontrollPanelProps) {
  const { oppgaveErKlarTilBehandling, oppgaveErUnderBehandlingAvAnnenAnsatt } = useOppgaveregler(oppgave)

  if (error) {
    return (
      <SidebarPanel tittel="Totrinnskontroll">
        <Tekst>Feil ved henting av sak.</Tekst>
      </SidebarPanel>
    )
  }
  if (!sak) {
    return null
  }

  if (oppgaveErKlarTilBehandling) {
    return (
      <SidebarPanel tittel="Totrinnskontroll">
        <Tekst>Ingen saksbehandler har tatt saken enda. Velg "Ta saken" fra oppgavelisten.</Tekst>
      </SidebarPanel>
    )
  }

  const { saksstatus, totrinnskontroll } = sak

  const totrinnskontrollFullført =
    totrinnskontroll?.resultat === TotrinnskontrollVurdering.RETURNERT ||
    totrinnskontroll?.resultat === TotrinnskontrollVurdering.GODKJENT

  if (!totrinnskontrollFullført && saksstatus !== Saksstatus.FERDIGBEHANDLET && oppgaveErUnderBehandlingAvAnnenAnsatt) {
    return (
      <SidebarPanel tittel="Totrinnskontroll">
        <Tekst>En annen saksbehandler har allerede tatt denne saken.</Tekst>
      </SidebarPanel>
    )
  }

  if (!totrinnskontrollFullført && !klarTilGodkjenning) {
    return (
      <SidebarPanel tittel="Totrinnskontroll">
        <Tekst>Saken er ikke klar til godkjenning.</Tekst>
      </SidebarPanel>
    )
  }

  return (
    <SidebarPanel tittel="Totrinnskontroll">
      <VStack gap="space-20">
        <Tekst>Kontrollér opplysninger og faglige vurderinger som er gjort.</Tekst>
        {!totrinnskontrollFullført ? (
          <TotrinnskontrollForm
            totrinnskontroll={totrinnskontroll}
            klarTilGodkjenning={klarTilGodkjenning}
            bekreftelsestekst={bekreftelsestekst}
          />
        ) : (
          <TotrinnskontrollLesevisning sak={sak} />
        )}
      </VStack>
    </SidebarPanel>
  )
}
