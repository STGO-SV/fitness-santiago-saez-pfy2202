# Fichas de entrenamiento e integración GraphQL

PFY2202 · Semana 8 · Forma B · Fase 3B

La ruta `#/entrenamientos/:id` muestra la ficha individual de un entrenamiento. La página consulta los metadatos y ejercicios mediante GraphQL y ofrece un regreso al contexto de búsqueda del catálogo.

## Arquitectura

| Módulo                                                                | Responsabilidad                                                                                           |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `src/App.jsx` y `src/pages/DetalleEntrenamiento.jsx`                  | Ruta hash, lectura del ID, encabezado, enlace de retorno y estados de la página.                          |
| `src/hooks/useEntrenamiento.js`                                       | Vincula el ID de ruta con el servicio y distingue una respuesta nula.                                     |
| `src/hooks/useConsulta.js`                                            | Ciclo cancelable, intento activo, resultado y reintento, compartidos con `useEntrenamientos.js`.          |
| `src/services/entrenamientosGraphql.js` y `src/services/contratos.js` | Servicio, documento y validación existentes.                                                              |
| `ResumenEntrenamiento.jsx` e `IndicadorDificultad.jsx`                | Cuatro indicadores, ID y nota de calorías. El SVG redundante queda oculto para tecnologías de asistencia. |
| `ListaEjercicios.jsx`                                                 | Ordena una copia por `orden` y renderiza una lista ordenada con tarjetas.                                 |
| `EstadoConsulta.jsx`                                                  | Estado accesible de carga y alerta con reintento para los dos servicios.                                  |
| `src/styles/detalle.css` y `src/styles/tokens.css`                    | Distribución responsiva de la ficha y escala de color de dificultad.                                      |

## Consulta, cancelación y errores

La página lee `id` con `useParams`. `useEntrenamiento` ejecuta `obtenerEntrenamiento(id, { signal })`. El servicio envía un POST a la ruta GraphQL de la subruta de producción con `operationName: "ObtenerEntrenamiento"` y `variables: { id }`. El mismo service worker que atiende REST procesa la operación con los datos canónicos.

Cada ejecución crea su controlador y su señal. El efecto aborta en el cambio de ID, al desmontar o al empezar un nuevo intento. Una continuación abortada se descarta. El resultado se asocia al callback de consulta y al número de intento, de modo que el render proporciona carga cuando la identidad vigente cambia incluso antes de la limpieza del efecto. StrictMode puede iniciar una primera ejecución y cancelarla antes de iniciar la segunda.

| Resultado                                       | Presentación                                                                                                                                                                     |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Solicitud activa                                | Encabezado y enlace de retorno disponibles. Un único `role="status"` anuncia la carga.                                                                                           |
| Detalle válido                                  | Categoría, título, descripción, resumen, ejercicios y sección informativa de Mi plan.                                                                                            |
| `data.entrenamiento: null`                      | Encabezado «Entrenamiento no encontrado», explicación y enlace al catálogo.                                                                                                      |
| `http`, `red`, `respuesta-invalida` o `graphql` | Mensaje específico de cara al usuario con `role="alert"` y botón «Reintentar». El hook conserva el objeto de error clasificado y la interfaz muestra su mensaje de presentación. |
| Cancelación por sustitución o salida            | La vista del destino o de la consulta vigente conserva su propio estado.                                                                                                         |

## Metadatos y ejercicios

El resumen presenta duración, dificultad, calorías estimadas y cantidad de ejercicios calculada desde el arreglo recibido. La nota identifica las calorías como una estimación ilustrativa. El ID se puede leer en el resumen. La dificultad se comunica con texto y con una, dos o tres barras. Su geometría, colores y tokens están documentados en el [sistema de diseño](04-identidad-visual-y-frontend.md#extensión-de-la-identidad-en-fase-3b).

La lista conserva el número recibido en `orden` y usa el ID del ejercicio como clave. Presenta series y repeticiones cuando están disponibles y rotula como duración los segundos de los ejercicios cronometrados. Omite los campos nulos, conserva las instrucciones recibidas y muestra «Sin descanso» cuando el servicio entrega cero segundos de descanso. Las cantidades de minutos, ejercicios, series, repeticiones y segundos usan singular o plural según su valor.

## Navegación y accesibilidad

La tarjeta del catálogo continúa pasando su URL de origen en el estado de navegación. La ficha acepta ese origen cuando apunta al listado local. Si se abre directamente, usa el enlace del contexto de `LayoutPrincipal`, que ya recuerda la última búsqueda válida de la sesión y tiene una ruta al catálogo completo como destino inicial. Atrás y Adelante mantienen el historial del router. El catálogo conserva la sincronización de sus filtros mediante `useOptimistic`.

En móvil, la ficha apila el resumen, la lista y la sección informativa del plan. A partir de 560 px, los indicadores admiten dos columnas. A partir de 992 px, la lista de ejercicios ocupa el área principal y el resumen y el plan quedan en la columna lateral. Las instrucciones conservan espacios de lectura y el diseño fluye con el ancho disponible.

La ficha contiene un `h1`, secciones con `h2`, ejercicios con `h3`, un resumen `dl` y una lista nativa `ol`. Reutiliza el foco visible, el salto al contenido y el movimiento reducido del layout. El enlace de retorno mide como mínimo 44 px de alto y tiene foco lima contra carbón. Los niveles de dificultad conservan etiquetas de texto. WCAG 2.2 AA es el objetivo interno de diseño.

## Matriz automatizada

| Verificación                                                                                               | Prueba                                                                             |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| ID de ruta, variables, título, descripción, indicadores, ID visible y ejercicios recibidos en orden        | `detalle-entrenamiento.test.jsx`, con App, RTL y MSW                               |
| Repeticiones, duración, instrucciones, campos nulos y descanso cero                                        | `detalle-entrenamiento.test.jsx`, con datos del contrato                           |
| Carga, detalle inexistente, HTTP y reintento, red, errores GraphQL con HTTP 200 y respuesta inválida       | `detalle-entrenamiento.test.jsx`, con MSW                                          |
| StrictMode, ID pendiente, ocultación del detalle previo, cambio de intento, desmontaje y respuesta antigua | `consulta-detalle.test.jsx`, con promesas controladas                              |
| Tres niveles, geometría, barras activas, contorno y valores de los tokens                                  | `indicador-dificultad.test.jsx`                                                    |
| Retorno completo, URL filtrada íntegra, acceso directo, Atrás y Adelante, Inicio y Mi plan                 | `detalle-entrenamiento.test.jsx`, `interfaz.test.jsx` y `detalle.cy.js`            |
| Escritura consecutiva, Backspace, sincronización URL, limpieza y solicitudes REST durante la búsqueda      | Casos conservados en `interfaz.test.jsx` y `catalogo.cy.js`                        |
| Worker de producción, consulta de ficha, filtros, acceso directo, recarga e ID inexistente                 | Tres casos conservados y dos nuevos en Cypress, sobre la compilación de producción |

## Validación manual y evidencias

| ID  | Captura real de la compilación de producción                                          | Comprobación                                                                                          |
| --- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| V09 | [Ficha de Fuerza funcional · escritorio](evidencias/fase-3b/V09-ficha-escritorio.jpg) | Encabezado carbón, ejercicios a la izquierda, resumen a la derecha e indicador naranja de dos barras. |
| V10 | [Ficha de Fuerza funcional · móvil](evidencias/fase-3b/V10-ficha-movil.jpg)           | Lectura de arriba abajo, enlace de retorno visible y ausencia de desplazamiento horizontal.           |
| V11 | [Lista de Fuerza funcional](evidencias/fase-3b/V11-lista-ejercicios.jpg)              | Orden 1 a 4, series, repeticiones, duración, descanso e instrucciones.                                |
| V12 | [Ficha de ID inexistente](evidencias/fase-3b/V12-entrenamiento-inexistente.jpg)       | Mensaje explicativo y retorno operativo al catálogo.                                                  |

Se comprobó en navegador la ausencia de desbordamiento horizontal en los cinco anchos solicitados, 320, 375, 768, 1024 y 1440 px. La distribución principal queda apilada en los tres primeros y en dos columnas en los dos últimos. En Chrome, el zoom nativo marcó 200 % y se revisó el reflujo del encabezado y de los ejercicios. El enlace de retorno midió 44 px y mostró contorno lima con Tab. Se activó con Enter, se comprobó la recarga de la ficha y regresó al catálogo con la misma URL de cuatro filtros. El navegador mostró correctamente las barras verdes de Tren superior, naranjas de Fuerza funcional y rojas de Tren inferior.

El contraste calculado fue 13,62:1 para lima sobre carbón y 6,36:1 para texto secundario sobre blanco. Los rellenos verde, naranja y rojo alcanzan respectivamente 4,74:1, 3,87:1 y 5,40:1 contra blanco. El contorno de las barras inactivas alcanza 3,78:1. La inspección del árbol accesible confirmó jerarquía, etiquetas, lista, posiciones e instrucciones. La carga, la alerta y el reintento se comprobaron con RTL. Queda pendiente una evaluación completa con lector de pantalla.

## Resultados y tamaño de compilación

| Comprobación                                       | Resultado                                                                                                                                                                                                                                             |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Jest, RTL y MSW                                    | 68/68 en 12 suites. Se conservaron los 56 casos de Fase 3A.2 y se añadieron 12.                                                                                                                                                                       |
| Cobertura global                                   | Sentencias 100 %, funciones 100 %, líneas 100 %, ramas 96,57 %. Las cuatro métricas superaron el umbral del 90 %.                                                                                                                                     |
| ESLint, Prettier, compilación y `git diff --check` | Aprobados.                                                                                                                                                                                                                                            |
| Cypress 16.4.0 en Windows                          | **5/5** en tres specs, con Chrome 158 headless y Node.js 24.11.0. El usuario ejecutó `npm.cmd run test:e2e:preview` desde PowerShell 7. Cero fallos, pendientes u omitidos. Cypress informó siete segundos.                                           |
| Consolidado funcional                              | **73/73** en la referencia `74795fd`, con 68 casos Jest, RTL y MSW y cinco casos Cypress.                                                                                                                                                             |
| Integridad                                         | Lockfile idéntico a `154758a`, objeto Git `d95b0864768182e3d2b61f5bf9d19485f0eb6182`. Se conservaron el manifiesto, la política allowScripts, los contratos, los datos canónicos, la configuración de Cypress y GitHub Actions, y el arranque de MSW. |

| Compilación                | JS minificado | JS gzip   | CSS minificado | CSS gzip |
| -------------------------- | ------------- | --------- | -------------- | -------- |
| Fase 2                     | 687,03 kB     | 241,95 kB | —              | —        |
| Fase 3A                    | 739,08 kB     | 259,51 kB | 9,85 kB        | —        |
| Fase 3A.2                  | 739,83 kB     | 259,77 kB | 9,85 kB        | 2,74 kB  |
| Fase 3B                    | 745,99 kB     | 261,54 kB | 12,22 kB       | 3,19 kB  |
| Diferencia respecto a 3A.2 | +6,16 kB      | +1,77 kB  | +2,37 kB       | +0,45 kB |

Vite continúa notificando el tamaño del bloque JavaScript.

## Fase 3B.1 · Integridad del lanzador Cypress

Una sonda reprodujo en `74795fd` el código 0 sin regeneración del informe. En ese entorno, la API de Cypress conectaba la entrada estándar del padre al hijo. El cierre de esa entrada disparaba el listener de Vite Preview, que cierra el servidor y llama a `process.exit()`. La traza registró esa llamada sin código y la salida 0 antes de que se resolviera `cypress.run()`. El hash del informe anterior quedó idéntico. La terminación `0x80000003` de la ejecución directa se registró por separado.

El lanzador sigue iniciando Vite Preview en un puerto estricto y comprobando el HTML de la subruta con el límite de cinco segundos original. Después ejecuta el CLI local de Cypress sin shell ni entrada estándar enlazada. Captura el error de inicio y espera `close`, con código y señal. El estado de salida inicial es de fallo y solo cambia al completar Cypress, validar el informe y cerrar Vite en `finally`.

El evento `after:run` escribe el informe en un directorio temporal exclusivo de la ejecución. El lanzador exige código 0, JSON válido, conteos coherentes con los resultados por spec, al menos una prueba aprobada y ausencia de fallos. Solo entonces publica `test-results/cypress-results.json`. Ante un fallo, se elimina el directorio temporal y se conserva el último informe publicado como evidencia histórica. El archivo existente por sí solo no acredita éxito de una ejecución posterior.

El workflow de Ubuntu 24.04 conserva su cadena `test:quality` y publica los informes y capturas aun si falla. El lanzador usa el mismo Node, el CLI del proyecto y las API de procesos y rutas de Node en Windows y Linux. El entorno local denegó el acceso a WSL y no disponía del motor de Docker para ejecutar una validación Linux.

Las 16 pruebas de infraestructura están en `tests/integration/lanzador-e2e.test.js`. Usan procesos Node controlados para probar salida satisfactoria, código no cero aunque exista un resultado, error de inicio, informe ausente o residual, JSON inválido, conteos incoherentes, cero ejecuciones, solo pendientes y pruebas fallidas. Los eventos simulados cubren señal, ausencia de código y las representaciones con y sin signo de `0x80000003`. Un Preview simulado comprueba que una salida anticipada conserva el código de fallo del lanzador. Estas pruebas se contabilizan aparte de los 73 casos funcionales.

La regresión local aprobó 84/84 casos Jest en 13 suites, con 68 funcionales y 16 de infraestructura. ESLint, Prettier, la compilación y `git diff --check` aprobaron. La cobertura y los tamaños de Fase 3B permanecen en los valores de las tablas anteriores.

La revisión automática bloqueó la ejecución integrada del entorno de Codex por posible transmisión de telemetría no verificada a Application Insights. El usuario ejecutó después el lanzador corregido en Windows y confirmó el código de salida 0. El nuevo informe del 10 de diciembre de 2026, a las 02:00:42 de Chile, registra **5/5 pruebas en tres specs**, con cero fallos, pendientes u omitidos, Cypress 16.4.0 y Chrome 158.0.8127.109. Su huella SHA-256 difiere de la del informe de `74795fd`, que se conservó. El resultado valida en Windows la emisión de evidencia nueva con el lanzador corregido. El consolidado funcional sigue siendo 73/73.

Para validar el lanzador actualizado en PowerShell, ejecutar `npm.cmd run test:e2e:preview` desde la raíz del proyecto. El script usa el puerto 4173 y admite `$env:E2E_PORT = '4187'` si se necesita un puerto disponible. La última línea de confirmación indica cuántas pruebas respalda el informe nuevo.

## Preparación de Fase 3C

El punto de integración visual es la sección «Mi plan» de la ficha. La implementación futura puede vincular cada entrada del plan con el ID canónico, consultar la ficha mediante el servicio existente y definir criterios para duplicados e IDs que ya no existan antes de añadir persistencia.
