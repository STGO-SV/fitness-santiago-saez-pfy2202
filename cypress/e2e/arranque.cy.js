import { rutaProduccion } from '../../ruta-produccion.js'

describe('Arranque de producción', () => {
  it('muestra VitaFit con el service worker activo en la subruta', () => {
    cy.visit(rutaProduccion)
    cy.contains('main h1', /^El cambio empieza contigo$/).should('be.visible')
    cy.window().then(async (ventana) => {
      const registro =
        await ventana.navigator.serviceWorker.getRegistration(rutaProduccion)
      expect(registro?.scope).to.equal(ventana.location.origin + rutaProduccion)
      expect(registro?.active?.scriptURL).to.equal(
        ventana.location.origin + rutaProduccion + 'mockServiceWorker.js',
      )
    })
  })
})
