import { InformationSquareIcon } from '@navikt/aksel-icons'
import { ActionMenu, InternalHeader } from '@navikt/ds-react'
import { useRef } from 'react'

import { Endringslogg } from './Endringslogg'
import classes from './EndringsloggMenu.module.css'
import { useEndringslogg } from './useEndringslogg'

export function EndringsloggMenu() {
  const endringslogg = useEndringslogg()
  const contentRef = useRef<HTMLDivElement>(null)
  return (
    <ActionMenu>
      <ActionMenu.Trigger>
        <InternalHeader.Button className={classes.triggerButton}>
          {!endringslogg.isLoading && (
            <div className={`${classes.uleste} ${endringslogg.fading ? classes.fading : ''}`} />
          )}
          <InformationSquareIcon className={classes.menuIcon} title="Endringslogg" />
        </InternalHeader.Button>
      </ActionMenu.Trigger>
      <ActionMenu.Content ref={contentRef} tabIndex={0}>
        <Endringslogg endringslogginnslag={endringslogg.innslag} merkSomLest={endringslogg.merkSomLest} />
      </ActionMenu.Content>
    </ActionMenu>
  )
}
