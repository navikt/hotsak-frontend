import '@testing-library/jest-dom'

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormProvider, useForm } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'

import { lagJournalpost } from '../mocks/data/lagJournalpost.ts'
import { lagJournalføringsoppgave } from '../mocks/data/lagOppgave.ts'
import { type Journalføringsoppgave, Oppgaveprioritet, Oppgavetype } from '../oppgave/oppgaveTypes.ts'
import { type JournalføringSkjemaVerdier } from './journalføringTypes.ts'
import { NySakSkjema } from './NySakSkjema.tsx'

vi.mock('@unleash/toolbar/next', () => ({
  useFlag: () => false,
}))

vi.mock('../oppgave/useKodeverkOppgave.ts', () => ({
  useGjelderOptions: () => [
    { label: 'Bare behandlingstema', value: 'ab0550|', searchTerms: 'bare behandlingstema' },
    { label: 'Bare behandlingstype', value: '|ae0034', searchTerms: 'bare behandlingstype' },
    { label: 'Hjelpemidler | Aktivitetshjelpemidler/AKT26', value: 'ab0550|ae0287', searchTerms: '' },
    { label: 'Hjelpemidler | Arbeidsliv', value: 'ab0550|ae0276', searchTerms: '' },
    { label: 'Hjelpemidler | Utdanning', value: 'ab0550|ae0275', searchTerms: '' },
    { label: 'Bytte', value: '|ae0285', searchTerms: '' },
    { label: 'Hjelpemidler | Digitalt bytte', value: 'ab0550|ae0273', searchTerms: '' },
    { label: 'Hjelpemidler | Hastebytte', value: 'ab0550|ae0283', searchTerms: '' },
    { label: 'Tilskudd til rimelige hjelpemidler | Søknad', value: 'ab0999|ae0034', searchTerms: '' },
  ],
}))

vi.mock('./TilordneOppgave.tsx', () => ({
  TilordneOppgave: () => null,
}))

vi.mock('./JournalføringSvartidsbrev.tsx', () => ({
  JournalføringSvartidsbrev: () => null,
}))

const journalpost = lagJournalpost('9006', 'Søknad om hjelpemidler')
const testOppgave = lagJournalføringsoppgave(journalpost)
const oppgave: Journalføringsoppgave = {
  ...testOppgave,
  kategorisering: { ...testOppgave.kategorisering, oppgavetype: Oppgavetype.JOURNALFØRING },
  journalpostId: journalpost.journalpostId,
}

function TestSkjema({ onSubmit }: { onSubmit(): void }) {
  const form = useForm<JournalføringSkjemaVerdier>({
    mode: 'onChange',
    defaultValues: {
      tema: 'HJE',
      behandlingstype: '',
      behandlingstema: '',
      stønadsklassifisering: 'DA',
      stønadsUnderkategori: '',
      stønadType: 'S',
      prioritet: Oppgaveprioritet.NORMAL,
      kommentar: '',
      mottattDato: '2026-09-18',
      aktivFra: '2026-09-18',
      frist: '2026-10-16',
      tilordnetEnhet: 'enhetensOppgaveliste',
      medarbeider: '',
    },
  })

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <NySakSkjema
          kanRedigere
          tildeltEnhet="Testenhet"
          oppgave={oppgave}
          onSvartidsbrevChange={() => {}}
          erBarnebrilleSøknad={false}
        />
        <button type="submit">Journalfør</button>
      </form>
    </FormProvider>
  )
}

describe('NySakSkjema', () => {
  it('viser valideringsfeil og stopper innsending når gjelder ikke er valgt', async () => {
    const onSubmit = vi.fn()
    render(<TestSkjema onSubmit={onSubmit} />)

    await userEvent.click(screen.getByRole('button', { name: 'Journalfør' }))

    expect(await screen.findByText('Du må velge hva saken gjelder')).toBeVisible()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('godtar valgt gjelder med bare behandlingstema', async () => {
    const onSubmit = vi.fn()
    render(<TestSkjema onSubmit={onSubmit} />)

    await userEvent.click(screen.getByRole('combobox', { name: 'Gjelder' }))
    await userEvent.click(screen.getByRole('option', { name: 'Bare behandlingstema' }))
    await userEvent.click(screen.getByRole('button', { name: 'Journalfør' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce())
    expect(screen.queryByText('Du må velge hva saken gjelder')).not.toBeInTheDocument()
  })

  it('godtar valgt gjelder med bare behandlingstype', async () => {
    const onSubmit = vi.fn()
    render(<TestSkjema onSubmit={onSubmit} />)

    await userEvent.click(screen.getByRole('button', { name: 'Journalfør' }))
    expect(await screen.findByText('Du må velge hva saken gjelder')).toBeVisible()

    await userEvent.click(screen.getByRole('combobox', { name: 'Gjelder' }))
    await userEvent.click(screen.getByRole('option', { name: 'Bare behandlingstype' }))
    await waitFor(() => expect(screen.queryByText('Du må velge hva saken gjelder')).not.toBeInTheDocument())
    await userEvent.click(screen.getByRole('button', { name: 'Journalfør' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce())
  })

  it.each(['Bytte', 'Hjelpemidler | Digitalt bytte', 'Hjelpemidler | Hastebytte'])(
    'godtar innsending for %s',
    async (gjelder) => {
      const onSubmit = vi.fn()
      render(<TestSkjema onSubmit={onSubmit} />)

      await userEvent.click(screen.getByRole('combobox', { name: 'Gjelder' }))
      await userEvent.click(screen.getByRole('option', { name: gjelder }))
      await userEvent.click(screen.getByRole('button', { name: 'Journalfør' }))

      await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce())
      expect(
        screen.queryByText('Hotsak kan ikke behandle denne sakstypen. Du må overføre saken til Gosys')
      ).not.toBeInTheDocument()
    }
  )

  it.each([
    'Hjelpemidler | Aktivitetshjelpemidler/AKT26',
    'Hjelpemidler | Arbeidsliv',
    'Hjelpemidler | Utdanning',
    'Tilskudd til rimelige hjelpemidler | Søknad',
  ])('stopper innsending og ber om overføring til Gosys for %s', async (gjelder) => {
    const onSubmit = vi.fn()
    render(<TestSkjema onSubmit={onSubmit} />)

    await userEvent.click(screen.getByRole('combobox', { name: 'Gjelder' }))
    await userEvent.click(screen.getByRole('option', { name: gjelder }))
    await userEvent.click(screen.getByRole('button', { name: 'Journalfør' }))

    expect(
      await screen.findByText('Hotsak kan ikke behandle denne sakstypen. Du må overføre saken til Gosys')
    ).toBeVisible()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('fjerner Gosys-feilen og godtar innsending etter at gjelder er rettet', async () => {
    const onSubmit = vi.fn()
    render(<TestSkjema onSubmit={onSubmit} />)

    await userEvent.click(screen.getByRole('combobox', { name: 'Gjelder' }))
    await userEvent.click(screen.getByRole('option', { name: 'Hjelpemidler | Arbeidsliv' }))
    expect(
      await screen.findByText('Hotsak kan ikke behandle denne sakstypen. Du må overføre saken til Gosys')
    ).toBeVisible()

    await userEvent.click(screen.getByRole('combobox', { name: 'Gjelder' }))
    await userEvent.click(screen.getByRole('option', { name: 'Bare behandlingstype' }))
    await waitFor(() =>
      expect(
        screen.queryByText('Hotsak kan ikke behandle denne sakstypen. Du må overføre saken til Gosys')
      ).not.toBeInTheDocument()
    )
    await userEvent.click(screen.getByRole('button', { name: 'Journalfør' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce())
  })
})
