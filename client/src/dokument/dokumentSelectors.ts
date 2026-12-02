import type { JournalpostDokument } from './dokumentTypes'

type JournalpostDokumentId = Pick<JournalpostDokument, 'journalpostId' | 'dokumentId'>

export function journalpostDokumentKey({ journalpostId, dokumentId }: JournalpostDokumentId) {
  return `${journalpostId}/${dokumentId}`
}

export function journalpostDokumentHref({ journalpostId, dokumentId }: JournalpostDokumentId) {
  return `/api/journalpost/${journalpostId}/${dokumentId}`
}
