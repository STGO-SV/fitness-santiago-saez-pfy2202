import { useEffect, useState } from 'react'
import { listarEntrenamientos } from '../services/entrenamientosRest.js'

export function useEntrenamientos() {
  const [consulta, setConsulta] = useState({ estado: 'carga' })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const controlador = new AbortController()
    listarEntrenamientos({ signal: controlador.signal }).then(
      (entrenamientos) => {
        if (!controlador.signal.aborted) {
          setConsulta({ estado: 'lista', entrenamientos })
        }
      },
      () => {
        if (!controlador.signal.aborted) {
          setConsulta({ estado: 'error' })
        }
      },
    )
    return () => controlador.abort()
  }, [intento])

  function reintentar() {
    setConsulta({ estado: 'carga' })
    setIntento((actual) => actual + 1)
  }

  return { ...consulta, reintentar }
}
