# Auditoría de pruebas y rendimiento

PFY2202 · Semana 8 · Forma B · Fase 4A

Referencia `c59b313`. El cierre documental de Fase 3C se acepta como antecedente. Esta auditoría registra resultados existentes, inspección estática y diagnóstico de compilación. Las recomendaciones se reservan para fases posteriores.

## Línea base y procedencia

| Evidencia               | Resultado                                                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Jest en Windows         | 120/120, 16 suites, 104 casos funcionales y 16 de infraestructura. El usuario informó 25,53 s con cobertura.                                  |
| Cypress en Windows      | 9/9, cuatro specs, cero fallidos, omitidos o pendientes. El JSON registra 12,674 s de pruebas y 17,937 s entre sus marcas de inicio y cierre. |
| Consolidado             | 113 pruebas funcionales y 16 de infraestructura. Los informes Jest y Cypress corresponden a ejecuciones separadas.                            |
| Cobertura               | 99,15 % sentencias, 95,57 % ramas, 100 % funciones y 100 % líneas.                                                                            |
| Artefacto de producción | JavaScript 756,35 kB y CSS 14,14 kB minificados. Vite informó 264,26 kB y 3,53 kB gzip.                                                       |

El informe Jest aporta los 120 tiempos individuales y el informe Istanbul identifica los brazos con cero ejecuciones. Se comprobó que los recuentos coinciden con la referencia. Las huellas de los insumos permiten distinguir estos resultados de una ejecución posterior.

| Insumo local                        | SHA-256                                                            |
| ----------------------------------- | ------------------------------------------------------------------ |
| `coverage/jest-results.json`        | `ab6fe3fc4c070eb0bebe18fb8414be958c9239f575926d5f0268564f25254155` |
| `coverage/coverage-final.json`      | `85857748e0387ea52a9a78bf7efbd5f3ffd58dbc6f33da4d41c3f1e68686efc7` |
| `coverage/coverage-summary.json`    | `c633c258b43fddd210e1323a4dd2b248a265f4a752c4473d21e18f59fadfd780` |
| `test-results/cypress-results.json` | `fa250c357b114bc1a7cef4be9a856ffc345e559f9d377110206492f6a0628eb4` |

## Entornos y configuración

| Entorno                             | Datos acreditados                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Entorno local de diagnóstico        | Windows x64 10.0.26300, PowerShell 7.7.0, Node 24.11.0, npm 11.20.0, Jest 30.5.2 y paquete Cypress 16.4.0. Node vio 16 procesadores lógicos disponibles, 31,36 GiB de RAM total y 13,45 GiB libres en una lectura puntual.                                                                                                                                                                            |
| Windows de la ejecución del usuario | El informe Cypress identifica Windows 11 Home Single Language 10.0.26300, Cypress 16.4.0 y Chrome 158.0.8127.109. El informe histórico Jest no registra su cantidad efectiva de workers, memoria simultánea ni versión exacta de Node/npm.                                                                                                                                                            |
| GitHub Actions                      | `ubuntu-24.04`, Node 24 por rango mayor y Chrome provisto por la imagen. GitHub indica 4 CPU y 16 GB en el runner estándar de un repositorio público, o 2 CPU y 8 GB en uno privado, ambos con 14 GB de SSD. La visibilidad del repositorio en la ejecución y sus recursos observados quedan por verificar. [GitHub Docs](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) |

`jest --showConfig --coverage` resolvió un máximo de 15 workers locales, procesos en vez de threads, caché activa y proveedor Babel. Es el tope de esa configuración, no una medición de simultaneidad del informe histórico. Circus usa un límite de 5 s por caso y un umbral visual de suite de 5 s. `openHandlesTimeout` es 1 s y `detectOpenHandles` y `forceExit` están desactivados. Los mocks no se limpian, restauran ni reinician globalmente. El entorno habitual es jsdom con las APIs Node configuradas en `tests/setup/entorno.cjs`. La suite del lanzador selecciona Node por anotación. `--listTests --runInBand --json` descubrió las 16 suites reportadas.

El informe Cypress resolvió el patrón `cypress/e2e/**/*.cy.js`, `testIsolation: true`, `supportFile: false`, fixture desactivado, modo ejecución sin vigilancia ni reintentos y URL base `http://127.0.0.1:4173`. El workflow puede recibir otra imagen, otro parche de Node y otra versión de Chrome. Conservar sus versiones efectivas por ejecución.

## Cobertura pendiente

Se revisaron las **12 ramas sin ejecutar de 271**. Cada fila corresponde a un brazo con contador cero. Los rangos abarcan la condición cuando Istanbul marca el inicio aparte del brazo. Los fallbacks de categorías y dificultad son alcanzables con respuestas que traigan un texto no catalogado. El validador actual comprueba cadenas, no un conjunto cerrado. El catálogo canónico solo entrega valores conocidos.

| Archivo y línea                      | Rama concreta                                                                              | Clasificación                                                         | Recomendación                                                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `IndicadorDificultad.jsx:10–12`      | Dificultad desconocida asigna cero barras activas.                                         | Gráfica y defensiva.                                                  | Verificar cero barras activas si se admite dificultad desconocida y preservar el texto visible en la tarjeta.  |
| `ResumenEntrenamiento.jsx:13–15`     | Muestra el texto de dificultad recibido cuando falta en el diccionario.                    | Defensiva.                                                            | Cubrir junto con la representación del indicador en un caso de ficha con datos permitidos por el contrato.     |
| `TarjetaEntrenamiento.jsx:15`        | Categoría sin etiqueta conocida usa el valor recibido.                                     | Defensiva.                                                            | Compartir el caso de compatibilidad REST y verificar etiqueta e icono.                                         |
| `TarjetaEntrenamiento.jsx:24`        | Dificultad sin etiqueta conocida usa el valor recibido.                                    | Defensiva.                                                            | Combinar con el caso anterior si ambas propiedades cambian el resultado visible.                               |
| `TarjetaEntrenamientoPlan.jsx:37–38` | Categoría desconocida muestra el texto recibido.                                           | Defensiva.                                                            | Aprovechar una respuesta REST de compatibilidad para comprobar la tarjeta de Mi plan.                          |
| `TarjetaEntrenamientoPlan.jsx:45–47` | Dificultad desconocida muestra el texto recibido.                                          | Defensiva y gráfica.                                                  | En el mismo caso, comprobar que la ausencia de color o barras activas no borra el nombre.                      |
| `PlanProvider.jsx:25–27`             | Al completar con el reloj por detrás de la incorporación se usa la fecha de incorporación. | Estado límite alcanzable.                                             | Fijar reloj o sembrar una fecha futura y comprobar el dato UTC persistido.                                     |
| `PlanProvider.jsx:29`                | El reducer devuelve la misma referencia y se omiten escritura, publicación y anuncio.      | Defensiva y alcanzable con acciones consecutivas desde un consumidor. | Probar la referencia del proveedor con dos altas del mismo ID en un solo turno y comprobar una sola escritura. |
| `PlanProvider.jsx:53`                | Si falla el guardado explícito, anuncia «El plan sigue en memoria».                        | Comportamiento funcional ante error.                                  | Mantener el fallo en Reintentar guardado y comprobar dato, aviso y anuncio.                                    |
| `DetalleEntrenamiento.jsx:91`        | Categoría desconocida se muestra como texto.                                               | Defensiva.                                                            | Incluirla en el caso GraphQL de compatibilidad, sin repetir la prueba de barras.                               |
| `MiPlan.jsx:32`                      | Antes de que una acción saque una tarjeta del filtro actual, enfoca el título.             | Accesibilidad funcional.                                              | Revertir dentro de Completados y verificar foco y ausencia de esa tarjeta.                                     |
| `plan.js:11`                         | Fecha recibida con un tipo distinto de cadena se rechaza antes de convertirla.             | Entrada límite real de almacenamiento.                                | Añadir una fecha numérica o nula en el arreglo de persistencia existente.                                      |

Los contadores muestran decisiones de código identificables. La instrumentación de Babel marca posiciones distintas para condición y brazo en varios casos. No se encontró una rama que deba clasificarse solo como artefacto. La prioridad es proteger contratos observables, persistencia y foco.

## Calidad de las 16 suites

| Suite                            | Casos | Tiempo suite | Suma de casos | Evaluación                                                                                                                                                                                                                                                                     |
| -------------------------------- | ----: | -----------: | ------------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `interfaz.test.jsx`              |    17 |     16,599 s |      12,251 s | Cobertura de URL, escritura, navegación, teclado, estado y reintento. El listener de solicitudes se retira en `finally`. Varios recorridos son largos pero protegen transiciones diferentes. Revisar el `waitFor` final del reintento, posterior a la aparición de resultados. |
| `lanzador-e2e.test.js`           |    16 |      8,138 s |       5,721 s | Usa Node sin jsdom, directorio temporal por caso y limpieza posterior. Protege códigos, señales e informe residual. Importar la configuración Cypress en un hijo es deliberado.                                                                                                |
| `plan-personal.test.jsx`         |    10 |      7,686 s |       3,348 s | Restablece almacenamiento y mocks. Cubre corrupción, errores, filtros, historial, foco y persistencia. El shim de diálogo se restaura. Las dos apariciones del texto «1» en el plan retirado son una aserción débil para distinguir contadores.                                |
| `detalle-entrenamiento.test.jsx` |     8 |      6,259 s |       1,935 s | Comprueba consulta, orden, estados y retorno. La prueba de integración de origen complementa la navegación general y evita repetir el contrato HTTP en toda la UI.                                                                                                             |
| `arranque-exitoso.test.jsx`      |     1 |      4,430 s |       0,995 s | Acredita que la app espera a MSW mediante promesa controlada y desmontaje en `finally`.                                                                                                                                                                                        |
| `App.test.jsx`                   |     1 |      4,370 s |       0,274 s | Humo semántico con rol y nivel exactos. Se solapa parcialmente con el encabezado de arranque. Mantener valor de contrato accesible al revisar.                                                                                                                                 |
| `arranque-fallido.test.jsx`      |     1 |      4,140 s |       0,729 s | Aísla rechazo del worker y restaura `console.error` en `finally`.                                                                                                                                                                                                              |
| `entrenamientos-graphql.test.js` |    21 |      4,040 s |       0,675 s | Cubre POST con variables, contratos, errores y aborto. La verificación de todas las fichas es corta y tiene valor de integración.                                                                                                                                              |
| `entrenamientos-rest.test.js`    |     8 |      3,710 s |       0,395 s | Valida proyección pública de campos, estado vacío, errores y aborto. Restablece handlers entre pruebas y dentro del caso que lo necesita.                                                                                                                                      |
| `msw.test.js`                    |     4 |      3,590 s |       0,309 s | Acredita la subruta y el rechazo de solicitudes inesperadas sin salir a red. Restaura los espías.                                                                                                                                                                              |
| `indicador-dificultad.test.jsx`  |     3 |      2,670 s |       0,232 s | Usa reglas visuales intencionales. Tolera cambios de contenido, pero estructura SVG y dimensiones quedan fijadas. Cubre un contrato de diseño y no sustituye contraste real en navegador.                                                                                      |
| `consulta-detalle.test.jsx`      |     1 |      2,500 s |       0,055 s | Resolución y rechazo controlados para validar reinicio por ID, aborto y respuesta tardía. Desmonta el hook.                                                                                                                                                                    |
| `consulta-catalogo.test.jsx`     |     1 |      2,480 s |       0,049 s | Controla StrictMode, respuesta vieja y reintento. El mock vive en un módulo aislado con un solo caso. Comparte infraestructura con detalle y conserva un origen REST distinto.                                                                                                 |
| `plan.test.js`                   |    18 |      2,040 s |       0,035 s | Funciones deterministas con fechas fijas y comparación de identidad en no-ops. Útiles para la inmutabilidad.                                                                                                                                                                   |
| `persistencia-plan.test.js`      |     8 |      1,910 s |       0,038 s | Almacenamiento limpio, casos de error separados y restauración de espías.                                                                                                                                                                                                      |
| `entrenamientos.test.js`         |     2 |      0,650 s |       0,062 s | Invariantes y unicidad de datos canónicos. Evita trabajo de UI para un contrato de datos.                                                                                                                                                                                      |

Las cifras de duración completas se redondearon salvo las cuatro suites principales. La suma de duraciones individuales de los 120 casos es 27,103 s. La suma de suites es 75,229 s, con solapamiento por ejecución paralela. La diferencia entre cada suite y sus casos incluye preparación, importaciones, hooks, transformación y contención. El JSON no permite atribuir tiempos aislados a esos factores. La ventana desde el inicio del informe hasta la última suite fue 24,585 s. El tiempo total de Jest comunicado incluye trabajo fuera de esa ventana. Los casos puros podrían probarse en entorno Node en otra fase si P07 y una medición específica muestran beneficio. Persistencia y componentes sí necesitan DOM.

En las suites RTL, `userEvent.setup()` es local y se esperan las interacciones. Los `act` explícitos están concentrados en historia real de jsdom, Suspense y promesas controladas, donde sí hay actualizaciones externas a userEvent. En la prueba de escritura bajo Suspense conviene conservar la secuencia de teclado. El reloj real se usa en la UI, que comprueba el estado o la forma de la fecha, y las reglas puras usan fechas fijas. No se encontraron temporizadores falsos activos ni una dependencia deliberada entre suites. `beforeEach` y `afterEach` de las suites con almacenamiento y espías acotan sus cambios. Los helpers de diferidos suelen resolver en `finally`. El caso de reintento de Mi plan resuelve su promesa después de la aserción inicial, por lo que esa aserción puede impedir la liberación si falla. Conviene mover la liberación a `finally`. Una promesa pendiente por sí sola no acredita un handle abierto.

La referencia de `PlanProvider` se inicializa desde la sesión recuperada. `actualizar` escribe primero `vigente.current` y luego publica React. La escritura síncrona usa el resultado calculado en el evento, así que la siguiente acción puede leerlo antes del render. El reducer resuelve duplicados y no-ops. La suite actual verifica duplicados del reducer y acciones mediante navegación, pero no coloca múltiples llamadas a `cambiar` dentro de un único `act`. Una prueba del proveedor debería incorporar dos IDs, reintentar uno y completar el primero antes de permitir el render. Conviene comprobar estado visible, referencia de lectura, último JSON escrito y número de escrituras. Repetir el guardado con almacenamiento bloqueado aporta una comprobación diferente.

## Perfil individual

[Duraciones de los 120 casos de Jest en Windows](evidencias/fase-4a/jest-casos-windows.csv). El CSV contiene nombres de suites y casos, duración y estado. Los diez primeros son los siguientes.

| Caso                                                                  | Suite            | Duración |
| --------------------------------------------------------------------- | ---------------- | -------: |
| Publica el informe nuevo de after:run y reemplaza el informe anterior | Lanzador         |  4,238 s |
| Parámetros inválidos, búsqueda sin tildes y combinación de filtros    | Interfaz         |  2,666 s |
| Espacios, acentos, Backspace y borrado sin repetir REST               | Interfaz         |  1,224 s |
| Restablecer filtros borra también los filtros recordados              | Interfaz         |  1,114 s |
| Atrás y Adelante recuperan las combinaciones de historial             | Interfaz         |  1,078 s |
| Muestra VitaFit una vez que MSW está listo                            | Arranque exitoso |  0,995 s |
| Incorpora desde GraphQL, evita duplicados y conserva el origen        | Mi plan          |  0,983 s |
| Conserva cuatro filtros al volver desde Inicio                        | Interfaz         |  0,957 s |
| Conserva cada tecla con la búsqueda del router pendiente              | Interfaz         |  0,924 s |
| Retorna desde una ficha directa y mantiene Inicio y Mi plan           | Detalle          |  0,737 s |

El primer caso usó el 84,8 % de los 5 s y su margen fue 762 ms. Cargó la configuración Cypress en un proceso Node. El segundo usó el 53,3 % e incluye escritura real por caracteres, normalización, cambios de selectores y limpieza. Los restantes quedaron por debajo de 1,3 s. No hay réplicas comparables por caso para estimar variabilidad de la versión actual. Estudios anteriores de Fase 3A.2 se ejecutaron con otros commits y alcance, por lo que no se combinaron con esta muestra. El rojo aparece a nivel de suite, donde también hay preparación y transformaciones.

## Matriz experimental y control del entorno

Se contrastaron los resultados de las cuatro sesiones con sus configuraciones, registros por ejecución, informes Jest, cobertura y logs. Se comprobó que todos los intentos correspondían a `7f95cec` y al mismo lockfile. Los informes originales conservan sus contenidos. Las huellas de inventario excluyen la caché y se calculan sobre la lista ordenada de rutas relativas y SHA-256 de cada archivo de la sesión.

| Sesión                   | Experimentos           | Correctas / total | Archivos inventariados | SHA-256 del inventario                                             |
| ------------------------ | ---------------------- | ----------------- | ---------------------- | ------------------------------------------------------------------ |
| 20261210-184018-c59d217b | P01–P05                | 19/20             | 1115                   | `010f9e9b0233cef0bd1b7c6705896ebc76195f2ca093f272cf89b7be19cdbf46` |
| 20261210-193927-1b280cae | P06–P08                | 21/21             | 429                    | `37eaa036d9db17bb91065be9061233959a5d82292542d1e90dbce712c635254d` |
| 20261210-194518-06905e69 | P09-A/B/C              | 12/12             | 822                    | `09bb1da2c7eb5ad84dfe9562ea725fd2513bee6630ef815a5071b9a22833a322` |
| 20261211-203001-849f2aeb | P10, repetición de P05 | 4/4               | 276                    | `3763cf41cf95bbf814c50a9ddf7096b5f81c6dd8a88d340f6082679ea3914a3c` |

Las ejecuciones satisfactorias devolvieron código 0, 120/120 y 16 suites salvo P07, que ejecutó una suite por bloque. En cada corrida instrumentada se reprodujo la misma cobertura global de 3C. P02 y P07 no instrumentaron cobertura por diseño. En total, **52/53** hasta P09 y **56/57** al incluir P10.

| Perfil                    | Workers configurados | Calentamiento externo (s) | Externo mín. / mediana / máx. (s) | Rango (s) | Jest mediana (s) |
| ------------------------- | -------------------: | ------------------------: | --------------------------------- | --------: | ---------------: |
| P01                       |                   15 |            24,756 · falló | 20,284 / 20,464 / 20,689          |     0,405 |           20,016 |
| P02                       |                   15 |                    19,487 | 19,203 / 19,217 / 19,378          |     0,175 |           18,774 |
| P03                       |                    1 |                    28,072 | 27,123 / 28,337 / 28,357          |     1,234 |           27,840 |
| P04                       |                    2 |                    17,177 | 18,409 / 18,438 / 18,585          |     0,176 |           17,958 |
| P05                       |                    4 |                    15,681 | 15,588 / 15,923 / 16,066          |     0,478 |           15,435 |
| P06                       |                    1 |                         — | 34,288 · diagnóstico único        |         — |           33,688 |
| P07 · interfaz (17 casos) |                   15 |                    14,681 | 14,730 / 14,751 / 16,196          |     1,466 |           14,184 |
| P07 · lanzador (16 casos) |                   15 |                     3,680 | 3,352 / 3,462 / 3,567             |     0,215 |            2,919 |
| P07 · Mi plan (10 casos)  |                   15 |                     7,122 | 6,738 / 6,847 / 7,042             |     0,304 |            6,313 |
| P07 · detalle (8 casos)   |                   15 |                     5,491 | 5,492 / 5,516 / 5,520             |     0,028 |            4,989 |
| P08                       |                   15 |                    20,985 | 20,550 / 20,590 / 20,732          |     0,182 |           20,146 |
| P09-A                     |                    2 |                    17,331 | 16,836 / 16,889 / 17,034          |     0,198 |           16,447 |
| P09-B                     |                    2 |                    17,528 | 16,945 / 16,988 / 17,914          |     0,969 |           16,546 |
| P09-C                     |                    2 |                    27,896 | 19,247 / 23,154 / 24,199          |     4,952 |           22,689 |
| P10                       |                    4 |                    15,485 | 15,003 / 15,137 / 15,366          |     0,363 |           14,693 |

Los mínimos, medianas, máximos y rangos excluyen calentamientos. El número de workers es el tope resuelto, incluso en P07, donde solo se descubre una suite. P06 reportó cero recursos abiertos detectados y aprobó las 16 suites. Su instrumentación diagnóstica y ejecución serial impiden compararlo como réplica de rendimiento.

El calentamiento de P01 devolvió **1**, con 119 pruebas y 15 suites aprobadas. El fallo fue el caso de publicación de un informe nuevo de Cypress y reemplazo del informe anterior, a **5018 ms** contra un timeout de 5000 ms. En las réplicas, el mismo caso duró 2450/2420/2485 ms en P01, 1022/1043/1036 ms en P05, 1012/1007/1008 ms en P10 y 1060/1249/1397 ms en P09-C, cuyo calentamiento llegó a 4327 ms. En P07 aislado registró 939/1027/920 ms. El caso ejecuta un hijo que importa la configuración Cypress. Estas mediciones no aíslan cuánto corresponde a importación, creación del proceso o contención.

P09-A y P09-B conservaron herramientas adicionales de desarrollo inactivas. Sus condiciones no permiten aislar el efecto de mantenerlas abiertas. P09-C incluyó carga de desarrollo concurrente y un emulador Android API 37 activo. Su mediana aumentó aproximadamente **37,09 %** respecto de P09-A. En P10 el usuario confirmó solo PowerShell y los procesos normales de fondo, sin navegadores ni herramientas adicionales de desarrollo. Los bloques tuvieron orden fijo, una caché común nueva por sesión, calentamiento por perfil salvo P06 y tres réplicas normales. No hubo muestreo dinámico de CPU, memoria o almacenamiento. Las muestras no identifican el recurso limitante, no prueban una causa común con Latitud Sur y no tienen equivalente en Linux.

**Recomendación para Windows.** Cuatro workers obtuvo el mejor tiempo observado entre las configuraciones instrumentadas estudiadas. P05 y P10 aprobaron sus ocho corridas. Las seis réplicas sin calentamiento dan **15,477 s** de mediana y una reducción de **24,37 %** respecto de P01. El resultado justifica un valor preferente local, sujeto a la carga y equipo medidos. Conservar el comportamiento Linux hasta medirlo por separado.

El [script de diagnóstico](../scripts/diagnosticar-jest.ps1) registra versiones, configuración, argumentos, códigos, tiempos e informes nuevos. Para comparar cargas futuras, mantener commit, lockfile, workers, cobertura, caché y política de muestreo constantes. La preparación de P09 corresponde al operador.

## Recursos, timeouts y estabilidad

El lanzador espera `close` del hijo y captura `error`. Vite Preview se cierra en `finally`; la prueba del lanzador comprueba códigos anómalos, pero simula las señales. El directorio temporal exclusivo se limpia en `finally`, incluso ante JSON ausente o inválido. Las escrituras y lecturas usan operaciones de archivo que gestionan sus descriptores. La prueba unitaria usa un directorio separado por caso y lo limpia en `afterEach`. `spawnSync` no tiene límite propio y puede bloquear el loop que procesa el temporizador de Jest. Una terminación forzada del proceso padre o del job puede impedir que corra `finally`. Es un riesgo que debe investigarse con P06 y trazas del árbol.

MSW Node registra `listen` por suite, restablece handlers entre casos y cierra al finalizar. El modo estricto en Node tiene pruebas de tráfico imprevisto. Los controladores de `useConsulta` abortan al desmontar o cambiar dependencias, y las respuestas antiguas se descartan. Las dos pruebas separadas de los hooks cubren rastros REST y GraphQL. El worker del navegador es duradero por diseño, arranca antes de renderizar y tiene scope bajo la subruta. Cypress aísla los casos. El arranque real se verificó en el spec de producción. No hay evidencia de una fuga ni de una causa común con Latitud Sur. La inspección puntual no encontró directorios temporales de lanzador o Cypress en los destinos visibles. No se pudo observar con precisión la memoria viva de Jest, sus workers y sus hijos ni certificar ausencia de procesos residuales de una ejecución anterior.

El muestreo opcional registra working set por PID, CPU acumulada y contadores de transferencia por separado para proceso principal, workers reconocibles y otros hijos. Los picos muestran muestras simultáneas y el working set sumado puede contar páginas compartidas. Los hijos más breves que el intervalo pueden escapar al muestreo. Los contadores de transferencia no equivalen necesariamente a I/O de disco. La captura posterior al cierre sirve como indicio de procesos residuales visibles y no rastrea árboles ya reparentados.

| Límite                | Valor y alcance                                                                                                                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Jest                  | 5 s por caso en Circus y 5 s como señal visual de suite. Ambos son independientes.                                                                                                                   |
| RTL                   | 1000 ms por `findBy` o `waitFor` por defecto, con intervalos de sondeo de 50 ms. `userEvent` espera sus interacciones dentro del caso.                                                               |
| Cypress               | 4000 ms de comando por defecto y 60000 ms para cargas como `visit` y `reload`. Reintentos de modo ejecución y abierto en 0.                                                                          |
| Cypress de red        | 5000 ms para esperar que salga una solicitud interceptada y 30000 ms para su respuesta. Son configuraciones del runner, no un timeout global del cliente de VitaFit.                                 |
| Arranque Vite Preview | Puerto estricto y espera de `preview()`. La comprobación HTTP posterior verifica el contenedor HTML con 5000 ms de aborto. Acredita HTML servido. El spec de arranque verifica además worker activo. |
| Workflow              | Quince minutos para el job completo, con instalación, verificación de binario, calidad y artefactos.                                                                                                 |

Latitud Sur falló con `cy.reload` y `cy.visit` en Linux desde `about:blank`, sin causa demostrada. VitaFit también depende de navegación, recursos del runner, ciclo de service worker y respuestas asíncronas. Sus mecanismos de readiness y aborto reducen algunos riesgos. Los resultados Windows no acreditan estabilidad Linux. Ante un fallo comparable, preservar URL, evento de carga del navegador, registro y scope de MSW, estado de Vite y actividad por PID antes de atribuirlo a Jest o al paralelismo.

## Workflow y recomendaciones para Fase 5

`calidad.yml` activa ejecución en push a main, pull request y despacho manual. Usa checkout con credenciales no persistentes y permisos de lectura, caché npm, `npm ci` con descarga del binario Cypress desactivada y luego instalación y verificación explícitas del binario y Chrome. La cadena de calidad propaga fallos y se interrumpe en el primer comando con error. Finalmente intenta subir cobertura, informes y capturas aun con error, con `if-no-files-found: ignore`. El workflow publica artefactos de diagnóstico.

El informe de referencia contiene `arranque` 1, `catalogo` 2, `detalle` 2 y `plan` 4. Coincide con los cuatro specs versionados y suma nueve casos. El lanzador exige un informe nuevo, salida limpia y recuentos coherentes, pero el criterio permite casos omitidos o pendientes si se ejecuta al menos uno aprobado. Tampoco valida la lista esperada de specs. Un paso previo fallido puede dejar un artefacto parcial y un timeout global puede impedir su subida.

En Fase 5, registrar specs descubiertos y ejecutados y códigos de cada etapa, exigir conteos esperados sin omitidos o pendientes para la ejecución completa, adjuntar versiones y capacidad disponible del runner y conservar stdout, stderr y capturas cuando falle. Comparar Linux y Windows como bloques separados. Añadir control de salud de puerto y residuos a la captura diagnóstica si se reproduce un fallo.

## Composición preliminar del paquete

[diagnosticar-paquete.js](../scripts/diagnosticar-paquete.js) llamó a Vite con la configuración real y `write: false`. Mide bytes finales y gzip de Node en memoria y agrupa `renderedLength` de Rolldown por módulo. Reprodujo los tamaños minificados exactos de `dist`: 756.352 bytes de JS y 14.149 de CSS. Gzip Node nivel por defecto midió 261.561 y 3.531 bytes respectivamente. El valor de JS gzip de la línea base es el informado por Vite en 3C. Estos resultados usan métodos de reporte distintos. Las contribuciones renderizadas preceden a la minificación final conjunta y no se suman a la magnitud minificada ni a gzip.

| Paquete o grupo                                          | Módulos | Bytes renderizados |
| -------------------------------------------------------- | ------: | -----------------: |
| React y React DOM                                        |       8 |            553.869 |
| Scheduler, separado                                      |       2 |              9.216 |
| React Router                                             |      18 |             87.357 |
| MSW directo                                              |      17 |            107.742 |
| Interceptores de MSW                                     |      12 |             90.771 |
| Cadena de cookies `tough-cookie`, `tldts` y `tldts-core` |      15 |            369.519 |
| GraphQL                                                  |      18 |             57.921 |
| Código propio                                            |      41 |             67.139 |
| Resto, incluyendo módulos virtuales                      |      13 |             42.658 |
| Total contabilizado                                      |     144 |          1.386.192 |

Se identificaron 43 nombres con más de una versión en el lockfile. Ningún paquete del chunk diagnóstico aparece en más de una instalación. Por ejemplo, las versiones antiguas de `tldts` y `tough-cookie` están bajo dependencias de jsdom y Cypress. La compilación del navegador contiene las versiones 7.4.28 y 6.1.0 vinculadas a MSW. Esta distinción evita interpretar una duplicación en dependencias de herramientas como tamaño adicional demostrado del cliente.

La entrada usa React, React DOM, Router, layout y MSW antes de mostrar la app. MSW carga handlers REST y GraphQL, y el handler GraphQL importa el analizador de MSW. El servicio propio envía la operación y valida el JSON. Mover la vista de detalle a otro chunk no movería automáticamente el analizador mientras el handler siga en el arranque. CSS inicial y worker estático son recursos con funciones distintas. Las páginas de ficha y Mi plan son límites naturales para medir carga diferida. Catálogo y página informativa son candidatas secundarias, con componentes y hooks compartidos. Mantener la disponibilidad de handlers y validar la navegación por hash con el worker activo antes de adoptar cualquier partición. El aviso de tamaño permanece vigente y el backend simulado sigue en producción.

## Limitaciones y prioridades

La cobertura nueva, la regresión Jest y la calidad integrada del mismo árbol fueron bloqueadas en Fase 3C por revisión automática ante una posible transmisión de telemetría no autorizada a Application Insights. Afectó los intentos de `npm run test:coverage`, la regresión Jest y Vite Preview. No hay evidencia de que el código de VitaFit originara esa conexión. En Fase 4A se usaron los informes confirmados por el usuario, inspección de configuración y descubrimiento, compilación en memoria y validación de los scripts con un proceso simulado. No se reintentaron suites dinámicas bloqueadas. Las sesiones Windows completaron P01–P10, incluidos los recursos abiertos de P06. Quedaron fuera el muestreo dinámico de recursos y las réplicas equivalentes en Linux. El snapshot aislado de RAM tampoco permite inferir saturación durante la ejecución del usuario.

1. **Fase 4B.** Dar prioridad a persistencia tras fallo repetido, acciones consecutivas del proveedor y foco al salir de un filtro. Emparejar el caso de datos desconocidos entre REST y GraphQL y cubrir el tipo no textual de fecha.
2. **Fase 4B.** Revisar el `waitFor` redundante, la precisión de contadores y la liberación de diferidos cuando falla la primera aserción. Conservar las secuencias de teclado, abortos y protocolo que protegen regresiones.
3. **Fase 4C.** Medir carga diferida por vista, recursos iniciales, tiempo a pantalla usable y funcionamiento de MSW. Considerar la cadena de cookies y el analizador GraphQL al interpretar el tamaño antes de cambiar empaquetado.
4. **Fase 5.** Completar P06 y P08 también en Linux, conservar la matriz de specs y registrar disponibilidad del runner. Ajustar estrategias de medición según esos resultados.
