# VitaFit

Aplicación web de **Santiago Andrés Sáez Villarroel** para Desarrollo Frontend II (PFY2202), Experiencia 3, Semana 8, Forma B, Duoc UC.

VitaFit permite buscar entrenamientos, consultar ejercicios y repeticiones, y seguir un plan personal. El catálogo admite búsqueda por texto y filtros por categoría, dificultad y duración. Mi plan permite incorporar rutinas, marcarlas como completadas, revertir su estado y eliminarlas con confirmación. El progreso y las fechas se conservan al recargar en el mismo navegador.

- [Repositorio de código](https://github.com/STGO-SV/fitness-santiago-saez-pfy2202)
- [VitaFit publicado en GitHub Pages](https://stgo-sv.github.io/fitness-santiago-saez-pfy2202/)
- [Ejecución de calidad y despliegue en GitHub Actions](https://github.com/STGO-SV/fitness-santiago-saez-pfy2202/actions/runs/49002772984)

## Arquitectura y tecnologías

| Capa          | Implementación                                                                                                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Interfaz      | React 19.3.1, HTML, CSS responsivo y JavaScript. React Router 8.5.3 con navegación por hash y Vite 8.3.5 para desarrollo y producción.                                                 |
| Catálogo      | `GET api/entrenamientos` entrega título, duración, categoría y demás metadatos para búsqueda y filtros.                                                                                |
| Fichas        | `POST graphql` consulta un entrenamiento por ID. La ficha muestra ejercicios, repeticiones o duración y calorías estimadas.                                                            |
| Simulación    | MSW 3.0.5 intercepta REST y GraphQL 16.14.0 bajo la base de la aplicación. En el navegador usa un service worker. Las pruebas Jest activan los mismos handlers en Node.                |
| Plan personal | El contexto de React aplica cambios al modelo del plan. `localStorage` conserva una estructura versionada y protege los datos incompatibles hasta que el usuario decida reemplazarlos. |
| Calidad       | Jest 30.5.2, React Testing Library 16.3.3, Cypress 16.4.0, ESLint 10.16.0 y Prettier 3.9.10.                                                                                           |

## Instalación y ejecución

Requiere Node.js 24, npm y Google Chrome para las pruebas E2E.

```sh
npm ci
npm run dev
```

La terminal muestra la URL de desarrollo. Para comprobar la compilación de producción, ejecuta:

```sh
npm run build
npm run preview
```

Abre `http://127.0.0.1:4173/fitness-santiago-saez-pfy2202/`. Cierra Preview antes de usar el lanzador E2E, que inicia su propio servidor.

| Comando                    | Comprobación                                                      |
| -------------------------- | ----------------------------------------------------------------- |
| `npm run lint`             | Reglas ESLint con cero advertencias permitidas.                   |
| `npm run format:check`     | Formato Prettier.                                                 |
| `npm test`                 | Suite Jest.                                                       |
| `npm run test:coverage`    | Suite Jest y cobertura. Informes en `coverage/`.                  |
| `npm run test:e2e:preview` | Compila y ejecuta la regresión Cypress con Chrome y MSW.          |
| `npm run test:quality`     | Ejecuta lint, formato, Jest con cobertura, compilación y Cypress. |

Cypress acredita la regresión completa en `test-results/cypress-results.json`. Las capturas de fallos quedan en `cypress/screenshots/`.

## Resultados de calidad

| Validación                                         |               Windows | Linux · GitHub Actions |
| -------------------------------------------------- | --------------------: | ---------------------: |
| Jest                                               |  137/137 en 16 suites |   137/137 en 16 suites |
| Cypress                                            |   9/9 en cuatro specs |    9/9 en cuatro specs |
| Cobertura de sentencias, ramas, funciones y líneas | 100 % en cada métrica |  100 % en cada métrica |
| ESLint, Prettier y compilación                     |             Aprobados |              Aprobados |

Son **146 casos distintos**, 119 funcionales y 27 de infraestructura. Las tres regresiones completas de aceptación suman **438/438 ejecuciones aprobadas**: dos en Fase 5 y una en el despliegue de Fase 7A. El umbral interno es 90 % en cada métrica. Los SHA y las evidencias están en el [informe de integración continua](docs/10-integridad-e2e-e-integracion-continua.md).

La ejecución de publicación validó y desplegó `073be7892bb19d19c1759888d1ac3415930fdca6` con **137/137 Jest**, **9/9 Cypress** y **100 % de cobertura**. El sitio público respondió HTTP 200 para el HTML y sus recursos. En navegador se comprobaron el catálogo, la ficha, el scope de MSW y la persistencia del plan. Los detalles están en la [auditoría final](docs/11-auditoria-final-y-entrega.md).

## Evidencias y documentación

- Vistas de [ficha en escritorio](docs/evidencias/fase-3b/V09-ficha-escritorio.jpg), [ficha en móvil](docs/evidencias/fase-3b/V10-ficha-movil.jpg) y [progreso del plan](docs/evidencias/fase-3c/V18-progreso-parcial.jpg).
- [Auditoría inicial](docs/01-auditoria-y-linea-base.md), [seguridad](docs/02-auditoria-de-seguridad.md) y [contratos REST y GraphQL](docs/03-modelo-de-datos-y-contratos-api.md).
- [Catálogo e interfaz](docs/04-identidad-visual-y-frontend.md), [fichas GraphQL](docs/05-fichas-de-entrenamiento-y-graphql.md) y [plan y persistencia](docs/06-plan-personal-y-persistencia.md).
- [Rendimiento de pruebas](docs/07-auditoria-de-pruebas-y-rendimiento.md), [consolidación de pruebas](docs/08-consolidacion-y-optimizacion-de-pruebas.md) y [empaquetado](docs/09-optimizacion-del-empaquetado.md).
- [Auditoría final y entregable](docs/11-auditoria-final-y-entrega.md).

El plan se conserva en el almacenamiento de cada navegador. Los servicios son simulados y las calorías son estimaciones. Vite conserva su advertencia sobre el tamaño del paquete. La revisión manual registró dos observaciones de consola sin impacto funcional observado. Sus causas quedaron sin confirmar. La revisión con Narrador de Windows está pendiente. [Revisión manual](docs/11-auditoria-final-y-entrega.md#fase-7b--revisión-manual-del-sitio-publicado)
