# VitaFit

Proyecto de Desarrollo Frontend II (PFY2202), Experiencia 3, Semana 8, Forma B. VitaFit permite buscar entrenamientos en un catálogo REST y consultar fichas individuales mediante GraphQL. Los dos servicios se simulan con MSW.

## Requisitos e instalación

- Node.js 24 y npm.
- Google Chrome para ejecutar Cypress.
- React, React Router, Vite, Jest, React Testing Library, MSW, GraphQL, Cypress, ESLint y Prettier.

```sh
npm ci
npm run dev
```

Vite indica la URL de desarrollo en la terminal. Para comprobar la compilación localmente, ejecuta `npm run build` y luego `npm run preview`. La previsualización se abre en `http://127.0.0.1:4173/fitness-santiago-saez-pfy2202/`.

El service worker versionado se genera con el CLI de MSW. Ejecuta `npm run msw:init` al actualizar MSW y revisa el cambio en `public/mockServiceWorker.js`.

## Scripts

| Comando                    | Finalidad                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------- |
| `npm run dev`              | Sirve la aplicación con Vite.                                                         |
| `npm run build`            | Compila en `dist/` con la subruta de GitHub Pages.                                    |
| `npm run preview`          | Sirve la compilación en el puerto 4173.                                               |
| `npm run lint`             | Ejecuta ESLint con cero advertencias permitidas.                                      |
| `npm run format:check`     | Comprueba el formato con Prettier.                                                    |
| `npm run format`           | Aplica el formato de Prettier.                                                        |
| `npm test`                 | Ejecuta las pruebas Jest y React Testing Library.                                     |
| `npm run test:coverage`    | Genera informes de Jest y exige 90 % global de sentencias, funciones, líneas y ramas. |
| `npm run test:e2e`         | Ejecuta Cypress contra una instancia de Vite Preview ya activa.                       |
| `npm run test:e2e:dist`    | Sirve `dist/`, ejecuta Cypress en Chrome y cierra el servidor.                        |
| `npm run test:e2e:preview` | Compila y luego ejecuta `test:e2e:dist`.                                              |
| `npm run test:quality`     | Ejecuta lint, formato, Jest con cobertura, build y Cypress.                           |
| `npm run msw:init`         | Genera el service worker en `public/`.                                                |

Los informes de Jest se generan en `coverage/` y el lanzador de Cypress conserva su resultado en `test-results/`. Si Cypress registra un fallo de prueba, guarda las capturas en `cypress/screenshots/`.

La regresión completa acredita todos los specs en `test-results/cypress-results.json`. Con `dist/` ya compilado, `npm run test:e2e:dist -- --spec cypress/e2e/plan.cy.js` ejecuta un diagnóstico de un solo spec, con informe separado en `test-results/cypress-diagnostico.json`.

Jest usa cuatro workers por defecto en Windows. Los argumentos explícitos de línea de comandos tienen prioridad y Linux conserva el cálculo predeterminado de Jest.

## Estado de desarrollo

El catálogo permite combinar búsqueda, categoría, dificultad y duración. Cada ficha muestra los ejercicios devueltos por GraphQL y permite añadir el entrenamiento a Mi plan. El enlace de regreso conserva el origen y los filtros del catálogo. Mi plan registra el cumplimiento, calcula el progreso y conserva las entradas en el almacenamiento local del navegador.

[Auditoría y línea base](docs/01-auditoria-y-linea-base.md)

[Auditoría de dependencias](docs/02-auditoria-de-seguridad.md)

[Modelo de datos y contratos API](docs/03-modelo-de-datos-y-contratos-api.md)

[Identidad visual y frontend](docs/04-identidad-visual-y-frontend.md)

[Fichas de entrenamiento e integración GraphQL](docs/05-fichas-de-entrenamiento-y-graphql.md)

[Plan personal y persistencia](docs/06-plan-personal-y-persistencia.md)

[Auditoría de pruebas y rendimiento](docs/07-auditoria-de-pruebas-y-rendimiento.md)

[Consolidación y optimización de pruebas](docs/08-consolidacion-y-optimizacion-de-pruebas.md)

[Optimización del empaquetado](docs/09-optimizacion-del-empaquetado.md)

[Integridad E2E e integración continua](docs/10-integridad-e2e-e-integracion-continua.md)
