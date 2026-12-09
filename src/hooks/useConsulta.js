import { useEffect, useState } from 'react'

export function useConsulta(consultar) {
  const [respuesta, setRespuesta] = useState(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const controlador = new AbortController()
    const { signal } = controlador

    function guardar(resultado) {
      if (!signal.aborted) setRespuesta({ consultar, intento, resultado })
    }

    consultar({ signal }).then(
      (datos) => guardar({ estado: 'lista', datos }),
      (error) => guardar({ estado: 'error', error }),
    )
    return () => controlador.abort()
  }, [consultar, intento])

  const vigente =
    respuesta?.consultar === consultar && respuesta.intento === intento

  function reintentar() {
    setIntento((actual) => actual + 1)
  }

  return {
    ...(vigente ? respuesta.resultado : { estado: 'carga' }),
    reintentar,
  }
}
