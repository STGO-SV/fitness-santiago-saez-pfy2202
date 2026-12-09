import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useMatch } from 'react-router'
import Encabezado from './Encabezado.jsx'
import { buscarFiltrosValidos } from '../../utils/catalogo.js'

export default function LayoutPrincipal() {
  const contenido = useRef(null)
  const { pathname, search } = useLocation()
  const enCatalogo = useMatch('/entrenamientos')
  const rutaAnterior = useRef(pathname)
  const [ultimaBusqueda, setUltimaBusqueda] = useState('')
  const busquedaActiva = enCatalogo
    ? buscarFiltrosValidos(search)
    : ultimaBusqueda

  // El layout sobrevive a los cambios de página. Solo recuerda URLs del catálogo.
  if (busquedaActiva !== ultimaBusqueda) {
    setUltimaBusqueda(busquedaActiva)
  }

  const catalogo = enCatalogo
    ? { pathname, search }
    : { pathname: '/entrenamientos', search: busquedaActiva }

  useEffect(() => {
    if (rutaAnterior.current !== pathname) {
      rutaAnterior.current = pathname
      contenido.current.focus()
    }
  }, [pathname])

  return (
    <>
      <a
        className="salto"
        href="#contenido"
        onClick={(evento) => {
          evento.preventDefault()
          contenido.current.focus()
        }}
      >
        Saltar al contenido
      </a>
      <Encabezado key={pathname} catalogo={catalogo} />
      <main id="contenido" ref={contenido} tabIndex={-1}>
        <Outlet context={catalogo} />
      </main>
      <footer className="pie">
        <div className="contenedor pie-contenido">
          <div>
            <Link className="marca" to="/">
              VitaFit
            </Link>
            <p>Proyecto académico de Desarrollo Frontend II.</p>
          </div>
          <nav aria-label="Pie de página">
            <Link to={catalogo}>Entrenamientos</Link>
            <Link to="/mi-plan">Mi plan</Link>
          </nav>
        </div>
      </footer>
    </>
  )
}
