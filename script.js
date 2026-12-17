/* Tarjeta de cumpleaños para Juan — JavaScript puro, sin dependencias. */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const cuerpo = document.body;
  const sobre = $('sobre'), solapa = $('solapa'), sello = $('sello'), adelanto = $('adelanto');
  const invitacion = $('invitacion'), botonAbrir = $('boton-abrir');
  const paginaFoto = $('pagina-foto'), paginaMensaje = $('pagina-mensaje');
  const titulo = $('titulo'), parrafos = Array.from($('dedicatoria').children);
  const marco = paginaFoto.querySelector('.marco'), corona = paginaFoto.querySelector('.marco-corona');
  const dock = $('dock'), aviso = $('aviso');

  const consultaMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const consultaAncha = window.matchMedia('(min-width: 820px)');
  const reducido = () => consultaMovimiento.matches;

  /* =====================================================================
     Efectos: partículas, globos, confeti y destellos (Canvas)
     ===================================================================== */
  const Efectos = (function () {
    const COLORES = ['#b4122e', '#f2b544', '#a9d3f2', '#ffffff', '#e2374f', '#2f78b7'];
    const lienzos = { fondo: $('lienzo-fondo'), frente: $('lienzo-frente') };
    const ctx = { fondo: lienzos.fondo.getContext('2d'), frente: lienzos.frente.getContext('2d') };
    let W = 0, H = 0, previo = 0, cuadro = 0;
    let polvo = [], confeti = [], globos = [], destellos = [];
    let lluvia = 0, acumLluvia = 0, soltarGlobos = false, proximoGlobo = 0;
    let brillosMarco = false, proximoBrillo = 0;

    const azar = (a, b) => a + Math.random() * (b - a);
    const elegir = (lista) => lista[Math.floor(Math.random() * lista.length)];
    const maximo = () => (W < 600 ? 170 : 300);

    // Los globos se dibujan una sola vez y luego se reutilizan como imagen.
    const GLOBOS = [['#f0566b', '#b4122e', '#7c081d'], ['#ffe9b0', '#f2b544', '#c57f16'],
                    ['#e6f5ff', '#8fc4ec', '#4a8fc6'], ['#ffffff', '#eaf1fb', '#b4c8e2']].map(function (c) {
      const l = document.createElement('canvas');
      l.width = 160; l.height = 200;
      const g = l.getContext('2d');
      const r = g.createRadialGradient(56, 54, 6, 80, 88, 92);
      r.addColorStop(0, c[0]); r.addColorStop(.5, c[1]); r.addColorStop(1, c[2]);
      g.fillStyle = r;
      g.beginPath();
      g.moveTo(80, 182);
      g.bezierCurveTo(38, 160, 10, 124, 10, 80);
      g.bezierCurveTo(10, 36, 40, 8, 80, 8);
      g.bezierCurveTo(120, 8, 150, 36, 150, 80);
      g.bezierCurveTo(150, 124, 122, 160, 80, 182);
      g.fill();
      g.beginPath(); g.moveTo(80, 179); g.lineTo(71, 194); g.lineTo(89, 194); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.5)';
      g.beginPath(); g.ellipse(50, 50, 10, 21, .6, 0, Math.PI * 2); g.fill();
      return { imagen: l, color: c[1] };
    });

    const MOTA = (function () {
      const l = document.createElement('canvas'); l.width = l.height = 32;
      const g = l.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      r.addColorStop(0, 'rgba(255,236,190,1)'); r.addColorStop(.3, 'rgba(255,224,160,.55)'); r.addColorStop(1, 'rgba(255,224,160,0)');
      g.fillStyle = r; g.fillRect(0, 0, 32, 32);
      return l;
    })();

    function medir() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      Object.keys(lienzos).forEach(function (k) {
        lienzos[k].width = Math.round(W * dpr); lienzos[k].height = Math.round(H * dpr);
        ctx[k].setTransform(dpr, 0, 0, dpr, 0, 0);
      });
      const n = W < 600 ? 26 : 46;
      polvo = Array.from({ length: n }, () => ({
        x: azar(0, W), y: azar(0, H), r: azar(2, 8), v: azar(4, 14), f: azar(0, 6.28), a: azar(.25, .8)
      }));
      if (reducido()) dibujar(0);
    }

    function pieza(x, y, vx, vy, capa) {
      if (confeti.length >= maximo()) return;
      confeti.push({
        x, y, vx, vy, capa, giro: azar(0, 6.28), vg: azar(-6, 6), fase: azar(0, 6.28), vf: azar(5, 12),
        an: azar(6, 11), al: azar(8, 15), color: elegir(COLORES), forma: Math.random() < .25 ? 'c' : 'r', edad: 0
      });
    }

    function estallar(x, y, cantidad, angulo, apertura, fuerza) {
      if (reducido()) return;
      for (let i = 0; i < cantidad; i++) {
        const a = angulo + azar(-apertura, apertura), v = fuerza * azar(.35, 1);
        pieza(x, y, Math.cos(a) * v, Math.sin(a) * v, 'frente');
      }
      arrancar();
    }

    function estrella(x, y, tam, capa) {
      if (reducido()) return;
      destellos.push({ x, y, tam: tam || azar(7, 15), edad: 0, vida: azar(.6, 1.1), capa: capa || 'frente' });
    }

    function globo(capa, y) {
      const estrecho = W < 820;
      const tam = estrecho ? (capa === 'frente' ? azar(40, 54) : azar(44, 66)) : azar(62, 100);
      let x = azar(tam * .4, W - tam * .4);
      if (!estrecho && Math.random() < .8) x = Math.random() < .5 ? azar(tam * .5, W * .2) : azar(W * .8, W - tam * .5);
      if (estrecho && capa === 'frente') x = Math.random() < .5 ? azar(-10, 2) : azar(W - 2, W + 10);
      globos.push({ x, y: y === undefined ? H + tam * 1.4 : y, tam, v: azar(38, 70), f: azar(0, 6.28), capa, tipo: elegir(GLOBOS) });
    }

    function dibujarGlobo(g, c) {
      const an = g.tam, al = an * 1.25, vaiven = Math.sin(g.f) * 10, x = g.x + vaiven, inc = Math.cos(g.f) * .07;
      c.save(); c.translate(x, g.y); c.rotate(inc);
      c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(0, al * .48);
      c.bezierCurveTo(8 - vaiven, al * .75, -8 + vaiven, al * 1, 0, al * 1.35); c.stroke();
      c.drawImage(g.tipo.imagen, -an / 2, -al / 2, an, al);
      c.restore();
    }

    function dibujarEstrella(c, x, y, r) {
      c.beginPath();
      c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r);
      c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
    }

    function dibujar(dt) {
      ctx.fondo.clearRect(0, 0, W, H); ctx.frente.clearRect(0, 0, W, H);

      polvo.forEach(function (p) {
        p.y -= p.v * dt; p.f += dt * .9;
        if (p.y < -10) { p.y = H + 10; p.x = azar(0, W); }
        ctx.fondo.globalAlpha = p.a * (.55 + .45 * Math.sin(p.f));
        const d = p.r * 2;
        ctx.fondo.drawImage(MOTA, p.x + Math.sin(p.f * .6) * 12 - p.r, p.y - p.r, d, d);
      });
      ctx.fondo.globalAlpha = 1;

      globos = globos.filter((g) => g.y > -g.tam * 2);
      globos.forEach(function (g) { g.y -= g.v * dt; g.f += dt * 1.1; dibujarGlobo(g, ctx[g.capa]); });

      confeti = confeti.filter((p) => p.y < H + 30 && p.edad < 14);
      confeti.forEach(function (p) {
        const freno = Math.pow(.2, dt);
        p.edad += dt; p.vx *= freno; p.vy = p.vy * freno + 330 * dt;
        p.x += (p.vx + Math.sin(p.fase * .4) * 28) * dt; p.y += p.vy * dt;
        p.giro += p.vg * dt; p.fase += p.vf * dt;
        const c = ctx[p.capa];
        c.save(); c.translate(p.x, p.y); c.rotate(p.giro); c.scale(1, Math.cos(p.fase));
        c.fillStyle = p.color;
        if (p.forma === 'c') { c.beginPath(); c.arc(0, 0, p.an / 2, 0, 6.29); c.fill(); }
        else c.fillRect(-p.an / 2, -p.al / 2, p.an, p.al);
        c.restore();
      });

      destellos = destellos.filter((d) => d.edad < d.vida);
      destellos.forEach(function (d) {
        d.edad += dt;
        const t = Math.min(d.edad / d.vida, 1), c = ctx[d.capa];
        c.globalAlpha = Math.sin(t * Math.PI); c.fillStyle = '#fff3cf';
        dibujarEstrella(c, d.x, d.y, d.tam * (.5 + .5 * Math.sin(t * Math.PI)));
        c.globalAlpha = 1;
      });
    }

    function emitir(dt) {
      if (lluvia > 0) {
        acumLluvia += lluvia * dt;
        while (acumLluvia > 1) { acumLluvia--; pieza(azar(0, W), -15, azar(-25, 25), azar(40, 120), 'fondo'); }
      }
      if (soltarGlobos && (proximoGlobo -= dt) <= 0) {
        proximoGlobo = W < 820 ? azar(1.6, 2.8) : azar(1, 2);
        if (globos.length < (W < 820 ? 7 : 12)) globo(W < 820 && Math.random() < .5 ? 'frente' : 'fondo');
      }
      if (brillosMarco && (proximoBrillo -= dt) <= 0) {
        proximoBrillo = azar(.35, .9);
        const r = marco.getBoundingClientRect(), lado = Math.floor(azar(0, 4)), t = Math.random();
        const px = lado < 2 ? r.left + t * r.width : (lado === 2 ? r.left : r.right);
        const py = lado < 2 ? (lado ? r.bottom : r.top) : r.top + t * r.height;
        if (W >= 820 || py < paginaMensaje.getBoundingClientRect().top) estrella(px, py);
      }
    }

    function bucle(ahora) {
      cuadro = 0;
      if (document.hidden || reducido()) return;
      const dt = Math.min((ahora - previo) / 1000, .05); previo = ahora;
      emitir(dt); dibujar(dt);
      cuadro = requestAnimationFrame(bucle);
    }
    function arrancar() {
      if (cuadro || document.hidden || reducido()) return;
      previo = performance.now(); cuadro = requestAnimationFrame(bucle);
    }

    function reventarEn(x, y) {
      for (let i = globos.length - 1; i >= 0; i--) {
        const g = globos[i], dx = (x - g.x - Math.sin(g.f) * 10) / (g.tam * .6), dy = (y - g.y) / (g.tam * .7);
        if (dx * dx + dy * dy < 1) {
          globos.splice(i, 1);
          if (reducido()) { dibujar(0); return true; }
          for (let n = 0; n < 16; n++) {
            const a = azar(0, 6.28), v = azar(90, 330);
            pieza(x, g.y, Math.cos(a) * v, Math.sin(a) * v, 'frente');
          }
          estrella(x, g.y, 20);
          return true;
        }
      }
      return false;
    }

    window.addEventListener('resize', function () {
      if (window.innerWidth !== W || window.innerHeight !== H) medir();
    });
    document.addEventListener('visibilitychange', arrancar);
    const alCambiar = function () {
      if (reducido()) { confeti = []; destellos = []; dibujar(0); } else arrancar();
    };
    if (consultaMovimiento.addEventListener) consultaMovimiento.addEventListener('change', alCambiar);
    medir(); arrancar();

    return {
      estallar, estrella, reventarEn,
      lluvia: (n) => { lluvia = n; },
      globos: (si) => { soltarGlobos = si; proximoGlobo = 0; },
      oleada: function (n) {
        for (let i = 0; i < n; i++) globo(W < 820 && i % 2 ? 'frente' : 'fondo', H + 60 + i * 55);
      },
      brillos: (si) => { brillosMarco = si; },
      estatico: function () {            // Versión inmóvil para movimiento reducido
        globos = [];
        for (let i = 0; i < (W < 820 ? 3 : 8); i++) globo('fondo', azar(H * .12, H * .75));
        dibujar(0);
      },
      limpiar: function () {
        lluvia = 0; soltarGlobos = false; brillosMarco = false; confeti = []; globos = []; destellos = [];
        dibujar(0);
      },
      cuenta: () => ({ confeti: confeti.length, globos: globos.length, destellos: destellos.length })
    };
  })();

  /* =====================================================================
     Avisos breves
     ===================================================================== */
  let relojAviso = 0;
  function avisar(texto, ms) {
    aviso.textContent = texto;
    aviso.classList.add('visible');
    clearTimeout(relojAviso);
    relojAviso = setTimeout(() => aviso.classList.remove('visible'), ms || 5000);
  }

  /* =====================================================================
     Música
     ===================================================================== */
  const Musica = (function () {
    const audio = $('musica'), estado = $('estado-musica'), texto = $('texto-estado');
    const bMusica = $('boton-musica'), bSilencio = $('boton-silencio');
    const TEXTOS = {
      sonando: 'Sonando', silenciada: 'Música silenciada', pausada: 'Música en pausa',
      cargando: 'Cargando música…', bloqueada: 'Presiona Reproducir', error: 'Música no disponible'
    };
    let problema = null;    // null | 'bloqueada' | 'error'
    let esperando = false;

    function pintar() {
      let e;
      if (problema) e = problema;
      else if (audio.paused) e = 'pausada';
      else if (esperando) e = 'cargando';
      else e = audio.muted ? 'silenciada' : 'sonando';
      estado.dataset.estado = e;
      if (texto.textContent !== TEXTOS[e]) texto.textContent = TEXTOS[e];
      const activa = !audio.paused && !problema;
      bMusica.classList.toggle('activo', activa);
      bMusica.classList.toggle('llamar', problema === 'bloqueada');
      bMusica.querySelector('.rotulo').textContent = activa ? 'Pausar' : 'Reproducir';
      bSilencio.classList.toggle('mudo', audio.muted);
      bSilencio.querySelector('.rotulo').textContent = audio.muted ? 'Activar sonido' : 'Silenciar';
    }

    function fallo() {
      problema = 'error'; pintar();
      if (cuerpo.dataset.escena !== 'sobre') avisar('No se pudo cargar la canción. Comprueba que Rey.mp3 esté en la misma carpeta que index.html.', 7000);
    }

    function reproducir() {
      if (audio.error) audio.load();           // Permite reintentar tras un fallo
      problema = null;
      const intento = audio.play();
      pintar();
      if (!intento) return;
      intento.catch(function (err) {
        if (err.name === 'AbortError') return; // Se pausó antes de empezar
        if (err.name === 'NotAllowedError') {
          problema = 'bloqueada'; pintar();
          avisar('El navegador bloqueó la música. Presiona Reproducir para escucharla.', 7000);
        } else fallo();
      });
    }

    ['play', 'pause', 'volumechange'].forEach((ev) => audio.addEventListener(ev, pintar));
    audio.addEventListener('waiting', () => { esperando = true; pintar(); });
    audio.addEventListener('playing', () => { esperando = false; problema = null; pintar(); });
    audio.addEventListener('error', fallo);
    bMusica.addEventListener('click', () => (audio.paused || problema ? reproducir() : audio.pause()));
    bSilencio.addEventListener('click', () => { audio.muted = !audio.muted; });
    if (audio.error) problema = 'error';
    pintar();

    return {
      reproducir,
      detener: function () { audio.pause(); try { audio.currentTime = 0; } catch (e) { /* sin metadatos */ } }
    };
  })();

  /* =====================================================================
     Secuencia de la sorpresa
     ===================================================================== */
  let turno = 0;                 // Cambia en cada repetición e invalida los pasos pendientes
  let animaciones = [];
  const SUAVE = 'cubic-bezier(.22,.8,.28,1)';

  const CANCELADO = {};
  function esperar(ms, mio) {
    return new Promise((ok, no) => setTimeout(() => (mio === turno ? ok() : no(CANCELADO)), ms));
  }
  function animar(el, cuadros, ms, opciones) {
    const a = el.animate(cuadros, Object.assign({ duration: ms, easing: SUAVE, fill: 'both' }, opciones));
    animaciones.push(a);
    return a;
  }

  // Coloca dentro del sobre una réplica en miniatura de la página con la fotografía.
  function prepararAdelanto() {
    const an = paginaFoto.offsetWidth, al = paginaFoto.offsetHeight;
    const altoMini = sobre.offsetHeight * .9, escala = altoMini / al;
    const copia = paginaFoto.cloneNode(true);
    copia.removeAttribute('id');
    copia.querySelector('.marco-corona').style.visibility = 'hidden';
    copia.style.cssText = 'width:' + an + 'px;height:' + al + 'px;transform:scale(' + escala + ')';
    adelanto.style.cssText = 'width:' + an * escala + 'px;height:' + altoMini + 'px;background:none;box-shadow:none';
    adelanto.replaceChildren(copia);
  }

  // En pantallas pequeñas, desplaza la página lo justo para que se lea cada párrafo
  // al aparecer. Se desactiva si la persona ya está desplazándose por su cuenta.
  let desplazoPersona = false;
  ['wheel', 'touchmove', 'keydown'].forEach((ev) => window.addEventListener(ev, () => { desplazoPersona = true; }, { passive: true }));
  function acompanar(p) {
    if (desplazoPersona) return;
    const falta = p.getBoundingClientRect().bottom + 22 - dock.getBoundingClientRect().top;
    if (falta > 0) window.scrollBy({ top: falta, behavior: 'smooth' });
  }

  function mostrarTarjetaFinal() {
    cuerpo.dataset.escena = 'tarjeta';
    dock.hidden = false;
    titulo.focus({ preventScroll: true });
  }

  async function abrir() {
    if (cuerpo.dataset.escena !== 'sobre') return;
    const mio = ++turno;
    desplazoPersona = false;
    Musica.reproducir();         // Dentro del clic, para respetar las reglas del navegador
    sobre.classList.remove('atento');
    window.scrollTo(0, 0);

    if (reducido() || !sobre.animate) {
      mostrarTarjetaFinal();
      Efectos.estatico();
      return;
    }

    cuerpo.dataset.escena = 'abriendo';
    botonAbrir.disabled = true;
    const escena = $('escena-tarjeta');
    escena.style.visibility = 'hidden';
    prepararAdelanto();
    [titulo].concat(parrafos).forEach((p) => animar(p, { opacity: [0, 0] }, 1));

    try {
      // 1. El sello se rompe y la corona sale disparada
      animar(invitacion, { opacity: [1, 0], transform: ['none', 'translateY(24px)'] }, 350);
      const rs = sello.getBoundingClientRect();
      animar($('sello-corona'), [
        { opacity: 1, transform: 'none' },
        { opacity: 1, transform: 'translateY(6px) scale(.9)', offset: .18 },
        { opacity: 1, offset: .85 },
        { opacity: 0, transform: 'translateY(' + -(rs.top + 120) + 'px) rotate(540deg) scale(1.5)' }
      ], 850, { easing: 'cubic-bezier(.5,0,.6,1)' });
      for (let i = 0; i < 7; i++) Efectos.estrella(rs.left + Math.random() * rs.width, rs.top + Math.random() * rs.height, 12);
      await esperar(260, mio);

      // 2. Se abre la solapa (el sobre baja si hace falta espacio para ella)
      const baja = Math.max(0, sobre.offsetHeight * .66 + 14 - sobre.getBoundingClientRect().top);
      animar(sobre, { transform: ['translateY(0px)', 'translateY(' + baja + 'px)'] }, 700);
      animar(sello.firstElementChild, { opacity: [1, 0], transform: ['scale(1)', 'scale(1.5)'] }, 260);
      animar(solapa, { transform: ['perspective(900px) rotateX(0deg)', 'perspective(900px) rotateX(180deg)'] }, 760, { easing: 'cubic-bezier(.45,.05,.3,1)' });
      await esperar(330, mio);
      solapa.classList.add('abierta');
      await esperar(380, mio);

      // 3. La tarjeta sale del sobre
      const salida = adelanto.offsetHeight * 1.02;
      animar(adelanto, { transform: ['translate(-50%,0)', 'translate(-50%,' + -salida + 'px)'] }, 900, { easing: 'cubic-bezier(.4,0,.2,1)' });
      animar(sobre, { transform: ['translateY(' + baja + 'px)', 'translateY(' + (baja + salida * .5) + 'px)'] }, 900, { easing: 'cubic-bezier(.4,0,.2,1)' });
      await esperar(930, mio);

      // 4. La miniatura da paso a la tarjeta real, que crece hasta su lugar
      const desde = adelanto.getBoundingClientRect(), hasta = paginaFoto.getBoundingClientRect();
      const ancha = consultaAncha.matches;
      const centro = ancha ? hasta.width / 2 : 0;
      const dx = desde.left - hasta.left, dy = desde.top - hasta.top, k = desde.width / hasta.width;
      animar(paginaMensaje, { transform: ancha ? ['rotateY(180deg)', 'rotateY(180deg)'] : ['rotateX(-180deg)', 'rotateX(-180deg)'] }, 1);
      animar(corona, { opacity: [0, 0] }, 1);
      paginaFoto.style.transformOrigin = '0 0';
      animar(paginaFoto, { transform: ['translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')', 'translate(' + centro + 'px,0px) scale(1)'] }, 850);
      escena.style.visibility = '';
      adelanto.style.visibility = 'hidden';
      animar(sobre, { opacity: [1, 0], transform: ['translateY(' + (baja + salida * .5) + 'px)', 'translateY(80vh)'] }, 600, { easing: 'ease-in' });
      animar(sobre.previousElementSibling, { opacity: [1, 0] }, 500);
      await esperar(800, mio);

      // 5. La tarjeta se despliega
      if (ancha) animar(paginaFoto, { transform: ['translate(' + centro + 'px,0px) scale(1)', 'translate(0px,0px) scale(1)'] }, 950, { easing: 'cubic-bezier(.45,0,.2,1)' });
      animar(paginaMensaje, { transform: ancha ? ['rotateY(180deg)', 'rotateY(0deg)'] : ['rotateX(-180deg)', 'rotateX(0deg)'] }, 950, { easing: 'cubic-bezier(.45,0,.2,1)' });
      animar(titulo, { opacity: [0, 1] }, 600, { delay: 600 });
      Efectos.globos(true); Efectos.oleada(window.innerWidth < 820 ? 4 : 7);
      Efectos.lluvia(14);
      await esperar(780, mio);

      // 6. La corona cae sobre la fotografía y comienza la fiesta
      animar(corona, [
        { opacity: 1, transform: 'translate(-50%,-84%) translateY(-75vh) rotate(-260deg)', easing: 'cubic-bezier(.5,0,.9,.6)' },
        { opacity: 1, transform: 'translate(-50%,-84%) rotate(-5deg)', offset: .6, easing: 'ease-out' },
        { opacity: 1, transform: 'translate(-50%,-84%) translateY(-18px) rotate(3deg)', offset: .78, easing: 'ease-in' },
        { opacity: 1, transform: 'translate(-50%,-84%) rotate(-5deg)' }
      ], 900, { easing: 'linear' });
      await esperar(540, mio);
      const rc = corona.getBoundingClientRect();
      Efectos.estallar(rc.left + rc.width / 2, rc.top + rc.height / 2, window.innerWidth < 600 ? 60 : 110, -Math.PI / 2, 1.5, 900);
      mostrarTarjetaFinal();
      await esperar(450, mio);

      // 7. La dedicatoria aparece párrafo a párrafo
      for (const p of parrafos) {
        acompanar(p);
        animar(p, { opacity: [0, 1], transform: ['translateY(10px)', 'none'] }, 900);
        await esperar(620, mio);
      }

      // 8. Celebración: confeti intenso y breve; después, ambiente tranquilo
      await esperar(300, mio);
      const n = window.innerWidth < 600 ? 45 : 85, w = window.innerWidth, h = window.innerHeight;
      Efectos.brillos(true);
      Efectos.lluvia(30);
      Efectos.estallar(0, h * .8, n, -1.05, .35, Math.min(1500, h * 1.9));
      Efectos.estallar(w, h * .8, n, -Math.PI + 1.05, .35, Math.min(1500, h * 1.9));
      await esperar(3500, mio);
      Efectos.lluvia(6);
      await esperar(25000, mio);
      Efectos.lluvia(1.5);
    } catch (e) {
      if (e !== CANCELADO) {     // Ante cualquier imprevisto, la tarjeta se muestra completa
        console.error(e);
        limpiarAnimaciones();
        mostrarTarjetaFinal();
      }
    }
  }

  function limpiarAnimaciones() {
    animaciones.forEach((a) => a.cancel());
    animaciones = [];
    solapa.classList.remove('abierta');
    adelanto.replaceChildren();
    adelanto.style.cssText = '';
    paginaFoto.style.transformOrigin = '';
    $('escena-tarjeta').style.visibility = '';
    botonAbrir.disabled = false;
  }

  function repetir() {
    turno++;
    Musica.detener();
    Efectos.limpiar();
    limpiarAnimaciones();
    dock.hidden = true;
    aviso.classList.remove('visible');
    cuerpo.dataset.escena = 'sobre';
    window.scrollTo(0, 0);
    if (!reducido() && sobre.animate) {
      $('escena-sobre').animate({ opacity: [0, 1], transform: ['scale(.94)', 'none'] }, { duration: 500, easing: SUAVE });
    }
    botonAbrir.focus({ preventScroll: true });
  }

  /* =====================================================================
     Compartir
     ===================================================================== */
  function enlacePublico() {
    const h = location.hostname;
    const local = !/^https?:$/.test(location.protocol) || !h || h === 'localhost' || h === '[::1]' || /\.(local|localhost|test)$/.test(h) ||
      /^(127|10|192\.168|169\.254|172\.(1[6-9]|2\d|3[01]))\./.test(h);
    return local ? null : location.href.split('#')[0];
  }

  async function compartir() {
    const url = enlacePublico();
    if (!url) {
      avisar('Para compartirla, primero hay que publicar la tarjeta en internet. El archivo README.md explica cómo hacerlo.', 7000);
      return;
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, text: '🎁 ¡Juan, tienes una sorpresa especial!', url });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;   // La persona cerró el menú
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      avisar('Enlace copiado. Ya puedes pegarlo donde quieras.');
    } catch (e) {
      avisar('Copia este enlace: ' + url, 12000);
    }
  }

  /* =====================================================================
     Interacción
     ===================================================================== */
  botonAbrir.addEventListener('click', abrir);
  sobre.addEventListener('click', abrir);
  $('boton-repetir').addEventListener('click', repetir);
  $('boton-compartir').addEventListener('click', compartir);

  const atento = (si) => sobre.classList.toggle('atento', si && cuerpo.dataset.escena === 'sobre');
  const soltar = function () { atento(false); sobre.style.removeProperty('--inc-x'); sobre.style.removeProperty('--inc-y'); };
  ['pointerenter', 'pointerdown'].forEach((ev) => sobre.addEventListener(ev, () => atento(true)));
  ['pointerleave', 'pointercancel'].forEach((ev) => sobre.addEventListener(ev, soltar));
  sobre.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || reducido()) return;
    const r = sobre.getBoundingClientRect();
    sobre.style.setProperty('--inc-y', ((e.clientX - r.left) / r.width - .5) * 16 + 'deg');
    sobre.style.setProperty('--inc-x', -((e.clientY - r.top) / r.height - .5) * 14 + 'deg');
  });
  ['pointerenter', 'focus'].forEach((ev) => botonAbrir.addEventListener(ev, () => atento(true)));
  ['pointerleave', 'blur'].forEach((ev) => botonAbrir.addEventListener(ev, () => atento(false)));

  // Los globos se pueden reventar al tocarlos
  document.addEventListener('pointerdown', function (e) {
    if (cuerpo.dataset.escena === 'tarjeta' && !e.target.closest('button, .dock')) Efectos.reventarEn(e.clientX, e.clientY);
  });
})();
