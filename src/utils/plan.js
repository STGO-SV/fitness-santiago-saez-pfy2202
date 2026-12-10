export const VERSION_PLAN = 1

export function crearPlan() {
  return { version: VERSION_PLAN, entrenamientos: [] }
}

const idValido = (valor) =>
  typeof valor === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(valor)

function fechaValida(valor) {
  if (typeof valor !== 'string') return false
  const fecha = new Date(valor)
  return Number.isFinite(fecha.getTime()) && fecha.toISOString() === valor
}

export function validarPlan(datos) {
  if (datos?.version !== VERSION_PLAN || !Array.isArray(datos.entrenamientos)) {
    return null
  }
  const ids = new Set()
  const entrenamientos = []
  for (const entrada of datos.entrenamientos) {
    if (!entrada) return null
    const { entrenamientoId, fechaIncorporacion, fechaCompletado } = entrada
    if (
      !idValido(entrenamientoId) ||
      ids.has(entrenamientoId) ||
      !fechaValida(fechaIncorporacion) ||
      (fechaCompletado !== null &&
        (!fechaValida(fechaCompletado) ||
          Date.parse(fechaCompletado) < Date.parse(fechaIncorporacion)))
    ) {
      return null
    }
    ids.add(entrenamientoId)
    entrenamientos.push({
      entrenamientoId,
      fechaIncorporacion,
      fechaCompletado,
    })
  }
  return { version: VERSION_PLAN, entrenamientos }
}

export function reducirPlan(plan, { tipo, id, fecha }) {
  const entradas = plan.entrenamientos
  const actual = entradas.find((entrada) => entrada.entrenamientoId === id)
  if (tipo === 'incorporar') {
    if (actual || !idValido(id) || !fechaValida(fecha)) return plan
    return {
      ...plan,
      entrenamientos: [
        ...entradas,
        {
          entrenamientoId: id,
          fechaIncorporacion: fecha,
          fechaCompletado: null,
        },
      ],
    }
  }

  if (!actual) return plan
  if (tipo === 'eliminar') {
    return {
      ...plan,
      entrenamientos: entradas.filter((entrada) => entrada !== actual),
    }
  }
  if (tipo === 'completar') {
    if (
      actual.fechaCompletado ||
      !fechaValida(fecha) ||
      Date.parse(fecha) < Date.parse(actual.fechaIncorporacion)
    ) {
      return plan
    }
  } else if (tipo !== 'revertir' || actual.fechaCompletado === null) {
    return plan
  }

  return {
    ...plan,
    entrenamientos: entradas.map((entrada) =>
      entrada === actual
        ? { ...entrada, fechaCompletado: tipo === 'completar' ? fecha : null }
        : entrada,
    ),
  }
}

export function resumirPlan(entradas) {
  const total = entradas.length
  const completados = entradas.filter(
    (entrada) => entrada.fechaCompletado !== null,
  ).length
  return {
    total,
    completados,
    pendientes: total - completados,
    progreso: total ? Math.round((completados / total) * 100) : 0,
  }
}

export function filtrarPlan(entradas, filtro) {
  if (filtro === 'todos') return entradas
  return entradas.filter((entrada) =>
    filtro === 'completados'
      ? entrada.fechaCompletado !== null
      : entrada.fechaCompletado === null,
  )
}
