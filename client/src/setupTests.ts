import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll } from 'vitest'

window.appSettings = {
  NAIS_CLUSTER_NAME: 'local',
  USE_MSW: false,
  UNLEASH_ENABLED: false,
  IMAGE_PROXY_URL: 'http://localhost',
}

const server = setupServer()

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())
afterEach(() => server.resetHandlers())
