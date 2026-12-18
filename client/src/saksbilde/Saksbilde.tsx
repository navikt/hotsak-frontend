import { lazy, memo } from 'react'
import { useErrorBoundary } from 'react-error-boundary'

import { DokumentProvider } from '../dokument/DokumentContext'
import { AsyncBoundary } from '../felleskomponenter/AsyncBoundary.tsx'
import { PersonFeilmelding } from '../felleskomponenter/feil/PersonFeilmelding'
import { Personlinje } from '../felleskomponenter/personlinje/Personlinje.tsx'
import { Sidetittel } from '../felleskomponenter/Sidetittel.tsx'
import { type Saksbehandlingsoppgave } from '../oppgave/oppgaveTypes.ts'
import { usePerson } from '../personoversikt/usePerson'
import { Behandlingsutfall, isBehandlingsutfallOverføring } from '../sak/behandling/behandlingTyper.ts'
import { useBehandling } from '../sak/behandling/useBehandling.ts'
import { SakbrukerinnstillingerProvider } from '../sak/SakbrukerinnstillingerProvider.tsx'
import { SakProvider } from '../sak/SakProvider.tsx'
import { useSaksregler } from '../saksregler/useSaksregler.ts'
import { Saksstatus, type SakBase } from '../types/types.internal'
import { OverførtGosysVisning } from './OverførtGosysVisning'
import { SakLoader } from './SakLoader'
import classes from './Saksbilde.module.css'
import { useBehovsmelding } from './useBehovsmelding'
import { useSak } from './useSak'

const Barnebrillesaksbilde = lazy(() => import('./barnebriller/Barnebrillesaksbilde'))
const Sak = lazy(() => import('../sak/Sak.tsx'))

const SaksbildeContent = memo(({ oppgave }: { oppgave?: Saksbehandlingsoppgave }) => {
  const { sak, isLoading: isSakLoading, error: sakError } = useSak()
  const { erBarnebrillesak } = useSaksregler()
  const { behovsmelding, isLoading: isBehovsmeldingLoading, error: behovsmeldingError } = useBehovsmelding()
  const { showBoundary } = useErrorBoundary()
  const { personInfo, error: personInfoError, isLoading: personInfoLoading } = usePerson(sak?.data.bruker.fnr)
  const { gjeldendeBehandling } = useBehandling()

  if (isSakLoading || personInfoLoading || isBehovsmeldingLoading) return <SakLoader />

  if (personInfoError) {
    return <PersonFeilmelding personError={personInfoError} />
  }

  if (sakError) {
    showBoundary(sakError)
  }
  if (behovsmeldingError) {
    showBoundary(behovsmeldingError)
  }

  // TODO: Bedre og finere feilmelding her
  if (!sak || !behovsmelding) return <div>Fant ikke sak eller behovsmelding</div>

  const sakData = sak.data

  if (erFerdigstiltOppgaveOgOverførtTilGosys(oppgave, sakData, gjeldendeBehandling?.utfall)) {
    return <OverførtGosysVisning />
  }

  if (erBarnebrillesak) {
    return (
      <div className={classes.wrapper}>
        <Sidetittel tittel={`Sak ${sakData.sakId}`} />
        <Personlinje loading={personInfoLoading} person={personInfo} skjulTelefonnummer />
        <DokumentProvider>
          <Barnebrillesaksbilde oppgave={oppgave} />
        </DokumentProvider>
      </div>
    )
  }

  return (
    <div className={classes.wrapper}>
      <Sidetittel tittel={`Sak ${sakData.sakId}`} />
      <SakProvider sakstype={sakData.sakstype}>
        <SakbrukerinnstillingerProvider>
          <DokumentProvider>
            <Sak oppgave={oppgave} sak={sakData} behovsmelding={behovsmelding} />
          </DokumentProvider>
        </SakbrukerinnstillingerProvider>
      </SakProvider>
    </div>
  )
})

export default function Saksbilde({ oppgave }: { oppgave?: Saksbehandlingsoppgave }) {
  return (
    <AsyncBoundary name="Saksbilde" suspenseFallback={<SakLoader />}>
      <SaksbildeContent oppgave={oppgave} />
    </AsyncBoundary>
  )
}

function erFerdigstiltOppgaveOgOverførtTilGosys(
  oppgave?: Saksbehandlingsoppgave,
  sak?: SakBase,
  utfall?: Behandlingsutfall
) {
  if (!sak) return false

  if (!oppgave && sak.saksstatus == Saksstatus.OVERFØRT_GOSYS) return true

  if (!oppgave) return false

  return (
    (oppgave.oppgavestatus === 'FERDIGSTILT' || oppgave.oppgavestatus === 'FEILREGISTRERT') &&
    isBehandlingsutfallOverføring(utfall)
  )
}
