import '@testing-library/jest-dom/vitest'

import { render as renderMedProvider, screen } from '@testing-library/react'
import { type ReactElement, type ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Oppgavetype, Statuskategori } from '../oppgave/oppgaveTypes.ts'
import { PersonProvider } from '../personoversikt/PersonProvider.tsx'
import { JournalføringFerdigModal } from './JournalføringFerdigModal.tsx'
import type { JournalføringResponse } from './journalføringTypes.ts'

const navigate = vi.fn()
const useJournalpostSakFerdigstiltHendelse = vi.fn()
const forrigeFnr = '02020299999'

function render(ui: ReactElement) {
  function Wrapper({ children }: { children: ReactNode }) {
    return <PersonProvider initialFnr={forrigeFnr}>{children}</PersonProvider>
  }
  return renderMedProvider(ui, { wrapper: Wrapper })
}

vi.mock('react-router', () => ({
  useNavigate: () => navigate,
}))

vi.mock('./useJournalpostSakFerdigstiltHendelse.ts', () => ({
  useJournalpostSakFerdigstiltHendelse: (sakId?: string) => useJournalpostSakFerdigstiltHendelse(sakId),
}))

const resultatEksisterendeSak: JournalføringResponse = {
  sakId: 'sak-1',
  oppgaver: [
    {
      oppgaveId: 'åpen-behandle-sak',
      oppgavetype: Oppgavetype.BEHANDLE_SAK,
      statuskategori: Statuskategori.ÅPEN,
      isÅpen: true,
      isAvsluttet: false,
    },
  ],
}

describe('JournalføringFerdigModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useJournalpostSakFerdigstiltHendelse.mockReturnValue({
      journalpostSakFerdigstilt: { oppgaveId: 'ny-oppgave-1' },
    })
  })

  it('viser «Gå til saken» og koblingsmelding for eksisterende Hotsak-sak', () => {
    render(
      <JournalføringFerdigModal
        open
        resultat={resultatEksisterendeSak}
        sakType="eksisterende"
        onJournalpostSakFerdigstilt={() => {}}
      />
    )

    expect(screen.getByRole('button', { name: 'Gå til saken' })).toBeInTheDocument()
  })

  it('skjuler «Til saken» og viser Gosys-tekst for ekstern fagsak', () => {
    render(
      <JournalføringFerdigModal
        open
        resultat={resultatEksisterendeSak}
        sakType="eksisterende"
        skjulTilSaken
        onJournalpostSakFerdigstilt={() => {}}
      />
    )

    expect(
      screen.getByText(
        'Dokumentene ble journalført og knyttet til en eksisterende fagsak. Saken kan behandles videre i Gosys.'
      )
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Gå til saken' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Behandle saken' })).not.toBeInTheDocument()
  })

  it('skjuler «Til saken» når journalposten kobles til Generell sak', () => {
    render(
      <JournalføringFerdigModal
        open
        resultat={resultatEksisterendeSak}
        sakType="eksisterende"
        skjulTilSaken
        onJournalpostSakFerdigstilt={() => {}}
      />
    )

    expect(
      screen.getByText(
        'Dokumentene ble journalført og knyttet til en eksisterende fagsak. Saken kan behandles videre i Gosys.'
      )
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Gå til saken' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Behandle saken' })).not.toBeInTheDocument()
  })

  it('viser «Behandle saken» og opprettelsesmelding for ny sak', () => {
    render(
      <JournalføringFerdigModal
        open
        resultat={resultatEksisterendeSak}
        sakType="ny"
        tilordnetEnhet="minOppgaveliste"
        onJournalpostSakFerdigstilt={() => {}}
      />
    )

    expect(
      screen.getByText('Du kan nå gå til til dine oppgaver, enhetens oppgaver eller fortsette behandling av saken.')
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Behandle saken' })).toBeInTheDocument()
  })

  it.each(['enhetensOppgaveliste', 'medarbeidersOppgaveliste'] as const)(
    'viser «Gå til saken» når en ny sak tilordnes %s',
    (tilordnetEnhet) => {
      render(
        <JournalføringFerdigModal
          open
          resultat={resultatEksisterendeSak}
          sakType="ny"
          tilordnetEnhet={tilordnetEnhet}
          onJournalpostSakFerdigstilt={() => {}}
        />
      )

      expect(screen.getByRole('button', { name: 'Gå til saken' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Behandle saken' })).not.toBeInTheDocument()
    }
  )

  it('viser alltid oppgavelistehandlingene uavhengig av variant', () => {
    render(
      <JournalføringFerdigModal
        open
        resultat={resultatEksisterendeSak}
        sakType="eksisterende"
        skjulTilSaken
        onJournalpostSakFerdigstilt={() => {}}
      />
    )

    expect(screen.getByRole('button', { name: 'Til mine oppgaver' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Til enhetens oppgaver' })).toBeInTheDocument()
  })

  it('varsler én gang når journalposten er ferdigstilt', () => {
    const onJournalpostSakFerdigstilt = vi.fn()
    const hendelse = { oppgaveId: 'ny-oppgave-1' }
    useJournalpostSakFerdigstiltHendelse.mockReturnValue({
      journalpostSakFerdigstilt: undefined,
    })

    const { rerender } = render(
      <JournalføringFerdigModal
        open
        resultat={resultatEksisterendeSak}
        sakType="ny"
        onJournalpostSakFerdigstilt={onJournalpostSakFerdigstilt}
      />
    )

    expect(onJournalpostSakFerdigstilt).not.toHaveBeenCalled()

    useJournalpostSakFerdigstiltHendelse.mockReturnValue({
      journalpostSakFerdigstilt: hendelse,
    })
    rerender(
      <JournalføringFerdigModal
        open
        resultat={resultatEksisterendeSak}
        sakType="ny"
        onJournalpostSakFerdigstilt={onJournalpostSakFerdigstilt}
      />
    )

    expect(onJournalpostSakFerdigstilt).toHaveBeenCalledTimes(1)

    rerender(
      <JournalføringFerdigModal
        open
        resultat={resultatEksisterendeSak}
        sakType="ny"
        onJournalpostSakFerdigstilt={onJournalpostSakFerdigstilt}
      />
    )

    expect(onJournalpostSakFerdigstilt).toHaveBeenCalledTimes(1)
  })
})
