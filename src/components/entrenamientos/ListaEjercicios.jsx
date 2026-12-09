import { cantidad } from '../../utils/cantidad.js'

export default function ListaEjercicios({ ejercicios }) {
  return (
    <section className="detalle-ejercicios" aria-labelledby="titulo-ejercicios">
      <h2 id="titulo-ejercicios">Ejercicios</h2>
      <ol className="detalle-lista" aria-labelledby="titulo-ejercicios">
        {ejercicios
          .toSorted((primero, segundo) => primero.orden - segundo.orden)
          .map((ejercicio) => (
            <li key={ejercicio.id} value={ejercicio.orden}>
              <TarjetaEjercicio ejercicio={ejercicio} />
            </li>
          ))}
      </ol>
    </section>
  )
}

function TarjetaEjercicio({ ejercicio }) {
  const {
    nombre,
    series,
    repeticiones,
    duracionSegundos,
    descansoSegundos,
    instrucciones,
  } = ejercicio
  const prescripcion = [
    series === null ? '' : cantidad(series, 'serie', 'series'),
    repeticiones === null
      ? ''
      : cantidad(repeticiones, 'repetición', 'repeticiones'),
    duracionSegundos === null
      ? ''
      : `Duración: ${cantidad(duracionSegundos, 'segundo', 'segundos')}`,
  ].filter(Boolean)
  const descanso =
    descansoSegundos === 0
      ? 'Sin descanso'
      : `Descanso: ${cantidad(descansoSegundos, 'segundo', 'segundos')}`

  return (
    <div className="detalle-ejercicio">
      <h3>{nombre}</h3>
      <ul
        className="tarjeta-datos"
        role="list"
        aria-label="Prescripción y descanso"
      >
        {prescripcion.map((dato) => (
          <li key={dato}>{dato}</li>
        ))}
        <li>{descanso}</li>
      </ul>
      <p>{instrucciones}</p>
    </div>
  )
}
