// Version: v0.1.1 Alpha
function iniciarCinta(bandeja, ventana) {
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
    if (evento.button !== 0 || arrastre || evento.target.closest("[data-pieza]")) return;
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
}
