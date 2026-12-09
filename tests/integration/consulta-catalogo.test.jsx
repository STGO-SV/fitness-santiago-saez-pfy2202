import { jest } from '@jest/globals'
import { StrictMode } from 'react'
import { act, renderHook } from '@testing-library/react'

const listar = jest.fn()
jest.unstable_mockModule('../../src/services/entrenamientosRest.js', () => ({
  listarEntrenamientos: listar,
}))
const { useEntrenamientos } =
  await import('../../src/hooks/useEntrenamientos.js')

test('cancela la primera consulta de StrictMode e ignora una respuesta antigua que llega después de una nueva', async () => {
  const solicitudes = []
  listar.mockImplementation(({ signal }) => {
    const salida = Promise.withResolvers()
    solicitudes.push({ signal, ...salida })
    return salida.promise
  })
  const { result, unmount } = renderHook(useEntrenamientos, {
    wrapper: StrictMode,
  })
  const [anterior, actual] = solicitudes

  expect(anterior.signal.aborted).toBe(true)
  expect(actual.signal.aborted).toBe(false)
  const datos = [{ id: 'actual' }]
  await act(async () => actual.resolve(datos))
  await act(async () => anterior.resolve([{ id: 'antiguo' }]))
  expect(result.current).toMatchObject({
    estado: 'lista',
    entrenamientos: datos,
  })

  act(() => result.current.reintentar())
  expect(result.current.estado).toBe('carga')
  const nueva = solicitudes[2]
  expect(nueva.signal.aborted).toBe(false)
  unmount()
  expect(nueva.signal.aborted).toBe(true)
  await act(async () =>
    nueva.reject(new DOMException('Abortada', 'AbortError')),
  )
})
