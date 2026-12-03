import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { type Brevmottaker, Mottakertype } from '../brevTyper.ts'
import { DelKopiMedFormidler } from '../DelKopiMedFormidler.tsx'

vi.mock('../../saksbilde/useSak', () => ({ useSak: () => ({}) }))
const mockBehovsmelding = vi.hoisted(() => ({ isDigitalBehovsmelding: false }))
vi.mock('../../saksbilde/useBehovsmelding', () => ({
  useBehovsmelding: () => ({ behovsmelding: mockBehovsmelding }),
}))
vi.mock('../useBrev', () => ({
  useBrevmottakerActions: () => ({
    leggTilBrevmottaker: { isMutating: false, reset: vi.fn(), trigger: vi.fn() },
    endreBrevmottaker: { isMutating: false, reset: vi.fn(), trigger: vi.fn() },
    slettBrevmottaker: { isMutating: false, trigger: vi.fn() },
  }),
}))

afterEach(() => {
  cleanup()
  mockBehovsmelding.isDigitalBehovsmelding = false
})

describe('DelKopiMedFormidler', () => {
  it.each([
    { digitalBehovsmelding: true, vedtaksbrev: true, digitalKopi: true },
    { digitalBehovsmelding: true, vedtaksbrev: false, digitalKopi: false },
    { digitalBehovsmelding: false, vedtaksbrev: true, digitalKopi: false },
    { digitalBehovsmelding: false, vedtaksbrev: false, digitalKopi: false },
  ])(
    'viser riktig kopiinformasjon med digitalBehovsmelding=$digitalBehovsmelding og vedtaksbrev=$vedtaksbrev',
    async ({ digitalBehovsmelding, vedtaksbrev, digitalKopi }) => {
      mockBehovsmelding.isDigitalBehovsmelding = digitalBehovsmelding
      const user = userEvent.setup()
      render(
        <DelKopiMedFormidler brevId="brev-1" mottakere={{ brevmottakere: [] }} kanRedigere vedtaksbrev={vedtaksbrev} />
      )

      expect(screen.getByRole('checkbox', { name: /Del kopi med formidler/ })).toHaveAccessibleDescription(
        `Formidleren får kopien ${digitalKopi ? 'digitalt og som brev' : 'som brev'}.`
      )

      await user.click(screen.getByRole('button', { name: 'Vurder å dele kopi med formidler' }))

      if (digitalKopi) {
        expect(screen.getByText(/innloggede sider i 4 uker fra vedtaksdatoen/)).toBeVisible()
      } else {
        expect(screen.getByText(/vil en kopi av brevet distribueres fysisk til formidleren/)).toBeVisible()
        expect(screen.queryByText(/innloggede sider/)).not.toBeInTheDocument()
      }
    }
  )

  it('viser påkrevde adressefelt uten avhuking eller avbryt når obligatorisk formidler mangler', () => {
    render(
      <DelKopiMedFormidler
        brevId="brev-1"
        mottakere={{ brevmottakere: [] }}
        kanRedigere
        vedtaksbrev={false}
        formidlerErObligatorisk
      />
    )

    expect(screen.getByText('Formidler er obligatorisk mottaker av brevet')).toBeVisible()
    expect(screen.getByRole('textbox', { name: 'Formidlers navn' })).toBeVisible()
    expect(screen.getByRole('textbox', { name: 'Adresselinje 1' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Lagre mottaker' })).toBeVisible()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Avbryt' })).not.toBeInTheDocument()
  })

  it('beholder frivillig kopi til formidler for andre brevmaler', async () => {
    const user = userEvent.setup()
    render(<DelKopiMedFormidler brevId="brev-1" mottakere={{ brevmottakere: [] }} kanRedigere vedtaksbrev={false} />)
    expect(screen.queryByRole('textbox', { name: 'Adresselinje 1' })).not.toBeInTheDocument()

    const checkbox = screen.getByRole('checkbox', { name: /Del kopi med formidler/ })
    await user.click(checkbox)

    expect(checkbox).toBeChecked()
    expect(screen.getByRole('textbox', { name: 'Adresselinje 1' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Avbryt' })).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Avbryt' }))

    expect(checkbox).not.toBeChecked()
    expect(screen.queryByRole('textbox', { name: 'Adresselinje 1' })).not.toBeInTheDocument()
  })

  it('lar ikke en eksisterende obligatorisk formidler velges bort', () => {
    const formidler: Brevmottaker = {
      id: 'formidler-1',
      mottakertype: Mottakertype.FORMIDLER,
      navn: 'Formidler',
      brevId: 'brev-1',
      opprettet: '2026-11-25T12:00:00Z',
      opprettetAv: 'Z123456',
      kanSlettes: false,
    }
    render(
      <DelKopiMedFormidler brevId="brev-1" mottakere={{ brevmottakere: [formidler] }} kanRedigere vedtaksbrev={false} />
    )

    expect(screen.getByText('Formidler er obligatorisk mottaker av brevet')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Endre' })).toBeVisible()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('viser ikke redigerbare adressefelt når brevet ikke kan redigeres', () => {
    render(
      <DelKopiMedFormidler
        brevId="brev-1"
        mottakere={{ brevmottakere: [] }}
        kanRedigere={false}
        vedtaksbrev={false}
        formidlerErObligatorisk
      />
    )

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })
})
