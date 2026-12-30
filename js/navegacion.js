// Version: v0.10 Alpha
const ayudas = (() => {
  const menu = document.getElementById("menu");
  const clave = "rompecabezas.ayudas";
  const preferencias = { contornos: true, guiaInicial: false };
  let pasarPorURL = location.protocol === "file:";
  const temporal = new URLSearchParams(location.search).get("ayudas");
  if (/^[01]{2}$/.test(temporal)) {
    preferencias.contornos = temporal[0] === "1";
    preferencias.guiaInicial = temporal[1] === "1";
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
  function navegar(pagina, valores = {}) {
    const consulta = new URLSearchParams(valores);
    if (pasarPorURL) {
      consulta.set("ayudas", Number(preferencias.contornos) + "" + Number(preferencias.guiaInicial));
    }
    location.replace(pagina + (consulta.size ? "?" + consulta : ""));
  }

  let origen;

  if (menu) {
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

  for (const boton of document.querySelectorAll("[data-ir]")) {
    boton.addEventListener("click", () => {
      const destino = boton.dataset.ir;
      // Cada partida tiene su propio documento y sus propios eventos de arrastre.
      if (!menu) {
        navegar("index.html");
        return;
      }
      if (destino === "juego") {
        const piezas = document.querySelector('input[name="piezas"]:checked').value;
        const imagen = document.querySelector('.galeria [aria-pressed="true"]').dataset.imagen;
        navegar("juego.html", { imagen, piezas });
        return;
      }

      if (destino !== "menu") origen = boton;
      const pantalla = document.getElementById(destino);
      boton.closest("section").hidden = true;
      pantalla.hidden = false;
      document.title = pantalla.querySelector("h1").textContent;
      (pantalla === menu ? origen : pantalla.querySelector("h1")).focus();
    });
  }
  return preferencias;
})();
