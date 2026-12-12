# Optimización del empaquetado

PFY2202 · Semana 8 · Forma B · Fase 4C

**Decisión.** Se conserva C01, la compilación de producción de `9df29b4`. La carga diferida probada ahorró menos del 0,8 % de JavaScript inicial comprimido y añadió dos archivos en la primera visita a cada ruta diferida. La separación adicional eliminó la advertencia de Vite, pero mantuvo casi toda la descarga inicial y añadió tres solicitudes JavaScript. Se conserva la advertencia y su límite original de 500 kB.

## Método y línea base

Se reprodujo C01 con Vite 8.3.5, Rolldown 1.2.15 y `node scripts/diagnosticar-paquete.js`. El JavaScript y el CSS coincidieron con la compilación histórica en sus tamaños exactos, **756.352** y **14.149 bytes**. El JavaScript también coincidió byte a byte con el artefacto histórico. Vite informó **756,35 kB JS / 264,26 kB gzip** y **14,14 kB CSS / 3,53 kB gzip**.

Para comparar las tres variantes se compiló con la misma configuración de producción y se midieron los archivos finales. El gzip de la tabla es la suma de comprimir cada archivo por separado con `gzipSync` de Node. El reporte de Vite se conserva por separado. Las contribuciones `renderedLength` del grafo de módulos se usaron para identificar dependencias y no representan tamaño final ni transferencia. El JavaScript inicial es el cierre transitivo de importaciones estáticas de la entrada desde Inicio. El coste marginal de cada ruta se calcula desde Inicio con sus chunks diferidos aún ausentes, excluyendo la consulta de datos. Los JSON del grafo, logs, configuraciones de los prototipos y builds locales están bajo `test-results/fase-4c/`.

## Comparación

Los pares de la tabla indican **bytes minificados / bytes gzip de Node**.

| Métrica                                                   |  C01 · referencia |     C02 · rutas diferidas |      C03 · C02 con grupos |
| --------------------------------------------------------- | ----------------: | ------------------------: | ------------------------: |
| JavaScript total                                          | 756.352 / 261.561 |         759.078 / 264.412 |         759.106 / 264.565 |
| Chunk de entrada                                          | 756.352 / 261.561 |         745.850 / 259.515 |           28.831 / 10.320 |
| Dependencias estáticas adicionales de entrada             |                 0 |                         0 |                         3 |
| JavaScript inicial del grafo                              | 756.352 / 261.561 |         745.850 / 259.515 |         745.682 / 259.580 |
| Solicitudes JavaScript iniciales previstas con caché fría |                 1 |                         1 |                         4 |
| Abrir ficha por primera vez                               |        0 archivos | 2 archivos, 7.207 / 2.876 | 2 archivos, 7.323 / 2.924 |
| Abrir Mi plan por primera vez                             |        0 archivos | 2 archivos, 7.443 / 2.747 | 2 archivos, 7.559 / 2.804 |
| Mayor chunk                                               | 756.352 / 261.561 |         745.850 / 259.515 |         459.061 / 168.103 |
| Advertencia de tamaño de Vite                             |                Sí |                        Sí |                        No |

El HTML, la hoja de estilos global, el favicon, la ilustración de Inicio, el service worker y las consultas al catálogo se consideran por separado. Los tres builds mantuvieron el mismo CSS, el mismo worker por SHA-256 y la subruta productiva en los recursos HTML. Las cifras de solicitudes son del grafo de JavaScript, no recuentos HTTP observados. Los accesos directos a una ruta diferida requerirían también sus archivos desde el primer render de esa ruta.

**C02.** Se sustituyeron los imports estáticos de `DetalleEntrenamiento` y `MiPlan` por `React.lazy`, con `Suspense` local en cada ruta y un estado de carga de `EstadoConsulta`. `HashRouter`, el layout y el proveedor del plan quedaron fuera de ambas fronteras. El arranque siguió llamando a MSW antes de renderizar React. El chunk común de `AvisoPlan` explica el segundo archivo de cada paquete de ruta. El ahorro inicial fue **10.502 bytes minificados y 2.046 gzip**, mientras el total creció **2.726 minificados y 2.851 gzip**.

**C03.** Sobre C02, `output.codeSplitting.groups` de Rolldown agrupó React, React DOM, Router y Scheduler por un lado, y MSW, sus interceptores, GraphQL y dependencias de simulación por otro. El código propio quedó en la entrada y los chunks de ruta. El HTML precarga ambos grupos y el runtime de Rolldown, que son dependencias estáticas de la entrada bajo la subruta de GitHub Pages. No se detectaron ciclos de imports estáticos ni identificadores de módulo duplicados entre chunks. La dependencia del parser GraphQL sigue en el arranque porque MSW registra su handler antes del render. Frente a C01 el ahorro inicial fue **10.670 bytes minificados y 1.981 gzip**. El total creció **2.754 minificados y 3.004 gzip**. La desaparición del aviso refleja el tamaño de los archivos individuales.

**Selección.** C01 conserva un único archivo JavaScript al inicio y evita peticiones de código al navegar. C02 y C03 ofrecen ahorros iniciales comprimidos de **0,78 %** y **0,76 %**. Esos ahorros no justifican introducir un estado de carga en rutas, más puntos de fallo al descargar archivos ni reglas de partición ligadas a internals de las dependencias. No se modificaron la aplicación ni la configuración de compilación.

## Validación y límites

- **Ejecutado en 4C.** ESLint, Prettier, compilación Vite en el árbol separado y `git diff --check`. La compilación seleccionada conserva los bytes de la línea base. Lockfile y evidencias históricas intactos.
- **Calidad integrada en Windows.** El usuario confirmó la ejecución satisfactoria sobre `9df29b4`. Los informes nuevos acreditan **128/128 Jest en 16 suites**, **9/9 Cypress en cuatro specs** y **100 % de cobertura** en sentencias, ramas, funciones y líneas. Cypress 16.4.0 con Chrome 158.0.8127.109 registró cero fallos, pendientes u omitidas.
- **Límites.** La revisión automática interrumpió el intento de calidad en el entorno restringido en Jest con cobertura por contacto con un destino externo de Application Insights. La ejecución posterior del usuario verificó C01, incluidos el arranque del worker y la subruta de producción mediante Cypress. Quedan sin medir los tiempos de navegador con caché fría y caliente y la navegación dinámica de C02/C03.

### Evidencia de la validación Windows

Se conservaron los tres informes originales del árbol de validación y copias con SHA-256 coincidente en `test-results/fase-4c/20261212-051338-calidad/`. Cypress finalizó a las 02:13:38, hora de Chile continental. El lockfile coincide con el de 4B.

| Suite de integración             |       4C | Rango de las tres réplicas de estabilidad de 4B | Caso individual más largo en 4C |
| -------------------------------- | -------: | ----------------------------------------------: | ------------------------------: |
| `detalle-entrenamiento.test.jsx` |  6,167 s |                                   5,235–6,400 s |                         0,686 s |
| `plan-personal.test.jsx`         |  8,520 s |                                   7,570–8,576 s |                         0,955 s |
| `interfaz.test.jsx`              | 15,499 s |                                 14,693–15,540 s |                         2,085 s |

Las tres suites aprobaron. Jest destaca suites que superan su umbral de visualización de 5 s. Los tiempos citados abarcan suites completas, y sus casos individuales quedaron bajo el límite de 5 s. Las tres duraciones están dentro de los rangos de estabilidad previos. Con el código y la configuración de compilación intactos, esta corrida no aporta evidencia de una regresión atribuible al empaquetado.

### Revalidación en PowerShell 7

Desde la raíz del proyecto, usar el árbol de validación 4C ya preparado. La calidad integrada incluye lint, formato, cobertura, compilación y Cypress. Los informes se guardan en ese árbol y se conservan los históricos del proyecto.

```powershell
Push-Location ..\vitafit-validacion-4c
try {
  npm.cmd run test:quality
  if ($LASTEXITCODE -ne 0) { throw 'Falló la calidad integrada.' }
} finally {
  Pop-Location
}
```

Los cuatro specs existentes verifican el worker y la subruta, el catálogo REST, la ficha GraphQL por navegación y URL directa, el retorno con filtros, la persistencia tras recarga y la incorporación, cumplimiento y reversión del plan. Para completar la comprobación manual sobre C01, ejecutar `npm.cmd run preview` tras la compilación y abrir `http://127.0.0.1:4173/fitness-santiago-saez-pfy2202/`. Recorrer catálogo filtrado → ficha → Mi plan, usar Atrás y Adelante y comprobar los destinos, los filtros y la consola del navegador.

## Recomendación para Fase 5

Validar la compilación seleccionada en Windows y Linux con Chrome real, el worker activo y la subruta de producción. Si se retoma el empaquetado, medir primero en navegador el peso transferido y el tiempo hasta que Inicio sea usable, con una carga fría y una caliente por variante. Priorizar el coste del arranque de la simulación y sus dependencias, que permanecen estáticas en las dos alternativas probadas.
