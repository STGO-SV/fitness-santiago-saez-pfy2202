export default function EstadoConsulta({ estado, reintentar }) {
  if (estado === 'carga') {
    return (
      <p className="estado" role="status">
        Cargando entrenamientos…
      </p>
    )
  }

  return (
    <div className="estado estado-error">
      <p role="alert">No pudimos cargar los entrenamientos.</p>
      <button
        type="button"
        className="boton boton-secundario"
        onClick={reintentar}
      >
        Reintentar
      </button>
    </div>
  )
}
