import { SAK_HOTKEYS } from '../../hotkeys/hotkeys.ts'
import { useHotkey } from '../../hotkeys/useHotkey.ts'
import { useOppgave } from '../../oppgave/useOppgave.ts'
import { useOppgaveUrl } from '../../oppgave/useOppgaveUrl.ts'
import { useOppgaveregler } from '../../oppgave/useOppgaveregler.ts'
import { useSaksregler } from '../../saksregler/useSaksregler.ts'
import { useUmami } from '../../sporing/useUmami.ts'
import { Gjenstående, isBehandlingsutfallVedtak, VedtaksResultat } from '../behandling/behandlingTyper.ts'
import { useBehandling } from '../behandling/useBehandling.ts'
import { useBehandlingActions } from '../behandling/useBehandlingActions.ts'

export function useSakHotkeys({
  onAnnetResultat,
  onBrevMangler,
  onNotatIkkeFerdigstilt,
  onFattVedtak,
  onGodkjenneBestilling,
}: {
  onAnnetResultat: () => void
  onBrevMangler: () => void
  onNotatIkkeFerdigstilt: () => void
  onFattVedtak: () => void
  onGodkjenneBestilling: () => void
}) {
  const { oppgave } = useOppgave()
  const { erSøknad, erBestilling, harTilskudd } = useSaksregler()
  const oppgaveUrl = useOppgaveUrl(oppgave?.oppgaveId)
  const { oppgaveErUnderBehandlingAvInnloggetAnsatt } = useOppgaveregler(oppgave)
  const { logOppgaveÅpnetIGosys } = useUmami()
  const { lagreBehandling } = useBehandlingActions()
  const { gjeldendeBehandling, mutate: mutateBehandling } = useBehandling()

  const harResultat = gjeldendeBehandling?.utfall != null
  const erInnvilget =
    isBehandlingsutfallVedtak(gjeldendeBehandling?.utfall) &&
    gjeldendeBehandling.utfall.utfall === VedtaksResultat.INNVILGET

  useHotkey(
    SAK_HOTKEYS.innvilgeUtenBrev,
    async () => {
      if (harResultat && !erInnvilget) {
        onAnnetResultat()
        return
      }
      await lagreBehandling.trigger({ utfall: VedtaksResultat.INNVILGET, type: 'VEDTAK' })
      const oppdatert = await mutateBehandling()
      const gjenstående = oppdatert?.behandlinger[0]?.gjenstående || []

      if (
        gjenstående.includes(Gjenstående.BREV_IKKE_FERDIGSTILT) ||
        gjenstående.includes(Gjenstående.BREV_MANGLER) ||
        gjenstående.includes(Gjenstående.UNDERVEISBREV_IKKE_SENDT)
      ) {
        onBrevMangler()
      } else if (gjenstående.includes(Gjenstående.NOTAT_IKKE_FERDIGSTILT)) {
        onNotatIkkeFerdigstilt()
      } else {
        onFattVedtak()
      }
    },
    // Tilskudd krever alltid vedtaksbrev ved innvilgelse.
    // Hotkey er midlertidig deaktivert frem til vi vet om det skal være mulig å lge og ferdigstille brev
    // automatisk. I så fall kan hotkey sette resultat, lage brev, ferdigstille og fatte midlertidig vedtak
    { enabled: oppgaveErUnderBehandlingAvInnloggetAnsatt && erSøknad && !harTilskudd }
  )

  useHotkey(
    SAK_HOTKEYS.innvilgeUtenBrev,
    () => {
      onGodkjenneBestilling()
    },
    { enabled: oppgaveErUnderBehandlingAvInnloggetAnsatt && erBestilling }
  )

  useHotkey(
    SAK_HOTKEYS.åpneOppgaveIGosys,
    () => {
      logOppgaveÅpnetIGosys()
      window.open(oppgaveUrl, 'gosys')
    },
    { enabled: oppgave?.oppgaveId != null }
  )
}
