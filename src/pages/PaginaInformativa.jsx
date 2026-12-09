import { Link, useLocation } from 'react-router'

export default function PaginaInformativa({ titulo, mensaje, volver = '/' }) {
  const { state } = useLocation()

  return (
    <section className="contenedor seccion pagina-informativa">
      <h1>{titulo}</h1>
      <p>{mensaje}</p>
      <Link className="boton boton-acento" to={state ?? volver}>
        {volver === '/' ? 'Volver al inicio' : 'Volver al catálogo'}
      </Link>
    </section>
  )
}
