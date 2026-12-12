# Consolidación y optimización de pruebas

PFY2202 · Semana 8 · Forma B · Fase 4B

Referencia aceptada `7f95cec`. El commit `9bd9dd5` cerró la [auditoría experimental de Fase 4A](07-auditoria-de-pruebas-y-rendimiento.md) antes de aplicar los cambios de esta fase.

## Paralelismo

En Windows, P05 y P10 completaron ocho ejecuciones con cuatro workers y cobertura. Las seis réplicas válidas, excluidos los calentamientos, dieron una mediana de **15,477 s** frente a **20,464 s** en P01. La reducción observada fue **24,37 %**. Cuatro workers fue el mejor ajuste observado en este equipo. La recomendación se apoya en estos bloques y su repetición con baja carga externa. P09 midió una condición diferente y sirve para delimitar la comparación.

Jest aplica `maxWorkers: 4` en Windows desde su configuración principal. Las opciones explícitas conservan prioridad. `--showConfig --coverage` verificó cuatro workers con la configuración predeterminada, dos con `--maxWorkers=2` y uno con `--runInBand`. En Linux queda activo el cálculo predeterminado de Jest que usaba el workflow anterior. Se verificó la rama de configuración sin arrancar un runner Linux. El [cierre de integración continua](10-integridad-e2e-e-integracion-continua.md) acredita la ejecución Linux con el paralelismo predeterminado.

El script conserva P01, P02 y P08 como comparadores del paralelismo predeterminado histórico de Windows, calculado con los procesadores disponibles menos uno y un mínimo de uno. P05 y P10 fijan cuatro, P03 y P06 usan serie y P09 conserva su parámetro independiente. P10 es el perfil confirmatorio y pide registrar la condición externa. Se verificó la planificación mediante `-SoloPlan`. El recuento esperado del árbol actual es 128 casos. El script admite indicar otro recuento explícito y guardar un bloque posterior bajo `test-results/fase-4b/`.

## Procesos hijos del lanzador

`spawnSync` estaba en `tests/integration/lanzador-e2e.test.js`, en la verificación que ejecuta el lanzador con una versión controlada de Vite Preview. El doble termina el proceso durante la inicialización y la prueba verifica que se conserve el código de fallo. La espera síncrona bloqueaba el event loop de Jest y, si el hijo quedaba activo, el timeout del test no podía interrumpirla. El lanzador productivo ya usaba `spawn` asíncrono. El timeout histórico de P01 se observó en **otro caso**, el que cargaba la configuración de Cypress para comprobar la publicación del informe.

El caso de cierre temprano ahora usa `spawn` asíncrono y espera el cierre. Los hijos Node controlados de la suite tienen un límite de **3500 ms**, inferior al límite de Jest de **5000 ms**. La diferencia de **1500 ms** reserva tiempo para que el hijo cierre, se limpien sus archivos y se compruebe el resultado. La cancelación usa la terminación predeterminada de Node, SIGTERM en sistemas POSIX y terminación del hijo directo en Windows. Se aplica a hijos controlados que no ejecutan procesos descendientes ni instalan manejadores de señales. El lanzador Cypress conserva sus límites operativos previos.

El módulo de informes acepta una señal opcional y, tras un error o petición de cancelación, espera `close` antes de resolver o rechazar y limpiar el directorio exclusivo. Las pruebas nuevas verifican una cancelación real de un hijo activo y el orden `error` → `close` con eventos controlados. La suite preserva las verificaciones de lanzamiento fallido, señales, códigos Windows con y sin signo, informe exclusivo, recuentos, informes ausentes, inválidos y residuales. El caso de publicación ejecuta todavía el `after:run` de la configuración real y el flujo real de validación y reemplazo. En ese hijo se sustituye únicamente `defineConfig` por una función identidad para evitar cargar el CLI completo de Cypress dentro de la prueba Jest. Cypress real continúa usando su configuración de producción.

## Regresiones incorporadas

| Comportamiento                                                                                                                                                                                            |       Casos | Ramas objetivo                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dos altas, duplicado y cumplimiento en un mismo evento bajo StrictMode. Estado visible coherente con los tres JSON escritos.                                                                              |     1 nuevo | `PlanProvider` conserva el estado recién publicado y omite escrituras por cambios nulos.                                                                      |
| Reintento con almacenamiento aún bloqueado. Se preserva el JSON anterior, permanece el aviso, se anuncia el fallo y se recupera el guardado.                                                              | 2 ampliados | `PlanProvider` anuncia que el plan continúa en memoria.                                                                                                       |
| Revertir desde Completados retira la tarjeta, preserva el filtro, lleva el foco al título y persiste el cambio.                                                                                           |     1 nuevo | `MiPlan` asigna un destino de foco al retirar la tarjeta filtrada.                                                                                            |
| Completar con el reloj anterior a la fecha de incorporación. Se comprueba el UTC guardado y se restauran los temporizadores en `finally`.                                                                 |     1 nuevo | `PlanProvider` ajusta la fecha al mínimo válido.                                                                                                              |
| Fecha numérica en incorporación o cumplimiento. Se conserva intacto el texto original incompatible.                                                                                                       |    2 nuevos | `fechaValida` rechaza valores no textuales.                                                                                                                   |
| Metadatos desconocidos en respuestas MSW de REST y GraphQL permitidas por los contratos. El texto queda visible en tarjeta de catálogo, ficha, resumen y plan. Las tres barras quedan sin relleno activo. |     1 nuevo | Siete brazos de representación en `TarjetaEntrenamiento`, `DetalleEntrenamiento`, `ResumenEntrenamiento`, `TarjetaEntrenamientoPlan` e `IndicadorDificultad`. |
| Cancelación efectiva del hijo y espera de su cierre antes de propagar el error.                                                                                                                           |    2 nuevos | Infraestructura situada fuera de la cobertura de `src/`.                                                                                                      |

Las aserciones de contadores ahora relacionan cada etiqueta del resumen con su valor. El reintento de catálogo verifica la ausencia del aviso al aparecer el resultado y elimina una espera redundante. El controlador MSW con respuesta diferida de Mi plan libera la promesa en `finally`, incluso si falla la aserción del estado de carga. Permanecen las interacciones de teclado y escritura, cancelaciones, respuestas tardías y pruebas de los contratos.

Se evaluó trasladar suites deterministas a Node. El lanzador ya se ejecuta allí. La persistencia usa `Storage` del entorno DOM y RTL necesita jsdom. Se conservaron los entornos vigentes para evitar mezclar otra variable con los cambios observados y porque no se dispone de una comparación controlada de esa optimización.

## Resultados y evidencias

| Comprobación           | Resultado                                                                                                                                                                                                                                    |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint y Prettier      | Aprobados localmente.                                                                                                                                                                                                                        |
| Compilación Vite 8.3.5 | Aprobada. Se mantiene la advertencia de tamaño. JavaScript 756,35 kB / 264,26 kB gzip y CSS 14,14 kB / 3,53 kB gzip.                                                                                                                         |
| Jest acotado           | **28/28 en dos suites**, incluidos 18 casos de infraestructura y 10 de persistencia.                                                                                                                                                         |
| Jest completo          | **128/128 en 16 suites**, 110 funcionales y 18 de infraestructura, en las cuatro corridas Windows del usuario.                                                                                                                               |
| Cypress completo       | **9/9 en cuatro specs**, cero fallos, pendientes u omitidas. Cypress 16.4.0 y Chrome 158.0.8127.109 en Windows.                                                                                                                              |
| Cobertura global       | **100 % en las cuatro métricas** en las cuatro corridas. Se ejecutaron las 271 ramas, incluidas las 12 pendientes de 4A. Los cuatro umbrales permanecen en 90 %.                                                                             |
| Calidad integrada      | **Aprobada en Windows**, según la ejecución comunicada por el usuario y los informes nuevos de Jest, cobertura y Cypress. **137/137** casos, 119 funcionales y 18 de infraestructura.                                                        |
| Integridad             | Las cuatro huellas de las sesiones originales coinciden. Lockfile SHA-256 `5030e58e9c53ba82d4dc98774145206d401d59f96ce8e62dc8d607349468ceb5`. Manifiesto, política de instalación, workflow, configuración Cypress y aplicación conservados. |

La revisión automática interrumpió la corrida local automatizada con cobertura al detectar contacto con un destino externo de Application Insights. La validación posterior se ejecutó en Windows por el usuario.

## Comparación de rendimiento

| Bloque            | Alcance y cobertura                             | Mediana externa | Dispersión, mínimo–máximo |
| ----------------- | ----------------------------------------------- | --------------: | ------------------------: |
| P05               | 120 casos, cobertura, cuatro workers            |        15,923 s |           15,588–16,066 s |
| P10               | 120 casos, cobertura, cuatro workers            |        15,137 s |           15,003–15,366 s |
| P05 + P10         | Seis réplicas, excluidos los dos calentamientos |        15,477 s |           15,003–16,066 s |
| Estabilidad de 4B | 128 casos, cobertura, cuatro workers            |        19,860 s |           19,282–19,946 s |

El usuario ejecutó el bloque de estabilidad en PowerShell 7.7.1 y Node 24.11.0 sobre `a8df272`, con el lockfile intacto y sin muestreo dinámico. Los informes de `test-results/fase-4b/20261212-044141-ec8a74a2/` acreditan cuatro salidas con código 0, sin fallos ni casos pendientes.

| Ejecución     | Tiempo externo | Tiempo Jest | Publicación del informe | Margen hasta 5000 ms |
| ------------- | -------------: | ----------: | ----------------------: | -------------------: |
| Calentamiento |       25,039 s |    22,980 s |                   84 ms |              4916 ms |
| Réplica 1     |       19,860 s |    19,140 s |                   96 ms |              4904 ms |
| Réplica 2     |       19,946 s |    19,350 s |                  103 ms |              4897 ms |
| Réplica 3     |       19,282 s |    18,630 s |                  110 ms |              4890 ms |

La mediana externa aumentó un **28,32 %** frente a la mediana combinada de P05 y P10. El rango externo de las réplicas fue **0,664 s** y la mediana interna fue **19,140 s**. La suite ahora incluye ocho casos más y el bloque no registra las cargas concurrentes. Estas diferencias impiden atribuir el aumento global a un cambio específico. El caso vulnerable pasó de 1007–1043 ms en las réplicas históricas a **96–110 ms** en las nuevas. En la corrida aislada local había durado 111 ms.

## Evidencia de calidad integrada en Windows

El usuario confirmó la ejecución satisfactoria de `npm.cmd run test:quality` el 12 de diciembre de 2026. Se verificó el árbol de validación limpio en `fed2952`, con el mismo lockfile del proyecto. Jest inició a las 01:56:41 y Cypress finalizó a las 01:57:27, hora de Chile continental. Jest aprobó 128 casos en 16 suites con 100 % de cobertura global. Cypress aprobó nueve casos en cuatro specs. Su informe registra 12,287 s de pruebas. Los pasos de ESLint, Prettier y compilación constan en la confirmación de la ejecución integrada. Los artefactos verificados acreditan Jest, cobertura y Cypress.

Se conservaron copias íntegras bajo `test-results/fase-4b/20261212-045727-calidad/`. Los informes históricos del proyecto y los archivos del árbol de validación se preservaron.

| Informe                 | SHA-256                                                            |
| ----------------------- | ------------------------------------------------------------------ |
| `jest-results.json`     | `ca3b449dbb3d1eb6a5e5e5481b3035784b7bfb4319ce0cec25779428feef1376` |
| `coverage-summary.json` | `3214683445da99edd7878d49c44c782ac0d4586dba9b2d2533f4f8e347a1d5bb` |
| `cypress-results.json`  | `dbfef12bf18e0746d0cd07c6c029aa37017d8eaa81ba14c3997c7540cf7c2ebb` |

## Riesgos y fases posteriores

En Fase 4C, conservar la advertencia de Vite como línea base de análisis y medir el coste de importaciones y transferencia antes de cambiar la configuración del empaquetado. En Fase 5, ejecutar el flujo integrado sobre Chrome y la compilación de producción en Windows y Linux. Mantener fijo el commit, navegador, alcance y cobertura al comparar workers en Linux. Registrar artefactos nuevos por corrida y distinguir si un fallo ocurre durante arranque, ejecución del navegador o publicación del informe.
