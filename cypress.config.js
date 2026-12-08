import { defineConfig } from 'cypress'

export default defineConfig({
  fixturesFolder: false,
  screenshotOnRunFailure: true,
  e2e: {
    baseUrl: `http://127.0.0.1:${process.env.E2E_PORT ?? 4173}`,
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: false,
    testIsolation: true,
  },
})
