import { entrenamientos } from '../../src/data/entrenamientos.js'

const idEstable = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

test('el catálogo contiene doce entrenamientos únicos, tres por cada categoría', () => {
  expect(entrenamientos).toHaveLength(12)
  expect(new Set(entrenamientos.map(({ id }) => id)).size).toBe(12)
  const porCategoria = Object.groupBy(
    entrenamientos,
    ({ categoria }) => categoria,
  )
  expect(Object.keys(porCategoria).sort()).toEqual([
    'cardio',
    'fuerza',
    'movilidad',
    'resistencia',
  ])
  for (const categoria of Object.values(porCategoria)) {
    expect(categoria).toHaveLength(3)
  }
  expect(new Set(entrenamientos.map(({ dificultad }) => dificultad))).toEqual(
    new Set(['principiante', 'intermedia', 'avanzada']),
  )
  expect(
    new Set(entrenamientos.map(({ duracionMinutos }) => duracionMinutos)).size,
  ).toBeGreaterThan(1)
})

test('las rutinas y sus ejercicios respetan los identificadores, el orden y las unidades', () => {
  const idsEjercicios = new Set()
  for (const rutina of entrenamientos) {
    expect(rutina.id).toMatch(idEstable)
    expect(rutina.titulo.trim()).not.toBe('')
    expect(rutina.descripcion.trim()).not.toBe('')
    expect(Number.isInteger(rutina.duracionMinutos)).toBe(true)
    expect(rutina.duracionMinutos).toBeGreaterThan(0)
    expect(Number.isInteger(rutina.caloriasEstimadas)).toBe(true)
    expect(rutina.caloriasEstimadas).toBeGreaterThan(0)
    expect(rutina.ejercicios.length).toBeGreaterThanOrEqual(3)
    expect(rutina.ejercicios.length).toBeLessThanOrEqual(6)

    for (const [indice, ejercicio] of rutina.ejercicios.entries()) {
      expect(ejercicio.id).toMatch(idEstable)
      expect(idsEjercicios.has(ejercicio.id)).toBe(false)
      idsEjercicios.add(ejercicio.id)
      expect(ejercicio.orden).toBe(indice + 1)
      expect(ejercicio.nombre.trim()).not.toBe('')
      expect(ejercicio.instrucciones.trim()).not.toBe('')
      expect(Number.isInteger(ejercicio.descansoSegundos)).toBe(true)
      expect(ejercicio.descansoSegundos).toBeGreaterThanOrEqual(0)
      if (ejercicio.duracionSegundos === null) {
        expect(Number.isInteger(ejercicio.repeticiones)).toBe(true)
        expect(ejercicio.repeticiones).toBeGreaterThan(0)
        expect(Number.isInteger(ejercicio.series)).toBe(true)
        expect(ejercicio.series).toBeGreaterThan(0)
      } else {
        expect(Number.isInteger(ejercicio.duracionSegundos)).toBe(true)
        expect(ejercicio.duracionSegundos).toBeGreaterThan(0)
        expect(ejercicio.repeticiones).toBeNull()
        expect(ejercicio.series).toBeNull()
      }
    }
  }
})
