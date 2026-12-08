import { rutasApi } from '../utils/rutasApi.js'
import { ErrorSolicitud, solicitarJson } from './clienteHttp.js'
import { esResumen } from './contratos.js'

export async function listarEntrenamientos({ signal, base } = {}) {
  const catalogo = await solicitarJson(rutasApi(base).catalogo, {
    headers: { Accept: 'application/json' },
    signal,
  })

  if (!Array.isArray(catalogo) || !catalogo.every(esResumen)) {
    throw new ErrorSolicitud(
      'respuesta-invalida',
      'El catálogo no cumple el contrato REST.',
    )
  }

  return catalogo
}
