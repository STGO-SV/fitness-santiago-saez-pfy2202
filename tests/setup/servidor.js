import { setupServer } from 'msw/node'
import { crearHandlers } from '../../src/mocks/handlers.js'

export const servidor = setupServer(...crearHandlers())

beforeAll(() => servidor.listen({ onUnhandledFrame: 'error' }))
afterEach(() => servidor.resetHandlers())
afterAll(() => servidor.close())
