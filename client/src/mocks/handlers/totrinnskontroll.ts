import { http } from 'msw'

import { type OppgaveId, Oppgavestatus, Oppgavetype } from '../../oppgave/oppgaveTypes.ts'
import { type TotrinnskontrollData, TotrinnskontrollVurdering } from '../../types/types.internal'
import type { Store, StoreHandlersFactory } from '../data'
import { Saksbehandlere } from '../data/Saksbehandlere.ts'
import { delay, respondConflict, respondCreated, respondNoContent, respondNotFound } from './response'
import type { SakParams } from './params'

type TotrinnskontrollStore = Pick<Store, 'sakStore' | 'oppgaveStore'>

/**
 * Ferdigstiller gjeldende oppgave, sender saken til godkjenning og oppretter en ufordelt «Godkjenne vedtak»-oppgave.
 */
export async function sendTilGodkjenning(
  { sakStore, oppgaveStore }: TotrinnskontrollStore,
  sakId: string,
  oppgaveId: OppgaveId
) {
  const oppgave = await oppgaveStore.hent(oppgaveId)
  if (!oppgave) return false
  const saksbehandler = Saksbehandlere.innlogget()
  await sakStore.sendTilGodkjenning(sakId)
  await oppgaveStore.ferdigstillOppgave(oppgaveId)
  await oppgaveStore.opprettTotrinnsoppgave(oppgave, Oppgavetype.GODKJENNE_VEDTAK, saksbehandler.id)
  return true
}

export const totrinnskontrollHandlers: StoreHandlersFactory = ({ sakStore, oppgaveStore }) => [
  http.post<SakParams, { oppgaveId: OppgaveId }>(`/api/sak/:sakId/kontroll`, async ({ request, params }) => {
    const { oppgaveId } = await request.json()
    if (!(await sendTilGodkjenning({ sakStore, oppgaveStore }, params.sakId, oppgaveId))) {
      return respondNotFound()
    }
    await delay(500)
    return respondCreated()
  }),

  http.put<SakParams, TotrinnskontrollData & { oppgaveId: OppgaveId }>(
    `/api/sak/:sakId/kontroll`,
    async ({ request, params }) => {
      const sakId = params.sakId
      const { oppgaveId, ...totrinnskontroll } = await request.json()
      const oppgave = await oppgaveStore.hent(oppgaveId)
      const sak = await sakStore.hent(sakId)
      const saksbehandlerId = oppgave?.totrinnskontroll?.saksbehandlerId
      if (!oppgave || !sak || !saksbehandlerId) {
        return respondNotFound()
      }
      const erÅpenGodkjenningsoppgave =
        oppgave.kategorisering.oppgavetype === Oppgavetype.GODKJENNE_VEDTAK &&
        oppgave.sakId === sakId &&
        oppgave.oppgavestatus !== Oppgavestatus.FERDIGSTILT &&
        oppgave.oppgavestatus !== Oppgavestatus.FEILREGISTRERT
      if (!erÅpenGodkjenningsoppgave) {
        return respondConflict()
      }

      await sakStore.ferdigstillTotrinnskontroll(sakId, totrinnskontroll)
      await oppgaveStore.ferdigstillOppgave(oppgaveId)

      if (totrinnskontroll.resultat === TotrinnskontrollVurdering.RETURNERT) {
        const nyOppgaveId = await oppgaveStore.opprettTotrinnsoppgave(
          oppgave,
          Oppgavetype.BEHANDLE_UNDERKJENT_VEDTAK,
          saksbehandlerId,
          Saksbehandlere.hent(saksbehandlerId)
        )
        await sakStore.låsOppBehandlingForSak(sakId, nyOppgaveId)
      }

      await delay(500)
      return respondNoContent()
    }
  ),
]
