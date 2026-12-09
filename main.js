const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

/* ---------- SCRAMBLE ---------- */
const GLYPHS = '!<>-_\\/[]{}—=+*^?#01アイウエオ';
function scramble(el, dur = 600) {
  const text = el.dataset.text || (el.dataset.text = el.textContent);
  if (reduced) return;
  const start = performance.now();
  cancelAnimationFrame(el._raf);
  const tick = now => {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = [...text].map((c, i) =>
      c === ' ' || i < p * text.length ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join('');
    if (p < 1) el._raf = requestAnimationFrame(tick);
  };
  el._raf = requestAnimationFrame(tick);
}
$$('[data-scramble]').forEach(el => {
  (el.closest('a') || el).addEventListener('mouseenter', () => scramble(el));
});

/* ---------- BOOT ---------- */
const bootLines = [
  ['[ 0.000] ', 'utechie.sys bootloader v2026.2'],
  ['[ 0.041] ', 'montando /dev/curiosidad ............ ', 'OK'],
  ['[ 0.118] ', 'cargando módulo kali_linux.ko ....... ', 'OK'],
  ['[ 0.203] ', 'inicializando qiskit (4 qubits) ..... ', 'OK'],
  ['[ 0.287] ', 'compilando flutter build apk ........ ', 'OK'],
  ['[ 0.344] ', 'nmap -sV localhost/fabricio ......... ', 'OK'],
  ['[ 0.402] ', 'lema: "si no lo sé, lo aprendo" ..... ', 'OK'],
  ['[ 0.500] ', 'acceso concedido. bienvenido.', null, true],
];
function boot() {
  const log = $('#bootLog'), bar = $('#bootBar'), b = $('#boot');
  const finish = () => {
    b.classList.add('is-done');
    document.body.classList.remove('is-loading');
    setTimeout(() => {
      document.body.classList.add('is-ready');
      $$('[data-scramble-load]').forEach(el => scramble(el, 1200));
    }, 250);
    setTimeout(() => b.remove(), 1200);
  };
  if (reduced || sessionStorage.booted) { finish(); return; }
  sessionStorage.booted = 1;
  let i = 0;
  const next = () => {
    if (i >= bootLines.length) return setTimeout(finish, 350);
    const [t, m, ok, hi] = bootLines[i++];
    log.innerHTML += `<span>${t}</span><span class="${hi ? 'hi' : ''}">${m}</span>${ok ? `<span class="ok">[${ok}]</span>` : ''}\n`;
    bar.style.width = (i / bootLines.length * 100) + '%';
    setTimeout(next, 90 + Math.random() * 110);
  };
  next();
}
boot();

/* ---------- HERO NETWORK (qubits + packets) ---------- */
(function net() {
  const c = $('#net'), ctx = c.getContext('2d');
  let w, h, dpr, pts = [], packets = [], mouse = { x: -9999, y: -9999 }, visible = true;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = c.clientWidth; h = c.clientHeight;
    c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(140, Math.floor(w * h / 11000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      ph: Math.random() * 6.28, q: Math.random() < .12,
    }));
  };
  resize(); addEventListener('resize', resize);
  const hero = c.parentElement;
  hero.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(draw); }).observe(c);
  const D = 130;
  function draw(t) {
    if (!visible) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 160) { p.vx += dx / d * .05; p.vy += dy / d * .05; }
      p.vx *= .985; p.vy *= .985;
      p.vx += (Math.random() - .5) * .02; p.vy += (Math.random() - .5) * .02;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < D) {
        ctx.strokeStyle = `rgba(160,170,200,${(1 - d / D) * .22})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (!reduced && Math.random() < .0006 && packets.length < 30) packets.push({ a, b, t: 0 });
      }
    }
    for (const p of pts) {
      // mouse link
      const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (dm < 200) {
        ctx.strokeStyle = `rgba(196,255,58,${(1 - dm / 200) * .5})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      if (p.q) { // qubit: orbiting state vector
        p.ph += .02;
        ctx.strokeStyle = 'rgba(124,92,255,.6)';
        ctx.beginPath(); ctx.ellipse(p.x, p.y, 9, 3.5, 0, 0, 6.28); ctx.stroke();
        ctx.fillStyle = '#c4ff3a';
        ctx.beginPath(); ctx.arc(p.x + Math.cos(p.ph) * 9, p.y + Math.sin(p.ph) * 3.5, 1.8, 0, 6.28); ctx.fill();
        ctx.fillStyle = '#cbbfff';
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.4, 0, 6.28); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(236,235,230,.55)';
        ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
      }
    }
    packets = packets.filter(k => {
      k.t += .015;
      const x = k.a.x + (k.b.x - k.a.x) * k.t, y = k.a.y + (k.b.y - k.a.y) * k.t;
      ctx.fillStyle = '#38e1ff'; ctx.shadowColor = '#38e1ff'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(x, y, 2, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0;
      return k.t < 1;
    });
    if (!reduced) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

/* ---------- TYPING STATUS ---------- */
(function typing() {
  const el = $('#typing');
  const words = ['hackeando mi impresora (legalmente)', 'armando la CSH CON 2026', 'escribiendo Flutter', 'resolviendo CTFs en TryHackMe', 'aprendiendo algo nuevo'];
  let w = 0, i = 0, del = false;
  const step = () => {
    const word = words[w];
    el.textContent = word.slice(0, i);
    if (!del && i++ === word.length) { del = true; return setTimeout(step, 1600); }
    if (del && i-- === 0) { del = false; w = (w + 1) % words.length; }
    setTimeout(step, del ? 30 : 60);
  };
  if (reduced) el.textContent = words[0]; else step();
})();

/* ---------- CURSOR + MAGNET ---------- */
if (fine && !reduced) {
  const cur = $('#cursor');
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; });
  (function loop() {
    cx += (x - cx) * .2; cy += (y - cy) * .2;
    cur.style.transform = `translate(${cx}px,${cy}px)`;
    requestAnimationFrame(loop);
  })();
  document.addEventListener('pointerover', e => cur.classList.toggle('is-hover', !!e.target.closest('a,button,.gbar')));
  $$('.magnet').forEach(m => {
    m.addEventListener('pointermove', e => {
      const r = m.getBoundingClientRect();
      m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
    });
    m.addEventListener('pointerleave', () => { m.style.transform = ''; });
  });
}

/* ---------- SCROLL: progress, nav, active, timeline ---------- */
const prog = $('#progress'), nav = $('#nav'), tl = $('#timeline');
const navA = $$('.nav__links a');
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  prog.style.transform = `scaleX(${scrollY / max})`;
  nav.classList.toggle('is-scrolled', scrollY > 40);
  const r = tl.getBoundingClientRect();
  tl.style.setProperty('--tl', Math.max(0, Math.min(100, (innerHeight * .6 - r.top) / r.height * 100)) + '%');
  let cur = '';
  $$('main section[id]').forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = s.id; });
  navA.forEach(a => a.classList.toggle('is-active', a.hash === '#' + cur));
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* mobile menu */
const burger = $('#burger'), links = $('#navLinks');
burger.addEventListener('click', () => {
  const open = links.classList.toggle('is-open');
  burger.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
});
navA.forEach(a => a.addEventListener('click', () => {
  links.classList.remove('is-open'); burger.setAttribute('aria-expanded', false); document.body.style.overflow = '';
}));

/* ---------- REVEAL + COUNTERS ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('is-in');
  $$('h2[data-scramble]', e.target).forEach(h => scramble(h, 900));
  $$('[data-count]', e.target).forEach(countUp);
  io.unobserve(e.target);
}), { threshold: .15 });
function countUp(el) {
  const to = +el.dataset.count, t0 = performance.now(), dur = 1400;
  const f = now => { const p = Math.min(1, (now - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
const observeReveals = () => $$('.reveal:not(.is-in)').forEach(el => io.observe(el));

/* spotlight on stats */
$$('.stat').forEach(s => s.addEventListener('pointermove', e => {
  const r = s.getBoundingClientRect();
  s.style.setProperty('--mx', e.clientX - r.left + 'px'); s.style.setProperty('--my', e.clientY - r.top + 'px');
}));

/* ---------- PROJECTS ---------- */
const PROJECTS = [
  { t: 'SILFY', h: 82, f: ['mobile'], flag: 'Google Play · adquirida', feat: true,
    d: 'App de turismo sostenible para San Ignacio, Cajamarca. Publicada en Google Play y adquirida por una entidad pública: hoy le transfiero el código, el proyecto de Firebase y la app.',
    s: ['Flutter', 'Firebase', 'Android'],
    g: '   ╭────────╮\n   │ ▓▓▓▓▓▓ │   ⛰  San Ignacio\n   │ ◉  ☕  │   ✦  turismo\n   │ ▓▓  ▓▓ │   ✦  sostenible\n   │   ▭    │\n   ╰────────╯' },
  { t: 'Q-Niño', h: 255, f: ['hack', 'code'], flag: '🏆 1er lugar IBM',
    d: 'Grover Adaptive Search con Qiskit para estudiar el Fenómeno de El Niño en Perú. IBM Quantum Hackathon 2026.',
    s: ['Qiskit', 'Python', 'GAS'],
    g: 'q0 ─H─■───────■─H─\nq1 ─H─■─[ O ]─■─H─\nq2 ─H─■───────■─H─\nq3 ─H─X─[ D ]─X─H─ ⟩ |ψ⟩' },
  { t: 'Cachimbo UTEC', h: 190, f: ['web'], flag: 'web',
    d: 'La web para estudiantes de UTEC: calculadora de notas, armador de horarios, trámites, sílabos, comunidad y un campus 3D navegable.',
    s: ['three.js', 'Supabase', 'JS'],
    g: '      ▄▄▄▄▄▄▄\n   ▄▀▀  ███  ▀▀▄\n  █  ▐█ ███ █▌  █   campus 3D\n  █▄▄▐█▄███▄█▌▄▄█\n  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀' },
  { t: 'CraftIA', h: 30, f: ['hack', 'web'], flag: 'UTEC Ventures',
    d: 'Nació en el Hackathon Innova Vivienda y pivoteó hasta ser una plataforma que conecta constructoras con maestros de obra verificados.',
    s: ['Startup', 'IA', 'Web'],
    g: '  ┌──┐ ┌──┐ ┌──┐\n  │▒▒│─│▒▒│─│▒▒│  ✓ verificado\n  └──┘ └──┘ └──┘\n   ╲    │    ╱\n    ╲ [obra] ╱' },
  { t: 'AgroLink', h: 120, f: ['web'], flag: 'Demo Mode 2026',
    d: 'Seleccionado para Demo Mode 2026 de UTEC, con una demo web de realidad aumentada.',
    s: ['WebAR', 'Web'],
    g: '    ╭─── AR ───╮\n    │  ⌐ 🌱 ¬  │\n    │ ⌐ 🌱🌱 ¬ │\n    ╰──────────╯\n  ▁▂▃▅▆▇ campo ▇▆▅▃▂▁' },
  { t: 'CycloDrone', h: 15, f: ['hardware', 'hack'], flag: 'semifinal Disruptón',
    d: 'Dron con rotores cicloidales para inspección de seguridad en minería subterránea. Semifinalista de la Disruptón 2026.',
    s: ['Hardware', 'Diseño', 'Minería'],
    g: '  ⟳══╗     ╔══⟲\n     ╠═[◉]═╣\n  ⟳══╝  ▼  ╚══⟲\n   ░░░ túnel ░░░' },
  { t: 'Guardián Colibrí', h: 160, f: ['hardware'], flag: 'IoT · TinyML',
    d: 'Comedero inteligente con ESP32-CAM, TinyML y Flask que reconoce aves. Proyecto de un equipo de 6 en Proyectos Interdisciplinarios II.',
    s: ['ESP32-CAM', 'TinyML', 'Flask'],
    g: '     ,_\n   >\' )   [ESP32-CAM]\n   ( ( \\   ◉ rec\n    \'\'|\\   🐦 detectado: 0.93' },
  { t: 'LumiAlerta', h: 48, f: ['hardware', 'hack'], flag: 'Smart City',
    d: 'Monitoreo de alumbrado público con IoT e IA, construido para un hackathon Smart City en San Marcos.',
    s: ['IoT', 'IA', 'Sensores'],
    g: '   ◯    ◯    ●    ◯\n   │    │    │    │\n   │    │    ⚠    │\n ══╧════╧════╧════╧══' },
  { t: 'Red de Transporte', h: 210, f: ['code'], flag: 'C++',
    d: 'Sistema de gestión de transporte público integrado en C++ para Programación II.',
    s: ['C++', 'POO', 'Grafos'],
    g: '  (A)───(B)───(C)\n   │ ╲   │   ╱\n  (D)───(E)───(F)' },
  { t: 'Desatasca el Auto', h: 0, f: ['code'], flag: 'Python',
    d: 'Puzzle tipo Rush Hour en Python, hecho en grupo para Programación I.',
    s: ['Python', 'Juego'],
    g: '  ┌──────────────┐\n  │ ██  ▓▓▓▓  ░░ │\n  │ ██  ▶▶     ═══▶ salida\n  │ ▒▒▒▒    ░░   │\n  └──────────────┘' },
];
const grid = $('#projects');
grid.innerHTML = PROJECTS.map(p => `
  <article class="card reveal${p.feat ? ' card--feat' : ''}" style="--h:${p.h}" data-f="${p.f.join(' ')}">
    <div class="card__top"><span>${p.f.map(x => '#' + x).join(' ')}</span><span class="card__flag">${p.flag}</span></div>
    <pre class="card__glyph" aria-hidden="true">${esc(p.g)}</pre>
    <h3>${p.t}</h3>
    <p>${p.d}</p>
    <div class="card__stack">${p.s.map(x => `<span>${x}</span>`).join('')}</div>
  </article>`).join('');
observeReveals();

$('#filters').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#filters button').forEach(x => x.classList.toggle('is-on', x === b));
  $$('.card').forEach(c => c.classList.toggle('is-hidden', b.dataset.f !== 'all' && !c.dataset.f.split(' ').includes(b.dataset.f)));
});

if (fine && !reduced) $$('.card').forEach(c => {
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    c.style.transform = `perspective(900px) rotateY(${(px - .5) * 10}deg) rotateX(${(.5 - py) * 10}deg)`;
    c.style.setProperty('--mx', px * 100 + '%'); c.style.setProperty('--my', py * 100 + '%');
  });
  c.addEventListener('pointerleave', () => { c.style.transform = ''; });
});

/* ---------- GROVER (real math, 4 qubits) ---------- */
(function grover() {
  const N = 16, bars = $('#gBars');
  let amp, mark = 11, it = 0;
  bars.innerHTML = Array.from({ length: N }, (_, i) =>
    `<div class="gbar" data-i="${i}" title="|${i.toString(2).padStart(4, '0')}⟩"><i></i><span>${i.toString(2).padStart(4, '0')}</span></div>`).join('');
  const els = $$('.gbar', bars);
  const render = () => {
    els.forEach((el, i) => {
      el.classList.toggle('is-mark', i === mark);
      el.classList.toggle('is-neg', amp[i] < 0);
      $('i', el).style.height = Math.abs(amp[i]) * 50 + '%'; // amplitude: 1.0 = half height
    });
    $('#gIter').textContent = 'iteración ' + it;
    $('#gProb').textContent = (amp[mark] ** 2 * 100).toFixed(2) + '%';
  };
  const reset = () => { amp = Array(N).fill(1 / Math.sqrt(N)); it = 0; render(); };
  $('#gStep').addEventListener('click', () => {
    amp[mark] *= -1; render();                         // oráculo
    setTimeout(() => {                                 // difusión: inversión sobre la media
      const mean = amp.reduce((a, b) => a + b) / N;
      amp = amp.map(a => 2 * mean - a); it++; render();
    }, reduced ? 0 : 450);
  });
  $('#gReset').addEventListener('click', reset);
  bars.addEventListener('click', e => { const b = e.target.closest('.gbar'); if (b) { mark = +b.dataset.i; reset(); } });
  reset();
})();

/* ---------- TERMINAL ---------- */
(function term() {
  const body = $('#termBody'), form = $('#termForm'), input = $('#termIn');
  const hist = []; let hi = 0;
  const print = html => { body.insertAdjacentHTML('beforeend', html + '\n'); body.scrollTop = body.scrollHeight; };
  const CMDS = {
    help: () => `<span class="w">comandos disponibles</span>
  <span class="c">whoami</span>      quién soy
  <span class="c">skills</span>      lo que sé (y lo que estoy aprendiendo)
  <span class="c">projects</span>    lista de proyectos
  <span class="c">nmap</span>        escanear a fabricio
  <span class="c">quantum</span>     el hackathon de IBM
  <span class="c">hack</span>        ...
  <span class="c">social</span>      redes
  <span class="c">chess</span>       ♟
  <span class="c">clear</span>       limpiar`,
    whoami: () => `<span class="w">Fabricio Raúl Ricapa Pérez Roca</span> <span class="d">(aka Utechie)</span>
Ciberseguridad @ UTEC · 2do ciclo · miembro de CSH
CiberSecurity Dev | Flutter Developer
<span class="p">"Autodidacta: si no lo sé, lo aprendo."</span>`,
    skills: () => `<span class="c">[seguridad]</span>  kali · nmap · osint · metasploit · wireshark · privesc linux · PRET
<span class="c">[mobile]</span>     flutter · dart · firebase · google play
<span class="c">[web]</span>        js · three.js · supabase · webAR
<span class="c">[quantum]</span>    qiskit · grover adaptive search
<span class="c">[hardware]</span>   esp32 · esp32-cam · tinyml · flask
<span class="c">[code]</span>       python · c++ · matlab
<span class="c">[infra]</span>      windows server 2025 · linux mint · dual boot`,
    projects: () => PROJECTS.map(p => `<span class="c">→</span> <span class="w">${p.t.padEnd(18)}</span><span class="d">${p.s.join(', ')}</span>`).join('\n'),
    nmap: () => `Starting Nmap 7.95 ( https://nmap.org )
Nmap scan report for <span class="w">fabricio.utec</span> (10.0.20.26)
Host is up (0.0026s latency).

PORT      STATE  SERVICE      VERSION
22/tcp    <span class="c">open</span>   curiosidad   OpenMind 2.0
80/tcp    <span class="c">open</span>   flutter      SILFY (Google Play)
443/tcp   <span class="c">open</span>   qiskit       Q-Niño 🏆
9100/tcp  <span class="c">open</span>   jetdirect    Epson (la de mi casa, tranqui)
3306/tcp  <span class="e">closed</span> excusas      —

Nmap done: 1 IP address (1 host up) scanned in 0.42 seconds`,
    quantum: () => `<span class="p">IBM Quantum Hackathon 2026 · Qiskit Fall Fest</span>
track: Algoritmos y Aplicaciones → <span class="c">1er lugar</span>
equipo: Quantum Action (Jefry, Sebastián, Luis, Fabricio)
proyecto: Q-Niño · Grover Adaptive Search sobre El Niño
<span class="d">// sube a la sección 02 y corre Grover tú mismo</span>`,
    social: () => `linkedin   <a class="c" href="https://www.linkedin.com/in/fabricio-ricapa/" target="_blank" rel="noopener">/in/fabricio-ricapa</a>
github     <a class="c" href="https://github.com/FabricioRCP" target="_blank" rel="noopener">FabricioRCP</a>
instagram  <a class="c" href="https://www.instagram.com/fabricio_rcp/" target="_blank" rel="noopener">@fabricio_rcp</a>`,
    chess: () => `  ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜
  ♟ ♟ ♟ ♟ ·  ♟ ♟ ♟
  · · · · · · · ·
  · · · · ♟ · · ·
  · · · · ♙ · · ·
  · · · · · ♘ · ·
  ♙ ♙ ♙ ♙ · ♙ ♙ ♙
  ♖ ♘ ♗ ♕ ♔ ♗ · ♖
<span class="d">1. e4 e5 2. Nf3 — juego en chess.com, ¿retas?</span>`,
    sudo: () => `<span class="e">[sudo] fabricio no está en el archivo sudoers. Este incidente será reportado.</span>`,
    ls: () => `<span class="p">proyectos/</span>  <span class="p">ctf/</span>  <span class="p">qiskit/</span>  lema.txt  cv.pdf  .secretos`,
    'cat lema.txt': () => `Autodidacta: si no lo sé, lo aprendo.`,
    'cat .secretos': () => `<span class="e">Permission denied</span> <span class="d">(buen intento 😉)</span>`,
    'cat cv.pdf': () => `<span class="d">binario... mejor mira</span> <a class="c" href="https://www.linkedin.com/in/fabricio-ricapa/" target="_blank" rel="noopener">mi LinkedIn</a>`,
    exit: () => `<span class="d">no hay salida. solo más aprendizaje.</span>`,
  };
  function hack() {
    const steps = ['[*] iniciando exploit/multi/curiosidad', '[*] enviando payload: café_x3', '[*] bypass de flojera ............ ok', '[*] escalando privilegios ........ ok', '[+] sesión abierta: <span class="w">ganas_de_aprender</span> 🔓', '<span class="d">// moraleja: el único sistema que hackeé hoy fue mi propia impresora</span>'];
    steps.forEach((s, i) => setTimeout(() => print(`<span class="${i === 4 ? 'c' : 'd'}">${s}</span>`), i * 380));
    const glitch = $('#term'); glitch.animate([{ filter: 'hue-rotate(0)' }, { filter: 'hue-rotate(90deg) contrast(1.4)' }, { filter: 'hue-rotate(0)' }], { duration: 600 });
    return '';
  }
  function run(raw) {
    const cmd = raw.trim().toLowerCase();
    print(`<span class="ps">utechie@kali</span>:<span class="ps2">~</span>$ ${esc(raw)}`);
    if (!cmd) return;
    hist.push(raw); hi = hist.length;
    if (cmd === 'clear') { body.innerHTML = ''; return; }
    if (cmd === 'hack') return hack();
    const fn = CMDS[cmd] || (cmd.startsWith('sudo') && CMDS.sudo);
    print(fn ? fn() : `<span class="e">bash: ${esc(cmd)}: comando no encontrado.</span> <span class="d">prueba</span> <span class="c">help</span>`);
  }
  print(`<span class="d">Kali GNU/Linux Rolling · último login: hoy desde UTEC</span>\n<span class="w">Bienvenido.</span> Escribe <span class="c">help</span> para empezar.\n`);
  form.addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && hi > 0) { input.value = hist[--hi]; e.preventDefault(); }
    if (e.key === 'ArrowDown') { input.value = hist[++hi] || ''; hi = Math.min(hi, hist.length); e.preventDefault(); }
  });
  $('#termChips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) run(b.textContent); });
  body.addEventListener('click', () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); });
})();

/* ---------- CLOCK (Lima) ---------- */
const clock = $('#clock');
const tickClock = () => { clock.textContent = new Date().toLocaleTimeString('es-PE', { timeZone: 'America/Lima', hour: '2-digit', minute: '2-digit' }); };
tickClock(); setInterval(tickClock, 30000);
