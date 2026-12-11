/** @jest-environment node */
import { spawn } from 'node:child_process'
import { EventEmitter } from 'node:events'
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import {
  ejecutarConInforme,
  esperarProceso,
} from '../../scripts/informe-e2e.js'

const aprobado = {
  totalTests: 2,
  totalPassed: 2,
  totalFailed: 0,
  totalPending: 0,
  totalSkipped: 0,
  runs: [{ tests: [{ state: 'passed' }, { state: 'passed' }] }],
}
const previo = JSON.stringify({ ...aprobado, origen: 'ejecución anterior' })
let directorio
let destino
const limiteHijo = 3500

beforeEach(async () => {
  directorio = await mkdtemp(join(tmpdir(), 'vitafit-lanzador-'))
  destino = join(directorio, 'cypress-results.json')
})

afterEach(async () => {
  await rm(directorio, { recursive: true, force: true })
})

function ejecutar(
  codigo,
  opciones = [],
  signal = AbortSignal.timeout(limiteHijo),
) {
  return ejecutarConInforme(
    process.execPath,
    [...opciones, '--input-type=module', '-e', codigo],
    directorio,
    { signal },
  )
}

function generar(texto) {
  return `import { writeFile } from 'node:fs/promises'
await writeFile(process.env.VITAFIT_E2E_REPORT, ${JSON.stringify(texto)})
`
}

function precargar(nombreModulo, codigo) {
  const modulo = 'data:text/javascript,' + encodeURIComponent(codigo)
  const precarga = `
    import { registerHooks } from 'node:module'
    registerHooks({
      resolve(nombre, contexto, siguiente) {
        return nombre === ${JSON.stringify(nombreModulo)}
          ? { url: ${JSON.stringify(modulo)}, shortCircuit: true }
          : siguiente(nombre, contexto)
      },
    })
  `
  return ['--import', 'data:text/javascript,' + encodeURIComponent(precarga)]
}

test('el lanzador conserva el código de fallo si Preview fuerza un cierre temprano', async () => {
  const hijo = spawn(
    process.execPath,
    [
      ...precargar('vite', 'export function preview() { process.exit() }'),
      'scripts/ejecutar-e2e.js',
    ],
    {
      stdio: 'ignore',
      env: { ...process.env, E2E_PORT: '4187' },
      signal: AbortSignal.timeout(limiteHijo),
    },
  )
  await expect(esperarProceso(hijo)).rejects.toThrow('código 1 (0x1)')
})

test('publica el informe nuevo del evento after:run y reemplaza el informe anterior', async () => {
  await writeFile(destino, previo)
  const informe = await ejecutar(
    `
import config from './cypress.config.js'
let registrar
config.e2e.setupNodeEvents((evento, callback) => {
  if (evento === 'after:run') registrar = callback
})
await registrar(${JSON.stringify(aprobado)})
`,
    precargar('cypress', 'export const defineConfig = (config) => config'),
  )
  expect(informe).toEqual(aprobado)
  expect(JSON.parse(await readFile(destino, 'utf8'))).toEqual(aprobado)
  expect(await readdir(directorio)).toEqual(['cypress-results.json'])
})

test('cancela un hijo que queda activo y conserva el informe publicado', async () => {
  await writeFile(destino, previo)
  const consulta = ejecutar(
    'setInterval(() => {}, 1000)',
    [],
    AbortSignal.timeout(500),
  )
  await expect(consulta).rejects.toMatchObject({
    message: 'Se canceló el proceso de Cypress.',
    cause: { name: 'AbortError' },
  })
  expect(await readFile(destino, 'utf8')).toBe(previo)
  expect(await readdir(directorio)).toEqual(['cypress-results.json'])
})

test('rechaza un código distinto de cero aunque el hijo haya escrito un informe válido', async () => {
  await expect(
    ejecutar(generar(JSON.stringify(aprobado)) + 'process.exitCode = 7'),
  ).rejects.toThrow('código 7')
  expect(await readdir(directorio)).toEqual([])
})

test('rechaza la imposibilidad de iniciar el ejecutable', async () => {
  await expect(
    ejecutarConInforme(join(directorio, 'cypress-ausente'), [], directorio),
  ).rejects.toThrow('No se pudo iniciar Cypress')
  expect(await readdir(directorio)).toEqual([])
})

test('espera el cierre del hijo antes de propagar la cancelación', async () => {
  const hijo = new EventEmitter()
  const causa = Object.assign(new Error('cancelado'), { name: 'AbortError' })
  const salida = esperarProceso(hijo).catch(() => 'cancelado')
  hijo.emit('error', causa)
  await Promise.resolve()
  expect(await Promise.race([salida, Promise.resolve('pendiente')])).toBe(
    'pendiente',
  )
  hijo.emit('close', null, 'SIGTERM')
  await expect(salida).resolves.toBe('cancelado')
})

test.each([
  [null, 'SIGTERM', 'señal SIGTERM'],
  [null, null, 'sin código de retorno'],
  [-2147483645, null, '0x80000003'],
  [2147483651, null, '0x80000003'],
])(
  'rechaza una salida anormal con código %s y señal %s',
  async (codigo, senal, mensaje) => {
    const hijo = new EventEmitter()
    const salida = esperarProceso(hijo)
    hijo.emit('close', codigo, senal)
    await expect(salida).rejects.toThrow(mensaje)
  },
)

test('rechaza código cero sin informe', async () => {
  await expect(ejecutar('process.exitCode = 0')).rejects.toThrow(
    'informe nuevo',
  )
  expect(await readdir(directorio)).toEqual([])
})

test('rechaza código cero con un informe residual y preserva el archivo anterior', async () => {
  await writeFile(destino, previo)
  await expect(ejecutar('process.exitCode = 0')).rejects.toThrow(
    'informe nuevo',
  )
  expect(await readFile(destino, 'utf8')).toBe(previo)
  expect(await readdir(directorio)).toEqual(['cypress-results.json'])
})

test.each([
  ['JSON roto', '{', 'informe nuevo y legible'],
  ['estructura inválida', '{}', 'estructura inválida'],
  [
    'cero pruebas',
    JSON.stringify({ ...aprobado, totalPassed: 0, totalTests: 0, runs: [] }),
    'ninguna prueba',
  ],
  [
    'solo pruebas pendientes',
    JSON.stringify({
      ...aprobado,
      totalTests: 1,
      totalPassed: 0,
      totalPending: 1,
      runs: [{ tests: [{ state: 'pending' }] }],
    }),
    'ninguna prueba',
  ],
  [
    'conteos incoherentes',
    JSON.stringify({
      ...aprobado,
      totalPassed: 1,
      totalSkipped: 1,
    }),
    'conteo de pruebas incoherente',
  ],
  [
    'pruebas fallidas',
    JSON.stringify({
      ...aprobado,
      totalPassed: 1,
      totalFailed: 1,
      runs: [{ tests: [{ state: 'passed' }, { state: 'failed' }] }],
    }),
    'registra fallos',
  ],
])(
  'rechaza un informe con %s aunque el hijo termine con cero',
  async (_, informe, mensaje) => {
    await expect(ejecutar(generar(informe))).rejects.toThrow(mensaje)
    expect(await readdir(directorio)).toEqual([])
  },
)
