import { expect, type Page, test } from '@playwright/test'

import { fyllPlaceholder, opprettVedtaksbrev, settBehandlingsresultat, åpneSakSomMatcher } from './helpers'

const SAK_UTEN_UTBETALINGER = 'Tilskudd uten tidligere utbetalinger'

async function ferdigstillVedtaksbrev(page: Page) {
  await opprettVedtaksbrev(page)
  await page.getByRole('button', { name: /Ferdigstill utkast/i }).waitFor({ state: 'visible', timeout: 10_000 })
  await page.getByRole('button', { name: /Ferdigstill utkast/i }).click()
  await fyllPlaceholder(
    page,
    /Forklar hvilke opplysninger du har lagt vekt på når du har vurdert om vilkårene er oppfylt/i,
    'Vilkårene er oppfylt.'
  )
  await page.getByRole('button', { name: /^Rediger$/i }).waitFor({ state: 'visible', timeout: 10_000 })
}

async function sendTilGodkjenning(page: Page) {
  await åpneSakSomMatcher(page, SAK_UTEN_UTBETALINGER)
  await settBehandlingsresultat(page, 'Innvilget')
  await ferdigstillVedtaksbrev(page)

  await page.getByRole('button', { name: 'Send til godkjenning' }).click()
  const modal = page.getByRole('dialog', { name: 'Vil du innvilge og sende til godkjenning?' })
  await modal.getByRole('button', { name: 'Send til godkjenning' }).click()

  const kvittering = page.getByRole('dialog', { name: 'Saken er sendt til godkjenning' })
  await expect(kvittering).toBeVisible()
  await kvittering.getByRole('button', { name: 'Til enhetens oppgaver' }).click()
}

async function åpneGodkjenningSomAnnenSaksbehandler(page: Page) {
  await page.getByLabel('Innlogget saksbehandler').selectOption({ label: 'Vurderer Vilkårsen' })
  await page.getByRole('link', { name: /Enhetens oppgaver/i }).click()
  const rad = page.getByRole('row').filter({ hasText: 'Godkjenne vedtak' }).filter({ hasText: SAK_UTEN_UTBETALINGER })
  await rad.getByRole('button', { name: /Ta oppgaven/i }).click()
  await rad.getByRole('button', { name: /Åpne/i }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Totrinnskontroll' })).toBeVisible()
  await expect(page.getByRole('combobox', { name: /resultat/i })).not.toBeVisible()
}

test.describe('Tilskudd', () => {
  test.use({ viewport: { width: 1920, height: 1080 } })

  test('viser pengestøtte med kontonummer', async ({ page }) => {
    await åpneSakSomMatcher(page, 'Tilskudd uten tidligere utbetalinger')

    const pengestøtte = page.getByRole('region', { name: 'Pengestøtte' })
    await expect(pengestøtte.getByText(/Vi har kontonummeret til Berømt Aktivitet/)).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Pengestøtte' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Send til godkjenning' })).toBeVisible()
  })

  test('stopper sending til godkjenning når kontonummer mangler', async ({ page }) => {
    await åpneSakSomMatcher(page, 'Tilskudd uten kontonummer')

    await expect(page.getByText(/Vi fant ikke kontonummer til Vilde Verge/)).toBeVisible()

    await settBehandlingsresultat(page, 'Innvilget')
    await ferdigstillVedtaksbrev(page)
    await page.getByRole('button', { name: 'Send til godkjenning' }).click()

    await expect(page.getByRole('dialog', { name: 'Mangler kontonummer' })).toBeVisible()
  })

  test('kan ikke delvis innvilge tilskudd', async ({ page }) => {
    await åpneSakSomMatcher(page, 'Tilskudd uten tidligere utbetalinger')

    const resultat = page.getByRole('combobox', { name: /resultat/i })
    await expect(resultat.getByRole('option', { name: 'Innvilget', exact: true })).toBeAttached()
    await expect(resultat.getByRole('option', { name: 'Delvis innvilget' })).not.toBeAttached()
  })

  test('krever vedtaksbrev ved innvilgelse', async ({ page }) => {
    await åpneSakSomMatcher(page, 'Tilskudd uten tidligere utbetalinger')

    await settBehandlingsresultat(page, 'Innvilget')
    await expect(page.getByText('Du må sende vedtaksbrev ved innvilgelse av tilskudd.')).toBeVisible()

    await page.getByRole('button', { name: 'Send til godkjenning' }).click()
    await expect(page.getByRole('dialog', { name: /Mangler brev/i })).toBeVisible()
  })

  test('bruker egen brevmal for innvilgelse av tilskudd', async ({ page }) => {
    await åpneSakSomMatcher(page, 'Tilskudd uten tidligere utbetalinger')

    await settBehandlingsresultat(page, 'Innvilget')
    await page.getByRole('button', { name: /Opprett vedtaksbrev/i }).click()

    await expect(page.getByText(/innvilget søknaden din om tilskudd til rimelige hjelpemidler/i)).toBeVisible({
      timeout: 10_000,
    })
  })

  test('bruker egen brevmal for avslag av tilskudd', async ({ page }) => {
    await åpneSakSomMatcher(page, 'Tilskudd uten tidligere utbetalinger')

    await settBehandlingsresultat(page, 'Avslått')
    await page.getByRole('button', { name: /Opprett vedtaksbrev/i }).click()

    await expect(page.getByText(/avslått søknaden din om tilskudd til rimelige hjelpemidler/i)).toBeVisible({
      timeout: 10_000,
    })
  })

  test('viser feilmelding i kortet når kontonummer ikke kan hentes', async ({ page }) => {
    await åpneSakSomMatcher(page, 'Tilskudd med feil ved henting av kontonummer')

    await expect(page.getByText('Kunne ikke hente kontonummer')).toBeVisible()
    await expect(
      page.getByRole('region', { name: 'Pengestøtte' }).getByText('Viktor Verge', { exact: true })
    ).toBeVisible()
    await expect(page.getByRole('combobox', { name: /resultat/i })).toBeEnabled()

    await settBehandlingsresultat(page, 'Innvilget')
    await ferdigstillVedtaksbrev(page)
    await page.getByRole('button', { name: 'Send til godkjenning' }).click()

    await expect(page.getByRole('dialog', { name: 'Kunne ikke hente kontonummer' })).toBeVisible()
    await expect(page.getByRole('dialog', { name: 'Mangler kontonummer' })).not.toBeVisible()
  })

  test('viser utbetalinger og varsel når det ikke har gått fire år siden forrige tilskudd', async ({ page }) => {
    await åpneSakSomMatcher(page, 'Tilskudd søkt for tidlig')

    await expect(page.getByRole('heading', { name: /Søkt for tidlig$/ })).toBeVisible()
    await expect(page.getByText(/^Har ikke gått 4 år siden/)).toBeVisible()
    await expect(page.getByText('Viser kun utbetalinger fra de siste 5 årene')).toBeVisible()
  })

  test('viser ikke varsel når det har gått mer enn fire år siden forrige tilskudd', async ({ page }) => {
    await åpneSakSomMatcher(page, 'Tilskudd utbetalt for over 4 år siden')

    await expect(page.getByRole('list', { name: 'Utbetalinger' }).getByRole('listitem').first()).toBeVisible()
    await expect(page.getByRole('heading', { name: /Søkt for tidlig$/ })).not.toBeVisible()
  })

  test('viser tom liste når bruker ikke har utbetalinger', async ({ page }) => {
    await åpneSakSomMatcher(page, SAK_UTEN_UTBETALINGER)

    await expect(page.getByText('Bruker har ingen utbetalinger fra de siste 5 årene')).toBeVisible()
  })

  test('annen saksbehandler kan godkjenne vedtaket', async ({ page }) => {
    test.slow()
    await sendTilGodkjenning(page)
    await åpneGodkjenningSomAnnenSaksbehandler(page)

    await page.getByRole('button', { name: /notater/i }).click()
    await expect(page.getByText('Saken er i lesevisning. Du må ta saken for å kunne opprette notater.')).toBeVisible()
    await expect(page.getByRole('radio', { name: /Forvaltningsnotat/i })).not.toBeVisible()

    await page.getByRole('button', { name: 'Totrinnskontroll' }).click()
    await page.getByRole('radio', { name: 'Godkjenn' }).check()
    await page.getByRole('button', { name: 'Godkjenn vedtaket' }).click()
    await page
      .getByRole('dialog', { name: 'Vil du godkjenne vedtaket?' })
      .getByRole('button', { name: 'Godkjenn vedtak' })
      .click()

    await expect(page.getByText(/^Vedtaket er fattet/)).toBeVisible()
    await expect(page.getByText('Brevet sendes til bruker når vedtaket er godkjent')).not.toBeVisible()
  })

  test('annen saksbehandler kan returnere vedtaket', async ({ page }) => {
    test.slow()
    await sendTilGodkjenning(page)
    await åpneGodkjenningSomAnnenSaksbehandler(page)

    await page.getByRole('radio', { name: 'Returner til saksbehandler' }).check()
    await page.getByRole('textbox', { name: 'Begrunn vurderingen din' }).fill('Mangler opplysninger.')
    await page.getByRole('button', { name: 'Returner saken' }).click()

    await expect(page.getByText(/^Sendt i retur til saksbehandler/)).toBeVisible()
  })
})
