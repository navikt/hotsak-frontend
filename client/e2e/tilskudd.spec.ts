import { expect, test } from '@playwright/test'

import { settBehandlingsresultat, åpneSakSomMatcher } from './helpers'

test.describe('Tilskudd', () => {
  test('viser pengestøtte med kontonummer', async ({ page }) => {
    await åpneSakSomMatcher(page, /Tilskudd rimelige hjelpemidler/i)

    const pengestøtte = page.getByRole('region', { name: 'Pengestøtte' })
    await expect(pengestøtte.getByText(/Vi har kontonummeret til Berømt Aktivitet/)).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Pengestøtte' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Send til godkjenning' })).toBeVisible()
  })

  test('stopper sending til godkjenning når kontonummer mangler', async ({ page }) => {
    await åpneSakSomMatcher(page, 'Test: tilskudd uten kontonummer')

    await expect(page.getByText(/Vi fant ikke kontonummer til Vilde Verge/)).toBeVisible()

    await settBehandlingsresultat(page, 'Innvilget')
    await page.getByRole('button', { name: 'Send til godkjenning' }).click()

    await expect(page.getByRole('dialog', { name: 'Mangler kontonummer' })).toBeVisible()
  })

  test('kan ikke delvis innvilge tilskudd', async ({ page }) => {
    await åpneSakSomMatcher(page, /Tilskudd rimelige hjelpemidler/i)

    const resultat = page.getByRole('combobox', { name: /resultat/i })
    await expect(resultat.getByRole('option', { name: 'Innvilget', exact: true })).toBeAttached()
    await expect(resultat.getByRole('option', { name: 'Delvis innvilget' })).not.toBeAttached()
  })

  test('krever vedtaksbrev ved innvilgelse', async ({ page }) => {
    await åpneSakSomMatcher(page, /Tilskudd rimelige hjelpemidler/i)

    await settBehandlingsresultat(page, 'Innvilget')
    await expect(page.getByText('Du må sende vedtaksbrev ved innvilgelse av tilskudd.')).toBeVisible()

    await page.getByRole('button', { name: 'Send til godkjenning' }).click()
    await expect(page.getByRole('dialog', { name: /Mangler brev/i })).toBeVisible()
  })

  test('bruker egen brevmal for innvilgelse av tilskudd', async ({ page }) => {
    await åpneSakSomMatcher(page, /Tilskudd rimelige hjelpemidler/i)

    await settBehandlingsresultat(page, 'Innvilget')
    await page.getByRole('button', { name: /Opprett vedtaksbrev/i }).click()

    await expect(page.getByText(/innvilget søknaden din om tilskudd til rimelige hjelpemidler/i)).toBeVisible({
      timeout: 10_000,
    })
  })

  test('bruker egen brevmal for avslag av tilskudd', async ({ page }) => {
    await åpneSakSomMatcher(page, /Tilskudd rimelige hjelpemidler/i)

    await settBehandlingsresultat(page, 'Avslått')
    await page.getByRole('button', { name: /Opprett vedtaksbrev/i }).click()

    await expect(page.getByText(/avslått søknaden din om tilskudd til rimelige hjelpemidler/i)).toBeVisible({
      timeout: 10_000,
    })
  })

  test('viser feilmelding i kortet når kontonummer ikke kan hentes', async ({ page }) => {
    await åpneSakSomMatcher(page, 'Test: tilskudd med feil ved henting av kontonummer')

    await expect(page.getByText('Kunne ikke hente kontonummer')).toBeVisible()
    await expect(page.getByText('Viktor Verge', { exact: true })).toBeVisible()
    await expect(page.getByRole('combobox', { name: /resultat/i })).toBeEnabled()
  })
})
