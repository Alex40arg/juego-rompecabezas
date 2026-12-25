// Version: v0.5 Alpha
(() => {
  const menu = document.getElementById("menu");
  let origen;

  for (const boton of document.querySelectorAll("[data-ir]")) {
    boton.addEventListener("click", () => {
      const destino = boton.dataset.ir;
      // Cada partida tiene su propio documento y sus propios eventos de arrastre.
      if (!menu || destino === "juego") {
        location.replace(menu ? "juego.html" : "index.html");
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
})();
