import { listarEntrenamientos } from '../services/entrenamientosRest.js'
import { useConsulta } from './useConsulta.js'

export function useEntrenamientos() {
  const { datos: entrenamientos, ...consulta } =
    useConsulta(listarEntrenamientos)
  return { ...consulta, entrenamientos }
}
