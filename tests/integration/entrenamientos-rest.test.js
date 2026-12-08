import { http, HttpResponse } from 'msw/http'
import { listarEntrenamientos } from '../../src/services/entrenamientosRest.js'
import { rutasApi } from '../../src/utils/rutasApi.js'
import { comprobarCancelacion } from '../setup/cancelacion.js'
import { servidor } from '../setup/servidor.js'

const { catalogo } = rutasApi()

test('recupera los doce resúmenes REST con los campos públicos', async () => {
  const entrenamientos = await listarEntrenamientos()
  const campos = [
    'categoria',
    'descripcion',
    'dificultad',
    'duracionMinutos',
    'id',
    'titulo',
  ]
  expect(entrenamientos).toHaveLength(12)
  for (const entrenamiento of entrenamientos) {
    expect(Object.keys(entrenamiento).sort()).toEqual(campos)
  }
  expect(entrenamientos[0]).toMatchObject({
    id: 'fuerza-funcional',
    titulo: 'Fuerza funcional',
  })
})

test('un catálogo vacío es válido y la respuesta original se recupera al restablecer handlers', async () => {
  servidor.use(http.get(catalogo, () => HttpResponse.json([])))
  await expect(listarEntrenamientos()).resolves.toEqual([])
  servidor.resetHandlers()
  await expect(listarEntrenamientos()).resolves.toHaveLength(12)
})

test.each([
  [
    'HTTP',
    () => new HttpResponse(null, { status: 503 }),
    { codigo: 'http', estado: 503 },
  ],
  ['de red', () => HttpResponse.error(), { codigo: 'red' }],
  [
    'de JSON',
    () => HttpResponse.text('texto'),
    { codigo: 'respuesta-invalida' },
  ],
  [
    'de contrato',
    () => HttpResponse.json([{ id: 'sin-resumen' }]),
    { codigo: 'respuesta-invalida' },
  ],
  [
    'de catálogo',
    () => HttpResponse.json({ entrenamientos: [] }),
    { codigo: 'respuesta-invalida' },
  ],
])('clasifica el error %s de REST', async (_, responder, error) => {
  servidor.use(http.get(catalogo, responder))
  await expect(listarEntrenamientos()).rejects.toMatchObject(error)
})

test('cancela una solicitud REST en curso', async () => {
  await comprobarCancelacion(http.get, catalogo, (signal) =>
    listarEntrenamientos({ signal }),
  )
})
