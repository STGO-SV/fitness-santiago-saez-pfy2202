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

  it('conserva los filtros al volver desde Inicio y desde el menú móvil', () => {
    cy.viewport(1440, 900)
    cy.visit(rutaProduccion)
    cy.contains('nav[aria-label="Principal"] a', 'Entrenamientos').click()
    cy.contains('[role="status"]', '12 entrenamientos encontrados').should(
      'be.visible',
    )
    cy.contains('label', 'Categoría').find('select').select('fuerza')
    cy.get('input[type="search"]').type('funcional')
    cy.get('input[type="search"]').should('have.value', 'funcional')
    cy.location('hash')
      .should('include', 'categoria=fuerza')
      .and('include', 'q=funcional')
    cy.contains('[role="status"]', '1 entrenamiento encontrado').should(
      'be.visible',
    )
    cy.get('main article').should('have.length', 1)
    cy.contains('main article h2', /^Fuerza funcional$/).should('be.visible')

    cy.contains('nav[aria-label="Principal"] a', 'Inicio').click()
    cy.contains('main h1', 'El cambio empieza contigo').should('be.visible')
    cy.contains('nav[aria-label="Principal"] a', 'Entrenamientos').click()
    cy.contains('[role="status"]', '1 entrenamiento encontrado').should(
      'be.visible',
    )
    cy.get('input[type="search"]').should('have.value', 'funcional')

    cy.viewport(375, 812)
    cy.contains('button', 'Menú').click()
    cy.contains('nav[aria-label="Principal"] a', 'Mi plan').click()
    cy.contains('main h1', 'Mi plan').should('be.visible')
    cy.contains('button', 'Menú').click()
    cy.contains('nav[aria-label="Principal"] a', 'Entrenamientos').click()
    cy.contains('[role="status"]', '1 entrenamiento encontrado').should(
      'be.visible',
    )
    cy.location('hash')
      .should('include', 'categoria=fuerza')
      .and('include', 'q=funcional')

    cy.reload()
    cy.contains('[role="status"]', '1 entrenamiento encontrado').should(
      'be.visible',
    )
    cy.get('input[type="search"]').should('have.value', 'funcional')
    cy.contains('label', 'Categoría')
      .find('select')
      .should('have.value', 'fuerza')
  })
})
