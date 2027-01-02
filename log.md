## v0.1 Alpha — 2026-12-23

- Primera maqueta estática para evaluar proporciones y legibilidad. Tres paneles, tablero crema 6 × 6 con 12 piezas, progreso de un tercio, cinta de 3 × 8 con rodillos de altura reducida. Controles deshabilitados.
- Creados `index.html`, `css/estilos.css`, `js/maqueta.js`, `assets/paisaje.png`, `.gitignore` y `log.md`. Se conservaron AGENTS.md e imagen_referencia.jpeg.
- Sintaxis JS correcta. Revisión visual en el navegador integrado por HTTP local a 1920 × 1080, 1600 × 900, 1366 × 768, 1366 × 625 y 1366 × 600. Se corrigió el desborde de la cinta. Tablero cuadrado y página sin desplazamiento en los cinco casos, sin errores de consola.
- Las dos alturas menores simulan barras visibles. Pendiente evaluar comodidad en el equipo físico.

## v0.1.1 Alpha — 2026-12-23

- Cinta manual con rueda bidireccional sobre la bandeja y arrastre izquierdo desde espacios libres. Recorrido limitado, textura solidaria con las piezas, máscara en ambos extremos y ejes laterales visibles.
- Se mantienen los 24 SVG y su orden. Tres columnas y cuatro filas completas al inicio. Variables CSS `--columnas`, `--tamano-pieza` y `--fila`.
- Creado `js/cinta.js`. Modificados `index.html`, `css/estilos.css`, `js/maqueta.js` y `log.md`. Sin eliminaciones. Respaldo completo v0.1 con la referencia trasladada por el usuario a `assets/`.
- Navegador integrado por HTTP local a 1366 × 610, 1366 × 768, 1600 × 900 y 1920 × 1080. Tablero cuadrado, 12 piezas completas al inicio, sin solapamientos ni desplazamiento de página. Sin errores de sintaxis ni de consola.
- En 1366 × 610 se probaron rueda, arrastre en ambos sentidos, bloqueo al iniciar sobre pieza, extremos de 0 y 355 px y desvanecimiento. Pendiente valorar la sensibilidad con el mouse físico. Las demás mecánicas siguen fuera de alcance.

## v0.2 Alpha — 2026-12-23

- Creados `js/puzzle-engine.js` y `tests/puzzle-engine.test.js`. Actualizados `index.html`, `js/maqueta.js`, `css/estilos.css`, `js/cinta.js` (solo versión) y `log.md`. Sin eliminaciones. Recursos intactos y respaldo completo v0.1.1 verificado.
- `PuzzleEngine.generar(imagen, filas, columnas, semilla)` trabaja sin DOM en coordenadas de la imagen. Cada pieza guarda ID, fila, columna, destino, trazado SVG y cuatro lados en orden horario desde arriba. Los vecinos comparten la misma arista con sentidos opuestos. El exterior es recto.
- `DEMO` en `js/maqueta.js` controla grilla, semilla y estado. En `parcial` se coloca un tercio redondeado (12 de 36 por defecto) y se mezcla el resto con semilla. Un recorte compuesto evita costuras. En `completo` se omiten contornos decorativos para revisar el WebP. La cinta conserva la textura incluso vacía.
- `node --test` pasó en 3 × 3, 4 × 4, 6 × 6, 8 × 8, 10 × 10 y 4 × 7. Se verificaron cantidad, identidad, vecinos, bordes, curvas, cobertura por barrido y reproducción con semilla.
- Navegador integrado por HTTP local, ambos estados en las cinco grillas cuadradas. Al rasterizar el SVG completo a 1024 × 1024, cero píxeles distintos del WebP en cada caso. Sin errores de consola. En 1366 × 610, 1366 × 768, 1600 × 900 y 1920 × 1080 se conservaron nodos, geometría, orden y 12 piezas visibles en la cinta de 6 × 6, sin scroll de página.
- En 1366 × 610 se confirmó la misma distribución que en v0.1.1, rueda de 0 a 355 px y regreso, arrastre bidireccional desde espacios libres, bloqueo sobre pieza y máscara. En segundo plano algunas lecturas temporizadas se adelantaron al fin de la interpolación. Se verificaron los extremos en reposo. Pendiente valoración visual y del mouse físico por el usuario.

## v0.3 Alpha — 2026-12-23

- Tablero vacío, 36 piezas en la cinta y contador fijo en 0/36. Arrastre por silueta, selección turquesa, superposición, retorno y cancelación. Sin encastre. Cada pieza conserva su nodo SVG y guarda su posición en unidades de la imagen. Si la silueta sobresale al soltar, se desplaza lo mínimo para quedar dentro del tablero.
- La escala cambia en 180 ms (`DURACION_ESCALA_MS`) alrededor del agarre y conserva su progreso al soltar. La cinta reserva el lugar, compacta la lista y reinserta cerca del puntero respetando el desplazamiento disponible.
- Creado `js/arrastre.js`. Modificados `index.html`, `css/estilos.css`, `js/cinta.js`, `js/maqueta.js` y `log.md`. Solo cambió el comentario de versión en `js/puzzle-engine.js` y `tests/puzzle-engine.test.js`. Sin eliminaciones.
- Sintaxis correcta y 6/6 pruebas del motor. Navegador integrado a 1366 × 610 y 1920 × 1080 con arrastres del navegador y eventos simulados. Verificados agarre (desvío menor de 0,005 px en las muestras), suelta anticipada, solapamiento, bordes, redimensionado, rueda, arrastre libre de la cinta, devoluciones repetidas tras desplazarla, cancelación y pérdida de captura. Se movieron las 36 piezas y se devolvió una a la cinta vacía en ambas resoluciones, sin duplicados ni errores de consola. Pendiente valorar la fluidez con mouse físico.
- Ambos ZIP v0.2 cotejados con los archivos iniciales y conservados. Por indicación del usuario, desde v0.3 se genera únicamente un ZIP parcial por versión, sin `assets/` ni respaldo full. Se mantienen los recursos locales.

## v0.4 Alpha — 2026-12-25

- Encastre al soltar el botón izquierdo sobre el tablero. Radio del 20 % del lado base menor en coordenadas del motor, antes de limitar los bordes. Traslado de 150 ms independiente de la escala manual de 350 ms.
- Las piezas acertadas se bloquean debajo de las sueltas y comparten el recorte de la imagen. Destello turquesa de 420 ms, contador, barra y felicitación al completar. Se mantienen las 36 piezas de `image_001.webp`. Sin audio.
- Modificados `index.html`, `css/estilos.css`, `js/arrastre.js`, `js/maqueta.js`, `js/puzzle-engine.js`, `tests/puzzle-engine.test.js` y `log.md`. En `js/cinta.js` solo se actualizó la versión. Sin altas ni bajas de archivos funcionales.
- Sintaxis correcta y 7/7 pruebas de Node. En el navegador integrado se probaron arrastres directos y dos partidas con eventos simulados a 1366 × 610 y 1920 × 1080. Verificados margen, suelta inmediata, esquinas, bordes, interior, bloqueo, superposición, devolución, cancelación, cinta, redimensionado y victoria. En ambos casos se conservaron los 36 nodos únicos y el SVG final rasterizado a 1024 × 1024 coincidió píxel por píxel con el WebP. Sin errores de consola. Pendiente valorar la sensación del encastre y el destello con mouse físico.
- Respaldo completo del estado local v0.3 verificado antes de editar, incluido el cambio manual a 350 ms. ZIP de revisión v0.4 sin `assets/` por pedido del usuario. Recursos locales y paquetes anteriores conservados.

## v0.4.1 Alpha — 2026-12-25

- El motor compara ocho distribuciones reproducibles de aristas internas y elige la que ofrece más combinaciones de lados. Se limitan a dos las orientaciones iguales consecutivas en filas y columnas. Si las restricciones chocan, invertir los signos de la fila previa resuelve el conflicto sin reintentos.
- Cuatro perfiles Bézier con variaciones de ancho, profundidad, redondez y posición. Se conserva una única arista por pareja de vecinos. En 6 × 6 con semilla 20261223, las cuatro piezas centrales de la primera fila pasaron de una combinación a cuatro. El tablero pasó de 27 a 30 combinaciones distintas y la racha máxima de un mismo lado pasó de seis a dos.
- Modificados `js/puzzle-engine.js`, `tests/puzzle-engine.test.js` y `log.md`. Solo versión en `index.html`, `css/estilos.css`, `js/maqueta.js`, `js/arrastre.js` y `js/cinta.js`. Se preservaron el destello manual de 250 ms, la escala de 350 ms y el encastre de 150 ms. Sin altas ni bajas de archivos funcionales.
- 13/13 pruebas de Node. Geometría original, incluido 4 × 7, y comprobaciones de variedad, cobertura, tangencias, márgenes y semilla en 3 × 3, 4 × 4, 6 × 6, 8 × 8 y 10 × 10 con 12 semillas por tamaño. Prueba adicional de 505 tableros y 39.188 aristas internas, sin rachas mayores de dos ni salientes fuera del margen del 26 %.
- En el navegador integrado se verificaron el tablero inicial y un arrastre directo. Dos partidas con eventos simulados a 1366 × 610 y 1920 × 1080 terminaron con 36 nodos únicos y cero píxeles distintos del WebP al rasterizar el SVG final a 1024 × 1024. Sin errores de consola. Se amplió la espera en la prueba de rueda por la baja frecuencia de fotogramas en segundo plano. Pendiente valoración visual del usuario y de la fluidez con mouse físico.
- Respaldo completo v0.4 verificado antes de editar. ZIP de revisión v0.4.1 sin `assets/`. Recursos y ZIP previos conservados.

## v0.5 Alpha — 2026-12-25

- Menú principal, selección de la única imagen, configuración provisional e instrucciones. La portada reutiliza image_001.webp hasta contar con la ilustración. Solo 36 piezas disponibles. Continuar y categorías deshabilitados.
- Creados juego.html, css/pantallas.css y js/navegacion.js. Modificados index.html, css/estilos.css y log.md. Sin eliminaciones. Cada partida abre un documento nuevo. Volver al menú descarta el avance.
- Los cuatro módulos JS del juego coinciden byte por byte con v0.4.1. Se mantienen 350 ms de escala, 150 ms de encastre y 250 ms de destello.
- Sintaxis de navegación correcta y 13/13 pruebas de Node. En navegador integrado por HTTP local a 1366 × 610, 1366 × 768 y 1920 × 1080 se verificaron navegación, selector, ausencia de scroll general, rueda y un encastre con eventos simulados, regreso y nueva partida en 0/36. Se esperó el movimiento de la cinta por la baja frecuencia de cuadros en segundo plano. Pendientes valoración visual y prueba con mouse físico.

## v0.6 Alpha — 2026-12-25

- Nueva partida ofrece Fácil (16), Normal (36, predeterminada) y Difícil (64). El parámetro piezas admite un único valor válido y vuelve a Normal en otro caso. Instrucciones sin cantidad fija. El motor conserva 3 × 3 y 10 × 10.
- Modificados index.html, juego.html (versión), css/pantallas.css, js/navegacion.js, js/maqueta.js y log.md. Sin altas ni bajas funcionales. Se reutilizan los cálculos por grilla, la cinta de tres columnas y los tiempos de escala, encastre y destello de 350, 150 y 250 ms.
- Sintaxis correcta, 13/13 pruebas de Node y seis casos de apertura predeterminada. En navegador integrado por HTTP local, 12 victorias con eventos y reloj simulados en 1366 × 610, 1366 × 768, 1600 × 900 y 1920 × 1080. Verificados reinicio, contornos, rueda, reordenamiento, devolución, tolerancia, esquinas, bordes, interior y progreso. Desvío de agarre inferior a 0,01 px en las muestras. Reducción al tablero comprobada con miniaturas ampliadas solo durante una prueba adicional.
- Arrastre directo en Difícil. Con reloj real, la prueba automática completó Fácil y agotó la espera de la rueda en Normal en segundo plano. Pendientes la valoración con mouse físico y la apertura directa por file://.

## v0.6.1 Alpha — 2026-12-30

- Panel izquierdo un 15 % más angosto y espacio transferido al derecho. Tablero desplazado a la izquierda con el mismo lado. «Piezas sueltas» se conserva como nombre accesible. Cinta más alta con tres columnas y altura de fila adaptable.
- Modificados juego.html, css/estilos.css y log.md. Sin altas ni bajas funcionales. JavaScript idéntico a v0.6, incluidos geometría, encastre y tiempos. Rodillos y máscara sin cambios.
- 13/13 pruebas de Node. Comparación con v0.6 por HTTP local en el navegador integrado. Fácil, Normal y Difícil en 1920 × 1080, 1366 × 768, 1366 × 610, 1600 × 900, 1280 × 720 y 1024 × 768. Tablero cuadrado, sin scroll general, superposición de siluetas ni desbordes de controles. Arrastre al tablero y rueda probados en Normal a 1280 × 720.
- Lado base en la cinta antes y después, en px, para las tres primeras resoluciones respectivamente: 66,3 a 85,2, 47,0 a 60,5 y 56,8 a 70,0. Con tres columnas se alcanza el 52 %, 52 % y 76 % del lado en el tablero de Normal. Pendiente valoración visual en equipo físico.

## v0.7 Alpha — 2026-12-30

- Referencia inicialmente oculta, miniatura cuadrada con transición de 280 ms e imagen de la partida en diálogo modal con Cerrar y Escape. La altura de fila se calcula con el espacio original del panel para conservar el tamaño de las piezas.
- Filtros por fila y columna del motor sobre una única lista. Las reservas de arrastre siguen el filtro. Se conservan los interiores devueltos y se avisa al agotar los bordes.
- Modificados juego.html, css/estilos.css, js/maqueta.js, js/cinta.js, js/arrastre.js y log.md. Sin altas ni bajas funcionales. Motor y tiempos de arrastre, encastre y destello intactos.
- Sintaxis correcta y 13/13 pruebas de Node. Navegador integrado por HTTP local con eventos y reloj simulados en 16, 36 y 64 piezas a 1366 × 610, 1366 × 768 y 1920 × 1080. Verificados tamaño constante, restauración de la cinta, modal, filtros repetidos, orden, rueda, máscara, devoluciones, encastre de todos los bordes y nodos únicos. Diferencia inicial máxima de 0,032 px respecto de v0.6.1 en las medidas comparadas.
- En segundo plano algunas lecturas anticiparon el fin de las animaciones. Se comprobó además con tiempo real la apertura y restauración en Difícil y el cierre con Escape en Normal. Pendientes valoración visual y prueba con mouse físico.

## v0.7.1 Alpha — 2026-12-30

- «Imagen de referencia» abre directamente el diálogo existente. Eliminada la miniatura y su código. Cerrar y Escape devuelven el foco al botón sin desplazar la vista. La cinta conserva su altura máxima. El filtro, probado satisfactoriamente por el usuario, permanece intacto.
- Modificados juego.html, css/estilos.css, js/maqueta.js y log.md. Sin altas ni bajas funcionales. Antes de editar se confirmó la integridad de v0.7 frente al ZIP y el estado limpio de Git tras recuperar el amend.
- Sintaxis correcta y 13/13 pruebas de Node. En navegador integrado por HTTP local, 36 ciclos automatizados con ambos filtros, 16, 36 y 64 piezas a 1366 × 610, 1366 × 768 y 1920 × 1080. Medidas y orden iniciales idénticos a v0.7. Se conservaron tamaño, orden, desplazamiento y selección durante la consulta. Foco comprobado con Cerrar y, en Difícil, con Escape. Sin errores de consola.

## v0.8 Alpha — 2026-12-30

- Cronómetro desde 00:00 con horas a partir de 60 minutos. Se mide el tiempo activo con performance.now(), incluida la consulta de referencia. El último encastre fija el resultado y deshabilita Pausa.
- «Partida en pausa» bloquea el juego y oculta tablero y piezas sin cambiar sus dimensiones. Continuar conserva posiciones, filtro, desplazamiento y movimientos de piezas en curso. Se detiene la inercia de la rueda.
- Modificados juego.html, css/estilos.css, js/maqueta.js, js/arrastre.js y log.md. Sin altas ni bajas funcionales.
- Sintaxis correcta y 13/13 pruebas de Node. Navegador integrado por HTTP local con reloj y eventos simulados. 18 victorias en 16, 36 y 64 piezas a 1366 × 610, 1366 × 768, 1600 × 900, 1920 × 1080, 1280 × 720 y 1024 × 768. Dimensiones iniciales medidas idénticas a v0.7.1. Tres pausas sucesivas y otra durante el último encastre por partida, sin pérdida de progreso. Verificados formato con horas y tiempo fijo tras ganar.
- Con reloj real se verificaron pausa, bloqueo de Escape, foco, filtro, referencia y nueva partida desde el menú. Pendientes valoración visual y prueba con mouse físico.

## v0.8.1 Alpha — 2026-12-30

- Reproducido en v0.8 el bloqueo tras Pausa y dos pulsaciones de Escape. Solo Continuar restauraba la partida. Ahora el evento close del diálogo de pausa reanuda una sola vez el tablero, la cinta, las animaciones y el reloj. Se ignoran cierres duplicados. El diálogo de referencia sigue independiente.
- Modificados js/maqueta.js, juego.html (solo versión) y log.md. Sin altas ni bajas funcionales ni cambios de estilos.
- Sintaxis correcta y 13/13 pruebas de Node. En navegador integrado con reloj real se corrigió el caso reportado y se verificaron ocho ciclos automatizados con clics, Enter y Escape simple y repetido. La referencia mantuvo el reloj activo y recuperó el foco al cerrar.
- 18 victorias con eventos y reloj simulados en las tres dificultades y las seis resoluciones de v0.8. Se conservaron medidas, filtro, desplazamiento, posiciones y último encastre. Un temporizador al reanudar incluso ante close duplicado, ninguno en pausa o al ganar. Pendiente prueba física del usuario.

## Preparación de recursos — 2026-12-30 (v0.8.1 Alpha sin cambios)

- Creados `assets/puzzles/image_002.webp` a `image_025.webp` a partir de 24 JPEG cuadrados de 2048 px, sin recorte y con calidad del 90 %. Correspondencias y títulos sugeridos en `catalogo_puzzles.md`, con cinco imágenes por categoría.
- Verificados formato WebP, decodificación completa y dimensiones de 1024 × 1024 en los 25 archivos. SHA-256 sin cambios en los 24 JPEG y en `image_001.webp`. Sin integración en el juego ni ZIP de revisión.

## v0.9 Alpha — 2026-12-30

- Nueva partida muestra 25 WebP en cinco columnas, con títulos abreviados, contorno turquesa, desplazamiento interno, cinco categorías y Todas. Si el filtro oculta la selección, se marca la primera imagen visible.
- Catálogo independiente sin fetch basado en catalogo_puzzles.md. La partida valida imagen y piezas por separado. Si un parámetro falta, se repite o es inválido, se usa la primera imagen o Normal (36) para ese parámetro. Motor, piezas y referencia comparten la ruta elegida.
- Creado js/catalogo.js. Modificados index.html, juego.html, css/pantallas.css, js/navegacion.js, js/maqueta.js y log.md. Sin eliminaciones. Recursos y mecánicas intactos.
- Sintaxis correcta y 13/13 pruebas de Node. Navegador integrado por HTTP local en 1366 × 610, 1366 × 768 y 1920 × 1080. Verificados filtros, miniaturas cuadradas, títulos, controles fijos y ausencia de scroll general. Corregidos el solapamiento de filas y la selección al cambiar de categoría.
- 75 inicios automatizados con referencia y cantidad correctas, cinco casos de parámetros, filtro de bordes, rueda simulada, pausa, reloj y encastre directo en Fácil. El navegador integrado bloquea file://. Pendientes apertura directa y valoración con mouse físico.

## v0.10 Alpha — 2026-12-30

- Dos interruptores con preferencias en localStorage. Contornos activos y marca de agua inactiva por defecto. Si el almacenamiento falla o se usa file://, la URL conserva las opciones entre pantallas. El botón de guía solo afecta a la partida actual.
- La guía reutiliza la imagen SVG bajo el troquelado y las piezas, con --opacidad-guia al 20 % y transición de 280 ms. Sin troquelado se dibuja un perímetro continuo de 1 px. La pausa oculta el tablero y la victoria retira las ayudas.
- Modificados index.html, juego.html, css/pantallas.css, css/estilos.css, js/navegacion.js, js/maqueta.js y log.md. Sin altas ni bajas funcionales. Motor, arrastre, encastre, cinta y transiciones previas intactos.
- Sintaxis correcta y 13/13 pruebas de Node. Navegador integrado por HTTP local, 12 victorias con eventos simulados (cuatro combinaciones por 16, 36 y 64 piezas). Verificados alineación, alternancia, pausa, reanudación, contornos colocados, final, preferencias, JSON dañado y almacenamiento bloqueado.
- 96 comprobaciones de diseño sin scroll general en 1366 × 610 y 768, 1600 × 750 y 900, 1920 × 930 y 1080, 1280 × 720 y 1024 × 768. Ventana y pantalla completa simuladas por tamaño. Pendientes F11 y mouse físicos, apertura por file:// y valoración visual del usuario.

## v0.11 Alpha — 2026-12-31

- Una partida manual en localStorage, con identidad independiente, confirmación de reemplazo y lectura de verificación. Continuar y recargar recuperan la imagen, dificultad, semilla, piezas fijas y libres en orden y coordenadas de imagen, cinta con desplazamiento proporcional, filtro, ayudas y tiempo activo. Se mantiene la semilla inicial 20261223.
- Guardar se bloquea durante arrastres, devoluciones y encastres. Al volver con cambios se puede guardar y salir, salir sin guardar o cancelar. El reloj por sí solo no dispara el aviso. La victoria solo elimina el guardado propio. Se validan los datos y se informan los fallos sin impedir jugar.
- Creados js/guardado.js y tests/guardado.test.js. Modificados index.html, juego.html, css/estilos.css, js/navegacion.js, js/maqueta.js, js/cinta.js y log.md. Sin eliminaciones. Motor, arrastre, catálogo y recursos intactos.
- Sintaxis correcta y 21/21 pruebas de Node (13 del motor y 8 de persistencia). Navegador integrado por HTTP local con eventos y reloj simulados, recarga y cambio de 1366 × 610 a 1920 × 1080 en 16, 36 y 64 piezas. Geometría y estado recuperados, pausa y victorias sin duplicados ni pérdidas. Probados cinta vacía, bordes agotados, cambios descartados, guardado ajeno, datos dañados, cuota y acceso bloqueado.
- Con puntero del navegador y reloj real se verificaron arrastre libre, Guardar y salir, Continuar y confirmación nativa de reemplazo. Sin errores de consola observados. Pendientes apertura por file:// y prueba con mouse físico. ZIP de revisión sin assets/.

## v0.11.1 Alpha — 2026-12-31

- «Nueva partida» pide confirmación si hay una partida válida. Cancelar, cerrar o pulsar Escape conserva el progreso. Al confirmar, se comprueba que el guardado no cambió, se elimina mediante guardado.js y se verifica que esté vacío antes de deshabilitar «Continuar partida» y abrir la selección. Ante fallos de acceso o borrado se muestra un aviso y se permanece en el menú.
- Modificados index.html, css/pantallas.css, js/navegacion.js y log.md. Sin altas ni bajas. Preferencias, módulo de guardado y pantalla de juego intactos.
- Sintaxis correcta y 21/21 pruebas de Node. Navegador integrado por HTTP local a 1366 × 610 con datos aislados. Verificados acceso sin partida, confirmación, cancelación, cierre, Escape, preferencias, guardado manual, guardado al salir y recuperación. Simulados cambio de partida, fallo de lectura, excepción de borrado y borrado sin efecto. Sin errores de consola observados. Pendiente apertura directa por file://.

## v0.12 Alpha — 2026-12-31

- Cada partida nueva obtiene una semilla aleatoria de 32 bits sin signo para el troquelado y el orden inicial de la cinta. Continuar reutiliza la semilla guardada, incluido el cero. Se mantienen el formato de guardado v1, el motor, las dificultades, las ayudas y los estilos.
- Modificados index.html, juego.html, js/maqueta.js, tests/guardado.test.js y log.md. Sin altas ni bajas de archivos funcionales.
- Sintaxis correcta y 24/24 pruebas de Node. Verificados ambos extremos de 32 bits y el rechazo de valores fuera de rango. Las seis semillas nuevas del navegador pasaron además las pruebas de perfiles, márgenes y cobertura del motor.
- Navegador integrado por HTTP local con reloj y puntero simulados. Nueve victorias con image_025, tres por dificultad (16, 36 y 64 piezas). En cada nivel se recuperó un guardado creado con v0.11.1 y dos nuevos con cortes y cintas diferentes. Se conservaron trazados, semilla, pieza colocada y orden restante. Pendientes mouse físico y apertura directa por file://.

## v0.13 Alpha — 2026-12-31

- Configuración permite ambas ayudas por defecto para partidas nuevas. Preferencias en localStorage con alternativa por URL. Contornos inicialmente visibles si se permiten y guía inicialmente oculta, con opacidad del 20 % al mostrarla. Botones independientes con estados deshabilitados. Se conservan el perímetro continuo y los bordes de las piezas colocadas.
- El guardado v1 añade permisos y detecta cambios de visibilidad. Al continuar un guardado anterior se respeta su visibilidad y se permiten ambas ayudas. Motor, encastre, cinta y arrastre intactos.
- Modificados index.html, juego.html, css/estilos.css, js/navegacion.js, js/maqueta.js, js/guardado.js, tests/guardado.test.js y log.md. Sin altas ni bajas funcionales.
- Sintaxis correcta y 26/26 pruebas de Node. Navegador integrado por HTTP local en 16, 36 y 64 piezas. Nueve estados por dificultad con pausa, aviso de cambios cuando corresponde, guardado, recuperación con preferencias distintas y victoria simulada mediante llamadas a encastrar. Verificados además un guardado sin permisos y el retorno por URL, este último completado manualmente en el navegador tras un doble intento de salida del script de prueba. Pendientes file:// y mouse físico.

## v0.13 Alpha — Revisión 02 de música — 2027-01-01

- Normalizados game_01.mp3 a game_06.mp3 y menu_01.mp3 en assets/audio/music/ mediante ganancia constante y LAME V0. Sin compresión dinámica, limitación ni ecualización. Se redujo la ganancia prevista de game_01 y game_04 para respetar el pico máximo.
- FFmpeg EBU R128 antes y después. Las siete pistas quedaron entre −18,55 y −18,00 LUFS, con pico máximo de −1,72 dBTP. Se conservaron las muestras por canal, 48 kHz, estéreo y LRA medido con loudnorm. Copias originales verificadas por SHA-256 en la carpeta hermana Rompecabezas - musica original 2027-01-01.
- Solo cambiaron estos MP3 y log.md. Código, sfx y stingers intactos. Pendiente escucha subjetiva.

## v0.13 Alpha — Revisión 03 de efectos — 2027-01-01

- FFmpeg, ganancia constante desde cada original sin compresión dinámica, limitador ni ecualización. Picos verdaderos antes y después en dBTP según loudnorm (input_tp) sobre los MP3 decodificados.
- assets/audio/sfx/ — ui_click.mp3 −6,99 → −12,00, game_saved.mp3 −7,32 → −10,00 y piece_snap.mp3 −1,26 → −6,00.
- assets/audio/stingers/ — game_start.mp3 −3,71 → −9,00 y game_complete.mp3 −2,02 → −6,00.
- LAME a 320 kb/s en ui_click y game_complete, V0 en los otros tres. Verificados los cinco objetivos, duración y muestras por canal idénticas, 48 kHz y estéreo. SHA-256 de las siete músicas sin cambios. Código intacto. Pendiente escucha subjetiva.

## v0.14 Alpha — 2027-01-01

- Música continua en el menú y seis temas aleatorios por ciclo en partida, con fundidos, pausa y reanudación. Clic en botones habilitados, encastre y guardado confirmado. Inicio atenuando la música solo en partidas nuevas y victoria única con desvanecimiento musical.
- Música y efectos activos al 30 % y 65 % respectivamente. Los stingers comparten el volumen de efectos. Preferencias independientes en rompecabezas.audio con alternativa por URL. Reintento tras interacción si se bloquea la reproducción y omisión de pistas faltantes.
- Creado js/audio.js. Modificados index.html, juego.html, css/pantallas.css, js/navegacion.js, js/maqueta.js y log.md. Sin eliminaciones. SHA-256 de los 12 MP3 sin cambios.
- Sintaxis correcta y 26/26 pruebas de Node. Navegador integrado por HTTP local con MP3 reales, bloqueo inicial simulado y avance al final de las pistas. Verificados navegación, niveles, ciclo, pausa, guardado fallido y exitoso, guardar y salir, persistencia, recuperación, victoria única en 16 piezas mediante encastres programáticos y guardado con todos los MP3 ausentes.
- Configuración sin scroll en 1366 × 610, 1366 × 768, 1280 × 720, 1024 × 768, 1600 × 900 y 1920 × 1080. Pendientes escucha subjetiva, mouse físico y apertura directa por file://.

## v0.14.1 Alpha — 2027-01-01

- Fácil, Normal y Difícil reproducen ui_click solo al recibir el clic del radio habilitado. Se ignora el clic original de la etiqueta para evitar duplicados. Precarga explícita de los tres efectos y dos stingers al abrir cada documento. Se evita reposicionar el audio si ya está al inicio.
- Modificados js/audio.js, index.html, juego.html y log.md. Sin altas ni bajas. Conservada la edición local de ui_click.mp3 mediante comprobación SHA-256. Músicas, volúmenes y mecánicas intactos.
- Sintaxis correcta y 26/26 pruebas de Node. Navegador integrado por HTTP local con los cinco audios precargados en menú y partida de 36 piezas. Nueve clics programáticos sobre radios, etiquetas y textos produjeron una reproducción cada uno. Silencio con radio deshabilitado o efectos apagados. Entre 1 y 3 ms desde play() hasta playing en los selectores. Pendiente valorar la latencia audible en el equipo físico.
