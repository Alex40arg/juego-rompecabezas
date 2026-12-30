// Version: v0.8 Alpha
const DURACION_ESCALA_MS = 350;
const DURACION_ENCASTRE_MS = 150;

function iniciarArrastre(superficie, cinta, puzzle, alEncastrar, tiempoActivo) {
  const tablero = superficie.querySelector(".tablero");
  const plano = tablero.querySelector("svg");
  const sueltas = plano.querySelector(".sueltas");
  const encastrando = plano.querySelector(".encastrando");
  const animaciones = new WeakMap();
  let mano = null;

  function zona(x, y) {
    for (const elemento of [tablero, cinta.elemento]) {
      const r = elemento.getBoundingClientRect();
      if (r.left <= x && x <= r.right && r.top <= y && y <= r.bottom) return elemento;
    }
    return null;
  }

  function suavizar(t) {
    return t * t * (3 - 2 * t);
  }

  function animar(pieza, paso, duracion = DURACION_ESCALA_MS) {
    cancelAnimationFrame(animaciones.get(pieza));
    const inicio = tiempoActivo();
    function avanzar() {
      if (superficie.classList.contains("en-pausa")) {
        animaciones.set(pieza, requestAnimationFrame(avanzar));
        return;
      }
      const transcurrido = tiempoActivo() - inicio;
      const t = duracion ? Math.min(1, transcurrido / duracion) : 1;
      paso(suavizar(t), transcurrido);
      if (t < 1) animaciones.set(pieza, requestAnimationFrame(avanzar));
      else animaciones.delete(pieza);
    }
    avanzar();
  }

  // El tamaño conserva su propio reloj al soltar, aunque empiece el traslado a una reserva.
  function iniciarEscala(m) {
    m.desde = m.escala;
    m.fin = tiempoActivo() + DURACION_ESCALA_MS;
  }

  function escalaActual(m, destino) {
    const restante = m.fin - tiempoActivo();
    if (restante <= 0) return destino;
    return m.desde + (destino - m.desde) * suavizar(1 - restante / DURACION_ESCALA_MS);
  }

  // La traslación se recalcula desde el mismo punto local incluso con el mouse quieto.
  function mostrar(m) {
    const x = m.x - m.agarre.x * m.escala;
    const y = m.y - m.agarre.y * m.escala;
    m.pieza.style.transform = `translate(${x}px, ${y}px) scale(${m.escala})`;
    m.pieza.style.setProperty("--escala", m.escala);
  }

  function mover(evento) {
    if (evento.pointerId !== mano?.id) return;
    const m = mano;
    m.x = evento.clientX;
    m.y = evento.clientY;
    const area = zona(m.x, m.y);
    if (area && area !== m.area) {
      m.area = area;
      const destino = area === tablero ? plano.getScreenCTM().a : cinta.escala(m.caja);
      iniciarEscala(m);
      return animar(m.pieza, () => {
        m.escala = escalaActual(m, destino);
        mostrar(m);
      });
    }
    mostrar(m);
  }

  superficie.addEventListener("pointerdown", evento => {
    const pieza = evento.target.closest("[data-pieza]");
    if (!pieza || pieza.closest(".encastrando, .colocadas") ||
        evento.button !== 0 || mano || cinta.enMovimiento()) return;
    evento.preventDefault();
    cinta.detener();
    superficie.setPointerCapture(evento.pointerId);
    cancelAnimationFrame(animaciones.get(pieza));
    const matriz = pieza.getScreenCTM();
    const caja = pieza.viewBox.baseVal;
    const x = evento.clientX;
    const y = evento.clientY;
    const punto = new DOMPoint(x, y).matrixTransform(matriz.inverse());
    const agarre = { x: punto.x - caja.x, y: punto.y - caja.y };
    const reserva = document.createElement("div");
    reserva.className = "reserva";
    reserva.classList.toggle("borde", pieza.classList.contains("borde"));
    const enCinta = pieza.parentNode === cinta.lista;
    mano = { pieza, caja, agarre, x, y, reserva, id: evento.pointerId, escala: matriz.a,
      area: enCinta ? cinta.elemento : tablero, fin: 0 };

    pieza.getAnimations().forEach(a => a.cancel());
    if (enCinta) pieza.replaceWith(reserva);
    if (pieza.hasAttribute("transform")) mano.area = null;
    pieza.removeAttribute("transform");
    pieza.setAttribute("width", caja.width);
    pieza.setAttribute("height", caja.height);
    superficie.append(pieza);
    superficie.classList.add("moviendo");
    pieza.classList.add("seleccionada");
    mover(evento);
  });

  function dejarEnTablero(m, cancelar) {
    const { pieza, agarre, caja } = m;
    const matriz = plano.getScreenCTM();
    const punto = new DOMPoint(m.x, m.y).matrixTransform(matriz.inverse());
    const x = punto.x - agarre.x;
    const y = punto.y - agarre.y;
    // El viewBox de cada pieza comienza en su destino del motor menos el margen.
    // Al restarlo, el margen se cancela incluso si la escala aún está cambiando.
    const encastre = !cancelar && PuzzleEngine.encaja(puzzle, x - caja.x, y - caja.y);
    let ajustar = cancelar;
    if (encastre) {
      pieza.setAttribute("x", caja.x);
      pieza.setAttribute("y", caja.y);
    } else if (!cancelar) {
      // Limitar solo la silueta pintada, sin contar el margen transparente del SVG.
      const borde = tablero.getBoundingClientRect();
      const forma = pieza.firstElementChild.getBBox();
      const izquierda = (borde.left - matriz.e) / matriz.a + caja.x - forma.x;
      const arriba = (borde.top - matriz.f) / matriz.a + caja.y - forma.y;
      const finalX = Math.max(izquierda, Math.min(x, izquierda + borde.width / matriz.a - forma.width));
      const finalY = Math.max(arriba, Math.min(y, arriba + borde.height / matriz.a - forma.height));
      ajustar = finalX !== x || finalY !== y;
      // x e y quedan en unidades de la imagen. El viewBox resuelve cada redimensionado.
      pieza.setAttribute("x", finalX);
      pieza.setAttribute("y", finalY);
    }
    const destinoX = pieza.x.baseVal.value;
    const destinoY = pieza.y.baseVal.value;
    pieza.removeAttribute("style");
    const capa = encastre ? encastrando : sueltas;
    capa.append(pieza);

    // Trasladar en 150 ms y completar en paralelo lo que reste de la escala original.
    const traslado = encastre ? DURACION_ENCASTRE_MS : ajustar ? DURACION_ESCALA_MS : 0;
    const duracion = Math.max(traslado, m.fin - tiempoActivo());
    animar(pieza, (avance, transcurrido) => {
      if (avance === 1) {
        pieza.removeAttribute("transform");
        if (encastre) alEncastrar(pieza);
        return;
      }
      const t = traslado ? suavizar(Math.min(1, transcurrido / traslado)) : 1;
      const s = escalaActual(m, matriz.a) / matriz.a;
      const dx = (x - destinoX) * (1 - t) + (destinoX + agarre.x) * (1 - s);
      const dy = (y - destinoY) * (1 - t) + (destinoY + agarre.y) * (1 - s);
      pieza.setAttribute("transform", `translate(${dx} ${dy}) scale(${s})`);
    }, duracion);
  }

  function volverACinta(m) {
    const { pieza, reserva, caja, agarre, x, y } = m;
    // Seguir la reserva aunque el usuario mueva la rueda durante el retorno.
    animar(pieza, t => {
      // Una devolución interior puede quedar oculta incluso a mitad del retorno.
      if (t === 1 || !reserva.getClientRects().length) {
        pieza.removeAttribute("style");
        reserva.replaceWith(pieza);
        return;
      }
      const r = reserva.getBoundingClientRect();
      const final = Math.min(r.width / caja.width, r.height / caja.height);
      m.escala = escalaActual(m, final);
      m.x = x + (r.left + r.width / 2 + (agarre.x - caja.width / 2) * final - x) * t;
      m.y = y + (r.top + r.height / 2 + (agarre.y - caja.height / 2) * final - y) * t;
      mostrar(m);
    });
  }

  function soltar(evento) {
    if (!mano || (evento.type !== "blur" && evento.pointerId !== mano.id)) return;
    const m = mano;
    const confirmar = evento.type === "pointerup" && evento.button === 0;
    if (confirmar) mover(evento);
    mano = null;
    superficie.classList.remove("moviendo");
    m.pieza.classList.remove("seleccionada");
    if (superficie.hasPointerCapture(m.id)) superficie.releasePointerCapture(m.id);

    const destino = confirmar && zona(m.x, m.y);
    if (!destino) iniciarEscala(m);
    const desdeCinta = m.reserva.isConnected;
    if (destino === tablero || (!destino && !desdeCinta)) {
      if (desdeCinta) cinta.reordenar(m.reserva, null);
      dejarEnTablero(m, !destino);
    } else {
      if (destino) cinta.reordenar(m.reserva, cinta.indice(m.x, m.y));
      volverACinta(m);
    }
  }

  superficie.addEventListener("pointermove", mover);
  superficie.addEventListener("pointerup", soltar);
  superficie.addEventListener("pointercancel", soltar);
  superficie.addEventListener("lostpointercapture", soltar);
  window.addEventListener("resize", () => {
    if (!mano) return;
    mano.area = null;
    mover({ pointerId: mano.id, clientX: mano.x, clientY: mano.y });
  });
  window.addEventListener("blur", soltar);
}
