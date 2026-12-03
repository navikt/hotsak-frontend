import { Box, VStack } from '@navikt/ds-react'
import { useEffect } from 'react'

import { DokumentBeskrivelse } from '../dokument/DokumentBeskrivelse.tsx'
import { journalpostDokumentKey } from '../dokument/dokumentSelectors.ts'
import { useDokumentsøk } from '../dokument/useDokumentsøk.ts'
import { DataGrid } from '../felleskomponenter/data/DataGrid.tsx'
import type { DataGridFilterValue, DataGridFilterValues } from '../felleskomponenter/data/DataGridFilter.ts'
import { useDataGridFilterContext } from '../felleskomponenter/data/DataGridFilterContext.ts'
import { DataGridToolbar } from '../felleskomponenter/data/DataGridToolbar.tsx'
import { Details, DetailsItem } from '../felleskomponenter/Details.tsx'
import { usePageRequest } from '../felleskomponenter/Page.ts'
import type { Journalpost } from '../types/types.internal.ts'
import { dokumentColumns, journalpostKey, type DokumentColumnField } from './dokumentColumns.tsx'

export interface DokumentoversiktPersonProps {
  fnr: string
}

export function DokumentoversiktPerson(props: DokumentoversiktPersonProps) {
  const { fnr } = props

  const filterContext = useDataGridFilterContext<DokumentColumnField>()
  const [{ pageNumber, pageSize }, setPageRequest] = usePageRequest(50, 'dpn', 'dps')
  const { error, journalposter, pagination, totalElements, isLoading, isValidating, resetPageCursors } = useDokumentsøk(
    fnr
      ? {
          fnr,
          journalposttype: filterValues<any>(filterContext.journalposttype),
          fraDato: undefined, // selectedRange?.from?.toISOString(),
          tilDato: undefined, // selectedRange?.to?.toISOString(),
          pageNumber,
          pageSize,
        }
      : undefined
  )
  useEffect(() => {
    setPageRequest({ pageNumber: 1, pageSize: 50 })
    resetPageCursors()
  }, [filterContext.journalposttype, setPageRequest, resetPageCursors])

  if (error) {
    return <div>Feil ved henting av dokumenter</div>
  }

  return (
    <Box>
      <DataGridToolbar
        elements={journalposter.length}
        elementsName="dokumenter"
        totalElements={totalElements}
        paddingBlock="space-0 space-8"
        {...pagination}
      />
      <DataGrid
        rows={journalposter}
        columns={columns}
        keyFactory={journalpostKey}
        size="small"
        textSize="small"
        loading={isLoading}
        validating={isValidating}
        emptyMessage="Fant ingen dokumenter for person"
        renderContent={DokumentdetaljerPerson}
        isContentVisible={isContentVisible}
        onPageChange={setPageRequest}
        stickyHeader
        zebraStripes
        {...pagination}
      />
    </Box>
  )
}

function filterValues<T extends DataGridFilterValue>(filter?: DataGridFilterValues<T>) {
  if (!filter?.values) return
  return [...filter.values]
}

function DokumentdetaljerPerson({ row: journalpost }: { row: Journalpost }) {
  const [_, ...vedlegg] = journalpost.dokumenter
  return (
    <Details>
      {vedlegg.length > 0 && (
        <DetailsItem label="Vedlegg">
          <VStack gap="space-8">
            {vedlegg.map((dokument) => (
              <DokumentBeskrivelse key={journalpostDokumentKey(dokument)} {...dokument} />
            ))}
          </VStack>
        </DetailsItem>
      )}
      <DetailsItem label="Innsynsregel">{journalpost.innsynsregel.term}</DetailsItem>
    </Details>
  )
}

function isContentVisible(journalpost: Journalpost) {
  return journalpost.dokumenter.length > 1
}

const columns = [
  dokumentColumns.åpneSak,
  dokumentColumns.beskrivelse,
  dokumentColumns.journalstatus,
  dokumentColumns.journalposttype,
  dokumentColumns.journalpostOpprettetTid,
  dokumentColumns.datoJournalført,
  dokumentColumns.journalpostId,
  dokumentColumns.fagsakId,
  dokumentColumns.fagsaksystem,
]
