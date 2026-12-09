import { Link, useOutletContext } from 'react-router'
import Icono from '../components/ui/Icono.jsx'
import EstadoConsulta from '../components/ui/EstadoConsulta.jsx'
import { useEntrenamientos } from '../hooks/useEntrenamientos.js'
import { categorias } from '../utils/catalogo.js'

export default function Inicio() {
  const consulta = useEntrenamientos()
  const catalogo = useOutletContext()

  return (
    <>
      <section className="hero">
        <div className="contenedor hero-contenido">
          <div className="hero-texto">
            <p className="lema">Entrena a tu ritmo.</p>
            <h1>El cambio empieza contigo</h1>
            <p className="hero-descripcion">
              Descubre entrenamientos de fuerza, cardio, movilidad y
              resistencia. Encuentra una rutina que encaje con tu tiempo y tu
              nivel.
            </p>
            <Link to={catalogo} className="boton boton-acento">
              Explorar entrenamientos <Icono nombre="flecha" />
            </Link>
          </div>
          <img
            className="hero-imagen"
            src={import.meta.env.BASE_URL + 'vitafit-movimiento.svg'}
            alt="Ilustración de un atleta corriendo sobre líneas de pista"
            width="880"
            height="780"
          />
        </div>
      </section>
      <section className="franja-indicadores" aria-label="Catálogo en cifras">
        <div className="contenedor">
          {consulta.estado === 'lista' ? (
            <dl className="indicadores">
              <div>
                <dt>Entrenamientos</dt>
                <dd>{consulta.entrenamientos.length}</dd>
              </div>
              <div>
                <dt>Categorías disponibles</dt>
                <dd>
                  {
                    new Set(
                      consulta.entrenamientos.map(({ categoria }) => categoria),
                    ).size
                  }
                </dd>
              </div>
              <div>
                <dt>Niveles de dificultad</dt>
                <dd>
                  {
                    new Set(
                      consulta.entrenamientos.map(
                        ({ dificultad }) => dificultad,
                      ),
                    ).size
                  }
                </dd>
              </div>
            </dl>
          ) : (
            <EstadoConsulta
              estado={consulta.estado}
              reintentar={consulta.reintentar}
            />
          )}
        </div>
      </section>
      <section className="contenedor seccion">
        <h2>Elige cómo moverte</h2>
        <div className="rejilla-categorias">
          {Object.entries(categorias).map(([id, { titulo, descripcion }]) => (
            <Link
              className="categoria-portada"
              key={id}
              to={`/entrenamientos?categoria=${id}`}
            >
              <span className={`icono-categoria icono-${id}`}>
                <Icono nombre={id} />
              </span>
              <h3>{titulo}</h3>
              <p>{descripcion}</p>
              <span className="flecha-categoria">
                <Icono nombre="flecha" />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="como">
        <div className="contenedor seccion">
          <h2>Cómo funciona VitaFit</h2>
          <div className="rejilla-como">
            <article>
              <h3>Explora el catálogo</h3>
              <p>
                Busca y combina filtros de categoría, nivel y duración para
                encontrar una rutina.
              </p>
            </article>
            <article>
              <h3>Consulta los detalles</h3>
              <p>
                Las fichas con ejercicios y estimaciones estarán disponibles en
                una próxima etapa.
              </p>
            </article>
            <article>
              <h3>Organiza tu plan</h3>
              <p>
                El plan personal y el registro de entrenamientos están en
                desarrollo.
              </p>
            </article>
          </div>
        </div>
      </section>
    </>
  )
}
