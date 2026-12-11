import { jest } from '@jest/globals'
import {
  clavePlan,
  guardarPlan,
  leerPlan,
} from '../../src/utils/persistenciaPlan.js'
import { crearPlan, reducirPlan } from '../../src/utils/plan.js'

const id = 'fuerza-funcional'
const fecha = '2026-12-10T04:30:00.000Z'

beforeEach(() => window.localStorage.clear())
afterEach(() => jest.restoreAllMocks())

test('inicia vacío sin escribir sobre una clave ausente', () => {
  expect(leerPlan()).toEqual({ plan: crearPlan(), aviso: null })
  expect(window.localStorage.getItem(clavePlan)).toBeNull()
})

test('recupera altas, cumplimiento y eliminación a través del almacenamiento', () => {
  const inicial = reducirPlan(crearPlan(), { tipo: 'incorporar', id, fecha })
  expect(guardarPlan(inicial)).toBeNull()
  expect(leerPlan()).toEqual({ plan: inicial, aviso: null })
  const completo = reducirPlan(inicial, { tipo: 'completar', id, fecha })
  expect(guardarPlan(completo)).toBeNull()
  expect(leerPlan().plan.entrenamientos[0].fechaCompletado).toBe(fecha)
  expect(
    guardarPlan(reducirPlan(completo, { tipo: 'eliminar', id })),
  ).toBeNull()
  expect(leerPlan().plan).toEqual(crearPlan())
})

test.each(['{', '{"version":9,"entrenamientos":[]}', '{"version":1}'])(
  'conserva el texto original de un plan irrecuperable %s',
  (texto) => {
    window.localStorage.setItem(clavePlan, texto)
    expect(leerPlan()).toEqual({ plan: crearPlan(), aviso: 'invalido' })
    expect(window.localStorage.getItem(clavePlan)).toBe(texto)
  },
)

test('notifica errores de lectura', () => {
  jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('lectura')
  })
  expect(leerPlan()).toEqual({ plan: crearPlan(), aviso: 'lectura' })
})

test.each(['fechaIncorporacion', 'fechaCompletado'])(
  'rechaza una fecha numérica en %s y conserva intacto el registro',
  (campo) => {
    const texto = JSON.stringify({
      version: 1,
      entrenamientos: [
        {
          entrenamientoId: id,
          fechaIncorporacion: fecha,
          fechaCompletado: fecha,
          [campo]: Date.parse(fecha),
        },
      ],
    })
    window.localStorage.setItem(clavePlan, texto)
    expect(leerPlan()).toEqual({ plan: crearPlan(), aviso: 'invalido' })
    expect(window.localStorage.getItem(clavePlan)).toBe(texto)
  },
)

test.each([
  ['QuotaExceededError', 'cuota'],
  ['SecurityError', 'escritura'],
])('clasifica un fallo de escritura %s', (nombre, esperado) => {
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('bloqueado', nombre)
  })
  expect(guardarPlan(crearPlan())).toBe(esperado)
})
