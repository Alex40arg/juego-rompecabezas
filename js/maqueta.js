// Version: v0.14 Alpha
const solicitud = new URLSearchParams(location.hash.slice(1)).get("continuar");
const registrada = solicitud ? guardado.leer().partida : null;
const recuperada = registrada?.id === solicitud ? registrada : null;
// La identidad distingue partidas aunque compartan imagen, dificultad y corte.
const idPartida = recuperada?.id ?? Array.from(crypto.getRandomValues(new Uint8Array(16)),
  byte => byte.toString(16).padStart(2, "0")).join("");
const parametros = new URLSearchParams(location.search);
const ids = recuperada ? [recuperada.imagen] : parametros.getAll("imagen");
const seleccionada = catalogo.find(p => ids.length === 1 && p.id === ids[0]) ?? catalogo[0];
const cantidades = recuperada ? [String(recuperada.piezas)] : parametros.getAll("piezas");
const lado = cantidades.length === 1 && ["16", "36", "64"].includes(cantidades[0])
  ? Math.sqrt(Number(cantidades[0])) : 6;

const DEMO = {
  imagen: { src: seleccionada.ruta, width: 1024, height: 1024 },
  filas: lado,
  columnas: lado,
  semilla: recuperada?.semilla ?? crypto.getRandomValues(new Uint32Array(1))[0],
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
  huecos.append(svg("rect", { width: imagen.width, height: imagen.height }));
  const aristas = new Set(sueltas.flatMap(p => p.lados.map(lado => lado.arista)));
  for (const arista of aristas) huecos.append(svg("path", { d: PuzzleEngine.trazarArista(arista) }));
}

function prepararAyuda(nombre, selector, etiqueta, permitida, inicial) {
  const boton = document.querySelector("#alternar-" + nombre);
  const capa = document.querySelector(selector);
  function mostrar(visible) {
    capa.classList.toggle("visible", visible);
    boton.querySelector("span").textContent = (visible ? "Ocultar " : "Mostrar ") + etiqueta;
  }
  boton.disabled = !permitida;
  mostrar(permitida && inicial);
  boton.addEventListener("click", () => {
    if (!boton.disabled && !document.querySelector("main.en-pausa")) {
      mostrar(!capa.classList.contains("visible"));
    }
  });
  return () => {
    mostrar(false);
    capa.setAttribute("display", "none");
    boton.disabled = true;
  };
}

function prepararReferencia({ imagen }) {
  const boton = document.querySelector("#referencia");
  const dialogo = document.querySelector("#imagen");
  const referencia = dialogo.querySelector("img");
  referencia.src = imagen.src;
  referencia.alt = seleccionada.titulo;
  boton.addEventListener("click", () => {
    if (!document.querySelector(".moviendo, .arrastrando")) dialogo.showModal();
  });
  dialogo.addEventListener("close", () => boton.focus({ preventScroll: true }));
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

function iniciarCronometro(acumulado = 0) {
  const tiempo = document.querySelector("#tiempo");
  const boton = document.querySelector("#pausa");
  const dialogo = document.querySelector("#descanso");
  const superficie = document.querySelector("main");
  let inicio = performance.now();
  let aviso;
  let efectos = [];

  // El mismo tiempo activo gobierna el reloj y los movimientos de las piezas.
  function transcurrido() {
    return acumulado + (inicio === null ? 0 : performance.now() - inicio);
  }

  function mostrar() {
    const ms = transcurrido();
    const segundos = Math.floor(ms / 1000);
    const partes = [Math.floor(segundos / 60) % 60, segundos % 60];
    if (segundos >= 3600) partes.unshift(Math.floor(segundos / 3600));
    tiempo.textContent = partes.map(n => String(n).padStart(2, "0")).join(":");
    if (inicio !== null) aviso = setTimeout(mostrar, 1000 - ms % 1000);
  }

  function detener() {
    acumulado = transcurrido();
    inicio = null;
    clearTimeout(aviso);
    mostrar();
  }

  boton.addEventListener("click", () => {
    if (inicio === null || superficie.matches(".moviendo") || cinta.enMovimiento()) return;
    detener();
    sonido.pausar();
    cinta.detener();
    efectos = superficie.getAnimations({ subtree: true }).filter(a => a.playState === "running");
    for (const efecto of efectos) efecto.pause();
    superficie.classList.add("en-pausa");
    dialogo.showModal();
  });

  function reanudar() {
    if (dialogo.open || !superficie.classList.contains("en-pausa")) return;
    superficie.classList.remove("en-pausa");
    for (const efecto of efectos) efecto.play();
    efectos = [];
    inicio = performance.now();
    sonido.reanudar();
    mostrar();
    boton.focus({ preventScroll: true });
  }

  dialogo.addEventListener("close", reanudar);
  dialogo.querySelector("button").addEventListener("click", () => dialogo.close());

  mostrar();
  return {
    transcurrido,
    finalizar() {
      detener();
      boton.disabled = true;
    }
  };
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
    cronometro.finalizar();
    sonido.completar();
    document.querySelector("#guardar").disabled = true;
    retirarGuia();
    retirarContornos();
    tablero.querySelector(".contornos").setAttribute("display", "none");
    document.querySelector("#felicitacion").textContent = "¡Felicitaciones!";
    if (tieneGuardado && !guardado.eliminar(idPartida)) {
      document.querySelector("#felicitacion").textContent += " No se pudo borrar el guardado.";
    }
  }
}

function celebrarEncastre(id) {
  sonido.encastre();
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

function restaurarPiezas(partida) {
  // Reutilizar los mismos SVG que en una partida nueva, sin simular arrastres.
  const banda = document.querySelector(".piezas");
  const nodos = new Map(Array.from(banda.children, nodo => [nodo.dataset.pieza, nodo]));
  const fijas = document.querySelector(".contornos");
  const libres = document.querySelector(".sueltas");
  function ubicar(nodo, capa, posicion) {
    const caja = nodo.viewBox.baseVal;
    nodo.setAttribute("width", caja.width);
    nodo.setAttribute("height", caja.height);
    nodo.setAttribute("x", posicion.x);
    nodo.setAttribute("y", posicion.y);
    capa.append(nodo);
  }
  for (const id of partida.colocadas) {
    const nodo = nodos.get(id);
    ubicar(nodo, fijas, nodo.viewBox.baseVal);
    colocadas.push(pendientes.get(id));
    pendientes.delete(id);
  }
  for (const libre of partida.libres) ubicar(nodos.get(libre.id), libres, libre);
  for (const id of partida.cinta) banda.append(nodos.get(id));
}

function estadoTablero() {
  return {
    colocadas: colocadas.map(pieza => pieza.id),
    libres: Array.from(document.querySelectorAll(".sueltas > [data-pieza]"), nodo => ({
      id: nodo.dataset.pieza, x: Number(nodo.getAttribute("x")), y: Number(nodo.getAttribute("y"))
    })),
    ...cinta.estado(),
    permisos,
    contornos: document.querySelector(".huecos").classList.contains("visible"),
    guia: document.querySelector(".marca-agua").classList.contains("visible")
  };
}

function prepararGuardado() {
  const boton = document.querySelector("#guardar");
  const etiqueta = boton.querySelector("span");
  const salida = document.querySelector("#salida");
  const error = salida.querySelector('[role="alert"]');
  // Comparar el estado efectivo tras el redondeo del scroll en esta resolución.
  // El reloj por sí solo no constituye un cambio de juego.
  let referencia = JSON.stringify(estadoTablero());
  let aviso;

  function informar(texto, clase) {
    clearTimeout(aviso);
    etiqueta.textContent = texto;
    etiqueta.className = clase;
    aviso = setTimeout(() => {
      etiqueta.textContent = "Guardar partida";
      etiqueta.className = "";
    }, clase === "exito" ? 1800 : 3500);
  }

  function ocupado() {
    return !!document.querySelector(".moviendo, .arrastrando, .reserva, .encastrando [data-pieza], .sueltas [transform]");
  }

  function guardar() {
    if (boton.disabled || ocupado()) {
      if (!boton.disabled) informar("Esperá a que termine", "error");
      return false;
    }
    cinta.detener();
    const estado = estadoTablero();
    const partida = {
      version: 1, id: idPartida, imagen: seleccionada.id, piezas: puzzle.piezas.length,
      semilla: puzzle.semilla, tiempoMs: cronometro.transcurrido(), ...estado
    };
    const resultado = guardado.guardar(partida, anterior => window.confirm(anterior === "invalida"
      ? "El guardado anterior no se puede leer. ¿Querés reemplazarlo?"
      : "Ya hay otra partida guardada. ¿Querés reemplazarla? Se perderá su avance."));
    if (resultado !== "guardada") {
      if (resultado === "error") {
        if (salida.open) error.textContent = "No se pudo guardar la partida.";
        else informar("No se pudo guardar", "error");
      }
      return false;
    }
    referencia = JSON.stringify(estado);
    tieneGuardado = true;
    informar("Partida guardada", "exito");
    sonido.guardado();
    // Recargar vuelve al último guardado de esta partida, nunca al de otra.
    try {
      history.replaceState(null, "", "#continuar=" + idPartida);
    } catch {
      // Si se restringe el historial, sigue disponible Continuar desde el menú.
    }
    return true;
  }

  boton.addEventListener("click", guardar);
  document.querySelector("#volver").addEventListener("click", () => {
    if (boton.disabled) return volverAlMenu();
    if (ocupado()) return informar("Esperá a que termine", "error");
    cinta.detener();
    if (JSON.stringify(estadoTablero()) === referencia &&
        (!tieneGuardado || guardado.leer().partida?.id === idPartida)) return volverAlMenu();
    error.textContent = "";
    salida.showModal();
  });
  document.querySelector("#guardar-salir").addEventListener("click", () => {
    if (guardar()) volverAlMenu();
  });
  document.querySelector("#descartar").addEventListener("click", volverAlMenu);
  document.querySelector("#cancelar").addEventListener("click", () => salida.close());
}

let tieneGuardado = !!recuperada;
const puzzle = PuzzleEngine.generar(DEMO.imagen, DEMO.filas, DEMO.columnas, DEMO.semilla);
const { colocadas, sueltas } = distribuir(puzzle.piezas, DEMO.estado, DEMO.semilla);
const pendientes = new Map(sueltas.map(p => [p.id, p]));
dibujarTablero(puzzle, colocadas, sueltas);
// Al continuar, los permisos son propios de la partida, incluso si cambió el menú.
const permisos = recuperada ? recuperada.permisos ?? { permitirContornos: true, permitirGuia: true } : ayudas;
const retirarGuia = prepararAyuda("guia", ".marca-agua", "guía", permisos.permitirGuia, recuperada?.guia ?? false);
const retirarContornos = prepararAyuda("contornos", ".huecos", "contornos",
  permisos.permitirContornos, recuperada?.contornos ?? true);
prepararReferencia(puzzle);
dibujarCinta(puzzle, sueltas);
if (recuperada) restaurarPiezas(recuperada);

const cinta = iniciarCinta(document.querySelector(".bandeja"), document.querySelector(".ventana"), recuperada);
const cronometro = iniciarCronometro(recuperada?.tiempoMs);
actualizarProgreso();
iniciarArrastre(document.querySelector("main"), cinta, puzzle, encastrar, cronometro.transcurrido);
prepararGuardado();
if (solicitud && !recuperada) volverAlMenu();
else sonido.partida(!recuperada);
