// Version: v0.2 Alpha
const DEMO = {
  imagen: { src: "assets/puzzles/image_001.webp", width: 1024, height: 1024 },
  filas: 6,
  columnas: 6,
  semilla: 20261223,
  estado: "parcial" // "parcial" o "completo"
};

function svg(nombre, atributos) {
  const nodo = document.createElementNS("http://www.w3.org/2000/svg", nombre);
  for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, valor);
  return nodo;
}

function distribuir(piezas, estado, semilla) {
  if (estado === "completo") return { colocadas: piezas, sueltas: [] };
  // Primera columna y luego diagonales desde la esquina, como en la maqueta 6 × 6.
  const prioridad = p => p.columna === 0 ? -1 : p.fila + p.columna;
  const orden = piezas.slice().sort((a, b) => prioridad(a) - prioridad(b));
  const cantidad = Math.round(piezas.length / 3);
  return {
    colocadas: orden.slice(0, cantidad),
    sueltas: PuzzleEngine.mezclar(orden.slice(cantidad), semilla)
  };
}

function dibujarTablero({ imagen, filas, columnas, piezas }, colocadas, sueltas) {
  const tablero = document.querySelector(".tablero svg");
  tablero.setAttribute("viewBox", `0 0 ${imagen.width} ${imagen.height}`);
  tablero.setAttribute("aria-label", `Tablero de ${filas} por ${columnas} con ${colocadas.length} piezas colocadas`);
  const original = tablero.querySelector("#original");
  for (const nodo of [original, tablero.querySelector("#paisaje")]) {
    nodo.setAttribute("width", imagen.width);
    nodo.setAttribute("height", imagen.height);
  }
  original.setAttribute("href", imagen.src);
  const defs = tablero.querySelector("defs");
  for (const { id, d } of piezas) defs.append(svg("path", { id, d }));

  // Un único recorte compuesto evita costuras de antialiasing entre piezas contiguas.
  tablero.querySelector("#recorte path").setAttribute("d", colocadas.map(p => p.d).join(" "));
  if (sueltas.length) {
    const contornos = tablero.querySelector(".contornos");
    for (const { id } of colocadas) contornos.append(svg("use", { href: "#" + id }));
  }

  const huecos = tablero.querySelector(".huecos");
  const aristas = new Set(sueltas.flatMap(p => p.lados.map(lado => lado.arista)));
  for (const arista of aristas) huecos.append(svg("path", { d: PuzzleEngine.trazarArista(arista) }));
}

function dibujarCinta({ ancho, alto }, sueltas) {
  const banda = document.querySelector(".piezas");
  const margen = .26 * Math.min(ancho, alto);
  for (const { id, destino } of sueltas) {
    const viewBox = [destino.x - margen, destino.y - margen, ancho + 2 * margen, alto + 2 * margen];
    const pieza = svg("svg", { "data-pieza": id, viewBox: viewBox.join(" ") });
    pieza.append(svg("use", { href: "#" + id }));
    banda.append(pieza);
  }
  document.querySelector(".cinta").setAttribute("aria-label",
    sueltas.length ? `${sueltas.length} piezas sueltas. Usá la rueda o arrastrá la banda entre las piezas.` : "Sin piezas sueltas");
}

const puzzle = PuzzleEngine.generar(DEMO.imagen, DEMO.filas, DEMO.columnas, DEMO.semilla);
const { colocadas, sueltas } = distribuir(puzzle.piezas, DEMO.estado, DEMO.semilla);
dibujarTablero(puzzle, colocadas, sueltas);
dibujarCinta(puzzle, sueltas);
document.querySelector("#recuento").textContent = `${colocadas.length} / ${puzzle.piezas.length}`;
document.querySelector(".progreso").style.setProperty("--avance", (100 * colocadas.length / puzzle.piezas.length) + "%");

iniciarCinta(document.querySelector(".bandeja"), document.querySelector(".ventana"));
