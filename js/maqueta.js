// Version: v0.1.1 Alpha
// La barra refleja únicamente la composición fija del dibujo.
const colocadas = document.querySelectorAll(".colocadas use").length;
const sueltas = document.querySelectorAll(".piezas use").length;
document.querySelector(".progreso").style.setProperty(
  "--avance", (100 * colocadas / (colocadas + sueltas)) + "%"
);

iniciarCinta(document.querySelector(".bandeja"), document.querySelector(".ventana"));
