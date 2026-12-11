import { DatePicker, useDatepicker } from '@navikt/ds-react'
import { useMemo } from 'react'
import { FormProvider, useForm } from 'react-hook-form'

import { FormModal } from '../felleskomponenter/modal/FormModal.tsx'
import { useToast } from '../felleskomponenter/toast/useToast.ts'
import { useMutateOppgaver } from '../oppgaveliste/useMutateOppgaver.ts'
import { useUmami } from '../sporing/useUmami.ts'
import { tilLocalDateString } from '../utils/dato.ts'
import { OppgaveModalType, useOppgaveContext, useOppgaveLukkModalHandler } from './OppgaveContext.ts'
import { type Oppgave } from './oppgaveTypes.ts'
import { mutateOppgave } from './useOppgave.ts'
import { useOppgaveActions } from './useOppgaveActions.ts'

interface GjenopptaOppgaveSkjemaverdier {
  fristDato?: Date
}

export function GjenopptaOppgaveModal({ oppgave }: { oppgave: Oppgave }) {
  const { åpenModal } = useOppgaveContext()
  const lukkModal = useOppgaveLukkModalHandler()

  if (åpenModal !== OppgaveModalType.GJENOPPTA_OPPGAVE) {
    return null
  }

  return <GjenopptaOppgaveSkjema oppgave={oppgave} onClose={lukkModal} />
}

function GjenopptaOppgaveSkjema({ oppgave, onClose }: { oppgave: Oppgave; onClose(): void }) {
  const today = useMemo(() => new Date(), [])

  const form = useForm<GjenopptaOppgaveSkjemaverdier>({
    defaultValues: { fristDato: today },
  })

  const { datepickerProps, inputProps } = useDatepicker({
    fromDate: today,
    defaultSelected: today,
    onDateChange: (date) => {
      form.setValue('fristDato', date)
      form.clearErrors('fristDato')
    },
  })

  const { patchOppgave } = useOppgaveActions(oppgave)
  const mutateOppgaver = useMutateOppgaver()
  const { logOppgaveGjenopptatt } = useUmami()
  const { showSuccessToast, showErrorToast } = useToast()

  const handleSubmit = form.handleSubmit(async (data) => {
    if (!data.fristDato) {
      form.setError('fristDato', { type: 'required', message: 'Du må velge en frist' })
      return
    }

    try {
      // aktivDato settes til i dag slik at oppgaven ikke lenger er på vent
      await patchOppgave.trigger({
        aktivDato: tilLocalDateString(today),
        fristDato: tilLocalDateString(data.fristDato),
      })
    } catch {
      showErrorToast('Oppgaven ble ikke gjenopptatt')
      return
    }
    await Promise.all([mutateOppgaver(), mutateOppgave(oppgave.oppgaveId)])
    logOppgaveGjenopptatt()
    showSuccessToast('Oppgaven ble gjenopptatt')
    onClose()
  })

  return (
    <FormProvider {...form}>
      <FormModal
        open
        onClose={onClose}
        heading="Gjenoppta oppgave"
        submitButtonLabel="Gjenoppta oppgave"
        onSubmit={handleSubmit}
      >
        <DatePicker {...datepickerProps}>
          <DatePicker.Input
            {...inputProps}
            label="Oppdatert frist"
            size="small"
            error={form.formState.errors.fristDato?.message}
          />
        </DatePicker>
      </FormModal>
    </FormProvider>
  )
}
