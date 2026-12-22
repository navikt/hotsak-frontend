import {
  BodyShort,
  Button,
  CopyButton,
  HStack,
  InlineMessage,
  Link,
  ReadMore,
  Table,
  Tooltip,
  VStack,
} from '@navikt/ds-react'
import { type ReactNode } from 'react'
import { useLocation } from 'react-router'

import { CheckmarkIcon } from '@navikt/aksel-icons'
import { environment } from '../environment.ts'
import { type DataGridContentProps } from '../felleskomponenter/data/DataGrid.tsx'
import { FormatDateTime } from '../felleskomponenter/format/FormatDateTime.tsx'
import { FormatFødselsnummer } from '../felleskomponenter/format/FormatFødselsnummer.tsx'
import { FormatPersonnavn } from '../felleskomponenter/format/FormatPersonnavn.tsx'
import { Strek } from '../felleskomponenter/Strek.tsx'
import { selectHendelseBeskrivelse } from '../hendelse/hendelseSelectors.ts'
import type { HendelseBase } from '../hendelse/hendelseTypes.ts'
import { useHendelseActions } from '../hendelse/useHendelseActions.ts'
import { Oppgavetype, type Oppgave, type OppgaveBruker } from '../oppgave/oppgaveTypes.ts'
import { useOppgaveUrl } from '../oppgave/useOppgaveUrl.ts'
import { useTilbakemeldinger } from '../saksbilde/useTilbakemeldinger.ts'
import { useInnloggetAnsatt } from '../tilgang/useTilgang.ts'
import { Saksstatus, Sakstype } from '../types/types.internal.ts'
import { OppgaveDetailsDokumenter } from './OppgaveDetailsDokumenter.tsx'
import { OppgaveDetailsHjelpemidler } from './OppgaveDetailsHjelpemidler.tsx'
import { OppgaveDetailsItem } from './OppgaveDetailsItem.tsx'
import { OppgaveSisteKommentar } from './OppgaveSisteKommentar.tsx'

export function OppgaveDetails(props: DataGridContentProps<Oppgave>) {
  const { row: oppgave } = props
  const { kategorisering, bruker, sak, sakId } = oppgave

  const { id: saksbehandlerId } = useInnloggetAnsatt()
  const location = useLocation()
  const visBruker =
    oppgave.tildeltSaksbehandler?.id === saksbehandlerId && !location.pathname.includes('personoversikt')

  if (oppgave.sak?.saksstatus === Saksstatus.OVERFØRT_GOSYS) {
    return <OppgaveDetailsSakOverførtGosys oppgave={oppgave} />
  }

  if (kategorisering.oppgavetype === Oppgavetype.JOURNALFØRING) {
    return <Wrapper oppgave={oppgave}>{visBruker && <OppgaveDetailsBruker bruker={bruker} />}</Wrapper>
  }

  return (
    <Wrapper oppgave={oppgave}>
      {visBruker && <OppgaveDetailsBruker bruker={bruker} />}
      {sakId && <OppgaveDetailsDokumenter sakId={sakId} />}
      {sak?.sakstype !== Sakstype.BARNEBRILLER && <OppgaveDetailsHjelpemidler sakId={sakId} />}
    </Wrapper>
  )
}

function OppgaveDetailsSakOverførtGosys({ oppgave }: { oppgave: Oppgave }) {
  const tilbakemeldinger = useTilbakemeldinger(oppgave.sakId)
  return (
    <Wrapper oppgave={oppgave}>
      <InlineMessage size="small" status="info">
        Oppgaven er overført til Gosys
      </InlineMessage>
      {tilbakemeldinger.isLoading && <BodyShort>Laster overføringsgrunn...</BodyShort>}
      {tilbakemeldinger.grupperteOverførtGosysTilbakemeldinger.length > 0 &&
        tilbakemeldinger.grupperteOverførtGosysTilbakemeldinger.map((tilbakemelding) => (
          <VStack key={`${tilbakemelding.sti.join('>')}|${tilbakemelding.spørsmål}`} gap="space-6">
            <BodyShort size="small">
              <strong>{tilbakemelding.spørsmål}</strong>
            </BodyShort>
            {tilbakemelding.svar.length > 1 ? (
              <ul style={{ margin: '0' }}>
                {tilbakemelding.svar.map((svar, index) => (
                  <BodyShort key={`${tilbakemelding.spørsmål}-${svar}-${index}`} as="li" size="small">
                    {svar}
                  </BodyShort>
                ))}
              </ul>
            ) : (
              tilbakemelding.svar[0] && <BodyShort size="small">{tilbakemelding.svar[0]}</BodyShort>
            )}
          </VStack>
        ))}
    </Wrapper>
  )
}

function Wrapper({ oppgave, children }: { oppgave: Oppgave; children: ReactNode }) {
  const oppgaveUrl = useOppgaveUrl(oppgave.oppgaveId)
  const { merkAlleOppgavehendelserForOppgaveSomLest } = useHendelseActions(oppgave)
  return (
    <VStack gap="space-20">
      <VStack gap="space-12">
        {children}
        <OppgaveSisteKommentar oppgaveId={oppgave.oppgaveId} />
        <OppgaveDetailsHendelser hendelser={oppgave.hendelser} />
        <div>
          <Strek />
          <HStack align="center" justify="space-between">
            <BodyShort as={Link} href={oppgaveUrl} size="small" target="_blank" spacing>
              Åpne i Gosys
            </BodyShort>
            <Button
              size="xsmall"
              variant="secondary"
              icon={<CheckmarkIcon />}
              onClick={() => {
                merkAlleOppgavehendelserForOppgaveSomLest.trigger()
              }}
            >
              Merk alle varsler som lest
            </Button>
          </HStack>
        </div>
      </VStack>
    </VStack>
  )
}

function OppgaveDetailsBruker({ bruker }: { bruker?: OppgaveBruker }) {
  if (!bruker) return null
  return (
    <OppgaveDetailsItem label="Bruker">
      <HStack gap="space-12" align="center">
        <FormatPersonnavn size="small" value={bruker.navn} />
        <Tooltip content="Fødselsnummer">
          <FormatFødselsnummer size="xsmall" value={bruker.fnr} copyable />
        </Tooltip>
        {bruker.brukernummer && (
          <Tooltip content="Brukernummer">
            <CopyButton size="xsmall" copyText={bruker.brukernummer} text={bruker.brukernummer} />
          </Tooltip>
        )}
      </HStack>
    </OppgaveDetailsItem>
  )
}

function OppgaveDetailsHendelser({ hendelser = [] }: { hendelser: HendelseBase[] }) {
  if (environment.isProd || !hendelser.length) return null
  return (
    <div>
      <Strek />
      <ReadMore header="Hendelser (vises kun i test)" size="small">
        <Table size="small">
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>ID</Table.HeaderCell>
              <Table.HeaderCell>Beskrivelse</Table.HeaderCell>
              <Table.HeaderCell>Utført av</Table.HeaderCell>
              <Table.HeaderCell>Tidspunkt</Table.HeaderCell>
              <Table.HeaderCell>Lest</Table.HeaderCell>
              <Table.HeaderCell />
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {hendelser.map((hendelse) => (
              <Table.Row key={hendelse.id}>
                <Table.DataCell>{hendelse.id}</Table.DataCell>
                <Table.DataCell>{selectHendelseBeskrivelse(hendelse)}</Table.DataCell>
                <Table.DataCell>{hendelse.utførtAvId}</Table.DataCell>
                <Table.DataCell>
                  <FormatDateTime dateTime={hendelse.tidspunkt} />
                </Table.DataCell>
                <Table.DataCell>
                  <FormatDateTime dateTime={hendelse.lest} />
                </Table.DataCell>
                <Table.DataCell>{!hendelse.lest && <MerkSomLestButton {...hendelse} />}</Table.DataCell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </ReadMore>
    </div>
  )
}

function MerkSomLestButton(props: HendelseBase) {
  const { merkOppgavehendelseSomLest } = useHendelseActions({ oppgaveId: props.oppgaveId, sakId: props.sakId })
  return (
    <Button
      type="button"
      variant="tertiary"
      size="xsmall"
      onClick={() => {
        merkOppgavehendelseSomLest.trigger(props.id)
      }}
    >
      Merk som lest
    </Button>
  )
}
