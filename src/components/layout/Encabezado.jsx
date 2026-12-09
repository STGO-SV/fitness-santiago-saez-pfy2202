import { useRef, useState } from 'react'
import { Link, NavLink } from 'react-router'
import Icono from '../ui/Icono.jsx'

export default function Encabezado({ catalogo }) {
  const [abierto, setAbierto] = useState(false)
  const boton = useRef(null)

  function cerrarMenu() {
    if (abierto) {
      setAbierto(false)
      boton.current.focus()
    }
  }

  function manejarTeclado(evento) {
    if (evento.key === 'Escape' && abierto) {
      cerrarMenu()
    }
  }

  return (
    <header className="encabezado" onKeyDown={manejarTeclado}>
      <div className="contenedor barra">
        <Link className="marca" to="/" onClick={cerrarMenu}>
          <img
            width="32"
            height="32"
            src={import.meta.env.BASE_URL + 'favicon.svg'}
            alt=""
          />
          VitaFit
        </Link>
        <button
          type="button"
          ref={boton}
          className="boton-menu"
          aria-expanded={abierto}
          aria-controls="navegacion-principal"
          onClick={() => setAbierto((actual) => !actual)}
        >
          <Icono nombre={abierto ? 'cerrar' : 'menu'} />
          Menú
        </button>
        <nav
          id="navegacion-principal"
          aria-label="Principal"
          className="navegacion"
          data-abierto={abierto}
        >
          <NavLink to="/" end onClick={cerrarMenu}>
            Inicio
          </NavLink>
          <NavLink to={catalogo} onClick={cerrarMenu}>
            Entrenamientos
          </NavLink>
          <NavLink to="/mi-plan" onClick={cerrarMenu}>
            Mi plan
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
