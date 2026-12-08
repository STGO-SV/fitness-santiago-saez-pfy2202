# VitaFit

Proyecto de Desarrollo Frontend II (PFY2202), Experiencia 3, Semana 8, Forma B. La aplicación permitirá consultar entrenamientos y registrar y seguir planes de ejercicio. La primera fase prepara el arranque de React y verifica las herramientas de calidad.

## Requisitos e instalación

- Node.js 24 y npm.
- Google Chrome para ejecutar Cypress.
- React, React Router, Vite, Jest, React Testing Library, MSW, GraphQL, Cypress, ESLint y Prettier. React Router queda instalado para la etapa de navegación.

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

## Estado de desarrollo

El arranque muestra VitaFit y activa MSW en la ruta correspondiente al entorno. Las pruebas de infraestructura comprueban el renderizado, el arranque, las solicitudes REST y GraphQL temporales y el rechazo de solicitudes inesperadas. El catálogo, las fichas, el plan personal y los cuatro flujos E2E de la evaluación corresponden a fases posteriores.

[Auditoría y línea base](docs/01-auditoria-y-linea-base.md)
