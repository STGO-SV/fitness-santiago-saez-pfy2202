import { Link } from 'react-router'
import { categorias, dificultades } from '../../utils/catalogo.js'
import Icono from '../ui/Icono.jsx'

export default function TarjetaEntrenamiento({ entrenamiento, volverA }) {
  const { id, titulo, descripcion, categoria, dificultad, duracionMinutos } =
    entrenamiento

  return (
    <article className="tarjeta">
      <div className={`tarjeta-cabecera icono-${categoria}`}>
        <span className="icono-categoria">
          <Icono nombre={categoria} />
        </span>
        <span>{categorias[categoria]?.titulo ?? categoria}</span>
      </div>
      <div className="tarjeta-cuerpo">
        <h2>{titulo}</h2>
        <p>{descripcion}</p>
        <ul className="tarjeta-datos">
          <li>
            <Icono nombre="reloj" /> {duracionMinutos} min
          </li>
          <li>{dificultades[dificultad] ?? dificultad}</li>
        </ul>
        <Link
          className="enlace-tarjeta"
          to={`/entrenamientos/${encodeURIComponent(id)}`}
          state={volverA}
          aria-label={`Ver entrenamiento: ${titulo}`}
        >
          Ver entrenamiento <Icono nombre="flecha" />
        </Link>
      </div>
    </article>
  )
}
