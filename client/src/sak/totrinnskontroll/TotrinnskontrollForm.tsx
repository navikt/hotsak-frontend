import { Button, LocalAlert, Radio, RadioGroup, Textarea, VStack } from '@navikt/ds-react'
import { useState } from 'react'
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form'

import { Tekst } from '../../felleskomponenter/typografi'
import { BekreftelsesDialog } from '../../saksbilde/komponenter/BekreftelsesDialog'
import { useSakActions } from '../../saksbilde/useSakActions.ts'
import { useInnloggetAnsatt } from '../../tilgang/useTilgang.ts'
import { type Totrinnskontroll, type TotrinnskontrollData, TotrinnskontrollVurdering } from '../../types/types.internal'

export interface TotrinnskontrollFormProps {
  totrinnskontroll?: Totrinnskontroll
  klarTilGodkjenning: boolean
  bekreftelsestekst: string
}

export function TotrinnskontrollForm({
  totrinnskontroll,
  klarTilGodkjenning,
  bekreftelsestekst,
}: TotrinnskontrollFormProps) {
  const sakActions = useSakActions()
  const [visGodkjenningModal, setVisGodkjenningModal] = useState(false)
  const saksbehandler = useInnloggetAnsatt()
  const methods = useForm<TotrinnskontrollData>({
    defaultValues: {
      resultat: '',
      begrunnelse: '',
    },
  })

  const {
    control,
    formState: { errors },
    getValues,
  } = methods

  const resultat = useWatch({
    control,
    name: 'resultat',
  })

  const fullførTotrinnskontroll = () => {
    return sakActions.fullførTotrinnskontroll.trigger(getValues())
  }

  const totrinnskontrollMulig = klarTilGodkjenning && totrinnskontroll?.saksbehandler.id !== saksbehandler.id
  return (
    <>
      {!totrinnskontrollMulig ? (
        <LocalAlert status="announcement" size="small">
          <LocalAlert.Header>
            <LocalAlert.Title>Det er ikke mulig å godkjenne totrinnskontroll for egen sak</LocalAlert.Title>
          </LocalAlert.Header>
        </LocalAlert>
      ) : (
        <FormProvider {...methods}>
          <form
            onSubmit={methods.handleSubmit(() => {
              if (resultat === TotrinnskontrollVurdering.GODKJENT) {
                setVisGodkjenningModal(true)
                return Promise.resolve()
              } else {
                return fullførTotrinnskontroll()
              }
            })}
          >
            <VStack gap="space-12">
              <Controller
                name="resultat"
                control={control}
                rules={{ required: 'Velg en verdi' }}
                render={({ field }) => (
                  <RadioGroup
                    legend="Du må gjøre en vurdering"
                    size="small"
                    {...field}
                    error={errors.resultat?.message}
                  >
                    <Radio value={TotrinnskontrollVurdering.GODKJENT}>Godkjenn</Radio>
                    <Radio value={TotrinnskontrollVurdering.RETURNERT}>Returner til saksbehandler</Radio>
                  </RadioGroup>
                )}
              />
              {resultat === TotrinnskontrollVurdering.RETURNERT && (
                <Textarea
                  size="small"
                  label="Begrunn vurderingen din"
                  description="Skriv hvorfor saken returneres, så det er enkelt å forstå hva som vurderes og gjøres om."
                  error={errors.begrunnelse?.message}
                  {...methods.register('begrunnelse', { required: 'Du må begrunne vurderingen din ' })}
                />
              )}
              <div>
                <Button
                  variant="primary"
                  type="submit"
                  size="small"
                  loading={sakActions.fullførTotrinnskontroll.isMutating}
                >
                  {resultat === TotrinnskontrollVurdering.GODKJENT ? 'Godkjenn vedtaket' : 'Returner saken'}
                </Button>
              </div>
            </VStack>
          </form>
        </FormProvider>
      )}
      <BekreftelsesDialog
        heading="Vil du godkjenne vedtaket?"
        bekreftButtonLabel="Godkjenn vedtak"
        open={visGodkjenningModal}
        onBekreft={() => {
          return fullførTotrinnskontroll()
        }}
        loading={sakActions.fullførTotrinnskontroll.isMutating}
        onClose={() => {
          setVisGodkjenningModal(false)
        }}
      >
        <Tekst>{bekreftelsestekst}</Tekst>
      </BekreftelsesDialog>
    </>
  )
}
