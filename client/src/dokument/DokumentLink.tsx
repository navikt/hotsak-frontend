import { ExternalLinkIcon } from '@navikt/aksel-icons'
import { Link, type LinkProps } from '@navikt/ds-react'

import { IconLink } from '../felleskomponenter/IconLink'
import { journalpostDokumentHref } from './dokumentSelectors'

export interface DokumentLinkProps extends Omit<LinkProps, 'href' | 'target'> {
  journalpostId: string
  dokumentId: string
}

export function DokumentLink(props: DokumentLinkProps) {
  const { journalpostId, dokumentId, ...rest } = props
  const href = journalpostDokumentHref({ journalpostId, dokumentId })
  return <Link as={IconLink} href={href} target="_blank" icon={<ExternalLinkIcon />} {...rest} />
}
