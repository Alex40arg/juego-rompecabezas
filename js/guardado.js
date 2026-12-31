// Version: v0.13 Alpha
function crearGuardado(catalogo, almacenamiento = () => localStorage) {
  const clave = "rompecabezas.partida";

  function valida(p) {
    if (p?.version !== 1 || typeof p.id !== "string" || !/^[0-9a-f]{32}$/.test(p.id) ||
        !catalogo.some(imagen => imagen.id === p.imagen) || ![16, 36, 64].includes(p.piezas) ||
        !Number.isSafeInteger(p.semilla) || p.semilla < 0 || p.semilla > 0xffffffff ||
        !Number.isFinite(p.tiempoMs) || p.tiempoMs < 0 || p.tiempoMs > Number.MAX_SAFE_INTEGER ||
        typeof p.contornos !== "boolean" || typeof p.guia !== "boolean" ||
        !["todas", "bordes"].includes(p.filtro) ||
        !Number.isFinite(p.desplazamiento) || p.desplazamiento < 0 || p.desplazamiento > 1 ||
        !Array.isArray(p.colocadas) || !Array.isArray(p.libres) || !Array.isArray(p.cinta) ||
        p.colocadas.length === p.piezas ||
        p.colocadas.length + p.libres.length + p.cinta.length !== p.piezas) return false;

    // Las partidas anteriores a v0.13 solo registraban la visibilidad.
    if (p.permisos !== undefined) {
      const { permitirContornos, permitirGuia } = p.permisos ?? {};
      if (typeof permitirContornos !== "boolean" || typeof permitirGuia !== "boolean" ||
          (p.contornos && !permitirContornos) || (p.guia && !permitirGuia)) return false;
    }

    // Origen del SVG en unidades de imagen, incluido el margen transparente
    // del 26 % de la celda y el marco del tablero (unos 30 puntos por lado).
    const celda = 1024 / Math.sqrt(p.piezas);
    const coordenada = n => Number.isFinite(n) && n >= -31 - celda * .26 && n <= 1055 - celda * 1.26;
    if (!p.libres.every(libre => coordenada(libre?.x) && coordenada(libre.y))) return false;
    const ids = new Set([...p.colocadas, ...p.libres.map(libre => libre.id), ...p.cinta]);
    for (let i = 0; i < p.piezas; i++) {
      if (!ids.has("p" + i)) return false;
    }
    return true;
  }

  function leer() {
    let texto;
    try {
      texto = almacenamiento().getItem(clave);
    } catch {
      return { estado: "error" };
    }
    if (texto === null) return { estado: "vacia" };
    try {
      const partida = JSON.parse(texto);
      if (valida(partida)) return { estado: "valida", partida };
    } catch {
      // Un registro ilegible se conserva hasta que se confirme su reemplazo.
    }
    return { estado: "invalida" };
  }

  function guardar(partida, confirmar) {
    if (!valida(partida)) return "error";
    const anterior = leer();
    if (anterior.estado === "error") return "error";
    if (anterior.estado !== "vacia" && anterior.partida?.id !== partida.id) {
      if (!confirmar(anterior.estado)) return "cancelada";
      // Otra pestaña puede haber cambiado de partida durante la confirmación.
      const actual = leer();
      if (actual.estado !== anterior.estado || actual.partida?.id !== anterior.partida?.id) return "error";
    }
    try {
      const almacen = almacenamiento();
      const texto = JSON.stringify(partida);
      almacen.setItem(clave, texto);
      return almacen.getItem(clave) === texto ? "guardada" : "error";
    } catch {
      return "error";
    }
  }

  function eliminar(id) {
    const actual = leer();
    if (actual.estado === "error") return false;
    if (actual.partida?.id !== id) return true;
    try {
      almacenamiento().removeItem(clave);
      const resultado = leer();
      return resultado.estado !== "error" && resultado.partida?.id !== id;
    } catch {
      return false;
    }
  }

  return { leer, guardar, eliminar };
}

if (typeof module !== "undefined") module.exports = crearGuardado;
