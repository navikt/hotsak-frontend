import type { HendelseBase } from './hendelseTypes'

export function selectHendelseId(hendelse: HendelseBase): string {
  return hendelse.id
}

export function selectIsHendelseLest(hendelse: HendelseBase): boolean {
  return Boolean(hendelse.lest)
}

export function selectIsHendelseUlest(hendelse: HendelseBase): boolean {
  return !selectIsHendelseLest(hendelse)
}
