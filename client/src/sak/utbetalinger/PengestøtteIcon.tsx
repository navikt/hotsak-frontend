import { SackKronerIcon } from '@navikt/aksel-icons'
import { Tag, VStack } from '@navikt/ds-react'

import classes from '../notat/NotaterIcon.module.css'
import { useTilskuddsutbetalinger } from './useTilskuddsutbetalinger.ts'

export function PengestøtteIcon() {
  const { utbetalinger, forrigeTilskudd } = useTilskuddsutbetalinger()
  return (
    <VStack align="center" gap="space-0">
      <SackKronerIcon title="Pengestøtte" />
      {utbetalinger && (
        <Tag
          size="xsmall"
          data-color={forrigeTilskudd ? 'danger' : 'neutral'}
          variant={forrigeTilskudd ? 'strong' : 'moderate'}
          className={classes.tag}
          aria-hidden="true"
        >
          {utbetalinger.length}
        </Tag>
      )}
    </VStack>
  )
}
