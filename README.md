# VitaFit

Proyecto de Desarrollo Frontend II (PFY2202), Experiencia 3, Semana 8, Forma B. La aplicación permitirá consultar entrenamientos y registrar y seguir planes de ejercicio. La fase actual incorpora la capa de datos de entrenamientos y sus contratos simulados.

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

VitaFit muestra una página de inicio y un catálogo de doce entrenamientos consultado mediante REST y MSW. El catálogo permite combinar búsqueda, categoría, dificultad y duración. HashRouter conserva los filtros en la URL y ofrece rutas provisionales para las fichas y el plan personal. El servicio GraphQL está validado para la próxima fase de detalle.

[Auditoría y línea base](docs/01-auditoria-y-linea-base.md)

[Auditoría de dependencias](docs/02-auditoria-de-seguridad.md)

[Modelo de datos y contratos API](docs/03-modelo-de-datos-y-contratos-api.md)

[Identidad visual y frontend](docs/04-identidad-visual-y-frontend.md)
