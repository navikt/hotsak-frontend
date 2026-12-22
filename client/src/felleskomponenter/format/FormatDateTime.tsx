import { BodyShort, type BodyShortProps, type OverridableComponent } from '@navikt/ds-react'
import { useMemo } from 'react'

import classes from './FormatDateTime.module.css'

export interface FormatDateTimeProps {
  as?: OverridableComponent<any, any>
  size?: BodyShortProps['size']
  dateTime?: string
  dateStyle?: Intl.DateTimeFormatOptions['dateStyle']
  timeStyle?: Intl.DateTimeFormatOptions['timeStyle']
}

export function FormatDateTime(props: FormatDateTimeProps) {
  const {
    as: Component = BodyShort,
    dateTime,
    dateStyle: _dateStyle,
    timeStyle: _timeStyle,
    size = 'small',
    ...rest
  } = props
  const formatted = useMemo(() => (dateTime ? formatter.format(new Date(dateTime)) : null), [dateTime])
  if (!formatted) {
    return null
  }
  return (
    <Component as="time" className={classes.root} dateTime={dateTime} size={size} {...rest}>
      {formatted}
    </Component>
  )
}

const formatter = new Intl.DateTimeFormat('nb-NO', {
  dateStyle: 'short',
  timeStyle: 'short',
})
