import { type EndretArtikkel, type EndretArtikkelBegrunnelse } from '../../../sak/sakTypes.ts'

export interface EndreArtikkelData {
  endretProdukt: string
  endreBegrunnelse: EndretArtikkelBegrunnelse | ''
  endreBegrunnelseFritekst: string | ''
}

export const EndreHjelpemiddelType = {
  ENDRE_HMS_NUMMER: 'ENDRE_HMS_NUMMER',
  ALTERNATIVT_PRODUKT: 'ALTERNATIVT_PRODUKT',
} as const
export type EndreHjelpemiddelType = Enum<typeof EndreHjelpemiddelType>

export interface EndreHjelpemiddelRequest extends EndretArtikkel {
  hmsArtNr: string
  artikkelnavn?: string
}

export interface EndretProdukt {
  id: string
  hmsArtNr: string
  navn: string
}
