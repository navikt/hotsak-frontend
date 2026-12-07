import { BodyShort, Box, Button, HStack, InlineMessage, Link, VStack } from '@navikt/ds-react'
import { type ReactNode } from 'react'
import { useLocation } from 'react-router'

import { DataGrid, type DataGridColumn, type DataGridContentProps } from '../felleskomponenter/data/DataGrid.tsx'
import { Eksperiment } from '../felleskomponenter/Eksperiment.tsx'
import { FormatFødselsnummer } from '../felleskomponenter/format/FormatFødselsnummer.tsx'
import { FormatPersonnavn } from '../felleskomponenter/format/FormatPersonnavn.tsx'
import { Strek } from '../felleskomponenter/Strek.tsx'
import { selectHendelseId } from '../hendelse/hendelseSelectors.ts'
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

export interface OppgaveDetailsProps extends DataGridContentProps<Oppgave> {
  children?: ReactNode
}

export function OppgaveDetails(props: OppgaveDetailsProps) {
  const { row: oppgave, children } = props
  const oppgaveId = oppgave.oppgaveId
  const { kategorisering, bruker, sak, sakId } = oppgave
  const oppgaveUrl = useOppgaveUrl(oppgaveId)
  const { merkSakshendelseSomLest } = useHendelseActions(oppgave)
  const { id: saksbehandlerId } = useInnloggetAnsatt()
  const location = useLocation()
  const visBruker =
    oppgave.tildeltSaksbehandler?.id === saksbehandlerId && !location.pathname.includes('personoversikt')

  if (oppgave.sak?.saksstatus === Saksstatus.OVERFØRT_GOSYS) {
    return <OppgaveDetailsSakOverførtGosys sakId={oppgave.sakId} oppgaveUrl={oppgaveUrl} />
  }

  if (kategorisering.oppgavetype === Oppgavetype.JOURNALFØRING) {
    return (
      <VStack gap="space-20">
        <VStack gap="space-12">
          {visBruker && <OppgaveDetailsBruker bruker={bruker} />}
          <OppgaveSisteKommentar oppgaveId={oppgave.oppgaveId} />
          <Eksperiment>
            <OppgaveDetailsHendelser hendelser={oppgave.hendelser} />
          </Eksperiment>
        </VStack>
      </VStack>
    )
  }

  return (
    <VStack gap="space-20">
      <VStack gap="space-12">
        {visBruker && <OppgaveDetailsBruker bruker={bruker} />}
        {sakId && (
          <OppgaveDetailsDokumenter
            sakId={sakId}
            hendelser={oppgave.hendelser}
            merkSakshendelseSomLest={merkSakshendelseSomLest}
          />
        )}
        {sak?.sakstype !== Sakstype.BARNEBRILLER && <OppgaveDetailsHjelpemidler sakId={sakId} />}
        {children}
        <OppgaveSisteKommentar oppgaveId={oppgave.oppgaveId} />
        <Eksperiment>
          <OppgaveDetailsHendelser hendelser={oppgave.hendelser} />
        </Eksperiment>
        <div>
          <Strek />
          <BodyShort as={Link} href={oppgaveUrl} size="small" target="_blank" spacing>
            Åpne i Gosys
          </BodyShort>
        </div>
      </VStack>
    </VStack>
  )
}

function OppgaveDetailsSakOverførtGosys({ sakId, oppgaveUrl }: { sakId?: string; oppgaveUrl?: string }) {
  const tilbakemeldinger = useTilbakemeldinger(sakId)
  return (
    <VStack gap="space-12">
      <InlineMessage size="small" status="info">
        Oppgaven er overført til Gosys
      </InlineMessage>
      <div>
        {tilbakemeldinger.isLoading && <BodyShort>Laster overføringsgrunn...</BodyShort>}
        {tilbakemeldinger.grupperteOverførtGosysTilbakemeldinger.length > 0 &&
          tilbakemeldinger.grupperteOverførtGosysTilbakemeldinger.map((tilbakemelding) => (
            <VStack
              key={`${tilbakemelding.sti.join('>')}|${tilbakemelding.spørsmål}`}
              gap="space-2"
              marginBlock="space-0 space-16"
            >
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
        <BodyShort as={Link} href={oppgaveUrl} size="small" target="_blank" spacing>
          Åpne i Gosys
        </BodyShort>
      </div>
    </VStack>
  )
}

function OppgaveDetailsBruker({ bruker }: { bruker?: OppgaveBruker }) {
  if (!bruker) return null
  return (
    <OppgaveDetailsItem label="Bruker">
      <HStack gap="space-12">
        <FormatPersonnavn size="small" value={bruker.navn} />
        <FormatFødselsnummer size="small" value={bruker.fnr} />
        {bruker.brukernummer && <BodyShort size="small">{bruker.brukernummer}</BodyShort>}
      </HStack>
    </OppgaveDetailsItem>
  )
}

function OppgaveDetailsHendelser({ hendelser = [] }: { hendelser: HendelseBase[] }) {
  return (
    <div>
      <Strek />
      <OppgaveDetailsItem label="Hendelser (vises kun i test)">
        <Box marginBlock="space-12">
          <DataGrid
            rows={hendelser}
            columns={hendelseColumns}
            keyFactory={selectHendelseId}
            size="small"
            emptyMessage="Ingen hendelser."
          />
        </Box>
      </OppgaveDetailsItem>
    </div>
  )
}

const hendelseColumns: ReadonlyArray<DataGridColumn<HendelseBase>> = [
  {
    field: 'id',
    header: 'ID',
  },
  {
    field: 'type',
    header: 'Type',
  },
  {
    field: 'tidspunkt',
    header: 'Tidspunkt',
    formatDateTime: true,
  },
  {
    field: 'lest',
    header: 'Lest',
    formatDateTime: true,
  },
  {
    field: 'merkSomLestButton',
    header: '',
    renderCell: MerkSomLestButton,
  },
]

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
