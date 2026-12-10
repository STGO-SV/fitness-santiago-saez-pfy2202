import { Link } from 'react-router'
import IndicadorDificultad from '../entrenamientos/IndicadorDificultad.jsx'
import Icono from '../ui/Icono.jsx'
import { categorias, dificultades } from '../../utils/catalogo.js'

const formatoFecha = new Intl.DateTimeFormat('es-CL', {
  dateStyle: 'long',
  timeZone: 'UTC',
})

export default function TarjetaEntrenamientoPlan({
  entrada,
  entrenamiento,
  actualizar,
  solicitarEliminar,
}) {
  const { entrenamientoId: id, fechaCompletado } = entrada
  const titulo = entrenamiento?.titulo ?? id
  const completado = fechaCompletado !== null

  return (
    <article className="tarjeta plan-tarjeta">
      <div className="plan-tarjeta-contenido">
        <p
          className={completado ? 'plan-estado plan-completado' : 'plan-estado'}
        >
          {completado ? 'Completado' : 'Pendiente'}
        </p>
        <h3>{entrenamiento?.titulo ?? 'Entrenamiento no disponible'}</h3>
        {entrenamiento ? (
          <ul
            className="tarjeta-datos"
            role="list"
            aria-label="Datos del entrenamiento"
          >
            <li>
              {categorias[entrenamiento.categoria]?.titulo ??
                entrenamiento.categoria}
            </li>
            <li>
              <Icono nombre="reloj" /> {entrenamiento.duracionMinutos} min
            </li>
            <li className="plan-dificultad">
              <IndicadorDificultad dificultad={entrenamiento.dificultad} />
              {Object.hasOwn(dificultades, entrenamiento.dificultad)
                ? dificultades[entrenamiento.dificultad]
                : entrenamiento.dificultad}
            </li>
          </ul>
        ) : (
          <p className="plan-id">ID: {id}</p>
        )}
        {completado && (
          <p>
            Completado el{' '}
            <time dateTime={fechaCompletado}>
              {formatoFecha.format(new Date(fechaCompletado))}
            </time>
          </p>
        )}
        {entrenamiento && (
          <Link
            className="enlace-tarjeta"
            to={'/entrenamientos/' + encodeURIComponent(id)}
            state="/mi-plan"
            aria-label={'Ver entrenamiento: ' + titulo}
          >
            Ver entrenamiento <Icono nombre="flecha" />
          </Link>
        )}
        <div className="plan-acciones">
          {entrenamiento && (
            <button
              type="button"
              className="boton boton-secundario"
              onClick={() =>
                actualizar(completado ? 'revertir' : 'completar', id, titulo)
              }
            >
              {completado ? 'Revertir cumplimiento' : 'Marcar completado'}
            </button>
          )}
          <button
            type="button"
            className="boton boton-secundario"
            aria-label={'Eliminar: ' + titulo}
            onClick={(evento) =>
              solicitarEliminar({ id, titulo, origen: evento.currentTarget })
            }
          >
            Eliminar
          </button>
        </div>
      </div>
    </article>
  )
}
