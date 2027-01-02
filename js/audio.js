// Version: v0.14.1 Alpha
const sonido = (() => {
  const clave = "rompecabezas.audio";
  const opciones = { musica: true, volumenMusica: 30, efectos: true, volumenEfectos: 65 };
  const temporal = new URLSearchParams(location.search).get("audio");
  let pasarPorURL = location.protocol === "file:" || !!temporal;
  try {
    const datos = JSON.parse(temporal || localStorage.getItem(clave));
    for (const nombre of Object.keys(opciones)) {
      const valor = datos?.[nombre];
      if (typeof opciones[nombre] === "boolean" ? typeof valor === "boolean"
        : Number.isInteger(valor) && valor >= 0 && valor <= 100) opciones[nombre] = valor;
    }
  } catch {
    pasarPorURL = true;
  }

  const musica = new Audio();
  const clic = new Audio("assets/audio/sfx/ui_click.mp3");
  const pieza = new Audio("assets/audio/sfx/piece_snap.mp3");
  const guardado = new Audio("assets/audio/sfx/game_saved.mp3");
  const inicio = new Audio("assets/audio/stingers/game_start.mp3");
  const victoria = new Audio("assets/audio/stingers/game_complete.mp3");
  const efectos = [clic, pieza, guardado, inicio, victoria];
  for (const audio of efectos) {
    audio.preload = "auto";
    audio.load();
  }
  const bloqueados = new Set();
  let pausa = false;
  let terminada = false;
  let saliendo = false;
  let atenuada = false;
  let inicioPendiente = false;
  let fundido;

  // Reintentar solo sonidos vigentes. Un clic o encastre tardío sería engañoso.
  function puedeSonar(audio) {
    if (saliendo) return false;
    if (audio === musica) return opciones.musica && !pausa && !terminada;
    return opciones.efectos && (audio !== inicio || (!pausa && !terminada));
  }

  function reproducir(audio) {
    if (!puedeSonar(audio) || audio.error) return;
    bloqueados.delete(audio);
    audio.play().catch(error => {
      if (error.name === "NotAllowedError" && puedeSonar(audio) && audio.paused &&
          (audio === musica || audio === inicio || audio === victoria)) bloqueados.add(audio);
    });
  }

  function desbloquear() {
    for (const audio of bloqueados) reproducir(audio);
  }
  document.addEventListener("pointerdown", desbloquear, true);
  document.addEventListener("keydown", desbloquear, true);
  document.addEventListener("click", evento => {
    desbloquear();
    // La etiqueta ya genera un clic en su radio. Contar solo el del control.
    if (evento.target.closest("button:enabled") ||
        evento.target.matches('input[type="radio"][name="piezas"]:enabled')) efecto(clic);
  }, true);

  function efecto(audio) {
    if (!puedeSonar(audio) || audio.error) return;
    if (audio.currentTime > 0) audio.currentTime = 0;
    reproducir(audio);
  }

  function volumen() {
    return opciones.volumenMusica / 100 * (atenuada ? .3 : 1);
  }

  function fundir(destino, ms) {
    clearTimeout(fundido);
    const desde = musica.volume;
    const comienzo = performance.now();
    function paso() {
      const avance = Math.min(1, (performance.now() - comienzo) / ms);
      musica.volume = desde + (destino - desde) * avance;
      if (avance < 1) fundido = setTimeout(paso, 25);
      else if (terminada || saliendo) musica.pause();
    }
    paso();
  }

  function atenuar(activa) {
    if (atenuada === activa || terminada || saliendo) return;
    atenuada = activa;
    fundir(volumen(), activa ? 250 : 900);
  }
  inicio.addEventListener("playing", () => {
    if (opciones.volumenEfectos) atenuar(true);
  });
  function terminarInicio() {
    inicioPendiente = false;
    atenuar(false);
  }
  inicio.addEventListener("ended", terminarInicio);
  inicio.addEventListener("error", terminarInicio);

  // Una sola pista musical, con salida y entrada sucesivas sin solapamiento.
  let lista = [];
  let ultima;
  const fallidas = new Set();
  function siguiente() {
    if (terminada || saliendo || fallidas.size === 6) return;
    if (!lista.length) {
      lista = [1, 2, 3, 4, 5, 6].filter(n => !fallidas.has(n));
      for (let i = lista.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lista[i], lista[j]] = [lista[j], lista[i]];
      }
      if (lista.length > 1 && lista.at(-1) === ultima) lista.unshift(lista.pop());
    }
    ultima = lista.pop();
    cargar("game_0" + ultima);
  }

  function cargar(nombre) {
    clearTimeout(fundido);
    musica.volume = 0;
    musica.src = "assets/audio/music/" + nombre + ".mp3";
    reproducir(musica);
  }
  function ajustarTransicion(evento) {
    if (!puedeSonar(musica) || musica.paused) return;
    const restante = musica.duration - musica.currentTime;
    if (!musica.loop && restante > 0 && restante < 1.5) {
      fundir(0, restante * 1000);
    } else if (evento.type === "playing") {
      fundir(volumen(), 900);
    }
  }
  musica.addEventListener("playing", ajustarTransicion);
  musica.addEventListener("timeupdate", ajustarTransicion);
  musica.addEventListener("ended", siguiente);
  musica.addEventListener("error", () => {
    if (musica.loop) return;
    fallidas.add(ultima);
    siguiente();
  });

  function ajustarEfectos() {
    for (const audio of efectos) {
      audio.volume = opciones.volumenEfectos / 100;
      if (!opciones.efectos) audio.pause();
    }
  }
  ajustarEfectos();

  function menu() {
    musica.loop = true;
    cargar("menu_01");
    for (const nombre of Object.keys(opciones)) {
      const control = document.getElementById(nombre);
      const porcentaje = document.querySelector('output[for="' + nombre + '"]');
      if (porcentaje) {
        control.value = opciones[nombre];
        porcentaje.value = control.value + "%";
      } else control.checked = opciones[nombre];
      control.addEventListener("input", () => {
        opciones[nombre] = porcentaje ? control.valueAsNumber : control.checked;
        if (porcentaje) porcentaje.value = control.value + "%";
        if (nombre === "musica") {
          if (opciones.musica) reproducir(musica);
          else musica.pause();
        } else if (nombre === "volumenMusica") {
          clearTimeout(fundido);
          musica.volume = volumen();
        } else ajustarEfectos();
        try {
          localStorage.setItem(clave, JSON.stringify(opciones));
          pasarPorURL = location.protocol === "file:";
        } catch {
          pasarPorURL = true;
        }
      });
    }
  }

  function salir(consulta, navegar) {
    if (saliendo) return;
    saliendo = true;
    if (pasarPorURL) consulta.set("audio", JSON.stringify(opciones));
    // Dejar sonar la confirmación al guardar y salir, con espera acotada ante fallos.
    document.body.inert = true;
    const dialogo = document.querySelector("dialog[open]");
    if (dialogo) dialogo.inert = true;
    fundir(0, 200);
    if (guardado.paused) return setTimeout(navegar, 220);
    const limite = setTimeout(navegar, 1800);
    guardado.addEventListener("ended", () => {
      clearTimeout(limite);
      navegar();
    }, { once: true });
  }

  return {
    menu, salir,
    partida(nueva) {
      siguiente();
      inicioPendiente = nueva && opciones.efectos && !inicio.error;
      if (inicioPendiente) efecto(inicio);
    },
    pausar() {
      pausa = true;
      musica.pause();
      inicio.pause();
    },
    reanudar() {
      pausa = false;
      reproducir(musica);
      if (inicioPendiente) reproducir(inicio);
    },
    encastre: () => efecto(pieza),
    guardado: () => efecto(guardado),
    completar() {
      if (terminada) return;
      terminada = true;
      inicio.pause();
      fundir(0, 750);
      efecto(victoria);
    }
  };
})();
