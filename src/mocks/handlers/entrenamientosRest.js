import { http, HttpResponse } from 'msw/http'
import { entrenamientos } from '../../data/entrenamientos.js'

export function handlerEntrenamientosRest(url) {
  return http.get(url, () =>
    HttpResponse.json(
      entrenamientos.map(
        ({
          id,
          titulo,
          descripcion,
          categoria,
          duracionMinutos,
          dificultad,
        }) => ({
          id,
          titulo,
          descripcion,
          categoria,
          duracionMinutos,
          dificultad,
        }),
      ),
    ),
  )
}
