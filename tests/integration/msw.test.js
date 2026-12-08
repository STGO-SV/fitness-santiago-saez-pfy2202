import { jest } from '@jest/globals'
import { crearHandlers } from '../../src/mocks/handlers.js'
import { obtenerEntrenamiento } from '../../src/services/entrenamientosGraphql.js'
import { listarEntrenamientos } from '../../src/services/entrenamientosRest.js'
import { rutaProduccion } from '../../ruta-produccion.js'
import { servidor } from '../setup/servidor.js'

test('comparte los endpoints con el navegador bajo la subruta de producción', async () => {
  servidor.use(...crearHandlers(rutaProduccion))

  const catalogo = await listarEntrenamientos({ base: rutaProduccion })
  expect(catalogo).toHaveLength(12)
  await expect(
    obtenerEntrenamiento(catalogo[0].id, { base: rutaProduccion }),
  ).resolves.toMatchObject(catalogo[0])
})

test.each(['/api/desconocido', '/otra-app/api/entrenamientos', '/graphql'])(
  'bloquea una solicitud GET inesperada a %s sin salir a la red',
  async (ruta) => {
    const registrarError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {})
    try {
      const url = new URL(ruta, window.location.origin)
      await expect(fetch(url)).rejects.toMatchObject({
        cause: { message: expect.stringContaining('[MSW] Cannot bypass') },
      })
      expect(registrarError).toHaveBeenCalledWith(
        expect.stringContaining(`GET ${ruta}`),
      )
    } finally {
      registrarError.mockRestore()
    }
  },
)
