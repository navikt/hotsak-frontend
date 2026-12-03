import { BodyShort, type BodyShortProps } from '@navikt/ds-react'
import { useMemo } from 'react'

import classes from './FormatDateTime.module.css'

export interface FormatDateTimeProps extends Omit<BodyShortProps, 'as' | 'children'> {
  dateTime?: string
  dateStyle?: Intl.DateTimeFormatOptions['dateStyle']
  timeStyle?: Intl.DateTimeFormatOptions['timeStyle']
}

export function FormatDateTime(props: FormatDateTimeProps) {
  const { dateTime, dateStyle: _dateStyle, timeStyle: _timeStyle, size = 'small', ...rest } = props
  const formatted = useMemo(() => (dateTime ? formatter.format(new Date(dateTime)) : null), [dateTime])
  if (!formatted) {
    return null
  }
  return (
    <BodyShort as="time" className={classes.root} dateTime={dateTime} size={size} {...rest}>
      {formatted}
    </BodyShort>
  )
}

const formatter = new Intl.DateTimeFormat('nb-NO', {
  dateStyle: 'short',
  timeStyle: 'short',
})
