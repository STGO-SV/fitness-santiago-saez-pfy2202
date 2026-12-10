import { readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { build } from 'vite'

function identificar(id) {
  const ruta = id.replaceAll('\\', '/')
  const paquetes = [...ruta.matchAll(/\/node_modules\/((?:@[^/]+\/)?[^/]+)/g)]
  if (!paquetes.length) {
    return {
      paquete: ruta.includes('/src/') ? 'VitaFit' : 'Virtual/configuración',
    }
  }
  const coincidencia = paquetes.at(-1)
  const raiz = ruta.slice(0, coincidencia.index + coincidencia[0].length)
  try {
    const { version } = JSON.parse(
      readFileSync(join(raiz, 'package.json'), 'utf8'),
    )
    return {
      paquete: coincidencia[1],
      version,
      raiz: relative(process.cwd(), raiz),
    }
  } catch {
    return { paquete: coincidencia[1], raiz: relative(process.cwd(), raiz) }
  }
}

const archivos = []
const modulos = []
const compilacion = await build({
  configFile: fileURLToPath(new URL('../vite.config.js', import.meta.url)),
  logLevel: 'warn',
  build: { write: false },
})
for (const resultado of Array.isArray(compilacion)
  ? compilacion
  : [compilacion]) {
  for (const archivo of resultado.output) {
    if (archivo.type === 'chunk') {
      archivos.push({
        nombre: archivo.fileName,
        bytes: Buffer.byteLength(archivo.code),
        gzip: gzipSync(archivo.code).length,
      })
      for (const [id, modulo] of Object.entries(archivo.modules)) {
        modulos.push({
          ...identificar(id),
          id: relative(process.cwd(), id),
          chunk: archivo.fileName,
          bytesRenderizados: modulo.renderedLength,
        })
      }
    } else if (archivo.fileName.endsWith('.css')) {
      const bytes = Buffer.from(archivo.source)
      archivos.push({
        nombre: archivo.fileName,
        bytes: bytes.length,
        gzip: gzipSync(bytes).length,
      })
    }
  }
}

const paquetes = Map.groupBy(modulos, ({ paquete }) => paquete)
const resumen = [...paquetes]
  .map(([paquete, entradas]) => ({
    paquete,
    modulos: entradas.length,
    bytesRenderizados: entradas.reduce(
      (total, modulo) => total + modulo.bytesRenderizados,
      0,
    ),
    instalaciones: [
      ...new Set(
        entradas
          .map(({ version, raiz }) => version && version + ' @ ' + raiz)
          .filter(Boolean),
      ),
    ],
  }))
  .sort((a, b) => b.bytesRenderizados - a.bytesRenderizados)

console.log(JSON.stringify({ archivos, paquetes: resumen, modulos }, null, 2))
