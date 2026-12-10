import { StrictMode, Suspense, use } from 'react'
import { act, render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw/http'
import { HashRouter, Route, Routes, useLocation } from 'react-router'
import App from '../../src/App.jsx'
import LayoutPrincipal from '../../src/components/layout/LayoutPrincipal.jsx'
import CatalogoEntrenamientos from '../../src/pages/CatalogoEntrenamientos.jsx'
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

function enlacePrincipal(nombre) {
  return within(
    screen.getByRole('navigation', { name: 'Principal' }),
  ).getByRole('link', { name: nombre })
}

test('conserva cada tecla mientras el router todavía tiene pendiente la búsqueda', async () => {
  const confirmar = Promise.withResolvers()
  const usuario = userEvent.setup()

  function EsperarBusqueda() {
    const { search } = useLocation()
    if (new URLSearchParams(search).has('q')) use(confirmar.promise)
    return <CatalogoEntrenamientos />
  }

  window.history.replaceState(null, '', '/#/entrenamientos?categoria=fuerza')
  render(
    <StrictMode>
      <HashRouter>
        <Routes>
          <Route element={<LayoutPrincipal />}>
            <Route
              path="entrenamientos"
              element={
                <Suspense fallback={null}>
                  <EsperarBusqueda />
                </Suspense>
              }
            />
          </Route>
        </Routes>
      </HashRouter>
    </StrictMode>,
  )

  try {
    await screen.findByText('3 entrenamientos encontrados')
    const campo = screen.getByRole('searchbox')
    const entradas = window.history.length
    await act(async () => {
      await usuario.type(campo, 'funcional')
    })
    expect(campo).toHaveValue('funcional')
    expect(window.location.hash).toBe(
      '#/entrenamientos?categoria=fuerza&q=funcional',
    )
    expect(window.history.length).toBe(entradas)
    expect(screen.getByRole('status')).toHaveTextContent(
      '3 entrenamientos encontrados',
    )
    await act(async () => {
      await usuario.selectOptions(
        screen.getByRole('combobox', { name: 'Dificultad' }),
        'intermedia',
      )
      await usuario.type(campo, 'x')
      await usuario.keyboard('{Backspace}')
    })
    expect(campo).toHaveValue('funcional')
    expect(window.location.hash).toBe(
      '#/entrenamientos?categoria=fuerza&q=funcional&dificultad=intermedia',
    )
  } finally {
    await act(async () => confirmar.resolve())
  }

  expect(screen.getByRole('searchbox')).toHaveValue('funcional')
  expect(resultados()).toHaveLength(1)
  expect(
    screen.getByRole('heading', { name: 'Fuerza funcional' }),
  ).toBeVisible()
})

test('sincroniza espacios, acentos, Backspace y borrado del campo sin repetir la consulta REST', async () => {
  let solicitudes = 0
  servidor.events.on('request:start', contarCatalogo)
  function contarCatalogo({ request }) {
    if (request.url === catalogo) solicitudes++
  }

  try {
    const usuario = abrir(
      '/entrenamientos?categoria=fuerza&dificultad=intermedia&duracion=mas-de-30',
    )
    await screen.findByText('1 entrenamiento encontrado')
    const campo = screen.getByRole('searchbox')
    const solicitudesIniciales = solicitudes
    const entradas = window.history.length
    await usuario.type(campo, 'TRACCIÓN')
    expect(campo).toHaveValue('TRACCIÓN')
    expect(
      screen.getByRole('heading', { name: 'Fuerza funcional' }),
    ).toBeVisible()
    expect(
      new URLSearchParams(window.location.hash.split('?')[1]).get('q'),
    ).toBe('TRACCIÓN')
    await usuario.clear(campo)
    await usuario.type(campo, 'FUERZA FUNCIONALX')
    expect(
      screen.getByRole('heading', { name: 'Sin coincidencias' }),
    ).toBeVisible()
    await usuario.keyboard('{Backspace}')
    expect(campo).toHaveValue('FUERZA FUNCIONAL')
    expect(window.location.hash).toBe(
      '#/entrenamientos?categoria=fuerza&dificultad=intermedia&duracion=mas-de-30&q=FUERZA+FUNCIONAL',
    )
    expect(resultados()).toHaveLength(1)
    expect(
      screen.getByRole('heading', { name: 'Fuerza funcional' }),
    ).toBeVisible()
    await usuario.clear(campo)
    expect(campo).toHaveValue('')
    expect(window.location.hash).toBe(
      '#/entrenamientos?categoria=fuerza&dificultad=intermedia&duracion=mas-de-30',
    )
    expect(resultados()).toHaveLength(1)
    expect(window.history.length).toBe(entradas)
    expect(solicitudesIniciales).toBeGreaterThan(0)
    expect(solicitudes).toBe(solicitudesIniciales)
  } finally {
    servidor.events.removeListener('request:start', contarCatalogo)
  }
})

test('conserva los cuatro filtros al ir a Inicio y regresar desde la navegación principal', async () => {
  const usuario = abrir('/entrenamientos')
  await screen.findByText('12 entrenamientos encontrados')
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
    'mas-de-30',
  )
  const entradasAntesDeEscribir = window.history.length
  await usuario.type(screen.getByRole('searchbox'), 'TRACCION')
  expect(window.history.length).toBe(entradasAntesDeEscribir)
  expect(resultados()).toHaveLength(1)

  await usuario.click(enlacePrincipal('Inicio'))
  expect(
    screen.getByRole('heading', { name: 'El cambio empieza contigo' }),
  ).toBeVisible()
  await usuario.click(enlacePrincipal('Entrenamientos'))

  const [, busqueda] = window.location.hash.split('?')
  expect(Object.fromEntries(new URLSearchParams(busqueda))).toEqual({
    q: 'TRACCION',
    categoria: 'fuerza',
    dificultad: 'intermedia',
    duracion: 'mas-de-30',
  })
  expect(await screen.findByText('1 entrenamiento encontrado')).toBeVisible()
  expect(screen.getByRole('searchbox')).toHaveValue('TRACCION')
  const entradasAntesDeVolverAClicar = window.history.length
  await usuario.click(enlacePrincipal('Entrenamientos'))
  expect(window.history.length).toBe(entradasAntesDeVolverAClicar)
})

test('recupera la categoría al volver de Mi plan mediante el menú móvil', async () => {
  const usuario = abrir('/entrenamientos')
  await screen.findByText('12 entrenamientos encontrados')
  await usuario.selectOptions(
    screen.getByRole('combobox', { name: 'Categoría' }),
    'fuerza',
  )
  const abrirMenu = () =>
    usuario.click(screen.getByRole('button', { name: 'Menú' }))

  await abrirMenu()
  await usuario.click(enlacePrincipal('Mi plan'))
  expect(
    screen.getByRole('heading', { name: 'Mi plan de entrenamiento' }),
  ).toBeVisible()
  await abrirMenu()
  await usuario.click(enlacePrincipal('Entrenamientos'))

  expect(await screen.findByText('3 entrenamientos encontrados')).toBeVisible()
  expect(screen.getByRole('combobox', { name: 'Categoría' })).toHaveValue(
    'fuerza',
  )
  expect(screen.getByRole('button', { name: 'Menú' })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
})

test('el CTA y el pie recuperan la búsqueda, y una categoría de Inicio inicia otra selección', async () => {
  const usuario = abrir('/entrenamientos?categoria=fuerza&q=funcional')
  await screen.findByText('1 entrenamiento encontrado')
  await usuario.click(enlacePrincipal('Inicio'))
  await usuario.click(
    screen.getByRole('link', { name: 'Explorar entrenamientos' }),
  )
  await screen.findByText('1 entrenamiento encontrado')
  await usuario.click(enlacePrincipal('Inicio'))
  await usuario.click(
    within(screen.getByRole('navigation', { name: 'Pie de página' })).getByRole(
      'link',
      { name: 'Entrenamientos' },
    ),
  )
  await screen.findByText('1 entrenamiento encontrado')

  await usuario.click(enlacePrincipal('Inicio'))
  await usuario.click(screen.getByRole('link', { name: /Cardio Pon/ }))
  await screen.findByText('3 entrenamientos encontrados')
  expect(window.location.hash).toBe('#/entrenamientos?categoria=cardio')
  expect(screen.getByRole('searchbox')).toHaveValue('')
  await usuario.click(enlacePrincipal('Inicio'))
  await usuario.click(enlacePrincipal('Entrenamientos'))
  await screen.findByText('3 entrenamientos encontrados')
  expect(window.location.hash).toBe('#/entrenamientos?categoria=cardio')
})

test.each([
  ['Limpiar filtros', 'funcional'],
  ['Restablecer filtros', 'sin resultado posible'],
])('%s borra también los filtros recordados', async (accion, busqueda) => {
  const usuario = abrir('/entrenamientos?categoria=fuerza')
  await screen.findByText('3 entrenamientos encontrados')
  await usuario.type(screen.getByRole('searchbox'), busqueda)
  await usuario.click(screen.getByRole('button', { name: accion }))
  await usuario.click(enlacePrincipal('Inicio'))
  await usuario.click(enlacePrincipal('Entrenamientos'))

  expect(await screen.findByText('12 entrenamientos encontrados')).toBeVisible()
  expect(window.location.hash).toBe('#/entrenamientos')
  expect(screen.getByRole('searchbox')).toHaveValue('')
})

test('una URL directa filtrada prevalece, conserva su texto y recuerda solo filtros válidos', async () => {
  const ruta =
    '/entrenamientos?categoria=fuerza&dificultad=invalida&duracion=mas-de-30'
  const usuario = abrir(ruta)
  await screen.findByText('3 entrenamientos encontrados')
  expect(window.location.hash).toBe('#' + ruta)
  expect(screen.getByRole('combobox', { name: 'Dificultad' })).toHaveValue('')
  await usuario.click(enlacePrincipal('Inicio'))
  await usuario.click(enlacePrincipal('Entrenamientos'))
  await screen.findByText('3 entrenamientos encontrados')
  expect(window.location.hash).toBe(
    '#/entrenamientos?categoria=fuerza&duracion=mas-de-30',
  )
})

test('una URL directa sin filtros muestra el catálogo completo aunque hubiese una selección anterior', async () => {
  const usuario = abrir('/entrenamientos?categoria=fuerza')
  await screen.findByText('3 entrenamientos encontrados')
  await usuario.click(enlacePrincipal('Inicio'))
  await act(async () => {
    window.location.hash = '#/entrenamientos'
  })
  expect(await screen.findByText('12 entrenamientos encontrados')).toBeVisible()
  expect(window.location.hash).toBe('#/entrenamientos')
  expect(screen.getByRole('combobox', { name: 'Categoría' })).toHaveValue('')
})

test('Atrás y Adelante recuperan cada combinación tal como quedó en el historial', async () => {
  const usuario = abrir('/entrenamientos?categoria=fuerza')
  await screen.findByText('3 entrenamientos encontrados')
  await usuario.type(screen.getByRole('searchbox'), 'funcional')
  await usuario.click(enlacePrincipal('Inicio'))
  await usuario.click(screen.getByRole('link', { name: /Cardio Pon/ }))
  await screen.findByText('3 entrenamientos encontrados')

  await act(async () => window.history.back())
  await screen.findByRole('heading', { name: 'El cambio empieza contigo' })
  await act(async () => window.history.back())
  await screen.findByText('1 entrenamiento encontrado')
  expect(window.location.hash).toBe(
    '#/entrenamientos?categoria=fuerza&q=funcional',
  )

  await act(async () => window.history.forward())
  await screen.findByRole('heading', { name: 'El cambio empieza contigo' })
  await act(async () => window.history.forward())
  await screen.findByText('3 entrenamientos encontrados')
  expect(window.location.hash).toBe('#/entrenamientos?categoria=cardio')
})

test('la ficha conserva su enlace de origen y usa la búsqueda recordada cuando se abre por URL', async () => {
  const ruta = '/entrenamientos?categoria=fuerza&q=funcional'
  const usuario = abrir(ruta)
  await screen.findByText('1 entrenamiento encontrado')
  await usuario.click(
    screen.getByRole('link', { name: 'Ver entrenamiento: Fuerza funcional' }),
  )
  const enlaceDeRetorno = () =>
    screen.getByRole('link', { name: 'Volver a entrenamientos' })
  expect(enlaceDeRetorno()).toHaveAttribute('href', '#' + ruta)
  await usuario.click(enlaceDeRetorno())
  await screen.findByText('1 entrenamiento encontrado')

  await act(async () => {
    window.location.hash = '#/entrenamientos/fuerza-funcional'
  })
  await screen.findByRole('heading', { name: 'Fuerza funcional', level: 1 })
  await usuario.click(enlaceDeRetorno())
  expect(await screen.findByText('1 entrenamiento encontrado')).toBeVisible()
  expect(screen.getByRole('searchbox')).toHaveValue('funcional')
})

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
    await screen.findByRole('heading', { name: 'Fuerza funcional', level: 1 }),
  ).toBeVisible()
  expect(screen.getByRole('main')).toHaveFocus()
  await act(async () => window.history.back())
  await screen.findByText('3 entrenamientos encontrados')
  expect(screen.getByRole('combobox', { name: 'Categoría' })).toHaveValue(
    'fuerza',
  )
  await act(async () => window.history.forward())
  expect(
    await screen.findByRole('heading', { name: 'Fuerza funcional', level: 1 }),
  ).toBeVisible()
  await usuario.click(
    screen.getByRole('link', { name: 'Volver a entrenamientos' }),
  )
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
  expect(
    screen.getByRole('heading', { name: 'Mi plan de entrenamiento' }),
  ).toBeVisible()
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
