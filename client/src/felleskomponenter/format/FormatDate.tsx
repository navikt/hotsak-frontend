import { BodyShort, type BodyShortProps } from '@navikt/ds-react'
import { useMemo } from 'react'

import classes from './FormatDate.module.css'

export interface FormatDateProps extends Omit<BodyShortProps, 'as' | 'children'> {
  date?: string
}

export function FormatDate({ date, size = 'small', ...rest }: FormatDateProps) {
  const formatted = useMemo(() => (date ? formatter.format(new Date(date)) : null), [date])
  if (!formatted) {
    return null
  }
  return (
    <BodyShort as="time" className={classes.root} dateTime={date} size={size} {...rest}>
      {formatted}
    </BodyShort>
  )
}

const formatter = new Intl.DateTimeFormat('nb-NO', {
  dateStyle: 'short',
})
