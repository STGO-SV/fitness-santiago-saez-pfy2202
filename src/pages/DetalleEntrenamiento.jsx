import { Link, useLocation, useOutletContext, useParams } from 'react-router'
import ListaEjercicios from '../components/entrenamientos/ListaEjercicios.jsx'
import ResumenEntrenamiento from '../components/entrenamientos/ResumenEntrenamiento.jsx'
import AccionesPlan from '../components/plan/AccionesPlan.jsx'
import EstadoConsulta from '../components/ui/EstadoConsulta.jsx'
import Icono from '../components/ui/Icono.jsx'
import { useEntrenamiento } from '../hooks/useEntrenamiento.js'
import { categorias } from '../utils/catalogo.js'

const mensajesError = {
  http: 'El servicio no pudo cargar este entrenamiento.',
  red: 'No pudimos conectar con el servicio de entrenamientos.',
  'respuesta-invalida': 'El servicio devolvió datos que no podemos mostrar.',
  graphql: 'El servicio no pudo consultar los datos de este entrenamiento.',
}

export default function DetalleEntrenamiento() {
  const { id } = useParams()
  const { state } = useLocation()
  const catalogo = useOutletContext()
  const desdeCatalogo =
    typeof state === 'string' && /^\/entrenamientos(?:\?[^#]*)?$/.test(state)
  const desdePlan = state === '/mi-plan'
  const { estado, entrenamiento, error, reintentar } = useEntrenamiento(id)
  const titulo =
    entrenamiento?.titulo ??
    (estado === 'inexistente'
      ? 'Entrenamiento no encontrado'
      : 'Detalle del entrenamiento')

  return (
    <>
      <header className="cabecera-pagina cabecera-detalle">
        <div className="contenedor detalle-encabezado">
          <Link
            className="detalle-volver"
            to={desdePlan || desdeCatalogo ? state : catalogo}
          >
            <Icono nombre="flecha" />
            {desdePlan ? 'Volver a mi plan' : 'Volver a entrenamientos'}
          </Link>
          {entrenamiento && (
            <CategoriaDetalle categoria={entrenamiento.categoria} />
          )}
          <h1>{titulo}</h1>
          {entrenamiento && <p>{entrenamiento.descripcion}</p>}
        </div>
      </header>
      {estado === 'lista' ? (
        <div className="contenedor detalle-contenido">
          <ResumenEntrenamiento {...entrenamiento} />
          <ListaEjercicios ejercicios={entrenamiento.ejercicios} />
          <AccionesPlan key={entrenamiento.id} entrenamiento={entrenamiento} />
        </div>
      ) : (
        <div className="contenedor catalogo">
          {estado === 'inexistente' ? (
            <div className="estado">
              <p>
                El catálogo no contiene un entrenamiento con el identificador
                solicitado.
              </p>
            </div>
          ) : (
            <EstadoConsulta
              estado={estado}
              mensajeCarga="Cargando entrenamiento."
              mensajeError={
                mensajesError[error?.codigo] ??
                'No pudimos cargar el entrenamiento.'
              }
              reintentar={reintentar}
            />
          )}
        </div>
      )}
    </>
  )
}

function CategoriaDetalle({ categoria }) {
  const conocida = Object.hasOwn(categorias, categoria)

  return (
    <span className="detalle-categoria">
      {conocida && (
        <span className={`icono-categoria icono-${categoria}`}>
          <Icono nombre={categoria} />
        </span>
      )}
      {conocida ? categorias[categoria].titulo : categoria}
    </span>
  )
}
