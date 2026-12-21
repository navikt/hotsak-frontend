import { InformationSquareIcon } from '@navikt/aksel-icons'
import { BodyShort, Box, Detail, HStack, InfoCard, Label, Tag, VStack } from '@navikt/ds-react'

import { parseISO } from 'date-fns'

import { Tekst } from '../../felleskomponenter/typografi.tsx'
import { formaterDatoKort, sorterKronologiskSynkende } from '../../utils/dato.ts'
import { formaterBeløp } from '../../utils/formater.ts'
import { SidebarPanel } from '../sidebars/SidebarPanel.tsx'
import { type Utbetaling } from './utbetalingTyper.ts'
import classes from './UtbetalingerPanel.module.css'
import { useTilskuddsutbetalinger } from './useTilskuddsutbetalinger.ts'

export function UtbetalingerPanel() {
  const { utbetalinger = [], error, isLoading, forrigeTilskudd } = useTilskuddsutbetalinger()
  const sorterte = [...utbetalinger].sort(nyesteFørst)

  return (
    <SidebarPanel
      tittel="Pengestøtte"
      error={error && 'Feil ved henting av utbetalinger.'}
      loading={isLoading && 'Henter utbetalinger...'}
    >
      <VStack gap="space-12" paddingBlock="space-12">
        <InfoCard data-color="info" size="small">
          <InfoCard.Message icon={<InformationSquareIcon aria-hidden />}>
            Viser kun utbetalinger fra de siste 5 årene
          </InfoCard.Message>
        </InfoCard>
        {sorterte.length === 0 ? (
          <Tekst>Bruker har ingen utbetalinger fra de siste 5 årene</Tekst>
        ) : (
          <VStack as="ul" gap="space-8" className={classes.liste} aria-label="Utbetalinger">
            {sorterte.map((utbetaling, indeks) => {
              const forTidlig = forrigeTilskudd?.utbetaling === utbetaling
              return (
                <Box
                  as="li"
                  key={indeks}
                  padding="space-12"
                  borderRadius="8"
                  borderWidth="1"
                  borderColor={forTidlig ? 'danger-subtle' : 'neutral-subtle'}
                  background={forTidlig ? 'danger-soft' : 'default'}
                >
                  <VStack gap="space-4">
                    {forTidlig && (
                      <div>
                        <Tag data-color="danger" variant="moderate" size="xsmall">
                          {`Har ikke gått 4 år siden ${forrigeTilskudd.datotype}`}
                        </Tag>
                      </div>
                    )}
                    <HStack justify="space-between" gap="space-8" wrap={false}>
                      <Label size="small">{utbetaling.tittel ?? utbetaling.ytelsestype}</Label>
                      <BodyShort size="small">{`${formaterBeløp(utbetaling.beløp)} kr`}</BodyShort>
                    </HStack>
                    <HStack gap="space-4 space-16">
                      <Detail textColor="subtle">{`Vedtaksdato: ${formaterDatoEllerUkjent(utbetaling.vedtaksdato)}`}</Detail>
                      <Detail textColor="subtle">{`Utbetalt: ${formaterDatoEllerUkjent(utbetaling.utbetalingsdato)}`}</Detail>
                    </HStack>
                  </VStack>
                </Box>
              )
            })}
          </VStack>
        )}
      </VStack>
    </SidebarPanel>
  )
}

function formaterDatoEllerUkjent(dato: string | null): string {
  return dato ? formaterDatoKort(parseISO(dato)) : 'Ukjent dato'
}

function nyesteFørst(a: Utbetaling, b: Utbetaling): number {
  const datoA = a.utbetalingsdato ?? a.vedtaksdato
  const datoB = b.utbetalingsdato ?? b.vedtaksdato
  if (!datoA) return datoB ? 1 : 0
  if (!datoB) return -1
  return sorterKronologiskSynkende(datoA, datoB)
}
