import { jest } from '@jest/globals'
import { StrictMode } from 'react'
import { act, renderHook } from '@testing-library/react'

const obtener = jest.fn()
jest.unstable_mockModule('../../src/services/entrenamientosGraphql.js', () => ({
  obtenerEntrenamiento: obtener,
}))
const { useEntrenamiento } = await import('../../src/hooks/useEntrenamiento.js')

test('cancela por cambio de ID, reintento y desmontaje e ignora respuestas antiguas en StrictMode', async () => {
  const solicitudes = []
  obtener.mockImplementation((id, { signal }) => {
    const salida = Promise.withResolvers()
    solicitudes.push({ id, signal, ...salida })
    return salida.promise
  })
  const { result, rerender, unmount } = renderHook(
    ({ id }) => useEntrenamiento(id),
    { initialProps: { id: 'anterior' }, wrapper: StrictMode },
  )

  const [estricta, anterior] = solicitudes
  expect(estricta.signal.aborted).toBe(true)
  expect(anterior.signal.aborted).toBe(false)
  rerender({ id: 'vigente' })
  const vigente = solicitudes[2]
  expect(anterior.signal.aborted).toBe(true)
  expect(vigente.id).toBe('vigente')
  expect(result.current.estado).toBe('carga')
  await act(async () => vigente.resolve({ id: 'vigente' }))
  await act(async () => anterior.resolve({ id: 'anterior' }))
  await act(async () =>
    estricta.reject(new DOMException('Abortada', 'AbortError')),
  )
  expect(result.current).toMatchObject({
    estado: 'lista',
    entrenamiento: { id: 'vigente' },
  })

  rerender({ id: 'nuevo' })
  expect(result.current.estado).toBe('carga')
  expect(result.current.entrenamiento).toBeUndefined()
  const sustituida = solicitudes[3]
  act(() => result.current.reintentar())
  const reintento = solicitudes[4]
  expect(sustituida.signal.aborted).toBe(true)
  expect(reintento.id).toBe('nuevo')
  await act(async () => sustituida.resolve({ id: 'sustituido' }))
  expect(result.current.estado).toBe('carga')
  unmount()
  expect(reintento.signal.aborted).toBe(true)
  await act(async () =>
    reintento.reject(new DOMException('Abortada', 'AbortError')),
  )
})
