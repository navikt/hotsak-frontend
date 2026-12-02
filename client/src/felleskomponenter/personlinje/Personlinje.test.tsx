import '@testing-library/jest-dom'

import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'

import { lagPerson } from '../../mocks/data/PersonStore.ts'
import { usePersonContext } from '../../personoversikt/PersonContext.tsx'
import { PersonProvider } from '../../personoversikt/PersonProvider.tsx'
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

  it('beholder fødselsnummer som er byttet siden, f.eks. fra søk', () => {
    const { rerender } = render(<TestPersonlinje />)
    act(() => settRotFnr(søktFnr))
    rerender(<TestPersonlinje vis={false} />)
    expect(aktivt()).toHaveTextContent(søktFnr)
  })
})
