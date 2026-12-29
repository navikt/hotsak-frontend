import { http, HttpResponse, sse } from 'msw'

import { toWeakETag } from '../../io/etag.ts'
import { type Oppgavekommentar } from '../../oppgave/kommentar/useOppgavekommentarer.ts'
import {
  type FinnOppgaverRequest,
  type FinnOppgaverResponse,
  type OppgaveId,
  type OppgaveMapperResponse,
  Oppgavetype,
} from '../../oppgave/oppgaveTypes.ts'
import { type EndreOppgaveRequest, type PatchOppgaveRequest } from '../../oppgave/useOppgaveActions.ts'
import { type Oppgavebehandlere } from '../../oppgave/useOppgavebehandlere.ts'
import { type StoreHandlersFactory } from '../data'
import { Saksstatus } from '../../types/types.internal.ts'
import { Saksbehandlere } from '../data/Saksbehandlere.ts'
import { delay, respondConflict, respondForbidden, respondNoContent, respondNotFound } from './response.ts'

export interface OppgaveParams {
  oppgaveId: OppgaveId
}

export const oppgaveHandlers: StoreHandlersFactory = ({ oppgaveStore, sakStore }) => [
  http.get<
    never,
    never,
    {
      områder: string[]
      saksbehandlere: string[]
      gjelderVerdier: string[]
      behandlingstyper: string[]
      mapper: string[]
    }
  >('/api/oppgaver/filtre', async () => {
    const { default: kommuner } = await import('../data/kommuner.json')
    return HttpResponse.json({
      områder: Object.values(kommuner as Record<string, string>),
      saksbehandlere: Saksbehandlere.alle().map((saksbehandler) => saksbehandler.navn),
      gjelderVerdier: ['Behandlingstema A', 'Behandlingstema B', 'Behandlingstema C'],
      behandlingstyper: ['Behandlingstype A', 'Behandlingstype B', 'Behandlingstype C'],
      mapper: ['Mappe A', 'Mappe B', 'Mappe C'],
    })
  }),

  sse<any, OppgaveParams>('/api/oppgaver/hendelser/stream', async (/*{ client }*/) => {}),

  http.get<never, never, OppgaveMapperResponse>('/api/oppgaver/mapper', async () => {
    return HttpResponse.json({
      totalElements: 3,
      mapper: [
        {
          id: 663,
          enhet: '2970',
          navn: 'Enhetsmappe A',
          tema: 'HJE',
          versjon: 1,
          opprettetAv: 'Z991054',
          opprettetTidspunkt: '2025-11-06T09:03:33.395Z',
          endretAv: null,
          endretTidspunkt: null,
        },
        {
          id: 664,
          enhet: '2970',
          navn: 'Enhetsmappe B',
          tema: 'HJE',
          versjon: 1,
          opprettetAv: 'Z991054',
          opprettetTidspunkt: '2025-11-06T09:04:23.446Z',
          endretAv: null,
          endretTidspunkt: null,
        },
        {
          id: 682,
          enhet: '2970',
          navn: 'Enhetsmappe C',
          tema: 'HJE',
          versjon: 1,
          opprettetAv: 'Z991054',
          opprettetTidspunkt: '2025-11-06T09:04:35.723Z',
          endretAv: null,
          endretTidspunkt: null,
        },
      ],
    })
  }),

  http.get<never, never, string[]>('/api/oppgaver/nokkelord', async () => {
    return HttpResponse.json(['Bevegelse', 'Kognisjon', 'Syn'])
  }),

  http.post<never, FinnOppgaverRequest, FinnOppgaverResponse>(`/api/oppgaver/sok`, async ({ request }) => {
    await delay(200)
    const response = await oppgaveStore.finn(await request.json())
    return HttpResponse.json(response)
  }),

  http.get<OppgaveParams>('/api/oppgaver/:oppgaveId', async ({ params }) => {
    const { oppgaveId } = params
    const oppgave = await oppgaveStore.hent(oppgaveId)
    await delay(75)
    if (!oppgave) {
      return respondNotFound()
    }
    return HttpResponse.json(oppgave)
  }),

  http.get<never, never, Oppgavebehandlere>('/api/oppgaver/:oppgaveId/behandlere', async () => {
    const behandlere = Saksbehandlere.alle()
    await delay(75)
    return HttpResponse.json({ behandlere })
  }),

  http.get<OppgaveParams, never, Oppgavekommentar[]>('/api/oppgaver/:oppgaveId/kommentarer', async ({ params }) => {
    await delay(75)
    const { oppgaveId } = params
    const kommentarer = await oppgaveStore.finnKommentarer(oppgaveId)
    return HttpResponse.json(kommentarer)
  }),

  http.post<OppgaveParams, { tekst: string }>('/api/oppgaver/:oppgaveId/kommentarer', async ({ request, params }) => {
    await delay(75)
    const { oppgaveId } = params
    const { tekst } = await request.json()
    const saksbehandler = Saksbehandlere.innlogget()
    await oppgaveStore.lagreKommentar(oppgaveId, {
      oppgaveId,
      tekst,
      registrertAv: saksbehandler,
      registrertAvEnhet: saksbehandler.gjeldendeEnhet,
      registrertAvSystem: 'HOTSAK',
      registrertTidspunkt: new Date().toISOString(),
    })
    return respondNoContent()
  }),

  http.post<OppgaveParams>(`/api/oppgaver/:oppgaveId/overforing`, async ({ params }) => {
    const { oppgaveId } = params
    await oppgaveStore.overfør(oppgaveId)
    return respondNoContent()
  }),

  http.post<OppgaveParams>(`/api/oppgaver/:oppgaveId/tildeling`, async ({ request, params }) => {
    const oppgave = await oppgaveStore.hent(params.oppgaveId)
    if (!oppgave) {
      return respondNotFound()
    }
    const ifMatch = request.headers.get('If-Match')
    if (ifMatch != null && ifMatch !== toWeakETag(oppgave.versjon)) {
      return respondConflict()
    }
    const erGodkjenning = oppgave.kategorisering.oppgavetype === Oppgavetype.GODKJENNE_VEDTAK
    if (erGodkjenning && oppgave.totrinnskontroll?.saksbehandlerId === Saksbehandlere.innlogget().id) {
      return respondForbidden()
    }
    await oppgaveStore.tildel(oppgave.oppgaveId)
    if (oppgave.sakId) {
      await sakStore.tildel(
        oppgave.sakId,
        erGodkjenning ? Saksstatus.TILDELT_GODKJENNER : Saksstatus.TILDELT_SAKSBEHANDLER
      )
    }
    await delay(200)
    return respondNoContent()
  }),

  http.delete<OppgaveParams>(`/api/oppgaver/:oppgaveId/tildeling`, async ({ params }) => {
    const oppgave = await oppgaveStore.hent(params.oppgaveId)
    if (!oppgave) {
      return respondNotFound()
    }
    await oppgaveStore.fjernTildeling(oppgave.oppgaveId)
    if (oppgave.sakId) {
      const erGodkjenning = oppgave.kategorisering.oppgavetype === Oppgavetype.GODKJENNE_VEDTAK
      await sakStore.fjernTildeling(
        oppgave.sakId,
        erGodkjenning ? Saksstatus.AVVENTER_GODKJENNER : Saksstatus.AVVENTER_SAKSBEHANDLER
      )
    }
    await delay(200)
    return respondNoContent()
  }),

  http.put<OppgaveParams, EndreOppgaveRequest>(`/api/oppgaver/:oppgaveId`, async ({ request, params }) => {
    const { oppgaveId } = params
    await oppgaveStore.endre(oppgaveId, await request.json())
    await delay(200)
    return respondNoContent()
  }),

  http.patch<OppgaveParams, PatchOppgaveRequest>(`/api/oppgaver/:oppgaveId`, async ({ request, params }) => {
    const { oppgaveId } = params
    const oppgave = await oppgaveStore.hent(oppgaveId)
    if (!oppgave) {
      return respondNotFound()
    }
    await oppgaveStore.patch(oppgaveId, await request.json())
    await delay(200)
    return respondNoContent()
  }),

  http.get<OppgaveParams>(`/api/oppgaver/:oppgaveId/gjelder`, async () => {
    return HttpResponse.json({})
  }),

  sse<any, OppgaveParams>('/api/oppgaver/:oppgaveId/hendelser/stream', async (/* { params, client } */) => {
    // const oppgaveId = params.oppgaveId
  }),
]
