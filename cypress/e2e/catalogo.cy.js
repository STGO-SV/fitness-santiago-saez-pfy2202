import { rutaProduccion } from '../../ruta-produccion.js'

describe('Catálogo mediante REST simulado', () => {
  it('abre Inicio, filtra Fuerza y restablece los doce entrenamientos', () => {
    cy.visit(rutaProduccion)
    cy.contains('main h1', 'El cambio empieza contigo').should('be.visible')
    cy.contains('a', 'Explorar entrenamientos').click()
    cy.contains('[role="status"]', '12 entrenamientos encontrados').should(
      'be.visible',
    )
    cy.get('main article').should('have.length', 12)
    cy.contains('label', 'Categoría').find('select').select('fuerza')
    cy.location('hash').should('include', 'categoria=fuerza')
    cy.contains('[role="status"]', '3 entrenamientos encontrados').should(
      'be.visible',
    )
    cy.get('main article').should('have.length', 3)
    cy.contains('button', 'Limpiar filtros').click()
    cy.contains('[role="status"]', '12 entrenamientos encontrados').should(
      'be.visible',
    )
    cy.get('main article').should('have.length', 12)
  })
})
