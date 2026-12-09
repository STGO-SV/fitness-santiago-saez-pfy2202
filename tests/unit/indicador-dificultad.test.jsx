import { readFileSync } from 'node:fs'
import { render, screen } from '@testing-library/react'
import ResumenEntrenamiento from '../../src/components/entrenamientos/ResumenEntrenamiento.jsx'

const tokens = readFileSync(
  new URL('../../src/styles/tokens.css', import.meta.url),
  'utf8',
)

test.each([
  ['principiante', 'Principiante', 1, '#25834D'],
  ['intermedia', 'Intermedia', 2, '#C46A16'],
  ['avanzada', 'Avanzada', 3, '#C03939'],
])(
  'representa la dificultad %s con sus barras y el token de color exacto',
  (dificultad, etiqueta, activas, color) => {
    const { container } = render(
      <ResumenEntrenamiento
        id="ficha"
        duracionMinutos={1}
        dificultad={dificultad}
        caloriasEstimadas={100}
        ejercicios={[{}]}
      />,
    )
    const indicador = screen.getByText('Dificultad').querySelector('svg')
    expect(indicador).toHaveAttribute('aria-hidden', 'true')
    expect(indicador).toHaveAttribute('width', '26')
    expect(indicador).toHaveAttribute('height', '24')
    const barras = Array.from(indicador.querySelectorAll('rect'))
    expect(barras.map((barra) => Number(barra.getAttribute('height')))).toEqual(
      [7, 13, 19],
    )
    for (const [indice, barra] of barras.entries()) {
      expect(
        Number(barra.getAttribute('y')) + Number(barra.getAttribute('height')),
      ).toBe(22)
      expect(barra).toHaveAttribute(
        'fill',
        indice < activas ? `var(--color-dificultad-${dificultad})` : 'none',
      )
      expect(barra).toHaveAttribute(
        'stroke',
        indice < activas ? 'none' : 'var(--color-dificultad-contorno)',
      )
    }
    expect(tokens).toMatch(
      new RegExp(`--color-dificultad-${dificultad}: ${color};`, 'i'),
    )
    expect(tokens).toMatch(/--color-dificultad-contorno: #778593;/i)
    expect(screen.getByText(etiqueta)).toBeVisible()
    expect(screen.getByText('1 minuto')).toBeVisible()
    expect(screen.getByText('1 ejercicio')).toBeVisible()
    expect(container.querySelectorAll('dt')).toHaveLength(4)
  },
)
