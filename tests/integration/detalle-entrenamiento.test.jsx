import { StrictMode } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { graphql } from 'msw/graphql'
import { http, HttpResponse } from 'msw/http'
import App from '../../src/App.jsx'
import { entrenamientos } from '../../src/data/entrenamientos.js'
import { rutasApi } from '../../src/utils/rutasApi.js'
import { servidor } from '../setup/servidor.js'

const { detalle } = rutasApi()
const [fuerza] = entrenamientos

function abrir(id, origen = null) {
  window.history.replaceState({ usr: origen }, '', '/#/entrenamientos/' + id)
  const usuario = userEvent.setup()
  render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  return usuario
}

test('solicita el ID de la ruta por GraphQL y ordena los ejercicios recibidos', async () => {
  const consulta = Promise.withResolvers()
  servidor.use(
    graphql.link(detalle).query('ObtenerEntrenamiento', ({ variables }) => {
      consulta.resolve(variables)
      return HttpResponse.json({
        data: {
          entrenamiento: {
            ...fuerza,
            ejercicios: fuerza.ejercicios.toReversed(),
          },
        },
      })
    }),
  )
  abrir(fuerza.id)

  expect(
    await screen.findByRole('heading', { name: fuerza.titulo, level: 1 }),
  ).toBeVisible()
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  await expect(consulta.promise).resolves.toEqual({ id: fuerza.id })
  expect(screen.getByText(fuerza.descripcion)).toBeVisible()
  expect(screen.getByText('Fuerza')).toBeVisible()
  const resumen = within(
    screen.getByRole('region', { name: 'Resumen del entrenamiento' }),
  )
  for (const texto of [
    'Duración estimada',
    '45 minutos',
    'Dificultad',
    'Intermedia',
    'Calorías estimadas',
    '230 kcal',
    'Cantidad de ejercicios',
    '4 ejercicios',
    'ID del entrenamiento: fuerza-funcional',
  ]) {
    expect(resumen.getByText(texto)).toBeVisible()
  }
  expect(
    resumen.getByText(/estimaciones ilustrativas del catálogo/),
  ).toBeVisible()

  const lista = screen.getByRole('list', { name: 'Ejercicios' })
  expect(lista.tagName).toBe('OL')
  const filas = Array.from(lista.children)
  expect(
    filas.map((fila) => within(fila).getByRole('heading').textContent),
  ).toEqual(fuerza.ejercicios.map(({ nombre }) => nombre))
  expect(filas.map((fila) => fila.value)).toEqual([1, 2, 3, 4])
  const primero = within(filas[0])
  expect(primero.getByText('3 series')).toBeVisible()
  expect(primero.getByText('8 repeticiones')).toBeVisible()
  expect(primero.getByText('Descanso: 75 segundos')).toBeVisible()
  expect(primero.getByText(fuerza.ejercicios[0].instrucciones)).toBeVisible()
  const ultimo = within(filas.at(-1))
  expect(ultimo.getByText('Duración: 30 segundos')).toBeVisible()
  expect(ultimo.getByText('Descanso: 45 segundos')).toBeVisible()
  expect(
    ultimo.queryByText(/series|repeticiones|null/i),
  ).not.toBeInTheDocument()
})

test('presenta cero segundos de descanso de forma explícita en un ejercicio cronometrado', async () => {
  abrir('cardio-continuo')
  const titulo = await screen.findByRole('heading', { name: 'Caminata activa' })
  const ejercicio = within(titulo.closest('li'))
  expect(ejercicio.getByText('Duración: 240 segundos')).toBeVisible()
  expect(ejercicio.getByText('Sin descanso')).toBeVisible()
  expect(
    ejercicio.queryByText(/series|repeticiones|null/i),
  ).not.toBeInTheDocument()
})

test('anuncia la carga y utiliza el estado de inexistencia ante un resultado null', async () => {
  const liberar = Promise.withResolvers()
  servidor.use(
    graphql.link(detalle).query('ObtenerEntrenamiento', async () => {
      await liberar.promise
      return HttpResponse.json({ data: { entrenamiento: null } })
    }),
  )
  const usuario = abrir('sin-coincidencia')
  try {
    expect(screen.getByRole('status')).toHaveTextContent(
      'Cargando entrenamiento',
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  } finally {
    liberar.resolve()
  }
  expect(
    await screen.findByRole('heading', {
      name: 'Entrenamiento no encontrado',
      level: 1,
    }),
  ).toBeVisible()
  expect(screen.getByText(/identificador solicitado/)).toBeVisible()
  await usuario.click(
    screen.getByRole('link', { name: 'Volver a entrenamientos' }),
  )
  expect(await screen.findByText('12 entrenamientos encontrados')).toBeVisible()
})

test('comunica un fallo HTTP y vuelve a consultar mediante el botón de reintento', async () => {
  servidor.use(
    http.post(detalle, () => new HttpResponse(null, { status: 503 })),
  )
  const usuario = abrir(fuerza.id)
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'El servicio no pudo cargar este entrenamiento.',
  )
  servidor.resetHandlers()
  await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByRole('heading', { name: fuerza.titulo, level: 1 }),
  ).toBeVisible()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test.each([
  [
    'red',
    () => HttpResponse.error(),
    'No pudimos conectar con el servicio de entrenamientos.',
  ],
  [
    'GraphQL con HTTP 200',
    () =>
      HttpResponse.json({
        errors: [{ message: 'Diagnóstico interno de prueba' }],
      }),
    'El servicio no pudo consultar los datos de este entrenamiento.',
  ],
  [
    'respuesta inválida',
    () => HttpResponse.json({ data: { entrenamiento: { id: fuerza.id } } }),
    'El servicio devolvió datos que no podemos mostrar.',
  ],
])('ofrece reintento ante un error de %s', async (_, responder, mensaje) => {
  servidor.use(http.post(detalle, responder))
  abrir(fuerza.id)
  expect(await screen.findByRole('alert')).toHaveTextContent(mensaje)
  expect(screen.getByRole('button', { name: 'Reintentar' })).toBeVisible()
  expect(
    screen.queryByText('Diagnóstico interno de prueba'),
  ).not.toBeInTheDocument()
})

test('retorna de una ficha directa al catálogo completo y mantiene Inicio y Mi plan', async () => {
  const usuario = abrir(fuerza.id, '//otro-sitio.invalid/entrenamientos')
  const nav = () =>
    within(screen.getByRole('navigation', { name: 'Principal' }))
  await screen.findByRole('heading', { name: fuerza.titulo, level: 1 })
  const volver = screen.getByRole('link', { name: 'Volver a entrenamientos' })
  expect(volver).toHaveAttribute('href', '#/entrenamientos')
  await usuario.click(volver)
  await screen.findByText('12 entrenamientos encontrados')

  const abrirFicha = () =>
    usuario.click(
      screen.getByRole('link', { name: 'Ver entrenamiento: Fuerza funcional' }),
    )
  await abrirFicha()
  await usuario.click(
    screen.getByRole('link', { name: 'Volver a entrenamientos' }),
  )
  await screen.findByText('12 entrenamientos encontrados')
  await abrirFicha()
  await screen.findByRole('heading', { name: fuerza.titulo, level: 1 })
  await usuario.click(nav().getByRole('link', { name: 'Mi plan' }))
  expect(
    screen.getByRole('heading', { name: 'Mi plan de entrenamiento', level: 1 }),
  ).toBeVisible()
  await usuario.click(nav().getByRole('link', { name: 'Inicio' }))
  expect(
    screen.getByRole('heading', {
      name: 'El cambio empieza contigo',
      level: 1,
    }),
  ).toBeVisible()
})
