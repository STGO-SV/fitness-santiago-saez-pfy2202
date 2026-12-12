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

| Comprobación                                       | Resultado                                                                                                                                                                                                                                                                                                 |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lanzador aislado en Windows                        | **27/27** en una suite, incluidas las nueve incorporaciones. El validador también aceptó la estructura de un informe real de 4C, reproducido mediante un hijo controlado.                                                                                                                                 |
| ESLint, Prettier, compilación y `git diff --check` | Aprobados.                                                                                                                                                                                                                                                                                                |
| Regresión completa en Windows                      | **137/137 Jest en 16 suites** (110 funcionales y 27 de infraestructura) y **9/9 Cypress en cuatro specs**, sin fallos, pendientes u omitidos.                                                                                                                                                             |
| Calidad integrada Windows y cobertura              | **Aprobada en la ejecución del usuario en PowerShell 7.** Los informes nuevos acreditan 100 % en sentencias, ramas, funciones y líneas.                                                                                                                                                                   |
| Workflow                                           | Revisión local dirigida de la estructura de Actions, eventos, permisos, entradas de acciones y contextos. La única condición es `always()` a nivel de paso. Bash explícito aporta `pipefail` en el runner. `actionlint` no estaba disponible y Git Bash local no pudo iniciarse por permisos del entorno. |
| Linux                                              | **Calidad integrada aprobada en GitHub Actions**, con 146/146 pruebas y 100 % de cobertura en las cuatro métricas.                                                                                                                                                                                        |

El intento automatizado anterior quedó interrumpido durante las pruebas por un contacto con un destino externo de Application Insights. Su origen quedó sin identificar. La ejecución posterior del usuario comprobó la calidad integrada en Windows sobre `4b082b2`, con Cypress 16.4.0, Chrome 158.0.8127.109 y el lockfile intacto. Se verificaron los tres informes y se conservaron copias íntegras en `test-results/fase-5/20261212-053441-calidad/`.

| Suite         | Total 4C | Total Fase 5 | Caso más largo 4C → Fase 5 |
| ------------- | -------: | -----------: | -------------------------: |
| Detalle       |  6,167 s |      5,373 s |               686 → 646 ms |
| Plan personal |  8,520 s |      7,512 s |               955 → 882 ms |
| Interfaz      | 15,499 s |     13,997 s |             2085 → 1789 ms |

El caso de publicación del informe bajó de **101 a 98 ms**. La suite del lanzador pasó de 2,936 a 3,795 s al incorporar nueve casos. La comparación describe estas dos corridas y no permite atribuir los cambios de duración a una causa específica.

## Validación Linux en GitHub Actions

El push de `main` publicó `7a25e3c70dcbd3c38304a302ae99449a41c5a187`. El SHA coincidió con `origin/main`, los metadatos y el checkout del runner. **Calidad de VitaFit** (workflow `445826051`, ejecución `48937880796`, job `150515505548`) concluyó en **success** el 12 de diciembre de 2026 a las 02:46:25 de Chile continental. Transcurrieron 1 min 18 s desde el inicio de la ejecución. [Ejecución de GitHub Actions](https://github.com/STGO-SV/fitness-santiago-saez-pfy2202/actions/runs/48937880796)

| Etapa             | Resultado Linux                                                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Instalación       | `npm ci` aprobó e instaló 643 paquetes.                                                                                                                 |
| Cypress y Chrome  | Binario Cypress 16.4.0 verificado. Chrome 158.0.8127.88.                                                                                                |
| ESLint y Prettier | Aprobados.                                                                                                                                              |
| Jest              | **137/137 en 16 suites**, 110 funcionales y 27 de infraestructura. **5,67 s** según Jest.                                                               |
| Cobertura         | **100 %** en sentencias (357/357), ramas (271/271), funciones (133/133) y líneas (339/339). Coincide con Windows y supera los cuatro umbrales del 90 %. |
| Compilación       | Vite aprobó en **206 ms**. Se mantuvo la advertencia de tamaño aceptada.                                                                                |
| Cypress           | **9/9 en cuatro specs**, sin fallos, omitidos ni pendientes. Coincide con la matriz 1/2/2/4. **11,883 s** de duración de las pruebas según el informe.  |
| Informes          | El lanzador acreditó el JSON nuevo de Cypress. El workflow comprobó los tres informes y publicó el artefacto.                                           |

Runner GitHub-hosted `ubuntu-24.04`, Ubuntu 24.04.5 LTS, imagen `20261129.29.1`, x64. Node **24.22.3**, npm **11.19.1**, cuatro CPU lógicas disponibles, **15,33 GiB** de RAM total y **88 GiB** de disco libre al inicio. Se conserva el paralelismo predeterminado de Jest en Linux.

El artefacto `calidad-vitafit` (`16601163146`), el ZIP de registros y los metadatos se conservan en `test-results/fase-5/linux-48937880796/`. El SHA-256 del ZIP descargado coincide con el digest publicado al finalizar la carga. Los informes Windows permanecen en `test-results/fase-5/20261212-053441-calidad/`.

| Evidencia Linux                     | SHA-256                                                            |
| ----------------------------------- | ------------------------------------------------------------------ |
| `calidad-vitafit.zip`               | `81098aba1967648849562db769973302f5704243c1a89e1d9f4c2fed93be97d1` |
| `logs_132299968793.zip`             | `0cf36d1acc03bdcc6ade26ece95a84c605964353c73e8bcd59d5bcde72128da1` |
| `coverage/jest-results.json`        | `827e16a7dbe2344f1dc5d07453a563792342fee3e0fbce1f980832578d7ea450` |
| `coverage/coverage-summary.json`    | `64cb1a70deb7de3f0e8e1701878b5c381bfbbb4554347c4c2012d349a1e8daf5` |
| `coverage/coverage-final.json`      | `8744035713b2a6fd3ddaeed2448d24d3a00931cfe02d1e13e498c012bd3bfd95` |
| `test-results/cypress-results.json` | `16927edf67343f6327e85add57314d41a42dce9d140c3e31a0840390cdb94b96` |

El push no registró un workflow de despliegue asociado. La URL prevista de GitHub Pages respondió HTTP 404 durante la publicación. La validación manual del sitio queda para el cierre académico.

## Revalidación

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

El [detalle de la ejecución en GitHub Actions](https://github.com/STGO-SV/fitness-santiago-saez-pfy2202/actions/runs/48937880796) permite consultar los registros y descargar el artefacto de esa corrida. En futuras corridas, comprobar el SHA, la conclusión del job y sus informes.

## Preparación de GitHub Pages

El trabajo de calidad conserva la secuencia acreditada en la ejecución `48937880796`. En los push o despachos manuales de `main`, verifica el checkout y los recursos del mismo `dist/` que probó Cypress. `actions/upload-pages-artifact@v4` carga solo ese directorio, con un nombre que incorpora el SHA y el intento de ejecución. La comprobación excluye fuentes, mapas, informes y otros archivos ajenos a C01. Vite ya define la subruta de producción en `ruta-produccion.js`, por lo que el workflow no necesita aplicar configuración adicional de Pages a la compilación.

El trabajo `desplegar` requiere la aprobación íntegra de `calidad` y consume su artefacto dentro de la misma ejecución mediante `actions/deploy-pages@v4`. Solo ese trabajo recibe `pages: write` e `id-token: write`, y el entorno `github-pages` registra la URL resultante. La cola serializa los despliegues. Una comprobación de la cabeza de `main` inmediatamente antes de publicar descarta ejecuciones atrasadas. Los pull requests mantienen el flujo de calidad sin desplegar.

La validación local incluye la compilación, el inventario y las referencias de `dist/`, casos negativos del verificador y revisión dirigida de la estructura, los permisos, las dependencias y los contextos del workflow. `actionlint` no estaba disponible. El primer despliegue y la verificación del entorno remoto quedan para Fase 7 con autorización expresa. [Workflows personalizados de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
