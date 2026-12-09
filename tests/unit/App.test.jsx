import { render, screen } from '@testing-library/react'
import App from '../../src/App.jsx'
import '../setup/servidor.js'

test('presenta VitaFit mediante un encabezado principal accesible', () => {
  render(<App />)
  expect(screen.getByRole('main')).toContainElement(
    screen.getByRole('heading', {
      level: 1,
      name: 'El cambio empieza contigo',
    }),
  )
})
