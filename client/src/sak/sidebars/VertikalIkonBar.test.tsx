import '@testing-library/jest-dom/vitest'

import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Oppgavetype, type Saksbehandlingsoppgave } from '../../oppgave/oppgaveTypes'
import { SidebarValg } from '../SakPanelTabTypes'
import { VertikalIkonBar } from './VertikalIkonBar'

const setAktivSidebar = vi.fn()
const useNotater = vi.fn()
const useKommentarer = vi.fn()
let sakId: string | undefined = 'sak-1'
let harTilskudd = false

vi.mock('../../saksbilde/useSak', () => ({
  useSak: () => ({ sak: sakId ? { data: { sakId } } : undefined }),
}))

vi.mock('../../saksregler/useSaksregler', () => ({
  useSaksregler: () => ({ harTilskudd }),
}))

vi.mock('../notat/useNotater', () => ({
  useNotater: () => useNotater(),
}))

vi.mock('../../oppgave/kommentar/useOppgavekommentarer', () => ({
  useOppgavekommentarerForSak: () => useKommentarer(),
}))

vi.mock('../notat/NotaterIcon', () => ({
  NotaterIcon: () => null,
}))

vi.mock('../utbetalinger/PengestøtteIcon', () => ({
  PengestøtteIcon: () => <span>Pengestøtte</span>,
}))

vi.mock('../notat/UtlånsoversiktIcon', () => ({
  UtlånsoversiktIcon: () => null,
}))

vi.mock('../SakContextType', () => ({
  useSakContext: () => ({
    aktivSidebar: SidebarValg.HJELPEMIDDELOVERSIKT,
    setAktivSidebar,
    panelState: {
      panels: {
        sidebarpanel: { visible: true },
      },
    },
  }),
}))

describe('VertikalIkonBar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    sakId = 'sak-1'
    harTilskudd = false
    useKommentarer.mockReturnValue({ antallKommentarer: 0, harHentetKommentarer: true })
  })

  it('åpner notatpanelet som standard når saken har notater', () => {
    useNotater.mockReturnValue({ antallNotater: 1, harHentetNotater: true })

    render(<VertikalIkonBar />)

    expect(setAktivSidebar).toHaveBeenCalledWith(SidebarValg.NOTATER)
  })

  it('åpner notatpanelet som standard når saken bare har kommentarer', () => {
    useNotater.mockReturnValue({ antallNotater: 0, harHentetNotater: true })
    useKommentarer.mockReturnValue({ antallKommentarer: 1, harHentetKommentarer: true })

    render(<VertikalIkonBar />)

    expect(setAktivSidebar).toHaveBeenCalledWith(SidebarValg.NOTATER)
  })

  it('beholder utlånsoversikten som standard når saken ikke har notater', () => {
    useNotater.mockReturnValue({ antallNotater: 0, harHentetNotater: true })

    render(<VertikalIkonBar />)

    expect(setAktivSidebar).not.toHaveBeenCalled()
  })

  it('venter på begge svarene når saken lastes sent', () => {
    sakId = undefined
    useNotater.mockReturnValue({ antallNotater: 0, harHentetNotater: false })
    useKommentarer.mockReturnValue({ antallKommentarer: 0, harHentetKommentarer: false })

    const { rerender } = render(<VertikalIkonBar />)
    expect(setAktivSidebar).not.toHaveBeenCalled()

    sakId = 'sak-1'
    rerender(<VertikalIkonBar />)
    expect(setAktivSidebar).not.toHaveBeenCalled()

    useNotater.mockReturnValue({ antallNotater: 2, harHentetNotater: true })
    rerender(<VertikalIkonBar />)
    expect(setAktivSidebar).not.toHaveBeenCalled()

    useKommentarer.mockReturnValue({ antallKommentarer: 0, harHentetKommentarer: true })
    rerender(<VertikalIkonBar />)
    expect(setAktivSidebar).toHaveBeenCalledExactlyOnceWith(SidebarValg.NOTATER)
  })

  it('venter på notatene selv om kommentarene kommer først', () => {
    useNotater.mockReturnValue({ antallNotater: 0, harHentetNotater: false })
    useKommentarer.mockReturnValue({ antallKommentarer: 1, harHentetKommentarer: true })

    const { rerender } = render(<VertikalIkonBar />)
    expect(setAktivSidebar).not.toHaveBeenCalled()

    useNotater.mockReturnValue({ antallNotater: 0, harHentetNotater: true })
    rerender(<VertikalIkonBar />)
    expect(setAktivSidebar).toHaveBeenCalledExactlyOnceWith(SidebarValg.NOTATER)
  })

  it('åpner pengestøttepanelet som standard i tilskuddssaker, også når saken har notater', () => {
    harTilskudd = true
    useNotater.mockReturnValue({ antallNotater: 1, harHentetNotater: true })

    render(<VertikalIkonBar />)

    expect(setAktivSidebar).toHaveBeenCalledExactlyOnceWith(SidebarValg.PENGESTØTTE)
    expect(screen.getByRole('button', { name: 'Pengestøtte' })).toBeInTheDocument()
  })

  it('åpner totrinnskontrollpanelet som standard når tilskuddssaken åpnes fra en godkjenn vedtak-oppgave', () => {
    harTilskudd = true
    useNotater.mockReturnValue({ antallNotater: 0, harHentetNotater: true })
    const oppgave = { kategorisering: { oppgavetype: Oppgavetype.GODKJENNE_VEDTAK } } as Saksbehandlingsoppgave

    render(<VertikalIkonBar oppgave={oppgave} />)

    expect(setAktivSidebar).toHaveBeenCalledExactlyOnceWith(SidebarValg.TOTRINNSKONTROLL)
  })

  it('viser ikke pengestøtteknappen når saken ikke har tilskudd', () => {
    useNotater.mockReturnValue({ antallNotater: 0, harHentetNotater: true })

    render(<VertikalIkonBar />)

    expect(screen.queryByRole('button', { name: 'Pengestøtte' })).not.toBeInTheDocument()
  })
})
