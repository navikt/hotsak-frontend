// TODO: Rydde opp i disse og ikke kall dem noe som har med plassering i UI å gjøre

export const VenstrekolonneTabs = {
  BEHOVSMELDINGSINFO: 'BEHOVSMELDINGSINFO',
  SAKSOVERSIKT: 'SAKSOVERSIKT',
  DOKUMENTOVERSIKT: 'DOKUMENTOVERSIKT',
  SAKSHISTORIKK: 'SAKSHISTORIKK',
  HJELPEMIDDELOVERSIKT: 'HJELPEMIDDELOVERSIKT',
} as const
export type VenstrekolonneTabs = Enum<typeof VenstrekolonneTabs>

export const HøyrekolonneTabs = {
  NOTATER: 'NOTATER',
  BREV: 'BREV',
  BEHANDLING: 'BEHANDLING',
} as const
export type HøyrekolonneTabs = Enum<typeof HøyrekolonneTabs>

export const SidebarValg = {
  SAKSHISTORIKK: 'SAKSHISTORIKK',
  HJELPEMIDDELOVERSIKT: 'HJELPEMIDDELOVERSIKT',
  NOTATER: 'NOTATER',
  PENGESTØTTE: 'PENGESTØTTE',
  TOTRINNSKONTROLL: 'TOTRINNSKONTROLL',
  OPPGAVER_OG_DOKUMENTER: 'OPPGAVER_OG_DOKUMENTER',
} as const
export type SidebarValg = Enum<typeof SidebarValg>

export const sidebarBredde: Partial<Record<SidebarValg, string>> = {
  [SidebarValg.OPPGAVER_OG_DOKUMENTER]: '600px',
}
