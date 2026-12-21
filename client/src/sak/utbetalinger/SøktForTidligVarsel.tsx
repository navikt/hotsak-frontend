import { InfoCard } from '@navikt/ds-react'
import { parseISO } from 'date-fns'

import { formaterDato } from '../../utils/dato.ts'
import { useTilskuddsutbetalinger } from './useTilskuddsutbetalinger.ts'

export function SøktForTidligVarsel() {
  const { forrigeTilskudd } = useTilskuddsutbetalinger()
  if (!forrigeTilskudd) return null
  const { datotype, dato } = forrigeTilskudd
  return (
    <InfoCard data-color="danger" size="small">
      <InfoCard.Header>
        <InfoCard.Title>Søkt for tidlig</InfoCard.Title>
      </InfoCard.Header>
      <InfoCard.Content>
        {`Det har ikke gått mer enn fire år siden forrige gang personen fikk innvilget tilskudd. Forrige ${datotype} var ${formaterDato(parseISO(dato))}.`}
      </InfoCard.Content>
    </InfoCard>
  )
}
