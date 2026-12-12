# Integridad E2E e integración continua

PFY2202 · Semana 8 · Forma B · Fase 5

Referencia `7e58fce`. La calidad integrada de Fase 4C en Windows acreditó **128/128 Jest en 16 suites, 9/9 Cypress en cuatro specs y 100 % de cobertura**. Se conserva C01 y el paralelismo de Jest. El código funcional y los nueve recorridos Cypress permanecen intactos.

## Inventario E2E

| Spec       | Casos | Recorridos                                                                                                                     |
| ---------- | ----: | ------------------------------------------------------------------------------------------------------------------------------ |
| `arranque` |     1 | Inicio en producción, registro y scope del service worker bajo la subruta.                                                     |
| `catalogo` |     2 | Catálogo REST, filtros, búsqueda, restablecimiento y conservación al volver desde Inicio y el menú móvil.                      |
| `detalle`  |     2 | Ficha GraphQL y ejercicios, retorno con los cuatro filtros, acceso directo, recarga e ID inexistente.                          |
| `plan`     |     4 | Incorporación sin duplicados, cumplimiento, reversión, eliminación confirmada, persistencia y recuperación con consentimiento. |
| **Total**  | **9** | **Cuatro specs en Chrome contra Vite Preview y MSW real.**                                                                     |

## Criterios de aceptación

La matriz de rutas y recuentos reside en `scripts/alcance-e2e.js`. El lanzador completo deja que Cypress descubra todos los specs y contrasta el informe con la matriz. Un spec nuevo requiere actualizar esa matriz. La validación comprueba el código de salida y el informe generado por `after:run` dentro del directorio único de la ejecución. Exige rutas relativas válidas, presentes una sola vez, recuentos globales y por spec coherentes, casos con títulos únicos dentro de cada spec y cero fallos, pendientes u omitidos. Se aceptan los separadores de ruta de Windows y Linux.

El modo explícito `--spec cypress/e2e/plan.cy.js` valida un solo spec conocido. Escribe `test-results/cypress-diagnostico.json`. La regresión completa es la única que publica `test-results/cypress-results.json`. Si existe un informe y el proceso o la validación falla, se conserva en un archivo único `cypress-*-regresion-fallida.json` o `cypress-*-diagnostico-fallida.json`. Los informes acreditados anteriores permanecen intactos.

Se añadieron **nueve casos Jest de infraestructura**. Cubren spec ausente, duplicado o inesperado, recuento incompleto, estadísticas incompatibles, caso duplicado, un caso omitido o pendiente con aprobaciones en el mismo informe y el aislamiento de un diagnóstico parcial. Se adaptó el caso de publicación válida al formato completo y se conservaron las pruebas de archivos residuales, códigos, señales, cancelación y limpieza. El hijo de prueba sigue usando la configuración real de Cypress con `defineConfig` simulado para evitar cargar su CLI en Jest.

## Workflow y diagnóstico

`calidad.yml` conserva `ubuntu-24.04`, `contents: read` y acciones sin persistir credenciales. Registra Node, npm, Chrome, Cypress, CPU, memoria y espacio disponible. Instala con `npm ci`, verifica el binario del Cypress fijado por el lockfile y usa Bash explícito para que los comandos fallidos propaguen su código a través de `tee`. Ejecuta la calidad integrada en modo completo y comprueba la presencia de sus informes. El artefacto `calidad-vitafit` conserva informes, logs y capturas o vídeos disponibles incluso si el job falla. El workflow solo ejecuta calidad y genera artefactos diagnósticos.

La salida registra la URL de Preview, el alcance de Cypress y el cierre del servidor. Un fallo antes de que Preview esté disponible apunta al arranque. Después de ese punto, la salida de Cypress y las capturas pueden identificar el spec, el caso, el error de navegación y la URL cuando estén disponibles. El spec de arranque verifica el registro y el scope de MSW. Un error de publicación o validación queda diferenciado y conserva el JSON crudo si se escribió. Si Cypress termina antes de `after:run`, se conserva la salida disponible sin acreditar la ejecución.

## Validación

| Comprobación                                       | Resultado                                                                                                                                                                                                                                                                                                       |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lanzador aislado en Windows                        | **27/27** en una suite, incluidas las nueve incorporaciones. El validador también aceptó la estructura de un informe real de 4C, reproducido mediante un hijo controlado.                                                                                                                                       |
| ESLint, Prettier, compilación y `git diff --check` | Aprobados.                                                                                                                                                                                                                                                                                                      |
| Regresión esperada                                 | 137 Jest en 16 suites, 110 funcionales y 27 de infraestructura. Cypress conserva 9 casos en cuatro specs.                                                                                                                                                                                                       |
| Calidad integrada Windows y cobertura              | La revisión automática interrumpió `npm.cmd run test:quality` durante las pruebas por un contacto con un destino externo de Application Insights. El componente de origen no quedó identificado. No se generaron informes nuevos de Jest ni de Cypress. Las cifras de cobertura y Cypress de 4C son históricas. |
| Workflow                                           | Revisión local dirigida de la estructura de Actions, eventos, permisos, entradas de acciones y contextos. La única condición es `always()` a nivel de paso. Bash explícito aporta `pipefail` en el runner. `actionlint` no estaba disponible y Git Bash local no pudo iniciarse por permisos del entorno.       |
| Linux                                              | Pendiente en GitHub Actions. WSL devolvió acceso denegado y el motor Docker Linux local no estaba disponible. Se conserva el paralelismo predeterminado de Jest.                                                                                                                                                |

## Comprobaciones de cierre

En PowerShell 7, ejecutar desde la raíz del proyecto. El árbol independiente contiene el código validable de Fase 5 y mantiene separados los informes históricos.

```powershell
Push-Location ..\vitafit-validacion-5
try {
  npm.cmd run test:quality
  if ($LASTEXITCODE -ne 0) { throw 'Falló la calidad integrada.' }
} finally {
  Pop-Location
}
```

Para un diagnóstico local de un solo spec cuando `dist/` ya existe, ejecutar `npm.cmd run test:e2e:dist -- --spec cypress/e2e/plan.cy.js`. El diagnóstico no cuenta como regresión completa.

El commit de infraestructura y workflow preparado para el runner es `4b082b2`. Tras contar con autorización de publicación, subir el HEAD de cierre de `main` y verificar la ejecución de **Calidad de VitaFit** para ese SHA. El push activa el workflow. Si hace falta un despacho manual y el mismo SHA sigue en `main` remoto, ejecutar `gh workflow run calidad.yml --repo STGO-SV/fitness-santiago-saez-pfy2202 --ref main`.

```powershell
$repo = 'STGO-SV/fitness-santiago-saez-pfy2202'
$sha = git rev-parse HEAD
$runId = gh run list --repo $repo --workflow calidad.yml --commit $sha --limit 1 --json databaseId --jq '.[0].databaseId'
if (!$runId) { throw 'Aún no aparece una ejecución para el SHA indicado.' }
gh run watch $runId --repo $repo --exit-status
gh run download $runId --repo $repo --name calidad-vitafit --dir "test-results/fase-5/linux-$runId"
```

Para acreditar Linux, comparar el SHA, la conclusión del job, las versiones efectivas y los informes de esa corrida. Exigir las 16 suites Jest, los cuatro specs sin fallos, pendientes ni omitidos, y los cuatro umbrales de cobertura. Si se mide el paralelismo después, comparar por separado el predeterminado y dos workers sobre el mismo commit, cobertura y alcance.
