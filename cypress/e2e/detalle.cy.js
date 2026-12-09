import { rutaProduccion } from '../../ruta-produccion.js'

describe('Ficha individual con GraphQL', () => {
  it('muestra la ficha y recupera los cuatro filtros exactos del catálogo', () => {
    cy.visit(rutaProduccion)
    cy.contains('a', 'Explorar entrenamientos').click()
    cy.contains('[role="status"]', '12 entrenamientos encontrados').should(
      'be.visible',
    )
    cy.contains('label', 'Categoría').find('select').select('fuerza')
    cy.contains('label', 'Dificultad').find('select').select('intermedia')
    cy.contains('label', 'Duración').find('select').select('mas-de-30')
    cy.get('input[type="search"]').type('funcional')
    cy.get('input[type="search"]').should('have.value', 'funcional')
    cy.contains('[role="status"]', '1 entrenamiento encontrado').should(
      'be.visible',
    )
    cy.location('hash')
      .should((hash) => {
        expect(
          Object.fromEntries(new URLSearchParams(hash.split('?')[1])),
        ).to.deep.equal({
          categoria: 'fuerza',
          dificultad: 'intermedia',
          duracion: 'mas-de-30',
          q: 'funcional',
        })
      })
      .as('catalogoFiltrado', { type: 'static' })
    cy.get('a[aria-label="Ver entrenamiento: Fuerza funcional"]').click()

    cy.location('hash').should('eq', '#/entrenamientos/fuerza-funcional')
    cy.contains('main h1', /^Fuerza funcional$/).should('be.visible')
    cy.contains('main dd', /^230 kcal$/).should('be.visible')
    cy.get('main ol[aria-labelledby="titulo-ejercicios"] > li').should(
      'have.length',
      4,
    )
    cy.contains('main ol h3', 'Sentadilla con carga frontal').should(
      'be.visible',
    )
    cy.contains('main ol h3', 'Caminata con carga lateral').should('be.visible')
    cy.contains('main ol li', 'Descanso: 75 segundos').should('be.visible')

    cy.contains('main a', 'Volver a entrenamientos').click()
    cy.get('@catalogoFiltrado').then((origen) => {
      cy.location('hash').should('eq', origen)
    })
    cy.get('input[type="search"]').should('have.value', 'funcional')
    cy.contains('[role="status"]', '1 entrenamiento encontrado').should(
      'be.visible',
    )
    cy.contains('main article h2', /^Fuerza funcional$/).should('be.visible')
  })

  it('abre y recarga una ficha directa y distingue un entrenamiento inexistente', () => {
    cy.visit(`${rutaProduccion}#/entrenamientos/cardio-continuo`)
    cy.contains('main h1', /^Cardio continuo$/).should('be.visible')
    cy.contains('main dd', /^245 kcal$/).should('be.visible')
    cy.contains('main ol li', /^Sin descanso$/).should('be.visible')
    cy.reload()
    cy.contains('main h1', /^Cardio continuo$/).should('be.visible')
    cy.contains('main ol h3', 'Caminata activa').should('be.visible')

    cy.visit(`${rutaProduccion}#/entrenamientos/sin-coincidencia`)
    cy.contains('main h1', /^Entrenamiento no encontrado$/).should('be.visible')
    cy.contains('main a', 'Volver a entrenamientos').click()
    cy.location('hash').should('eq', '#/entrenamientos')
    cy.contains('[role="status"]', '12 entrenamientos encontrados').should(
      'be.visible',
    )
  })
})
