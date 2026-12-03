import { Button, Link, type ButtonProps, type LinkProps } from '@navikt/ds-react'
import { Link as ReactRouterLink, LinkProps as ReactRouterLinkProps } from 'react-router'

export interface RouterLinkProps extends Omit<LinkProps, 'href'> {
  to: ReactRouterLinkProps['to']
  state?: ReactRouterLinkProps['state']
}

export function RouterLink(props: RouterLinkProps) {
  return <Link as={ReactRouterLink} {...props} />
}

export interface RouterButtonProps extends ButtonProps {
  to: ReactRouterLinkProps['to']
  state?: ReactRouterLinkProps['state']
}

export function RouterButton(props: RouterButtonProps) {
  return <Button as={ReactRouterLink} {...props} />
}
