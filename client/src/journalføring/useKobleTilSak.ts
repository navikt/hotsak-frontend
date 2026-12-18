import { useMemo } from 'react'

import { useSaksoversikt } from '../personoversikt/useSaksoversikt.ts'
import { type Fagsak, type SaksoversiktSak } from '../personoversikt/saksoversiktTypes.ts'
import { type HttpError } from '../io/HttpError.ts'
import { Fagsaksystem, Tema, type Fagsaksystem as FagsaksystemType } from '../kodeverk/kodeverkTypes.ts'
import {
  Saksstatus,
  SaksstatusKategori,
  Sakstype,
  type Saksstatus as OppgaveStatusTypeValue,
} from '../types/types.internal.ts'
import type { Sakvalg } from './journalføringValg.ts'
import { Sakstype as JournalføringSakstype } from './journalføringTypes.ts'
import { BREVKODE_BRILLER_TIL_BARN } from './journalføringStandardverdier.ts'

export type { Sakvalg } from './journalføringValg.ts'

export const HOTSAK_SYSTEM = 'HOTSAK'

export function erFagsak(valg: Sakvalg): boolean {
  return valg.sakstype === JournalføringSakstype.FAGSAK && valg.fagsaksystem !== HOTSAK_SYSTEM
}

export function finnForeslåttSak(saker: SakvalgVisning[], løpenummerSakId?: string): SakvalgVisning | undefined {
  if (!løpenummerSakId) return undefined
  return saker.find(
    (sak) =>
      sak.valg.sakstype === JournalføringSakstype.FAGSAK &&
      sak.valg.fagsaksystem === HOTSAK_SYSTEM &&
      sak.sakId === løpenummerSakId
  )
}

export interface SakvalgVisning {
  valg: Sakvalg
  sakId: string
  gjelder: string
  dato: string
  fagsystemLabel?: string
  saksstatus?: OppgaveStatusTypeValue
  område?: string[]
}

export interface UseKobleTilSakResponse {
  saker: SakvalgVisning[]
  antallSaker?: number
  isLoading: boolean
  error?: HttpError
}

export const MAKS_SAKER_SYNLIG = 10
const ÅPNE_STATUSER = new Set<OppgaveStatusTypeValue>([
  Saksstatus.MOTTATT,
  Saksstatus.AVVENTER_SAKSBEHANDLER,
  Saksstatus.TILDELT_SAKSBEHANDLER,
  Saksstatus.AVVENTER_DOKUMENTASJON,
  Saksstatus.AVVENTER_GODKJENNER,
  Saksstatus.TILDELT_GODKJENNER,
])

function erVisbarSak(sak: SaksoversiktSak): boolean {
  return sak.sakstype !== Sakstype.BARNEBRILLER
}

function erVisbarFagsak(fagsak: Fagsak): fagsak is Fagsak & {
  fagsakId: string
  fagsaksystem: FagsaksystemType
  datoOpprettet: string
} {
  return (
    fagsak.tema === 'HJE' &&
    fagsak.fagsaksystem !== 'HJELPEMIDLER' &&
    fagsak.fagsaksystem !== 'BARNEBRILLER' &&
    Boolean(fagsak.fagsakId && fagsak.fagsaksystem && fagsak.datoOpprettet)
  )
}

function tilSakvalg(sak: SaksoversiktSak): SakvalgVisning {
  return {
    valg: { sakstype: JournalføringSakstype.FAGSAK, sakId: sak.sakId, fagsaksystem: HOTSAK_SYSTEM },
    sakId: sak.sakId,
    gjelder: sak.gjelder,
    dato: sak.mottattTidspunkt,
    fagsystemLabel: 'Hotsak',
    saksstatus: sak.saksstatus,
    område: sak.område,
  }
}

function tilFagsakvalg(
  fagsak: Fagsak & { fagsakId: string; fagsaksystem: FagsaksystemType; datoOpprettet: string }
): SakvalgVisning {
  return {
    valg: {
      sakstype: JournalføringSakstype.FAGSAK,
      sakId: fagsak.fagsakId,
      fagsaksystem: fagsak.fagsaksystem,
    },
    sakId: fagsak.fagsakId,
    gjelder: fagsak.tema ? Tema[fagsak.tema] : 'Hjelpemidler',
    dato: fagsak.datoOpprettet,
    fagsystemLabel: Fagsaksystem[fagsak.fagsaksystem],
  }
}

export function lagSakvalg(
  saker: SaksoversiktSak[],
  fagsaker: Fagsak[] = [],
  erBarnebrillesøknad = false
): SakvalgVisning[] {
  const visbareSaker = erBarnebrillesøknad ? saker : saker.filter(erVisbarSak)
  const visbareFagsaker = erBarnebrillesøknad ? [] : fagsaker.filter(erVisbarFagsak)
  return [...visbareSaker.map(tilSakvalg), ...visbareFagsaker.map(tilFagsakvalg)].sort((a, b) => {
    const datoDiff = b.dato.localeCompare(a.dato)
    if (datoDiff !== 0) return datoDiff
    if (a.saksstatus && b.saksstatus) {
      return Number(ÅPNE_STATUSER.has(b.saksstatus)) - Number(ÅPNE_STATUSER.has(a.saksstatus))
    }
    return 0
  })
}

export function useKobleTilSak(fnr?: string, brevkode?: string): UseKobleTilSakResponse {
  const erBarnebrillesøknad = brevkode !== undefined && BREVKODE_BRILLER_TIL_BARN.includes(brevkode)
  const { saksoversikt, isLoading, error } = useSaksoversikt(
    fnr,
    erBarnebrillesøknad ? SaksstatusKategori.ÅPEN : undefined,
    erBarnebrillesøknad ? Sakstype.BARNEBRILLER : undefined
  )
  const saker = useMemo(
    () => lagSakvalg(saksoversikt?.saker ?? [], saksoversikt?.fagsaker ?? [], erBarnebrillesøknad),
    [saksoversikt?.saker, saksoversikt?.fagsaker, erBarnebrillesøknad]
  )

  return {
    saker,
    antallSaker: saksoversikt ? saker.length : undefined,
    isLoading,
    error,
  }
}
