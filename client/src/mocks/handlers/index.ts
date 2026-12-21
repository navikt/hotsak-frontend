import type { StoreHandlersFactory } from '../data'

import { alternativprodukterHandlers } from './alternativprodukter.ts'
import { ansatteHandlers } from './ansatte.ts'
import { behovsmeldingHandlers } from './behovsmelding.ts'
import { bestillingHandlers } from './bestilling.ts'
import { bildeHandlers } from './bilder.ts'
import { brevHandlers } from './brev.ts'
import { brillekalkulatorHandlers } from './brillekalkulator.ts'
import { dokumentHandlers } from './dokumenter.ts'
import { endringsloggHandlers } from './endringslogg.ts'
import { grunndataHandlers } from './grunndata.ts'
import { hjelpemiddelHandlers } from './hjelpemiddel.ts'
import { hjelpemiddeloversiktHandlers } from './hjelpemiddeloversikt.ts'
import { kodeverkHandlers } from './kodeverk.ts'
import { modiaHandlers } from './modia.ts'
import { notatHandlers } from './notater.ts'
import { oppgaveHandlers } from './oppgaver.ts'
import { oppslagHandlers } from './oppslag.ts'
import { personHandlers } from './person.ts'
import { problemsammendragHandlers } from './problemsammendrag.ts'
import { saksbehandlingHandlers } from './saksbehandling.ts'
import { saksoversiktHandlers } from './saksoversikt.ts'
import { saksvarslerHandlers } from './saksvarsler.ts'
import { schedulerHandlers } from './scheduler.ts'
import { totrinnskontrollHandlers } from './totrinnskontroll.ts'
import { utbetalingerHandlers } from './utbetalinger.ts'
import { utbetalingsmottakerHandlers } from './utbetalingsmottaker.ts'
import { vilkårsvurderingHandlers } from './vilkårsvurdering.ts'

export const setupHotsakApiHandlers: StoreHandlersFactory = (store) => [
  ...ansatteHandlers(store),
  ...behovsmeldingHandlers(store),
  ...bestillingHandlers(store),
  ...bildeHandlers(),
  ...modiaHandlers(),
  ...brevHandlers(store),
  ...brillekalkulatorHandlers(store),
  ...dokumentHandlers(store),
  ...endringsloggHandlers(store),
  ...hjelpemiddelHandlers(store),
  ...hjelpemiddeloversiktHandlers(store),
  ...kodeverkHandlers(store),
  ...notatHandlers(store),
  ...oppgaveHandlers(store),
  ...oppslagHandlers(),
  ...personHandlers(store),
  ...problemsammendragHandlers(store),
  ...saksbehandlingHandlers(store),
  ...saksoversiktHandlers(store),
  ...saksvarslerHandlers(store),
  ...schedulerHandlers(),
  ...totrinnskontrollHandlers(store),
  ...utbetalingerHandlers(),
  ...utbetalingsmottakerHandlers(store),
  ...vilkårsvurderingHandlers(store),
]

export const setupGrunndataHandlers: StoreHandlersFactory = (store) => grunndataHandlers(store)
export const setupAlternativprodukterHandlers: StoreHandlersFactory = (store) => alternativprodukterHandlers(store)
