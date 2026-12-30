import { Button, type ButtonProps } from '@navikt/ds-react'

interface TriggerableMutation<T> {
  isMutating: boolean
  trigger(arg: T, options?: { throwOnError: false }): Promise<unknown>
}

// arg is only optional when the mutation doesn't require one
type ArgProp<T> = undefined extends T ? { arg?: T | (() => T) } : { arg: T | (() => T) }

export type MutationTriggerButtonProps<T> = Omit<ButtonProps, 'loading' | 'onClick'> & {
  mutation: TriggerableMutation<T>
} & ArgProp<T>

export function MutationTriggerButton<T>(props: MutationTriggerButtonProps<T>) {
  const { mutation, arg, size = 'small', type = 'button', ...rest } = props

  const handleClick = () => {
    const value = typeof arg === 'function' ? (arg as () => T)() : (arg as T)
    void mutation.trigger(value, { throwOnError: false })
  }

  return <Button {...rest} size={size} type={type} loading={mutation.isMutating} onClick={handleClick} />
}
