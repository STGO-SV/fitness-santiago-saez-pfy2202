# Identidad visual y frontend de VitaFit

PFY2202 · Semana 8 · Forma B · Fase 3A

## Marca y recursos

VitaFit tiene una identidad deportiva centrada en el lema **Entrena a tu ritmo**. El sitio combina carbón, lima y superficies claras con encabezados compactos y tipografía del sistema. La llamada principal lleva al catálogo.

El logotipo combina una V angular con el nombre VitaFit. El símbolo también funciona como favicon. [Símbolo SVG](../public/favicon.svg)

El inicio muestra una figura en carrera sobre líneas de pista. La ilustración, el símbolo y los trazos de iconografía son originales de esta intervención y se incorporaron para uso en VitaFit. La ilustración SVG ocupa aproximadamente 2,46 kB y el favicon 0,25 kB. La imagen tiene texto alternativo. Los iconos decorativos y el símbolo acompañado por el nombre quedan fuera del árbol accesible. Los recursos y la tipografía se resuelven localmente. [Ilustración SVG](../public/vitafit-movimiento.svg)

| Token                              | Valor     | Uso                                                 |
| ---------------------------------- | --------- | --------------------------------------------------- |
| `--color-primary` y `--color-text` | `#101820` | Fondo carbón y texto principal                      |
| `--color-accent`                   | `#B9F34A` | Fondo de CTA con texto oscuro y acento sobre carbón |
| `--color-background`               | `#F5F7FA` | Fondo general                                       |
| `--color-surface`                  | `#FFFFFF` | Tarjetas y estados                                  |
| `--color-text-muted`               | `#526170` | Texto secundario                                    |
| `--color-border`                   | `#DCE3E9` | Separadores decorativos                             |
| `--color-control-border`           | `#778593` | Bordes de controles                                 |
| `--color-success`                  | `#24634A` | Estado satisfactorio disponible en la paleta        |
| `--color-error`                    | `#A52939` | Mensajes de error                                   |
| `--color-focus`                    | `#315F9D` | Foco sobre superficies claras                       |

`tokens.css` define la pila del sistema, escala de tamaños, alturas de línea, espaciado, radios, sombra, ancho de contenido, márgenes fluidos y transición. Se calcularon contrastes de 13,62:1 para carbón sobre lima, 17,89:1 para texto principal sobre blanco, 5,92:1 para texto secundario sobre fondo general, 7,06:1 para error sobre blanco, 7,10:1 para éxito sobre blanco, 6,01:1 para foco sobre fondo general y 3,78:1 para borde de control sobre blanco.

## Arquitectura y rutas

| Módulo                                 | Responsabilidad                                                                                                                              |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/App.jsx`                          | `HashRouter` declarativo y definición de rutas. La parte hash mantiene las rutas dentro del documento servido en la subruta de GitHub Pages. |
| `src/components/layout/`               | Identidad, navegación activa, menú, salto al contenido, Outlet, foco por cambio de ruta y pie académico.                                     |
| `src/pages/Inicio.jsx`                 | Portada, CTA, indicadores REST, categorías prefiltradas y explicación del estado de las funciones.                                           |
| `src/pages/CatalogoEntrenamientos.jsx` | Consulta, filtros, contador y estados del catálogo.                                                                                          |
| `src/pages/PaginaInformativa.jsx`      | Pantallas provisionales de detalle y plan, y página 404 con retorno.                                                                         |
| `src/components/entrenamientos/`       | Filtros accesibles y tarjetas con enlace al detalle.                                                                                         |
| `src/components/ui/`                   | Iconos y estados reutilizables de consulta.                                                                                                  |
| `src/hooks/useEntrenamientos.js`       | Consulta REST, reintento, cancelación y protección contra resultados obsoletos.                                                              |
| `src/utils/catalogo.js`                | Etiquetas, validación de valores de URL y filtrado en memoria.                                                                               |
| `src/styles/` y `public/*.svg`         | Sistema de diseño, disposición responsiva y recursos originales.                                                                             |

| Ruta                   | Comportamiento                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| `#/`                   | Inicio con indicadores que cuentan entrenamientos, categorías y dificultades devueltos por REST. |
| `#/entrenamientos`     | Catálogo funcional con tarjetas y filtros combinables.                                           |
| `#/entrenamientos/:id` | Ficha provisional. Su enlace de retorno conserva el catálogo desde el que se abrió.              |
| `#/mi-plan`            | Plan provisional con retorno al inicio.                                                          |
| Cualquier otra ruta    | Página no encontrada con retorno al inicio.                                                      |

El worker se inicia antes de renderizar React, con la misma URL y ámbito de producción. El hook usa `listarEntrenamientos({ signal })` y crea un controlador por ejecución. Aborta al desmontar o reintentar. Las continuaciones de solicitudes abortadas se descartan. React se ejecuta con StrictMode. El catálogo diferencia carga, error con reintento, arreglo vacío, falta de coincidencias y respuesta satisfactoria.

`q`, `categoria`, `dificultad` y `duracion` se guardan en la búsqueda de la ruta hash. Los valores de filtro desconocidos se tratan como filtros inactivos. Limpiar restablece todos los parámetros. La búsqueda por título y descripción normaliza mayúsculas y acentos. La escritura reemplaza la entrada de historial en lugar de generar una por carácter. Los enlaces de categoría y detalle usan el enrutador. Las tarjetas muestran solo los campos REST.

## Diseño responsivo y accesibilidad

La base es de una columna. La cuadrícula pasa a dos columnas a 560 px y a tres a 992 px. La barra muestra navegación horizontal desde 768 px. El menú móvil usa un botón con `aria-expanded`, se cierra con Escape o al seleccionar una ruta y devuelve el foco al control. La navegación mueve el foco al contenido principal al cambiar de página. Hay enlace de salto, roles semánticos, etiquetas para filtros, foco visible, regiones de estado y controles con altura mínima de 44 px. La preferencia de movimiento reducido desactiva transiciones.

| Comprobación manual            | Pasos y resultado esperado                                                                                                                 | Estado                                             |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| Inicio móvil y escritorio      | Abrir Inicio a 320, 375, 768, 1024 y 1440 px. Verificar que titular, CTA, ilustración y secciones entren sin desplazamiento horizontal.    | Pendiente en navegador                             |
| Catálogo completo y filtrado   | Abrir la URL de catálogo. Comprobar tarjetas, sus metadatos, 12 resultados y 3 al elegir Fuerza. Revisar las columnas a los cinco anchos.  | Funcional en Jest. Verificación visual pendiente   |
| Búsqueda sin coincidencias     | Escribir un término sin resultados. Verificar el mensaje y que restablecer recupera el catálogo.                                           | Funcional en Jest. Verificación visual pendiente   |
| Menú móvil y navegación activa | Abrir Menú a 320 y 375 px. Verificar que la sección activa se identifica también por subrayado, cerrar con Escape y seleccionar una ruta.  | Interacción en Jest. Verificación visual pendiente |
| Ruta directa y 404             | Abrir `#/entrenamientos?categoria=fuerza` y una ruta inválida desde la barra. Verificar URL, título y retorno.                             | Funcional en Jest. Verificación visual pendiente   |
| Teclado e historial            | Usar Tab y Enter para saltar al contenido y abrir una ficha. Volver atrás y avanzar. Verificar foco visible y conservación de los filtros. | Interacción en Jest. Verificación visual pendiente |
| Zoom y movimiento reducido     | Ampliar a 200 % en Inicio y catálogo. Verificar reflujo, foco y tamaño de controles. Activar movimiento reducido.                          | Pendiente en navegador                             |

La revisión de contrastes y las pruebas RTL son verificaciones parciales del objetivo WCAG 2.2 AA. El navegador integrado agotó el tiempo de espera al acceder a la aplicación local. No se generaron capturas. Para completar la matriz en Chrome, ejecutar `npm.cmd run build` y `npm.cmd run preview`, y abrir `http://127.0.0.1:4173/fitness-santiago-saez-pfy2202/`. Ajustar el viewport con las herramientas de desarrollo y el zoom desde el menú de Chrome. Capturar únicamente las vistas verificadas.

## Pruebas y compilación

| Comprobación      | Resultado                                                                                                                                                       |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint y Prettier | Aprobados.                                                                                                                                                      |
| Jest y RTL        | 45/45 en nueve suites. Conserva los 38 casos de base e incorpora siete comportamientos de interfaz.                                                             |
| Cobertura global  | Sentencias 100 %, funciones 100 %, líneas 100 %, ramas 96,93 %. Los umbrales de 90 % se conservaron.                                                            |
| Cypress           | Dos casos definidos, arranque con ámbito del worker y flujo real del catálogo REST. La sesión recibió `connect EACCES 127.0.0.1:4173` antes de iniciar Cypress. |
| Calidad integrada | Lint, formato, Jest y build aprobados. El proceso terminó con código 1 en la conexión previa a Cypress.                                                         |
| Integridad        | Manifiesto, lockfile, configuración de Cypress, workflow, contratos y handlers MSW coinciden con el cierre anterior. Cero scripts de instalación pendientes.    |

Se adaptaron las expectativas de texto del arranque. Las pruebas de interfaz usan MSW en modo estricto y comprueban datos, navegación, historial, teclado, filtros y reintento. Una prueba controlada del hook fuerza la llegada tardía de una respuesta abortada. El nuevo caso Cypress usa el service worker y el flujo real de la aplicación. Para ejecutarlo en Windows junto al caso de arranque, usar `npm.cmd run test:quality` desde la raíz del proyecto.

| Medición de Vite       | Fase 2    | Fase 3A   | Cambio    |
| ---------------------- | --------- | --------- | --------- |
| JavaScript minificado  | 687,03 kB | 739,08 kB | +52,05 kB |
| JavaScript gzip        | 241,95 kB | 259,51 kB | +17,56 kB |
| CSS minificado Fase 3A | —         | 9,85 kB   | —         |

La medición en memoria identificó 18 módulos de React Router y 23 módulos de aplicación en el grafo. Sus longitudes renderizadas fueron aproximadamente 86,9 kB y 35,7 kB, respectivamente. Esas longitudes no asignan cuotas exactas del tamaño final minificado. Una compilación experimental en memoria con importación diferida del catálogo redujo la entrada de 739.088 a 736.900 bytes y añadió un chunk de 4.098 bytes. Se mantuvo la carga estática porque el ahorro de entrada es pequeño y el total aumentó. El aviso de tamaño de Vite sigue vigente.

## Siguiente etapa

La ficha definitiva puede leer el ID de la ruta y consumir el servicio GraphQL existente mediante una consulta cancelable. Conviene conservar el retorno con filtros y mantener diferenciadas la carga, la ausencia de ID, la respuesta inválida, el fallo de red y los errores GraphQL. La estimación de calorías y los ejercicios pertenecen a esa ficha.
