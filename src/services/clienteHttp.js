export class ErrorSolicitud extends Error {
  constructor(codigo, mensaje, { cause, estado, errores } = {}) {
    super(mensaje, { cause })
    this.name = 'ErrorSolicitud'
    this.codigo = codigo
    this.estado = estado
    this.errores = errores
  }
}

function clasificarFallo(signal, causa, codigo, mensaje) {
  if (signal?.aborted) {
    return new ErrorSolicitud('cancelada', 'La solicitud fue cancelada.', {
      cause: causa,
    })
  }
  return new ErrorSolicitud(codigo, mensaje, { cause: causa })
}

export async function solicitarJson(url, opciones) {
  let respuesta
  try {
    respuesta = await fetch(url, opciones)
  } catch (causa) {
    throw clasificarFallo(
      opciones.signal,
      causa,
      'red',
      'No se pudo conectar con el servicio.',
    )
  }

  if (!respuesta.ok) {
    throw new ErrorSolicitud(
      'http',
      `El servicio respondió con HTTP ${respuesta.status}.`,
      {
        estado: respuesta.status,
      },
    )
  }

  try {
    return await respuesta.json()
  } catch (causa) {
    throw clasificarFallo(
      opciones.signal,
      causa,
      'respuesta-invalida',
      'La respuesta no contiene JSON válido.',
    )
  }
}
