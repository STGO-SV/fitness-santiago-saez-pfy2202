import { startTransition, useOptimistic } from 'react'
import { useSearchParams } from 'react-router'
import TarjetaEntrenamiento from '../components/entrenamientos/TarjetaEntrenamiento.jsx'
import FiltrosEntrenamientos from '../components/entrenamientos/FiltrosEntrenamientos.jsx'
import EstadoConsulta from '../components/ui/EstadoConsulta.jsx'
import { useEntrenamientos } from '../hooks/useEntrenamientos.js'
import { filtrarEntrenamientos, leerFiltros } from '../utils/catalogo.js'

export default function CatalogoEntrenamientos() {
  const [parametros, setParametros] = useSearchParams()
  // Los controles conservan la edición mientras HashRouter confirma la URL.
  const [edicion, editar] = useOptimistic(parametros)
  const filtros = leerFiltros(parametros)
  const consulta = useEntrenamientos()

  function cambiar(nombre, valor) {
    const siguientes = new URLSearchParams(edicion)
    if (valor) siguientes.set(nombre, valor)
    else siguientes.delete(nombre)
    navegarConFiltros(siguientes, nombre === 'q')
  }

  function limpiar() {
    navegarConFiltros(new URLSearchParams())
  }

  function navegarConFiltros(siguientes, replace = false) {
    startTransition(() => {
      editar(siguientes)
      setParametros(siguientes, { replace })
    })
  }

  return (
    <>
      <section className="cabecera-pagina">
        <div className="contenedor">
          <h1>Entrenamientos</h1>
          <p>
            Encuentra una rutina según tu objetivo, tu nivel y el tiempo que
            tienes.
          </p>
        </div>
      </section>
      <div className="contenedor catalogo">
        {consulta.estado !== 'lista' ? (
          <EstadoConsulta
            estado={consulta.estado}
            reintentar={consulta.reintentar}
          />
        ) : (
          <Resultados
            entrenamientos={consulta.entrenamientos}
            filtros={filtros}
            filtrosEnEdicion={leerFiltros(edicion)}
            cambiar={cambiar}
            limpiar={limpiar}
            volverA={`/entrenamientos?${parametros}`}
          />
        )}
      </div>
    </>
  )
}

function Resultados({
  entrenamientos,
  filtros,
  filtrosEnEdicion,
  cambiar,
  limpiar,
  volverA,
}) {
  if (entrenamientos.length === 0) {
    return (
      <div className="estado">
        <h2>El catálogo está vacío</h2>
        <p>Todavía no hay entrenamientos disponibles.</p>
      </div>
    )
  }

  const resultados = filtrarEntrenamientos(entrenamientos, filtros)
  const etiqueta =
    resultados.length === 1
      ? 'entrenamiento encontrado'
      : 'entrenamientos encontrados'

  return (
    <>
      <FiltrosEntrenamientos
        filtros={filtrosEnEdicion}
        cambiar={cambiar}
        limpiar={limpiar}
      />
      <p role="status" className="contador">
        {resultados.length} {etiqueta}
      </p>
      {resultados.length ? (
        <ul className="rejilla-tarjetas" aria-label="Resultados del catálogo">
          {resultados.map((entrenamiento) => (
            <li key={entrenamiento.id}>
              <TarjetaEntrenamiento
                entrenamiento={entrenamiento}
                volverA={volverA}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="estado">
          <h2>Sin coincidencias</h2>
          <p>Prueba otra búsqueda o combina filtros diferentes.</p>
          <button
            type="button"
            className="boton boton-secundario"
            onClick={limpiar}
          >
            Restablecer filtros
          </button>
        </div>
      )}
    </>
  )
}
