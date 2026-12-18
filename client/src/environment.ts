const appSettings = window.appSettings || {}
const cluster = appSettings.NAIS_CLUSTER_NAME

const isLocal = cluster === 'local'
const isDev = cluster === 'dev-gcp'
/** Manglende eller ukjent cluster teller som produksjon. */
const isProd = !isLocal && !isDev

if (!['local', 'dev-gcp', 'prod-gcp'].includes(cluster ?? '')) {
  console.error(`Ukjent NAIS_CLUSTER_NAME: '${cluster}'. Antar produksjon.`)
}

export const environment = {
  isLocal,
  isDev,
  isProd,
  isMswAktivert: appSettings.USE_MSW || false,
} as const

export type Environment = typeof environment
