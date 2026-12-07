import { BellIcon, ClockDashedIcon, PersonCircleIcon, TimerPauseIcon } from '@navikt/aksel-icons'
import { BodyShort, Box, HStack, Link, Tag, type TagProps, Tooltip } from '@navikt/ds-react'
import { isBefore } from 'date-fns'
import { Link as ReactRouterLink } from 'react-router'

import { type DataGridColumn } from '../felleskomponenter/data/DataGrid.tsx'
import { toDataGridFilterOptions } from '../felleskomponenter/data/DataGridFilter.ts'
import { FormatDate } from '../felleskomponenter/format/FormatDate.tsx'
import { FormatDateTime } from '../felleskomponenter/format/FormatDateTime.tsx'
import {
  type Oppgave,
  OppgavehendelseTypeLabel,
  Oppgaveprioritet,
  OppgaveprioritetLabel,
  Oppgavetype,
  OppgavetypeLabel,
} from '../oppgave/oppgaveTypes.ts'
import { SakshendelseTypeLabel } from '../sak/sakTypes.ts'
import { Saksstatus, SaksstatusLabel } from '../types/types.internal.ts'
import { formaterFødselsnummer, storForbokstavIOrd } from '../utils/formater.ts'
import { isKeyOfObject } from '../utils/type.ts'
import { MineOppgaverMenu } from './MineOppgaverMenu.tsx'
import classes from './oppgaveColumns.module.css'
import { OppgavetypeÅpneOppgaveCell } from './OppgavetypeÅpneOppgaveCell.tsx'
import { TaEllerÅpneOppgave } from './TaEllerÅpneOppgave.tsx'
import { ÅpneOppgave } from './ÅpneOppgave.tsx'
import { selectIsHendelseUlest } from '../hendelse/hendelseSelectors.ts'

type OppgaveColumns = {
  [K in string]: DataGridColumn<Oppgave> & { field: K }
}

export const oppgaveColumns = {
  åpneOppgave: {
    field: 'åpneOppgave',
    width: 85,
    renderCell(row) {
      return <ÅpneOppgave oppgave={row} />
    },
  },
  taOppgave: {
    field: 'taOppgave',
    width: 125,
    renderCell(row) {
      return <TaEllerÅpneOppgave oppgave={row} />
    },
  },
  overtaOppgave: {
    field: 'overtaOppgave',
    width: 120,
    renderCell(row) {
      return <TaEllerÅpneOppgave oppgave={row} />
    },
  },
  gåTilOppgave: {
    field: 'gåTilOppgave',
    width: 85,
    renderCell(row) {
      return (
        <Link as={ReactRouterLink} to={`/oppgave/${row.oppgaveId}`} style={{ whiteSpace: 'nowrap' }}>
          Gå til oppgaven
        </Link>
      )
    },
  },
  oppgaveId: {
    field: 'oppgaveId',
    header: 'ID',
    sortKey: 'oppgaveId',
    width: 125,
    experiment: true,
  },
  sakId: {
    field: 'sakId',
    header: 'Saksnr.',
    sortKey: 'sakId',
    width: 125,
    experiment: true,
  },
  sakIdMedEksternFallback: {
    field: 'sakId',
    header: 'Saksnr.',
    sortKey: 'sakId',
    width: 125,
    renderCell(row) {
      return row.sakId ? row.sakId : (row.eksternSakId ?? 'Ukjent')
    },
  },
  nytt: {
    field: 'nytt',
    header: 'Nytt',
    width: 125,
    experiment: true,
    filter: {
      options: new Set(),
      sortOptions: true,
    },
    renderCell({ hendelser = [] }) {
      const ulesteHendelser = hendelser.filter(selectIsHendelseUlest)
      if (!ulesteHendelser.length) return null
      const title = ulesteHendelser
        .map((hendelse) => {
          if (isKeyOfObject(hendelse.type, OppgavehendelseTypeLabel)) return OppgavehendelseTypeLabel[hendelse.type]
          if (isKeyOfObject(hendelse.type, SakshendelseTypeLabel)) return SakshendelseTypeLabel[hendelse.type]
          return 'Ukjent'
        })
        .join(', ')
      return (
        <Tag data-color="info" icon={<BellIcon />} size="small" variant="moderate" title={title}>
          {ulesteHendelser.length}
        </Tag>
      )
    },
  },
  saksbehandler: {
    field: 'saksbehandler',
    header: 'Saksbehandler',
    width: 250,
    filter: {
      options: new Set(),
      sortOptions: true,
    },
    renderCell(row) {
      return (
        <BodyShort as="span" size="small" className={classes.saksbehandler}>
          {row.tildeltSaksbehandler?.navn ?? ''}
        </BodyShort>
      )
    },
  },
  oppgavetype: {
    field: 'oppgavetype',
    header: 'Oppgavetype',
    width: 175,
    filter: {
      options: new Set(),
      sortOptions: true,
    },
    renderCell(row) {
      return OppgavetypeLabel[row.kategorisering.oppgavetype]
    },
  },
  oppgavetypeÅpneOppgave: {
    field: 'oppgavetype',
    header: 'Oppgavetype',
    width: 175,
    filter: {
      options: new Set(),
      sortOptions: true,
    },
    renderCell(row) {
      return <OppgavetypeÅpneOppgaveCell row={row} />
    },
  },
  behandlingstema: {
    field: 'behandlingstema',
    header: 'Gjelder',
    width: 250,
    filter: {
      options: new Set(),
      sortOptions: true,
    },
    renderCell(row) {
      const behandlingstema = row.kategorisering.behandlingstema
      if (!behandlingstema || !behandlingstema.term) {
        return null
      }
      return behandlingstema.term
    },
  },
  behandlingstype: {
    field: 'behandlingstype',
    header: 'Behandlingstype',
    width: 195,
    filter: {
      options: new Set(),
      sortOptions: true,
    },
    renderCell(row) {
      const behandlingstype = row.kategorisering.behandlingstype
      if (!behandlingstype || !behandlingstype.term) {
        return null
      }
      return behandlingstype.term
    },
  },
  beskrivelse: {
    field: 'beskrivelse',
    header: 'Beskrivelse',
    renderCell(row) {
      if (row.kategorisering.oppgavetype === Oppgavetype.JOURNALFØRING) {
        // Håndterer at beskrivelse kan inneholde flere kommentarer på oppgaven adskilt med linjeskift. Beskrivelse skal kun være første element i listen
        return row.beskrivelse
          ?.split('\n')
          .findLast((line) => {
            return line.trim() !== ''
          })
          ?.trim()
      }
      const søknadGjelder = row.sak?.søknadGjelder
      if (!søknadGjelder) {
        return null
      }
      const beskrivelse = søknadGjelder.replace('Søknad om:', '').replace('Bestilling av:', '').trim()
      return storForbokstavIOrd(beskrivelse)
    },
  },
  nøkkelord: {
    field: 'nøkkelord',
    header: 'Nøkkelord',
    width: 200,
    filter: {
      options: new Set(),
      sortOptions: true,
    },
    renderCell({ nøkkelord = [] }) {
      return (
        <HStack gap="space-4" wrap>
          {nøkkelord.map((it) => (
            <Tag key={it} data-color="neutral" variant="outline" size="small">
              {it}
            </Tag>
          ))}
        </HStack>
      )
    },
  },
  mappenavn: {
    field: 'mappenavn',
    header: 'Mappe',
    width: 200,
    filter: {
      options: new Set(),
      sortOptions: true,
    },
  },
  prioritet: {
    field: 'prioritet',
    header: 'Prioritet',
    width: 135,
    filter: {
      options: toDataGridFilterOptions(
        OppgaveprioritetLabel,
        Oppgaveprioritet.LAV,
        Oppgaveprioritet.NORMAL,
        Oppgaveprioritet.HØY,
        Oppgaveprioritet.KRITISK
      ),
      sortOptions: false,
    },
    renderCell(row) {
      const prioritet = OppgaveprioritetLabel[row.prioritet]
      const tagProps: TagProps = { children: prioritet, className: classes.tag, size: 'small' }
      switch (row.prioritet) {
        case Oppgaveprioritet.HØY:
          return <Tag {...tagProps} data-color="warning" variant="moderate" />
        case Oppgaveprioritet.KRITISK:
          return <Tag {...tagProps} data-color="danger" variant="strong" />
        default:
          return <Box paddingBlock="space-2">{prioritet}</Box>
      }
    },
  },
  innsenderNavn: {
    field: 'innsenderNavn',
    header: 'Innsender',
    width: 150,
    filter: {
      options: new Set(),
      sortOptions: true,
    },
    renderCell(row) {
      const innsender = row.innsender
      if (!innsender) {
        return null
      }
      return innsender.fulltNavn
    },
  },
  brukerFnr: {
    field: 'brukerFnr',
    header: 'Fødselsnummer',
    sortKey: 'fnr',
    width: 100,
    renderCell(row) {
      const bruker = row.bruker
      if (!bruker) {
        return null
      }
      return formaterFødselsnummer(bruker.fnr)
    },
  },
  brukerNavn: {
    field: 'brukerNavn',
    header: 'Navn',
    width: 150,
    renderCell(row) {
      const bruker = row.bruker
      if (!bruker) {
        return null
      }
      return bruker.fulltNavn
    },
  },
  brukerFødselsdato: {
    field: 'brukerFødselsdato',
    header: 'Fødselsdato',
    sortKey: 'fødselsdato',
    width: 125,
    renderCell(row) {
      const bruker = row.bruker
      if (!bruker || bruker.fødselsdato == null) {
        return null
      }
      return <FormatDate date={bruker.fødselsdato} />
    },
  },
  brukerAlder: {
    field: 'brukerAlder',
    header: 'Alder',
    sortKey: 'alder',
    width: 150,
    renderCell(row) {
      const bruker = row.bruker
      if (!bruker || bruker.alder == null) {
        return null
      }
      return `${bruker.alder} år`
    },
  },
  kommune: {
    field: 'kommune',
    header: 'Kommune / bydel',
    width: 200,
    filter: {
      options: new Set(),
      sortOptions: true,
    },
    renderCell(row) {
      const bydel = row.bruker?.bydel
      if (bydel) {
        return bydel.navn
      }
      const kommune = row.bruker?.kommune
      if (kommune) {
        return kommune.navn
      }
      return null
    },
  },
  saksstatus: {
    field: 'saksstatus',
    header: 'Saksstatus',
    width: 150,
    filter: {
      options: new Map([
        ['(Tomme)', '(Tomme)'],
        [Saksstatus.AVVENTER_SAKSBEHANDLER, 'Mottatt'],
        [Saksstatus.TILDELT_SAKSBEHANDLER, 'Under behandling'],
        [Saksstatus.AVVENTER_GODKJENNER, 'Til godkjenning'],
        [Saksstatus.TILDELT_GODKJENNER, 'Under totrinnskontroll'],
        [Saksstatus.AVVENTER_DOKUMENTASJON, 'Avventer opplysninger'],
        [Saksstatus.FERDIGBEHANDLET, 'Ferdigbehandlet'],
      ]),
      sortOptions: false,
    },
    renderCell(row) {
      const sak = row.sak
      if (!sak) {
        return null
      }
      return SaksstatusLabel.get(sak.saksstatus)
    },
  },
  opprettetTidspunkt: {
    field: 'opprettetTidspunkt',
    header: 'Opprettet',
    sortKey: 'opprettetTidspunkt',
    width: 150,
    formatDateTime: true,
  },
  fristDato: {
    field: 'fristDato',
    header: 'Frist',
    sortKey: 'fristDato',
    width: 130,
    renderCell(row) {
      const { fristDato, ferdigstiltTidspunkt } = row
      if (!fristDato) return null
      return (
        <HStack align="center" gap="space-8" wrap={false}>
          <FormatDate date={fristDato} />
          {!ferdigstiltTidspunkt && isBefore(fristDato, Date.now()) && (
            <Tooltip content="Fristen er passert">
              <ClockDashedIcon color="var(--ax-text-danger-decoration)" width={20} height={20} />
            </Tooltip>
          )}
          {row.isPåVent && (
            <Tooltip content="Satt på vent">
              <TimerPauseIcon width={20} height={20} />
            </Tooltip>
          )}
        </HStack>
      )
    },
  },
  ferdigstiltTidspunkt: {
    field: 'ferdigstiltTidspunkt',
    header: 'Ferdigstilt',
    sortKey: 'ferdigstiltTidspunkt',
    width: 125,
    formatDateTime: true,
    renderCell(row) {
      if (!row.ferdigstiltTidspunkt) {
        return (
          <Tag data-color="info" variant="outline" size="small">
            Åpen
          </Tag>
        )
      }
      return <FormatDateTime dateTime={row.ferdigstiltTidspunkt} />
    },
  },
  ferdigstilt: {
    field: 'ferdigstiltTidspunkt',
    header: 'Ferdigstilt',
    width: 125,
    formatDateTime: true,
    renderCell(row) {
      if (!row.ferdigstiltTidspunkt) {
        return (
          <Tag data-color="info" variant="outline" size="xsmall">
            Åpen
          </Tag>
        )
      }
      return <FormatDateTime dateTime={row.ferdigstiltTidspunkt} />
    },
  },
  mineOppgaverMenu: {
    field: 'mineOppgaverMenu',
    width: 50,
    renderCell(row) {
      return <MineOppgaverMenu oppgave={row} />
    },
  },
  enhetensOppgaverMenu: {
    field: 'enhetensOppgaverMenu',
    width: 50,
    renderCell() {
      return null
    },
  },
  medarbeidersOppgaverMenu: {
    field: 'medarbeidersOppgaverMenu',
    width: 50,
    renderCell() {
      return null
    },
  },
  saksbehandlerKort: {
    field: 'saksbehandler',
    header: '',
    width: 30,
    renderCell(row) {
      return <PersonCircleIcon fontSize="1.3rem" title={row.tildeltSaksbehandler?.navn ?? 'Ukjent'} />
    },
  },
} satisfies OppgaveColumns

export type OppgaveColumnField = keyof typeof oppgaveColumns

export function getOppgaveColumn(id: OppgaveColumnField): DataGridColumn<Oppgave> {
  const column = oppgaveColumns[id]
  if (column == null) {
    throw new Error(`Fant ikke kolonne: ${id}`)
  }
  return column
}

export type DefaultOppgaveColumns = ReadonlyArray<OppgaveColumnField | [OppgaveColumnField, boolean]>
