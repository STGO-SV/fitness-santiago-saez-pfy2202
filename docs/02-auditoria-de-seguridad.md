# Auditoría de dependencias

PFY2202 · VitaFit · Fase 2

## Evidencia inicial de Fase 2

La instalación independiente del commit `2d326eac9bee17d89e7d059b91c67ba2b5b2c6b6` informó 22 entradas de paquetes afectados. El resumen de npm agrupó 20 moderadas, una alta y una crítica. Un paquete puede tener varios avisos y aparecer una sola vez con su máxima severidad.

Se ejecutaron `npm audit --json` y `npm audit --omit=dev --json` con `--fetch-retries=0`. Ambas consultas terminaron con código 1 y `ENOTFOUND registry.npmjs.org`. Los JSON y stderr originales se conservaron en `test-results/fase-2/`. Para el análisis se leyeron las 58 entradas `security-advisory` de la caché independiente de npm de la instalación de Santiago, se contrastaron sus rangos con el lockfile y se verificaron los avisos de origen en GitHub Advisory Database. Hubo 49 coincidencias, incluidos avisos derivados, en 22 nombres de paquetes. La recuperación desde caché aporta evidencia fechada, con alcance distinto de una consulta nueva al registro. [Documentación de npm](https://docs.npmjs.com/cli/v11/commands/npm-audit/)

## Avisos de origen antes de las mitigaciones

Los informes del registro ejecutados por Santiago en Windows el 8 de diciembre de 2026 confirmaron el recuento. El informe completo contiene 22 entradas por paquete, con 20 moderadas, una alta y una crítica. El informe con `--omit=dev` contiene una sola entrada alta, `react-router@8.5.0`, que agrupa dos avisos. `cross-spawn@7.0.6` aparece únicamente en el informe completo. Los originales se conservan como `test-results/fase-2/npm-audit-windows.json` y `test-results/fase-2/npm-audit-produccion-windows.json`.

| Paquete y versión instalada  | Ámbito y cadena representativa                                                        | Condición y exposición evaluada                                                                                                                                                                           | Aviso y primera versión corregida pertinente                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `cross-spawn@7.0.6`          | Transitiva de desarrollo por ESLint, Cypress vía `execa` y herramientas de cobertura. | Crítica. Requiere que una herramienta de Node en Windows ejecute un archivo por lotes con entradas de comando controladas por un tercero. La aplicación estática no llama a procesos del sistema.         | [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m), 7.1.0.                         |
| `cross-spawn@7.0.6`          | Misma cadena de desarrollo.                                                           | Alta. El manejo de argumentos en procesos de Windows requiere entrada no confiable en el comando de una herramienta. VitaFit pasa parámetros fijos a las herramientas de esta fase.                       | [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh), 7.1.0.                         |
| `cross-spawn@7.0.6`          | Misma cadena de desarrollo.                                                           | Alta. Afecta el procesamiento de un comando de Windows no confiable. El código de VitaFit no ejecuta comandos recibidos por HTTP ni desde el navegador.                                                   | [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f), 7.1.1.                         |
| `react-router@8.5.0`         | Directa de producción instalada.                                                      | Alta. Requiere renderizado de documentos en un servidor con React Router. El sitio se compila como aplicación estática y no importa React Router en esta fase.                                            | [GHSA-2rq8-3rm6-2w8f](https://github.com/advisories/GHSA-2rq8-3rm6-2w8f), 8.5.1.                         |
| `react-router@8.5.0`         | Directa de producción instalada.                                                      | Alta. Requiere que el código afectado deserialice contenido no confiable con el mecanismo de transporte de React Router. El proyecto no usa ese transporte ni incorpora el router al paquete distribuido. | [GHSA-qhgm-jj2j-75wj](https://github.com/advisories/GHSA-qhgm-jj2j-75wj), 8.5.1.                         |
| `glob@13.0.7`                | Transitiva de desarrollo por Jest y sus informes.                                     | Moderada. El problema depende de patrones de exclusión no confiables. La configuración de Jest usa patrones del repositorio.                                                                              | [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c), 14.0.6.                        |
| `glob@10.5.0` y `13.0.7`     | Transitiva de desarrollo por Jest y `test-exclude`.                                   | Moderada. Puede afectar exclusiones absolutas en raíces de búsqueda con llaves. Importa para las herramientas de archivos, fuera del paquete del navegador.                                               | [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g), 14.0.6.                        |
| `glob@10.5.0`                | Transitiva de desarrollo por `babel-plugin-istanbul → test-exclude`.                  | Moderada. Afecta la interrupción del recorrido de archivos. El `AbortSignal` de los servicios se aplica a `fetch`.                                                                                        | [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), 13.0.7 en el rango pertinente. |
| `minimatch@9.0.9` y `10.2.6` | Transitiva de desarrollo por ESLint, `@eslint/config-array`, `glob` y `test-exclude`. | Moderada. Depende del uso de escape sobre entradas no confiables. VitaFit no procesa patrones de archivos tomados del usuario.                                                                            | [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4), 11.0.8.                        |
| `minimatch@9.0.9` y `10.2.6` | Mismas cadenas de desarrollo.                                                         | Moderada. La amplificación depende de procesar ciertos patrones no confiables con opciones afectadas.                                                                                                     | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), 11.0.1.                        |

### Entradas moderadas derivadas

npm propagó la severidad de las dependencias afectadas a los siguientes paquetes. Los avisos y versiones de corrección pertinentes son los de `glob` y `minimatch` de la tabla anterior. Una actualización compatible exige verificar también los rangos de sus dependientes.

| Cadena de desarrollo                                                                             | Paquetes y versiones instaladas                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cobertura de Jest → `babel-plugin-istanbul → test-exclude → glob / minimatch`                    | `babel-plugin-istanbul@8.0.0`, `test-exclude@7.0.2`.                                                                                                                                                                                                                                                                                                      |
| ESLint y configuración → `minimatch`                                                             | `eslint@10.13.0`, `@eslint/config-array@0.23.5`. ESLint es directo.                                                                                                                                                                                                                                                                                       |
| Jest, Babel Jest y globals → configuración, ejecución, informes y cobertura → `glob / minimatch` | `jest@30.5.2`, `babel-jest@30.5.2` directos. `@jest/globals@30.5.2`, `@jest/core@30.5.2`, `@jest/expect@30.5.2`, `@jest/reporters@30.5.2`, `@jest/transform@30.5.2`, `jest-circus@30.5.2`, `jest-cli@30.5.2`, `jest-config@30.5.2`, `jest-resolve-dependencies@30.5.2`, `jest-runner@30.5.2`, `jest-runtime@30.5.2` y `jest-snapshot@30.5.2` transitivos. |
| `glob → minimatch`                                                                               | `glob@13.0.7` y `glob@10.5.0`, transitivos y con avisos propios en la tabla anterior.                                                                                                                                                                                                                                                                     |

## Evaluación inicial de exposición

No se identificó exposición efectiva de los avisos críticos o altos en el código distribuido de VitaFit en esta fase. Para `cross-spawn` el riesgo pertenece a herramientas locales de Windows, especialmente si se les pasan comandos o argumentos de origen no confiable. Para React Router la mitigación inmediata es mantenerlo fuera de la aplicación hasta revisar su versión. Antes de incorporar navegación conviene validar el salto a 8.5.1 o superior. Con autorización posterior, verificar si los rangos de las herramientas permiten resolver `cross-spawn` a 7.1.1 o superior y si los dependientes de `glob` y `minimatch` admiten las versiones corregidas de la tabla. Se conservaron manifiesto, lockfile y versiones instaladas.

npm propone React Router 8.5.3 y ESLint 10.16.0 como candidatos para las entradas respectivas. También propone retroceder a Jest 30.4.2 y Babel Jest 30.4.1, opciones que marca como incompatibles con los rangos actuales. Son candidatos de resolución que requieren validación propia. La prioridad antes de incorporar navegación es revisar la actualización acotada de React Router, repetir ambas auditorías y ejecutar la suite de calidad.

## Cierre de las mitigaciones

Santiago aplicó consecutivamente las intervenciones desde PowerShell el 9 de diciembre de 2026. Se compararon el manifiesto, el lockfile y las versiones efectivamente instaladas. El manifiesto cambió dos dependencias directas y el lockfile cambió la entrada raíz y siete entradas de paquetes. `cross-spawn` se resolvió como dependencia transitiva mediante npm.

| Paquete                                                  | Antes   | Después                                           |
| -------------------------------------------------------- | ------- | ------------------------------------------------- |
| React Router                                             | 8.5.0   | 8.5.3                                             |
| `cross-spawn`                                            | 7.0.6   | 7.1.2                                             |
| ESLint                                                   | 10.13.0 | 10.16.0                                           |
| `@eslint/config-array`                                   | 0.23.5  | 0.23.7                                            |
| `minimatch` resuelto por ESLint y `@eslint/config-array` | 10.2.6  | 11.0.12 en dos rutas del lockfile                 |
| `@isaacs/nonrecursive-glob-match`                        | Ausente | 1.1.0, transitiva de desarrollo de `minimatch` 11 |
| Jest y Babel Jest                                        | 30.5.2  | 30.5.2                                            |
| Cypress                                                  | 16.4.0  | 16.4.0                                            |

La política `allowScripts` mantiene la aprobación de `cypress@16.4.0` y la denegación de `@parcel/watcher`. `npm install-scripts ls` informó cero scripts pendientes. Se contrastaron 643 paquetes instalados con el lockfile. Las 56 entradas opcionales ausentes permanecen declaradas para las plataformas que las admiten.

| Auditoría                    | Moderadas | Altas | Críticas | Total | Evidencia                                               |
| ---------------------------- | --------- | ----- | -------- | ----- | ------------------------------------------------------- |
| Completa inicial             | 20        | 1     | 1        | 22    | Informe inicial de Windows                              |
| Completa tras React Router   | 20        | 0     | 1        | 21    | Resumen de la instalación de npm informado por Santiago |
| Completa tras `cross-spawn`  | 20        | 0     | 0        | 20    | `audit-tras-cross-spawn.json`                           |
| Completa tras ESLint         | 18        | 0     | 0        | 18    | `audit-final.json`                                      |
| Producción tras React Router | 0         | 0     | 0        | 0     | `audit-produccion-tras-router.json`                     |
| Producción definitiva        | 0         | 0     | 0        | 0     | `audit-produccion-final.json`                           |

Los originales se conservan en `test-results/fase-2b-1/`, ruta excluida de Git. Se leyeron los cuatro JSON y se comprobaron sus SHA-256.

| Informe                             | SHA-256                                                            |
| ----------------------------------- | ------------------------------------------------------------------ |
| `audit-produccion-tras-router.json` | `bd1000ba2a7566a2e1ddb452e6979a2b31192ccb9c050e32033555aefe8f1bf2` |
| `audit-tras-cross-spawn.json`       | `dabe33944cab30e264d9bc33b9948e33dace7ed8ab6b91eaea6c0371e5927f93` |
| `audit-final.json`                  | `0dda915b359b6f4e969859d4cecc1fe6b4781ea0525950f02169aa049400e3a5` |
| `audit-produccion-final.json`       | `4c3403f0077fc82f33022d7b326785cdcacc73ce5222a052c509a0d9237041ec` |

### Riesgo residual aceptado

La comparación final con el informe posterior a `cross-spawn` eliminó exactamente las entradas de ESLint y `@eslint/config-array`, sin entradas nuevas. Quedaron cinco avisos de origen ya registrados en la tabla histórica. `glob` 13.0.7 y 10.5.0 conservan GHSA-3g3m-2fjr-6pw4, GHSA-qxr8-q827-836c y GHSA-c6wh-w8c3-cv3g. `minimatch` 10.2.6 y 9.0.9 conservan GHSA-g3hv-75wg-m249 y GHSA-c859-jr93-m5j4. Los avisos se aplican a distintas instancias según sus rangos.

Las 16 entradas propagadas pertenecen a las cadenas de desarrollo de Jest, sus subpaquetes y Babel Jest. Las ramas principales pasan por configuración, runtime e informes de Jest hacia `glob`, y por `babel-jest`, `@jest/transform`, `babel-plugin-istanbul` y `test-exclude` hacia `glob` y `minimatch`. Se acepta el riesgo temporalmente porque los hallazgos se limitan a esas herramientas, la revisión de la arquitectura actual no identificó una ruta de exposición efectiva y npm informó cero hallazgos de producción. Las opciones de remediación evaluadas requieren romper rangos existentes o degradar herramientas validadas.

La evaluación se limita al lockfile, a los avisos disponibles y a la arquitectura y comandos examinados en esta fase. El resultado de npm puede variar con nuevos avisos, dependencias o vías de entrada en las herramientas. La [auditoría final](11-auditoria-final-y-entrega.md) contrasta esta línea base con el último resumen del runner Linux.

### Regresión, reproducibilidad y publicación

Santiago informó la aprobación de calidad integrada en Windows tras las tres intervenciones. Se comprobaron los resultados originales de **38/38 en siete suites de Jest**, **1/1 en Cypress** y **100 %** en las cuatro métricas de cobertura. También se ejecutaron `git diff --check`, `npm ls --all --json` y la revisión de la política de scripts. La validación independiente corresponde a `git archive HEAD` del cierre documental. La publicación quedó condicionada a esa comprobación. La consulta al remoto devolvió un error de DNS durante esa fase. Los resultados Linux definitivos se documentan en el [informe de integración continua](10-integridad-e2e-e-integracion-continua.md).

### Confirmación posterior del cierre

Santiago confirmó la publicación de `3bf98cab728f72f55f535db839a3bae83f0c6db1`. Los informes de la extracción independiente registran `npm ci=0`, `install-scripts=0` y `test:quality=0`. El SHA-256 del lockfile coincide antes y después de instalar: `5030e58e9c53ba82d4dc98774145206d401d59f96ce8e62dc8d607349468ceb5`. La calidad integrada verificó 38/38 Jest y 1/1 Cypress en Chrome. La consulta de Fase 3A a GitHub volvió a fallar por DNS y el workflow de ese commit sigue pendiente de verificación independiente.
