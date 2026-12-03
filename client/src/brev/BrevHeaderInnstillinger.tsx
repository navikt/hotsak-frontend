import { TrashIcon } from '@navikt/aksel-icons'
import { Box, Button, Checkbox, CheckboxGroup, HStack, Heading, VStack } from '@navikt/ds-react'
import { Etikett, Tekst } from '../felleskomponenter/typografi'
import { UsePersonResponse } from '../personoversikt/usePerson'
import { formaterNavn, storForbokstavIOrd } from '../utils/formater'
import { BrevmottakerResponse } from './brevTyper'
import { DelKopiMedFormidler } from './DelKopiMedFormidler'
import { BrukerSomMottaker } from './useBrukerSomMottaker'

interface BrevHeaderInnstillingerProps {
  valgtBrevId?: string
  mottakere?: BrevmottakerResponse
  kanRedigere: boolean
  vedtaksbrev: boolean
  brukerPersonInfo?: UsePersonResponse
  onSlettUtkast?(): void
  brukerSomMottaker?: BrukerSomMottaker
  formidlerErObligatorisk?: boolean
}

export function BrevHeaderInnstillinger({
  valgtBrevId,
  mottakere,
  kanRedigere,
  vedtaksbrev,
  brukerPersonInfo,
  onSlettUtkast,
  brukerSomMottaker,
  formidlerErObligatorisk = false,
}: BrevHeaderInnstillingerProps) {
  const vergemål = brukerPersonInfo?.personInfo?.vergemål || []
  const vergeNavn = vergemål
    .map((it) => it.navn)
    .filter((navn): navn is NonNullable<typeof navn> => !!navn)
    .map((navn) => formaterNavn(navn))
    .join(', ')

  return (
    <Box padding="space-20">
      <VStack gap="space-8">
        <Heading level="2" size="xsmall">
          Innstillinger for brevet
        </Heading>
        {mottakere && (
          <DelKopiMedFormidler
            brevId={valgtBrevId}
            mottakere={mottakere}
            kanRedigere={kanRedigere}
            vedtaksbrev={vedtaksbrev}
            formidlerErObligatorisk={formidlerErObligatorisk}
          />
        )}
        {brukerSomMottaker && (
          <CheckboxGroup
            legend="Flere mottakere"
            hideLegend
            size="small"
            value={brukerSomMottaker.valgt ? ['bruker'] : []}
            onChange={(valgte: string[]) => brukerSomMottaker.velgBruker(valgte.includes('bruker'))}
          >
            <Checkbox
              value="bruker"
              disabled={!kanRedigere || !brukerSomMottaker.kanEndre}
              description="Eventuelle verger får også brevet."
            >
              Send også til bruker
            </Checkbox>
          </CheckboxGroup>
        )}
        <Heading level="3" size="xsmall">
          Mottakere
        </Heading>
        {mottakere &&
          mottakere.brevmottakere.map((mottaker) => (
            <VStack key={mottaker.id}>
              <Etikett>{storForbokstavIOrd(mottaker.mottakertype)}</Etikett>
              <Tekst>
                {(mottaker.navn ??
                  (mottaker.mottakertype == 'BRUKER'
                    ? formaterNavn(brukerPersonInfo?.personInfo?.navn)
                    : mottaker.mottakertype == 'VERGE'
                      ? brukerSomMottaker
                        ? formaterNavn(vergemål.find((verge) => verge.fnr === mottaker.fnr)?.navn)
                        : vergeNavn
                      : '-')) ||
                  '-'}
              </Tekst>
            </VStack>
          ))}
        {kanRedigere && onSlettUtkast && (
          <HStack justify="end">
            <Button variant="tertiary" data-color="danger" size="small" onClick={onSlettUtkast} icon={<TrashIcon />}>
              Slett utkast
            </Button>
          </HStack>
        )}
      </VStack>
    </Box>
  )
}
