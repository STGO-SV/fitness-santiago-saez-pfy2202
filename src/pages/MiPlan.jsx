import { useRef, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import AvisoPlan from '../components/plan/AvisoPlan.jsx'
import ConfirmacionEliminar from '../components/plan/ConfirmacionEliminar.jsx'
import ResumenPlan from '../components/plan/ResumenPlan.jsx'
import TarjetaEntrenamientoPlan from '../components/plan/TarjetaEntrenamientoPlan.jsx'
import EstadoConsulta from '../components/ui/EstadoConsulta.jsx'
import { useEntrenamientos } from '../hooks/useEntrenamientos.js'
import { usePlan } from '../hooks/usePlan.js'
import { filtrarPlan } from '../utils/plan.js'

export default function MiPlan() {
  const { plan, cambiar } = usePlan()
  const catalogo = useOutletContext()
  const titulo = useRef(null)
  const [filtro, setFiltro] = useState('todos')
  const [eliminar, setEliminar] = useState(null)
  const entradas = plan.entrenamientos

  function cancelar() {
    eliminar.origen.focus()
    setEliminar(null)
  }

  function confirmar() {
    titulo.current.focus()
    cambiar('eliminar', eliminar.id, eliminar.titulo)
    setEliminar(null)
  }

  function actualizar(tipo, id, nombre) {
    if (filtro !== 'todos') titulo.current.focus()
    cambiar(tipo, id, nombre)
  }

  return (
    <>
      <header className="cabecera-pagina">
        <div className="contenedor">
          <h1 ref={titulo} tabIndex={-1}>
            Mi plan de entrenamiento
          </h1>
          <p>Organiza tus entrenamientos y registra tu avance.</p>
        </div>
      </header>
      <div className="contenedor plan-contenido">
        <ResumenPlan entradas={entradas} />
        <AvisoPlan />
        {entradas.length === 0 ? (
          <section className="estado">
            <h2>Tu plan está vacío</h2>
            <p>Añade un entrenamiento desde su ficha para empezar.</p>
            <Link className="boton boton-acento" to={catalogo}>
              Explorar entrenamientos
            </Link>
          </section>
        ) : (
          <section className="plan-listado" aria-labelledby="plan-titulo-lista">
            <div className="plan-listado-cabecera">
              <h2 id="plan-titulo-lista">Entrenamientos del plan</h2>
              <label className="campo">
                Filtrar por estado
                <select
                  value={filtro}
                  onChange={(evento) => setFiltro(evento.target.value)}
                >
                  <option value="todos">Todos</option>
                  <option value="pendientes">Pendientes</option>
                  <option value="completados">Completados</option>
                </select>
              </label>
            </div>
            <MetadatosPlan
              entradas={entradas}
              filtro={filtro}
              actualizar={actualizar}
              solicitarEliminar={setEliminar}
            />
          </section>
        )}
      </div>
      {eliminar && (
        <ConfirmacionEliminar
          titulo={eliminar.titulo}
          cancelar={cancelar}
          confirmar={confirmar}
        />
      )}
    </>
  )
}

function MetadatosPlan({ entradas, filtro, actualizar, solicitarEliminar }) {
  const { estado, entrenamientos, reintentar } = useEntrenamientos()
  if (estado !== 'lista') {
    return (
      <EstadoConsulta
        estado={estado}
        reintentar={reintentar}
        mensajeCarga="Cargando metadatos de tu plan."
        mensajeError="No pudimos cargar los metadatos de tu plan."
      />
    )
  }
  const visibles = filtrarPlan(entradas, filtro)
  if (!visibles.length)
    return <p className="estado">No hay entrenamientos para este filtro.</p>
  const porId = new Map(
    entrenamientos.map((entrenamiento) => [entrenamiento.id, entrenamiento]),
  )
  return (
    <ul
      className="rejilla-tarjetas"
      role="list"
      aria-label="Entrenamientos planificados"
    >
      {visibles.map((entrada) => (
        <li key={entrada.entrenamientoId}>
          <TarjetaEntrenamientoPlan
            entrada={entrada}
            entrenamiento={porId.get(entrada.entrenamientoId)}
            actualizar={actualizar}
            solicitarEliminar={solicitarEliminar}
          />
        </li>
      ))}
    </ul>
  )
}
