import { ExternalLinkIcon } from '@navikt/aksel-icons'
import { BodyShort, ErrorMessage, HGrid, HStack, Link, Loader, Tag, VStack } from '@navikt/ds-react'
import { useState } from 'react'

import { JournalposttypeTag } from '../dokument/DokumentTag.tsx'
import { FinnHjelpemiddelLink } from '../felleskomponenter/FinnHjelpemiddelLink.tsx'
import { CompactExpandableCard } from '../felleskomponenter/panel/CompactExpandableCard.tsx'
import { Etikett } from '../felleskomponenter/typografi.tsx'
import { type Oppgave } from '../oppgave/oppgaveTypes.ts'
import { useOppgaveUrl } from '../oppgave/useOppgaveUrl.ts'
import { useBehovsmelding } from '../saksbilde/useBehovsmelding.ts'
import { type Behovsmelding } from '../types/BehovsmeldingTypes.ts'
import { OmrådeFilterLabel, SaksstatusLabel, type Journalpost } from '../types/types.internal.ts'
import { formaterDato } from '../utils/dato.ts'
import { Sakstype } from './journalføringTypes.ts'
import classes from './KobleTilSakKort.module.css'
import { OppgaveDetaljer } from './OppgaveDetaljer.tsx'
import { HOTSAK_SYSTEM, type SakvalgVisning } from './useKobleTilSak.ts'

interface SakKortProps {
  sak: SakvalgVisning
  valgt: boolean
  onVelg: () => void
  journalposter?: Journalpost[]
  journalposterLaster?: boolean
  journalposterFeil?: unknown
  oppgave?: Oppgave
}

function formaterOmråde(område: string[]): string {
  return område
    .map((o) => OmrådeFilterLabel.get(o) ?? o)
    .filter(Boolean)
    .join(', ')
}

export function SakKort({
  sak,
  valgt,
  onVelg,
  journalposter = [],
  journalposterLaster = false,
  journalposterFeil,
  oppgave,
}: SakKortProps) {
  const [åpnet, setÅpnet] = useState(false)
  const område = sak.område ? formaterOmråde(sak.område) : ''
  const statusLabel = sak.saksstatus ? (SaksstatusLabel.get(sak.saksstatus) ?? sak.saksstatus) : null

  const erHotsak = sak.valg.sakstype === Sakstype.FAGSAK && sak.valg.fagsaksystem === HOTSAK_SYSTEM
  const fagsaksystem = sak.valg.sakstype === Sakstype.FAGSAK ? sak.valg.fagsaksystem : ''
  const journalpostSystem = erHotsak ? 'HJELPEMIDLER' : fagsaksystem
  const sakensJournalposter = journalposter.filter((journalpost) => journalpost.sak?.fagsaksystem === journalpostSystem)

  const gjelder = [oppgave?.kategorisering.behandlingstema?.term, oppgave?.kategorisering.behandlingstype?.term]
    .filter(Boolean)
    .join(' | ')

  const headerDetails = (
    <HGrid columns={{ xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) max-content' }} gap="space-8" align="start">
      <VStack gap="space-4" minWidth="0">
        <HStack gap="space-6" align="center">
          <Etikett>Sak: </Etikett>
          <BodyShort size="small">{sak.sakId}</BodyShort>
          <SakLink oppgave={oppgave} erHotsak={erHotsak} sak={sak} />
        </HStack>

        {gjelder && (
          <BodyShort size="small">
            <strong>Gjelder:</strong> {gjelder}
          </BodyShort>
        )}

        <HStack gap="space-4" align="center">
          <BodyShort size="small">
            <strong>Fagsystem:</strong>
          </BodyShort>
          <BodyShort size="small">{sak.fagsystemLabel}</BodyShort>
        </HStack>
        {område && (
          <BodyShort size="small">
            <strong>Område:</strong> {område}
          </BodyShort>
        )}
      </VStack>
      <VStack gap="space-4" align={{ xs: 'start', sm: 'end' }}>
        {statusLabel && (
          <Tag variant="moderate" data-color="info" size="small">
            {statusLabel}
          </Tag>
        )}
        <BodyShort size="small">
          <strong>Dato:</strong> {formaterDato(sak.dato)}
        </BodyShort>
      </VStack>
    </HGrid>
  )

  return (
    <CompactExpandableCard
      tittel={sak.gjelder}
      variant="default"
      defaultOpen={false}
      onToggle={setÅpnet}
      className={`${classes.sakKort} ${valgt ? classes.valgtSak : ''}`}
      headerClassName={classes.sakHeader}
      startContent={
        <input
          type="radio"
          name="valgtSak"
          value={`${fagsaksystem}-${sak.sakId}`}
          checked={valgt}
          onChange={onVelg}
          onClick={(event) => event.stopPropagation()}
          className={classes.radioInput}
          aria-label={`Velg sak ${sak.sakId}: ${sak.gjelder}`}
        />
      }
      headerDetails={headerDetails}
    >
      <div className={classes.utvidetInnhold}>
        {journalposterFeil ? (
          <ErrorMessage>Kunne ikke hente journalposter for saken.</ErrorMessage>
        ) : journalposterLaster ? (
          <HStack gap="space-4" align="center">
            <Loader size="small" title="Henter journalposter..." />
            <BodyShort size="small">Henter journalposter...</BodyShort>
          </HStack>
        ) : sakensJournalposter.length === 0 ? (
          <BodyShort size="small">Ingen dokumenter funnet for denne saken.</BodyShort>
        ) : (
          <>
            <Etikett>Dokumenter i saken</Etikett>
            <ul className={classes.journalpostListe} role="list">
              {sakensJournalposter.map((journalpost) => (
                <li key={journalpost.journalpostId} className={classes.journalpost}>
                  <BodyShort size="small" className={classes.journalpostDato}>
                    {formaterDato(journalpost.journalpostOpprettetTid)}
                  </BodyShort>
                  <ul className={classes.dokumentListe} role="list">
                    {journalpost.dokumenter.map((dokument) => (
                      <BodyShort as="li" size="small" key={dokument.dokumentId} className={classes.dokument}>
                        <Link
                          inlineText
                          href={`/api/journalpost/${journalpost.journalpostId}/${dokument.dokumentId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {dokument.tittel}
                        </Link>
                      </BodyShort>
                    ))}
                  </ul>
                  <JournalposttypeTag journalposttype={journalpost.journalposttype} size="xsmall" />
                </li>
              ))}
            </ul>
          </>
        )}
        {åpnet && oppgave && <OppgaveDetaljer oppgave={oppgave} />}
        {erHotsak && åpnet && <SakensHjelpemidler sakId={sak.sakId} />}
      </div>
    </CompactExpandableCard>
  )
}

function SakensHjelpemidler({ sakId }: { sakId: string }) {
  const { behovsmelding } = useBehovsmelding<Behovsmelding>(sakId)
  const hjelpemidler = behovsmelding?.isDigitalBehovsmelding ? behovsmelding.hjelpemidler?.hjelpemidler : undefined

  return (
    <section className={classes.hjelpemiddelSeksjon} aria-label="Hjelpemidler i saken">
      {hjelpemidler && hjelpemidler?.length > 0 && (
        <>
          <Etikett>Hjelpemidler</Etikett>

          <ul className={classes.hjelpemiddelListe}>
            {hjelpemidler.map((hjelpemiddel) => (
              <HGrid
                as="li"
                key={hjelpemiddel.hjelpemiddelId}
                columns="minmax(0, 7rem) minmax(0, 1fr) auto"
                gap="space-8"
                align="start"
                className={classes.hjelpemiddel}
              >
                <FinnHjelpemiddelLink hmsnr={hjelpemiddel.produkt.hmsArtNr}>
                  {hjelpemiddel.produkt.hmsArtNr}
                </FinnHjelpemiddelLink>
                <BodyShort size="small" className={classes.artikkelnavn}>
                  {hjelpemiddel.produkt.artikkelnavn}
                </BodyShort>
                <BodyShort size="small">Antall: {hjelpemiddel.antall}</BodyShort>
              </HGrid>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

function SakLink({ oppgave, erHotsak, sak }: { oppgave?: Oppgave; erHotsak: boolean; sak: SakvalgVisning }) {
  const eksternOppgaveUrl = useOppgaveUrl(oppgave?.oppgaveId)
  const href = erHotsak ? (oppgave ? `/oppgave/${oppgave.oppgaveId}` : `/sak/${sak.sakId}`) : eksternOppgaveUrl
  const tekst = erHotsak ? 'Åpne' : 'Åpne i Gosys'

  if (!href) return null

  return (
    <BodyShort size="small">
      <Link
        href={href}
        target="_blank"
        inlineText
        data-color="accent"
        rel="noopener noreferrer"
        aria-label={`${tekst}, sak ${sak.sakId}, i ny fane`}
        className={classes.sakLenke}
        onClick={(event) => event.stopPropagation()}
      >
        {tekst} <ExternalLinkIcon aria-hidden />
      </Link>
    </BodyShort>
  )
}
