// Version: v0.14 Alpha
const guardado = crearGuardado(catalogo);
const { ayudas, volverAlMenu } = (() => {
  const menu = document.getElementById("menu");
  const clave = "rompecabezas.ayudas";
  const preferencias = { permitirContornos: true, permitirGuia: true };
  let pasarPorURL = location.protocol === "file:";
  const temporal = new URLSearchParams(location.search).get("ayudas");
  if (/^[01]{2}$/.test(temporal)) {
    preferencias.permitirContornos = temporal[0] === "1";
    preferencias.permitirGuia = temporal[1] === "1";
    pasarPorURL = true;
  } else {
    try {
      const guardadas = JSON.parse(localStorage.getItem(clave));
      for (const nombre of Object.keys(preferencias)) {
        if (typeof guardadas?.[nombre] === "boolean") preferencias[nombre] = guardadas[nombre];
      }
    } catch {
      pasarPorURL = true;
    }
  }

  // Sin almacenamiento compartido, conservar ambas opciones al cambiar de documento.
  function navegar(pagina, valores = {}, fragmento = "") {
    const consulta = new URLSearchParams(valores);
    if (pasarPorURL) {
      consulta.set("ayudas", Number(preferencias.permitirContornos) + "" + Number(preferencias.permitirGuia));
    }
    sonido.salir(consulta, () => location.replace(pagina + (consulta.size ? "?" + consulta : "") + fragmento));
  }

  let origen;

  function mostrarPantalla(boton) {
    const destino = boton.dataset.ir;
    if (destino !== "menu") origen = boton;
    const pantalla = document.getElementById(destino);
    boton.closest("section").hidden = true;
    pantalla.hidden = false;
    document.title = pantalla.querySelector("h1").textContent;
    (pantalla === menu ? origen : pantalla.querySelector("h1")).focus();
  }

  if (menu) {
    sonido.menu();
    const continuar = document.getElementById("continuar");
    const aviso = document.getElementById("aviso-partida");
    function revisarGuardado() {
      const { partida, estado } = guardado.leer();
      continuar.disabled = !partida;
      aviso.textContent = estado === "invalida" ? "La partida guardada está dañada o es incompatible."
        : estado === "error" ? "No se pudo acceder al almacenamiento del navegador." : "";
      aviso.hidden = !aviso.textContent;
      return { partida, estado };
    }
    revisarGuardado();
    window.addEventListener("pageshow", revisarGuardado);
    window.addEventListener("storage", revisarGuardado);
    continuar.addEventListener("click", () => {
      const { partida } = revisarGuardado();
      if (partida) navegar("juego.html", {}, "#continuar=" + partida.id);
    });

    const nueva = menu.querySelector('[data-ir="seleccion"]');
    const dialogo = document.getElementById("confirmar-nueva");
    const error = dialogo.querySelector('[role="alert"]');
    let pendiente;
    nueva.addEventListener("click", () => {
      const { partida, estado } = revisarGuardado();
      if (estado === "error") return;
      if (!partida) return mostrarPantalla(nueva);
      pendiente = JSON.stringify(partida);
      error.hidden = true;
      dialogo.showModal();
    });

    document.getElementById("eliminar-partida").addEventListener("click", () => {
      if (!dialogo.open) return;
      // La confirmación solo cubre el progreso que existía al abrir el diálogo.
      const actual = guardado.leer();
      const coincide = actual.estado === "valida" && JSON.stringify(actual.partida) === pendiente;
      if (coincide && guardado.eliminar(actual.partida.id) && revisarGuardado().estado === "vacia") {
        dialogo.close();
        mostrarPantalla(nueva);
        return;
      }
      revisarGuardado();
      error.textContent = actual.estado === "error" || coincide
        ? "No se pudo verificar la eliminación. Volvé a intentarlo."
        : "El guardado cambió. Cancelá y revisá la partida antes de continuar.";
      error.hidden = false;
    });

    for (const nombre of Object.keys(preferencias)) {
      const interruptor = document.getElementById(nombre);
      interruptor.checked = preferencias[nombre];
      interruptor.addEventListener("change", () => {
        preferencias[nombre] = interruptor.checked;
        try {
          localStorage.setItem(clave, JSON.stringify(preferencias));
          pasarPorURL = location.protocol === "file:";
        } catch {
          pasarPorURL = true;
        }
      });
    }

    const filtros = document.querySelector(".categorias");
    const galeria = document.querySelector(".galeria");

    function marcar(boton) {
      for (const opcion of boton.parentElement.children) {
        opcion.setAttribute("aria-pressed", String(opcion === boton));
      }
    }

    for (const { id, ruta, titulo, categoria } of catalogo) {
      const ficha = document.createElement("button");
      ficha.dataset.imagen = id;
      ficha.dataset.categoria = categoria;
      const foto = document.createElement("img");
      foto.alt = "";
      foto.src = ruta;
      ficha.append(foto, titulo);
      ficha.addEventListener("click", () => marcar(ficha));
      galeria.append(ficha);
    }
    marcar(galeria.firstElementChild);

    for (const categoria of ["Todas", ...new Set(catalogo.map(p => p.categoria))]) {
      const filtro = document.createElement("button");
      filtro.textContent = categoria;
      filtro.addEventListener("click", () => {
        marcar(filtro);
        for (const ficha of galeria.children) {
          ficha.hidden = categoria !== "Todas" && ficha.dataset.categoria !== categoria;
        }
        // Jugar siempre corresponde a una opción visible del filtro activo.
        const actual = galeria.querySelector('[aria-pressed="true"]');
        if (actual.hidden) marcar(galeria.querySelector("button:not([hidden])"));
        galeria.scrollTop = 0;
        galeria.querySelector('[aria-pressed="true"]').scrollIntoView({ block: "nearest" });
      });
      filtros.append(filtro);
    }
    marcar(filtros.firstElementChild);
  }

  for (const boton of document.querySelectorAll('[data-ir]:not([data-ir="seleccion"])')) {
    boton.addEventListener("click", () => {
      const destino = boton.dataset.ir;
      // Cada partida tiene su propio documento y sus propios eventos de arrastre.
      if (destino === "juego") {
        const piezas = document.querySelector('input[name="piezas"]:checked').value;
        const imagen = document.querySelector('.galeria [aria-pressed="true"]').dataset.imagen;
        navegar("juego.html", { imagen, piezas });
        return;
      }

      mostrarPantalla(boton);
    });
  }
  return { ayudas: preferencias, volverAlMenu: () => navegar("index.html") };
})();
