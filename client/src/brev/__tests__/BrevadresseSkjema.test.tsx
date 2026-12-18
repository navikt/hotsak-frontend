import '@testing-library/jest-dom/vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SWRConfig } from 'swr'
import { describe, expect, it, vi } from 'vitest'

import { type Veiadresse } from '../../types/hotlibs.ts'
import { type Poststed } from '../../types/types.internal.ts'
import { BrevadresseSkjema } from '../BrevadresseSkjema.tsx'

const adresse: Veiadresse = {
  adresselinje1: 'Testveien 1',
  postnummer: '0123',
  poststed: 'Oslo',
}

const poststeder: Record<string, Poststed> = {
  '/api/oppslag/poststeder/0123': {
    postnummer: '0123',
    poststed: 'Oslo',
    kommunenummer: '0301',
    kommunenavn: 'Oslo',
  },
  '/api/oppslag/poststeder/5003': {
    postnummer: '5003',
    poststed: 'BERGEN',
    kommunenummer: '4601',
    kommunenavn: 'Bergen',
  },
}

function renderSkjema(
  erEksisterendeMottaker: boolean,
  adresselinje2?: string,
  formidlerNavn = 'Ola Nordmann',
  initiellAdresse: Veiadresse | null = { ...adresse, adresselinje2 }
) {
  const onLagre = vi.fn()
  const fetcher = vi.fn(async (url: string) => {
    const treff = poststeder[url]
    if (!treff) {
      throw new Error('Not found')
    }
    return treff
  })
  render(
    <SWRConfig value={{ provider: () => new Map(), fetcher, dedupingInterval: 0, shouldRetryOnError: false }}>
      <BrevadresseSkjema
        initiellAdresse={initiellAdresse ?? undefined}
        formidlerNavn={formidlerNavn}
        erEksisterendeMottaker={erEksisterendeMottaker}
        isLoading={false}
        onLagre={onLagre}
        onAvbryt={vi.fn()}
        digitalBehovsmelding={false}
      />
    </SWRConfig>
  )
  return { onLagre, fetcher }
}

describe('BrevadresseSkjema', () => {
  it.each([true, false])(
    'updates an empty address line 2 as the name is typed for existing recipient %s',
    async (erEksisterendeMottaker) => {
      const user = userEvent.setup()
      renderSkjema(erEksisterendeMottaker, '', '')
      const navnefelt = screen.getByRole('textbox', { name: 'Formidlers navn' })
      const adresselinje2 = screen.getByRole('textbox', { name: 'Adresselinje 2 (valgfri)' })

      await user.type(navnefelt, 'Kari Nordmann')
      expect(adresselinje2).toHaveValue('v/ Kari Nordmann')

      await user.clear(navnefelt)
      expect(adresselinje2).toHaveValue('')
    }
  )

  it('preserves a manually edited address line 2 when the name changes', async () => {
    const user = userEvent.setup()
    renderSkjema(false)
    const adresselinje2 = screen.getByRole('textbox', { name: 'Adresselinje 2 (valgfri)' })
    await user.clear(adresselinje2)
    await user.type(adresselinje2, 'Avdeling 2')

    const navnefelt = screen.getByRole('textbox', { name: 'Formidlers navn' })
    await user.clear(navnefelt)
    await user.type(navnefelt, 'Kari Nordmann')

    expect(adresselinje2).toHaveValue('Avdeling 2')
  })

  it.each([undefined, ''])(
    'preserves an empty address line 2 (%s) when editing and saving unrelated changes',
    async (adresselinje2) => {
      const user = userEvent.setup()
      const { onLagre } = renderSkjema(true, adresselinje2)
      expect(screen.getByRole('textbox', { name: 'Adresselinje 2 (valgfri)' })).toHaveValue('')
      await user.clear(screen.getByRole('textbox', { name: 'Adresselinje 1' }))
      await user.type(screen.getByRole('textbox', { name: 'Adresselinje 1' }), 'Testveien 2')
      await user.click(screen.getByRole('button', { name: 'Lagre mottaker' }))
      expect(onLagre).toHaveBeenCalledWith(
        { ...adresse, adresselinje1: 'Testveien 2', adresselinje2: undefined, adresselinje3: undefined },
        'Ola Nordmann'
      )
    }
  )

  it.each([undefined, ''])('defaults address line 2 (%s) when creating with a prefilled address', (adresselinje2) => {
    renderSkjema(false, adresselinje2)
    expect(screen.getByRole('textbox', { name: 'Adresselinje 2 (valgfri)' })).toHaveValue('v/ Ola Nordmann')
  })

  it.each([true, false])(
    'preserves a supplied address line 2 when existing recipient is %s',
    (erEksisterendeMottaker) => {
      renderSkjema(erEksisterendeMottaker, 'Avdeling 2')
      expect(screen.getByRole('textbox', { name: 'Adresselinje 2 (valgfri)' })).toHaveValue('Avdeling 2')
    }
  )

  it('slår opp poststed automatisk først når fire siffer er fylt inn', async () => {
    const user = userEvent.setup()
    const { onLagre, fetcher } = renderSkjema(false, '', 'Ola Nordmann', null)

    await user.type(screen.getByRole('textbox', { name: 'Adresselinje 1' }), 'Strandgaten 1')
    await user.type(screen.getByRole('textbox', { name: 'Postnummer' }), '500')
    expect(fetcher).not.toHaveBeenCalled()
    expect(screen.getByRole('textbox', { name: 'Poststed' })).toHaveValue('')

    await user.type(screen.getByRole('textbox', { name: 'Postnummer' }), '3')
    expect(await screen.findByDisplayValue('BERGEN')).toBeInTheDocument()
    expect(fetcher).toHaveBeenCalledTimes(1)
    expect(fetcher).toHaveBeenCalledWith('/api/oppslag/poststeder/5003')

    await user.click(screen.getByRole('button', { name: 'Lagre mottaker' }))
    expect(onLagre).toHaveBeenCalledWith(
      {
        adresselinje1: 'Strandgaten 1',
        adresselinje2: 'v/ Ola Nordmann',
        adresselinje3: undefined,
        postnummer: '5003',
        poststed: 'BERGEN',
      },
      'Ola Nordmann'
    )
  })

  it('viser feilmelding på postnummer når poststed ikke finnes', async () => {
    const user = userEvent.setup()
    const { onLagre } = renderSkjema(false, '', 'Ola Nordmann', null)

    await user.type(screen.getByRole('textbox', { name: 'Adresselinje 1' }), 'Ukjent vei 1')
    await user.type(screen.getByRole('textbox', { name: 'Postnummer' }), '9999')

    expect(await screen.findByText('Fant ikke poststed for dette postnummeret')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Lagre mottaker' }))
    expect(onLagre).not.toHaveBeenCalled()
  })
})
