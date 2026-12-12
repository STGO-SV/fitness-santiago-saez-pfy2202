import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { rutaProduccion } from '../ruta-produccion.js'

const raiz = process.argv[2] ?? 'dist'
const publicos = [
  'index.html',
  'favicon.svg',
  'vitafit-movimiento.svg',
  'mockServiceWorker.js',
]
const nombresEsperados = new Set([...publicos, 'assets'])
const entradas = readdirSync(raiz, { withFileTypes: true })
if (
  entradas.length !== nombresEsperados.size ||
  entradas.some(
    (entrada) =>
      !nombresEsperados.has(entrada.name) ||
      !(entrada.name === 'assets' ? entrada.isDirectory() : entrada.isFile()),
  )
) {
  throw new Error(
    'dist debe contener únicamente los archivos públicos y assets de producción.',
  )
}

const assets = readdirSync(join(raiz, 'assets'), { withFileTypes: true })
if (
  assets.some(
    (asset) => !asset.isFile() || !/^[\w-]+\.(js|css)$/.test(asset.name),
  )
) {
  throw new Error('dist/assets contiene un archivo ajeno al empaquetado C01.')
}

const contenido = new Map(
  [...publicos, ...assets.map(({ name }) => 'assets/' + name)].map((nombre) => [
    nombre,
    readFileSync(join(raiz, nombre), 'utf8'),
  ]),
)
if ([...contenido.values()].some((archivo) => !archivo.trim())) {
  throw new Error('El artefacto contiene un archivo vacío.')
}

const html = contenido.get('index.html')
const referencias = [...html.matchAll(/\b(?:src|href)="([^"]+)"/g)].map(
  ([, url]) => {
    if (
      !url.startsWith(rutaProduccion) ||
      !contenido.has(url.slice(rutaProduccion.length))
    ) {
      throw new Error(
        `Recurso fuera de la subruta productiva o inexistente: ${url}`,
      )
    }
    return url.slice(rutaProduccion.length)
  },
)
if (
  !referencias.includes('favicon.svg') ||
  !referencias.some((url) => url.endsWith('.js')) ||
  !referencias.some((url) => url.endsWith('.css')) ||
  assets.some(({ name }) => !referencias.includes('assets/' + name))
) {
  throw new Error(
    'index.html debe enlazar los recursos compilados y el icono del sitio.',
  )
}

console.log(`Artefacto de Pages verificado en ${rutaProduccion}.`)
