import { BodyShort, CopyButton, type BodyShortProps, type CopyButtonProps } from '@navikt/ds-react'
import { useMemo } from 'react'

import { formaterFødselsnummer } from '../../utils/formater.ts'

interface BaseProps {
  value?: string
}

type CopyableProps = BaseProps &
  Omit<CopyButtonProps, 'copyText' | 'text'> & {
    copyable: true
  }

type TextProps = BaseProps &
  Omit<BodyShortProps, 'children'> & {
    copyable?: false
  }

export type FormatFødselsnummerProps = CopyableProps | TextProps

export function FormatFødselsnummer(props: FormatFødselsnummerProps) {
  const formatted = useMemo(() => formaterFødselsnummer(props.value), [props.value])
  if (!props.value) return null

  if (props.copyable) {
    const { value, copyable: _copyable, ...rest } = props
    return <CopyButton {...rest} copyText={value} text={formatted} />
  }

  const { value: _value, copyable: _copyable, ...rest } = props
  return <BodyShort {...rest}>{formatted}</BodyShort>
}
