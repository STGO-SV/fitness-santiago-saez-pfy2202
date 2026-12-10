import { rutaProduccion } from '../../ruta-produccion.js'

const ficha = '#/entrenamientos/fuerza-funcional'
const nombre = 'Fuerza funcional'
const plan = () => cy.contains('main a', 'Ver mi plan').click()
const agregar = () => cy.contains('main button', 'Añadir a mi plan').click()
const desdeFicha = () => {
  cy.visit(rutaProduccion + ficha)
  agregar()
  plan()
  cy.contains('main article h3', nombre).should('be.visible')
}
const progreso = (valor) =>
  cy
    .get('progress[aria-label="Progreso del plan"]')
    .should('have.attr', 'value', valor)

describe('Plan personal con fichas, catálogo y persistencia', () => {
  it('incorpora desde el catálogo y presenta una única tarjeta al reabrir la ficha', () => {
    cy.visit(rutaProduccion + '#/entrenamientos')
    cy.get('main a[aria-label="Ver entrenamiento: Fuerza funcional"]').click()
    agregar()
    cy.contains('main p', /^Añadido a mi plan$/).should('be.visible')
    cy.contains('main button', 'Añadir a mi plan').should('not.exist')
    plan()
    cy.get('main article').should('have.length', 1)
    cy.contains('main article h3', nombre).should('be.visible')
    cy.contains('main dt', 'Planificados').next('dd').should('have.text', '1')
    progreso('0')
    cy.get('main a[aria-label="Ver entrenamiento: Fuerza funcional"]').click()
    cy.contains('main a', 'Volver a mi plan').should(
      'have.attr',
      'href',
      '#/mi-plan',
    )
    cy.contains('main button', 'Añadir a mi plan').should('not.exist')
  })

  it('completa, conserva el cumplimiento al recargar y permite revertirlo', () => {
    desdeFicha()
    cy.contains('main button', 'Marcar completado').click()
    progreso('100')
    cy.get('main article time').should('be.visible')
    cy.reload()
    progreso('100')
    cy.contains('main button', 'Revertir cumplimiento').click()
    progreso('0')
    cy.contains('main article p', /^Pendiente$/).should('be.visible')
  })

  it('cancela y confirma la eliminación, y mantiene el plan vacío al recargar', () => {
    desdeFicha()
    cy.get('main button[aria-label="Eliminar: Fuerza funcional"]').click()
    cy.get('dialog[open]')
      .should('be.visible')
      .contains('button', 'Cancelar')
      .click()
    cy.contains('main article h3', nombre).should('be.visible')
    cy.get('main button[aria-label="Eliminar: Fuerza funcional"]').click()
    cy.get('dialog[open]').contains('button', 'Confirmar eliminación').click()
    cy.contains('main h2', 'Tu plan está vacío').should('be.visible')
    cy.reload()
    cy.contains('main h2', 'Tu plan está vacío').should('be.visible')
  })

  it('recupera datos inválidos con consentimiento y navega entre plan, ficha y catálogo', () => {
    cy.visit(rutaProduccion + '#/mi-plan', {
      onBeforeLoad(ventana) {
        ventana.localStorage.setItem('vitafit:plan:v1', '{')
      },
    })
    cy.contains(
      'main p',
      'Los datos guardados del plan no se pudieron recuperar',
    ).should('be.visible')
    cy.contains('main a', 'Explorar entrenamientos').click()
    cy.get('main a[aria-label="Ver entrenamiento: Fuerza funcional"]').click()
    agregar()
    cy.window().then((ventana) =>
      expect(ventana.localStorage.getItem('vitafit:plan:v1')).to.equal('{'),
    )
    plan()
    cy.contains('main button', 'Reemplazar datos guardados').click()
    cy.reload()
    cy.contains('main article h3', nombre).should('be.visible')
    cy.get('main a[aria-label="Ver entrenamiento: Fuerza funcional"]').click()
    cy.contains('main a', 'Volver a mi plan').click()
    cy.location('hash').should('eq', '#/mi-plan')
    cy.contains('nav[aria-label="Principal"] a', 'Entrenamientos').click()
    cy.contains('[role="status"]', '12 entrenamientos encontrados').should(
      'be.visible',
    )
  })
})
