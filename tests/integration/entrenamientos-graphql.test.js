import { http, HttpResponse } from 'msw/http'
import { graphql } from 'msw/graphql'
import { entrenamientos } from '../../src/data/entrenamientos.js'
import { obtenerEntrenamiento } from '../../src/services/entrenamientosGraphql.js'
import { listarEntrenamientos } from '../../src/services/entrenamientosRest.js'
import { rutasApi } from '../../src/utils/rutasApi.js'
import { comprobarCancelacion } from '../setup/cancelacion.js'
import { servidor } from '../setup/servidor.js'

const { detalle } = rutasApi()
const [rutina] = entrenamientos
const { id } = rutina

test('devuelve ejercicios y calorías de cada ficha de acuerdo con el catálogo REST', async () => {
  const catalogo = await listarEntrenamientos()
  for (const resumen of catalogo) {
    const entrenamiento = await obtenerEntrenamiento(resumen.id)
    expect(entrenamiento).toMatchObject(resumen)
    expect(entrenamiento).toEqual(
      entrenamientos.find(({ id }) => id === resumen.id),
    )
  }
})

test('envía un POST con el identificador en variables y el nombre de operación explícito', async () => {
  const identificador = 'identificador-con-"comillas"'
  servidor.use(
    graphql
      .link(detalle)
      .query('ObtenerEntrenamiento', ({ request, query, variables }) => {
        expect(request.method).toBe('POST')
        expect(query).toContain('query ObtenerEntrenamiento($id: ID!)')
        expect(query).not.toContain(identificador)
        expect(variables).toEqual({ id: identificador })
        return HttpResponse.json({ data: { entrenamiento: null } })
      }),
  )
  await expect(obtenerEntrenamiento(identificador)).resolves.toBeNull()
})

test('devuelve null para un entrenamiento inexistente', async () => {
  await expect(obtenerEntrenamiento('sin-coincidencia')).resolves.toBeNull()
})

test.each([undefined, 3, ' '])(
  'devuelve error GraphQL para la variable inválida %p',
  async (variable) => {
    await expect(obtenerEntrenamiento(variable)).rejects.toMatchObject({
      codigo: 'graphql',
      errores: [
        expect.objectContaining({ extensions: { code: 'BAD_USER_INPUT' } }),
      ],
    })
  },
)

test('prioriza errors de GraphQL aunque la respuesta HTTP 200 incluya datos', async () => {
  const errores = [{ message: 'El detalle no está disponible temporalmente.' }]
  servidor.use(
    http.post(detalle, () =>
      HttpResponse.json({
        data: { entrenamiento: rutina },
        errors: errores,
      }),
    ),
  )
  await expect(obtenerEntrenamiento(id)).rejects.toMatchObject({
    codigo: 'graphql',
    errores,
  })
})

test('acepta un detalle válido acompañado de un arreglo de errores vacío', async () => {
  servidor.use(
    http.post(detalle, () =>
      HttpResponse.json({
        data: { entrenamiento: rutina },
        errors: [],
      }),
    ),
  )
  await expect(obtenerEntrenamiento(id)).resolves.toEqual(rutina)
})

test.each([
  [
    'HTTP',
    () => new HttpResponse(null, { status: 502 }),
    { codigo: 'http', estado: 502 },
  ],
  ['de red', () => HttpResponse.error(), { codigo: 'red' }],
  [
    'de JSON',
    () => HttpResponse.text('texto'),
    { codigo: 'respuesta-invalida' },
  ],
])('clasifica el error %s de GraphQL', async (_, responder, error) => {
  servidor.use(http.post(detalle, responder))
  await expect(obtenerEntrenamiento(id)).rejects.toMatchObject(error)
})

test.each([
  null,
  {},
  {
    data: { entrenamiento: rutina },
    errors: { message: 'Formato incorrecto' },
  },
  { data: { entrenamiento: rutina }, errors: [null] },
  { data: { entrenamiento: { id } } },
  { data: { entrenamiento: { ...rutina, caloriasEstimadas: 'inválida' } } },
  { data: { entrenamiento: { ...rutina, ejercicios: null } } },
  { data: { entrenamiento: { ...rutina, ejercicios: [null] } } },
  {
    data: {
      entrenamiento: {
        ...rutina,
        ejercicios: [{ ...rutina.ejercicios[0], series: 'inválida' }],
      },
    },
  },
])('rechaza una respuesta GraphQL fuera del contrato %#', async (respuesta) => {
  servidor.use(http.post(detalle, () => HttpResponse.json(respuesta)))
  await expect(obtenerEntrenamiento(id)).rejects.toMatchObject({
    codigo: 'respuesta-invalida',
  })
})

test('cancela una solicitud GraphQL en curso', async () => {
  await comprobarCancelacion(http.post, detalle, (signal) =>
    obtenerEntrenamiento(id, { signal }),
  )
})
