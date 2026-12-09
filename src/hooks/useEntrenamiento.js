import { useCallback } from 'react'
import { obtenerEntrenamiento } from '../services/entrenamientosGraphql.js'
import { useConsulta } from './useConsulta.js'

export function useEntrenamiento(id) {
  const consultar = useCallback(
    ({ signal }) => obtenerEntrenamiento(id, { signal }),
    [id],
  )
  const { datos: entrenamiento, estado, ...consulta } = useConsulta(consultar)

  return {
    ...consulta,
    estado: entrenamiento === null ? 'inexistente' : estado,
    entrenamiento,
  }
}
