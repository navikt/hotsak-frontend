import { Tekst } from '../../felleskomponenter/typografi'
import { InfoModal } from '../../saksbilde/komponenter/InfoModal'

export function OebsOppslagsfeilModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <InfoModal heading="Feil ved oppslag i OeBS" open={open} width="500px" onClose={onClose}>
      <Tekst spacing>
        Det oppstod en feil i kallet til OeBS ved henting av brukernummer. Prøv igjen om noen minutter. Hvis problemet
        ikke løser seg, kontakt DigiHoT.
      </Tekst>
    </InfoModal>
  )
}
