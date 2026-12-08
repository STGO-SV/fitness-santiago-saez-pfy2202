# Auditoría y línea base tecnológica de VitaFit

PFY2202 · Experiencia 3 · Semana 8 · Forma B · Fase 1

## Alcance académico

La actividad requiere React, el listado de entrenamientos mediante REST, el detalle mediante GraphQL y el registro y seguimiento de planes. Las instrucciones específicas piden Jest, React Testing Library, MSW para todas las integraciones, al menos 70 % en sentencias, funciones y líneas, cuatro pruebas E2E con Cypress y la publicación en GitHub. La pauta asigna el máximo del criterio de cobertura al 90 % y la guía incluye linting. VitaFit exige 90 % global en las cuatro métricas, incluidas ramas. Esta fase abarca el arranque y las verificaciones de infraestructura.

## Auditoría de Semana 7

La referencia local de Semana 7 estaba en `main`, con árbol limpio y HEAD `18e2bda9ca07a6bef45a4110587cf3bf4153464f`. El seguimiento local apuntaba a `origin/main`. El entorno local expuso Node.js 24.11.0 y npm 11.20.0. Se inspeccionaron configuración, manifiesto, lockfile, código de arranque y documentación con operaciones de lectura.

| Área                       | Semana 7                                                                                                                                                                     | Adaptación para VitaFit                                                                                                                                                         |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React, Vite y React Router | Plugin React de Vite, raíz en desarrollo, subruta en producción, `appType: 'mpa'`, exclusión de MSW Browser de la optimización y enrutamiento por hash.                      | Misma estrategia de Vite con la subruta de VitaFit. React Router queda disponible para la fase que incorpore pantallas.                                                         |
| Jest, Babel, jsdom y RTL   | Jest en ESM, transformación JSX con Babel inline, entorno jsdom con APIs web de Node, sustitución de `import.meta.env.BASE_URL` y CSS en las pruebas, Jest DOM y User Event. | Se adaptan los archivos de soporte a `tests/setup/`. Se prueba el arranque y se fija 90 % también en ramas. User Event queda disponible para interacciones futuras.             |
| Cobertura                  | Recolección de `src/**/*.{js,jsx}`, incluidos los módulos sin importar, y umbral del 90 % en sentencias, funciones y líneas.                                                 | Mismo alcance con umbral en las cuatro métricas. Sin exclusiones de JavaScript/JSX productivo. CSS y el worker generado no forman parte del conjunto de fuentes instrumentadas. |
| MSW                        | Adaptadores de navegador y Node con handlers compartidos, alcance dependiente de la base de Vite, reset y cierre en Jest, modo estricto para solicitudes inesperadas.        | Registro con URL y alcance según la base de Vite y advertencia visible si falla el inicio. Las respuestas REST y GraphQL temporales viven en la suite de integración.           |
| Cypress                    | Chrome headless, aislamiento predeterminado, servidor Vite Preview iniciado desde Node con puerto estricto y comprobación HTTP antes de ejecutar Cypress.                    | Se conserva esa secuencia y se explicita el aislamiento. El lanzador cierra Preview y guarda la salida JSON de Cypress.                                                         |
| Lint y formato             | Flat config, recomendadas de JavaScript y React, ámbitos separados para Node, navegador, Jest y Cypress, y compatibilidad con Prettier.                                      | Ámbitos ajustados a la estructura del proyecto. El lint falla si queda alguna advertencia.                                                                                      |
| Scripts                    | Desarrollo, build, preview, Jest, pruebas Node heredadas, lint, formato, MSW init, Cypress directo e interactivo, Cypress contra `dist` y calidad.                           | Se conserva un solo paso Jest con cobertura dentro de calidad y una compilación. Los scripts heredados de Node no aplican al proyecto nuevo.                                    |
| GitHub Actions y Pages     | Flujos separados de publicación y diagnóstico, Ubuntu 24.04, Node 24 y Chrome. Pages queda condicionado a la rama principal.                                                 | Se incluye un workflow de calidad en Ubuntu 24.04 y Node 24, con informes como artefactos. La base de producción queda lista para Pages.                                        |
| Exclusiones                | Git ignora dependencias, build, cobertura, resultados, capturas, archivos locales y secretos. Prettier y ESLint excluyen salidas generadas y worker.                         | Se mantienen las exclusiones aplicables y se versiona el worker generado.                                                                                                       |

### Timeouts de Cypress en Linux

Las dos ejecuciones completas locales de Semana 7 aprobaron 9/9 en Windows. El run de referencia de GitHub Actions usó Ubuntu 24.04, Node 24.22.3, Cypress 16.4.0 y Chrome 158 headless. El fallo inicial ocurrió en `cy.reload()` después de que la ficha de Cusco ya se hubiera renderizado. Las cuatro visitas que siguieron en el mismo spec también agotaron el tiempo. El spec de arranque sí completó una recarga y otros specs siguieron funcionando. En el spec de entorno, `cy.intercept()` observó cero solicitudes de ambas API aunque el flujo aprobó con MSW.

El diagnóstico D01–D06 aisló specs y casos, comparó secuencias y contempló observación opcional con CDP y una prueba con `forceHttp1`. La última corrección local sustituyó el uso inválido de `runner.temp` en el entorno del job por `RUNNER_TEMP` y `GITHUB_ENV` dentro de un paso. La publicación posterior funcionó. La causa del incidente sigue indeterminada. VitaFit conserva los límites de tiempo normales y el aislamiento. Su prueba de arranque verifica la subruta y el worker activo mediante el registro del navegador. La interacción futura entre navegación, recarga, Cypress y servicios de negocio requiere una ejecución en Linux.

## Dependencias seleccionadas

Las versiones directas se fijaron a las del lockfile de Semana 7. El lockfile de VitaFit fue resuelto por npm con la nueva raíz y su propio conjunto de dependencias. Apollo Client 4.2.8 y RxJS 7.8.2 se omitieron porque esta fase consume GraphQL mediante una solicitud HTTP de prueba y no necesita un cliente con caché ni observables. No se sustituyeron versiones directas. Node 24 es la línea común a Windows y CI.

| Dependencia                         | Versión          |
| ----------------------------------- | ---------------- |
| React y React DOM                   | 19.3.1           |
| React Router                        | 8.5.0            |
| Vite / plugin React                 | 8.3.5 / 6.1.2    |
| Jest, Babel Jest y entorno jsdom    | 30.5.2           |
| Babel Core / preset React           | 7.29.16 / 7.29.7 |
| Testing Library React / DOM         | 16.3.3 / 10.4.2  |
| Jest DOM / User Event               | 6.9.1 / 14.6.13  |
| MSW / GraphQL                       | 3.0.5 / 16.14.0  |
| Cypress                             | 16.4.0           |
| ESLint / @eslint/js                 | 10.13.0 / 10.0.1 |
| Plugins React Hooks / React Refresh | 7.1.1 / 0.5.7    |
| eslint-config-prettier / globals    | 10.1.8 / 17.13.0 |
| Prettier                            | 3.9.10           |

## Validaciones de la sesión inicial de Fase 1

| Comando o comprobación                                              | Resultado                  | Evidencia y alcance                                                                                                                                                                                                        |
| ------------------------------------------------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm ci --offline --cache <caché>`                                  | Aprobado                   | 640 paquetes. Se usó una caché temporal con las entradas npm existentes y se instaló el paquete Cypress con la descarga del binario desactivada.                                                                           |
| `npm run msw:init`                                                  | Aprobado                   | Worker generado por MSW 3.0.5 y copia idéntica en `dist/`.                                                                                                                                                                 |
| `npm run lint` y `npm run format:check`                             | Aprobado                   | ESLint arrojó cero errores y advertencias. Prettier aprobó los archivos evaluados.                                                                                                                                         |
| `npm test` dentro de `npm run test:coverage`                        | Aprobado                   | 6/6 en cuatro suites. RTL valida la vista principal y el arranque. MSW intercepta REST y GraphQL y bloquea una solicitud sin handler antes de enviarla a red.                                                              |
| `npm run test:coverage`                                             | Aprobado                   | 9/9 sentencias, 4/4 funciones y 9/9 líneas. Jest reporta 100 % en ramas porque el código actual instrumenta 0 ramas.                                                                                                       |
| Vite Dev                                                            | Parcial                    | El servidor abrió el puerto 5173 y Vite transformó HTML y JSX con base `/`. La petición HTTP local falló con `connect EACCES 127.0.0.1:5173`.                                                                              |
| `npm run build`                                                     | Aprobado                   | Recursos en la subruta esperada y worker en `dist/`. Vite advierte que el chunk JS mide 605,76 kB minificado.                                                                                                              |
| `npm exec --offline -- cypress version`                             | Aprobado                   | Paquete y binario 16.4.0. El equipo dispone de Chrome 158.0.8127.109.                                                                                                                                                      |
| `cypress verify` y ejecución directa del binario con `--smoke-test` | Bloqueado                  | La CLI obtuvo `EPERM` al intentar eliminar `binary_state.json` en la caché existente. La ejecución directa terminó con código 2147483651 sin devolver el `ping`. La ejecución del binario queda pendiente de confirmación. |
| `npm run test:e2e:preview`, invocado por calidad                    | Bloqueado                  | La compilación terminó. La comprobación HTTP del lanzador devolvió `connect EACCES 127.0.0.1:4173` antes de iniciar Cypress. Se ejecutaron 0 pruebas E2E y no se generaron capturas.                                       |
| `npm run test:quality`                                              | Parcial                    | Aprobó lint, formato, Jest, cobertura y compilación. Terminó con código 1 al intentar conectar con Vite Preview.                                                                                                           |
| `npm ci` desde una extracción independiente de Git                  | Aprobado                   | La extracción limpia instaló 640 paquetes y aprobó lint, build y 6/6 pruebas. Se ajustó el patrón de Jest para que la ruta absoluta no se interprete como parte del glob.                                                  |
| Workflow `calidad.yml`                                              | Revisión estática aprobada | Se comprobó el YAML con `js-yaml`, la estructura de eventos, job y pasos, y la expresión `always()` en `steps.if`. `actionlint` no estaba disponible. La ejecución en Actions sigue pendiente.                             |
| `git diff --check` y `git diff --cached --check`                    | Aprobado                   | Se validaron cambios de trabajo y archivos preparados para el commit.                                                                                                                                                      |

La caché inicial de esta sesión devolvió `ENOTCACHED` para `zod-validation-error`. La recuperación usó los tarballs existentes con los metadatos HTTP de npm. Se mantuvieron las versiones y los hashes de integridad del lockfile. La salida de calidad se conserva en `test-results/calidad.log`. Jest conserva `coverage/jest-results.json`, `coverage/coverage-summary.json` y el informe HTML.

El análisis de `steps.if` se basó en las reglas de expresiones de GitHub Actions. [GitHub Docs](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#context-availability)

## Validación posterior en la terminal de Windows

El 8 de diciembre de 2026, Santiago ejecutó las verificaciones sobre `4c4bd639a1022fa3aeeb3a726d0b2a6a7dbca536` con el árbol limpio. Esta sesión comprobó los informes JSON generados por esas ejecuciones.

| Comando                    | Resultado | Evidencia                                                                                                                  |
| -------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------- |
| `cypress verify`           | Aprobado  | Confirmado por Santiago en la caché local. Paquete y binario 16.4.0, Electron 43.8.4 y Node integrado 24.22.1.             |
| `npm run test:e2e:preview` | Aprobado  | Santiago informó 1/1 contra Vite Preview.                                                                                  |
| `npm run test:quality`     | Aprobado  | Santiago informó la aprobación del script integrado. Los informes locales registran 6/6 pruebas Jest y 1/1 prueba Cypress. |

`test-results/cypress-results.json` registra la ejecución de `arranque.cy.js` en Chrome 158.0.8127.109. La prueba comprobó que VitaFit se renderiza con el service worker activo en la subruta de producción. El informe más reciente de Jest confirma 9/9 sentencias, 4/4 funciones, 9/9 líneas y 0 ramas instrumentables. El smoke de infraestructura queda fuera del recuento de los cuatro flujos E2E académicos.

## Independencia y estado remoto

El código, la configuración y las pruebas se auditaron para detectar referencias turísticas heredadas. Las referencias a Semana 7 aparecen en este documento. Git excluye dependencias instaladas, archivos de entorno, salidas de build, informes de ejecución y capturas. La revisión final de Semana 7 confirmó `main`, el mismo HEAD y un árbol limpio.

`git ls-remote` y `git clone` fallaron inicialmente con `Could not resolve host: github.com`. Se inicializó VitaFit en un repositorio independiente en `main` y se configuró el `origin` autorizado. Santiago informó que `git ls-remote origin` no mostró referencias. Fase 1B autorizó publicar `main` en el repositorio indicado. Codex intentó comprobar las referencias nuevamente en Fase 1B.1 y recibió el mismo fallo de DNS. La publicación y la primera ejecución de GitHub Actions quedan pendientes de las comprobaciones previas y de la conectividad.

## Fase 1B.1

### Comparación de árboles Git

Al iniciar la fase correctiva, Codex verificó `main`, el árbol de trabajo limpio, el `origin` autorizado y el commit `b3a878b2e6c8de8fb66832d407bcd5df0cdd6972`. Ese commit modificó únicamente esta auditoría. La inspección detectó que la extracción original y el cierre inicial tenían árboles distintos.

Git reconoció `57022f694e8865e44b08b0f1805e39c7290d0462` como un objeto `tree`. La comparación con `e62132beb5350291c4eb7a12e8c3b94e352c4546` mediante `git diff --stat`, `git diff --name-status` y `git diff` dio un único archivo modificado, `docs/01-auditoria-y-linea-base.md`, con 31 líneas agregadas y ninguna eliminada. El diff añade los resultados de validación y el estado remoto. La diferencia es documental. Las categorías productiva, configuración, dependencias y pruebas registraron cero cambios entre ambos árboles.

### Scripts de instalación

Codex contrastó los manifiestos instalados con el lockfile y verificó el SHA-512 de cada tarball recuperado de la caché de npm contra su campo `integrity`. Ambos tarballs del registro npm coincidieron con el lockfile.

| Paquete                 | Procedencia y cadena                                                                                                                                                | Script y decisión                                                                                                                                                                                                                                                                                                |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cypress@16.4.0`        | Dependencia directa de desarrollo. Registro npm, repositorio `cypress-io/cypress`.                                                                                  | `postinstall: node dist/index.js --exec install`. Instala el binario separado que necesita una instalación limpia. Se aprueba esa versión exacta.                                                                                                                                                                |
| `@parcel/watcher@2.6.0` | Dependencia de desarrollo transitiva. Registro npm, repositorio `parcel-bundler/watcher`. La cadena incluye `jest → @jest/core → jest-haste-map → @parcel/watcher`. | `install: node scripts/build-from-source.js`. El script invoca `node-gyp rebuild` solo si se pide compilar desde fuente. Windows x64 cargó el binario opcional precompilado y el lockfile incluye el equivalente Linux x64 glibc. Se deniega el script porque esta configuración usa los binarios precompilados. |

Se consultó la ayuda de npm 11.20.0 y sus instrucciones locales. `npm install-scripts approve cypress@16.4.0 --allow-scripts-pin` deja una aprobación por versión y `npm install-scripts deny @parcel/watcher@2.6.0` deja una denegación por nombre, que es la sintaxis de npm para bloquear ese paquete. Ambas entradas se registraron en `package.json`. `npm install-scripts ls` informó que no quedan scripts sin revisar. El lockfile conservó su SHA-256 `4F0DF11AD4B0F48C7B02B588606AF7590CAD3E558D96E5A322ED2157E4B6C2E8`. Las versiones de npm y de las dependencias se conservaron. [Documentación de npm](https://docs.npmjs.com/cli/commands/npm-install-scripts/)

### Compatibilidad de GitHub Actions

Codex revisó estáticamente `calidad.yml` con `js-yaml` y comprobó los pasos, el alcance de las variables y la condición `always()`. El job selecciona Node 24 en Ubuntu 24.04 y ahora registra el Node y npm efectivos antes de `npm ci`. `CYPRESS_INSTALL_BINARY=0` se aplica solo a ese paso. El siguiente instala y verifica el binario de la versión local de Cypress y registra su versión y la de Chrome, incluido en la imagen. `setup-node` conserva la caché de npm. El binario de Cypress usa la caché del runner durante el job. [Imagen de Ubuntu](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md) · [setup-node](https://github.com/actions/setup-node#caching-global-packages-data) · [Cypress en CI](https://docs.cypress.io/app/continuous-integration/overview)

El script de calidad encadena los comandos con `&&`. El lanzador devuelve un código distinto de cero si Cypress falla o no ejecuta pruebas. El paso de artefactos se evalúa con `always()` y recoge cobertura, resultados y capturas disponibles. La revisión del workflow es estática y su ejecución en GitHub Actions sigue pendiente. [Contextos de GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#context-availability)

### Validaciones de la fase correctiva

Con la política aplicada, Codex aprobó ESLint, Prettier, las 6/6 pruebas Jest y la compilación. La cobertura fue 9/9 sentencias, 4/4 funciones y 9/9 líneas, con 0 ramas instrumentables. Vite volvió a advertir por el chunk JS de 605,76 kB. La validación de Cypress en Windows registrada arriba fue ejecutada por Santiago sobre la línea base. La instalación en caché independiente y la calidad integrada del commit correctivo se comprueban desde una extracción Git separada.

### Cierre de infraestructura

Santiago confirmó la publicación de `2d326eac9bee17d89e7d059b91c67ba2b5b2c6b6` en `main`, la coincidencia con el remoto y una ejecución satisfactoria de GitHub Actions en Linux. En Windows, ejecutó la extracción de ese commit con cachés nuevas. Codex comprobó los logs de `npm ci`, la descarga y verificación de Cypress 16.4.0 y el estado de `allowScripts`, sin scripts pendientes.

Los informes de esa extracción confirman ESLint, Prettier y la compilación aprobados, 6/6 pruebas de Jest y 1/1 de Cypress en Chrome 158.0.8127.109. La calidad integrada quedó aprobada. Codex conservó copias de los informes originales en `test-results/fase-2/infraestructura/`, excluido de Git. La instalación notificó 22 entradas de vulnerabilidades. Su alcance se examina en la [auditoría de dependencias](02-auditoria-de-seguridad.md).

## Propuesta para Fase 2

1. Definir identificadores estables y un conjunto de entrenamientos de prueba.
2. Implementar el listado REST con título, duración y categoría.
3. Implementar la consulta GraphQL por ID con ejercicios, repeticiones y calorías. Verificar también IDs inexistentes y respuestas con errores.
4. Compartir los handlers definitivos entre navegador y Jest. Añadir pruebas observables para la lista, el detalle y los estados de carga, error y ausencia de datos.
