import { expect, type Page, test } from '@playwright/test'

import { type FinnOppgaverResponse } from '../src/oppgave/oppgaveTypes'
import { type Sak, type SakResponse } from '../src/types/types.internal'
import {
  fyllPlaceholder,
  klikkFattVedtak,
  opprettVedtaksbrev,
  settBehandlingsresultat,
  ventPåSaksbilde,
  åpneSak,
} from './helpers'

async function åpneRedigerbartUtkast(page: Page) {
  await page.goto('/oppgaver/mine')
  await page.getByRole('table').waitFor({ state: 'visible' })
  const { oppgaver }: FinnOppgaverResponse = await page.evaluate(async () => {
    const response = await fetch('/api/oppgaver/sok', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statuskategori: 'ÅPEN', oppgavetype: ['BEHANDLE_SAK'], pageSize: 1000 }),
    })
    if (!response.ok) throw new Error('Kunne ikke hente testoppgaver')
    return response.json()
  })
  const søknadsoppgave = oppgaver.find((oppgave) => oppgave.sak?.sakstype === 'SØKNAD')
  expect(søknadsoppgave, 'Testen trenger en åpen søknadsoppgave').toBeDefined()
  await page.evaluate(async (oppgaveId) => {
    const response = await fetch(`/api/oppgaver/${oppgaveId}/tildeling`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    if (!response.ok) throw new Error('Kunne ikke tildele testoppgaven')
  }, søknadsoppgave!.oppgaveId)
  await page.goto(`/oppgave/${søknadsoppgave!.oppgaveId}`)
  await page.getByRole('combobox', { name: /resultat/i }).waitFor({ state: 'visible' })
  const vedtaksbrev = page.getByRole('tab', { name: 'Vedtaksbrev', exact: true })
  if (await vedtaksbrev.count()) {
    await vedtaksbrev.click()
  } else {
    await settBehandlingsresultat(page, 'Innvilget')
    await opprettVedtaksbrev(page)
  }
}

test.describe('Brevutkast', () => {
  test('kan scrolle til og redigere brevet med åpne innstillinger på liten skjerm', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 })
    await åpneSak(page)
    await settBehandlingsresultat(page, 'Innvilget')
    await opprettVedtaksbrev(page)
    const innhold = page.getByRole('region', { name: 'Brevinnhold' })
    const editor = page.getByRole('textbox', { name: 'Breveditor', exact: true })
    const innstillingerKnapp = page.getByRole('button', { name: 'Innstillinger', exact: true })
    await expect(editor).toBeVisible()

    await innstillingerKnapp.click()
    await expect(innstillingerKnapp).toHaveAttribute('aria-expanded', 'true')
    await innhold.focus()
    await innhold.press('End')
    await expect.poll(() => innhold.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
    await expect(page.getByRole('heading', { name: 'Innstillinger for brevet' })).not.toBeInViewport()
    await expect(innstillingerKnapp).toBeInViewport()
    await expect(page.getByRole('tab', { name: 'Vedtaksbrev', exact: true })).toBeInViewport()

    const editorHøyde = await editor.evaluate((element) => {
      let forelder = element.parentElement
      while (forelder && getComputedStyle(forelder).overflowY !== 'auto') {
        forelder = forelder.parentElement
      }
      if (!forelder) throw new Error('Breveditoren mangler et scrollområde')
      return forelder.getBoundingClientRect().height
    })
    expect(editorHøyde).toBeGreaterThan(200)
    await editor.click()
    await editor.press('ControlOrMeta+End')
    await editor.press('Enter')
    await page.keyboard.insertText('Brevet kan redigeres med åpne innstillinger.')
    await expect(editor).toContainText('Brevet kan redigeres med åpne innstillinger.')
    await expect(innstillingerKnapp).toHaveAttribute('aria-expanded', 'true')

    await innstillingerKnapp.click()
    await expect(innhold).not.toContainText('Innstillinger for brevet')
    await expect.poll(() => innhold.evaluate((element) => element.scrollTop)).toBe(0)
    await expect(editor).toBeInViewport()

    await page.setViewportSize({ width: 1600, height: 1000 })
    await innstillingerKnapp.click()
    await innhold.focus()
    await innhold.press('End')
    await expect(editor).toBeInViewport()
    await expect(innstillingerKnapp).toBeInViewport()
  })

  test('lagrer siste endring før bytte til nytt utkast', async ({ page }) => {
    await åpneRedigerbartUtkast(page)
    const editor = page.getByRole('textbox', { name: 'Breveditor', exact: true })
    await expect(editor).toBeVisible()
    await page.clock.install()
    await page.clock.pauseAt(new Date(Date.now() + 1000))
    await editor.click()
    await editor.press('ControlOrMeta+End')
    await editor.press('Enter')
    await page.keyboard.insertText('Denne endringen skal bevares ved fanebytte.')
    const lagret = page.waitForResponse(
      (response) =>
        response.request().method() === 'PUT' &&
        response.url().includes('/brev/') &&
        (response.request().postData()?.includes('Denne endringen skal bevares ved fanebytte.') ?? false)
    )
    await page.getByRole('tab', { name: 'Nytt utkast' }).click()
    await page.clock.runFor(1000)
    expect((await lagret).ok()).toBe(true)
    await expect(page.getByRole('tab', { name: 'Nytt utkast' })).toHaveAttribute('aria-selected', 'true')
    await expect(editor).not.toBeVisible()
    await page.getByRole('tab', { name: 'Vedtaksbrev', exact: true }).click()
    await page.clock.runFor(1000)
    await expect(editor).toContainText('Denne endringen skal bevares ved fanebytte.')
  })

  test('beholder gjeldende fane og endringer når lagring feiler', async ({ page }) => {
    await åpneRedigerbartUtkast(page)
    const editor = page.getByRole('textbox', { name: 'Breveditor', exact: true })
    await expect(editor).toBeVisible()
    await page.clock.install()
    await page.clock.pauseAt(new Date(Date.now() + 1000))
    await page.evaluate(() => {
      const originalFetch = window.fetch.bind(window)
      window.fetch = async (input, options) => {
        if (options?.method === 'PUT' && String(input).includes('/brev/')) {
          window.fetch = originalFetch
          return new Response('Lagring feilet', { status: 503 })
        }
        return originalFetch(input, options)
      }
    })
    await editor.click()
    await editor.press('ControlOrMeta+End')
    await editor.press('Enter')
    await page.keyboard.insertText('Denne endringen må ikke gå tapt.')
    await page.getByRole('tab', { name: 'Nytt utkast' }).click()
    await expect(page.getByText('Kunne ikke lagre brevet. Prøv å bytte fane igjen.')).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Vedtaksbrev', exact: true })).toHaveAttribute('aria-selected', 'true')
    await expect(editor).toContainText('Denne endringen må ikke gå tapt.')
    await page.getByRole('tab', { name: 'Nytt utkast' }).click()
    await page.clock.runFor(1000)
    await expect(page.getByRole('tab', { name: 'Nytt utkast' })).toHaveAttribute('aria-selected', 'true')
  })

  test('kan opprette og ferdigstille et brevutkast', async ({ page }) => {
    test.slow()
    await åpneSak(page)

    await settBehandlingsresultat(page, 'Innvilget')

    await page.getByRole('button', { name: /Opprett vedtaksbrev/i }).click()
    await page.getByRole('button', { name: /Ferdigstill utkast/i }).waitFor({ state: 'visible', timeout: 10_000 })
    await page.getByRole('button', { name: /Ferdigstill utkast/i }).click()
    await fyllPlaceholder(
      page,
      /Forklar hvilke opplysninger du har lagt vekt på når du har vurdert om vilkårene er oppfylt/i,
      'Vilkårene er vurdert som oppfylt basert på innsendt dokumentasjon.'
    )

    await expect(page.getByRole('button', { name: /^Rediger$/i })).toBeVisible()
    await expect(page.getByText(/Du har markert brevet som ferdigstilt/i)).toBeVisible()
  })

  test('kan slette et brevutkast', async ({ page }) => {
    await åpneSak(page)

    await settBehandlingsresultat(page, 'Innvilget')
    await opprettVedtaksbrev(page)
    await page.getByRole('button', { name: /^Innstillinger$/i }).waitFor({ state: 'visible', timeout: 10_000 })
    await page.getByRole('button', { name: /^Innstillinger$/i }).click()

    await page.getByRole('button', { name: /Slett utkast/i }).click()
    const slettModal = page.getByRole('dialog', { name: /Vil du slette brevutkastet/i })
    await expect(slettModal).toBeVisible()
    await slettModal.getByRole('button', { name: /Slett utkast/i }).click()
    await expect(slettModal).not.toBeVisible({ timeout: 10_000 })

    await expect(page.getByRole('button', { name: /Opprett vedtaksbrev/i })).toBeVisible()
  })

  test('oppretter innhentingsbrev uten bruker som standard og lar bruker velges', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    const sakRespons = page.waitForResponse(
      (respons) => /^\/api\/sak\/[^/]+$/.test(new URL(respons.url()).pathname) && respons.request().method() === 'GET'
    )
    await åpneSak(page)
    const { data: sak }: SakResponse<Sak> = await (await sakRespons).json()
    await page.evaluate(
      async ({ fnr, modulePath }) => {
        const { PersonStore }: typeof import('../src/mocks/data/PersonStore') = await import(
          /* @vite-ignore */ modulePath
        )
        const personStore = new PersonStore()
        try {
          const person = await personStore.hent(fnr)
          if (!person) throw new Error('Fant ikke bruker i PersonStore')
          await personStore.lagreAlle([
            {
              ...person,
              vergemål: [
                { fnr: '02029012345', navn: { fornavn: 'Test', etternavn: 'Verge' } },
                { navn: { fornavn: 'Uten', etternavn: 'Fødselsnummer' } },
              ],
            },
          ])
        } finally {
          personStore.close()
        }
      },
      { fnr: sak.bruker.fnr, modulePath: '/src/mocks/data/PersonStore.ts' }
    )
    await page.reload()
    await ventPåSaksbilde(page)
    const brevKnapp = page.getByRole('button', { name: 'Brev', exact: true })
    if ((await brevKnapp.getAttribute('aria-pressed')) !== 'true') {
      await brevKnapp.click()
    }
    await page.getByRole('tab', { name: 'Nytt utkast' }).click()
    await page.getByRole('radio', { name: /Innhente opplysninger/i }).check()
    await page.getByRole('button', { name: 'Opprett utkast', exact: true }).click()

    const innstillingerKnapp = page.getByRole('button', { name: 'Innstillinger', exact: true })
    await expect(innstillingerKnapp).toBeVisible()
    await innstillingerKnapp.click()

    const innstillinger = page.getByRole('heading', { name: 'Innstillinger for brevet' }).locator('xpath=..')
    const mottakere = innstillinger.getByRole('heading', { name: 'Mottakere' }).locator('xpath=..')
    const sendTilBruker = innstillinger.getByRole('checkbox', { name: 'Send også til bruker' })
    await expect(sendTilBruker).not.toBeChecked()
    await expect(mottakere.getByText('Bruker', { exact: true })).toHaveCount(0)
    await expect(mottakere.getByText('Verge', { exact: true })).toHaveCount(0)
    await expect(innstillinger.getByText('Formidler er obligatorisk mottaker av brevet')).toBeVisible()

    const endreFormidler = innstillinger.getByRole('button', { name: 'Endre', exact: true })
    if (await endreFormidler.count()) {
      await endreFormidler.click()
    }

    const formidlerNavn = innstillinger.getByRole('textbox', { name: 'Formidlers navn' })
    if (await formidlerNavn.count()) {
      await formidlerNavn.fill('E2E Formidler')
    }
    await innstillinger.getByRole('textbox', { name: 'Adresselinje 1' }).fill('E2E gate 1')
    await innstillinger.getByRole('textbox', { name: 'Postnummer' }).fill('0123')
    await expect(innstillinger.getByRole('textbox', { name: 'Poststed' })).toHaveValue('OSLO')
    await innstillinger.getByRole('button', { name: 'Lagre mottaker', exact: true }).click()
    await expect(mottakere.getByText('Formidler', { exact: true })).toBeVisible()
    await expect(innstillinger.getByText(/E2E gate 1/i)).toBeVisible()

    await sendTilBruker.click()
    await expect(sendTilBruker).toBeChecked()
    await expect(mottakere.getByText('Bruker', { exact: true })).toBeVisible()
    await expect(mottakere.getByText('Verge', { exact: true })).toHaveCount(1)
    await expect(mottakere.getByText('Formidler', { exact: true })).toBeVisible()
    await expect(innstillinger.getByText(/E2E gate 1/i)).toBeVisible()

    await sendTilBruker.click()
    await expect(sendTilBruker).not.toBeChecked()
    await expect(mottakere.getByText('Bruker', { exact: true })).toHaveCount(0)
    await expect(mottakere.getByText('Verge', { exact: true })).toHaveCount(0)
    await expect(mottakere.getByText('Formidler', { exact: true })).toBeVisible()
    await expect(innstillinger.getByText(/E2E gate 1/i)).toBeVisible()
  })

  test('kan ikke fatte vedtak med et brevutkast som ikke er ferdigstilt', async ({ page }) => {
    await åpneSak(page)

    await settBehandlingsresultat(page, 'Innvilget')
    await opprettVedtaksbrev(page)
    await page.getByRole('button', { name: /Ferdigstill utkast/i }).waitFor({ state: 'visible', timeout: 10_000 })

    await klikkFattVedtak(page)

    const brevManglerModal = page.getByRole('dialog', { name: /Mangler brev/i })
    await expect(brevManglerModal).toBeVisible()

    await brevManglerModal.getByRole('button', { name: /lukk/i }).click()
    await expect(brevManglerModal).not.toBeVisible()
  })

  test('viser "Mangler resultat" hvis man forsøker å fatte vedtak uten å ha valgt resultat', async ({ page }) => {
    await åpneSak(page)

    await klikkFattVedtak(page)

    const modal = page.getByRole('dialog', { name: /Mangler resultat/i })
    await expect(modal).toBeVisible()
    await expect(page.getByText(/Du må velge et vedtaksresultat/i)).toBeVisible()

    await modal.getByRole('button', { name: /lukk/i }).click()
    await expect(modal).not.toBeVisible()
  })
})
