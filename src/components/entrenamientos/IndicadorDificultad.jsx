const barrasActivas = {
  principiante: 1,
  intermedia: 2,
  avanzada: 3,
}

const alturas = [7, 13, 19]

export default function IndicadorDificultad({ dificultad }) {
  const activas = Object.hasOwn(barrasActivas, dificultad)
    ? barrasActivas[dificultad]
    : 0

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 26 24"
      width="26"
      height="24"
    >
      {alturas.map((altura, indice) => {
        const activa = indice < activas
        return (
          <rect
            key={altura}
            x={2 + indice * 8}
            y={22 - altura}
            width="5"
            height={altura}
            rx="1"
            fill={activa ? `var(--color-dificultad-${dificultad})` : 'none'}
            stroke={activa ? 'none' : 'var(--color-dificultad-contorno)'}
          />
        )
      })}
    </svg>
  )
}
