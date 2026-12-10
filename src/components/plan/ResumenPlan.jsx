import { resumirPlan } from '../../utils/plan.js'

export default function ResumenPlan({ entradas }) {
  const { total, completados, pendientes, progreso } = resumirPlan(entradas)
  return (
    <section className="plan-resumen" aria-labelledby="plan-titulo-resumen">
      <h2 id="plan-titulo-resumen">Resumen del plan</h2>
      <dl className="plan-totales">
        <div>
          <dt>Planificados</dt>
          <dd>{total}</dd>
        </div>
        <div>
          <dt>Completados</dt>
          <dd>{completados}</dd>
        </div>
        <div>
          <dt>Pendientes</dt>
          <dd>{pendientes}</dd>
        </div>
        <div>
          <dt>Progreso</dt>
          <dd>{progreso} %</dd>
        </div>
      </dl>
      <progress aria-label="Progreso del plan" value={progreso} max="100">
        {progreso} %
      </progress>
    </section>
  )
}
