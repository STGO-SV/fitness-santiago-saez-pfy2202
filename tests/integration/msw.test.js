import { jest } from '@jest/globals'
import { graphql } from 'msw/graphql'
import { http, HttpResponse } from 'msw/http'
import { servidor } from '../setup/servidor.js'

const origen = window.location.origin
const rutaRest = origen + '/validacion/rest'
const rutaGraphql = origen + '/validacion/graphql'

test('intercepta una solicitud REST de infraestructura', async () => {
  servidor.use(
    http.get(rutaRest, () => HttpResponse.json({ estado: 'operativo' })),
  )

  const respuesta = await fetch(rutaRest)
  expect(respuesta.status).toBe(200)
  await expect(respuesta.json()).resolves.toEqual({ estado: 'operativo' })
})

test('intercepta una consulta GraphQL de infraestructura', async () => {
  servidor.use(
    graphql
      .link(rutaGraphql)
      .query('ComprobarInfraestructura', () =>
        HttpResponse.json({ data: { estado: 'operativo' } }),
      ),
  )

  const respuesta = await fetch(rutaGraphql, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: 'query ComprobarInfraestructura { estado }',
      operationName: 'ComprobarInfraestructura',
    }),
  })

  expect(respuesta.status).toBe(200)
  await expect(respuesta.json()).resolves.toEqual({
    data: { estado: 'operativo' },
  })
})

test('bloquea una solicitud sin handler después de restablecer los handlers temporales', async () => {
  const registrarError = jest
    .spyOn(console, 'error')
    .mockImplementation(() => {})
  try {
    await expect(fetch(rutaRest)).rejects.toMatchObject({
      cause: { message: expect.stringContaining('[MSW] Cannot bypass') },
    })
    expect(registrarError).toHaveBeenCalledWith(
      expect.stringContaining(`GET ${new URL(rutaRest).pathname}`),
    )
  } finally {
    registrarError.mockRestore()
  }
})
