import { type ReactElement, type ReactNode } from 'react'

import { environment } from '../environment.ts'

export interface EksperimentProps {
  children?: ReactNode
}

export function Eksperiment({ children }: EksperimentProps): ReactElement | null {
  return environment.isProd ? null : <>{children}</>
}
