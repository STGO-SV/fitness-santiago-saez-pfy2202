import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import Encabezado from './Encabezado.jsx'

export default function LayoutPrincipal() {
  const contenido = useRef(null)
  const { pathname } = useLocation()
  const rutaAnterior = useRef(pathname)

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
      <Encabezado key={pathname} />
      <main id="contenido" ref={contenido} tabIndex={-1}>
        <Outlet />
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
            <Link to="/entrenamientos">Entrenamientos</Link>
            <Link to="/mi-plan">Mi plan</Link>
          </nav>
        </div>
      </footer>
    </>
  )
}
