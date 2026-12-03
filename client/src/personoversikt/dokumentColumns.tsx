import { Button } from '@navikt/ds-react'
import { Link as RouterLink } from 'react-router'

import { DokumentBeskrivelse } from '../dokument/DokumentBeskrivelse'
import { DokumentLink } from '../dokument/DokumentLink'
import { JournalposttypeTag, JournalstatusTag } from '../dokument/DokumentTag'
import { DataGridColumn } from '../felleskomponenter/data/DataGrid'
import { Fagsaksystem } from '../kodeverk/kodeverkTypes'
import { Journalpost } from '../types/types.internal'
import { isKeyOfObject } from '../utils/type'

type DokumentColumns = {
  [K in string]: DataGridColumn<Journalpost> & { field: K }
}

export const dokumentColumns = {
  journalpostId: {
    field: 'journalpostId',
    header: 'Journalpost-ID',
    width: 110,
  },
  journalstatus: {
    field: 'journalstatus',
    header: 'Status',
    width: 100,
    renderCell({ journalstatus }) {
      return <JournalstatusTag journalstatus={journalstatus} />
    },
  },
  journalposttype: {
    field: 'journalposttype',
    header: 'Type',
    width: 100,
    filter: {
      options: new Map([
        ['I', 'Inngående'],
        ['U', 'Utgående'],
        ['N', 'Notat'],
      ]),
    },
    renderCell({ journalposttype }) {
      return <JournalposttypeTag journalposttype={journalposttype} />
    },
  },
  journalpostOpprettetTid: {
    field: 'journalpostOpprettetTid',
    header: 'Opprettet',
    width: 145,
    formatDateTime: true,
  },
  datoJournalført: {
    field: 'datoJournalført',
    header: 'Journalført',
    width: 145,
    formatDateTime: true,
  },
  fagsakId: {
    field: 'fagsakId',
    header: 'Saksnr.',
    width: 100,
    renderCell({ sak, sakId }) {
      if (sakId) return sakId
      if (sak) return sak.fagsakId
      return null
    },
  },
  fagsaksystem: {
    field: 'fagsaksystem',
    header: 'Fagsystem',
    width: 100,
    renderCell({ sak }) {
      const fagsaksystem = sak?.fagsaksystem ?? ''
      if (isKeyOfObject(fagsaksystem, Fagsaksystem)) return Fagsaksystem[fagsaksystem]
      return null
    },
  },
  åpneSak: {
    field: 'åpneSak',
    width: 100,
    renderCell({ sak, sakId }) {
      if (sakId)
        return (
          <Button as={RouterLink} to={`/sak/${sakId}`} size="xsmall" type="button" variant="secondary">
            Åpne saken
          </Button>
        )
      if (sak) return sak.fagsakId
      return null
    },
  },
  tittel: {
    field: 'tittel',
    header: 'Tittel',
    width: 180,
    renderCell(journalpost) {
      const hoveddokument = journalpost.dokumenter[0]
      if (!hoveddokument) return journalpost.tittel
      return (
        <DokumentLink journalpostId={hoveddokument.journalpostId} dokumentId={hoveddokument.dokumentId}>
          {hoveddokument.tittel}
        </DokumentLink>
      )
    },
  },
  beskrivelse: {
    field: 'beskrivelse',
    header: 'Beskrivelse',
    width: 300,
    renderCell(journalpost) {
      const hoveddokument = journalpost.dokumenter[0]
      if (!hoveddokument) return journalpost.tittel
      return <DokumentBeskrivelse {...hoveddokument} />
    },
  },
} satisfies DokumentColumns

export type DokumentColumnField = keyof typeof dokumentColumns

export function journalpostKey(journalpost: Journalpost): string {
  return journalpost.journalpostId
}
