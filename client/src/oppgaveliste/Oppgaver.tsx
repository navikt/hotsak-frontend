import { Outlet } from 'react-router'
import { OppgavehendelserProvider } from './OppgavehendelserProvider.tsx'

export function Oppgaver() {
  return (
    <OppgavehendelserProvider>
      <Outlet />
    </OppgavehendelserProvider>
  )
}
