export const categorias = {
  fuerza: { titulo: 'Fuerza', descripcion: 'Activa y fortalece tus músculos.' },
  cardio: { titulo: 'Cardio', descripcion: 'Pon tu cuerpo en movimiento.' },
  movilidad: {
    titulo: 'Movilidad',
    descripcion: 'Explora y amplía tu rango de movimiento.',
  },
  resistencia: {
    titulo: 'Resistencia',
    descripcion: 'Sostén el esfuerzo con control.',
  },
}

export const dificultades = {
  principiante: 'Principiante',
  intermedia: 'Intermedia',
  avanzada: 'Avanzada',
}

export const duraciones = {
  'hasta-30': '30 minutos o menos',
  'mas-de-30': 'Más de 30 minutos',
}

function normalizar(texto) {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

export function leerFiltros(parametros) {
  const categoria = parametros.get('categoria')
  const dificultad = parametros.get('dificultad')
  const duracion = parametros.get('duracion')
  return {
    busqueda: parametros.get('q') ?? '',
    categoria: Object.hasOwn(categorias, categoria) ? categoria : '',
    dificultad: Object.hasOwn(dificultades, dificultad) ? dificultad : '',
    duracion: Object.hasOwn(duraciones, duracion) ? duracion : '',
  }
}

export function buscarFiltrosValidos(busquedaUrl) {
  const { busqueda, categoria, dificultad, duracion } = leerFiltros(
    new URLSearchParams(busquedaUrl),
  )
  return new URLSearchParams(
    Object.entries({ q: busqueda, categoria, dificultad, duracion }).filter(
      ([, valor]) => valor !== '',
    ),
  ).toString()
}

export function filtrarEntrenamientos(
  entrenamientos,
  { busqueda, categoria, dificultad, duracion },
) {
  const consulta = normalizar(busqueda)
  return entrenamientos.filter(
    (item) =>
      (!categoria || item.categoria === categoria) &&
      (!dificultad || item.dificultad === dificultad) &&
      (duracion !== 'hasta-30' || item.duracionMinutos <= 30) &&
      (duracion !== 'mas-de-30' || item.duracionMinutos > 30) &&
      (!consulta ||
        [item.titulo, item.descripcion].some((texto) =>
          normalizar(texto).includes(consulta),
        )),
  )
}
