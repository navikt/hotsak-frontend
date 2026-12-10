/**
 * Typer fra `hotlibs/core`.
 */

/**
 * Format: /^[0-9]{4}$/
 */
export type Enhetsnummer = `${number}`

/**
 * Format: /^[0-9]{11}$/
 */
export type Fødselsnummer = string

export interface Enhet {
  nummer: Enhetsnummer
  navn: string
}

/**
 * Format: /^[0-9]{4}$/
 */
export type Kommunenummer = `${number}`

export interface Kommune {
  nummer: Kommunenummer
  navn: string
}

/**
 * Format: /^[0-9]{6}$/
 */
export type Bydelsnummer = `${number}`

export interface Bydel {
  nummer: Bydelsnummer
  navn: string
}

export interface Personnavn {
  fornavn: string
  mellomnavn?: string
  etternavn: string
}

export interface HarPersonnavn {
  navn: Personnavn
}

export interface Veiadresse {
  adresselinje1: string
  adresselinje2?: string
  adresselinje3?: string
  postnummer: string
  poststed: string
}

export const Kilde = {
  DIGITAL_BEHOVSMELDING: 'DIGITAL_BEHOVSMELDING',
  JOURNALPOST: 'JOURNALPOST',
} as const
export type Kilde = Enum<typeof Kilde>

/**
 * Format: /^[A-Z][0-9]{6}$/
 */
export type NavIdent = string
