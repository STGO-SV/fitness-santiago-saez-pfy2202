const matriz = new Map([
  ['cypress/e2e/arranque.cy.js', 1],
  ['cypress/e2e/catalogo.cy.js', 2],
  ['cypress/e2e/detalle.cy.js', 2],
  ['cypress/e2e/plan.cy.js', 4],
])

export function specsEsperados(spec) {
  if (spec === undefined) return new Map(matriz)
  const casos = matriz.get(spec)
  if (!casos) throw new Error(`Spec de diagnóstico desconocido: ${spec}.`)
  return new Map([[spec, casos]])
}
