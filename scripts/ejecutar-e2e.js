import { mkdir, writeFile } from 'node:fs/promises'
import cypress from 'cypress'
import { preview } from 'vite'
import { rutaProduccion } from '../ruta-produccion.js'

const host = '127.0.0.1'
const port = Number(process.env.E2E_PORT ?? 4173)
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('E2E_PORT debe ser un puerto TCP entre 1 y 65535.')
}

const servidor = await preview({ preview: { host, port, strictPort: true } })
try {
  const baseUrl = `http://${host}:${port}`
  const respuesta = await fetch(baseUrl + rutaProduccion, {
    signal: AbortSignal.timeout(5000),
  })
  if (!respuesta.ok || !(await respuesta.text()).includes('id="root"')) {
    throw new Error(
      `Vite Preview no sirvió la aplicación en ${rutaProduccion}.`,
    )
  }

  const resultado = await cypress.run({
    testingType: 'e2e',
    browser: 'chrome',
    config: { baseUrl },
  })
  await mkdir('test-results', { recursive: true })
  await writeFile(
    'test-results/cypress-results.json',
    JSON.stringify(resultado, null, 2) + '\n',
  )
  if (resultado.failures) console.error(resultado.message)
  if (resultado.failures || resultado.totalFailed || !resultado.totalTests) {
    process.exitCode = 1
  }
} finally {
  await servidor.close()
}
