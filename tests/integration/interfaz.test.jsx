import { StrictMode } from 'react'
import { act, render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw/http'
import App from '../../src/App.jsx'
import { rutasApi } from '../../src/utils/rutasApi.js'
import { servidor } from '../setup/servidor.js'

const { catalogo } = rutasApi()
const resultados = () =>
  within(
    screen.getByRole('list', { name: 'Resultados del catálogo' }),
  ).getAllByRole('article')

function abrir(ruta = '/') {
  window.history.replaceState(null, '', '/#' + ruta)
  render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  return userEvent.setup()
}

test('presenta los indicadores REST, navega a una categoría y conserva la selección al regresar desde el detalle', async () => {
  const usuario = abrir()
  const navegacion = within(
    screen.getByRole('navigation', { name: 'Principal' }),
  )
  expect(navegacion.getByRole('link', { name: 'Inicio' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  expect(
    await within(
      screen.getByRole('region', { name: 'Catálogo en cifras' }),
    ).findByText('12'),
  ).toBeVisible()
  await usuario.click(screen.getByRole('link', { name: /Fuerza Activa/ }))
  await screen.findByText('3 entrenamientos encontrados')
  expect(
    within(screen.getByRole('navigation', { name: 'Principal' })).getByRole(
      'link',
      { name: 'Entrenamientos' },
    ),
  ).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('combobox', { name: 'Categoría' })).toHaveValue(
    'fuerza',
  )
  expect(resultados()).toHaveLength(3)

  const enlace = screen.getByRole('link', {
    name: 'Ver entrenamiento: Fuerza funcional',
  })
  expect(enlace).toHaveAttribute('href', '#/entrenamientos/fuerza-funcional')
  enlace.focus()
  await usuario.keyboard('{Enter}')
  expect(
    screen.getByRole('heading', { name: 'Detalle del entrenamiento' }),
  ).toBeVisible()
  expect(screen.getByRole('main')).toHaveFocus()
  await act(async () => window.history.back())
  await screen.findByText('3 entrenamientos encontrados')
  expect(screen.getByRole('combobox', { name: 'Categoría' })).toHaveValue(
    'fuerza',
  )
  await act(async () => window.history.forward())
  expect(
    await screen.findByRole('heading', { name: 'Detalle del entrenamiento' }),
  ).toBeVisible()
  await usuario.click(screen.getByRole('link', { name: 'Volver al catálogo' }))
  await screen.findByText('3 entrenamientos encontrados')
})

test('el enlace de salto funciona con teclado y el menú responde a Escape y a la selección', async () => {
  const usuario = abrir()
  await usuario.tab()
  expect(
    screen.getByRole('link', { name: 'Saltar al contenido' }),
  ).toHaveFocus()
  await usuario.keyboard('{Enter}')
  expect(screen.getByRole('main')).toHaveFocus()
  const menu = screen.getByRole('button', { name: 'Menú' })
  menu.focus()
  await usuario.keyboard('{Escape}')
  expect(menu).toHaveAttribute('aria-expanded', 'false')
  await usuario.keyboard('{Enter}')
  expect(menu).toHaveAttribute('aria-expanded', 'true')
  await usuario.tab()
  await usuario.keyboard('{Escape}')
  expect(menu).toHaveFocus()
  expect(menu).toHaveAttribute('aria-expanded', 'false')
  await usuario.keyboard('{Enter}')
  await usuario.click(
    within(screen.getByRole('navigation', { name: 'Principal' })).getByRole(
      'link',
      { name: 'Mi plan' },
    ),
  )
  expect(screen.getByRole('button', { name: 'Menú' })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
  expect(screen.getByRole('heading', { name: 'Mi plan' })).toBeVisible()
  expect(screen.getByRole('main')).toHaveFocus()
})

test('resuelve una URL desconocida y ofrece un enlace al inicio', async () => {
  const usuario = abrir('/fuera-del-sitio')
  expect(
    screen.getByRole('heading', { name: 'Página no encontrada' }),
  ).toBeVisible()
  await usuario.click(screen.getByRole('link', { name: 'Volver al inicio' }))
  expect(
    screen.getByRole('heading', { name: 'El cambio empieza contigo' }),
  ).toBeVisible()
})

test('ignora parámetros inválidos, busca por título y descripción sin tildes y combina los tres filtros en memoria', async () => {
  const usuario = abrir(
    '/entrenamientos?categoria=invalida&dificultad=invalida&duracion=invalida',
  )
  await screen.findByText('12 entrenamientos encontrados')
  expect(resultados()).toHaveLength(12)
  const q = screen.getByRole('searchbox', { name: 'Buscar entrenamientos' })
  await usuario.type(q, 'MOVILIDAD DE CADERA')
  expect(
    screen.getByRole('heading', { name: 'Movilidad de cadera' }),
  ).toBeVisible()
  expect(resultados()).toHaveLength(1)
  await usuario.clear(q)
  await usuario.type(q, 'TRACCION')
  expect(
    screen.getByRole('heading', { name: 'Fuerza funcional' }),
  ).toBeVisible()
  await usuario.selectOptions(
    screen.getByRole('combobox', { name: 'Categoría' }),
    'fuerza',
  )
  await usuario.selectOptions(
    screen.getByRole('combobox', { name: 'Dificultad' }),
    'intermedia',
  )
  await usuario.selectOptions(
    screen.getByRole('combobox', { name: 'Duración' }),
    'hasta-30',
  )
  expect(
    screen.getByRole('heading', { name: 'Sin coincidencias' }),
  ).toBeVisible()
  await usuario.selectOptions(
    screen.getByRole('combobox', { name: 'Duración' }),
    'mas-de-30',
  )
  expect(resultados()).toHaveLength(1)
  expect(window.location.hash).toContain('categoria=fuerza')
  await usuario.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
  expect(resultados()).toHaveLength(12)
  expect(window.location.hash).toBe('#/entrenamientos')
  await usuario.type(q, 'xyz sin resultados')
  await usuario.click(
    screen.getByRole('button', { name: 'Restablecer filtros' }),
  )
  expect(resultados()).toHaveLength(12)
})

test('comunica la carga inicial y luego muestra un catálogo correctamente vacío', async () => {
  const liberar = Promise.withResolvers()
  servidor.use(
    http.get(catalogo, async () => {
      await liberar.promise
      return HttpResponse.json([])
    }),
  )
  try {
    abrir('/entrenamientos')
    expect(screen.getByRole('status')).toHaveTextContent(
      'Cargando entrenamientos',
    )
  } finally {
    liberar.resolve()
  }
  expect(
    await screen.findByRole('heading', { name: 'El catálogo está vacío' }),
  ).toBeVisible()
})

test('informa un error y se recupera al reintentar el servicio REST', async () => {
  servidor.use(http.get(catalogo, () => HttpResponse.json({}, { status: 503 })))
  const usuario = abrir('/entrenamientos')
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No pudimos cargar los entrenamientos',
  )
  servidor.resetHandlers()
  await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))
  await screen.findByText('12 entrenamientos encontrados')
  await waitFor(() =>
    expect(screen.queryByRole('alert')).not.toBeInTheDocument(),
  )
})
