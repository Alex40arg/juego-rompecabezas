// Version: v0.11 Alpha
function iniciarCinta(bandeja, ventana, partida) {
  const lista = ventana.querySelector(".piezas");
  const cinta = ventana.closest(".cinta");
  let destino = ventana.scrollTop;
  let cuadro = 0;
  let arrastre = null;

  function limitar(posicion) {
    return Math.max(0, Math.min(posicion, ventana.scrollHeight - ventana.clientHeight));
  }

  function detener() {
    cancelAnimationFrame(cuadro);
    cuadro = 0;
    destino = ventana.scrollTop;
  }

  // Solo se interpola la rueda. El arrastre sigue directamente al puntero.
  function avanzar() {
    destino = limitar(destino);
    const distancia = destino - ventana.scrollTop;
    if (Math.abs(distancia) <= 2) {
      ventana.scrollTop = destino;
      cuadro = 0;
      return;
    }
    ventana.scrollTop += distancia * .35;
    cuadro = requestAnimationFrame(avanzar);
  }

  bandeja.addEventListener("wheel", evento => {
    if (evento.ctrlKey || !evento.deltaY) return;
    evento.preventDefault();
    if (arrastre) return;

    const unidad = [1, 16, ventana.clientHeight][evento.deltaMode];
    const delta = evento.deltaY * unidad;
    if (!cuadro || delta * (destino - ventana.scrollTop) < 0) detener();
    destino = limitar(destino + delta);
    if (!cuadro) cuadro = requestAnimationFrame(avanzar);
  }, { passive: false });

  ventana.addEventListener("pointerdown", evento => {
    if (evento.button !== 0 || arrastre || evento.target.closest("[data-pieza]") ||
        ventana.closest(".moviendo")) return;
    evento.preventDefault();
    detener();
    ventana.setPointerCapture(evento.pointerId);
    arrastre = { id: evento.pointerId, y: evento.clientY };
    ventana.classList.add("arrastrando");
  });

  ventana.addEventListener("pointermove", evento => {
    if (evento.pointerId !== arrastre?.id) return;
    destino = limitar(destino + arrastre.y - evento.clientY);
    ventana.scrollTop = destino;
    arrastre.y = evento.clientY;
  });

  function soltar(evento) {
    if (evento.pointerId !== arrastre?.id) return;
    arrastre = null;
    ventana.classList.remove("arrastrando");
    if (ventana.hasPointerCapture(evento.pointerId)) ventana.releasePointerCapture(evento.pointerId);
  }

  ventana.addEventListener("pointerup", soltar);
  ventana.addEventListener("pointercancel", soltar);
  ventana.addEventListener("lostpointercapture", soltar);

  const filtros = bandeja.querySelectorAll(".filtro button");
  const aviso = ventana.querySelector(".sin-bordes");
  function visibles() {
    return Array.from(lista.children).filter(nodo =>
      !lista.classList.contains("solo-bordes") || nodo.classList.contains("borde"));
  }

  function filtrar(boton) {
    if (boton.getAttribute("aria-pressed") === "true") return;
    detener();
    for (const nodo of lista.children) nodo.getAnimations().forEach(a => a.cancel());
    for (const filtro of filtros) filtro.setAttribute("aria-pressed", String(filtro === boton));
    lista.classList.toggle("solo-bordes", boton === filtros[1]);
    destino = ventana.scrollTop;
    describir();
  }
  filtros.forEach(boton => boton.addEventListener("click", () => filtrar(boton)));

  function estado() {
    const recorrido = ventana.scrollHeight - ventana.clientHeight;
    return {
      cinta: Array.from(lista.children, nodo => nodo.dataset.pieza),
      filtro: lista.classList.contains("solo-bordes") ? "bordes" : "todas",
      desplazamiento: recorrido > 0 ? limitar(ventana.scrollTop) / recorrido : 0
    };
  }

  function describir() {
    const cantidad = visibles().length;
    aviso.textContent = !cantidad && lista.classList.contains("solo-bordes")
      ? "No quedan bordes ni esquinas en la cinta." : "";
    cinta.setAttribute("aria-label", cantidad
      ? `${cantidad} piezas sueltas. Usá la rueda o arrastrá la banda entre las piezas.`
      : "Sin piezas sueltas");
  }

  function medir() {
    const estilo = getComputedStyle(lista);
    const columnas = Number(estilo.getPropertyValue("--columnas"));
    const rect = lista.getBoundingClientRect();
    const ancho = rect.width / columnas;
    const alto = parseFloat(estilo.gridAutoRows);
    const factor = Math.min(1, parseFloat(estilo.getPropertyValue("--tamano-pieza")) / 100);
    return { columnas, ancho, alto, factor, x: rect.left, y: rect.top + parseFloat(estilo.paddingTop) };
  }

  function indice(x, y) {
    const celda = medir();
    const columna = Math.max(0, Math.min(celda.columnas - 1, Math.floor((x - celda.x) / celda.ancho)));
    // Una fila apenas visible bajo la máscara no debe ocultar la pieza devuelta.
    const r = ventana.getBoundingClientRect();
    const primera = Math.max(0, Math.ceil((r.top - celda.y) / celda.alto - .5));
    const ultima = Math.floor((r.bottom - celda.y) / celda.alto - .5);
    const fila = Math.max(primera, Math.min(ultima, Math.floor((y - celda.y) / celda.alto)));
    return fila * celda.columnas + columna;
  }

  function escala(caja) {
    const celda = medir();
    return Math.min(celda.ancho / caja.width, celda.alto / caja.height) * celda.factor;
  }

  // La lista del DOM conserva el orden. Cada reserva ocupa el lugar de una sola pieza.
  function reordenar(reserva, posicion) {
    detener();
    const antes = new Map(visibles().map(nodo => [nodo, nodo.getBoundingClientRect()]));
    const desplazamiento = ventana.scrollTop;
    reserva.remove();
    if (posicion !== null) lista.insertBefore(reserva, visibles()[posicion] || null);
    ventana.scrollTop = desplazamiento;
    destino = ventana.scrollTop;
    describir();

    const { ancho } = medir();
    const piezas = visibles().filter(nodo => nodo.hasAttribute("data-pieza"));
    for (const pieza of piezas) pieza.getAnimations().forEach(a => a.cancel());
    const despues = new Map(piezas.map(pieza => [pieza, pieza.getBoundingClientRect()]));
    for (const [pieza, actual] of despues) {
      const previo = antes.get(pieza);
      const dx = previo.left - actual.left;
      const dy = previo.top - actual.top;
      if (!dx && !dy) continue;
      const mover = (x, y) => ({ transform: `translate(${x}px, ${y}px)` });
      // Al cambiar de fila, salir por un borde y entrar por el opuesto sin cruzar la fila.
      const pasos = Math.abs(dx) > ancho * 1.5
        ? [mover(dx, dy), { ...mover(dx + Math.sign(dx) * ancho / 2, dy), offset: .5, opacity: 0 },
           { ...mover(-Math.sign(dx) * ancho / 2, 0), offset: .5, opacity: 0 }, mover(0, 0)]
        : [mover(dx, dy), mover(0, 0)];
      pieza.animate(pasos, { duration: 180, easing: "ease-out" });
    }
  }

  // El recorrido depende del filtro y del tamaño actual de la ventana.
  if (partida?.filtro === "bordes") filtrar(filtros[1]);
  else describir();
  if (partida) {
    ventana.scrollTop = partida.desplazamiento * (ventana.scrollHeight - ventana.clientHeight);
    detener();
  }
  return { lista, elemento: cinta, detener, escala, indice, reordenar, estado, enMovimiento: () => !!arrastre };
}
