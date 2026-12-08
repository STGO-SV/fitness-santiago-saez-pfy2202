import { setupWorker } from 'msw/browser'
import { handlers } from './handlers.js'

export function iniciarMsw(base) {
  const worker = setupWorker(...handlers)
  return worker.start({
    onUnhandledFrame: 'bypass',
    serviceWorker: {
      url: base + 'mockServiceWorker.js',
      options: { scope: base },
    },
  })
}
