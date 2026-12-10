import IndicadorDificultad from './IndicadorDificultad.jsx'
import Icono from '../ui/Icono.jsx'
import { cantidad } from '../../utils/cantidad.js'
import { dificultades } from '../../utils/catalogo.js'

export default function ResumenEntrenamiento({
  id,
  duracionMinutos,
  dificultad,
  caloriasEstimadas,
  ejercicios,
}) {
  const etiquetaDificultad = Object.hasOwn(dificultades, dificultad)
    ? dificultades[dificultad]
    : dificultad

  return (
    <section className="detalle-resumen" aria-labelledby="titulo-resumen">
      <h2 id="titulo-resumen">Resumen del entrenamiento</h2>
      <dl className="detalle-indicadores">
        <div>
          <dt>
            <Icono nombre="reloj" />
            Duración estimada
          </dt>
          <dd>{cantidad(duracionMinutos, 'minuto', 'minutos')}</dd>
        </div>
        <div>
          <dt>
            <IndicadorDificultad dificultad={dificultad} />
            Dificultad
          </dt>
          <dd>{etiquetaDificultad}</dd>
        </div>
        <div>
          <dt>
            <Icono nombre="calorias" /> Calorías estimadas
          </dt>
          <dd>{caloriasEstimadas} kcal</dd>
        </div>
        <div>
          <dt>
            <Icono nombre="ejercicios" /> Cantidad de ejercicios
          </dt>
          <dd>{cantidad(ejercicios.length, 'ejercicio', 'ejercicios')}</dd>
        </div>
      </dl>
      <p className="detalle-nota">
        Las calorías son estimaciones ilustrativas del catálogo académico.
      </p>
      <p className="detalle-nota">ID del entrenamiento: {id}</p>
    </section>
  )
}
