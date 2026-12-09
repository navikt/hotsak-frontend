import { Checkbox, DatePicker, Textarea, useDatepicker, VStack } from '@navikt/ds-react'
import { addDays, isBefore } from 'date-fns'
import { useMemo } from 'react'
import { FormProvider, useForm } from 'react-hook-form'

import { FormModal } from '../felleskomponenter/modal/FormModal.tsx'
import { useToast } from '../felleskomponenter/toast/useToast.ts'
import { useMutateOppgaver } from '../oppgaveliste/useMutateOppgaver.ts'
import { useUmami } from '../sporing/useUmami.ts'
import { useInnloggetAnsatt } from '../tilgang/useTilgang.ts'
import { tilLocalDateString } from '../utils/dato.ts'
import { isNotBlank } from '../utils/type.ts'
import { mutateOppgavekommentarer } from './kommentar/useOppgavekommentarer.ts'
import { OppgaveModalType, useOppgaveContext, useOppgaveLukkModalHandler } from './OppgaveContext.ts'
import { type Oppgave } from './oppgaveTypes.ts'
import { mutateOppgave } from './useOppgave.ts'
import { type PatchOppgaveRequest, useOppgaveActions } from './useOppgaveActions.ts'

interface SettPåVentSkjemaverdier {
  aktivDato?: Date
  fristDato?: Date
  leggTilbake: boolean
  kommentar: string
}

export function SettPåVentModal({ oppgave }: { oppgave: Oppgave }) {
  const { åpenModal } = useOppgaveContext()
  const lukkModal = useOppgaveLukkModalHandler()

  if (åpenModal !== OppgaveModalType.SETT_PÅ_VENT) {
    return null
  }

  return <SettPåVentSkjema oppgave={oppgave} onClose={lukkModal} />
}

function SettPåVentSkjema({ oppgave, onClose }: { oppgave: Oppgave; onClose(): void }) {
  const { gjeldendeEnhet } = useInnloggetAnsatt()
  const tomorrow = useMemo(() => addDays(new Date(), 1), [])

  const form = useForm<SettPåVentSkjemaverdier>({
    defaultValues: {
      aktivDato: tomorrow,
      fristDato: tomorrow,
      leggTilbake: false,
      kommentar: '',
    },
  })

  const aktivDato = form.watch('aktivDato')

  const { datepickerProps: datepickerPropsAktivDato, inputProps: inputPropsAktivDato } = useDatepicker({
    fromDate: tomorrow,
    defaultSelected: tomorrow,
    onDateChange: (date) => {
      form.setValue('aktivDato', date)
      form.clearErrors(['aktivDato', 'fristDato'])
    },
  })

  const { datepickerProps: datepickerPropsFristDato, inputProps: inputPropsFristDato } = useDatepicker({
    fromDate: aktivDato ?? tomorrow,
    defaultSelected: tomorrow,
    onDateChange: (date) => {
      form.setValue('fristDato', date)
      form.clearErrors('fristDato')
    },
  })

  const { patchOppgave } = useOppgaveActions(oppgave)
  const mutateOppgaver = useMutateOppgaver()
  const { logOppgaveSattPåVent } = useUmami()
  const { showSuccessToast, showErrorToast } = useToast()

  const handleSubmit = form.handleSubmit(async (data) => {
    if (!data.aktivDato) {
      form.setError('aktivDato', { type: 'required', message: 'Du må velge hvor lenge oppgaven skal stå på vent' })
      return
    }
    if (!data.fristDato) {
      form.setError('fristDato', { type: 'required', message: 'Du må velge en frist' })
      return
    }
    if (isBefore(data.fristDato, data.aktivDato)) {
      form.setError('fristDato', { type: 'validate', message: 'Frist kan ikke være før «Sett på vent til»' })
      return
    }

    const body: PatchOppgaveRequest = {
      aktivDato: tilLocalDateString(data.aktivDato),
      fristDato: tilLocalDateString(data.fristDato),
    }
    if (data.leggTilbake) {
      body.tildeltSaksbehandler = null
    }
    if (isNotBlank(data.kommentar)) {
      body.kommentar = data.kommentar.trim()
    }

    try {
      await patchOppgave.trigger(body)
    } catch {
      showErrorToast('Oppgaven ble ikke satt på vent')
      return
    }
    await Promise.all([
      mutateOppgaver(),
      mutateOppgave(oppgave.oppgaveId),
      body.kommentar ? mutateOppgavekommentarer(oppgave.oppgaveId) : undefined,
    ])
    logOppgaveSattPåVent()
    showSuccessToast('Oppgaven ble satt på vent')
    onClose()
  })

  return (
    <FormProvider {...form}>
      <FormModal
        open
        onClose={onClose}
        heading="Sett oppgaven på vent"
        submitButtonLabel="Sett på vent"
        onSubmit={handleSubmit}
      >
        <VStack gap="space-16">
          <DatePicker {...datepickerPropsAktivDato}>
            <DatePicker.Input
              {...inputPropsAktivDato}
              label="Sett på vent til"
              size="small"
              error={form.formState.errors.aktivDato?.message}
            />
          </DatePicker>
          <DatePicker {...datepickerPropsFristDato}>
            <DatePicker.Input
              {...inputPropsFristDato}
              label="Frist"
              size="small"
              error={form.formState.errors.fristDato?.message}
            />
          </DatePicker>
          <Checkbox size="small" {...form.register('leggTilbake')}>
            {`Legg tilbake til ${gjeldendeEnhet.navn}`}
          </Checkbox>
          <Textarea
            size="small"
            label="Kommentar (valgfri)"
            maxLength={2000}
            minRows={3}
            maxRows={3}
            {...form.register('kommentar')}
          />
        </VStack>
      </FormModal>
    </FormProvider>
  )
}
