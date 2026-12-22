import { Box, Detail, Link, Tag, VStack } from '@navikt/ds-react'
import { Etikett, Tekst, Undertittel } from '../../../felleskomponenter/typografi'
import { Brevkanal, type Hendelse, type SakshistorikkMottaker } from '../../../types/types.internal'
import { formaterTidsstempel } from '../../../utils/dato'
import { storForbokstavIAlleOrd, storForbokstavIOrd } from '../../../utils/formater.ts'
import { HøyrekolonneInnslag } from '../HøyrekolonneInnslag.tsx'

export function HistorikkHendelse({ hendelse, detaljer, opprettet, bruker, lenke, mottakere }: Hendelse) {
  return (
    <HøyrekolonneInnslag>
      <Etikett>{hendelse}</Etikett>
      {opprettet && <Undertittel>{formaterTidsstempel(opprettet)}</Undertittel>}
      {lenke && (
        <>
          <Link href={lenke.lenke} target="_blank">
            {lenke.tittel}
          </Link>
        </>
      )}
      {mottakere && mottakere.length > 0 ? (
        <MottakerVisning mottakere={mottakere}></MottakerVisning>
      ) : (
        <>
          {detaljer?.split(';').map((detalj) => (
            <Tekst key={detalj}>{detalj}</Tekst>
          ))}
        </>
      )}
      <Tekst>{bruker}</Tekst>
    </HøyrekolonneInnslag>
  )
}

export function MottakerVisning({ mottakere }: { mottakere: SakshistorikkMottaker[] }) {
  return (
    <VStack gap="space-12" paddingBlock="space-12">
      <Tekst size="small">BREVET BLE SENDT TIL:</Tekst>
      {mottakere.map((mottaker, index) => (
        <Box
          key={`${mottaker.mottakertype}-${mottaker.navn ?? index}`}
          borderRadius="12"
          padding="space-12"
          background="neutral-soft"
        >
          <VStack gap="space-4">
            <Tekst>
              <strong>{storForbokstavIOrd(mottaker.mottakertype)}</strong>
            </Tekst>
            {mottaker.kanal == Brevkanal.NAV_NO &&
              (mottaker.dokumentÅpnet ? (
                <Detail>{`Dokument åpnet digitalt ${formaterTidsstempel(mottaker.dokumentÅpnetTidspunkt)}`}</Detail>
              ) : (
                <Detail>{`Dokument ikke åpnet digitalt`}</Detail>
              ))}
            {mottaker.kanalnavn && (
              <div>
                <Tag size="small">{mottaker.kanalnavn}</Tag>
              </div>
            )}
            {mottaker.navn && <Tekst>{storForbokstavIAlleOrd(mottaker.navn)}</Tekst>}
            {mottaker.adresse && <Tekst>{mottaker.adresse}</Tekst>}
          </VStack>
        </Box>
      ))}
    </VStack>
  )
}
