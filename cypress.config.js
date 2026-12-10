import { writeFile } from 'node:fs/promises'
import { defineConfig } from 'cypress'
import { variableInforme } from './scripts/informe-e2e.js'

export default defineConfig({
  fixturesFolder: false,
  screenshotOnRunFailure: true,
  e2e: {
    baseUrl: `http://127.0.0.1:${process.env.E2E_PORT ?? 4173}`,
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: false,
    testIsolation: true,
    setupNodeEvents(on) {
      const ruta = process.env[variableInforme]
      if (ruta) {
        on('after:run', (informe) =>
          writeFile(ruta, JSON.stringify(informe, null, 2) + '\n', {
            flag: 'wx',
          }),
        )
      }
    },
  },
})
