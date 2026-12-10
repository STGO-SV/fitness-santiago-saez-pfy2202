import { useRef, useState } from 'react'
import { ContextoPlan } from '../hooks/usePlan.js'
import { reducirPlan } from '../utils/plan.js'
import { guardarPlan, leerPlan } from '../utils/persistenciaPlan.js'

export default function PlanProvider({ children }) {
  const [sesion, setSesion] = useState(leerPlan)
  const vigente = useRef(sesion)
  const [mensaje, setMensaje] = useState('')

  // Las mutaciones salen de eventos. La referencia serializa acciones incluso
  // antes de que React publique el siguiente render.
  function actualizar(siguiente) {
    vigente.current = siguiente
    setSesion(siguiente)
  }

  function cambiar(tipo, id, titulo) {
    const { plan, aviso } = vigente.current
    const ahora = new Date().toISOString()
    const incorporacion = plan.entrenamientos.find(
      (entrada) => entrada.entrenamientoId === id,
    )?.fechaIncorporacion
    const fecha =
      tipo === 'completar' && Date.parse(incorporacion) > Date.parse(ahora)
        ? incorporacion
        : ahora
    const siguiente = reducirPlan(plan, { tipo, id, fecha })
    if (siguiente === plan) return
    const bloqueado = aviso === 'invalido' || aviso === 'lectura'
    const avisoSiguiente = bloqueado ? aviso : guardarPlan(siguiente)
    actualizar({ plan: siguiente, aviso: avisoSiguiente })
    const mensajes = {
      incorporar: 'Añadido a mi plan',
      completar: 'Entrenamiento completado',
      revertir: 'Entrenamiento marcado como pendiente',
      eliminar: 'Eliminado de mi plan',
    }
    setMensaje(
      mensajes[tipo] +
        ': ' +
        titulo +
        '.' +
        (avisoSiguiente ? ' El cambio se mantiene en memoria.' : ''),
    )
  }

  function recuperar() {
    const { plan } = vigente.current
    const aviso = guardarPlan(plan)
    actualizar({ plan, aviso })
    setMensaje(
      aviso ? 'El plan sigue en memoria.' : 'El plan se guardó correctamente.',
    )
  }

  return (
    <ContextoPlan value={{ ...sesion, cambiar, recuperar }}>
      {children}
      <p className="plan-lector" aria-live="polite" aria-atomic="true">
        {mensaje}
      </p>
    </ContextoPlan>
  )
}
