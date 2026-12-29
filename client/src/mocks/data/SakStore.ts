import { isToday } from 'date-fns'
import Dexie, { Table, type UpdateSpec } from 'dexie'

import { isBrevmalBarnebrillerVedtak } from '../../brev/brevSelectors.ts'
import {
  Brev,
  Brevmal,
  Brevmottaker,
  Brevstatus,
  type EndreMottakerRequest,
  isBreveditorbrevUtenVedtak,
  type LeggTilMottakerRequest,
  Mottakertype,
  Målform,
  type OppdaterBrevutkastRequest,
  type OpprettBrevutkastRequest,
} from '../../brev/brevTyper.ts'
import { Journalposttype } from '../../dokument/dokumentTypes.ts'
import { type JournalføringRequest } from '../../journalføring/journalføringTypes.ts'
import { type OppgaveId } from '../../oppgave/oppgaveTypes.ts'
import { type Saksoversikt } from '../../personoversikt/saksoversiktTypes.ts'
import {
  type Behandling,
  Gjenstående,
  GjenståendeOverfør,
  Henleggelsesårsak,
  type OpprettBehandlingRequest,
  UtfallLåst,
  VedtaksResultat,
} from '../../sak/behandling/behandlingTyper.ts'
import { erTilskuddsak } from '../../saksregler/erTilskuddsak.ts'
import { type Innsenderbehovsmelding } from '../../types/BehovsmeldingTypes.ts'
import { Kilde } from '../../types/hotlibs.ts'
import {
  type Barnebrillesak,
  Brevkanal,
  Brevkode,
  BrukernummerStatus,
  Kjønn,
  Mottaker,
  type OppdaterVilkårRequest,
  type Sak,
  type Saksdokument,
  type SakshistorikkLenke,
  SakshistorikkLenkeType,
  type SakshistorikkMottaker,
  Saksstatus,
  SaksstatusKategori,
  Sakstype,
  StegType,
  SøknadslinjeType,
  type Tilskuddsak,
  type Totrinnskontroll,
  type TotrinnskontrollData,
  TotrinnskontrollVurdering,
  type Utbetalingsmottaker,
  VedtakStatusType,
  VilkårsResultat,
  type VurderVilkårRequest,
} from '../../types/types.internal'
import { formaterNavn } from '../../utils/formater.ts'
import { BehovsmeldingStore } from './BehovsmeldingStore.ts'
import { enheter } from './enheter.ts'
import { nesteArbeidsdagKlokkenÅtte, nåIso } from './felles.ts'
import { JOURNALFOERING_BRUKER_FNR } from './journalpostKonstanter.ts'
import { JournalpostStore } from './JournalpostStore.ts'
import {
  erInsertBarnebrillesak,
  erLagretBarnebrillesak,
  erLagretHjelpemiddelsak,
  type InsertBarnebrillesak,
  type InsertHjelpemiddelsak,
  type InsertSak,
  type InsertSakshendelse,
  lagBarnebrillesak,
  lagHjelpemiddelsakForBehovsmeldingCase,
  lagJournalføringssaker,
  type LagretBarnebrillesak,
  type LagretHjelpemiddelsak,
  type LagretSak,
  type LagretSakshendelse,
} from './lagSak.ts'
import {
  type InsertVilkår,
  type LagretVilkår,
  type LagretVilkårsgrunnlag,
  type LagretVilkårsvurdering,
  lagVilkår,
  lagVilkårsgrunnlag,
  lagVilkårsvurdering,
} from './lagVilkårsvurdering.ts'
import { lagTilfeldigNavn } from './navn.ts'
import { PersonStore } from './PersonStore'
import { Saksbehandlere } from './Saksbehandlere.ts'

interface LagretSaksdokument extends Saksdokument {
  id: string
}

type InsertBehandling = Omit<LagretBehandling, 'behandlingId'>
interface LagretBehandling extends Behandling {
  sakId: string
}
type InsertSaksdokument = Omit<LagretSaksdokument, 'id'>

export class SakStore extends Dexie {
  private readonly brev!: Table<Brev, number, Omit<Brev, 'brevId'>>
  private readonly hendelser!: Table<LagretSakshendelse, number, InsertSakshendelse>
  private readonly saker!: Table<LagretSak, string, InsertSak>
  private readonly saksdokumenter!: Table<LagretSaksdokument, number, InsertSaksdokument>
  private readonly vilkår!: Table<LagretVilkår, number, InsertVilkår>
  private readonly vilkårsgrunnlag!: Table<LagretVilkårsgrunnlag, string>
  private readonly vilkårsvurderinger!: Table<LagretVilkårsvurdering, string>
  private readonly behandlinger!: Table<LagretBehandling, number, InsertBehandling>
  private readonly brevmottakere!: Table<Brevmottaker, number, Omit<Brevmottaker, 'id'>>
  private readonly behovsmeldingStore: BehovsmeldingStore
  private readonly personStore: PersonStore
  private readonly journalpostStore: JournalpostStore

  constructor(behovsmeldingStore: BehovsmeldingStore, personStore: PersonStore, journalpostStore: JournalpostStore) {
    super('SakStore')
    this.behovsmeldingStore = behovsmeldingStore
    this.personStore = personStore
    this.journalpostStore = journalpostStore
    this.version(1).stores({
      behandlinger: '++behandlingId,sakId',
      brev: '++brevId,sakId',
      hendelser: '++id,sakId',
      saker: 'sakId,bruker.fnr',
      saksdokumenter: '++id,sakId',
      vilkår: '++id,vilkårsvurderingId',
      vilkårsgrunnlag: 'sakId',
      vilkårsvurderinger: 'id,sakId',
      brevmottakere: '++id,brevId',
    })
  }

  async populer() {
    const count = await this.saker.count()
    if (count !== 0) {
      return []
    }

    const { default: kommuner } = await import('./kommuner.json')
    // const { default: bydeler } = await import('./bydeler.json')

    const hjelpemiddelsaker = await Promise.all(
      Object.entries(this.behovsmeldingStore.alle).map(async ([behovsmeldingCasePath, loader]) => {
        const behovsmeldingCase = await loader()
        console.log(
          `Oppretter sak for behovsmeldingCasePath: ${behovsmeldingCasePath}, sakId: ${behovsmeldingCase.sakId}`
        )
        return lagHjelpemiddelsakForBehovsmeldingCase(behovsmeldingCasePath, behovsmeldingCase, kommuner)
      })
    )

    return this.lagreAlle([
      ...hjelpemiddelsaker,
      ...lagJournalføringssaker(JOURNALFOERING_BRUKER_FNR),
      lagBarnebrillesak('1001'),
      lagBarnebrillesak('1002'),
      lagBarnebrillesak('1003'),
      lagBarnebrillesak('1004'),
      lagBarnebrillesak('1005'),
    ])
  }

  async lagreAlle(saker: InsertSak[]) {
    const barnebrilleJournalpostIder = await this.journalpostStore.hentBarnebrilleJournalpostIder()
    let barnebrilleIndex = 0
    await this.personStore.lagreAlle(
      saker.map(({ bruker: { navn, kjønn, brukernummer, ...rest } }) => ({
        ...rest,
        navn,
        kjønn: kjønn || Kjønn.UKJENT,
        brukernummer: brukernummer
          ? { brukernummer, status: BrukernummerStatus.FUNNET }
          : { status: BrukernummerStatus.IKKE_FUNNET },
        isSkjermet: false,
        vergemål: [
          {
            type: 'voksen',
            fnr: '30466942398',
            navn: {
              fornavn: 'Streng',
              etternavn: 'Malerbukse',
            },
          },
        ],
      }))
    )
    return this.saker.bulkPut(
      saker.map((sak) => {
        if (erInsertBarnebrillesak(sak)) {
          const journalpostId = barnebrilleJournalpostIder[barnebrilleIndex % barnebrilleJournalpostIder.length]
          barnebrilleIndex++
          return {
            ...sak,
            journalposter: [journalpostId],
          }
        }
        return sak
      }),
      { allKeys: true }
    )
  }

  async alle(): Promise<LagretSak[]> {
    return this.saker.toArray()
  }

  async hent(sakId: string): Promise<Sak | Barnebrillesak | undefined> {
    const sak = await this.saker.get(sakId)
    if (!sak) {
      return
    }

    if (erLagretBarnebrillesak(sak)) {
      const vilkårsgrunnlag = await this.vilkårsgrunnlag.get(sak.sakId)
      const vilkårsvurdering = await this.vilkårsvurderinger.where('sakId').equals(sak.sakId).first()
      if (vilkårsvurdering) {
        const vilkår = await this.vilkår.where('vilkårsvurderingId').equals(vilkårsvurdering.id).toArray()
        const { resultat, ...rest } = vilkårsvurdering
        const samletVurdering = this.beregnSamletVurdering(vilkår)
        return {
          ...sak,
          vilkårsgrunnlag,
          vilkårsvurdering: {
            resultat: samletVurdering,
            ...rest,
            vilkår,
          },
        }
      }
      return sak
    }

    return sak
  }

  async opprettBehandling(sakId: string, request: OpprettBehandlingRequest) {
    const erBestilling = request.utfall?.type === 'BESTILLING'
    const innvilgetUtenPåkrevdBrev =
      request.utfall?.utfall === VedtaksResultat.INNVILGET && !(await this.harTilskudd(sakId))
    const gjenstående = erBestilling || innvilgetUtenPåkrevdBrev ? [] : [Gjenstående.BREV_MANGLER]

    const behandlingId = await this.behandlinger.put({
      gjenstående: gjenstående,
      utfallLåst: [],
      operasjoner: { overfør: { gjenstående: [] }, angreVedtak: { angringLåst: [] } },
      utfall: request.utfall,
      sakId,
      oppgaveId: request.oppgaveId,
      opprettet: nåIso(),
    })

    return behandlingId
  }

  // Speiler backend: innvilget tilskudd til rimelige hjelpemidler krever vedtaksbrev.
  private async harTilskudd(sakId?: string): Promise<boolean> {
    const sak = sakId ? await this.saker.get(sakId) : undefined
    return (
      erLagretHjelpemiddelsak(sak) &&
      !!sak.søknadslinjer?.some((linje) => linje.type === SøknadslinjeType.TILSKUDD_RIMELIGE_HJELPEMIDLER)
    )
  }

  async lagreBehandling(behandlingId: string | number, request: OpprettBehandlingRequest) {
    behandlingId = Number(behandlingId)

    const behandling = await this.behandlinger.get(behandlingId)
    const innvilgetUtenPåkrevdBrev =
      request.utfall?.utfall === VedtaksResultat.INNVILGET && !(await this.harTilskudd(behandling?.sakId))
    const gjenstående =
      innvilgetUtenPåkrevdBrev ||
      request.utfall?.utfall === Henleggelsesårsak.TRUKKET_AV_BEGRUNNER ||
      request.utfall?.utfall === Henleggelsesårsak.FLERE_SØKNADER_SAMME_BEHOV ||
      request.utfall?.utfall === Henleggelsesårsak.ANNET ||
      request.utfall?.type === 'OVERFØRING'
        ? []
        : [Gjenstående.BREV_MANGLER]

    await this.behandlinger.update(behandlingId, {
      ...behandling,
      utfall: request.utfall,
      gjenstående: request.utfall ? gjenstående : [Gjenstående.UTFALL_MANGLER],
    })

    return behandlingId
  }

  async oppdaterBehandling(behandlingId: number, oppdatertBehandling: Behandling) {
    console.log('Oppdaterer behandling', behandlingId, oppdatertBehandling)

    await this.behandlinger.update(behandlingId, { ...oppdatertBehandling })
  }

  async ferdigstillBehandlingForSak(sakId: string) {
    const behandlinger = await this.hentBehandlinger(sakId)
    const saksbehandler = Saksbehandlere.innlogget()

    if (behandlinger.length > 0) {
      const gjeldendeBehandling = behandlinger[0]
      this.behandlinger.update(gjeldendeBehandling.behandlingId, {
        ...gjeldendeBehandling,
        utfallLåst: [UtfallLåst.FERDIGSTILT],
        ferdigstiltTidspunkt: nåIso(),
        utførtAv: gjeldendeBehandling.utførtAv ?? saksbehandler.id,
      })
    }
  }

  async midlertidigFerdigstillBehandlingForSak(sakId: string) {
    const [gjeldendeBehandling] = await this.hentBehandlinger(sakId)
    if (!gjeldendeBehandling) return
    await this.behandlinger.update(gjeldendeBehandling.behandlingId, {
      utfallLåst: [...gjeldendeBehandling.utfallLåst, UtfallLåst.MIDLERTIDIG_FERDIGSTILT],
      midlertidigFerdigstiltTidspunkt: nåIso(),
      utførtAv: Saksbehandlere.innlogget().id,
    })
  }

  async låsOppBehandlingForSak(sakId: string, oppgaveId: OppgaveId) {
    const [gjeldendeBehandling] = await this.hentBehandlinger(sakId)
    if (!gjeldendeBehandling) return
    await this.behandlinger.update(gjeldendeBehandling.behandlingId, {
      utfallLåst: gjeldendeBehandling.utfallLåst.filter((lås) => lås !== UtfallLåst.MIDLERTIDIG_FERDIGSTILT),
      midlertidigFerdigstiltTidspunkt: undefined,
      utførtAv: undefined,
      oppgaveId,
    })
  }

  async lagreHendelse(
    sakId: string,
    hendelse: string,
    detaljer?: string,
    lenke?: SakshistorikkLenke,
    mottakere?: SakshistorikkMottaker[]
  ) {
    const { navn: bruker } = Saksbehandlere.innlogget()
    return this.hendelser.put({
      opprettet: nåIso(),
      sakId,
      hendelse,
      detaljer,
      bruker,
      lenke,
      mottakere,
    })
  }

  async hentBehandlinger(sakId: string) {
    return this.behandlinger.where('sakId').equals(sakId).toArray()
  }

  async hentBehandling(behandlingId: number) {
    return this.behandlinger.get(behandlingId)
  }

  async hentHendelser(sakId: string) {
    return this.hendelser.where('sakId').equals(sakId).toArray()
  }

  async tildel(sakId: string, saksstatus: Saksstatus = Saksstatus.TILDELT_SAKSBEHANDLER): Promise<204 | 404 | 409> {
    const sak = await this.hent(sakId)
    if (!sak) {
      return 404
    }

    // todo -> 409

    this.transaction('rw', this.saker, this.hendelser, () => {
      this.oppdaterSak(sak.sakId, {
        saksstatus,
      })
      this.lagreHendelse(sak.sakId, 'Saksbehandler har tatt saken', undefined)
    })

    return 204
  }

  async fjernTildeling(sakId: string, saksstatus: Saksstatus = Saksstatus.AVVENTER_SAKSBEHANDLER) {
    const sak = await this.hent(sakId)
    if (!sak) {
      return false
    }

    this.transaction('rw', this.saker, this.hendelser, () => {
      this.oppdaterSak(sak.sakId, {
        saksstatus,
      })
      this.lagreHendelse(sak.sakId, 'Saksbehandler er meldt av saken')
    })

    return true
  }

  async oppdaterSteg(sakId: string, steg: StegType) {
    if (steg === StegType.FATTE_VEDTAK) {
      const brev = await this.hentBrevForSak(sakId)
      const vedtaksbrev = brev.filter(isBrevmalBarnebrillerVedtak)

      // todo -> bruk riktig brevmal for vedtaksbrev for barnebriller

      if (!vedtaksbrev.length) {
        await this.opprettBrevutkast(sakId, {
          brevutkast: {
            brevmal: Brevmal.BARNEBRILLER_VEDTAK_INNVILGELSE,
            brevmalVersjon: '0',
            målform: Målform.BOKMÅL,
            data: { brevtekst: '' },
          },
        })
      }
    }

    return this.oppdaterSak<LagretBarnebrillesak>(sakId, {
      steg,
    })
  }

  async oppdaterStatus(sakId: string, status: Saksstatus) {
    const sak = await this.hent(sakId)
    if (!sak) {
      return false
    }

    if (sak.saksstatus === status) {
      return false
    } else {
      this.transaction('rw', this.saker, () => {
        this.oppdaterSak(sak.sakId, {
          saksstatus: status,
        })
      })
      return true
    }
  }

  async oppdaterUtbetalingsmottaker(sakId: string, fnr: string): Promise<Utbetalingsmottaker> {
    const utbetalingsmottaker: Utbetalingsmottaker = {
      fnr,
      navn: lagTilfeldigNavn().fulltNavn,
      kontonummer: '11111111113',
    }

    await this.oppdaterSak<LagretBarnebrillesak>(sakId, {
      utbetalingsmottaker,
    })

    return utbetalingsmottaker
  }

  async vurderVilkår(sakId: string, payload: VurderVilkårRequest) {
    return this.transaction('rw', this.saker, this.vilkårsgrunnlag, this.vilkårsvurderinger, this.vilkår, async () => {
      const vilkårsgrunnlag = lagVilkårsgrunnlag(sakId, payload)

      await this.vilkårsgrunnlag.put(vilkårsgrunnlag, sakId)
      const vilkårsvurdering = lagVilkårsvurdering(sakId, payload)

      const vilkårsvurderingId = await this.vilkårsvurderinger.put(vilkårsvurdering)
      const vilkår = lagVilkår(vilkårsvurderingId, payload)

      vilkårsvurdering.resultat = this.beregnSamletVurdering(vilkår)

      await this.vilkårsvurderinger.update(vilkårsvurderingId, vilkårsvurdering)

      await this.vilkår.where('vilkårsvurderingId').equals(vilkårsvurdering.id).delete()
      await this.vilkår.bulkAdd(vilkår, { allKeys: true })
      await this.oppdaterStatus(sakId, Saksstatus.TILDELT_SAKSBEHANDLER)
      return this.oppdaterSteg(sakId, StegType.VURDERE_VILKÅR)
    })
  }

  // fixme -> se på payload for overstyring av vilkår
  async oppdaterVilkår(vilkårId: string, { resultatSaksbehandler, begrunnelseSaksbehandler }: OppdaterVilkårRequest) {
    return this.vilkår.update(Number(vilkårId), {
      manuellVurdering: {
        vilkårOppfylt: resultatSaksbehandler,
        begrunnelse: begrunnelseSaksbehandler,
      },
      vilkårOppfylt: resultatSaksbehandler,
    })
  }

  async sendTilGodkjenning(sakId: string) {
    const sak = await this.saker.get(sakId)
    const totrinnskontroll: Totrinnskontroll = {
      saksbehandler: Saksbehandlere.innlogget(),
      opprettet: nåIso(),
    }

    return this.transaction('rw', this.saker, this.hendelser, () => {
      if (erLagretBarnebrillesak(sak)) {
        this.oppdaterSak<LagretBarnebrillesak>(sakId, {
          steg: StegType.GODKJENNE,
          saksstatus: Saksstatus.AVVENTER_GODKJENNER,
          totrinnskontroll,
        })
      } else {
        this.oppdaterSak<InsertHjelpemiddelsak>(sakId, {
          saksstatus: Saksstatus.AVVENTER_GODKJENNER,
          totrinnskontroll,
        })
      }
      this.lagreHendelse(sakId, 'Sak sendt til godkjenning')
    })
  }

  async ferdigstillTotrinnskontroll(sakId: string, { resultat, begrunnelse }: TotrinnskontrollData) {
    const sak = await this.hent(sakId)
    const lagretTotrinnskontroll = (sak as Barnebrillesak | Tilskuddsak | undefined)?.totrinnskontroll
    if (!sak || !lagretTotrinnskontroll) {
      return
    }

    const godkjenner = Saksbehandlere.innlogget()
    const totrinnskontroll: Totrinnskontroll = {
      ...lagretTotrinnskontroll,
      godkjenner,
      resultat: resultat || undefined,
      begrunnelse,
    }

    if (erTilskuddsak(sak)) {
      if (resultat === TotrinnskontrollVurdering.GODKJENT) {
        await this.oppdaterSak<InsertHjelpemiddelsak>(sakId, {
          totrinnskontroll: { ...totrinnskontroll, godkjent: nåIso() },
        })
        const [behandling] = await this.hentBehandlinger(sakId)
        await this.fattVedtak(sakId, Saksstatus.FERDIGBEHANDLET, behandling?.utfall?.utfall as VedtaksResultat)
        await this.ferdigstillBehandlingForSak(sakId)
        await this.lagreHendelse(sakId, 'Vedtak godkjent')
      } else {
        await this.oppdaterSak<InsertHjelpemiddelsak>(sakId, {
          saksstatus: Saksstatus.TILDELT_SAKSBEHANDLER,
          totrinnskontroll,
        })
        await this.lagreHendelse(sakId, 'Sak returnert til saksbehandler')
      }
      return
    }

    if (!erLagretBarnebrillesak(sak)) {
      return Promise.reject('Totrinnskontroll støttes bare for barnebriller og tilskudd')
    }

    return this.transaction('rw', this.saker, this.hendelser, () => {
      const nå = nåIso()
      if (resultat === TotrinnskontrollVurdering.GODKJENT) {
        this.oppdaterSak<LagretBarnebrillesak>(sak.sakId, {
          steg: StegType.FERDIG_BEHANDLET,
          saksstatus: Saksstatus.FERDIGBEHANDLET,
          vedtak: {
            vedtaksdato: nå,
            vedtaksstatus:
              (sak as Barnebrillesak)?.vilkårsvurdering?.resultat === 'JA'
                ? VedtakStatusType.INNVILGET
                : VedtakStatusType.AVSLÅTT,
            saksbehandlerId: godkjenner.id, // fixme -> i virkeligheten er dette første saksbehandler, ikke godkjenner
            saksbehandlerNavn: godkjenner.navn, // fixme -> i virkeligheten er dette første saksbehandler, ikke godkjenner
            søknadId: '',
          },
          totrinnskontroll: { ...totrinnskontroll, godkjent: nå },
        })
        this.lagreHendelse(sakId, 'Vedtak fattet')
      }

      if (resultat === TotrinnskontrollVurdering.RETURNERT) {
        this.oppdaterSak<LagretBarnebrillesak>(sak.sakId, {
          steg: StegType.REVURDERE,
          saksstatus: Saksstatus.TILDELT_SAKSBEHANDLER,
          totrinnskontroll,
        })
        this.lagreHendelse(sak.sakId, 'Sak returnert til saksbehandler')
      }
    })
  }

  async opprettJournalføringSak(request: JournalføringRequest): Promise<{ sakId: string; sak: Sak }> {
    const count = await this.saker.count()
    const sakId = String(count + 1)
    const nå = nåIso()
    const sak: LagretHjelpemiddelsak = {
      sakId,
      sakstype: Sakstype.SØKNAD,
      saksstatus: Saksstatus.AVVENTER_SAKSBEHANDLER,
      saksstatusGyldigFra: nå,
      statuskategori: SaksstatusKategori.ÅPEN,
      opprettet: nå,
      søknadGjelder: request.tittel,
      søknadMottatt: nå,
      bruker: {
        fnr: request.brukerFnr,
        navn: { fornavn: 'Ukjent', etternavn: '' },
        fødselsdato: '',
      },
      innsender: {
        fnr: request.avsenderFnr,
        navn: { fornavn: 'Ukjent', etternavn: '' },
      },
      enhet: enheter.agder,
      kilde: Kilde.JOURNALPOST,
      journalposter: [request.journalpostId],
    }
    await this.saker.add(sak as unknown as InsertSak)
    return { sakId, sak }
  }

  async knyttJournalpostTilSak(journalføring: JournalføringRequest) {
    const sakId = journalføring.sak?.fagsakId
    if (!sakId) {
      return
    }

    const eksisterendeSak = await this.hent(sakId)
    if (!eksisterendeSak) {
      return
    }

    if (erLagretBarnebrillesak(eksisterendeSak)) {
      if (eksisterendeSak.journalposter.includes(journalføring.journalpostId)) {
        return
      }
      return this.oppdaterSak<InsertBarnebrillesak>(eksisterendeSak.sakId, {
        journalposter: [...eksisterendeSak.journalposter, journalføring.journalpostId],
      })
    }

    if (erLagretHjelpemiddelsak(eksisterendeSak)) {
      const eksisterendeJournalposter = eksisterendeSak.journalposter ?? []
      if (eksisterendeJournalposter.includes(journalføring.journalpostId)) {
        return
      }
      return this.oppdaterSak<InsertHjelpemiddelsak>(eksisterendeSak.sakId, {
        journalposter: [...eksisterendeJournalposter, journalføring.journalpostId],
      })
    }
  }

  async opprettBrevutkast(sakId: string, request: OpprettBrevutkastRequest): Promise<Brev | null> {
    const { data = {}, ...rest } = request.brevutkast
    const brevForSak = await this.hentBrevForSak(sakId)
    if (brevForSak.some((brev) => brev.brevmal === rest.brevmal)) {
      return null
    }

    const brevId = await this.brev.add({
      sakId,
      behandlingId: request.behandlingId,
      opprettet: nåIso(),
      opprettetAv: Saksbehandlere.innlogget().id,
      brevstatus: Brevstatus.UTKAST,
      isUtkast: true,
      isFerdigstilt: false,
      isJournalført: false,
      isDistribuert: false,
      kanAngreBrev: false,
      distribusjon: [],
      serienummer: 0,
      data,
      ...rest,
    })

    if (rest.brevmal === Brevmal.BREVEDITOR_INNHENTE_OPPLYSNINGER) {
      const formidler = (await this.hentBehovsmelding(sakId))?.levering?.hjelpemiddelformidler
      const navn = formidler?.navn
      const adresse = formidler?.adresse

      if (
        navn &&
        adresse &&
        [navn.fornavn, navn.etternavn, adresse.adresselinje1, adresse.postnummer, adresse.poststed].every(
          (felt) => !!felt?.trim()
        )
      ) {
        await this.brevmottakere.add({
          brevId: brevId.toString(),
          navn: formaterNavn(navn),
          adresse,
          mottakertype: Mottakertype.FORMIDLER,
          opprettet: nåIso(),
          opprettetAv: Saksbehandlere.innlogget().id,
          kanSlettes: kanBrevmottakerSlettes(rest.brevmal, Mottakertype.FORMIDLER),
        })
      }
    } else {
      await this.brevmottakere.add({
        brevId: brevId.toString(),
        fnr: '13820599335',
        mottakertype: Mottakertype.BRUKER,
        opprettet: nåIso(),
        opprettetAv: Saksbehandlere.innlogget().id,
        kanSlettes: kanBrevmottakerSlettes(rest.brevmal, Mottakertype.BRUKER),
      })
    }

    const brev = await this.hentBrev(brevId)
    if (brev.brevmal !== Brevmal.BREVEDITOR_VEDTAKSBREV) {
      return brev
    }

    const behandlingId = Number(request.behandlingId)
    if (behandlingId) {
      const behandling = await this.behandlinger.get(behandlingId)
      if (behandling) {
        await this.behandlinger.update(behandlingId, {
          ...behandling,
          gjenstående: [Gjenstående.BREV_IKKE_FERDIGSTILT],
          utfallLåst: [UtfallLåst.HAR_VEDTAKSBREV],
          operasjoner: {
            ...behandling.operasjoner,
            overfør: {
              gjenstående: [...(behandling.operasjoner.overfør.gjenstående ?? []), GjenståendeOverfør.BREV_MÅ_SLETTES],
            },
          },
        })
      }
    }

    return brev
  }

  async oppdaterBrevutkast(brevId: ID, request: OppdaterBrevutkastRequest): Promise<Brev | null> {
    brevId = Number(brevId)
    const { data = {}, ...rest } = request.brevutkast

    const eksisterendeBrev = await this.hentBrev(brevId)
    if (eksisterendeBrev.brevstatus !== Brevstatus.UTKAST || request.serienummer <= eksisterendeBrev.serienummer) {
      return null
    }

    await this.brev.update(brevId, {
      endret: nåIso(),
      endretAv: Saksbehandlere.innlogget().id,
      serienummer: request.serienummer,
      data,
      ...rest,
    })

    return this.hentBrev(brevId)
  }

  async slettBrevutkast(brevId: ID): Promise<boolean> {
    brevId = Number(brevId)
    const brev = await this.hentBrev(brevId)
    if (brev.brevstatus !== Brevstatus.UTKAST) {
      return false
    }
    this.brev.delete(brevId)
    if (brev.brevmal !== Brevmal.BREVEDITOR_VEDTAKSBREV) {
      return true
    }

    await this.brevmottakere.delete(brevId)

    const behandlingId = Number(brev.behandlingId)
    if (behandlingId) {
      const behandling = await this.behandlinger.get(behandlingId)
      if (behandling) {
        const gjenståendeOverfør = (behandling.operasjoner.overfør.gjenstående || [])
          .filter((gjenstående) => gjenstående !== GjenståendeOverfør.BREV_MÅ_SLETTES)
          .filter((gjenstående) => gjenstående !== GjenståendeOverfør.BREV_MÅ_ÅPNES_FOR_REDIGERING_OG_SLETTES)

        const angringLåst = behandling.operasjoner.angreVedtak.angringLåst || []
        console.log('Gjenstende ved slett av brev ', gjenståendeOverfør)

        if (behandling.utfall?.utfall === VedtaksResultat.INNVILGET && !(await this.harTilskudd(behandling.sakId))) {
          console.log('Fjerner brevutkast når utfall innvilget')
          await this.behandlinger.update(behandling.behandlingId, {
            ...behandling,
            gjenstående: [],
            utfallLåst: [],
            operasjoner: { overfør: { gjenstående: gjenståendeOverfør }, angreVedtak: { angringLåst } },
          })
        } else {
          await this.behandlinger.update(behandling.behandlingId, {
            ...behandling,
            gjenstående: [Gjenstående.BREV_MANGLER],
            utfallLåst: [],
            operasjoner: { overfør: { gjenstående: gjenståendeOverfør }, angreVedtak: { angringLåst } },
          })
        }
      }
    }
    return true
  }

  async ferdigstillBrevutkast(brevId: ID): Promise<Brev | null> {
    brevId = Number(brevId)
    const eksisterendeBrev = await this.hentBrev(brevId)
    if (eksisterendeBrev.brevstatus !== Brevstatus.UTKAST) {
      return null
    }

    await this.brev.update(brevId, {
      ferdigstilt: nåIso(),
      ferdigstiltAv: Saksbehandlere.innlogget().id,
      brevstatus: Brevstatus.FERDIGSTILT,
    })

    const brev = await this.hentBrev(brevId)
    if (brev.brevmal === Brevmal.BARNEBRILLER_INNHENTE_OPPLYSNINGER) {
      setTimeout(async () => {
        await this.lagreSaksdokument(brev.sakId, 'Briller til barn: Nav etterspør opplysninger')
      }, 3000)
      return brev
    }
    if (brev.brevmal !== Brevmal.BREVEDITOR_VEDTAKSBREV) {
      return brev
    }

    const behandlingId = Number(brev.behandlingId)
    if (behandlingId) {
      const behandling = await this.behandlinger.get(behandlingId)
      if (behandling) {
        await this.behandlinger.update(behandlingId, {
          ...behandling,
          gjenstående: [],
          operasjoner: {
            overfør: {
              gjenstående: [
                ...(behandling.operasjoner.overfør.gjenstående.filter(
                  (gjenstående) => gjenstående !== GjenståendeOverfør.BREV_MÅ_SLETTES
                ) ?? []),
                GjenståendeOverfør.BREV_MÅ_ÅPNES_FOR_REDIGERING_OG_SLETTES,
              ],
            },
            angreVedtak: {
              angringLåst: [],
            },
          },
        })
      }
    }

    return brev
  }

  async redigerBrevutkast(brevId: ID): Promise<Brev | null> {
    brevId = Number(brevId)
    const eksisterendeBrev = await this.hentBrev(brevId)
    if (eksisterendeBrev.brevstatus !== Brevstatus.FERDIGSTILT) {
      return null
    }

    await this.brev.update(brevId, {
      endret: nåIso(),
      endretAv: Saksbehandlere.innlogget().id,
      ferdigstilt: undefined,
      ferdigstiltAv: undefined,
      brevstatus: Brevstatus.UTKAST,
    })

    const brev = await this.hentBrev(brevId)
    if (brev.brevmal !== Brevmal.BREVEDITOR_VEDTAKSBREV) {
      return brev
    }

    const behandlingId = Number(brev.behandlingId)
    if (behandlingId) {
      await this.behandlinger.update(behandlingId, {
        gjenstående: [Gjenstående.BREV_IKKE_FERDIGSTILT],
      })
    }

    return brev
  }

  async sendUnderveisBrev(brevId: ID): Promise<Brev | null> {
    brevId = Number(brevId)
    const brev = await this.hentBrev(brevId)
    if (
      brev.brevstatus === Brevstatus.TIL_DISTRIBUSJON ||
      brev.brevstatus === Brevstatus.JOURNALFØRT ||
      brev.brevstatus === Brevstatus.DISTRIBUERT
    ) {
      return brev
    }
    if (
      !isBreveditorbrevUtenVedtak(brev.brevmal) ||
      (brev.brevstatus !== Brevstatus.UTKAST && brev.brevstatus !== Brevstatus.FERDIGSTILT)
    ) {
      return null
    }

    const ferdigstiltIdag = brev.ferdigstilt && isToday(brev.ferdigstilt)
    await this.lagreHendelse(
      brev.sakId,
      'Brev sendt',
      'Mottakere:; ' + (brev.distribusjon?.map((d) => d.mottakertype).join(';') ?? ''),
      { tittel: 'En lenke', lenke: '/api/heioghopp', type: SakshistorikkLenkeType.BREV },
      [
        {
          mottakertype: Mottaker.BRUKER,
          navn: 'OLA NORDMANN',
          kanal: Brevkanal.NAV_NO,
          kanalnavn: 'Nav.no',
          dokumentÅpnet: true,
          dokumentÅpnetTidspunkt: nåIso(),
        },
        {
          mottakertype: Mottaker.VERGE,
          navn: 'KARI VERGE',
          kanal: Brevkanal.SENTRAL_UTSKRIFT,
          kanalnavn: 'Sentral utskrift',
          adresse: 'Honningveien 12, 0123 OSLO',
        },
        {
          mottakertype: Mottaker.FORMIDLER,
          navn: 'PER FORMIDLER',
          kanal: Brevkanal.NAV_NO,
          kanalnavn: 'Nav.no',
          dokumentÅpnet: false,
        },
      ]
    )
    await this.brev.update(brevId, {
      endret: nåIso(),
      endretAv: Saksbehandlere.innlogget().id,
      ferdigstilt: ferdigstiltIdag ? brev.ferdigstilt : nåIso(),
      ferdigstiltAv: ferdigstiltIdag ? brev.ferdigstiltAv : Saksbehandlere.innlogget().id,
      brevstatus: Brevstatus.FERDIGSTILT,
      distribusjon: [
        {
          brevId: brevId.toString(),
          mottakertype: Mottakertype.BRUKER,
          fnr: '13820599335',
          skalDistribueres: true,
          distribueresEtter: nesteArbeidsdagKlokkenÅtte(),
        },
      ],
    })

    return this.hentBrev(brevId)
  }

  async angreUnderveisBrev(brevId: ID): Promise<Brev | null> {
    brevId = Number(brevId)
    const brev = await this.hentBrev(brevId)
    if (brev.brevstatus !== Brevstatus.FERDIGSTILT) {
      return null
    }

    await this.brev.update(brevId, {
      endret: nåIso(),
      endretAv: Saksbehandlere.innlogget().id,
      brevstatus: Brevstatus.FERDIGSTILT,
      distribusjon: [],
    })

    return this.hentBrev(brevId)
  }

  async hentBrev(brevId: ID): Promise<Brev> {
    brevId = Number(brevId)
    const brev = await this.brev.get(brevId)
    if (!brev) {
      throw new Error(`Fant ikke brev med brevId: ${brevId}`)
    }
    return brev
  }

  async hentBrevForSak(sakId: string): Promise<Brev[]> {
    return this.brev.where('sakId').equals(sakId).toArray()
  }

  async hentSaksdokumenter(sakId: string) {
    return this.saksdokumenter.where('sakId').equals(sakId).toArray()
  }

  async hentBrevmottakere(brevId: ID): Promise<Brevmottaker[]> {
    brevId = Number(brevId)
    return this.brevmottakere.where('brevId').equals(brevId.toString()).toArray()
  }

  async leggTilBrevmottaker(_sakId: string, brevId: string, request: LeggTilMottakerRequest): Promise<void> {
    const brev = await this.hentBrev(Number(brevId))
    const opprettet = nåIso()
    const opprettetAv = Saksbehandlere.innlogget().id
    const brevmottaker = {
      brevId: brevId.toString(),
      fnr: request.fnr,
      orgnr: request.orgnr,
      navn: request.navn,
      adresse: request.adresse,
      mottakertype: request.mottakertype,
      opprettet,
      opprettetAv,
      kanSlettes: kanBrevmottakerSlettes(brev.brevmal, request.mottakertype),
    }

    if (
      brev.brevmal !== Brevmal.BREVEDITOR_INNHENTE_OPPLYSNINGER ||
      request.mottakertype !== Mottakertype.BRUKER ||
      !request.fnr
    ) {
      await this.brevmottakere.add(brevmottaker)
      return
    }

    // Personen hentes før skrivingen, siden PersonStore er en egen database
    const person = await this.personStore.hent(request.fnr)
    if (!person) {
      throw new Error('Fant ikke person for brevmottaker')
    }
    const vergefnr = new Set<string>()
    const verger: Omit<Brevmottaker, 'id'>[] = []
    for (const verge of person.vergemål ?? []) {
      if (!verge.fnr || vergefnr.has(verge.fnr)) {
        continue
      }
      vergefnr.add(verge.fnr)
      verger.push({
        brevId: brevId.toString(),
        fnr: verge.fnr,
        navn: verge.navn && formaterNavn(verge.navn),
        mottakertype: Mottakertype.VERGE,
        opprettet,
        opprettetAv,
        kanSlettes: kanBrevmottakerSlettes(brev.brevmal, Mottakertype.VERGE),
      })
    }
    await this.transaction('rw', this.brevmottakere, async () => {
      await this.brevmottakere.bulkAdd([brevmottaker, ...verger])
    })
  }

  async endreBrevmottaker(
    _sakId: string,
    _brevId: string,
    brevmottakerId: string,
    request: EndreMottakerRequest
  ): Promise<void> {
    await this.brevmottakere.update(Number(brevmottakerId), {
      ...(request.navn !== undefined && { navn: request.navn }),
      ...(request.adresse !== undefined && { adresse: request.adresse }),
    })
  }

  async slettBrevmottaker(_sakId: string, _brevId: string, brevmottakerId: string): Promise<void> {
    await this.transaction('rw', this.brev, this.brevmottakere, async () => {
      const id = Number(brevmottakerId)
      const brevmottaker = await this.brevmottakere.get(id)
      const brev = brevmottaker && (await this.brev.get(Number(brevmottaker.brevId)))
      const sletteIder = [id]
      if (
        brevmottaker?.mottakertype === Mottakertype.BRUKER &&
        brev?.brevmal === Brevmal.BREVEDITOR_INNHENTE_OPPLYSNINGER
      ) {
        const verger = await this.brevmottakere
          .where('brevId')
          .equals(brevmottaker.brevId)
          .and((mottaker) => mottaker.mottakertype === Mottakertype.VERGE)
          .primaryKeys()
        sletteIder.push(...verger)
      }
      await this.brevmottakere.bulkDelete(sletteIder)
    })
  }

  async leggTilInngåendeSaksdokumenter(sakId: string, journalpostId: string) {
    const journalpost = await this.journalpostStore.hent(journalpostId)
    if (!journalpost) {
      return
    }

    const eksisterende = await this.hentSaksdokumenter(sakId)
    const saksbehandler = Saksbehandlere.innlogget()

    for (const dokument of journalpost.dokumenter) {
      const finnesFraFør = eksisterende.some(
        (d) => d.journalpostId === journalpostId && d.dokumentId === dokument.dokumentId
      )
      if (finnesFraFør) {
        continue
      }
      await this.saksdokumenter.add({
        sakId,
        journalpostId,
        type: Journalposttype.INNGÅENDE,
        opprettet: nåIso(),
        saksbehandler,
        dokumentId: dokument.dokumentId,
        tittel: dokument.tittel,
        brevkode: dokument.brevkode,
        logiskeVedlegg: dokument.logiskeVedlegg,
      })
    }
  }

  async lagreSaksdokument(sakId: string, tittel: string) {
    const saksbehandler = Saksbehandlere.innlogget()
    const dokumentId = (await this.saksdokumenter.count()) + 1
    this.saksdokumenter.add({
      sakId,
      journalpostId: '123456789',
      type: Journalposttype.UTGÅENDE,
      brevkode: Brevkode.INNHENTE_OPPLYSNINGER_BARNEBRILLER,
      opprettet: nåIso(),
      saksbehandler: saksbehandler,
      dokumentId: dokumentId.toString(),
      tittel: tittel,
      logiskeVedlegg: [],
    })
  }

  async fattVedtak(sakId: string, status: Saksstatus = Saksstatus.FERDIGBEHANDLET, vedtaksResultat?: VedtaksResultat) {
    const sak = await this.hent(sakId)
    if (!sak) {
      return false
    }

    const vedtakStatus = utledVedtakStatus(vedtaksResultat)

    if (sak.saksstatus === status) {
      return false
    } else {
      const saksbehandler = Saksbehandlere.innlogget()
      this.transaction('rw', this.saker, this.hendelser, () => {
        this.oppdaterSak(sak.sakId, {
          saksstatus: status,
          vedtak: {
            vedtaksdato: nåIso(),
            vedtaksstatus: vedtakStatus || VedtakStatusType.INNVILGET,
            saksbehandlerId: saksbehandler.id,
            saksbehandlerNavn: saksbehandler.navn,
            søknadId: '',
          },
        })
      })
      this.lagreHendelse(sakId, 'Varsel til bruker', 'EPOST: «Vedtak fra Nav» sendt til test@nav.no')
      this.lagreHendelse(
        sakId,
        'Vedtaksbrev sendt til bruker',
        'Brevet er sendt som fysisk post (sentral utskrift) til Herfindalsfjellet 37\n5725 VAKSDAL'
      )
      return true
    }
  }

  async saksoversikt(fnr: string): Promise<Saksoversikt> {
    const saker = await this.saker.where('bruker.fnr').equals(fnr).toArray()
    return {
      saker: saker.map((sak) => ({
        sakId: sak.sakId,
        sakstype: sak.sakstype,
        saksstatus: sak.saksstatus,
        saksstatusGyldigFra: sak.saksstatusGyldigFra,
        område: [],
        mottattTidspunkt: sak.opprettet,
        gjelder: sak.søknadGjelder,
        behandletAv: Saksbehandlere.default.navn, // fixme -> bruk behandling
        behandlingsutfall: sak.vedtak?.vedtaksstatus, // fixme -> bruk behandling
        behandlingsutfallTidspunkt: sak.vedtak?.vedtaksdato, // fixme -> bruk behandling
        fagsaksystem: 'HOTSAK',
      })),
      fagsaker: [
        {
          fagsakId: '1234A01',
          fagsaksystem: 'IT01',
          tema: 'HJE',
          sakstype: 'FAGSAK',
          datoOpprettet: '2024-08-20T07:54:14Z',
        },
        {
          fagsakId: '1234A02',
          fagsaksystem: 'IT01',
          tema: 'HJE',
          sakstype: 'FAGSAK',
          datoOpprettet: '2023-11-14T10:20:00Z',
        },
        {
          fagsakId: '1234B01',
          fagsaksystem: 'OEBS',
          tema: 'HJE',
          sakstype: 'FAGSAK',
          datoOpprettet: '2022-05-03T09:15:00Z',
        },
        { fagsakId: 'skal-filtreres-tema', fagsaksystem: 'IT01', tema: 'AAP', datoOpprettet: '2025-01-01T00:00:00Z' },
        {
          fagsakId: 'skal-filtreres-system',
          fagsaksystem: 'HJELPEMIDLER',
          tema: 'HJE',
          datoOpprettet: '2025-01-02T00:00:00Z',
        },
        {
          fagsakId: 'skal-filtreres-barnebriller',
          fagsaksystem: 'BARNEBRILLER',
          tema: 'HJE',
          datoOpprettet: '2025-01-03T00:00:00Z',
        },
        { fagsaksystem: 'IT01', tema: 'HJE', datoOpprettet: '2025-01-04T00:00:00Z' },
      ],
      fagsakerHentet: true,
      barnebrillekrav: [],
      barnebrillekravHentet: true,
    }
  }

  async hentBehovsmelding(sakId: string): Promise<Innsenderbehovsmelding | undefined> {
    const sak = await this.hent(sakId)
    if (!sak) return
    const behovsmeldingCase = await this.behovsmeldingStore.hentForSak(sak)
    return behovsmeldingCase?.behovsmelding
  }

  private beregnSamletVurdering(vilkår: InsertVilkår[]) {
    const samletVurdering = vilkår
      .map((it) => it.vilkårOppfylt)
      .reduce((samletStatus, vilkårOppfylt) => {
        if (samletStatus === VilkårsResultat.KANSKJE || samletStatus === VilkårsResultat.NEI) {
          return samletStatus
        } else if (vilkårOppfylt === VilkårsResultat.KANSKJE || vilkårOppfylt === VilkårsResultat.NEI) {
          return vilkårOppfylt
        } else if (vilkårOppfylt === VilkårsResultat.OPPLYSNINGER_MANGLER) {
          return VilkårsResultat.NEI
        } else {
          return samletStatus
        }
      }, VilkårsResultat.JA)

    if (!samletVurdering) {
      throw Error('Feil med utledning av samlet vurdering')
    }

    return samletVurdering
  }

  private oppdaterSak<T extends InsertSak = InsertSak>(sakId: string, oppdatering: UpdateSpec<T>) {
    return this.saker.update(sakId, oppdatering)
  }
}

// TODO unødvendig mapping? Typene kan kanskje slås sammen hvis de er og kommer til å være like
function utledVedtakStatus(vedtaksResultat?: VedtaksResultat): VedtakStatusType {
  switch (vedtaksResultat) {
    case VedtaksResultat.INNVILGET:
      return VedtakStatusType.INNVILGET
    case VedtaksResultat.AVSLÅTT:
      return VedtakStatusType.AVSLÅTT
    case VedtaksResultat.DELVIS_INNVILGET:
      return VedtakStatusType.DELVIS_INNVILGET
    default:
      return VedtakStatusType.INNVILGET
  }
}

const obligatoriskeMottakere: Partial<Record<Brevmal, Mottakertype[]>> = {
  [Brevmal.BREVEDITOR_VEDTAKSBREV]: [Mottakertype.BRUKER, Mottakertype.VERGE],
  [Brevmal.BREVEDITOR_INNHENTE_OPPLYSNINGER]: [Mottakertype.FORMIDLER],
}

function kanBrevmottakerSlettes(brevmal: Brevmal, mottakertype: Mottakertype): boolean {
  return !(obligatoriskeMottakere[brevmal] ?? []).includes(mottakertype)
}
