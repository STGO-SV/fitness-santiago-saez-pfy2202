import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { preview } from 'vite'
import { rutaProduccion } from '../ruta-produccion.js'
import { ejecutarConInforme } from './informe-e2e.js'

// Vite puede cerrar el proceso antes de que se resuelva una consulta pendiente.
process.exitCode = 1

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

  const require = createRequire(import.meta.url)
  const paquete = require.resolve('cypress/package.json')
  const cli = join(dirname(paquete), 'bin', 'cypress')
  const informe = await ejecutarConInforme(
    process.execPath,
    [
      cli,
      'run',
      '--e2e',
      '--browser',
      'chrome',
      '--config',
      JSON.stringify({ baseUrl }),
    ],
    'test-results',
  )
  console.log(
    `Cypress confirmó ${informe.totalPassed}/${informe.totalTests} pruebas en un informe nuevo.`,
  )
} finally {
  await servidor.close()
}
process.exitCode = 0
