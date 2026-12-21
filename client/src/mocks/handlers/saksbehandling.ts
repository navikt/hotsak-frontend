import { http, HttpResponse, sse } from 'msw'

import {
  Behandling,
  BehandlingerForSak,
  Gjenstående,
  isBehandlingsutfallBestilling,
  OpprettBehandlingRequest,
  VedtaksResultat,
} from '../../sak/behandling/behandlingTyper.ts'
import { isNotatUtkast } from '../../sak/notat/notatSelectors.ts'
import { type ArtikkellinjeSak } from '../../sak/sakTypes.ts'
import { type EndreHjelpemiddelRequest } from '../../saksbilde/hjelpemidler/endreHjelpemiddel/endreHjelpemiddelTypes.ts'
import { Saksstatus, TilgangResultat, TilgangType } from '../../types/types.internal'
import { erTilskuddsak } from '../../saksregler/erTilskuddsak.ts'
import { associateBy } from '../../utils/array.ts'
import { type StoreHandlersFactory } from '../data'
import { hentJournalførteNotater } from '../data/journalførteNotater'
import { erLagretBarnebrillesak, erLagretHjelpemiddelsak } from '../data/lagSak.ts'
import { Saksbehandlere } from '../data/Saksbehandlere.ts'
import { BehandlingParams, type SakParams } from './params'
import { sendTilGodkjenning } from './totrinnskontroll.ts'
import {
  delay,
  respondForbidden,
  respondInternalServerError,
  respondNoContent,
  respondNotFound,
  respondUnauthorized,
} from './response'

export const saksbehandlingHandlers: StoreHandlersFactory = ({
  endreHjelpemiddelStore,
  journalpostStore,
  notatStore,
  sakStore,
  oppgaveStore,
}) => {
  async function oppdaterNotatGjenstående(sakId: string, behandlingId: number) {
    const notater = await notatStore.hentNotater(sakId)
    const behandling = await sakStore.hentBehandling(behandlingId)
    if (!behandling) return

    const harNotatutkast = notater.some(isNotatUtkast)
    const gjenstående: Gjenstående[] = behandling.gjenstående.filter((g) => g !== Gjenstående.NOTAT_IKKE_FERDIGSTILT)
    if (harNotatutkast) {
      gjenstående.push(Gjenstående.NOTAT_IKKE_FERDIGSTILT)
    }

    await sakStore.oppdaterBehandling(behandlingId, { ...behandling, gjenstående })
  }

  return [
    http.get<SakParams>(`/api/sak/:sakId`, async ({ params }) => {
      const { sakId } = params
      if (sakId === '401') {
        return respondUnauthorized()
      }
      if (sakId === '403') {
        return respondForbidden()
      }
      if (sakId === '500') {
        return respondInternalServerError()
      }
      await delay(500)

      const sak = await sakStore.hent(sakId)
      const { navn: bruker } = Saksbehandlere.innlogget()
      const harSkrivetilgang = bruker !== 'Lese Visningsrud'

      const tilganger = {
        [TilgangType.KAN_BEHANDLE_SAK]: harSkrivetilgang ? TilgangResultat.TILLAT : TilgangResultat.NEKT,
      }

      if (erLagretHjelpemiddelsak(sak)) {
        return HttpResponse.json({
          kanTildeles:
            sak.saksstatus === Saksstatus.AVVENTER_SAKSBEHANDLER ||
            (erTilskuddsak(sak) && sak.saksstatus === Saksstatus.AVVENTER_GODKJENNER),
          data: sak,
          tilganger,
        })
      }

      if (erLagretBarnebrillesak(sak)) {
        return HttpResponse.json({
          tilganger,
          kanTildeles:
            sak.saksstatus === Saksstatus.AVVENTER_SAKSBEHANDLER || sak.saksstatus === Saksstatus.AVVENTER_GODKJENNER,
          data: sak,
        })
      }

      return respondNotFound()
    }),

    http.get<SakParams>(`/api/sak/:sakId/historikk`, async ({ params }) => {
      const { sakId } = params
      const hendelser = await sakStore.hentHendelser(sakId)
      await delay(500)
      return HttpResponse.json(hendelser)
    }),

    http.get<SakParams>(`/api/sak/:sakId/dokumenter`, async ({ request, params }) => {
      const { sakId } = params
      const url = new URL(request.url)
      const dokumentType = url.searchParams.get('type')

      if (dokumentType == 'NOTAT') {
        await delay(500)
        return HttpResponse.json(hentJournalførteNotater(sakId))
      }

      /*
              Hvis ingen type er angitt som query param, bruker vi gammel oppførsel som henter journalposter fra sak.
              Ligger her for å bevare bakoverkompatibilitet
              På sikt skal vi vekk fra dette og heller hente innkommende journalposter fra sak hentet fra Joark.
            */
      if (!dokumentType) {
        const sak = await sakStore.hent(sakId)
        if (!sak) {
          return respondNotFound()
        }

        let journalposter: string[]
        if (erLagretBarnebrillesak(sak)) {
          journalposter = sak.journalposter
        } else if (erLagretHjelpemiddelsak(sak)) {
          journalposter = sak.journalposter ?? []
        } else {
          journalposter = []
        }
        const dokumenter = await Promise.all(
          journalposter.map(async (journalpostId) => {
            const journalpostDokument = await journalpostStore.hent(journalpostId)
            if (journalpostDokument) {
              return journalpostDokument.dokumenter
            }
          })
        )

        return HttpResponse.json(dokumenter.flat())
      } else {
        const saksdokumenter = await sakStore.hentSaksdokumenter(sakId) // dokumentType
        return HttpResponse.json(saksdokumenter)
      }
    }),

    http.put<SakParams>('/api/sak/:sakId/tilbakeforing', async ({ params }) => {
      const sakId = params.sakId
      await sakStore.oppdaterStatus(sakId, Saksstatus.OVERFØRT_GOSYS)

      const behandlingerForSak = await sakStore.hentBehandlinger(sakId)
      const gjeldendeBehandling = behandlingerForSak[0]!

      const vedtaksResultat = gjeldendeBehandling.utfall?.utfall as VedtaksResultat
      await oppgaveStore.ferdigstillOppgave(gjeldendeBehandling!.oppgaveId)
      await sakStore.fattVedtak(sakId, Saksstatus.OVERFØRT_GOSYS, vedtaksResultat)
      await sakStore.ferdigstillBehandlingForSak(sakId)
      return respondNoContent()
    }),

    http.get<SakParams>('/api/sak/:sakId/tilbakemelding', async ({ params }) => {
      const sakId = params.sakId
      const tilbakemeldinger = [
        {
          sakId,
          skjema: 'sak_overført_gosys_v1',
          svar: {
            type: 'FRITEKST',
            spørsmål: 'Hvorfor overfører du saken til Gosys?',
            sti: ['tilbakemelding'],
            svar: 'Veldig bra men også dårlig!',
          },
          opprettet: new Date().toISOString(),
        },
        {
          sakId,
          skjema: 'tilbakemelding',
          svar: {
            type: 'FRITEKST',
            spørsmål: 'Hvorfor overfører du saken til Gosys?',
            sti: ['tilbakemelding'],
            svar: 'Veldig bra!',
          },
          opprettet: new Date().toISOString(),
        },
        {
          sakId,
          skjema: 'sak_overført_gosys_v1',
          svar: {
            type: 'FRITEKST',
            spørsmål: 'Hva har du behov for å kunne gjøre i Hotsak for å behandle denne saken?',
            sti: ['tilbakemelding'],
            svar: 'Veldig bra!',
          },
          opprettet: new Date().toISOString(),
        },
        {
          sakId,
          skjema: 'sak_overført_gosys_v1',
          svar: {
            type: 'FRITEKST',
            spørsmål: 'Hva har du behov for å kunne gjøre i Hotsak for å behandle denne saken?',
            sti: ['tilbakemelding'],
            svar: 'Veldig bra men også dårlig!',
          },
          opprettet: new Date().toISOString(),
        },
      ]
      await delay(500)
      return HttpResponse.json(tilbakemeldinger)
    }),

    http.put<SakParams, { status: Saksstatus }>('/api/sak/:sakId/status', async ({ request, params }) => {
      const sakId = params.sakId
      const { status } = await request.json()
      await sakStore.oppdaterStatus(sakId, status)
      await sakStore.lagreHendelse(sakId, 'Fortsetter behandling av sak')
      return respondNoContent()
    }),

    http.post<SakParams>('/api/sak/:sakId/henleggelse', async ({ params }) => {
      await sakStore.oppdaterStatus(params.sakId, Saksstatus.FERDIGBEHANDLET)
      return respondNoContent()
    }),

    http.get<SakParams, never, ArtikkellinjeSak[]>('/api/sak/:sakId/hjelpemidler', async ({ params }) => {
      const behovsmelding = await sakStore.hentBehovsmelding(params.sakId)
      if (!behovsmelding) {
        return respondNotFound()
      }

      const { endredeHjelpemidler } = await endreHjelpemiddelStore.hent(params.sakId)
      const endredeHjelpemidlerById = associateBy(endredeHjelpemidler, (it) => it.id)
      const hjelpemidler = behovsmelding?.hjelpemidler?.hjelpemidler?.flatMap((hjelpemiddel): ArtikkellinjeSak[] => {
        const endretHjelpemiddel = endredeHjelpemidlerById[hjelpemiddel.hjelpemiddelId]
        return [
          {
            id: hjelpemiddel.hjelpemiddelId,
            hmsArtNr: endretHjelpemiddel?.hmsArtNr ?? hjelpemiddel.produkt.hmsArtNr,
            artikkelnavn: endretHjelpemiddel?.artikkelnavn ?? hjelpemiddel.produkt.artikkelnavn,
            antall: hjelpemiddel.antall,
            finnesIOebs: true,
            endretArtikkel: endretHjelpemiddel
              ? {
                  id: endretHjelpemiddel.id,
                  begrunnelse: endretHjelpemiddel.begrunnelse,
                  begrunnelseFritekst: endretHjelpemiddel.begrunnelseFritekst,
                }
              : undefined,
            type: 'HJELPEMIDDEL',
          },
          ...hjelpemiddel.tilbehør.map((tilbehør): ArtikkellinjeSak => {
            const id = tilbehør.tilbehørId ?? ''
            const endretTilbehør = endredeHjelpemidlerById[id]
            return {
              id: tilbehør.tilbehørId ?? '',
              hmsArtNr: endretTilbehør?.hmsArtNr ?? tilbehør.hmsArtNr,
              artikkelnavn: endretTilbehør?.artikkelnavn ?? tilbehør.navn,
              antall: tilbehør.antall,
              finnesIOebs: true,
              endretArtikkel: endretTilbehør
                ? {
                    id: endretTilbehør.id,
                    begrunnelse: endretTilbehør.begrunnelse,
                    begrunnelseFritekst: endretTilbehør.begrunnelseFritekst,
                  }
                : undefined,
              type: 'TILBEHØR',
            }
          }),
        ]
      })

      const frittståendeTilbehør = behovsmelding?.hjelpemidler?.tilbehør?.map((tilbehør): ArtikkellinjeSak => {
        const id = tilbehør.tilbehørId ?? ''
        const endretTilbehør = endredeHjelpemidlerById[id]
        return {
          id: tilbehør.tilbehørId ?? '',
          hmsArtNr: endretTilbehør?.hmsArtNr ?? tilbehør.hmsArtNr,
          artikkelnavn: endretTilbehør?.artikkelnavn ?? tilbehør.navn,
          antall: tilbehør.antall,
          finnesIOebs: true,
          endretArtikkel: endretTilbehør
            ? {
                id: endretTilbehør.id,
                begrunnelse: endretTilbehør.begrunnelse,
                begrunnelseFritekst: endretTilbehør.begrunnelseFritekst,
              }
            : undefined,
          type: 'TILBEHØR',
        }
      })

      return HttpResponse.json([...(hjelpemidler ?? []), ...(frittståendeTilbehør ?? [])])
    }),

    http.put<SakParams, EndreHjelpemiddelRequest>('/api/sak/:sakId/hjelpemidler', async ({ request, params }) => {
      await endreHjelpemiddelStore.endreHjelpemiddel(params.sakId, await request.json())
      return respondNoContent()
    }),
    http.post<SakParams, OpprettBehandlingRequest, Behandling>(
      '/api/sak/:sakId/behandling',
      async ({ params, request }) => {
        const body = await request.json()
        const behandlingId = await sakStore.opprettBehandling(params.sakId, body)
        await oppdaterNotatGjenstående(params.sakId, Number(behandlingId))

        if (isBehandlingsutfallBestilling(body.utfall)) {
          await sakStore.ferdigstillBehandlingForSak(params.sakId)
          await oppgaveStore.ferdigstillOppgave(body.oppgaveId)
          await sakStore.oppdaterStatus(params.sakId, Saksstatus.FERDIGBEHANDLET)
        }

        const behandling = await sakStore.hentBehandling(Number(behandlingId))
        return HttpResponse.json(behandling, { status: 201 })
      }
    ),
    http.put<BehandlingParams, OpprettBehandlingRequest>(
      '/api/sak/:sakId/behandling/:behandlingId',
      async ({ params, request }) => {
        await sakStore.lagreBehandling(params.behandlingId, await request.json())
        await oppdaterNotatGjenstående(params.sakId, Number(params.behandlingId))
        return respondNoContent()
      }
    ),
    http.post<BehandlingParams>('/api/sak/:sakId/behandling/:behandlingId/ferdigstilling', async ({ params }) => {
      const sakId = params.sakId

      const behandlingerForSak = await sakStore.hentBehandlinger(sakId)
      const gjeldendeBehandling = behandlingerForSak[0]!

      if (gjeldendeBehandling.utfall?.type === 'VEDTAK' && erTilskuddsak(await sakStore.hent(sakId))) {
        await sakStore.midlertidigFerdigstillBehandlingForSak(sakId)
        await sendTilGodkjenning({ sakStore, oppgaveStore }, sakId, gjeldendeBehandling.oppgaveId)
        return respondNoContent()
      }

      const vedtaksResultat = gjeldendeBehandling.utfall?.utfall as VedtaksResultat
      await oppgaveStore.ferdigstillOppgave(gjeldendeBehandling!.oppgaveId)
      await sakStore.fattVedtak(sakId, Saksstatus.FERDIGBEHANDLET, vedtaksResultat)
      await sakStore.ferdigstillBehandlingForSak(sakId)
      return respondNoContent()
    }),

    http.get<SakParams, never, BehandlingerForSak>('/api/sak/:sakId/behandling', async ({ params }) => {
      const behandlinger = await sakStore.hentBehandlinger(params.sakId)
      return HttpResponse.json({ behandlinger })
    }),

    http.post<BehandlingParams>('/api/sak/:sakId/behandling/:behandlingId/angring', async ({ params }) => {
      const sakId = params.sakId

      const behandlingerForSak = await sakStore.hentBehandlinger(sakId)
      const gjeldendeBehandling = behandlingerForSak[0]!
      // TODO: Implement angre vedtak logic
      console.log(`Angrer vedtak for behandling ${gjeldendeBehandling.behandlingId} på sak ${sakId}`)

      return HttpResponse.json({})
    }),

    sse<any, SakParams>('/api/sak/:sakId/hendelser/stream', async ({ params, client }) => {
      const sakId = params.sakId
      const oppgaver = await oppgaveStore.finnOppgaverForSak(sakId)
      client.send({
        id: crypto.randomUUID(),
        event: 'journalpostSakFerdigstilt',
        data: {
          oppgaveId: oppgaver[0]?.oppgaveId,
        },
      })
      /*
      queueMicrotask(() => {
        client.close()
      })
      */
    }),
  ]
}
