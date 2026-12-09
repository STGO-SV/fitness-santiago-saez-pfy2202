export default function EstadoConsulta({
  estado,
  reintentar,
  mensajeCarga = 'Cargando entrenamientos…',
  mensajeError = 'No pudimos cargar los entrenamientos.',
}) {
  if (estado === 'carga') {
    return (
      <p className="estado" role="status">
        {mensajeCarga}
      </p>
    )
  }

  return (
    <div className="estado estado-error">
      <p role="alert">{mensajeError}</p>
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
