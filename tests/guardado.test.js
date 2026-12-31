// Version: v0.11 Alpha
const { test } = require("node:test");
const assert = require("node:assert/strict");
const crearGuardado = require("../js/guardado.js");
const { generar, mezclar } = require("../js/puzzle-engine.js");

const catalogo = [{ id: "image_025" }];
const imagen = { src: "assets/puzzles/image_025.webp", width: 1024, height: 1024 };
const clave = "rompecabezas.partida";
const sinConfirmacion = () => assert.fail("Confirmación inesperada");

function entorno() {
  const datos = new Map([["rompecabezas.ayudas", "preferencias"]]);
  const almacen = {
    getItem: k => datos.get(k) ?? null,
    setItem: (k, v) => datos.set(k, v),
    removeItem: k => datos.delete(k)
  };
  return { datos, almacen, guardado: crearGuardado(catalogo, () => almacen) };
}

function ejemplo(piezas = 16) {
  const lado = Math.sqrt(piezas);
  const semilla = 20261223;
  const ids = mezclar(generar(imagen, lado, lado, semilla).piezas, semilla).map(p => p.id);
  const [a, b, c, ...cinta] = ids;
  return {
    version: 1, id: "a".repeat(32), imagen: catalogo[0].id, piezas, semilla,
    colocadas: [a], libres: [{ id: b, x: -8.25, y: 430 }, { id: c, x: 215, y: 390.75 }],
    cinta: cinta.reverse(), desplazamiento: .56, filtro: "bordes",
    tiempoMs: 3612799.5, contornos: false, guia: true
  };
}

for (const cantidad of [16, 36, 64]) {
  test(`${cantidad} piezas — restaurar geometría, orden, posiciones, ayudas y tiempo activo`, () => {
    const { datos, almacen, guardado } = entorno();
    const partida = ejemplo(cantidad);
    assert.equal(guardado.leer().estado, "vacia");
    assert.equal(guardado.guardar(partida, sinConfirmacion), "guardada");
    const recuperada = crearGuardado(catalogo, () => almacen).leer().partida;
    assert.deepEqual(recuperada, partida);
    const lado = Math.sqrt(cantidad);
    assert.deepEqual(generar(imagen, lado, lado, recuperada.semilla).piezas,
      generar(imagen, lado, lado, 20261223).piezas);
    assert.doesNotMatch(datos.get(clave), /<svg|webp|data:image|viewBox|arista/);
    assert.equal(datos.size, 2);
  });
}

test("Actualizar la misma partida, confirmar otra idéntica y eliminar solo la propia", () => {
  const { guardado, datos } = entorno();
  const a = ejemplo();
  const b = { ...a, id: "b".repeat(32) };
  guardado.guardar(a, sinConfirmacion);
  a.tiempoMs += 1100;
  assert.equal(guardado.guardar(a, sinConfirmacion), "guardada");
  assert.equal(guardado.guardar(b, () => false), "cancelada");
  assert.deepEqual(guardado.leer().partida, a);
  assert.equal(guardado.guardar(b, () => true), "guardada");
  assert.ok(guardado.eliminar(a.id));
  assert.deepEqual(guardado.leer().partida, b);
  assert.ok(guardado.eliminar(b.id));
  assert.equal(guardado.leer().estado, "vacia");
  assert.equal(datos.get("rompecabezas.ayudas"), "preferencias");
});

test("No sobrescribir el guardado que cambió mientras se confirmaba", () => {
  const { guardado, datos } = entorno();
  const a = ejemplo();
  const b = { ...a, id: "b".repeat(32) };
  const c = { ...a, id: "c".repeat(32) };
  guardado.guardar(a, sinConfirmacion);
  assert.equal(guardado.guardar(b, () => {
    datos.set(clave, JSON.stringify(c));
    return true;
  }), "error");
  assert.deepEqual(guardado.leer().partida, c);
});

test("Rechazar datos inválidos, piezas repetidas, faltantes, ajenas o partida completa", () => {
  const { guardado, datos } = entorno();
  const p = ejemplo();
  const ids = [...p.colocadas, ...p.libres.map(l => l.id), ...p.cinta];
  for (const cambios of [
    { version: 2 }, { id: "" }, { imagen: "image_026" }, { piezas: "16" }, { semilla: 1.2 },
    { tiempoMs: null }, { tiempoMs: -1 }, { guia: 1 }, { contornos: "true" },
    { filtro: "otro" }, { desplazamiento: 1.01 }, { desplazamiento: -1 },
    { libres: [null, p.libres[1]] }, { libres: [{ ...p.libres[0], y: 2000 }, p.libres[1]] },
    { colocadas: [p.libres[0].id] }, { colocadas: ["p16"] }, { cinta: p.cinta.slice(1) },
    { cinta: null }, { colocadas: ids, libres: [], cinta: [] }
  ]) {
    const invalida = { ...p, ...cambios };
    datos.set(clave, JSON.stringify(invalida));
    assert.equal(guardado.leer().estado, "invalida", JSON.stringify(cambios));
    assert.equal(guardado.guardar(invalida, sinConfirmacion), "error");
  }
  datos.set(clave, "{");
  assert.equal(guardado.leer().estado, "invalida");
  assert.equal(guardado.guardar(p, () => false), "cancelada");
  assert.equal(datos.get(clave), "{");
  assert.equal(guardado.guardar(p, () => true), "guardada");
});

test("Permitir la cinta vacía y todas las piezas libres", () => {
  const { guardado } = entorno();
  const p = ejemplo();
  p.libres.push(...p.cinta.concat(p.colocadas).map(id => ({ id, x: 400, y: 300 })));
  p.colocadas = [];
  p.cinta = [];
  p.desplazamiento = 0;
  assert.equal(guardado.guardar(p, sinConfirmacion), "guardada");
  assert.deepEqual(guardado.leer().partida, p);
});

test("Acceso bloqueado, cuota agotada y operaciones sin efecto nunca dan éxito", () => {
  const fallo = () => { throw new Error("Almacenamiento bloqueado"); };
  const bloqueado = crearGuardado(catalogo, fallo);
  const p = ejemplo();
  assert.equal(bloqueado.leer().estado, "error");
  assert.equal(bloqueado.guardar(p, sinConfirmacion), "error");
  const { guardado, almacen } = entorno();
  guardado.guardar(p, sinConfirmacion);
  for (const operacion of [fallo, () => {}]) {
    almacen.setItem = almacen.removeItem = operacion;
    assert.equal(guardado.guardar({ ...p, guia: false }, sinConfirmacion), "error");
    assert.equal(guardado.eliminar(p.id), false);
    assert.deepEqual(guardado.leer().partida, p);
  }
});
