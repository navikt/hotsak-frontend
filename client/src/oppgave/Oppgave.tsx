import { lazy } from 'react'

import { DokumentProvider } from '../dokument/DokumentContext.tsx'
import { AsyncBoundary } from '../felleskomponenter/AsyncBoundary.tsx'
import { Sidetittel } from '../felleskomponenter/Sidetittel.tsx'
import { useMerkOppgaveSomLest } from '../hendelse/useHendelseActions.ts'
import { JournalføringRouter } from './JournalføringRouter.tsx'
import { OppgaveProvider } from './OppgaveProvider.tsx'
import { isJournalføringsoppgave, isSaksbehandlingsoppgave, type Oppgave } from './oppgaveTypes.ts'
import { useOppgave } from './useOppgave.ts'
import { useOppgavehendelser } from './useOppgavehendelser.ts'
import { useSkyraOppgavetype } from './useSkyraOppgavetype.ts'

const Saksbilde = lazy(() => import('../saksbilde/Saksbilde.tsx'))

function OppgaveContent() {
  const { oppgave } = useOppgave()

  useMerkOppgaveSomLest(oppgave)
  useOppgavehendelser()
  useSkyraOppgavetype(oppgave.kategorisering.oppgavetype)

  return (
    <>
      <Sidetittel tittel={`Oppgave ${oppgave.oppgaveId}`} />
      <OppgaveProvider brukerFnr={oppgave.bruker?.fnr} sakId={oppgave.sakId}>
        <OppgavetypeSwitch oppgave={oppgave} />
      </OppgaveProvider>
    </>
  )
}

function OppgavetypeSwitch({ oppgave }: { oppgave: Oppgave }) {
  if (isJournalføringsoppgave(oppgave)) {
    return (
      <DokumentProvider>
        <JournalføringRouter oppgave={oppgave} />
      </DokumentProvider>
    )
  }
  if (isSaksbehandlingsoppgave(oppgave)) {
    return <Saksbilde oppgave={oppgave} />
  }
  throw new Error(`Ukjent oppgavetype: ${oppgave.kategorisering.oppgavetype}`)
}

export default function Oppgave() {
  return (
    <AsyncBoundary name="Oppgave">
      <OppgaveContent />
    </AsyncBoundary>
  )
}
