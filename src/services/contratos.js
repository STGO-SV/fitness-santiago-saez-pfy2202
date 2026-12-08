export const consultaEntrenamiento = `
  query ObtenerEntrenamiento($id: ID!) {
    entrenamiento(id: $id) {
      id
      titulo
      descripcion
      categoria
      duracionMinutos
      dificultad
      caloriasEstimadas
      ejercicios {
        id
        nombre
        orden
        series
        repeticiones
        duracionSegundos
        descansoSegundos
        instrucciones
      }
    }
  }
`

const camposResumen = {
  id: 'string',
  titulo: 'string',
  descripcion: 'string',
  categoria: 'string',
  duracionMinutos: 'number',
  dificultad: 'string',
}

const camposEjercicio = {
  id: 'string',
  nombre: 'string',
  orden: 'number',
  descansoSegundos: 'number',
  instrucciones: 'string',
}

function tieneCampos(valor, campos) {
  return (
    valor !== null &&
    typeof valor === 'object' &&
    Object.entries(campos).every(
      ([campo, tipo]) => typeof valor[campo] === tipo,
    )
  )
}

export function esResumen(valor) {
  return tieneCampos(valor, camposResumen)
}

export function esDetalle(valor) {
  return (
    esResumen(valor) &&
    typeof valor.caloriasEstimadas === 'number' &&
    Array.isArray(valor.ejercicios) &&
    valor.ejercicios.every(
      (ejercicio) =>
        tieneCampos(ejercicio, camposEjercicio) &&
        ['series', 'repeticiones', 'duracionSegundos'].every(
          (campo) =>
            ejercicio[campo] === null || typeof ejercicio[campo] === 'number',
        ),
    )
  )
}
