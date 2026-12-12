import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rename, rm } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import { specsEsperados } from './alcance-e2e.js'

export const variableInforme = 'VITAFIT_E2E_REPORT'

export function esperarProceso(hijo) {
  return new Promise((resolver, rechazar) => {
    let error
    hijo.once('error', (cause) => {
      const mensaje =
        cause.name === 'AbortError'
          ? 'Se canceló el proceso de Cypress.'
          : 'No se pudo iniciar Cypress.'
      error = new Error(mensaje, { cause })
    })
    hijo.once('close', (codigo, senal) => {
      if (error) {
        rechazar(error)
        return
      }
      if (codigo === 0 && !senal) {
        resolver()
        return
      }
      const motivo = senal
        ? `señal ${senal}`
        : Number.isInteger(codigo)
          ? `código ${codigo} (0x${(codigo >>> 0).toString(16).toUpperCase()})`
          : 'sin código de retorno'
      rechazar(new Error(`Cypress terminó con ${motivo}.`))
    })
  })
}

async function leerInforme(ruta, esperados) {
  let informe
  try {
    informe = JSON.parse(await readFile(ruta, 'utf8'))
  } catch (cause) {
    throw new Error('Cypress no generó un informe nuevo y legible.', { cause })
  }

  const {
    totalTests,
    totalPassed,
    totalFailed,
    totalPending,
    totalSkipped,
    runs,
  } = informe ?? {}
  const conteos = [totalPassed, totalFailed, totalPending, totalSkipped]
  const estados = ['passed', 'failed', 'pending', 'skipped']
  if (
    !conteos.every((valor) => Number.isSafeInteger(valor) && valor >= 0) ||
    totalTests !== conteos.reduce((suma, valor) => suma + valor, 0) ||
    !Array.isArray(runs) ||
    runs.some((run) => !Array.isArray(run?.tests))
  ) {
    throw new Error('El informe de Cypress tiene una estructura inválida.')
  }
  const pruebas = runs.flatMap((run) => run.tests)
  if (
    totalFailed ||
    runs.some((run) => run.error) ||
    pruebas.some((prueba) => prueba?.state === 'failed')
  ) {
    throw new Error('El informe de Cypress registra fallos.')
  }
  if (
    pruebas.length !== totalTests ||
    estados.some(
      (estado, indice) =>
        pruebas.filter((prueba) => prueba?.state === estado).length !==
        conteos[indice],
    )
  ) {
    throw new Error(
      'El informe de Cypress tiene un conteo de pruebas incoherente.',
    )
  }
  if (!totalPassed)
    throw new Error('Cypress no ejecutó ninguna prueba aprobada.')
  if (totalPending || totalSkipped)
    throw new Error(
      'El informe de Cypress registra pruebas pendientes u omitidas.',
    )

  const faltantes = new Map(esperados)
  for (const run of runs) {
    const relativa = run.spec?.relative
    const spec =
      typeof relativa === 'string' ? relativa.replaceAll('\\', '/') : undefined
    if (!faltantes.has(spec))
      throw new Error(`Spec duplicado o inesperado: ${spec ?? '(sin ruta)'}.`)
    const casos = faltantes.get(spec)
    if (run.tests.length !== casos)
      throw new Error(
        `Recuento del spec ${spec}: se esperaban ${casos}, se registraron ${run.tests.length}.`,
      )
    const { tests, passes, failures, pending, skipped } = run.stats ?? {}
    if (
      tests !== casos ||
      passes !== casos ||
      failures !== 0 ||
      pending !== 0 ||
      skipped !== 0
    )
      throw new Error(`Estadísticas incoherentes en el spec ${spec}.`)
    const titulos = run.tests.map((prueba) => prueba.title)
    if (
      titulos.some(
        (titulo) =>
          !Array.isArray(titulo) ||
          titulo.length === 0 ||
          titulo.some((parte) => typeof parte !== 'string' || !parte.trim()),
      ) ||
      new Set(titulos.map((titulo) => JSON.stringify(titulo))).size !== casos
    )
      throw new Error(
        `Casos sin título válido o duplicados en el spec ${spec}.`,
      )
    faltantes.delete(spec)
  }
  if (faltantes.size)
    throw new Error(
      `Specs esperados sin ejecutar: ${[...faltantes.keys()].join(', ')}.`,
    )
  return informe
}

export async function ejecutarConInforme(
  ejecutable,
  argumentos,
  directorio,
  { signal, spec } = {},
) {
  const esperados = specsEsperados(spec)
  const modo = spec ? 'diagnostico' : 'regresion'
  const destino = resolve(directorio)
  await mkdir(destino, { recursive: true })
  const temporal = await mkdtemp(join(destino, 'cypress-'))
  const ruta = join(temporal, 'cypress-results.json')
  try {
    const hijo = spawn(ejecutable, argumentos, {
      stdio: ['ignore', 'inherit', 'inherit'],
      env: { ...process.env, [variableInforme]: ruta },
      signal,
    })
    await esperarProceso(hijo)
    const informe = await leerInforme(ruta, esperados)
    const archivo = spec ? 'cypress-diagnostico.json' : 'cypress-results.json'
    await rename(ruta, join(destino, archivo))
    return informe
  } catch (error) {
    const evidencia = join(
      destino,
      `${basename(temporal)}-${modo}-fallida.json`,
    )
    try {
      await rename(ruta, evidencia)
      console.error(`Informe Cypress no acreditado conservado en ${evidencia}.`)
    } catch (causa) {
      if (causa.code !== 'ENOENT')
        console.error(
          'No se pudo conservar el informe Cypress no acreditado.',
          causa,
        )
    }
    throw error
  } finally {
    await rm(temporal, { recursive: true, force: true })
  }
}
