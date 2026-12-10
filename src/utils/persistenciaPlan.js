import { crearPlan, validarPlan } from './plan.js'

export const clavePlan = 'vitafit:plan:v1'

export function leerPlan() {
  let texto
  try {
    texto = window.localStorage.getItem(clavePlan)
  } catch {
    return { plan: crearPlan(), aviso: 'lectura' }
  }
  if (texto === null) return { plan: crearPlan(), aviso: null }

  try {
    const plan = validarPlan(JSON.parse(texto))
    if (plan) return { plan, aviso: null }
  } catch {
    // Los bytes originales se conservan hasta que el usuario autorice reemplazarlos.
  }
  return { plan: crearPlan(), aviso: 'invalido' }
}

export function guardarPlan(plan) {
  try {
    window.localStorage.setItem(clavePlan, JSON.stringify(plan))
    return null
  } catch (error) {
    return error.name === 'QuotaExceededError' ? 'cuota' : 'escritura'
  }
}
