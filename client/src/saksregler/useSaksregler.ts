import { Oppgavetype } from '../oppgave/oppgaveTypes.ts'
import { useOppgave } from '../oppgave/useOppgave.ts'
import { useOppgaveregler } from '../oppgave/useOppgaveregler.ts'
import { useBehovsmelding } from '../saksbilde/useBehovsmelding.ts'
import { useSak } from '../saksbilde/useSak.ts'
import { Sakstype } from '../types/types.internal.ts'
import { erTilskuddsak } from './erTilskuddsak.ts'

export function useSaksregler() {
  const { oppgave } = useOppgave()
  const { oppgaveErUnderBehandlingAvInnloggetAnsatt } = useOppgaveregler(oppgave)
  const { behovsmelding } = useBehovsmelding()
  const { sak } = useSak()
  const sakstype = oppgave?.sak?.sakstype
  // Saken er i lesemodus for den som godkjenner vedtaket i totrinnskontrollen.
  const kanBehandleSak =
    oppgaveErUnderBehandlingAvInnloggetAnsatt && oppgave?.kategorisering.oppgavetype !== Oppgavetype.GODKJENNE_VEDTAK

  return {
    sakId: oppgave?.sakId,
    kanBehandleSak,
    kanEndreHjelpemiddel: kanBehandleSak,
    erBestilling: sakstype === Sakstype.BESTILLING,
    erSøknad: sakstype === Sakstype.SØKNAD,
    erBarnebrillesak: sakstype === Sakstype.BARNEBRILLER,
    erPapirsøknad: behovsmelding?.skjemaversjon === -1,
    harTilskudd: erTilskuddsak(sak?.data),
  }
}
