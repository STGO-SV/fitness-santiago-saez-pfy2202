import { rutasApi } from '../utils/rutasApi.js'
import { handlerEntrenamientosRest } from './handlers/entrenamientosRest.js'
import { handlerEntrenamientosGraphql } from './handlers/entrenamientosGraphql.js'

export function crearHandlers(base) {
  const { catalogo, detalle } = rutasApi(base)
  return [
    handlerEntrenamientosRest(catalogo),
    handlerEntrenamientosGraphql(detalle),
  ]
}
