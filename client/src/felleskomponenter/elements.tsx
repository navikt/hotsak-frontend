import { Fragment, type ReactNode } from 'react'

export function joinElements(elements: ReactNode[], separator: ReactNode): ReactNode[] {
  return elements.map((element, index) => (
    <Fragment key={index}>
      {index > 0 && separator}
      {element}
    </Fragment>
  ))
}
