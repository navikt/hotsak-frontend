import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SWRConfig } from 'swr'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { type Journalføringsoppgave } from '../../oppgave/oppgaveTypes'
import { PersonContext } from '../../personoversikt/PersonContext'
import { JournalføringSvartidsbrev } from '../JournalføringSvartidsbrev'

vi.mock('../../brev/breveditor/versjonerte-brev-stilark/v1.less?raw', async () => {
  const { readFileSync } = await import('node:fs')
  return {
    default: readFileSync('src/brev/breveditor/versjonerte-brev-stilark/v1.less', 'utf8'),
  }
})

function renderSkjema() {
  render(
    <SWRConfig value={{ provider: () => new Map() }}>
      <PersonContext value={{ fodselsnummer: '', setFodselsnummer: vi.fn() }}>
        <JournalføringSvartidsbrev
          oppgave={{ oppgaveId: 'oppgave-1' } as Journalføringsoppgave}
          mottattDato="2026-09-18"
        />
      </PersonContext>
    </SWRConfig>
  )
}

describe('JournalføringSvartidsbrev', () => {
  afterEach(() => vi.restoreAllMocks())

  it('opens a local preview with the selected waiting time and can reopen after closing', async () => {
    const user = userEvent.setup()
    const fetch = vi.spyOn(globalThis, 'fetch')
    renderSkjema()

    await user.click(screen.getByRole('checkbox', { name: 'Ja, opprett brev' }))
    await user.selectOptions(screen.getByLabelText('Forventet behandlingstid'), '12')
    await user.type(
      screen.getByRole('textbox', { name: /Forklar til bruker hvorfor saken ikke kan behandles i løpet av 1 måned/ }),
      'Vi mangler opplysninger fra kommunen.'
    )
    await user.click(screen.getByRole('button', { name: 'Forhåndsvis brev' }))

    await screen.findByRole('dialog', { name: 'Forhåndsvisning av svartidsbrev' })
    const ramme = (await screen.findByTitle('Forhåndsvisning av svartidsbrev')) as HTMLIFrameElement
    const dokument = new DOMParser().parseFromString(ramme.srcdoc, 'text/html')
    const hovedinnhold = dokument.querySelector('main')?.textContent
    expect(hovedinnhold).toContain('innen 12 uker')
    expect(hovedinnhold).toContain('18. september 2026')
    expect(hovedinnhold).toContain('Vi mangler opplysninger fra kommunen.')
    expect(hovedinnhold).not.toContain('auto_')
    expect(dokument.querySelector('h1')?.textContent).toContain('Vi trenger mer tid')
    expect(dokument.querySelector('header svg')).not.toBeNull()
    expect(dokument.querySelector('footer')?.textContent).toContain('Med vennlig hilsen')
    expect(dokument.querySelector('style')?.textContent).toContain('@page')
    expect(dokument.head.textContent).toContain('.header-row')
    expect(ramme.getAttribute('sandbox')).toBe('')
    expect(fetch).not.toHaveBeenCalled()

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await user.click(screen.getByRole('button', { name: 'Forhåndsvis brev' }))
    expect(await screen.findByRole('dialog', { name: 'Forhåndsvisning av svartidsbrev' })).not.toBeNull()
  })

  it('uses the simple template without reason for 4 weeks', async () => {
    const user = userEvent.setup()
    renderSkjema()

    await user.click(screen.getByRole('checkbox', { name: 'Ja, opprett brev' }))
    expect(
      screen.queryByRole('textbox', { name: /Forklar til bruker hvorfor saken ikke kan behandles i løpet/ })
    ).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Forhåndsvis brev' }))

    const ramme = (await screen.findByTitle('Forhåndsvisning av svartidsbrev')) as HTMLIFrameElement
    const dokument = new DOMParser().parseFromString(ramme.srcdoc, 'text/html')
    const hovedinnhold = dokument.querySelector('main')?.textContent
    expect(dokument.querySelector('h1')?.textContent).toContain('Vi har mottatt søknaden din')
    expect(hovedinnhold).toContain('innen 4 uker')
    expect(hovedinnhold).toContain('18. september 2026')
    expect(hovedinnhold).not.toContain('auto_')
  })

  it('previews the simple Nynorsk template with veker', async () => {
    const user = userEvent.setup()
    renderSkjema()

    await user.click(screen.getByRole('checkbox', { name: 'Ja, opprett brev' }))
    await user.click(screen.getByRole('radio', { name: 'Nynorsk' }))
    await user.click(screen.getByRole('button', { name: 'Forhåndsvis brev' }))

    const ramme = (await screen.findByTitle('Forhåndsvisning av svartidsbrev')) as HTMLIFrameElement
    const dokument = new DOMParser().parseFromString(ramme.srcdoc, 'text/html')
    expect(dokument.querySelector('h1')?.textContent).toContain('Vi har fått søknaden din')
    expect(dokument.querySelector('main')?.textContent).toContain('innan 4 veker')
  })

  it('populates the textarea when selecting a suggested reason', async () => {
    const user = userEvent.setup()
    renderSkjema()

    await user.click(screen.getByRole('checkbox', { name: 'Ja, opprett brev' }))
    await user.selectOptions(screen.getByLabelText('Forventet behandlingstid'), '12')
    await user.selectOptions(screen.getByLabelText('Årsak til forlenget saksbehandlingstid'), 'Stor sakspågang')

    const tekstfelt = screen.getByRole('textbox', {
      name: /Forklar til bruker hvorfor saken ikke kan behandles i løpet/,
    }) as HTMLTextAreaElement
    expect(tekstfelt.value).toBe('Dette er på grunn av stor pågang av saker.')

    await user.type(tekstfelt, ' Vi behandler saken så snart vi kan.')
    await user.click(screen.getByRole('button', { name: 'Forhåndsvis brev' }))
    const ramme = (await screen.findByTitle('Forhåndsvisning av svartidsbrev')) as HTMLIFrameElement
    const dokument = new DOMParser().parseFromString(ramme.srcdoc, 'text/html')
    expect(dokument.querySelector('main')?.textContent).toContain(
      'Dette er på grunn av stor pågang av saker. Vi behandler saken så snart vi kan.'
    )
  })

  it('previews the Nynorsk template with reason for longer waiting time', async () => {
    const user = userEvent.setup()
    renderSkjema()

    await user.click(screen.getByRole('checkbox', { name: 'Ja, opprett brev' }))
    await user.click(screen.getByRole('radio', { name: 'Nynorsk' }))
    await user.selectOptions(screen.getByLabelText('Forventet behandlingstid'), '8')
    await user.type(
      screen.getByRole('textbox', { name: /Forklar til bruker hvorfor saken ikke kan behandles i løpet/ }),
      'Vi ventar på svar frå kommunen.'
    )
    await user.click(screen.getByRole('button', { name: 'Forhåndsvis brev' }))

    const ramme = (await screen.findByTitle('Forhåndsvisning av svartidsbrev')) as HTMLIFrameElement
    const dokument = new DOMParser().parseFromString(ramme.srcdoc, 'text/html')
    const hovedinnhold = dokument.querySelector('main')?.textContent
    expect(dokument.querySelector('h1')?.textContent).toContain('Vi treng meir tid')
    expect(hovedinnhold).toContain('innan 8 veker')
    expect(hovedinnhold).toContain('Vi ventar på svar frå kommunen.')
    expect(hovedinnhold).not.toContain('auto_')
  })
})
