import { Link } from 'react-router'

export default function PaginaInformativa({ titulo, mensaje }) {
  return (
    <section className="contenedor seccion pagina-informativa">
      <h1>{titulo}</h1>
      <p>{mensaje}</p>
      <Link className="boton boton-acento" to="/">
        Volver al inicio
      </Link>
    </section>
  )
}
