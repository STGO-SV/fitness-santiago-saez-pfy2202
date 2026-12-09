import { jest } from '@jest/globals'
import { act } from '@testing-library/react'
import { createRoot } from 'react-dom/client'
import './servidor.js'

export async function probarArranque(comprobar) {
  const worker = Promise.withResolvers()
  const iniciarWorker = jest.fn(() => worker.promise)
  const contenedor = document.createElement('div')
  contenedor.id = 'root'
  document.body.append(contenedor)

  let raiz
  jest.unstable_mockModule('react-dom/client', () => ({
    createRoot(elemento) {
      raiz = createRoot(elemento)
      return raiz
    },
  }))
  jest.unstable_mockModule('msw/browser', () => ({
    setupWorker: () => ({ start: iniciarWorker }),
  }))

  try {
    await act(async () => {
      await import('../../src/main.jsx')
    })
    expect(iniciarWorker).toHaveBeenCalledWith({
      onUnhandledFrame: 'bypass',
      serviceWorker: {
        url: '/mockServiceWorker.js',
        options: { scope: '/' },
      },
    })
    expect(contenedor).toBeEmptyDOMElement()
    await comprobar(worker)
  } finally {
    await act(async () => {
      worker.resolve()
      await worker.promise.catch(() => {})
      raiz?.unmount()
    })
    contenedor.remove()
  }
}
