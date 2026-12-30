// Version: v0.7 Alpha
const cantidades = new URLSearchParams(location.search).getAll("piezas");
const lado = cantidades.length === 1 && ["16", "36", "64"].includes(cantidades[0])
  ? Math.sqrt(Number(cantidades[0])) : 6;

const DEMO = {
  imagen: { src: "assets/puzzles/image_001.webp", width: 1024, height: 1024 },
  filas: lado,
  columnas: lado,
  semilla: 20261223,
  estado: "libre" // "libre", "parcial" o "completo"
};

function svg(nombre, atributos) {
  const nodo = document.createElementNS("http://www.w3.org/2000/svg", nombre);
  for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, valor);
  return nodo;
}

function distribuir(piezas, estado, semilla) {
  if (estado === "libre") return { colocadas: [], sueltas: PuzzleEngine.mezclar(piezas, semilla) };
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

function dibujarTablero({ imagen, piezas }, colocadas, sueltas) {
  const tablero = document.querySelector(".tablero svg");
  tablero.setAttribute("viewBox", `0 0 ${imagen.width} ${imagen.height}`);
  const original = tablero.querySelector("#original");
  for (const nodo of [original, tablero.querySelector("#paisaje")]) {
    nodo.setAttribute("width", imagen.width);
    nodo.setAttribute("height", imagen.height);
  }
  original.setAttribute("href", imagen.src);
  const defs = tablero.querySelector("defs");
  for (const { id, d } of piezas) defs.append(svg("path", { id, d }));

  if (sueltas.length) {
    const contornos = tablero.querySelector(".contornos");
    for (const { id } of colocadas) contornos.append(svg("use", { href: "#" + id }));
  }

  const huecos = tablero.querySelector(".huecos");
  const aristas = new Set(sueltas.flatMap(p => p.lados.map(lado => lado.arista)));
  for (const arista of aristas) huecos.append(svg("path", { d: PuzzleEngine.trazarArista(arista) }));
}

function prepararReferencia({ imagen }) {
  const boton = document.querySelector("#referencia");
  const miniatura = document.querySelector("#miniatura");
  const dialogo = document.querySelector("dialog");
  miniatura.querySelector("img").src = dialogo.querySelector("img").src = imagen.src;
  boton.addEventListener("click", () => {
    miniatura.inert = !miniatura.inert;
    boton.setAttribute("aria-expanded", String(!miniatura.inert));
  });
  miniatura.querySelector("button").addEventListener("click", () => {
    if (!document.querySelector(".moviendo, .arrastrando")) dialogo.showModal();
  });
}

function dibujarCinta({ ancho, alto, filas, columnas }, sueltas) {
  const banda = document.querySelector(".piezas");
  const margen = .26 * Math.min(ancho, alto);
  for (const { id, destino, fila, columna } of sueltas) {
    const viewBox = [destino.x - margen, destino.y - margen, ancho + 2 * margen, alto + 2 * margen];
    const pieza = svg("svg", { "data-pieza": id, viewBox: viewBox.join(" ") });
    if (!fila || !columna || fila === filas - 1 || columna === columnas - 1) {
      pieza.classList.add("borde");
    }
    pieza.append(svg("use", { href: "#" + id }));
    banda.append(pieza);
  }
}

function actualizarProgreso() {
  const { filas, columnas, piezas } = puzzle;
  const cantidad = colocadas.length;
  const tablero = document.querySelector(".tablero svg");
  // Un único recorte compuesto evita costuras de antialiasing entre piezas contiguas.
  tablero.querySelector("#recorte path").setAttribute("d", colocadas.map(p => p.d).join(" "));
  const estado = cantidad === 1 ? "1 pieza colocada" : `${cantidad} piezas colocadas`;
  tablero.setAttribute("aria-label", `Tablero de ${filas} por ${columnas} con ${estado}`);
  document.querySelector("#recuento").textContent = `${cantidad} / ${piezas.length}`;
  document.querySelector(".progreso").style.setProperty("--avance", (100 * cantidad / piezas.length) + "%");
  if (cantidad === piezas.length) {
    tablero.querySelector(".huecos").setAttribute("display", "none");
    tablero.querySelector(".contornos").setAttribute("display", "none");
    document.querySelector("#felicitacion").textContent = "¡Felicitaciones!";
  }
}

function celebrarEncastre(id) {
  // Punto de integración del futuro sonido de encastre.
  const destello = svg("use", { href: "#" + id, class: "destello" });
  document.querySelector(".encastrando").append(destello);
  const efecto = destello.animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0 }],
    { duration: 250, easing: "ease-out" });
  efecto.onfinish = () => destello.remove();
}

function encastrar(nodo) {
  const pieza = pendientes.get(nodo.dataset.pieza);
  if (!pieza) return;
  pendientes.delete(pieza.id);
  colocadas.push(pieza);
  document.querySelector(".contornos").append(nodo);
  actualizarProgreso();
  celebrarEncastre(pieza.id);
}

const puzzle = PuzzleEngine.generar(DEMO.imagen, DEMO.filas, DEMO.columnas, DEMO.semilla);
const { colocadas, sueltas } = distribuir(puzzle.piezas, DEMO.estado, DEMO.semilla);
const pendientes = new Map(sueltas.map(p => [p.id, p]));
dibujarTablero(puzzle, colocadas, sueltas);
prepararReferencia(puzzle);
dibujarCinta(puzzle, sueltas);
actualizarProgreso();

const cinta = iniciarCinta(document.querySelector(".bandeja"), document.querySelector(".ventana"));
iniciarArrastre(document.querySelector("main"), cinta, puzzle, encastrar);
