import { useRef } from 'react'
import { Link } from 'react-router'
import { usePlan } from '../../hooks/usePlan.js'
import AvisoPlan from './AvisoPlan.jsx'

export default function AccionesPlan({ entrenamiento }) {
  const { plan, cambiar } = usePlan()
  const { id, titulo } = entrenamiento
  const enfocarEnlace = useRef(false)
  const incorporado = plan.entrenamientos.some(
    (entrada) => entrada.entrenamientoId === id,
  )

  return (
    <section className="detalle-plan" aria-labelledby="titulo-plan">
      <h2 id="titulo-plan">Mi plan</h2>
      {incorporado ? (
        <>
          <p>Añadido a mi plan</p>
          <Link
            to="/mi-plan"
            className="boton boton-secundario"
            ref={(enlace) => {
              if (enlace && enfocarEnlace.current) {
                enfocarEnlace.current = false
                enlace.focus()
              }
            }}
          >
            Ver mi plan
          </Link>
        </>
      ) : (
        <button
          type="button"
          className="boton boton-acento"
          onClick={() => {
            enfocarEnlace.current = true
            cambiar('incorporar', id, titulo)
          }}
        >
          Añadir a mi plan
        </button>
      )}
      <AvisoPlan />
    </section>
  )
}
