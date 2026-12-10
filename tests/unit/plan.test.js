import {
  crearPlan,
  filtrarPlan,
  reducirPlan,
  resumirPlan,
  validarPlan,
} from '../../src/utils/plan.js'

const inicio = '2026-12-10T04:30:00.000Z'
const fin = '2026-12-10T04:35:00.000Z'
const id = 'fuerza-funcional'
const otro = 'cardio-continuo'
const entrada = {
  entrenamientoId: id,
  fechaIncorporacion: inicio,
  fechaCompletado: null,
}
const agregar = (plan, identificador = id) =>
  reducirPlan(plan, { tipo: 'incorporar', id: identificador, fecha: inicio })

test('parte vacío e incorpora en orden sin mutar las referencias previas', () => {
  const vacio = crearPlan()
  Object.freeze(vacio.entrenamientos)
  Object.freeze(vacio)
  expect(vacio).toEqual({ version: 1, entrenamientos: [] })
  const uno = agregar(vacio)
  const dos = agregar(uno, otro)
  expect(uno.entrenamientos).toEqual([entrada])
  expect(dos.entrenamientos.map((e) => e.entrenamientoId)).toEqual([id, otro])
  expect(dos.entrenamientos[0]).toBe(uno.entrenamientos[0])
  expect(agregar(dos)).toBe(dos)
})

test('completa una vez, conserva la fecha al repetir, revierte y elimina', () => {
  const inicial = agregar(crearPlan())
  const completo = reducirPlan(inicial, { tipo: 'completar', id, fecha: fin })
  expect(completo.entrenamientos[0]).toEqual({
    ...entrada,
    fechaCompletado: fin,
  })
  expect(inicial.entrenamientos[0]).toEqual(entrada)
  expect(
    reducirPlan(completo, {
      tipo: 'completar',
      id,
      fecha: '2026-12-11T04:35:00.000Z',
    }),
  ).toBe(completo)
  const pendiente = reducirPlan(completo, { tipo: 'revertir', id })
  expect(pendiente).toEqual(inicial)
  expect(reducirPlan(pendiente, { tipo: 'revertir', id })).toBe(pendiente)
  expect(reducirPlan(pendiente, { tipo: 'eliminar', id })).toEqual(crearPlan())
})

test.each(['completar', 'revertir', 'eliminar', 'desconocido'])(
  'trata %s sobre un ID inexistente como operación nula',
  (tipo) => {
    const previo = agregar(crearPlan())
    expect(reducirPlan(previo, { tipo, id: otro, fecha: fin })).toBe(previo)
  },
)

test('rechaza acciones con fechas o identificadores inválidos y fechas anteriores a la incorporación', () => {
  const previo = agregar(crearPlan())
  expect(agregar(previo, '/ruta')).toBe(previo)
  expect(
    reducirPlan(previo, { tipo: 'incorporar', id: otro, fecha: '2026-12-10' }),
  ).toBe(previo)
  expect(
    reducirPlan(previo, {
      tipo: 'completar',
      id,
      fecha: '2026-02-30T04:35:00.000Z',
    }),
  ).toBe(previo)
  expect(
    reducirPlan(previo, {
      tipo: 'completar',
      id,
      fecha: '2026-12-09T04:35:00.000Z',
    }),
  ).toBe(previo)
})

test('deriva progreso vacío, parcial redondeado y completo y filtra sin cambiar los totales', () => {
  const vacio = crearPlan()
  const parcial = reducirPlan(
    agregar(agregar(agregar(vacio), otro), 'tercero'),
    { tipo: 'completar', id, fecha: fin },
  )
  expect(resumirPlan(vacio.entrenamientos)).toEqual({
    total: 0,
    completados: 0,
    pendientes: 0,
    progreso: 0,
  })
  expect(resumirPlan(parcial.entrenamientos)).toEqual({
    total: 3,
    completados: 1,
    pendientes: 2,
    progreso: 33,
  })
  expect(filtrarPlan(parcial.entrenamientos, 'todos')).toBe(
    parcial.entrenamientos,
  )
  expect(
    filtrarPlan(parcial.entrenamientos, 'pendientes').map(
      (e) => e.entrenamientoId,
    ),
  ).toEqual([otro, 'tercero'])
  const completados = filtrarPlan(parcial.entrenamientos, 'completados')
  expect(completados.map((e) => e.entrenamientoId)).toEqual([id])
  expect(resumirPlan(completados).progreso).toBe(100)
})

test('valida una copia con solo campos del modelo', () => {
  expect(
    validarPlan({
      version: 1,
      entrenamientos: [{ ...entrada, titulo: 'extra' }],
    }),
  ).toEqual({ version: 1, entrenamientos: [entrada] })
})

test.each([
  null,
  { version: 2, entrenamientos: [] },
  { version: 1, entrenamientos: {} },
  { version: 1, entrenamientos: [null] },
  { version: 1, entrenamientos: [entrada, entrada] },
  { version: 1, entrenamientos: [{ ...entrada, entrenamientoId: ' ' }] },
  {
    version: 1,
    entrenamientos: [
      { ...entrada, fechaIncorporacion: '2026-12-10T04:30:00+00:00' },
    ],
  },
  {
    version: 1,
    entrenamientos: [{ ...entrada, fechaCompletado: 'fecha incorrecta' }],
  },
  {
    version: 1,
    entrenamientos: [
      { ...entrada, fechaCompletado: '2026-12-09T04:35:00.000Z' },
    ],
  },
])('rechaza el plan persistido inválido %#', (datos) => {
  expect(validarPlan(datos)).toBeNull()
})
