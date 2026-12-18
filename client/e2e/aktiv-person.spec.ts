import { expect, type Page, type Request, test } from '@playwright/test'

import { åpneSak } from './helpers'

const fnr = '01010199999'
const modiaUrl = 'https://modiapersonoversikt.intern.dev.nav.no'

const personlinjeFnr = (page: Page) => page.getByText(/^Fnr: \d{6} \d{5}$/)

async function forventPersonlinje(page: Page, fnr: string) {
  await expect(page.getByText(`Fnr: ${fnr.slice(0, 6)} ${fnr.slice(6)}`, { exact: true })).toBeVisible()
}

async function forventIngenPersonlinje(page: Page) {
  await expect(page.getByRole('table')).toBeVisible()
  await expect(personlinjeFnr(page)).toHaveCount(0)
}

async function søkPåPerson(page: Page, fnr: string) {
  await page.getByRole('searchbox').fill(fnr)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/personoversikt\/oppgaver$/)
  await forventPersonlinje(page, fnr)
}

async function lesFnrFraPersonlinje(page: Page) {
  const tekst = await personlinjeFnr(page).textContent()
  return tekst!.replace('Fnr: ', '').replace(' ', '')
}

/**
 * Åpner Modia fra toppmenyen og returnerer fnr som ble sendt til modiacontextholder, eller undefined om ingen
 * person var aktiv.
 */
async function åpneModia(page: Page): Promise<string | undefined> {
  const kontekstkall: string[] = []
  const registrer = (request: Request) => {
    if (request.method() === 'POST' && request.url().includes('/modiacontextholder-api/api/context')) {
      kontekstkall.push(request.postDataJSON().verdi)
    }
  }
  page.on('request', registrer)

  await page.getByRole('button', { name: 'Systemer og oppslagsverk' }).click()
  const popupPromise = page.waitForEvent('popup')
  await page.getByRole('menuitem', { name: /Modia/ }).click()
  const popup = await popupPromise
  const url = popup.url()
  await popup.close()
  page.off('request', registrer)

  if (kontekstkall.length === 0) {
    expect(url).toBe(`${modiaUrl}/landingpage`)
    return undefined
  }
  expect(url).toBe(`${modiaUrl}/person/oversikt`)
  return kontekstkall.at(-1)
}

test.describe('Aktiv person ved navigering', () => {
  test.beforeEach(async ({ context }) => {
    await context.route(`${modiaUrl}/**`, (route) => route.fulfill({ body: 'Modia' }))
  })

  test('personoversikten husker personen ved tilbake og frem fra oppgavelisten', async ({ page }) => {
    await page.goto('/oppgaver/enhetens')
    await søkPåPerson(page, fnr)

    await page.getByRole('tab', { name: /Saker/ }).click()
    await expect(page).toHaveURL(/\/personoversikt\/saker$/)
    await forventPersonlinje(page, fnr)

    await page.getByRole('link', { name: 'Enhetens oppgaver' }).click()
    await forventIngenPersonlinje(page)

    await page.goBack()
    await expect(page).toHaveURL(/\/personoversikt\/saker$/)
    await forventPersonlinje(page, fnr)

    await page.goBack()
    await expect(page).toHaveURL(/\/personoversikt\/oppgaver$/)
    await forventPersonlinje(page, fnr)

    await page.goForward()
    await page.goForward()
    await forventIngenPersonlinje(page)
  })

  test('personoversikten beholder personen på fanen Dokumenter, som setter search params', async ({ page }) => {
    await page.goto('/oppgaver/enhetens')
    await søkPåPerson(page, fnr)

    await page.getByRole('tab', { name: 'Dokumenter' }).click()
    await expect(page).toHaveURL(/\/personoversikt\/dokumenter\?.*dpn=1/)
    await forventPersonlinje(page, fnr)

    await page.getByRole('tab', { name: 'Oppgaver' }).click()
    await forventPersonlinje(page, fnr)
  })

  test('saksbildet og personoversikten husker personen via oppgavelisten', async ({ page }) => {
    await åpneSak(page)
    const sakFnr = await lesFnrFraPersonlinje(page)

    await page.getByRole('link', { name: 'Mine oppgaver' }).click()
    await forventIngenPersonlinje(page)

    await page.goBack()
    await forventPersonlinje(page, sakFnr)

    await page.getByRole('link', { name: /\(\d+ år\)$/ }).click()
    await expect(page).toHaveURL(/\/personoversikt\/oppgaver$/)
    await forventPersonlinje(page, sakFnr)

    await page.getByRole('link', { name: 'Hotsak' }).click()
    await expect(page).toHaveURL(/\/$/)
    await forventIngenPersonlinje(page)

    await page.goBack()
    await forventPersonlinje(page, sakFnr)
  })

  test('Modia åpnes med personen som vises, og landingssiden fra oppgavelisten', async ({ page }) => {
    await page.goto('/oppgaver/enhetens')
    await page.getByRole('table').waitFor()
    expect(await åpneModia(page)).toBeUndefined()

    await søkPåPerson(page, fnr)
    expect(await åpneModia(page)).toBe(fnr)

    await page.getByRole('link', { name: 'Enhetens oppgaver' }).click()
    await forventIngenPersonlinje(page)
    expect(await åpneModia(page)).toBeUndefined()

    await page.goBack()
    await forventPersonlinje(page, fnr)
    expect(await åpneModia(page)).toBe(fnr)

    await åpneSak(page)
    const sakFnr = await lesFnrFraPersonlinje(page)
    expect(await åpneModia(page)).toBe(sakFnr)
  })

  test('søk på person som ikke kan vises gjør ikke personen aktiv', async ({ page }) => {
    await page.goto('/oppgaver/enhetens')
    await page.getByRole('searchbox').fill('12345678901')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/personoversikt\/oppgaver$/)
    await expect(personlinjeFnr(page)).toHaveCount(0)
    expect(await åpneModia(page)).toBeUndefined()

    await page.getByRole('link', { name: 'Enhetens oppgaver' }).click()
    await forventIngenPersonlinje(page)
    expect(await åpneModia(page)).toBeUndefined()
  })

  test('klikk på Hotsak-tittelen laster ikke siden på nytt', async ({ page }) => {
    await page.goto('/oppgaver/enhetens')
    await page.getByRole('table').waitFor()
    await page.evaluate(() => Object.assign(window, { ingenReload: true }))

    await page.getByRole('link', { name: 'Hotsak' }).click()
    await expect(page).toHaveURL(/\/$/)
    expect(await page.evaluate(() => 'ingenReload' in window)).toBe(true)
  })
})
