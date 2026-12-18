import { environment } from '../environment.ts'
import { useOppgaveContext } from '../oppgave/OppgaveContext.ts'
import { Tilgang, TilgangResultat, TilgangType } from '../types/types.internal.ts'
import { AnsattGruppe } from './Ansatt.ts'
import { useInnloggetAnsatt } from './useTilgang.ts'

export function useSaksbehandlerHarSkrivetilgang(tilganger?: Tilgang): boolean {
  const { grupper } = useInnloggetAnsatt()
  const { isOppgaveContext } = useOppgaveContext()

  let harSkrivetilgang
  if (environment.isLocal) {
    // TODO: Denne er ikke helt ferdig testet på alle funksjoner i frontend enda, derfor brukes den bare lokalt. På sikt skal det holde med bare denne.
    harSkrivetilgang = tilganger?.[TilgangType.KAN_BEHANDLE_SAK] === TilgangResultat.TILLAT
  } else {
    harSkrivetilgang = grupper.includes(AnsattGruppe.HOTSAK_SAKSBEHANDLER)
  }

  return harSkrivetilgang && isOppgaveContext
}
