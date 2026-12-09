# Identidad visual y frontend de VitaFit

PFY2202 · Semana 8 · Forma B · Fases 3A y 3A.1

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

| Ruta                   | Comportamiento                                                                                                             |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `#/`                   | Inicio con indicadores que cuentan entrenamientos, categorías y dificultades devueltos por REST.                           |
| `#/entrenamientos`     | Catálogo funcional con tarjetas y filtros combinables.                                                                     |
| `#/entrenamientos/:id` | Ficha provisional. Su enlace de retorno conserva la URL de origen o usa la última búsqueda del catálogo durante la sesión. |
| `#/mi-plan`            | Plan provisional con retorno al inicio.                                                                                    |
| Cualquier otra ruta    | Página no encontrada con retorno al inicio.                                                                                |

El worker se inicia antes de renderizar React, con la misma URL y ámbito de producción. El hook usa `listarEntrenamientos({ signal })` y crea un controlador por ejecución. Aborta al desmontar o reintentar. Las continuaciones de solicitudes abortadas se descartan. React se ejecuta con StrictMode. El catálogo diferencia carga, error con reintento, arreglo vacío, falta de coincidencias y respuesta satisfactoria.

`q`, `categoria`, `dificultad` y `duracion` se guardan en la búsqueda de la ruta hash. Los valores de filtro desconocidos se tratan como filtros inactivos. Limpiar restablece todos los parámetros. La búsqueda por título y descripción normaliza mayúsculas y acentos. La escritura reemplaza la entrada de historial en lugar de generar una por carácter. Los enlaces de categoría y detalle usan el enrutador. Las tarjetas muestran solo los campos REST.

### Conservación de filtros durante la navegación

En el commit de referencia `ff9457ff9fccec7b2e0c9d94b97d917645b1b3f4`, la prueba de regresión reprodujo la pérdida de los cuatro filtros al pasar por Inicio. El enlace fijo del encabezado volvía a `#/entrenamientos` y el catálogo interpretaba esa URL como una búsqueda vacía. En la misma línea base, la prueba de Atrás, Adelante y retorno desde una ficha abierta mediante una tarjeta aprobó.

`LayoutPrincipal` sigue montado al cambiar de página y toma una copia en memoria de los cuatro filtros válidos cada vez que se visita una URL del listado. El encabezado y el pie usan el enlace calculado por el layout, y las páginas hijas lo reciben mediante el contexto de `Outlet`. El catálogo lee los filtros efectivos de la URL. El estado de React solo construye destinos de enlaces y dura lo que dure la aplicación montada.

| Acción                                                                   | Resultado esperado                                                                                                                                                                                     |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Abrir una URL explícita del catálogo                                     | La URL determina los filtros. La ruta sin parámetros muestra los doce entrenamientos y actualiza la búsqueda recordada. Los valores inválidos siguen inactivos y la URL explícita se mantiene íntegra. |
| Volver desde la navegación principal, el pie o «Explorar entrenamientos» | El enlace recupera la última combinación válida. En el listado, el enlace apunta a la URL actual.                                                                                                      |
| Elegir una categoría en Inicio                                           | Abre una nueva búsqueda que contiene solo la categoría seleccionada.                                                                                                                                   |
| Limpiar o restablecer filtros                                            | La URL del listado vuelve a quedar sin filtros y la copia en memoria se vacía.                                                                                                                         |
| Usar Atrás, Adelante o recargar                                          | Cada entrada conserva los parámetros de su URL. La escritura del buscador sigue reemplazando la entrada actual.                                                                                        |
| Volver desde una ficha provisional                                       | El destino de origen guardado en la navegación tiene precedencia. Una ficha abierta por URL ofrece la búsqueda recordada, o el catálogo completo si la sesión aún no tiene una selección.              |

## Diseño responsivo y accesibilidad

La base es de una columna. La cuadrícula pasa a dos columnas a 560 px y a tres a 992 px. La barra muestra navegación horizontal desde 768 px. El menú móvil usa un botón con `aria-expanded`, se cierra con Escape o al seleccionar una ruta y devuelve el foco al control. La navegación mueve el foco al contenido principal al cambiar de página. Hay enlace de salto, roles semánticos, etiquetas para filtros, foco visible, regiones de estado y controles con altura mínima de 44 px. La preferencia de movimiento reducido desactiva transiciones.

El usuario informó que las comprobaciones manuales de Fase 3A fueron satisfactorias, con el hallazgo de pérdida de filtros al volver al catálogo desde otra sección. Aprobó la dirección artística, la paleta, el logotipo, la ilustración, la tipografía, las tarjetas y la distribución de las ocho vistas revisadas.

| Vista                              | Archivo previsto en `docs/evidencias/fase-3a/` |
| ---------------------------------- | ---------------------------------------------- |
| V01 · Inicio en escritorio         | `V01-inicio-escritorio.webp`                   |
| V02 · Inicio en móvil              | `V02-inicio-movil.webp`                        |
| V03 · Catálogo en escritorio       | `V03-catalogo-escritorio.webp`                 |
| V04 · Catálogo en móvil            | `V04-catalogo-movil.webp`                      |
| V05 · Catálogo filtrado por Fuerza | `V05-catalogo-fuerza.webp`                     |
| V06 · Búsqueda sin coincidencias   | `V06-busqueda-sin-coincidencias.webp`          |
| V07 · Menú móvil desplegado        | `V07-menu-movil-desplegado.webp`               |
| V08 · Página no encontrada         | `V08-pagina-no-encontrada.webp`                |

Las capturas revisadas quedan referenciadas por sus identificadores. Los nombres de archivo indican dónde incorporar los originales si se adjuntan al repositorio. La revisión de contrastes y las pruebas RTL cubren parte del objetivo WCAG 2.2 AA.

La matriz manual incluye Inicio y catálogo a 320, 375, 768, 1024 y 1440 px, menú móvil a 320 y 375 px, URL directa y 404, uso de Tab y Enter, historial, zoom al 200 % y movimiento reducido. El informe del usuario corresponde al resultado general de la revisión.

## Pruebas y compilación de Fase 3A

| Comprobación      | Resultado                                                                                                                                                       |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint y Prettier | Aprobados.                                                                                                                                                      |
| Jest y RTL        | 45/45 en nueve suites. Conserva los 38 casos de base e incorpora siete comportamientos de interfaz.                                                             |
| Cobertura global  | Sentencias 100 %, funciones 100 %, líneas 100 %, ramas 96,93 %. Los umbrales de 90 % se conservaron.                                                            |
| Cypress           | Dos casos definidos, arranque con ámbito del worker y flujo real del catálogo REST. La sesión recibió `connect EACCES 127.0.0.1:4173` antes de iniciar Cypress. |
| Calidad integrada | Lint, formato, Jest y build aprobados. El proceso terminó con código 1 en la conexión previa a Cypress.                                                         |
| Integridad        | Manifiesto, lockfile, configuración de Cypress, workflow, contratos y handlers MSW coinciden con el cierre anterior. Cero scripts de instalación pendientes.    |

En Windows, el usuario confirmó la ejecución completa de `npm.cmd run test:quality` para Fase 3A. Pasaron 45/45 casos Jest, RTL y MSW en nueve suites y 2/2 casos Cypress, para un total de 47/47. ESLint registró cero errores y advertencias, y aprobaron Prettier y la compilación. La cobertura fue de 100 % en sentencias, funciones y líneas, y 96,93 % en ramas.

Las pruebas de interfaz de Fase 3A usan MSW en modo estricto y comprueban datos, navegación, historial, teclado, filtros y reintento. Una prueba controlada del hook fuerza la llegada tardía de una respuesta abortada. Fase 3A.1 conserva los casos de referencia y agrega nueve casos Jest y RTL. Cubren la vuelta desde Inicio y Mi plan, la navegación móvil, el CTA y el pie, el cambio de categoría, las dos acciones de limpieza, las URL directas, el historial y el retorno de la ficha. El tercer caso Cypress usa el service worker y el catálogo REST existente para comprobar navegación en escritorio y móvil, y recarga de la URL filtrada.

| Medición de Vite       | Fase 2    | Fase 3A   | Cambio    |
| ---------------------- | --------- | --------- | --------- |
| JavaScript minificado  | 687,03 kB | 739,08 kB | +52,05 kB |
| JavaScript gzip        | 241,95 kB | 259,51 kB | +17,56 kB |
| CSS minificado Fase 3A | —         | 9,85 kB   | —         |

La medición en memoria identificó 18 módulos de React Router y 23 módulos de aplicación en el grafo. Sus longitudes renderizadas fueron aproximadamente 86,9 kB y 35,7 kB, respectivamente. Esas longitudes no asignan cuotas exactas del tamaño final minificado. Una compilación experimental en memoria con importación diferida del catálogo redujo la entrada de 739.088 a 736.900 bytes y añadió un chunk de 4.098 bytes. Se mantuvo la carga estática porque el ahorro de entrada es pequeño y el total aumentó. El aviso de tamaño de Vite sigue vigente.

## Cierre de Fase 3A.1

| Comprobación                                       | Resultado                                                                                                                                                                                                                                                      |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint, Prettier, compilación y `git diff --check` | Aprobados.                                                                                                                                                                                                                                                     |
| Jest, RTL y MSW                                    | 54/54 casos en nueve suites, incluidos los 45 casos de Fase 3A.                                                                                                                                                                                                |
| Cobertura global                                   | Sentencias 100 %, funciones 100 %, líneas 100 % y ramas 98,11 %. El umbral sigue siendo 90 % en las cuatro métricas.                                                                                                                                           |
| Cypress                                            | Tres casos disponibles. El puerto 4173 estaba ocupado. Con el puerto alternativo 4187, la conexión de comprobación a Vite Preview recibió `EACCES` antes de que arrancara Cypress.                                                                             |
| Calidad integrada                                  | Pasaron lint, formato, cobertura y compilación. Queda pendiente el resultado de Cypress para esta fase.                                                                                                                                                        |
| Integridad                                         | El lockfile conserva el objeto Git `d95b0864768182e3d2b61f5bf9d19485f0eb6182` de Fase 3A. La comparación de Git confirma la integridad del manifiesto, las políticas y configuraciones, los estilos y recursos, los contratos, los datos y el arranque de MSW. |

Los casos ejecutados no mostraron regresiones frente a Fase 3A. Se mantienen los avisos conocidos de VM Modules y de tamaño de Vite. El paquete JavaScript mide 739,68 kB minificado y 259,70 kB en gzip. El CSS minificado mide 9,85 kB. Las ocho capturas originales corresponden a la aprobación informada por el usuario y están pendientes de incorporación local.

Para completar Cypress en PowerShell de Windows desde la raíz del proyecto, usar un puerto disponible mediante la variable de entorno que admite el script existente.

```powershell
$env:E2E_PORT = '4187'
npm.cmd run test:quality
```

## Siguiente etapa

La ficha definitiva puede leer el ID de la ruta y consumir el servicio GraphQL existente mediante una consulta cancelable. Conviene conservar el retorno con filtros y mantener diferenciadas la carga, la ausencia de ID, la respuesta inválida, el fallo de red y los errores GraphQL. La estimación de calorías y los ejercicios pertenecen a esa ficha.
