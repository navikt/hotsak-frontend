import { Box } from '@navikt/ds-react'
import { useCallback, useMemo } from 'react'

import { Sidetittel } from '../felleskomponenter/Sidetittel.tsx'
import { type Oppgave, OppgaveTildelt, Statuskategori } from '../oppgave/oppgaveTypes.ts'
import { type DefaultOppgaveColumns } from './oppgaveColumns.tsx'
import { useOppgavelisteHendelser } from './OppgavehendelserProvider.tsx'
import { OppgavelisteProvider } from './OppgavelisteProvider.tsx'
import { OppgaverTable } from './OppgaverTable.tsx'
import { OppgaveToolbar } from './OppgaveToolbar.tsx'
import { useClientSideOppgaver } from './useClientSideOppgaver.ts'
import { useMutateOppgaver } from './useMutateOppgaver.ts'

export default function EnhetensOppgaverWrapper() {
  return (
    <>
      <Sidetittel tittel="Enhetens oppgaver" />
      <OppgavelisteProvider suffix="Enhetens" defaultColumns={defaultColumns}>
        <EnhetensOppgaver />
      </OppgavelisteProvider>
    </>
  )
}

function EnhetensOppgaver() {
  const { oppgaver, filterOptions, filterCounts, isLoading, ...rest } = useClientSideOppgaver({
    statuskategori: Statuskategori.ÅPEN,
    tildelt: OppgaveTildelt.INGEN,
  })
  const { tattAvKollega, tømEndringer } = useOppgavelisteHendelser()
  const mutateOppgaver = useMutateOppgaver()

  const isDimmed = useCallback((oppgave: Oppgave) => tattAvKollega.has(oppgave.oppgaveId), [tattAvKollega])

  const antallEndringer = useMemo(
    () => oppgaver.filter((oppgave) => tattAvKollega.has(oppgave.oppgaveId)).length,
    [oppgaver, tattAvKollega]
  )

  const handleOppdater = useCallback(async () => {
    await mutateOppgaver()
    tømEndringer()
  }, [mutateOppgaver, tømEndringer])

  return (
    <Box marginInline="space-20">
      <OppgaveToolbar loading={isLoading} antallEndringer={antallEndringer} onOppdater={handleOppdater} {...rest} />
      <OppgaverTable
        oppgaver={oppgaver}
        filterOptions={filterOptions}
        filterCounts={filterCounts}
        loading={isLoading}
        isDimmed={isDimmed}
      />
    </Box>
  )
}

const defaultColumns: DefaultOppgaveColumns = [
  'taOppgave',
  ['oppgaveId', false],
  ['sakId', false],
  'oppgavetype',
  'behandlingstema',
  'behandlingstype',
  'beskrivelse',
  'nøkkelord',
  'mappenavn',
  'prioritet',
  'innsenderNavn',
  'brukerFødselsdato',
  'brukerAlder',
  'kommune',
  ['saksstatus', false],
  'opprettetTidspunkt',
  'fristDato',
]
