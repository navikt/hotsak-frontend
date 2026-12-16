import useSWRMutation from 'swr/mutation'

import { useMutateBrevForSak } from '../../brev/useBrev.ts'
import { useToast } from '../../felleskomponenter/toast/useToast.ts'
import { http } from '../../io/HttpClient.ts'
import { HttpError } from '../../io/HttpError.ts'
import { useOppgave } from '../../oppgave/useOppgave.ts'
import { mutateSak } from '../../saksbilde/mutateSak.ts'
import { mutateServiceforespørsel } from '../../saksbilde/venstremeny/useProblemsammendrag.ts'
import { useMutateNotater } from '../notat/useNotater.tsx'
import {
  Behandling,
  Behandlingsutfall,
  Bestillingsresultat,
  isBehandlingsutfallBestilling,
  isBehandlingsutfallVedtak,
  OpprettBehandlingRequest,
  VedtaksResultat,
  type EndreBehandlingRequest,
  type FerdigstillBehandlingRequest,
} from './behandlingTyper.ts'
import { useBehandling } from './useBehandling.ts'

export function useBehandlingActions() {
  const { oppgave, mutate: mutateOppgave } = useOppgave()
  const { oppgaveId, versjon, sakId } = oppgave ?? {}
  const { gjeldendeBehandling, mutate: mutateBehandling } = useBehandling()
  const mutateBrevForSak = useMutateBrevForSak()
  const { showSuccessToast, showErrorToast } = useToast()
  const mutateNotater = useMutateNotater()

  const mutateOppgaveOgSak = () => Promise.all([mutateOppgave(), mutateSak(sakId)])

  const behandlingKey = sakId ? `/api/sak/${sakId}/behandling` : null
  const gjeldendeBehandlingKey = gjeldendeBehandling
    ? `/api/sak/${gjeldendeBehandling.sakId}/behandling/${gjeldendeBehandling.behandlingId}`
    : null

  const lagreBehandlingForBestilling = useSWRMutation<
    Behandling,
    HttpError,
    typeof behandlingKey,
    OpprettBehandlingRequest
  >(
    behandlingKey,
    async (url, { arg: body }) => {
      const response = await http.post<OpprettBehandlingRequest, Behandling>(url, body, { versjon })
      await mutateOppgaveOgSak()
      return response
    },
    {
      onSuccess(data) {
        showSuccessToast(lagUtfallToastTekst(data.utfall))
      },
      onError() {
        showErrorToast('Noe gikk galt') // todo -> bedre feilmelding
      },
    }
  )

  const lagreBehandling = useSWRMutation<
    Behandling,
    HttpError,
    typeof gjeldendeBehandlingKey | typeof behandlingKey,
    Behandlingsutfall | undefined
  >(
    gjeldendeBehandlingKey ?? behandlingKey,
    async (key, { arg: utfall }) => {
      if (key.endsWith('/behandling')) {
        return http.post<OpprettBehandlingRequest, Behandling>(key, { oppgaveId, utfall }, { versjon })
      } else {
        const response = await http.put<EndreBehandlingRequest, Behandling>(key, { utfall }, { versjon })
        await mutateBehandling()
        await mutateServiceforespørsel(sakId)
        return response
      }
    },
    {
      throwOnError: false,
      onSuccess() {},
      onError() {
        showErrorToast('Noe gikk galt') // todo -> bedre feilmelding
      },
    }
  )

  const ferdigstillBehandling = useSWRMutation<void, HttpError, typeof behandlingKey, FerdigstillBehandlingRequest>(
    gjeldendeBehandlingKey,
    async (key, { arg: body }) => {
      await http.post(`${key}/ferdigstilling`, body, {
        versjon,
      })
      await Promise.all([mutateOppgaveOgSak(), mutateBrevForSak(sakId!), mutateNotater(sakId!)])
    },
    {
      throwOnError: false,
      onSuccess() {},
      onError() {
        showErrorToast('Noe gikk galt') // todo -> bedre feilmelding
      },
    }
  )

  return {
    lagreBehandling,
    lagreBehandlingForBestilling,
    ferdigstillBehandling,
  }
}

function lagUtfallToastTekst(utfall: Behandlingsutfall | undefined): string {
  if (isBehandlingsutfallBestilling(utfall)) {
    return utfall.utfall === Bestillingsresultat.GODKJENT ? 'Bestillingen ble godkjent' : 'Bestillingen ble avvist'
  }
  if (isBehandlingsutfallVedtak(utfall)) {
    switch (utfall.utfall) {
      case VedtaksResultat.INNVILGET:
        return 'Søknaden ble innvilget'
      case VedtaksResultat.AVSLÅTT:
        return 'Søknaden ble avslått'
      case VedtaksResultat.DELVIS_INNVILGET:
        return 'Søknaden ble delvis innvilget'
    }
  }
  return 'Behandlingen ble lagret'
}
