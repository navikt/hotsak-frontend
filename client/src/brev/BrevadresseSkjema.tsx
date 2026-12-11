import { Button, ErrorMessage, HStack, TextField, VStack } from '@navikt/ds-react'
import { type FormEvent, useState } from 'react'

import { type Veiadresse } from '../types/hotlibs.ts'
import { usePoststed } from './usePoststeder.ts'

interface BrevadresseSkjemaProps {
  initiellAdresse?: Veiadresse
  formidlerNavn?: string
  erEksisterendeMottaker: boolean
  isLoading: boolean
  feilmelding?: string
  onLagre(adresse: Veiadresse, formidlerNavn: string): void
  onAvbryt?(): void
  digitalBehovsmelding: boolean
}

type Feil = Partial<Record<'formidlerNavn' | 'adresselinje1' | 'postnummer', string>>

export function BrevadresseSkjema({
  initiellAdresse,
  formidlerNavn: initialFormidlerNavn,
  erEksisterendeMottaker,
  isLoading,
  feilmelding,
  onLagre,
  onAvbryt,
  digitalBehovsmelding,
}: BrevadresseSkjemaProps) {
  const [formidlerNavn, setFormidlerNavn] = useState(initialFormidlerNavn ?? '')
  const [adresselinje1, setAdresselinje1] = useState(initiellAdresse?.adresselinje1 ?? '')
  const [adresselinje2, setAdresselinje2] = useState(
    initiellAdresse?.adresselinje2 || (!erEksisterendeMottaker && formidlerNavn ? `v/ ${formidlerNavn}` : '')
  )
  const [adresselinje3, setAdresselinje3] = useState(initiellAdresse?.adresselinje3 ?? '')
  const [postnummer, setPostnummer] = useState(initiellAdresse?.postnummer ?? '')
  const [feil, setFeil] = useState<Feil>({})

  const { data: poststedData, isLoading: henterPoststed, error: poststedFeil } = usePoststed(postnummer)
  const trimmedPostnummer = postnummer.trim()
  const poststed =
    poststedData?.poststed ?? (trimmedPostnummer === initiellAdresse?.postnummer ? initiellAdresse.poststed : '')

  function handleFormidlerNavnChange(navn: string) {
    if (!adresselinje2.trim() || adresselinje2 === `v/ ${formidlerNavn}`) {
      setAdresselinje2(navn.trim() ? `v/ ${navn}` : '')
    }
    setFormidlerNavn(navn)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nyeFeil: Feil = {}
    if (!formidlerNavn.trim()) nyeFeil.formidlerNavn = 'Du må fylle ut formidlers navn'
    if (!adresselinje1.trim()) nyeFeil.adresselinje1 = 'Du må fylle ut adresselinje 1'
    if (!trimmedPostnummer) nyeFeil.postnummer = 'Du må fylle ut postnummer'
    else if (!/^\d{4}$/.test(trimmedPostnummer)) nyeFeil.postnummer = 'Postnummer må være fire siffer'
    else if (poststedFeil) nyeFeil.postnummer = 'Fant ikke poststed for dette postnummeret'
    else if (!poststed.trim()) {
      nyeFeil.postnummer = henterPoststed ? 'Henter poststed, prøv igjen' : 'Fant ikke poststed for dette postnummeret'
    }
    setFeil(nyeFeil)
    if (Object.keys(nyeFeil).length > 0) return

    onLagre(
      {
        adresselinje1: adresselinje1.trim(),
        adresselinje2: adresselinje2.trim() || undefined,
        adresselinje3: adresselinje3.trim() || undefined,
        postnummer: trimmedPostnummer,
        poststed: poststed.trim(),
      },
      formidlerNavn.trim()
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <VStack gap="space-6">
        {!digitalBehovsmelding && (
          <TextField
            size="small"
            label="Formidlers navn"
            value={formidlerNavn}
            onChange={(e) => handleFormidlerNavnChange(e.target.value)}
            error={feil.formidlerNavn}
          />
        )}
        <TextField
          size="small"
          label="Adresselinje 1"
          value={adresselinje1}
          onChange={(e) => setAdresselinje1(e.target.value)}
          error={feil.adresselinje1}
        />
        <TextField
          size="small"
          label="Adresselinje 2 (valgfri)"
          value={adresselinje2}
          onChange={(e) => setAdresselinje2(e.target.value)}
        />
        <TextField
          size="small"
          label="Adresselinje 3 (valgfri)"
          value={adresselinje3}
          onChange={(e) => setAdresselinje3(e.target.value)}
        />
        <HStack gap="space-4" align="start">
          <TextField
            size="small"
            label="Postnummer"
            inputMode="numeric"
            htmlSize={6}
            value={postnummer}
            onChange={(e) => {
              setPostnummer(e.target.value)
              if (feil.postnummer) setFeil((prev) => ({ ...prev, postnummer: undefined }))
            }}
            error={feil.postnummer ?? (poststedFeil ? 'Fant ikke poststed for dette postnummeret' : undefined)}
          />
          <TextField size="small" label="Poststed" value={poststed} readOnly />
        </HStack>
        {feilmelding && (
          <ErrorMessage showIcon size="small">
            {feilmelding}
          </ErrorMessage>
        )}
        <HStack gap="space-4">
          <Button type="submit" size="small" loading={isLoading}>
            Lagre mottaker
          </Button>
          {onAvbryt && (
            <Button type="button" size="small" variant="tertiary" onClick={onAvbryt} disabled={isLoading}>
              Avbryt
            </Button>
          )}
        </HStack>
      </VStack>
    </form>
  )
}
