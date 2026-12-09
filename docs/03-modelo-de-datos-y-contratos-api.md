# Modelo de datos y contratos API

PFY2202 · VitaFit · Fase 2

## Modelo y catálogo

La fuente canónica es `src/data/entrenamientos.js`. Contiene 12 entrenamientos, distribuidos en cuatro categorías, y 48 ejercicios. Los datos son ilustrativos para un proyecto académico. Las calorías son estimaciones de demostración.

| Categoría   | Entrenamientos                                                             |
| ----------- | -------------------------------------------------------------------------- |
| Fuerza      | Fuerza funcional, Tren superior, Tren inferior                             |
| Cardio      | Cardio HIIT, Cardio de bajo impacto, Cardio continuo                       |
| Movilidad   | Movilidad integral, Movilidad de cadera, Movilidad de hombros              |
| Resistencia | Circuito de resistencia, Resistencia muscular, Circuito de cuerpo completo |

Los entrenamientos incluyen `id`, `titulo`, `descripcion`, `categoria`, `duracionMinutos`, `dificultad`, `caloriasEstimadas` y `ejercicios`. Los identificadores son estables, únicos y usan minúsculas, dígitos y guiones. Los textos son no vacíos. Se admiten las categorías `fuerza`, `cardio`, `movilidad` y `resistencia`, y las dificultades `principiante`, `intermedia` y `avanzada`. La duración y las calorías son enteros positivos. Cada rutina admite de tres a seis ejercicios. El catálogo inicial tiene cuatro por rutina.

Cada ejercicio guarda `id`, `nombre`, `orden`, `series`, `repeticiones`, `duracionSegundos`, `descansoSegundos` e `instrucciones`. El ID combina el identificador de la rutina con una clave estable del ejercicio. `orden` empieza en uno y es consecutivo dentro de la rutina. Un ejercicio por repeticiones tiene series y repeticiones enteras positivas y duración nula. Uno cronometrado tiene duración entera positiva y series y repeticiones nulas. El descanso es un entero no negativo. Cero representa un descanso sin pausa. Los valores no aplicables son `null`.

## REST

`GET /api/entrenamientos` devuelve HTTP 200 con un arreglo de resúmenes de 12 elementos. Cada elemento incluye `id`, `titulo`, `descripcion`, `categoria`, `duracionMinutos` y `dificultad`. Un arreglo vacío también es válido. Ejemplo de un elemento:

```json
{
  "id": "fuerza-funcional",
  "titulo": "Fuerza funcional",
  "descripcion": "Movimientos de empuje, tracción, carga y estabilidad de cuerpo completo.",
  "categoria": "fuerza",
  "duracionMinutos": 45,
  "dificultad": "intermedia"
}
```

El handler proyecta esos seis campos desde la fuente canónica. Las calorías y los ejercicios se consultan mediante el detalle GraphQL. La futura interfaz obtiene los datos llamando a `listarEntrenamientos({ signal })`.

## GraphQL

`POST /graphql` recibe JSON con `operationName: "ObtenerEntrenamiento"`, el documento de consulta y `variables: { "id": "fuerza-funcional" }`.

Esquema lógico:

```graphql
type Query {
  entrenamiento(id: ID!): Entrenamiento
}

type Entrenamiento {
  id: ID!
  titulo: String!
  descripcion: String!
  categoria: String!
  duracionMinutos: Int!
  dificultad: String!
  caloriasEstimadas: Int!
  ejercicios: [Ejercicio!]!
}

type Ejercicio {
  id: ID!
  nombre: String!
  orden: Int!
  series: Int
  repeticiones: Int
  duracionSegundos: Int
  descansoSegundos: Int!
  instrucciones: String!
}
```

```graphql
query ObtenerEntrenamiento($id: ID!) {
  entrenamiento(id: $id) {
    id
    titulo
    descripcion
    categoria
    duracionMinutos
    dificultad
    caloriasEstimadas
    ejercicios {
      id
      nombre
      orden
      series
      repeticiones
      duracionSegundos
      descansoSegundos
      instrucciones
    }
  }
}
```

| Situación                         | Respuesta del endpoint                                                | Resultado de `obtenerEntrenamiento(id, { signal })` |
| --------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------- |
| ID existente                      | HTTP 200, `data.entrenamiento` con los campos solicitados.            | Objeto de detalle.                                  |
| ID inexistente                    | HTTP 200, `{"data":{"entrenamiento":null}}`.                          | `null`.                                             |
| ID ausente, vacío o de otro tipo  | HTTP 200, `errors` con mensaje y `extensions.code: "BAD_USER_INPUT"`. | Error `graphql` con el arreglo original.            |
| Error GraphQL con datos parciales | HTTP 200 con `errors` no vacío.                                       | Error `graphql`.                                    |
| Error de servidor                 | HTTP fuera del rango 2xx.                                             | Error `http` con estado.                            |
| Error de conexión                 | `fetch` rechaza.                                                      | Error `red` con causa.                              |

El mock reconoce la operación nombrada y aplica el contrato de variables. El SDL documenta la forma lógica. La simulación devuelve la proyección fija de esa consulta, sin ejecutar un esquema general ni resolver selecciones arbitrarias. Los IDs enviados en JSON son cadenas. El identificador viaja como variable y el documento GraphQL permanece fijo.

## Arquitectura, errores y cancelación

| Módulo                                                            | Responsabilidad                                                                                                                     |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `src/data/entrenamientos.js`                                      | Catálogo y constructores de rutinas, ejercicios y orden.                                                                            |
| `src/utils/rutasApi.js`                                           | Resuelve los endpoints absolutos bajo `import.meta.env.BASE_URL`. En producción, se antepone `/fitness-santiago-saez-pfy2202/`.     |
| `src/services/clienteHttp.js`                                     | Ejecuta `fetch`, valida HTTP y analiza JSON. Expone `ErrorSolicitud` con `codigo`, `estado`, `errores` y `cause` según corresponda. |
| `src/services/contratos.js`                                       | Contiene el documento fijo de GraphQL y las comprobaciones de forma de resumen y detalle.                                           |
| `src/services/entrenamientosRest.js` y `entrenamientosGraphql.js` | Son los puntos de acceso para la futura interfaz. Los servicios obtienen datos por HTTP.                                            |
| `src/mocks/handlers.js` y `src/mocks/handlers/`                   | Construyen los handlers compartidos. Emparejan método, URL y, para GraphQL, la operación nombrada.                                  |
| `src/mocks/browser.js` y `tests/setup/servidor.js`                | Usan la fábrica común con `setupWorker` y `setupServer`. Jest usa modo estricto y restablece los handlers entre casos.              |

La señal llega a `fetch`. Un rechazo durante la solicitud o la lectura del cuerpo con la señal abortada se clasifica como `cancelada`. Un JSON ilegible o una respuesta con forma incompatible se clasifica como `respuesta-invalida`. GraphQL admite `errors` ausente o vacío para respuestas válidas. Un arreglo con errores válidos tiene prioridad sobre los datos parciales.

## Matriz de pruebas

| Suite          | Comportamientos verificados                                                                                                                                |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Modelo         | Distribución, IDs, dificultades, duraciones, cantidades, orden y nulabilidad.                                                                              |
| REST           | Campos públicos, catálogo lleno y vacío, reemplazo y restablecimiento, fallos de red y HTTP, respuesta inválida y cancelación.                             |
| GraphQL        | Equivalencia con REST, variables, ejercicios y calorías, ausencia, variables inválidas, errores HTTP, de red y de GraphQL, formas inválidas y cancelación. |
| MSW            | Ambos servicios bajo la subruta de producción y rechazo estricto de solicitudes ajenas a los contratos.                                                    |
| Arranque y RTL | Renderizado de la aplicación y manejo del inicio exitoso o fallido del worker.                                                                             |

## Validación y tamaño del paquete

ESLint y Prettier aprobaron. Jest aprobó 38/38 pruebas en siete suites, con cero fallidas u omitidas. Se mantuvieron los umbrales de 90 %. Se verificó que las 24 dependencias directas instaladas coinciden con el lockfile y que npm no tiene scripts pendientes de revisión. El manifiesto, el lockfile, el workflow, la configuración de Cypress y el service worker versionado coinciden con el cierre de infraestructura. Semana 7 conservó su HEAD y su árbol limpio.

| Archivo bajo `src/`                       | Sentencias | Funciones | Líneas | Ramas |
| ----------------------------------------- | ---------- | --------- | ------ | ----- |
| Global                                    | 69/69      | 29/29     | 68/68  | 43/43 |
| `App.jsx`                                 | 1/1        | 1/1       | 1/1    | 0/0   |
| `main.jsx`                                | 5/5        | 2/2       | 5/5    | 0/0   |
| `data/entrenamientos.js`                  | 5/5        | 4/4       | 5/5    | 0/0   |
| `mocks/browser.js`                        | 2/2        | 1/1       | 2/2    | 0/0   |
| `mocks/handlers.js`                       | 2/2        | 1/1       | 2/2    | 0/0   |
| `mocks/handlers/entrenamientosGraphql.js` | 8/8        | 4/4       | 7/7    | 8/8   |
| `mocks/handlers/entrenamientosRest.js`    | 3/3        | 3/3       | 3/3    | 0/0   |
| `services/clienteHttp.js`                 | 16/16      | 3/3       | 16/16  | 5/5   |
| `services/contratos.js`                   | 9/9        | 6/6       | 9/9    | 11/11 |
| `services/entrenamientosGraphql.js`       | 12/12      | 2/2       | 12/12  | 13/13 |
| `services/entrenamientosRest.js`          | 4/4        | 1/1       | 4/4    | 5/5   |
| `utils/rutasApi.js`                       | 2/2        | 1/1       | 2/2    | 1/1   |

Los cuatro resultados globales son 100 %. Una celda `0/0` indica que el archivo carece de ramas instrumentables.

| Medición de Vite               | Línea base | Fase 2    | Diferencia |
| ------------------------------ | ---------- | --------- | ---------- |
| JavaScript minificado          | 605,76 kB  | 687,03 kB | +81,27 kB  |
| JavaScript comprimido con gzip | 217,93 kB  | 241,95 kB | +24,02 kB  |

El grafo del chunk, medido con `chunk.modules` en memoria, incluyó 10 módulos de React, React DOM y scheduler, 30 de MSW y su familia de paquetes, y 18 de GraphQL. Las longitudes renderizadas de esos grupos antes de atribuir la minificación conjunta fueron aproximadamente 563,0 kB, 214,8 kB y 57,9 kB respectivamente. Otras dependencias aportaron 393,6 kB de longitud renderizada. Estas longitudes sirven para localizar contribuciones, mientras que la tabla usa los tamaños finales de Vite. React Router y `cross-spawn` estuvieron ausentes del grafo. El aviso por tamaño sigue activo.

La compilación incluyó la subruta de producción. En la sesión restringida, `npm run test:quality` aprobó lint, formato, Jest, cobertura y build, y llegó hasta la comprobación HTTP de Vite Preview, que devolvió `connect EACCES 127.0.0.1:4173`.

La ejecución posterior en Windows del 8 de diciembre de 2026 confirmó 38/38 pruebas de Jest y 1/1 de Cypress. Cypress 16.4.0 con Chrome 158.0.8127.109 verificó que VitaFit arrancó con el service worker activo en la subruta de producción. El caso aprobó en el primer intento, con aislamiento activo. Los informes originales de Windows se conservan en `test-results/fase-2/jest-windows.json` y `test-results/fase-2/cypress-windows.json`.

## Regresión tras las mitigaciones

Antes de abrir esta fase, Santiago validó en Windows las mitigaciones registradas en la [auditoría de dependencias](02-auditoria-de-seguridad.md). El resultado fue 38/38 en siete suites Jest y 1/1 en Cypress, con 100 % en las cuatro métricas de cobertura, ESLint sin errores ni advertencias, Prettier aprobado y cero scripts de instalación pendientes. La compilación volvió a informar `index-CahnluFF.js`, 687,03 kB minificados y 241,95 kB gzip. El nombre y los tamaños coinciden con los informados previamente. La verificación independiente y la publicación se registran por separado.

## Fase 3

La futura interfaz puede usar páginas para catálogo y detalle, filtros en memoria sobre los resúmenes y navegación mediante IDs estables. Los hooks de consulta pueden crear un `AbortController` por solicitud y cancelar al desmontar, al cambiar de ID o al invalidar la consulta. El detalle puede separar los estados de carga, ausencia y error usando los resultados documentados aquí.
