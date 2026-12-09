import { act, screen } from '@testing-library/react'
import { probarArranque } from '../setup/arranque.js'

test('muestra VitaFit una vez que MSW está listo', async () => {
  await probarArranque(async (worker) => {
    await act(async () => worker.resolve())
    expect(
      screen.getByRole('heading', { name: 'El cambio empieza contigo' }),
    ).toBeVisible()
  })
})
