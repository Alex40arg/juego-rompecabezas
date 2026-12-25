// Version: v0.4.1 Alpha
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

  // Cada signo orienta una arista interna. Dos signos iguales obligan a alternar
  // el siguiente, tanto en la fila como en la columna.
  function direcciones(filas, columnas, azar) {
    const matriz = [];
    for (let f = 0; f < filas; f++) {
      let fila = [];
      for (let c = 0; c < columnas; c++) {
        const horizontal = c >= 2 && fila[c - 1] === fila[c - 2] ? -fila[c - 1] : 0;
        const vertical = f >= 2 && matriz[f - 1][c] === matriz[f - 2][c] ? -matriz[f - 1][c] : 0;
        if (horizontal && vertical && horizontal !== vertical) {
          // La fila anterior invertida conserva su límite horizontal y corta
          // todas las rachas verticales. No hace falta volver a intentar.
          fila = matriz[f - 1].map(signo => -signo);
          break;
        }
        fila.push(horizontal || vertical || (azar() < .5 ? -1 : 1));
      }
      matriz.push(fila);
    }
    return matriz;
  }

  function elegirCorte(filas, columnas, azar) {
    let mejor;
    let maximo = 0;
    // Comparar un número fijo de distribuciones antes de trazar las curvas.
    for (let intento = 0; intento < 8; intento++) {
      const derecha = direcciones(filas, columnas - 1, azar);
      const abajo = direcciones(filas - 1, columnas, azar);
      const formas = new Set();
      for (let f = 0; f < filas; f++) {
        for (let c = 0; c < columnas; c++) {
          const superior = f ? -abajo[f - 1][c] : 0;
          const izquierda = c ? -derecha[f][c - 1] : 0;
          formas.add([superior, derecha[f][c] || 0, abajo[f]?.[c] || 0, izquierda].join(","));
        }
      }
      if (formas.size > maximo) {
        mejor = { derecha, abajo };
        maximo = formas.size;
      }
    }
    return mejor;
  }

  // Proporciones del lado menor. El control de la cima define cuánto se
  // redondea la cabeza. La profundidad máxima queda por debajo del margen .26.
  const perfiles = [
    { cuello: .085, flanco: .170, cima: .086, profundidad: .216 },
    { cuello: .100, flanco: .202, cima: .116, profundidad: .182 },
    { cuello: .069, flanco: .142, cima: .058, profundidad: .231 },
    { cuello: .075, flanco: .164, cima: .112, profundidad: .198 }
  ];

  // Dos puntos indican una recta. En una curva, cada terna tras el inicio
  // contiene los dos controles y el extremo de una Bézier cúbica.
  function crearArista(inicio, fin, signo, escala, azar) {
    if (!signo) return [inicio, fin];
    const vertical = inicio[0] === fin[0];
    const { cuello, flanco, cima, profundidad } = perfiles[Math.floor(azar() * perfiles.length)];
    const centro = .41 + azar() * .18;
    const ancho = escala * (.975 + azar() * .05);
    const alto = signo * escala * profundidad * (.98 + azar() * .04);
    const cx = inicio[0] + (fin[0] - inicio[0]) * centro;
    const cy = inicio[1] + (fin[1] - inicio[1]) * centro;

    function punto(u, v) {
      const x = cx + (vertical ? v * alto : u * ancho);
      const y = cy + (vertical ? u * ancho : v * alto);
      return [Number(x.toFixed(5)), Number(y.toFixed(5))];
    }

    // Los controles a ambos lados del cuello son colineales con la unión.
    // Cada mitad se mantiene a su lado del centro y lejos de las esquinas.
    const entrada = cuello - .8 * (flanco - cuello);
    return [
      inicio,
      punto(-.28, 0), punto(-entrada, -.216), punto(-cuello, .20),
      punto(-flanco, .72), punto(-cima, 1), punto(0, 1),
      punto(cima, 1), punto(flanco, .72), punto(cuello, .20),
      punto(entrada, -.216), punto(.28, 0), fin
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
    const corte = elegirCorte(filas, columnas, azar);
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
          { arista: crearArista(b, c, corte.derecha[fila][columna], escala, azar), invertida: false, vecino: id(fila, columna + 1) },
          { arista: crearArista(d, c, corte.abajo[fila]?.[columna], escala, azar), invertida: true, vecino: id(fila + 1, columna) },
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
