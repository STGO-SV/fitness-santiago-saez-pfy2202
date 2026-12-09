import { Link, useLocation, useOutletContext } from 'react-router'

export default function PaginaInformativa({ titulo, mensaje, volver = '/' }) {
  const { state } = useLocation()
  const catalogo = useOutletContext()
  const destino = state ?? (volver === '/entrenamientos' ? catalogo : volver)

  return (
    <section className="contenedor seccion pagina-informativa">
      <h1>{titulo}</h1>
      <p>{mensaje}</p>
      <Link className="boton boton-acento" to={destino}>
        {volver === '/' ? 'Volver al inicio' : 'Volver al catálogo'}
      </Link>
    </section>
  )
}
