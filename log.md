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
