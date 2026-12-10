import { jest } from '@jest/globals'
import { StrictMode } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw/http'
import App from '../../src/App.jsx'
import { rutasApi } from '../../src/utils/rutasApi.js'
import { clavePlan } from '../../src/utils/persistenciaPlan.js'
import { servidor } from '../setup/servidor.js'

const { catalogo } = rutasApi()
const id = 'fuerza-funcional'
const fecha = '2026-12-10T04:30:00.000Z'
const entrada = (entrenamientoId = id) => ({
  entrenamientoId,
  fechaIncorporacion: fecha,
  fechaCompletado: null,
})
const persistir = (...entradas) =>
  localStorage.setItem(
    clavePlan,
    JSON.stringify({ version: 1, entrenamientos: entradas }),
  )
const almacenado = () => JSON.parse(localStorage.getItem(clavePlan))
const boton = (name) => screen.getByRole('button', { name })
const enlace = (name) => screen.getByRole('link', { name })
const titulo = (name) => screen.getByRole('heading', { name })
const progreso = () =>
  screen.getByRole('progressbar', { name: 'Progreso del plan' })
const ficha = '/entrenamientos/' + id

beforeEach(() => localStorage.clear())
afterEach(() => jest.restoreAllMocks())

function abrir(ruta) {
  window.history.replaceState(null, '', '/#' + ruta)
  return {
    usuario: userEvent.setup(),
    ...render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  }
}

async function agregar(usuario) {
  await usuario.click(
    await screen.findByRole('button', { name: 'Añadir a mi plan' }),
  )
}

test('carga un plan válido antes del primer render y StrictMode no escribe al inicializar', async () => {
  persistir(entrada())
  const escribir = jest.spyOn(Storage.prototype, 'setItem')
  abrir('/mi-plan')
  expect(progreso()).toHaveValue(0)
  expect(
    await screen.findByRole('heading', { name: 'Fuerza funcional' }),
  ).toBeVisible()
  expect(escribir).not.toHaveBeenCalled()
})

test('el estado vacío ofrece el catálogo y evita solicitudes de metadatos', async () => {
  const solicitar = jest.fn(() => HttpResponse.json([]))
  servidor.use(http.get(catalogo, solicitar))
  abrir('/mi-plan')
  expect(titulo('Tu plan está vacío')).toBeVisible()
  expect(enlace('Explorar entrenamientos')).toHaveAttribute(
    'href',
    '#/entrenamientos',
  )
  expect(progreso()).toHaveValue(0)
  await act(async () => {})
  expect(solicitar).not.toHaveBeenCalled()
})

test('incorpora desde GraphQL, evita duplicados y conserva el origen del catálogo y del plan', async () => {
  const origen =
    '/entrenamientos?categoria=fuerza&dificultad=intermedia&duracion=mas-de-30&q=funcional'
  const { usuario } = abrir(origen)
  await usuario.click(
    await screen.findByRole('link', {
      name: 'Ver entrenamiento: Fuerza funcional',
    }),
  )
  await agregar(usuario)
  expect(
    screen.queryByRole('button', { name: 'Añadir a mi plan' }),
  ).not.toBeInTheDocument()
  expect(enlace('Ver mi plan')).toHaveFocus()
  expect(enlace('Volver a entrenamientos').getAttribute('href')).toBe(
    '#' + origen,
  )
  expect(almacenado().entrenamientos).toEqual([
    { ...entrada(), fechaIncorporacion: expect.any(String) },
  ])
  await usuario.click(enlace('Ver mi plan'))
  const tarjeta = await screen.findByRole('article')
  expect(within(tarjeta).getByText('45 min')).toBeVisible()
  expect(within(tarjeta).getByText('Intermedia')).toBeVisible()
  await usuario.click(
    within(tarjeta).getByRole('link', {
      name: 'Ver entrenamiento: Fuerza funcional',
    }),
  )
  expect(
    await screen.findByText('Añadido a mi plan', { exact: true }),
  ).toBeVisible()
  expect(enlace('Volver a mi plan')).toHaveAttribute('href', '#/mi-plan')
  await act(async () => window.history.back())
  expect(
    await screen.findByRole('heading', { name: 'Mi plan de entrenamiento' }),
  ).toBeVisible()
  await act(async () => window.history.forward())
  expect(
    await screen.findByRole('link', { name: 'Volver a mi plan' }),
  ).toBeVisible()
  expect(almacenado().entrenamientos).toHaveLength(1)
  const nav = within(screen.getByRole('navigation', { name: 'Principal' }))
  await usuario.click(nav.getByRole('link', { name: 'Inicio' }))
  await usuario.click(
    within(screen.getByRole('navigation', { name: 'Principal' })).getByRole(
      'link',
      { name: 'Entrenamientos' },
    ),
  )
  const [ruta, consulta] = window.location.hash.split('?')
  expect(ruta).toBe('#/entrenamientos')
  expect(Object.fromEntries(new URLSearchParams(consulta))).toEqual({
    categoria: 'fuerza',
    dificultad: 'intermedia',
    duracion: 'mas-de-30',
    q: 'funcional',
  })
})

test('completa y revierte, mantiene el progreso global al filtrar y recupera el estado al remontar', async () => {
  persistir(entrada(), entrada('cardio-continuo'))
  const { usuario, unmount } = abrir('/mi-plan')
  const tarjeta = within(
    (await screen.findByRole('heading', { name: 'Fuerza funcional' })).closest(
      'article',
    ),
  )
  await usuario.click(
    tarjeta.getByRole('button', { name: 'Marcar completado' }),
  )
  expect(progreso()).toHaveValue(50)
  expect(almacenado().entrenamientos[0].fechaCompletado).toEqual(
    expect.any(String),
  )
  expect(tarjeta.getByText(/Completado el/)).toBeVisible()
  await usuario.selectOptions(
    screen.getByLabelText('Filtrar por estado'),
    'completados',
  )
  expect(screen.getAllByRole('article')).toHaveLength(1)
  expect(progreso()).toHaveValue(50)
  unmount()
  const regreso = abrir('/mi-plan')
  const actual = within(
    (await screen.findByRole('heading', { name: 'Fuerza funcional' })).closest(
      'article',
    ),
  )
  await regreso.usuario.click(
    actual.getByRole('button', { name: 'Revertir cumplimiento' }),
  )
  expect(progreso()).toHaveValue(0)
  expect(almacenado().entrenamientos[0]).toEqual(entrada())
  await regreso.usuario.selectOptions(
    screen.getByLabelText('Filtrar por estado'),
    'completados',
  )
  expect(
    screen.getByText('No hay entrenamientos para este filtro.'),
  ).toBeVisible()
  expect(screen.queryByText('Tu plan está vacío')).not.toBeInTheDocument()
})

test('presenta carga, fallo temporal y reintento antes de clasificar un ID como retirado', async () => {
  persistir(entrada('rutina-retirada'))
  const liberar = Promise.withResolvers()
  servidor.use(
    http.get(catalogo, async () => {
      await liberar.promise
      return new HttpResponse(null, { status: 503 })
    }),
  )
  const { usuario } = abrir('/mi-plan')
  expect(screen.getByRole('status')).toHaveTextContent('Cargando metadatos')
  liberar.resolve()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No pudimos cargar los metadatos',
  )
  expect(
    screen.queryByText('Entrenamiento no disponible'),
  ).not.toBeInTheDocument()
  expect(almacenado().entrenamientos).toEqual([entrada('rutina-retirada')])
  servidor.resetHandlers()
  await usuario.click(boton('Reintentar'))
  const tarjeta = within(
    (
      await screen.findByRole('heading', {
        name: 'Entrenamiento no disponible',
      })
    ).closest('article'),
  )
  expect(tarjeta.getByText('ID: rutina-retirada')).toBeVisible()
  expect(tarjeta.queryByRole('link')).not.toBeInTheDocument()
  expect(
    tarjeta.getByRole('button', { name: 'Eliminar: rutina-retirada' }),
  ).toBeVisible()
  expect(
    within(
      screen.getByRole('region', { name: 'Resumen del plan' }),
    ).getAllByText('1'),
  ).toHaveLength(2)
})

test('cancela con Escape y solo elimina tras confirmar, con destinos de foco distintos', async () => {
  // jsdom no ejecuta el ciclo modal del navegador. Se simulan las dos operaciones nativas.
  const prototipo = HTMLDialogElement.prototype
  const originales = Object.getOwnPropertyDescriptors(prototipo)
  Object.defineProperties(prototipo, {
    showModal: {
      configurable: true,
      value() {
        this.setAttribute('open', '')
      },
    },
    close: {
      configurable: true,
      value() {
        this.removeAttribute('open')
      },
    },
  })
  try {
    persistir(entrada())
    const { usuario } = abrir('/mi-plan')
    const eliminar = await screen.findByRole('button', {
      name: 'Eliminar: Fuerza funcional',
    })
    await usuario.click(eliminar)
    const modal = screen.getByRole('dialog', { name: 'Eliminar entrenamiento' })
    expect(
      within(modal).getByRole('button', { name: 'Cancelar' }),
    ).toHaveFocus()
    fireEvent(modal, new Event('cancel', { cancelable: true }))
    expect(eliminar).toHaveFocus()
    expect(almacenado().entrenamientos).toHaveLength(1)
    await usuario.click(eliminar)
    await usuario.click(boton('Cancelar'))
    expect(eliminar).toHaveFocus()
    await usuario.click(eliminar)
    await usuario.click(boton('Confirmar eliminación'))
    expect(titulo('Mi plan de entrenamiento')).toHaveFocus()
    expect(titulo('Tu plan está vacío')).toBeVisible()
    expect(almacenado().entrenamientos).toEqual([])
  } finally {
    for (const metodo of ['showModal', 'close']) {
      if (originales[metodo])
        Object.defineProperty(prototipo, metodo, originales[metodo])
      else Reflect.deleteProperty(prototipo, metodo)
    }
  }
})

test('mantiene un plan operativo en memoria hasta autorizar el reemplazo de datos incompatibles', async () => {
  localStorage.setItem(clavePlan, '{')
  const { usuario } = abrir(ficha)
  await agregar(usuario)
  expect(
    screen.getByText(/datos guardados del plan no se pudieron recuperar/),
  ).toBeVisible()
  expect(localStorage.getItem(clavePlan)).toBe('{')
  await usuario.click(enlace('Ver mi plan'))
  expect(
    await screen.findByRole('heading', { name: 'Fuerza funcional' }),
  ).toBeVisible()
  await usuario.click(boton('Reemplazar datos guardados'))
  expect(almacenado().entrenamientos).toHaveLength(1)
  expect(
    screen.queryByText(/datos guardados del plan no se pudieron recuperar/),
  ).not.toBeInTheDocument()
})

test.each([
  ['QuotaExceededError', /almacenamiento está lleno/],
  ['SecurityError', /No pudimos guardar/],
])(
  'advierte %s y sigue funcionando hasta poder guardar el plan',
  async (error, texto) => {
    const escribir = jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new DOMException('fallo controlado', error)
      })
    const { usuario } = abrir(ficha)
    await agregar(usuario)
    expect(screen.getByText(texto)).toBeVisible()
    await usuario.click(enlace('Ver mi plan'))
    expect(
      await screen.findByRole('heading', { name: 'Fuerza funcional' }),
    ).toBeVisible()
    escribir.mockRestore()
    await usuario.click(boton('Reintentar guardado'))
    expect(almacenado().entrenamientos).toHaveLength(1)
  },
)

test('un error de lectura preserva el plan previo desconocido y limita las escrituras a la memoria', async () => {
  persistir(entrada('cardio-continuo'))
  const leer = jest
    .spyOn(Storage.prototype, 'getItem')
    .mockImplementation(() => {
      throw new Error('fallo controlado de lectura')
    })
  const { usuario } = abrir(ficha)
  leer.mockRestore()
  await agregar(usuario)
  expect(screen.getByText(/No pudimos leer el almacenamiento/)).toBeVisible()
  expect(almacenado().entrenamientos).toEqual([entrada('cardio-continuo')])
})
