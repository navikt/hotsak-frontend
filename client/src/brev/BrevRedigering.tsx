import { Loader, LocalAlert } from '@navikt/ds-react'
import { isToday } from 'date-fns'
import { useEffect } from 'react'

import { useToast } from '../felleskomponenter/toast/useToast.ts'
import { type Saksbehandlingsoppgave } from '../oppgave/oppgaveTypes.ts'
import { type Behandling, isBehandlingFerdigstilt } from '../sak/behandling/behandlingTyper.ts'
import { useSak } from '../saksbilde/useSak.ts'
import { useSaksregler } from '../saksregler/useSaksregler.ts'
import { formaterDatoLang } from '../utils/dato.ts'
import './Brev.less' // todo -> hvorfor less?
import { Breveditor } from './breveditor/Breveditor.tsx'
import { type BreveditorBrevdata, type BreveditorState, isBreveditorState } from './breveditor/breveditorTyper.ts'
import { BrevForhåndsvisning } from './BrevForhåndsvisning.tsx'
import { useBrevmal } from './brevmaler/useBrevmal.ts'
import { velgBrevmal } from './brevmaler/velgBrevmal.ts'
import classes from './BrevRedigering.module.css'
import { erFormidlerAlltidMottaker } from './brevSelectors.ts'
import { Brevmal, isBreveditorbrevUtenVedtak } from './brevTyper.ts'
import { useBrev } from './useBrev.ts'
import { useBrevActions } from './useBrevActions.ts'

export interface BrevRedigeringProps {
  oppgave: Saksbehandlingsoppgave
  behandling?: Behandling
  brevId: string
}

export function BrevRedigering({ oppgave, behandling, brevId }: BrevRedigeringProps) {
  const { sak } = useSak()
  const { brev, isLoading: brevIsLoading, error: brevError } = useBrev<BreveditorBrevdata>(brevId)
  const { oppdaterBrevutkast, redigerBrevutkast } = useBrevActions(oppgave, brev?.brevId)
  const { showInfoToast } = useToast()
  const { harTilskudd } = useSaksregler()

  const templateMarkdown = useBrevmal(
    velgBrevmal({ brevmal: brev?.brevmal, utfall: behandling?.utfall, harTilskudd }),
    brev?.målform
  )

  // sett brev tilbake til utkast hvis dato det ble ferdigstilt er før i dag, slik at det får dagens dato
  useEffect(() => {
    if (!brev?.ferdigstilt || isToday(brev.ferdigstilt)) return

    if (brev.brevmal === Brevmal.BREVEDITOR_VEDTAKSBREV && !isBehandlingFerdigstilt(behandling)) {
      redigerBrevutkast.trigger().then(() => {
        showInfoToast(
          'Brevet knyttet til denne behandlingen ble ferdigstilt før dagens dato og er nå satt tilbake til utkast. Ferdigstill brevet på nytt hvis du skal ferdigstille behandlingen.'
        )
      })
    } else if (isBreveditorbrevUtenVedtak(brev.brevmal)) {
      redigerBrevutkast.trigger()
    }
  }, [brev?.ferdigstilt])

  if (brevIsLoading) {
    return (
      <div className={classes.loaderContainer}>
        <Loader title="Laster inn brevutkast..." />
      </div>
    )
  }

  if (brevError) {
    return (
      <div className={classes.loaderContainer}>
        <LocalAlert status="warning">
          <LocalAlert.Header>
            <LocalAlert.Title>Feil med lagring av utkast</LocalAlert.Title>
          </LocalAlert.Header>
          <LocalAlert.Content>
            Får ikke kontakt med tjeneren, brev ikke tilgjengelig. Prøv igjen senere.
          </LocalAlert.Content>
        </LocalAlert>
      </div>
    )
  }

  if (!brev || !templateMarkdown) return null

  if (brev.ferdigstilt) {
    return (
      <div className="brev">
        <BrevForhåndsvisning brevId={brevId} />
      </div>
    )
  }

  const handleLagreBrev = async (state: BreveditorState, serienummer: number) => {
    await oppdaterBrevutkast.trigger({
      brevutkast: {
        brevmal: brev.brevmal,
        brevmalVersjon: brev.brevmalVersjon,
        målform: brev.målform,
        data: state,
      },
      serienummer,
    })
  }

  return (
    <div className="brev">
      <Breveditor
        placeholder="Skriv et fantastisk brev her..."
        metadata={{
          brukersNavn: sak?.data.bruker.fulltNavn || '',
          brukersFødselsnummer: sak?.data.bruker.fnr || '',
          saksnummer: Number(sak!.data.sakId),
          brevOpprettet: formaterDatoLang(new Date().toISOString()),
          saksbehandlerNavn: oppgave?.tildeltSaksbehandler?.navn || '',
          attestantsNavn: undefined,
          hjelpemiddelsentral: sak?.data.enhet.navn || 'Nav hjelpemiddelsentral',
        }}
        brevId={brev.brevId}
        templateMarkdown={templateMarkdown}
        initialState={isBreveditorState(brev.data) ? brev.data : undefined}
        initialSerienummer={brev.serienummer}
        stilarkVersjon={brev.brevmalVersjon}
        målform={brev.målform}
        spesiellePlaceholderVerdier={isBreveditorState(brev.data) ? undefined : brev.data.templateValues}
        onLagreBrev={handleLagreBrev}
        formidlerErMottaker={erFormidlerAlltidMottaker(brev.brevmal)}
      />
    </div>
  )
}
