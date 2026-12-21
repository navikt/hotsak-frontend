import { Tekst } from '../../felleskomponenter/typografi'
import { InfoModal } from '../../saksbilde/komponenter/InfoModal'

export function KontonummerOppslagsfeilModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <InfoModal heading="Kunne ikke hente kontonummer" open={open} width="500px" onClose={onClose}>
      <Tekst spacing>
        Det oppstod en feil ved henting av kontonummer. Prøv igjen om noen minutter. Hvis problemet ikke løser seg,
        kontakt DigiHoT.
      </Tekst>
    </InfoModal>
  )
}
