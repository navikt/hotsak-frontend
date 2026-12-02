import '@testing-library/jest-dom'

import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter, Route, Routes, useNavigate } from 'react-router'
import { describe, expect, it } from 'vitest'

import { lagPerson } from '../../mocks/data/PersonStore.ts'
import { usePersonContext } from '../../personoversikt/PersonContext.tsx'
import { usePersonoversiktFnr } from '../../personoversikt/personoversiktNavigering.ts'
import { PersonProvider } from '../../personoversikt/PersonProvider.tsx'
import { formaterNavn } from '../../utils/formater.ts'
import { Personlinje } from './Personlinje.tsx'

const person = { ...lagPerson(), fnr: '01010199999' }
const søktFnr = '02020299999'

let settRotFnr: (fnr: string) => void

function RotFnr() {
  const { fodselsnummer, setFodselsnummer } = usePersonContext()
  settRotFnr = setFodselsnummer
  return <output aria-label="Aktivt fødselsnummer">{fodselsnummer}</output>
}

function TestPersonlinje({ vis = true }: { vis?: boolean }) {
  return (
    <MemoryRouter>
      <PersonProvider initialFnr="">
        <RotFnr />
        {vis && (
          <PersonProvider initialFnr={person.fnr}>
            <Personlinje person={person} loading={false} />
          </PersonProvider>
        )}
      </PersonProvider>
    </MemoryRouter>
  )
}

const aktivt = () => screen.getByRole('status', { name: 'Aktivt fødselsnummer' })

describe('Personlinje', () => {
  it('setter personen som vises som aktiv person, også fra en nøstet PersonProvider', () => {
    render(<TestPersonlinje />)
    expect(aktivt()).toHaveTextContent(person.fnr)
  })

  it('tømmer aktiv person når personlinjen fjernes', () => {
    const { rerender } = render(<TestPersonlinje />)
    rerender(<TestPersonlinje vis={false} />)
    expect(aktivt()).toBeEmptyDOMElement()
  })

  it('beholder fødselsnummer som er byttet siden, f.eks. av en annen personlinje', () => {
    const { rerender } = render(<TestPersonlinje />)
    act(() => settRotFnr(søktFnr))
    rerender(<TestPersonlinje vis={false} />)
    expect(aktivt()).toHaveTextContent(søktFnr)
  })

  it('personoversikten viser samme person etter tilbake fra oppgavelisten, selv om aktiv person er tømt', async () => {
    const user = userEvent.setup()
    render(<TestNavigering />)

    await user.click(screen.getByRole('link', { name: new RegExp(formaterNavn(person)) }))
    expect(personoversiktFnr()).toHaveTextContent(person.fnr)

    await user.click(screen.getByRole('link', { name: 'Oppgaveliste' }))
    expect(screen.getByRole('heading', { name: 'Oppgaveliste' })).toBeInTheDocument()
    expect(aktivt()).toBeEmptyDOMElement()

    await user.click(screen.getByRole('button', { name: 'Tilbake' }))
    expect(personoversiktFnr()).toHaveTextContent(person.fnr)
  })
})

function Personoversiktside() {
  return <output aria-label="Personoversikt for">{usePersonoversiktFnr()}</output>
}

function Tilbake() {
  const navigate = useNavigate()
  return <button onClick={() => navigate(-1)}>Tilbake</button>
}

function TestNavigering() {
  return (
    <MemoryRouter initialEntries={['/sak']}>
      <PersonProvider initialFnr="">
        <RotFnr />
        <Tilbake />
        <Link to="/">Oppgaveliste</Link>
        <Routes>
          <Route path="/" element={<h1>Oppgaveliste</h1>} />
          <Route path="/sak" element={<Personlinje person={person} loading={false} />} />
          <Route path="/personoversikt/*" element={<Personoversiktside />} />
        </Routes>
      </PersonProvider>
    </MemoryRouter>
  )
}

const personoversiktFnr = () => screen.getByRole('status', { name: 'Personoversikt for' })
