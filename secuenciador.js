document.addEventListener('DOMContentLoaded', () => {
  const proyectos = document.querySelector('#proyectos');
  if (!proyectos) return;
  const franjas = [...proyectos.querySelectorAll('.franja')];
  const notas = [261.63, 329.63, 392.00, 523.25]; // do, mi, sol, do

  const sec = document.createElement('section');
  sec.className = 'secu';
  sec.setAttribute('aria-labelledby', 'secu-titulo');
  sec.innerHTML = `
    <h2 id="secu-titulo">Toca mis proyectos<span class="a">.</span></h2>
    <div class="secu-pasos"></div>
    <div class="secu-controles">
      <button type="button" class="secu-play">Reproducir</button>
      <label>Velocidad <input type="range" min="60" max="180" value="100"></label>
    </div>
    <p class="secu-ahora">Presiona reproducir o toca un paso.</p>`;
  proyectos.before(sec);

  const play = sec.querySelector('.secu-play');
  const tempo = sec.querySelector('input');
  const ahora = sec.querySelector('.secu-ahora');
  const activos = franjas.map(() => true);
  let audio, reloj, actual = 0;

  const pads = franjas.map((franja, i) => {
    const pad = document.createElement('button');
    pad.type = 'button';
    pad.className = 'secu-pad';
    pad.textContent = i + 1;
    pad.setAttribute('aria-pressed', 'true');
    pad.setAttribute('aria-label', 'Paso ' + (i + 1) + ': ' + franja.textContent.trim());
    pad.addEventListener('click', () => {
      activos[i] = !activos[i];
      pad.setAttribute('aria-pressed', activos[i]);
      if (activos[i]) { sonar(i); mostrar(i); }
    });
    sec.querySelector('.secu-pasos').appendChild(pad);
    return pad;
  });

  function sonar(i) {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return;
    audio = audio || new Contexto();
    audio.resume();
    const osc = audio.createOscillator();
    const vol = audio.createGain();
    const t = audio.currentTime;
    osc.type = 'triangle';
    osc.frequency.value = notas[i % notas.length];
    vol.gain.setValueAtTime(0.2, t);
    vol.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc.connect(vol).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.35);
  }

  function mostrar(i) {
    const enlace = document.createElement('a');
    enlace.href = franjas[i].href;
    enlace.textContent = franjas[i].textContent.trim();
    ahora.replaceChildren(enlace);
  }

  function marcar(i) {
    pads.forEach((p, n) => p.classList.toggle('sonando', n === i));
    franjas.forEach((f, n) => f.classList.toggle('sonando', n === i && activos[n]));
  }

  function avanzar() {
    marcar(actual);
    if (activos[actual]) { sonar(actual); mostrar(actual); }
    actual = (actual + 1) % franjas.length;
    reloj = setTimeout(avanzar, 60000 / tempo.value);
  }

  function detener() {
    clearTimeout(reloj);
    reloj = null;
    actual = 0;
    marcar(-1);
    play.textContent = 'Reproducir';
  }

  play.addEventListener('click', () => {
    if (reloj) return detener();
    play.textContent = 'Detener';
    avanzar();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) detener(); });
});
