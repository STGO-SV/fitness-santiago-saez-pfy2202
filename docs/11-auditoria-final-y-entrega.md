# Auditoría final y preparación de la entrega

PFY2202 · Experiencia 3 · Semana 8 · Forma B · VitaFit

Autor: Santiago Andrés Sáez Villarroel. Punto de partida de Fase 6: `9b02d46`. Referencia técnica de Fase 5B: `7a25e3c70dcbd3c38304a302ae99449a41c5a187`. [Repositorio](https://github.com/STGO-SV/fitness-santiago-saez-pfy2202)

## Correspondencia académica

Fuentes consultadas: _PFY2202 Exp3 S8 Instrucciones específicas (forma B)_, pp. 2–3, _Pauta de evaluación sumativa_, pp. 3–5, y _Guía de aprendizaje_, pp. 4–5. La matriz identifica evidencia técnica. La calificación corresponde a la evaluación docente.

| Criterio                                 | Evidencia verificada                                                                                                                                                                                                                                                                        |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pauta 1 · Construcción y funcionamiento  | [HTML](../index.html), [React y navegación](../src/App.jsx), [CSS](../src/styles/global.css) y [modelo JavaScript del plan](../src/utils/plan.js).                                                                                                                                          |
| Forma B · Catálogo REST y datos visibles | [Handler REST](../src/mocks/handlers/entrenamientosRest.js), [tarjeta con título, duración y categoría](../src/components/entrenamientos/TarjetaEntrenamiento.jsx) y [Cypress del catálogo y filtros](../cypress/e2e/catalogo.cy.js).                                                       |
| Forma B · Fichas GraphQL                 | [Handler GraphQL](../src/mocks/handlers/entrenamientosGraphql.js), [ejercicios y repeticiones](../src/components/entrenamientos/ListaEjercicios.jsx), [calorías estimadas](../src/components/entrenamientos/ResumenEntrenamiento.jsx) y [Cypress de detalle](../cypress/e2e/detalle.cy.js). |
| Forma B · Registro y seguimiento         | [Mi plan](../src/pages/MiPlan.jsx), [persistencia versionada](../src/utils/persistenciaPlan.js) y [Cypress del plan](../cypress/e2e/plan.cy.js), incluida recarga tras completar y reversión.                                                                                               |
| Pauta 2 · Jest                           | [Configuración](../jest.config.cjs), [pruebas unitarias](../tests/unit/) y 137 casos aprobados en cada plataforma.                                                                                                                                                                          |
| Pauta 3 · RTL y servicios simulados      | [Pruebas de interfaz](../tests/integration/interfaz.test.jsx), [plan personal](../tests/integration/plan-personal.test.jsx), [servidor MSW de pruebas](../tests/setup/servidor.js) y [arranque de MSW en navegador](../src/mocks/browser.js).                                               |
| Pauta 4 · Cobertura                      | Forma B exige 70 % en sentencias, funciones y líneas. La pauta fija 90 % para el nivel superior. Los informes de ambas plataformas registran 100 % en esas tres métricas y en ramas. VitaFit exige 90 % en las cuatro. [Integración continua](10-integridad-e2e-e-integracion-continua.md)  |
| Pauta 5–6 · Cypress y recorridos         | [Configuración](../cypress.config.js), [lanzador](../scripts/ejecutar-e2e.js) y nueve casos en cuatro specs. Se supera el mínimo de cuatro casos que simulan acciones del usuario.                                                                                                          |
| Guía · Linting                           | [Reglas de ESLint](../eslint.config.js) y calidad integrada aprobada en Windows y Linux.                                                                                                                                                                                                    |
| Forma B · Entrega                        | Repositorio publicado con el patrón `fitness-nombre-apellido-siglaCurso`. El [README](../README.md) reúne instalación, comandos, resultados y evidencias. Falta entregar la URL al docente.                                                                                                 |

Las instrucciones de Forma B solicitan la URL del repositorio. La validación cruzada de plataformas, el control de integridad de informes, el umbral interno en ramas, el despliegue condicionado y el ZIP reproducible pertenecen al cierre técnico del proyecto. Las instrucciones consultadas no fijan un formato de archivo ni un nombre de ZIP.

## Resultados definitivos y evidencias

| Plataforma |                 Jest |             Cypress |      Cobertura global | Referencia                                                                                                                                          |
| ---------- | -------------------: | ------------------: | --------------------: | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Windows    | 137/137 en 16 suites | 9/9 en cuatro specs | 100 % en cada métrica | `4b082b2`, evidencia local `test-results/fase-5/20261212-053441-calidad/`                                                                           |
| Linux      | 137/137 en 16 suites | 9/9 en cuatro specs | 100 % en cada métrica | `7a25e3c`, artefacto `16601163146` de la [ejecución 48937880796](https://github.com/STGO-SV/fitness-santiago-saez-pfy2202/actions/runs/48937880796) |

Se acreditan **146 casos distintos**: 110 funcionales de Jest, 9 funcionales de Cypress y 27 de infraestructura de Jest. Las dos regresiones de Fase 5 suman **292/292 ejecuciones de casos aprobadas**. ESLint, Prettier y Vite aprobaron en ambas. Linux conserva el ZIP y los registros en `test-results/fase-5/linux-48937880796/`; las huellas y los resultados de cada etapa se registran en el [informe de integración continua](10-integridad-e2e-e-integracion-continua.md).

| Evidencia seleccionada                                                                                                                                                                                                                 | Qué acredita                                                                                                                          |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| [Catálogo y filtros](../cypress/e2e/catalogo.cy.js) y [detalle de interfaz](04-identidad-visual-y-frontend.md)                                                                                                                         | Catálogo, búsqueda y conservación de filtros. Las capturas V01–V08 citadas históricamente no se incorporan como archivos disponibles. |
| [V09 · Ficha de escritorio](evidencias/fase-3b/V09-ficha-escritorio.jpg), [V10 · Ficha móvil](evidencias/fase-3b/V10-ficha-movil.jpg) y [V11 · Ejercicios](evidencias/fase-3b/V11-lista-ejercicios.jpg)                                | Respuesta GraphQL, detalle y adaptación de la vista.                                                                                  |
| [V16 · Plan](evidencias/fase-3c/V16-plan-escritorio.jpg), [V17 · Plan móvil](evidencias/fase-3c/V17-plan-movil.jpg), [V18 · Progreso](evidencias/fase-3c/V18-progreso-parcial.jpg) y [spec de persistencia](../cypress/e2e/plan.cy.js) | Plan, seguimiento y restauración al recargar.                                                                                         |
| `jest-results.json`, `coverage-summary.json` y `cypress-results.json` de cada plataforma                                                                                                                                               | Recuento, cobertura y regresiones. Se preservan los archivos originales.                                                              |

## Accesibilidad

Se revisaron la distribución de escritorio y móvil, la navegación por teclado, el enlace de salto, el foco visible y los cambios de foco al navegar o cerrar el diálogo. Las pruebas e inspecciones de [interfaz](04-identidad-visual-y-frontend.md), [fichas](05-fichas-de-entrenamiento-y-graphql.md) y [plan](06-plan-personal-y-persistencia.md) documentan contrastes representativos, etiquetas, regiones de estado, avisos y controles. El usuario confirmó el zoom nativo al **200 % sin desbordamiento horizontal**. La evaluación con lector de pantalla permanece pendiente. El alcance de estas comprobaciones es parcial respecto de WCAG 2.2 AA.

Comprobación manual pendiente con Narrador de Windows:

1. Abrir Inicio, recorrer encabezados y usar el enlace de salto. Comprobar que el foco llegue al contenido.
2. Abrir el catálogo y recorrer búsqueda y filtros. Verificar que se lean etiquetas, valores y resultados.
3. Abrir una ficha. Escuchar el título, las calorías, la lista de ejercicios y los tiempos o repeticiones.
4. Añadir una rutina, completarla y revertirla. Comprobar anuncios, valor de progreso, nombre de la rutina y foco.
5. Abrir la confirmación de eliminación. Verificar el nombre del diálogo y el foco en Cancelar. Probar Escape y confirmar, comprobando ambos destinos del foco.

## Seguridad

La [auditoría de mitigaciones](02-auditoria-de-seguridad.md) registró **18 moderadas de desarrollo**, cero altas o críticas y cero en el informe de producción. Se verificaron las huellas de los dos JSON finales y el SHA-256 del lockfile `5030e58e9c53ba82d4dc98774145206d401d59f96ce8e62dc8d607349468ceb5`. El resumen de `npm ci` de la corrida Linux del 12 de diciembre volvió a informar **18 moderadas** entre 644 paquetes auditados. Ese resumen carece de desglose por dependencia y alcance. Una consulta nueva y separada de `npm audit --json` y `npm audit --omit=dev --json` quedó fuera del acceso autorizado al registro npm en este entorno.

La inspección de nombres y patrones de los archivos versionados no detectó credenciales, configuraciones personales, cachés, temporales ni archivos de informes sensibles. Se mantuvieron las referencias técnicas necesarias y se eliminaron atribuciones innecesarias a herramientas de asistencia en los documentos. Los originales de las auditorías y las evidencias permanecen intactos.

## Preparación del entregable

El código fuente forma el núcleo del entregable. Incluir `src/`, `public/`, `tests/`, `cypress/`, `scripts/`, `.github/workflows/`, `docs/`, README, `index.html`, `ruta-produccion.js`, el manifiesto, el lockfile y las configuraciones de Vite, ESLint, Prettier, Jest, Cypress y Git. La documentación mantiene sus recursos gráficos relativos. Para la copia académica, incorporar los seis JSON seleccionados de Windows y Linux en carpetas separadas y usar el enlace al run para la evidencia de GitHub Actions.

Excluir `.git/`, `node_modules/`, cachés, temporales, credenciales, configuraciones personales, copias de trabajo, `dist/`, informes HTML de cobertura y registros completos de experimentos. El archivo de casos ya versionado conserva su enlace en el informe histórico.

**Tamaño estimado sin comprimir:** aprox. **1,95 MB**, incluidos los seis JSON seleccionados. El tamaño del ZIP se comprobará sobre el contenido final.

La revisión de Fase 6 aprobó ESLint, Prettier y `git diff --check`. Se comprobaron 80 enlaces locales, 12 archivos JPEG y las huellas de los informes seleccionados. El código, las dependencias, las pruebas y el workflow coinciden con `9b02d46`.

## Fase 7A · GitHub Pages publicado

El push autorizado de `main` publicó `073be7892bb19d19c1759888d1ac3415930fdca6`. Coinciden el SHA remoto, el checkout de calidad y el despliegue `8499031827` de `github-pages`. La ejecución `49002772984` terminó con **success** el 12 de diciembre de 2026 a las 14:18:42 de Chile continental. El trabajo `calidad` concluyó a las 14:18:26 y `desplegar` empezó a las 14:18:30. [Ejecución de calidad y despliegue](https://github.com/STGO-SV/fitness-santiago-saez-pfy2202/actions/runs/49002772984)

| Comprobación       | Resultado                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Calidad integrada  | `npm ci`, ESLint, Prettier, Vite, Jest y Cypress aprobaron en Ubuntu 24.04.                                                                                                                                                                                                                                                                                                   |
| Jest               | **137/137** en 16 suites, 8,733 s.                                                                                                                                                                                                                                                                                                                                            |
| Cobertura          | **100 %** en sentencias (357/357), ramas (271/271), funciones (133/133) y líneas (339/339).                                                                                                                                                                                                                                                                                   |
| Cypress            | **9/9** en cuatro specs, 13,626 s, con cero fallos, pendientes u omitidas. El lanzador acreditó un informe nuevo.                                                                                                                                                                                                                                                             |
| Artefacto de Pages | El job de calidad empaquetó el mismo `dist/` probado por Cypress, sin una segunda compilación. Los seis archivos dentro del artefacto coinciden byte a byte con las respectivas respuestas públicas.                                                                                                                                                                          |
| HTTP público       | El documento principal, los bundles JavaScript y CSS, el favicon, la ilustración y `mockServiceWorker.js` devolvieron HTTP 200, con sus tipos de contenido y la subruta correcta.                                                                                                                                                                                             |
| Navegador real     | Inicio cargó, el catálogo REST mostró 12 entrenamientos y la ficha GraphQL de Fuerza funcional abrió por navegación y URL hash directa. Se añadió al plan, se verificó su persistencia tras recargar y se retiró el dato de prueba. La consola no registró errores en esos recorridos. En Chrome se verificó el worker activo y su scope exacto bajo la subruta del proyecto. |

El runner registró Node 24.22.3, npm 11.19.1, Cypress 16.4.0, Chrome 158.0.8127.88 y cuatro CPU lógicas disponibles. GitHub emitió avisos sobre acciones con runtime Node 20 ejecutadas en Node 24. Ambos trabajos terminaron satisfactoriamente.

Los ZIP originales, metadatos, respuestas HTTP y comprobaciones del navegador se conservan separados de Fase 5B en `test-results/fase-7a/run-49002772984/`. Ambos ZIP coinciden con los digests publicados por GitHub.

| Evidencia                                       | SHA-256                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------ |
| `calidad-vitafit.zip` · artefacto `16628423347` | `c75a3da72853f27a0d906917a4534a5e151983af9e02a4b44d8e29203682c651` |
| ZIP de Pages · artefacto `16629120686`          | `2d82479f17187c4da28c30f6269947142c2025b8b661d989ce1c69a18b7134fd` |
| `coverage/jest-results.json`                    | `2ce9fd1da18c96b7cf89c59fa67a35146830c4bc8140526ce02c0f4cb9f6e9e7` |
| `coverage/coverage-summary.json`                | `64cb1a70deb7de3f0e8e1701878b5c381bfbbb4554347c4c2012d349a1e8daf5` |
| `test-results/cypress-results.json`             | `e87610573941e43dd1c8d6eb5542e8eacb7610b7a02760c4c4aeb3abfe3cbb13` |

[VitaFit publicado](https://stgo-sv.github.io/fitness-santiago-saez-pfy2202/) se revisó manualmente en Fase 7B.

## Fase 7B · Revisión manual del sitio publicado

El usuario revisó VitaFit después de la publicación de `073be78`. Autorizó continuar con la entrega tras observar estos incidentes de consola. En la revisión no se observaron defectos funcionales asociados.

| Observación                                                                                                          | Comprobación y estado                                                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Uncaught (in promise) TypeError: Failed to fetch`                                                                   | La traza pasó por `passthrough (mockServiceWorker.js:439:12)` y `getResponse (mockServiceWorker.js:475:14)`. El usuario intentó reproducir el error sin éxito. La petición y la causa quedaron sin identificar. Observación no bloqueante. |
| `[FeatureLifecycle:sentence-player] Re-entrant handleLifecycle call (phase=initializing, lifecycle=init). Dropping.` | Se mostró en `chunk-QTLU7XUQ.js:585`, archivo incluido en la lista de ignorados del depurador. Su procedencia quedó sin confirmar. Observación no bloqueante.                                                                              |

En accesibilidad, el usuario confirmó el zoom nativo al 200 % sin desbordamiento horizontal. Las comprobaciones previas de teclado, foco, contraste, etiquetas y estados están documentadas en la sección de accesibilidad. La evaluación con Narrador continúa pendiente de confirmación y la revisión cubre un subconjunto de WCAG 2.2 AA.

## Fase 7C · Aceptación y entrega

La línea base de aceptación consta de **146 casos distintos** y **438/438 ejecuciones aprobadas** en tres regresiones completas. Las dos primeras corresponden a Windows y Linux en Fase 5, y la tercera a Linux en el despliegue de Fase 7A. Cada una obtuvo 137/137 Jest, 9/9 Cypress y 100 % de cobertura en las cuatro métricas.

El cierre de 7C agrega únicamente documentación. La ejecución asociada al SHA de cierre y la validación independiente del ZIP se registran en las evidencias de entrega. El ZIP se construye con los archivos versionados del commit publicado y seis informes seleccionados, identificados por plataforma, referencia de ejecución y SHA-256. La entrega al docente y la comprobación con Narrador quedan a cargo del usuario.
