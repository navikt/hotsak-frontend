import { useEffect } from 'react'

import { useDokumentContext } from '../dokument/DokumentContext.tsx'
import { useJournalposterInngående } from '../saksbilde/useJournalposter.ts'
import { useSaksregler } from '../saksregler/useSaksregler.ts'

export function useVelgFørsteDokumentForPapirsøknad() {
  const { erPapirsøknad } = useSaksregler()
  const { dokumenter } = useJournalposterInngående()
  const { valgtDokument, setValgtDokument } = useDokumentContext()
  const harValgtDokument = !!valgtDokument.journalpostId

  useEffect(() => {
    const førsteDokument = dokumenter[0]
    if (erPapirsøknad && førsteDokument && !harValgtDokument) {
      setValgtDokument({ journalpostId: førsteDokument.journalpostId, dokumentId: førsteDokument.dokumentId })
    }
  }, [erPapirsøknad, dokumenter, harValgtDokument, setValgtDokument])
}
