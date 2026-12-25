// Version: v0.4 Alpha
const PuzzleEngine = (() => {
  // Radio de encastre como fracción del lado base menor, sin salientes ni margen SVG.
  const TOLERANCIA_ENCASTRE = .20;

  function encaja({ ancho, alto }, dx, dy) {
    return Math.hypot(dx, dy) <= TOLERANCIA_ENCASTRE * Math.min(ancho, alto);
  }

  // Estado local de 32 bits. La mezcla de la cinta no consume la secuencia del corte.
  function aleatorio(semilla) {
    if (!Number.isSafeInteger(semilla)) throw new TypeError("La semilla debe ser entera");
    let estado = semilla >>> 0;
    return () => {
      estado = (Math.imul(1664525, estado) + 1013904223) >>> 0;
      return estado / 4294967296;
    };
  }

  function mezclar(piezas, semilla) {
    const azar = aleatorio(semilla);
    const copia = piezas.slice();
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  // Dos puntos indican una recta. En una curva, cada terna tras el inicio
  // contiene los dos controles y el extremo de una Bézier cúbica.
  function crearArista(inicio, fin, exterior, escala, azar) {
    if (exterior) return [inicio, fin];
    const vertical = inicio[0] === fin[0];
    const centro = .45 + azar() * .1;
    const ancho = escala * (.91 + azar() * .18);
    const alto = escala * (.89 + azar() * .18) * (azar() < .5 ? -1 : 1);
    const cx = inicio[0] + (fin[0] - inicio[0]) * centro;
    const cy = inicio[1] + (fin[1] - inicio[1]) * centro;

    function punto(u, v) {
      const x = cx + (vertical ? v * alto : u * ancho);
      const y = cy + (vertical ? u * ancho : v * alto);
      return [Number(x.toFixed(5)), Number(y.toFixed(5))];
    }

    return [
      inicio,
      punto(-.28, 0), punto(-.015, -.065), punto(-.085, .04),
      punto(-.17, .1675), punto(-.086, .216), punto(0, .216),
      punto(.086, .216), punto(.17, .1675), punto(.085, .04),
      punto(.015, -.065), punto(.28, 0), fin
    ];
  }

  function segmento({ arista, invertida }) {
    // Invertir todos los puntos invierte también los controles de cada tramo.
    const puntos = invertida ? arista.slice().reverse() : arista;
    return (puntos.length === 2 ? "L" : "C") + puntos.slice(1).join(" ");
  }

  function trazarArista(arista) {
    return "M" + arista[0] + segmento({ arista });
  }

  // Las dimensiones de la imagen definen el sistema de coordenadas del tablero.
  function generar(imagen, filas, columnas, semilla) {
    if (![filas, columnas].every(n => Number.isSafeInteger(n) && n > 0)) {
      throw new RangeError("Filas y columnas deben ser enteros positivos");
    }
    if (!imagen?.src || ![imagen.width, imagen.height].every(n => Number.isFinite(n) && n > 0)) {
      throw new TypeError("Se requiere una imagen con origen y dimensiones positivas");
    }
    const azar = aleatorio(semilla);
    const ancho = imagen.width / columnas;
    const alto = imagen.height / filas;
    const escala = Math.min(ancho, alto);
    const vertice = (f, c) => [imagen.width * c / columnas, imagen.height * f / filas];
    const id = (f, c) => f < 0 || f >= filas || c < 0 || c >= columnas ? null : "p" + (f * columnas + c);
    const piezas = [];

    for (let fila = 0; fila < filas; fila++) {
      for (let columna = 0; columna < columnas; columna++) {
        const a = vertice(fila, columna);
        const b = vertice(fila, columna + 1);
        const c = vertice(fila + 1, columna + 1);
        const d = vertice(fila + 1, columna);
        const superior = piezas[piezas.length - columnas];
        const izquierda = piezas[piezas.length - 1];
        // Recorrido horario. Se reutilizan las aristas ya creadas en la fila y columna anteriores.
        const lados = [
          { arista: fila ? superior.lados[2].arista : [a, b], invertida: false, vecino: id(fila - 1, columna) },
          { arista: crearArista(b, c, columna === columnas - 1, escala, azar), invertida: false, vecino: id(fila, columna + 1) },
          { arista: crearArista(d, c, fila === filas - 1, escala, azar), invertida: true, vecino: id(fila + 1, columna) },
          { arista: columna ? izquierda.lados[1].arista : [a, d], invertida: true, vecino: id(fila, columna - 1) }
        ];
        piezas.push({
          id: id(fila, columna), fila, columna, destino: { x: a[0], y: a[1] },
          lados, d: "M" + a + lados.map(segmento).join("") + "Z"
        });
      }
    }
    return { imagen, filas, columnas, semilla, ancho, alto, piezas };
  }

  return { generar, trazarArista, mezclar, encaja };
})();

if (typeof module !== "undefined") module.exports = PuzzleEngine;
