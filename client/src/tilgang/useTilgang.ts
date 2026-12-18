import { useContext, useMemo } from 'react'

import {
  AnsattGruppe,
  isAnsattGjeldendeEnhetEnAv,
  isAnsattMedlemAvEnAvGrupper,
  isAnsattTilknyttetEnAvEnheter,
} from './Ansatt.ts'
import { Enhet, type EnhetsnummerType } from './Enhet.ts'
import { TilgangContext, TilgangContextType } from './TilgangContext.ts'

export function useTilgangContext(): TilgangContextType {
  return useContext(TilgangContext)
}

export function useInnloggetAnsatt() {
  const innloggetAnsatt = useTilgangContext().innloggetAnsatt
  return useMemo(() => {
    return {
      ...innloggetAnsatt,
      isAnsattMedlemAvEnAvGrupper: isAnsattMedlemAvEnAvGrupper(innloggetAnsatt),
      isAnsattTilknyttetEnAvEnheter: isAnsattTilknyttetEnAvEnheter(innloggetAnsatt),
      isAnsattGjeldendeEnhetEnAv: isAnsattGjeldendeEnhetEnAv(innloggetAnsatt),
    }
  }, [innloggetAnsatt])
}

export function useIsSaksbehandlerBarnebriller(): boolean {
  const { isAnsattMedlemAvEnAvGrupper } = useInnloggetAnsatt()
  return isAnsattMedlemAvEnAvGrupper(AnsattGruppe.BRILLEADMIN_BRUKERE)
}

export function useIsInnloggetAnsattITeamDigiHoT(): boolean {
  const { isAnsattMedlemAvEnAvGrupper } = useInnloggetAnsatt()
  return isAnsattMedlemAvEnAvGrupper(AnsattGruppe.TEAMDIGIHOT)
}

const piloter = {
  test: [Enhet.IT_AVDELINGEN],
  hørselshjelpemiddel: [Enhet.NAV_HJELPEMIDDELSENTRAL_NORDLAND, Enhet.NAV_HJELPEMIDDELSENTRAL_TROMS_OG_FINNMARK],
  hotsakEksperimenter: [
    Enhet.IT_AVDELINGEN,
    Enhet.NAV_HJELPEMIDDELSENTRAL_OSLO,
    Enhet.NAV_HJELPEMIDDELSENTRAL_VESTFOLD_OG_TELEMARK,
    Enhet.NAV_HJELPEMIDDELSENTRAL_MØRE_OG_ROMSDAL,
  ],
} as const satisfies Record<string, EnhetsnummerType[]>

export type PilotName = keyof typeof piloter

export function useErPilot(name: PilotName): boolean {
  const { isAnsattGjeldendeEnhetEnAv } = useInnloggetAnsatt()
  return isAnsattGjeldendeEnhetEnAv(...piloter[name])
}
