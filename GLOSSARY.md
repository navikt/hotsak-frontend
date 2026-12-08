# Hotsak

Hotsak er saksbehandlingssystemet for hjelpemidler, tilbehør og briller til barn i Nav. Ordlisten definerer begrepene i saksbehandlingen.

Ordlisten er et utkast laget ut fra koden i hotsak-frontend og hotsak-api og domenemodellen i hot-arkitektur. Teamet skal kvalitetssikre begrepene og definisjonene.

- `_Unngå_:` ord som ikke skal brukes som synonym.
- `_I koden_:` navnet i koden når det er et annet enn begrepet.
- `_Avklar_:` spørsmål teamet må avklare før definisjonen er endelig.

## Sak og saksgang

**Sak**:
Et saksforløp i Hotsak for én **bruker**, opprettet fra én **behovsmelding** eller **journalpost**. Saken har en **sakstype**, en **saksstatus**, en **innsender** og en ansvarlig **enhet**. Søknaden er representert med ID og metadata, ikke som et komplett søknadsobjekt.
_Unngå_: Søknad, behovsmelding eller oppgave som synonym for saken.
_Avklar_: Kan én sak få flere **behandlinger** over tid, og hva skiller da en ny behandling fra en ny sak?

**Sakstype**:
Klassifiseringen av en sak som bestemmer saksgangen: søknad, bestilling eller barnebriller.
_I koden_: `Sakstype` (`SØKNAD`, `BESTILLING`, `BARNEBRILLER`).
_Unngå_: Behovsmeldingstype som synonym. Verdiene overlapper, men enumene er forskjellige.

**Søknadssak**:
En sak med sakstype søknad, der Nav fatter et **vedtak** om hjelpemidler.
_Avklar_: Skal vi skrive «søknadssak» eller bare «sak» når sakstypen er åpenbar?

**Bestillingssak**:
En sak med sakstype bestilling, der en **bestiller** i kommunen bestiller hjelpemidler fra et avgrenset sortiment. Saken ender med et **bestillingsresultat**, ikke et vedtak.
_Unngå_: Søknad som synonym.

**Barnebrillesak**:
En sak om tilskudd til briller til barn, med egen saksgang for **vilkårsvurdering**, **totrinnskontroll**, **vedtak** og **utbetaling**.
_I koden_: `Barnebrillesak`, `Sakstype.BARNEBRILLER`. Saksoversikten kaller dem «barnebrillekrav».
_Avklar_: Barnebrillesak eller barnebrillekrav?

**Behovsmeldingssak**:
Fellesbetegnelsen i koden for søknadssaker og bestillingssaker, som har en behovsmelding, endrede hjelpemidler og eventuelt et vedtak.
_Avklar_: Er dette et domenebegrep teamet bruker, eller bare en teknisk samlebetegnelse?

**Saksstatus**:
Hvor saken er i saksgangen. Verdiene er Mottatt, Til behandling, Under behandling, Til godkjenning, Under totrinnskontroll, Avventer opplysninger, Ferdigbehandlet, Overført til Gosys og Annullert. Hver status hører til kategorien på vent, åpen eller lukket.
_I koden_: `Saksstatus` (`MOTTATT`, `AVVENTER_SAKSBEHANDLER`, `TILDELT_SAKSBEHANDLER`, `AVVENTER_GODKJENNER`, `TILDELT_GODKJENNER`, `AVVENTER_DOKUMENTASJON`, `FERDIGBEHANDLET`, `OVERFØRT_GOSYS`, `ANNULLERT`).
_Unngå_: Oppgavestatus eller journalstatus som synonym.
_Avklar_: Kodenavnet og visningsteksten avviker (for eksempel `AVVENTER_DOKUMENTASJON` og «Avventer opplysninger»). Hvilket ord gjelder?

**Ferdigbehandlet**:
Saksstatusen når behandlingen av saken er avsluttet med et **behandlingsutfall**.
_Unngå_: Ferdigstilt, som brukes om oppgaver og journalposter.

**Annullert**:
Saksstatusen for en sak som er avsluttet uten behandlingsutfall.
_Avklar_: Når annulleres en sak, og hva skiller det fra **henleggelse**?

**Steg**:
Trinnet en barnebrillesak er i: innhente fakta, vurdere vilkår, fatte vedtak eller ferdig behandlet.
_I koden_: `Steg`/`StegType`. Frontend har i tillegg `StepType` for skjermflyten.
_Avklar_: Gjelder steg bare barnebrillesaker? Godkjenne og revurdere er utfaset til fordel for oppgavetyper.

**Sakshendelse**:
En registrert endring i en sak, for eksempel at vedtak er fattet eller at et nytt dokument er journalført.
_I koden_: `Sakshendelse`, `SakshendelseType`, `SakEventType`.
_Unngå_: Kafka-hendelse som synonym. En sakshendelse kan publiseres, men er ikke det samme som meldingen.

**Sakshistorikk**:
Den kronologiske oversikten over sakshendelser og oppgavehendelser i en sak.

## Behandling og utfall

**Behandling**:
Arbeidet med å avgjøre en sak, knyttet til én sak og én **oppgave**. Behandlingen har et **behandlingsutfall** og blir først midlertidig og så endelig ferdigstilt. Flere behandlinger kan høre til én sak.
_Unngå_: Sak eller oppgave som synonym.
_Avklar_: Er en behandling et selvstendig beslutningsforløp, eller arbeidet knyttet til én oppgave? Hva skjer med historikken når oppgaven byttes?

**Behandlingsutfall**:
Hvordan en behandling ender: **vedtak**, **bestillingsresultat**, **henleggelse** eller **overføring**.
_I koden_: `Behandlingsutfall` (`VEDTAK`, `BESTILLING`, `HENLEGGELSE`, `OVERFØRING`).
_Unngå_: Vedtaksstatus som synonym. Vedtaksstatus er bare én type utfall.
_Avklar_: Hvilke kombinasjoner av sakstype og utfall er lovlige? Barnebrillesaker har i dag en egen modell.

**Bestillingsresultat**:
Utfallet av en bestillingssak: godkjent eller avvist. En avvist bestilling skal ha en avvisningsårsak.
_I koden_: `Bestillingsresultat` (`GODKJENT`, `AVVIST`).
_Unngå_: Innvilget eller avslått, som hører til vedtak.
_Avklar_: Kravet om avvisningsårsak er kommentert ut i koden. Er årsaken påkrevd?

**Henleggelse**:
Et behandlingsutfall der saken avsluttes uten vedtak, for eksempel fordi søknaden er trukket, er et duplikat eller gjelder feil bruker. Noen årsaker krever et forvaltningsnotat.
_I koden_: `BehandlingsutfallHenleggelse`, `Henleggelsesårsak`.
_Unngå_: Annullering eller feilregistrering som synonym.
_Avklar_: Koden tillater henleggelse uten årsak. Skal årsak være påkrevd?

**Henleggelsesårsak**:
Grunnen til at en sak henlegges: bruker er død, duplikat, feil bruker, søknad trukket, søknad trukket av begrunner, flere søknader med samme behov eller annet.

**Overføring til Gosys**:
Et behandlingsutfall der saken flyttes ut av Hotsak og behandles videre i Gosys. Saken får da saksstatus Overført til Gosys.
_I koden_: `BehandlingsutfallOverføring`, `OverførtTil.GOSYS`, `Saksstatus.OVERFØRT_GOSYS`.
_Avklar_: Overføring er både utfall og saksstatus. Er det samme begrep? Eldre data viser også overføring til Infotrygd. Er det fortsatt aktuelt?

**Ferdigstilling av behandling**:
Avslutningen av en behandling. Midlertidig ferdigstilling skjer når vedtaket fattes. Endelig ferdigstilling skjer når påkrevde **brev** og andre krav er oppfylt.
_Avklar_: Hvilke regler mellom brev, vedtak og behandling må holde før ferdigstilling, og hvilke kan følges opp etterpå?

## Oppgave

**Oppgave**:
En arbeidsoppgave i Oppgave-API-et som en **saksbehandler** eller **enhet** skal utføre, for eksempel journalføre, behandle en sak eller godkjenne et vedtak. Oppgaven eies av Oppgave-API-et. Hotsak lagrer bare koblingen (**oppgavetilknytning**).
_Unngå_: Sak som synonym.

**Oppgavetilknytning**:
Hotsaks lokale kobling mellom en oppgave og en journalpost eller sak.

**Oppgavetype**:
Hva oppgaven gjelder: journalføring, behandle sak, godkjenne vedtak, behandle underkjent vedtak eller vurdere konsekvens for ytelse.
_I koden_: `Oppgavetype` (`JOURNALFØRING`, `BEHANDLE_SAK`, `GODKJENNE_VEDTAK`, `BEHANDLE_UNDERKJENT_VEDTAK`, `VURDER_KONSEKVENS_YTELSE`).

**Journalføringsoppgave**:
En oppgave om å journalføre en innkommende journalpost og knytte den til en sak. Den krever en journalpost, men kan mangle sak.
_Unngå_: Journalføring som synonym for oppgaven.

**Saksbehandlingsoppgave**:
En oppgave om å behandle en sak. Den krever en sak.
_I koden_: `Oppgavetype.BEHANDLE_SAK`.

**Godkjenningsoppgave**:
En oppgave om å kontrollere og godkjenne et vedtak i **totrinnskontroll**.
_I koden_: `Oppgavetype.GODKJENNE_VEDTAK`.
_Avklar_: Er «godkjenningsoppgave» ordet teamet bruker?

**Oppgavestatus**:
Hvor oppgaven er i livsløpet: åpen, ferdigstilt eller feilregistrert. Statusen hører til kategorien åpen eller avsluttet.
_I koden_: `Oppgavestatus`. Versjon 1 har også `OPPRETTET`, `ÅPNET` og `UNDER_BEHANDLING`.
_Unngå_: Saksstatus som synonym.

**Feilregistrert**:
Status for en oppgave som aldri skulle vært opprettet.
_Avklar_: Kan også en sak feilregistreres, eller gjelder det bare oppgaver?

**Tildeling**:
At en oppgave er satt på en saksbehandler, slik at hen er ansvarlig for den. Oppgaven kan være tildelt meg, en medarbeider eller ingen.
_Avklar_: Tildeles oppgaven eller saken?

**Oppgaveprioritet**:
Hvor raskt oppgaven bør behandles: kritisk, høy, normal eller lav.
_Unngå_: **Hast** som synonym.

## Behovsmelding

**Behovsmelding**:
Den strukturerte meldingen om at en bruker har behov for hjelpemidler, sendt digitalt fra en **innsender**. Den kan være en søknad, bestilling, bytte eller brukerpassbytte.
_I koden_: `Innsenderbehovsmelding`. Frontend bruker `Behovsmelding` som fellestype også for journalpostbaserte søknader.
_Unngå_: Sak som synonym.
_Avklar_: Er «behovsmelding» fellesbegrepet for alle innsendte behov, eller bare den digitale meldingen?

**Søknad**:
En behovsmelding av typen søknad, der bruker søker om hjelpemidler. Ordet brukes også om papirsøknader og om sakstypen.
_Unngå_: Sak som synonym.
_Avklar_: Søknad, behovsmelding eller sak? Teamet må velge hvilket ord som betyr hva.

**Papirsøknad**:
En søknad som er kommet inn på papir eller via skjema i FyllUt/SendInn og registrert som journalpost, ikke som digital behovsmelding.
_I koden_: `IkkeBehovsmelding` (kilde `JOURNALPOST`).
_Avklar_: Kodenavnet sier hva den ikke er. Bør den hete papirsøknad eller journalført søknad?

**Behovsmeldingstype**:
Hva slags behovsmelding det er: søknad, bestilling, bytte eller brukerpassbytte.
_I koden_: `BehovsmeldingType`.
_Unngå_: Sakstype som synonym.

**Bytte**:
En behovsmelding om å bytte et hjelpemiddel bruker allerede har.
_Avklar_: Blir et bytte en egen sak, og i så fall av hvilken sakstype?

**Brukerpassbytte**:
Et bytte som bruker selv melder inn, uten formidler.
_Avklar_: Bekreft definisjonen.

**Søknadslinje**:
En del av en søknad som gjelder ett hjelpemiddel, ett tilbehør eller tilskudd til rimelige hjelpemidler.
_I koden_: `Søknadslinje`, `SøknadslinjeType` (`HJELPEMIDDEL`, `TILBEHØR`, `TILSKUDD_RIMELIGE_HJELPEMIDLER`).

**Tilskudd**:
Pengestøtte til rimelige hjelpemidler. Det er en søknad med søknadslinje `TILSKUDD_RIMELIGE_HJELPEMIDLER`, ikke en egen sakstype.

**Hast**:
At innsender har markert at behovet haster, med én eller flere hasteårsaker, for eksempel terminalpleie eller utvikling av trykksår.
_I koden_: `Hast`, `Hasteårsak`, `Prioritet.HAST`.
_Unngå_: Oppgaveprioritet som synonym.

**Brukersituasjon**:
Opplysninger om brukerens funksjon og situasjon som begrunner behovet.
_I koden_: `Brukersituasjon`, `Funksjonsbeskrivelse`.

**Bruksarena**:
Hvor hjelpemiddelet skal brukes, for eksempel i eget hjem.

**Levering**:
Hvordan og hvor hjelpemiddelet skal leveres ut.
_I koden_: `Levering`, `Utleveringsmåte`.

**Kanal**:
Hvordan en behovsmelding eller journalpost kom inn, for eksempel digitalt eller på papir.

## Vilkår og kontroll

**Vilkår**:
En betingelse som må være oppfylt for at et krav kan innvilges. I dag er vilkårene modellert bare for barnebrillesaker.
_Unngå_: Vilkårsvurdering som synonym.

**Vilkårsgrunnlag**:
Opplysningene saksbehandleren bruker for å vurdere vilkårene i en barnebrillesak.

**Vilkårsvurdering**:
Vurderingen av om vilkårene er oppfylt, med et samlet resultat.
_Unngå_: Vilkår som synonym, eller totrinnskontroll.

**Totrinnskontroll**:
Kontroll der en annen saksbehandler (**godkjenner**) går gjennom og godkjenner eller underkjenner et vedtak før det ferdigstilles.
_Unngå_: Vilkårsvurdering som synonym. Totrinnskontroll kontrollerer avgjørelsen, ikke den faglige vurderingen.

**Underkjent vedtak**:
Et vedtak som godkjenneren har sendt tilbake i totrinnskontrollen. Det gir en oppgave om å behandle det underkjente vedtaket.

## Vedtak og brev

**Vedtak**:
En formell avgjørelse i en søknadssak eller barnebrillesak, med **vedtaksstatus**, dato og saksbehandler.
_Unngå_: Vedtaksbrev eller behandlingsutfall som synonym.
_Avklar_: Vedtaket refererer til sak, ikke behandling. Er det ett vedtak per sak eller ett per behandling?

**Vedtaksstatus**:
Avgjørelsen i et vedtak: innvilget, delvis innvilget eller avslått.
_I koden_: `Vedtaksstatus` (API), `VedtaksResultat` (frontend).
_Unngå_: Saksstatus som synonym.

**Vedtaksgrunnlag**:
Opplysningene som lagres sammen med vedtaket som grunnlag for avgjørelsen, blant annet brukerens hjelpemiddeloversikt fra OeBS.

**Brev**:
Et utgående brev fra Hotsak, for eksempel et vedtaksbrev eller et brev som ber om flere opplysninger. Brevet går fra utkast via ferdigstilt til distribuert.
_I koden_: `Brev`, `Brevtype`, `Brevmal`.

**Vedtaksbrev**:
Brevet som gir beskjed om et vedtak.
_Unngå_: Vedtak som synonym.
_Avklar_: Når er vedtaksbrev påkrevd? I dag styrer backend dette (`BREV_MANGLER`).

**Brevmal**:
En forhåndsdefinert mal som brevet bygges fra. Malen velges ut fra sakstype, utfall og målform.

**Brevdistribusjon**:
Oppfølgingen av at et brev blir journalført og sendt til én **mottaker**. Ett brev kan ha flere distribusjoner.

**Mottaker**:
Den som et brev sendes til, for eksempel bruker eller verge.
_Unngå_: Bruker som synonym.

**Utbetaling**:
En pengeoverføring etter et innvilget vedtak, i dag bare i barnebrillesaker.
_Unngå_: Vedtak som synonym.

**Utbetalingsmottaker**:
Den som får utbetalingen, for eksempel en forelder.

## Journalføring og dokument

**Journalpost**:
En registrering i Nav sitt arkiv (Joark) med ett eller flere **dokumenter**. Den kan være inngående, utgående eller et notat.
_Unngå_: Dokument som synonym.

**Journalføring**:
At en innkommende journalpost blir knyttet til riktig bruker og sak og ferdigstilt i arkivet.
_Unngå_: Journalføringsoppgave som synonym.

**Journalstatus**:
Hvor journalposten er i arkivets livsløp, for eksempel mottatt, journalført, ferdigstilt eller ekspedert.
_Unngå_: Saksstatus eller oppgavestatus som synonym.

**Dokument**:
En fil i en journalpost, enten hoveddokument eller vedlegg.

**Logisk vedlegg**:
Et vedlegg som er registrert som en del av et dokument, uten å være en egen fil.

**Saksnotat**:
Et notat knyttet til en sak. Det kan være internt eller journalført, for eksempel et forvaltningsnotat.
_Avklar_: Hvilke notattyper finnes, og når må de journalføres?

**Innsynsregel**:
Regel for hvem som kan se en journalpost eller et dokument.

## Hjelpemiddel

**Hjelpemiddel**:
Et produkt som skal bøte på eller kompensere for en funksjonsnedsettelse hos bruker.
_Unngå_: Artikkel som synonym når du mener selve produktet.

**Artikkel**:
En linje i en sak eller ordre med et bestemt produkt (HMS-nummer) og antall. Artikkelen kan være et hjelpemiddel eller et tilbehør.
_I koden_: `Artikkel`, `ArtikkellinjeSak`.

**HMS-nummer**:
Det unike artikkelnummeret for et produkt i hjelpemiddelsortimentet.
_I koden_: `hmsArtNr`, `hmsnr`.

**Tilbehør**:
En artikkel som hører til et hjelpemiddel og ikke kan brukes alene.

**Endret artikkel**:
En artikkel som saksbehandleren har byttet ut, for eksempel med en lagervare eller et alternativt produkt, med en begrunnelse.

**Produktkategori**:
Gruppen et hjelpemiddel tilhører, brukt blant annet for å avgjøre hvilke opplysninger behovsmeldingen må ha.

**Hjelpemiddeloversikt**:
Oversikten over hjelpemidlene bruker har på utlån fra Nav, hentet fra OeBS.
_I koden_: `hjelpemiddeloversikt`, `utlånsoversikt`.
_Avklar_: Hjelpemiddeloversikt eller utlånsoversikt?

**Brukernummer**:
Brukerens nummer i OeBS. Bruker uten brukernummer finnes ikke i OeBS ennå.

## Aktører og roller

**Bruker**:
Personen som saken og behovet gjelder.
_Unngå_: Innsender, søker eller mottaker som synonym.
_Avklar_: Bruker, person eller innbygger? Er opplysningene om bruker et øyeblikksbilde for saken, eller skal de følge oppdateringer fra PDL?

**Innsender**:
Den som sendte inn behovsmeldingen på vegne av bruker, for eksempel en formidler eller bestiller.
_Unngå_: Bruker som synonym.

**Innsenderrolle**:
Rollen innsenderen hadde: kommunal formidler, ikke-kommunal formidler eller bestiller.

**Formidler**:
En fagperson, ofte i kommunen, som kartlegger behovet og søker om hjelpemidler på vegne av bruker.
_I koden_: `KOMMUNAL_FORMIDLER`, `IKKE_KOMMUNAL_FORMIDLER`.
_Avklar_: Hva er forskjellen på formidler og **begrunner**, som brukes i henleggelsesårsaken?

**Bestiller**:
En fagperson i kommunen som kan bestille hjelpemidler fra et avgrenset sortiment uten søknad.
_Unngå_: Formidler som synonym.

**Saksbehandler**:
En ansatt i Nav som behandler oppgaver og saker i Hotsak.

**Godkjenner**:
Saksbehandleren som utfører totrinnskontrollen. Hen må være en annen enn den som fattet vedtaket.

**Enhet**:
En organisatorisk enhet i Nav, oftest en hjelpemiddelsentral, som har ansvar for saker og oppgaver.
_Avklar_: Hvilke regler gjelder for tilgang og tildeling mellom enheter?

**Kommune**:
Kommunen bruker bor i. Kommunen bestemmer blant annet hvilken enhet som får saken, og hvor formidler og bestiller jobber.

## Eksterne systemer

**OeBS**:
Navs system for logistikk og ordre. Hotsak henter hjelpemiddeloversikt og brukernummer fra OeBS, og ordrer for innvilgede hjelpemidler opprettes der.

**Gosys**:
Navs generelle saksbehandlingssystem. Saker som ikke kan behandles i Hotsak, overføres hit.

**Oppgave-API**:
Navs felles tjeneste for oppgaver og arbeidsfordeling. Eier oppgavene Hotsak viser.

**Joark og SAF**:
Navs arkiv for journalposter og dokumenter. Hotsak leser fra SAF og journalfører via Joark.

**PDL**:
Persondataløsningen, kilden til personopplysninger om bruker.

**FinnHjelpemiddel**:
Kilden til produktdata om hjelpemidler, som navn, bilde og kategori.
