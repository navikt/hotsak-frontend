import { InlineMessage, VStack } from '@navikt/ds-react'

import { Etikett, Tekst } from '../../felleskomponenter/typografi'
import { Saksstatus, TotrinnskontrollVurdering } from '../../types/types.internal'
import { formaterDato } from '../../utils/dato'
import { storForbokstavIAlleOrd } from '../../utils/formater'
import { type SakMedTotrinnskontroll } from './totrinnskontrollTyper.ts'

export function TotrinnskontrollLesevisning({ sak }: { sak: SakMedTotrinnskontroll }) {
  const { totrinnskontroll } = sak

  return (
    <VStack gap="space-12">
      <div>
        <Etikett>Vurdering</Etikett>
        <Tekst>{storForbokstavIAlleOrd(totrinnskontroll?.resultat)}</Tekst>
      </div>
      {totrinnskontroll?.begrunnelse && (
        <div>
          <Etikett>Begrunn vurderingen din</Etikett>
          <Tekst>{totrinnskontroll.begrunnelse}</Tekst>
        </div>
      )}
      {totrinnskontroll?.resultat === TotrinnskontrollVurdering.RETURNERT && (
        <InlineMessage role="status" size="small" status="info">
          Sendt i retur til saksbehandler {formaterDato(totrinnskontroll.opprettet)}
        </InlineMessage>
      )}
      {totrinnskontroll?.resultat === TotrinnskontrollVurdering.GODKJENT &&
        sak.saksstatus === Saksstatus.FERDIGBEHANDLET && (
          <InlineMessage role="status" size="small" status="success">
            Vedtaket er fattet {formaterDato(sak.vedtak?.vedtaksdato)}
          </InlineMessage>
        )}
    </VStack>
  )
}
