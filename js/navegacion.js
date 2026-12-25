// Version: v0.6 Alpha
(() => {
  const menu = document.getElementById("menu");
  let origen;

  for (const boton of document.querySelectorAll("[data-ir]")) {
    boton.addEventListener("click", () => {
      const destino = boton.dataset.ir;
      // Cada partida tiene su propio documento y sus propios eventos de arrastre.
      if (!menu) {
        location.replace("index.html");
        return;
      }
      if (destino === "juego") {
        const piezas = document.querySelector('input[name="piezas"]:checked').value;
        location.replace("juego.html?" + new URLSearchParams({ piezas }));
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
