import Icono from '../ui/Icono.jsx'
import { categorias, dificultades, duraciones } from '../../utils/catalogo.js'

export default function FiltrosEntrenamientos({ filtros, cambiar, limpiar }) {
  return (
    <fieldset className="filtros">
      <legend>Buscar y filtrar</legend>
      <label className="campo campo-busqueda">
        Buscar entrenamientos
        <span className="entrada-busqueda">
          <Icono nombre="buscar" />
          <input
            type="search"
            value={filtros.busqueda}
            onChange={(e) => cambiar('q', e.target.value)}
            placeholder="Ej. movilidad de cadera"
          />
        </span>
      </label>
      <label className="campo">
        Categoría
        <select
          value={filtros.categoria}
          onChange={(e) => cambiar('categoria', e.target.value)}
        >
          <option value="">Todas</option>
          {Object.entries(categorias).map(([id, { titulo }]) => (
            <option key={id} value={id}>
              {titulo}
            </option>
          ))}
        </select>
      </label>
      <label className="campo">
        Dificultad
        <select
          value={filtros.dificultad}
          onChange={(e) => cambiar('dificultad', e.target.value)}
        >
          <option value="">Todas</option>
          {Object.entries(dificultades).map(([id, titulo]) => (
            <option key={id} value={id}>
              {titulo}
            </option>
          ))}
        </select>
      </label>
      <label className="campo">
        Duración
        <select
          value={filtros.duracion}
          onChange={(e) => cambiar('duracion', e.target.value)}
        >
          <option value="">Todas</option>
          {Object.entries(duraciones).map(([id, titulo]) => (
            <option key={id} value={id}>
              {titulo}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        onClick={limpiar}
        className="boton boton-secundario"
      >
        Limpiar filtros
      </button>
    </fieldset>
  )
}
