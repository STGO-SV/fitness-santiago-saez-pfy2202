import { graphql } from 'msw/graphql'
import { HttpResponse } from 'msw/http'
import { entrenamientos } from '../../data/entrenamientos.js'

export function handlerEntrenamientosGraphql(url) {
  return graphql.link(url).query(
    ({ request, operationName }) =>
      request.method === 'POST' && operationName === 'ObtenerEntrenamiento',
    ({ variables }) => {
      const id = variables.id
      if (typeof id !== 'string' || id.trim() === '') {
        return HttpResponse.json({
          errors: [
            {
              message:
                'La variable id debe ser un identificador de texto no vacío.',
              extensions: { code: 'BAD_USER_INPUT' },
            },
          ],
        })
      }

      const entrenamiento =
        entrenamientos.find((item) => item.id === id) ?? null
      return HttpResponse.json({ data: { entrenamiento } })
    },
  )
}
