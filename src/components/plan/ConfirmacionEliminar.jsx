import { useEffect, useRef } from 'react'

export default function ConfirmacionEliminar({ titulo, cancelar, confirmar }) {
  const modal = useRef(null)
  const botonCancelar = useRef(null)

  useEffect(() => {
    const dialogo = modal.current
    dialogo.showModal()
    botonCancelar.current.focus()
    return () => {
      if (dialogo.open) dialogo.close()
    }
  }, [])

  function cerrar(accion) {
    modal.current.close()
    accion()
  }

  return (
    <dialog
      ref={modal}
      className="plan-dialogo"
      aria-labelledby="titulo-eliminar"
      aria-describedby="texto-eliminar"
      onCancel={(evento) => {
        evento.preventDefault()
        cerrar(cancelar)
      }}
    >
      <h2 id="titulo-eliminar">Eliminar entrenamiento</h2>
      <p id="texto-eliminar">¿Quieres quitar «{titulo}» de tu plan?</p>
      <div className="plan-acciones">
        <button
          ref={botonCancelar}
          type="button"
          className="boton boton-secundario"
          onClick={() => cerrar(cancelar)}
        >
          Cancelar
        </button>
        <button
          type="button"
          className="boton plan-eliminar"
          onClick={() => cerrar(confirmar)}
        >
          Confirmar eliminación
        </button>
      </div>
    </dialog>
  )
}
