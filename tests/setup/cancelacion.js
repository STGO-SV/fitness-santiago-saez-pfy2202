import { HttpResponse } from 'msw/http'
import { servidor } from './servidor.js'

export async function comprobarCancelacion(crearHandler, url, solicitar) {
  const controlador = new AbortController()
  const iniciada = Promise.withResolvers()
  const liberar = Promise.withResolvers()

  servidor.use(
    crearHandler(url, async () => {
      iniciada.resolve()
      await liberar.promise
      return HttpResponse.json({})
    }),
  )

  const comprobacion = expect(
    solicitar(controlador.signal),
  ).rejects.toMatchObject({
    codigo: 'cancelada',
  })
  try {
    await Promise.race([iniciada.promise, comprobacion])
    controlador.abort()
  } finally {
    liberar.resolve()
  }

  await comprobacion
}
