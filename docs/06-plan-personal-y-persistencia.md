# Plan personal y persistencia

PFY2202 · Semana 8 · Forma B · Fase 3C

Referencia de partida: `fc8dd21`.

## Modelo y ciclo de estado

```json
{
  "version": 1,
  "entrenamientos": [
    {
      "entrenamientoId": "fuerza-funcional",
      "fechaIncorporacion": "2026-12-10T04:30:00.000Z",
      "fechaCompletado": null
    }
  ]
}
```

El ID canónico es único. El arreglo conserva el orden de incorporación. Las fechas se guardan como ISO 8601 UTC canónico y la interfaz presenta la fecha de cumplimiento en español. Una fecha de cumplimiento anterior a la incorporación invalida la entrada. El estado pendiente o completado, los totales y el porcentaje se derivan de los datos. Los ejercicios y los metadatos se consultan cuando se necesitan.

| Módulo                                               | Responsabilidad                                                                                  |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `utils/plan.js`                                      | Validación, estado vacío, transiciones puras, filtros y totales.                                 |
| `utils/persistenciaPlan.js`                          | Lectura, serialización y clasificación de fallos en `vitafit:plan:v1`.                           |
| `PlanProvider` y `usePlan`                           | Contexto compartido por todas las rutas y anuncios accesibles.                                   |
| `AccionesPlan` y `AvisoPlan`                         | Incorporación desde una ficha válida, estado de incorporación y recuperación del almacenamiento. |
| `MiPlan`, `ResumenPlan` y `TarjetaEntrenamientoPlan` | Resumen, filtros, catálogo REST, estado de cumplimiento y enlaces.                               |
| `ConfirmacionEliminar`                               | Confirmación modal, cancelación con Escape y restablecimiento del foco.                          |

El proveedor monta una sesión mediante el inicializador de `useState` y permanece sobre las rutas. Cada evento aplica el reducer puro a la última sesión y publica el estado derivado. Una referencia actualizada exclusivamente desde los eventos permite procesar acciones consecutivas antes del siguiente render. El reloj y las escrituras se ejecutan fuera del reducer. StrictMode puede repetir la lectura inicial sin provocar escrituras.

| Operación                        | Efecto                                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Incorporar                       | Añade el ID válido con fecha de incorporación y cumplimiento nulo. Repetir el alta conserva la entrada original.                |
| Completar                        | Registra la primera fecha válida de cumplimiento. El proveedor usa la fecha de incorporación como mínimo si el reloj retrocede. |
| Revertir                         | Restablece el cumplimiento a `null` y conserva la incorporación.                                                                |
| Eliminar                         | Retira la entrada del plan al confirmar. Cancelar conserva la entrada.                                                          |
| ID inexistente o acción inválida | Conserva el estado previo.                                                                                                      |

## Persistencia y recuperación

| Condición                                                    | Comportamiento                                                                                                                                                                                  |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Clave ausente                                                | Abre un plan vacío en memoria. La primera mutación válida crea la clave.                                                                                                                        |
| Versión 1 válida                                             | Carga y valida antes de mostrar el estado. Las próximas escrituras proyectan exclusivamente los campos del modelo.                                                                              |
| JSON, estructura, versión, duplicados, ID o fechas inválidos | Abre una sesión vacía en memoria y conserva íntegro el texto original. El usuario puede autorizar su sustitución mediante «Reemplazar datos guardados», que guarda el plan actual de la sesión. |
| Error de lectura                                             | Avisa y mantiene los cambios en memoria para proteger el dato desconocido. Una recarga permite volver a intentar la lectura.                                                                    |
| Error de escritura o cuota agotada                           | Avisa y conserva la sesión en memoria. Una mutación posterior o «Reintentar guardado» vuelve a intentar la escritura.                                                                           |

El plan es local al navegador y al origen. Cada pestaña mantiene su propia sesión y puede sobrescribir la última edición de otra pestaña si ambas guardan cambios. El proyecto no ofrece sincronización simultánea entre pestañas ni historial independiente.

## Servicios, progreso y navegación

La ficha reutiliza GraphQL y ofrece el alta solo cuando la consulta ha devuelto un entrenamiento válido. Mi plan monta `useEntrenamientos` únicamente cuando hay entradas y relaciona sus IDs con el catálogo REST. El estado de carga y el fallo temporal se distinguen de un ID que falte en una respuesta REST satisfactoria.

Un entrenamiento retirado muestra su ID y conserva el estado de cumplimiento y su fecha si corresponde. Puede eliminarse con confirmación. Sigue contando en el total y en el estado almacenado mientras permanezca en el plan. El avance es `Math.round(completados / total * 100)`, con cero si el plan está vacío. Los tres filtros modifican únicamente la vista.

La ficha admite el retorno contextual a `/mi-plan` y conserva el retorno a la URL exacta del catálogo de origen. Una ficha directa usa el catálogo del layout. La navegación Inicio → Entrenamientos continúa utilizando la última combinación válida de filtros. Mi plan utiliza un filtro independiente y su recarga recupera las entradas persistidas.

## Diseño y accesibilidad

El encabezado conserva carbón y lima. Las tarjetas reutilizan superficies, tipografía, controles y el indicador SVG de dificultad. El resumen de la ficha incorporó iconos locales de calorías y ejercicios en su composición existente.

El resumen del plan ofrece un elemento `progress` con nombre accesible y porcentaje textual. Las mutaciones usan una región de anuncio cortés. La confirmación modal nativa coloca el foco en Cancelar, bloquea el fondo y lo devuelve al control de eliminación al cancelar. Al confirmar lleva el foco al encabezado del plan. El enlace de la ficha recibe el foco tras incorporar. Se conserva la regla global de movimiento reducido.

Se comprobó ausencia de desbordamiento horizontal en 320, 375, 768, 1024 y 1440 px y el comportamiento real de Escape en el diálogo. El usuario comprobó manualmente el zoom nativo al 200 % sin desbordamiento horizontal. La evaluación con lector de pantalla queda pendiente. La conexión local se interrumpió después de capturar las vistas, durante la recarga. La restauración del plan tras remontar se cubre con RTL.

## Matriz de pruebas

| Pruebas                     | Comportamientos cubiertos                                                                                               |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `plan.test.js`              | Reglas puras, fechas, orden, inmutabilidad, repetición, progreso y filtros.                                             |
| `persistencia-plan.test.js` | Clave ausente, recuperación, altas, cumplimiento, eliminación y fallos controlados de lectura y escritura.              |
| `plan-personal.test.jsx`    | StrictMode, fichas GraphQL, metadatos REST, reintento, ID retirado, progreso, recuperación, diálogo, foco y navegación. |
| `plan.cy.js`                | Cuatro casos nuevos de alta sin duplicados, cumplimiento y recarga, eliminación y recuperación de datos inválidos.      |
| Suites heredadas            | Se conservan los 84 casos Jest, incluidos los 16 de infraestructura, y los cinco casos Cypress.                         |

## Evidencias visuales

Capturas obtenidas de una compilación de producción servida en loopback con el service worker real.

| ID  | Vista                                                                                  |
| --- | -------------------------------------------------------------------------------------- |
| V13 | [Ficha con acción Añadir a mi plan](evidencias/fase-3c/V13-ficha-accion.jpg)           |
| V14 | [Ficha de entrenamiento incorporado](evidencias/fase-3c/V14-ficha-incorporada.jpg)     |
| V15 | [Mi plan vacío](evidencias/fase-3c/V15-plan-vacio.jpg)                                 |
| V16 | [Mi plan con entrenamientos en escritorio](evidencias/fase-3c/V16-plan-escritorio.jpg) |
| V17 | [Mi plan en móvil](evidencias/fase-3c/V17-plan-movil.jpg)                              |
| V18 | [Progreso parcial](evidencias/fase-3c/V18-progreso-parcial.jpg)                        |
| V19 | [Filtro de completados](evidencias/fase-3c/V19-filtro-completados.jpg)                 |
| V20 | [Confirmación de eliminación](evidencias/fase-3c/V20-confirmacion.jpg)                 |

## Resultados y comprobaciones pendientes

Los informes de Windows del 10 de diciembre de 2026 respaldan **129/129 pruebas automatizadas**, incluidas **113 funcionales y 16 de infraestructura**. Jest registró 120 casos, 84 heredados y 36 nuevos. El informe Cypress de nueve casos tiene una huella distinta de la del informe de cinco casos de Fase 3B.1. Estos resultados corresponden a ejecuciones separadas de cobertura y E2E.

| Comprobación                                | Resultado                                                                                                                                                                                                              |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint, Prettier y `git diff --check`       | Aprobados.                                                                                                                                                                                                             |
| Compilación de producción                   | Aprobada. Los recursos apuntan a la subruta del proyecto y el worker compilado coincide con el versionado.                                                                                                             |
| Jest, RTL y MSW                             | **120/120** en 16 suites. Incluye 104 casos funcionales y 16 de infraestructura. Se aprobaron los 18 casos del modelo, 8 de persistencia y 10 de integración del plan.                                                 |
| Cobertura global                            | **99,15 %** en sentencias, **100 %** en funciones, **100 %** en líneas y **95,57 %** en ramas. Las cuatro métricas superan el umbral del 90 %.                                                                         |
| Cypress                                     | **9/9** en cuatro specs, con cero fallos, pendientes u omitidos. Cypress 16.4.0 y Chrome 158.0.8127.109. Duración de pruebas informada de 12,674 s.                                                                    |
| Intento integrado en el entorno restringido | La revisión automática bloqueó el proceso por posible transmisión no autorizada a Application Insights. Los informes posteriores de Windows verifican Jest y Cypress.                                                  |
| Integridad                                  | Manifiesto, lockfile, política allowScripts, datos canónicos, contratos, umbrales, service worker, configuración y lanzador Cypress, y workflow preservados. El código del plan no introduce destinos de red externos. |

### Diagnóstico del intento inicial

| Comprobación                                      | Resultado histórico                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Compilación de producción                         | Aprobada. Los recursos apuntan a la subruta del proyecto y el worker compilado coincide con el versionado.                                                                                                                                                                                                   |
| Diagnóstico Jest enfocado                         | 35 de 36 casos en la primera ejecución. Se ajustó la comprobación de filtros recordados para comparar sus pares clave-valor, dado que el layout los serializa en otro orden. El retorno directo desde la ficha sigue comprobando la URL exacta.                                                              |
| Comprobación local sin Jest                       | 14 aserciones del modelo y la persistencia final aprobadas con Node, incluyendo duplicados, progreso, fechas anteriores a la incorporación y cuota agotada.                                                                                                                                                  |
| Regresión completa, cobertura y calidad integrada | La revisión automática bloqueó los procesos por posible transmisión no autorizada a Application Insights. La cobertura de Fase 3C se acreditó después con los informes Windows de la tabla anterior. Como referencia histórica, Fase 3B.1 obtuvo 100 % en sentencias, funciones y líneas y 96,57 % en ramas. |
| Cypress                                           | Nueve casos definidos en cuatro specs. La ejecución integrada quedó bloqueada y el informe de cinco casos de Fase 3B.1 conserva su huella. No constituye evidencia para Fase 3C.                                                                                                                             |

| Compilación | JS minificado | JS gzip   | CSS minificado | CSS gzip |
| ----------- | ------------- | --------- | -------------- | -------- |
| Fase 3B.1   | 745,99 kB     | 261,54 kB | 12,22 kB       | 3,19 kB  |
| Fase 3C     | 756,35 kB     | 264,26 kB | 14,14 kB       | 3,53 kB  |
| Diferencia  | +10,36 kB     | +2,72 kB  | +1,92 kB       | +0,34 kB |

Vite conserva su aviso de tamaño. Comprobar con lector de pantalla el nombre y el valor del progreso, los anuncios y el foco al cerrar el diálogo.

## Revisión posterior

La calidad posterior en Windows y Linux está registrada en el [informe de integración continua](10-integridad-e2e-e-integracion-continua.md). La revisión con lector de pantalla permanece pendiente.
