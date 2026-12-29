import { SAK_HOTKEYS } from '../../hotkeys/hotkeys.ts'
import { useHotkey } from '../../hotkeys/useHotkey.ts'
import { useOppgave } from '../../oppgave/useOppgave.ts'
import { useOppgaveUrl } from '../../oppgave/useOppgaveUrl.ts'
import { useSaksregler } from '../../saksregler/useSaksregler.ts'
import { useUmami } from '../../sporing/useUmami.ts'
import { isBehandlingsutfallVedtak, VedtaksResultat } from '../behandling/behandlingTyper.ts'
import { useBehandling } from '../behandling/useBehandling.ts'
import { useBehandlingActions } from '../behandling/useBehandlingActions.ts'
import { type SakModal, velgModal } from '../modaler/velgModal.ts'

export function useSakHotkeys({
  manglerIOebs,
  oebsOppslagsfeil,
  kontonummerOppslagsfeil,
  manglerKontonummer,
  onVisModal,
}: {
  manglerIOebs: boolean
  oebsOppslagsfeil: boolean
  kontonummerOppslagsfeil: boolean
  manglerKontonummer: boolean
  onVisModal: (modal: SakModal) => void
}) {
  const { oppgave } = useOppgave()
  const { erSøknad, erBestilling, harTilskudd, kanBehandleSak } = useSaksregler()
  const oppgaveUrl = useOppgaveUrl(oppgave?.oppgaveId)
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
        onVisModal('UGYLDIG_SNARVEI')
        return
      }
      await lagreBehandling.trigger({ utfall: VedtaksResultat.INNVILGET, type: 'VEDTAK' })
      const oppdatert = await mutateBehandling()
      onVisModal(
        velgModal({
          behandling: oppdatert?.behandlinger[0],
          manglerIOebs,
          oebsOppslagsfeil,
          kontonummerOppslagsfeil,
          manglerKontonummer,
          harTilskudd,
        })
      )
    },
    // Tilskudd krever alltid vedtaksbrev ved innvilgelse.
    // Hotkey er midlertidig deaktivert frem til vi vet om det skal være mulig å lge og ferdigstille brev
    // automatisk. I så fall kan hotkey sette resultat, lage brev, ferdigstille og fatte midlertidig vedtak
    { enabled: kanBehandleSak && erSøknad && !harTilskudd }
  )

  useHotkey(
    SAK_HOTKEYS.innvilgeUtenBrev,
    () => {
      onVisModal('GODKJENN_BESTILLING')
    },
    { enabled: kanBehandleSak && erBestilling }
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
