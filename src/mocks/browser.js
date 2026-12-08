import { setupWorker } from 'msw/browser'
import { crearHandlers } from './handlers.js'

export function iniciarMsw(base) {
  const worker = setupWorker(...crearHandlers(base))
  return worker.start({
    onUnhandledFrame: 'bypass',
    serviceWorker: {
      url: base + 'mockServiceWorker.js',
      options: { scope: base },
    },
  })
}
