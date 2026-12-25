// Version: v0.4 Alpha
// Ejecutar con node --test. No requiere navegador ni archivos de imagen.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { generar, mezclar, encaja } = require("../js/puzzle-engine.js");

const imagen = { src: "assets/puzzles/image_001.webp", width: 1024, height: 1024 };
const semilla = 20261223;

test("Encastre circular e inclusivo al 20 % del lado base menor", () => {
  for (const [ancho, alto] of [[100, 150], [150, 100], [100, 100]]) {
    const base = { ancho, alto };
    assert.ok(encaja(base, 0, 0));
    assert.ok(encaja(base, -12, 16));
    assert.ok(encaja(base, 20, 0));
    assert.ok(!encaja(base, 0, -20.01));
    assert.ok(!encaja(base, 15, 15));
  }
});

// Aproximar cada Bézier con segmentos y contar cruces de cada línea de píxeles.
// Los intervalos de todas las piezas deben cubrir el ancho exactamente una vez.
function comprobarCobertura(piezas) {
  const franjas = Array.from({ length: imagen.height }, () => []);
  for (const pieza of piezas) {
    const cortes = new Map();
    function recta([x0, y0], [x1, y1]) {
      if (y1 < y0) return recta([x1, y1], [x0, y0]);
      for (let y = Math.ceil(y0 - .5); y + .5 < y1; y++) {
        if (!cortes.has(y)) cortes.set(y, []);
        cortes.get(y).push(x0 + (x1 - x0) * (y + .5 - y0) / (y1 - y0));
      }
    }
    for (const { arista } of pieza.lados) {
      if (arista.length === 2) recta(...arista);
      for (let i = 0; i + 3 < arista.length; i += 3) {
        const [a, b, c, d] = arista.slice(i, i + 4);
        let anterior = a;
        for (let paso = 1; paso <= 32; paso++) {
          const t = paso / 32;
          const s = 1 - t;
          const punto = [0, 1].map(k =>
            s ** 3 * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t ** 3 * d[k]);
          recta(anterior, punto);
          anterior = punto;
        }
      }
    }
    for (const [y, xs] of cortes) {
      assert.equal(xs.length % 2, 0);
      xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length; i += 2) franjas[y].push([xs[i], xs[i + 1]]);
    }
  }
  for (const franja of franjas) {
    let fin = 0;
    for (const [x0, x1] of franja.sort((a, b) => a[0] - b[0])) {
      assert.equal(x0, fin);
      fin = x1;
    }
    assert.equal(fin, imagen.width);
  }
}

for (const [filas, columnas] of [[3, 3], [4, 4], [6, 6], [8, 8], [10, 10], [4, 7]]) {
  test(`${filas} × ${columnas} — identidad, geometría, cobertura y semilla`, () => {
    const crear = valor => generar(imagen, filas, columnas, valor).piezas;
    const piezas = crear(semilla);
    assert.equal(piezas.length, filas * columnas);
    assert.equal(new Set(piezas.map(p => p.id)).size, piezas.length);
    assert.deepEqual(piezas, crear(semilla));
    assert.notEqual(piezas[0].d, crear(semilla + 1)[0].d);
    assert.deepEqual(mezclar(piezas, semilla), mezclar(piezas, semilla));

    const buscar = (f, c) => f < 0 || c < 0 || c >= columnas ? undefined : piezas[f * columnas + c];
    const punto = (f, c) => [imagen.width * c / columnas, imagen.height * f / filas];
    const aristas = new Set();
    for (const p of piezas) {
      const { fila: f, columna: c } = p;
      assert.equal(buscar(f, c), p);
      const esquinas = [punto(f, c), punto(f, c + 1), punto(f + 1, c + 1), punto(f + 1, c)];
      assert.deepEqual([p.destino.x, p.destino.y], esquinas[0]);
      const vecinos = [buscar(f - 1, c), buscar(f, c + 1), buscar(f + 1, c), buscar(f, c - 1)];
      let d = "M" + esquinas[0];
      assert.equal(p.lados.length, 4);
      p.lados.forEach(({ arista, invertida, vecino }, i) => {
        aristas.add(arista);
        const puntos = invertida ? arista.slice().reverse() : arista;
        assert.deepEqual(puntos[0], esquinas[i]);
        assert.deepEqual(puntos.at(-1), esquinas[(i + 1) % 4]);
        const otra = vecinos[i];
        assert.equal(vecino, otra?.id ?? null);
        if (otra) {
          const opuesto = otra.lados[(i + 2) % 4];
          assert.equal(opuesto.arista, arista);
          assert.equal(opuesto.invertida, !invertida);
          assert.equal(opuesto.vecino, p.id);
          assert.ok(arista.length > 2 && (arista.length - 1) % 3 === 0);
        } else {
          assert.equal(arista.length, 2);
        }
        d += (otra ? "C" : "L") + puntos.slice(1).join(" ");
      });
      assert.equal(p.d, d + "Z");
    }
    assert.equal(aristas.size, 2 * filas * columnas + filas + columnas);
    comprobarCobertura(piezas);
  });
}
