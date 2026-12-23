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
