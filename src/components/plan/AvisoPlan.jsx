import { usePlan } from '../../hooks/usePlan.js'

const avisos = {
  invalido:
    'Los datos guardados del plan no se pudieron recuperar. Puedes trabajar en memoria o reemplazar los datos anteriores con el plan actual.',
  lectura:
    'No pudimos leer el almacenamiento. Los cambios de esta sesión se mantienen en memoria y podrían perderse al recargar.',
  escritura:
    'No pudimos guardar el plan. Los cambios se mantienen en memoria y podrían perderse al recargar.',
  cuota:
    'El almacenamiento está lleno. Los cambios se mantienen en memoria y podrían perderse al recargar.',
}

export default function AvisoPlan() {
  const { aviso, recuperar } = usePlan()
  if (!aviso) return null
  return (
    <div className="plan-aviso">
      <p>{avisos[aviso]}</p>
      {aviso === 'invalido' && (
        <button
          type="button"
          className="boton boton-secundario"
          onClick={recuperar}
        >
          Reemplazar datos guardados
        </button>
      )}
      {(aviso === 'cuota' || aviso === 'escritura') && (
        <button
          type="button"
          className="boton boton-secundario"
          onClick={recuperar}
        >
          Reintentar guardado
        </button>
      )}
    </div>
  )
}
