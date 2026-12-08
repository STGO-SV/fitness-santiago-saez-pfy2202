import { setupServer } from 'msw/node'
import { handlers } from '../../src/mocks/handlers.js'

export const servidor = setupServer(...handlers)

beforeAll(() => servidor.listen({ onUnhandledFrame: 'error' }))
afterEach(() => servidor.resetHandlers())
afterAll(() => servidor.close())
