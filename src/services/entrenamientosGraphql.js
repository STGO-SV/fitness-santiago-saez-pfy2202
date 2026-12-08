import { rutasApi } from '../utils/rutasApi.js'
import { ErrorSolicitud, solicitarJson } from './clienteHttp.js'
import { consultaEntrenamiento, esDetalle } from './contratos.js'

export async function obtenerEntrenamiento(id, { signal, base } = {}) {
  const respuesta = await solicitarJson(rutasApi(base).detalle, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      operationName: 'ObtenerEntrenamiento',
      query: consultaEntrenamiento,
      variables: { id },
    }),
    signal,
  })

  const errores = respuesta?.errors
  if (errores !== undefined) {
    if (
      !Array.isArray(errores) ||
      !errores.every((error) => typeof error?.message === 'string')
    ) {
      throw new ErrorSolicitud(
        'respuesta-invalida',
        'El campo errors no cumple el contrato GraphQL.',
      )
    }
    if (errores.length > 0) {
      throw new ErrorSolicitud('graphql', 'GraphQL devolvió errores.', {
        errores,
      })
    }
  }

  const detalle = respuesta?.data?.entrenamiento
  if (detalle !== null && !esDetalle(detalle)) {
    throw new ErrorSolicitud(
      'respuesta-invalida',
      'La respuesta no cumple el contrato GraphQL.',
    )
  }

  return detalle
}
