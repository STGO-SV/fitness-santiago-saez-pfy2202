import { jest } from '@jest/globals'
import { act, screen } from '@testing-library/react'
import { probarArranque } from '../setup/arranque.js'

test('muestra un aviso accesible si falla el arranque de MSW', async () => {
  const error = new Error('Worker no disponible')
  const registrarError = jest
    .spyOn(console, 'error')
    .mockImplementation(() => {})
  try {
    await probarArranque(async (worker) => {
      await act(async () => worker.reject(error))
      expect(screen.getByRole('alert')).toHaveTextContent(
        'VitaFit no pudo iniciar',
      )
      expect(registrarError).toHaveBeenCalledWith(
        'Error al iniciar MSW.',
        error,
      )
    })
  } finally {
    registrarError.mockRestore()
  }
})
