// Version: v0.4.1 Alpha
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

// Leer el signo del saliente en la propia geometría, desde el interior de cada pieza.
function combinacion(pieza) {
  return pieza.lados.map(({ arista }, lado) => {
    if (arista.length === 2) return ".";
    const eje = lado % 2 ? 0 : 1;
    const altura = arista[(arista.length - 1) / 2][eje] - arista[0][eje];
    return altura * (lado === 1 || lado === 2 ? 1 : -1) > 0 ? "+" : "-";
  }).join("");
}

function comprobarRachas(linea) {
  for (let i = 2; i < linea.length; i++) {
    const [a, b, c] = linea.slice(i - 2, i + 1);
    assert.ok(a !== b || b !== c, `Combinación repetida en ${linea}`);
    for (let lado = 0; lado < 4; lado++) {
      if (a[lado] !== ".") {
        assert.ok(a[lado] !== b[lado] || b[lado] !== c[lado], `Racha en el lado ${lado} de ${linea}`);
      }
    }
  }
}

function comprobarPerfil(arista, escala) {
  const eje = arista[0][0] === arista.at(-1)[0] ? 1 : 0;
  const u = arista.map(p => (p[eje] - arista[0][eje]) / escala);
  const v = arista.map(p => (p[1 - eje] - arista[0][1 - eje]) / escala);
  // La envolvente convexa de los controles queda entre las diagonales de
  // las esquinas. Dos aristas perpendiculares solo pueden tocarse en el vértice.
  for (let i = 1; i < u.length - 1; i++) {
    assert.ok(Math.abs(v[i]) < Math.min(u[i], u.at(-1) - u[i]));
    assert.ok(Math.abs(v[i]) < .26);
  }
  const centro = u[6];
  assert.ok(u.slice(0, 6).every(x => x < centro));
  assert.ok(u.slice(7).every(x => x > centro));
  // Las uniones del cuello y la cima conservan la tangente.
  const altura = Math.abs(v[6]);
  assert.ok(altura > .17 && altura < .24);
  for (const i of [3, 6, 9]) {
    const dx = u[i] - u[i - 1], dy = v[i] - v[i - 1];
    const ex = u[i + 1] - u[i], ey = v[i + 1] - v[i];
    assert.ok(Math.abs(dx * ey - dy * ex) < 1e-6 && dx * ex + dy * ey > 0);
  }
  for (const sentido of [-1, 1]) {
    const mitad = [6, 5, 4, 3, 2, 1, 0].map(k => 6 + k * sentido);
    const nivel = i => v[i] * Math.sign(v[6]);
    // Hasta el cuello, la proyección oblicua crece estrictamente, sin bucles.
    // A partir de ahí crece la altura y no se vuelve a cruzar la entrada.
    const proyeccion = i => -sentido * u[i] + 1.5 * nivel(i);
    for (let k = 1; k <= 3; k++) {
      assert.ok(proyeccion(mitad[k]) > proyeccion(mitad[k - 1]));
      assert.ok(nivel(mitad[k - 1]) < nivel(mitad[3]));
      assert.ok(nivel(mitad[k + 3]) >= nivel(mitad[k + 2]));
    }
    assert.ok(nivel(mitad[4]) > nivel(mitad[3]));
  }
  return {
    centro, altura, ancho: u[8] - u[4],
    redondez: (u[7] - u[5]) / (u[8] - u[4])
  };
}

for (const n of [3, 4, 6, 8, 10]) {
  test(`${n} × ${n} — variedad, márgenes y cobertura con múltiples semillas`, () => {
    const perfiles = [];
    const cortes = new Set();
    for (const valor of [semilla, 0, 1, -1, 42, 99, 1234, 2026, 65535, 999999, 2147483647, 20261224]) {
      const { piezas, ancho } = generar(imagen, n, n, valor);
      const formas = piezas.map(combinacion);
      cortes.add(formas.join(" "));
      assert.deepEqual(piezas, generar(imagen, n, n, valor).piezas);
      for (let i = 0; i < n; i++) {
        comprobarRachas(formas.slice(i * n, (i + 1) * n));
        comprobarRachas(formas.filter((_, j) => j % n === i));
      }
      for (const p of piezas) {
        for (const lado of [1, 2]) {
          const { arista } = p.lados[lado];
          if (arista.length > 2) perfiles.push(comprobarPerfil(arista, ancho));
        }
      }
      comprobarCobertura(piezas);
    }
    assert.ok(cortes.size >= 10);
    const rango = clave => {
      const valores = perfiles.map(p => p[clave]);
      return Math.max(...valores) - Math.min(...valores);
    };
    assert.ok(rango("centro") > .14 && rango("altura") > .04);
    assert.ok(rango("ancho") > .10 && rango("redondez") > .20);
  });
}

test("6 × 6 — cuatro combinaciones distintas en el centro de la primera fila de 20261223", () => {
  const formas = generar(imagen, 6, 6, semilla).piezas.map(combinacion);
  assert.equal(new Set(formas.slice(1, 5)).size, 4);
  assert.ok(new Set(formas).size >= 28);
});
