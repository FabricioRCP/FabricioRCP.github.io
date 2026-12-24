const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

/* ---------- SCRAMBLE ---------- */
const GLYPHS = '!<>-_/[]{}=+*^?#01';
function scramble(el, dur = 600) {
  const text = el.dataset.text || (el.dataset.text = el.textContent);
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

/* ---------- HERO BRAIN (red neuronal 3D) ---------- */
(function brain() {
  const c = $('#net'), ctx = c.getContext('2d');
  const CL = [ // clusters: color + etiquetas
    { col: '#c4ff3a', tags: ['Kali Linux', 'Nmap', 'Metasploit', 'Wireshark', 'OSINT', 'Forense RAM', 'Volatility 3', 'CSH'] },
    { col: '#9b7bff', tags: ['Qiskit', 'Grover', 'Q-Niño', 'Optimización'] },
    { col: '#38e1ff', tags: ['Flutter', 'Firebase', 'SILFY', 'Dart', 'Clean Architecture', 'Figma'] },
    { col: '#ff8a3d', tags: ['ESP32', 'TinyML', 'CycloDrone', 'LumiAlerta'] },
    { col: '#ff4fa3', tags: ['three.js', 'Supabase', 'Cachimbo', 'WebAR'] },
    { col: '#ffd23f', tags: ['Python', 'C++', 'MATLAB', 'POO', 'IEEE Xtreme'] },
    { col: '#4d8dff', tags: ['DISCA', 'IA', 'Amauta', 'Gemini', 'Copilot', 'Prototipado con IA'] },
    { col: '#eaeae4', tags: ['Autor', 'Modelo de negocio', 'Propuesta de valor', 'Gestión pública', 'Inglés B2'] },
  ];
  // sprites de brillo pre-renderizados (rápido)
  const sprite = col => {
    const s = document.createElement('canvas'); s.width = s.height = 64;
    const g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    const [r, gg, b] = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)), rgba = a => `rgba(${r},${gg},${b},${a})`;
    gr.addColorStop(0, '#fff'); gr.addColorStop(.18, rgba(1)); gr.addColorStop(.45, rgba(.33)); gr.addColorStop(1, rgba(0));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return s;
  };
  CL.forEach(k => k.spr = sprite(k.col));

  let w, h, dpr, cx, cy, R, nodes = [], edges = [], pulses = [], visible = true, running = false;
  let ay = 0, ax = -.25, vy = .004, vx = 0, drag = null, hover = null, mouse = null;
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

  function build() {
    const mobile = w < 900, n = mobile ? 150 : 280;
    // centros de cluster repartidos en una esfera (espiral de Fibonacci)
    const centers = CL.map((_, i) => {
      const y = 1 - (i + .5) / CL.length * 2, r = Math.sqrt(1 - y * y), th = i * 2.4;
      return [Math.cos(th) * r * .36, y * .36, Math.sin(th) * r * .36];
    });
    nodes = Array.from({ length: n }, (_, i) => {
      const k = i % CL.length, [x, y, z] = centers[k];
      return { x: x + gauss() * .48, y: y + gauss() * .48, z: z + gauss() * .48, k, fire: 0, la: 0, s: .6 + Math.random() * .8 };
    });
    // máx. 9 etiquetas por grupo: en celular solo hay 150 neuronas
    CL.forEach((cl, k) => cl.tags.forEach((t, j) => { nodes[k + j * CL.length * 2].label = t; }));
    pulses = []; // las señales viejas apuntan a neuronas que ya no existen
    // sinapsis: 3 vecinos más cercanos
    edges = []; const seen = new Set();
    nodes.forEach((a, i) => {
      a.nb = [];
      nodes.map((b, j) => [j, (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2])
        .sort((p, q) => p[1] - q[1]).slice(1, 4).forEach(([j]) => {
          a.nb.push(j);
          const key = i < j ? i + '-' + j : j + '-' + i;
          if (!seen.has(key)) { seen.add(key); edges.push([i, j]); }
        });
    });
    nodes.forEach((a, i) => a.nb.forEach(j => nodes[j].nb.includes(i) || nodes[j].nb.push(i)));
    $('#netCount').textContent = `${n} / ${edges.length}`;
  }
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = c.clientWidth; h = c.clientHeight;
    c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = w < 900;
    cx = mobile ? w * .5 : w * .7; cy = mobile ? h * .24 : h * .47;
    R = mobile ? Math.min(w * .36, h * .15) : Math.min(w * .26, h * .42);
    if (!nodes.length || (nodes.length > 200) !== !mobile) build();
  }
  resize(); addEventListener('resize', resize);

  // interacción: arrastrar con inercia + hover dispara neuronas
  c.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointerup', () => { drag = null; });
  c.addEventListener('pointercancel', () => { drag = null; });
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (drag) {
      vy = (e.clientX - drag.x) * .004; vx = (e.clientY - drag.y) * .004;
      drag = { x: e.clientX, y: e.clientY };
    }
  });
  c.addEventListener('pointerleave', () => { mouse = null; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(c);
  const start = () => { if (visible && !running) { running = true; requestAnimationFrame(draw); } };

  const fire = i => {
    const a = nodes[i]; a.fire = 1;
    a.nb.forEach(j => { if (pulses.length < 90) pulses.push({ a: i, b: j, t: 0, sp: .025 + Math.random() * .025 }); });
  };

  function draw() {
    if (!visible) { running = false; return; }
    // rotación: autogiro + inercia del arrastre
    ay += vy; ax += vx;
    if (!drag) { vy += (.004 - vy) * .02; vx *= .94; ax += (-.25 - ax) * .01; }
    const sy = Math.sin(ay), cyR = Math.cos(ay), sx = Math.sin(ax), cxR = Math.cos(ax), fov = 2.6;
    for (const p of nodes) {
      const x1 = p.x * cyR - p.z * sy, z1 = p.x * sy + p.z * cyR;
      const y1 = p.y * cxR - z1 * sx, z2 = p.y * sx + z1 * cxR;
      const f = fov / (fov + z2);
      p.px = cx + x1 * R * f; p.py = cy + y1 * R * f; p.pz = z2; p.f = f;
      p.d = Math.max(.12, Math.min(1, (1.2 - z2) / 1.9)); // profundidad 0..1 (1 = cerca)
      p.fire *= .94;
    }
    ctx.clearRect(0, 0, w, h);
    // halo de fondo
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.3);
    g.addColorStop(0, 'rgba(124,92,255,.10)'); g.addColorStop(1, 'rgba(124,92,255,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - R * 1.4, cy - R * 1.4, R * 2.8, R * 2.8);

    // sinapsis
    ctx.lineWidth = 1;
    for (const [i, j] of edges) {
      const a = nodes[i], b = nodes[j], al = (a.d + b.d) / 2 * .22 + (a.fire + b.fire) * .25;
      ctx.strokeStyle = `rgba(190,200,230,${al})`;
      ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.lineTo(b.px, b.py); ctx.stroke();
    }
    // impulsos viajando
    ctx.globalCompositeOperation = 'lighter';
    pulses = pulses.filter(q => {
      q.t += q.sp;
      const a = nodes[q.a], b = nodes[q.b];
      if (q.t >= 1) { b.fire = Math.max(b.fire, .9); if (Math.random() < .35 && pulses.length < 90) { const j = b.nb[(Math.random() * b.nb.length) | 0]; pulses.push({ a: q.b, b: j, t: 0, sp: q.sp }); } return false; }
      const x = a.px + (b.px - a.px) * q.t, y = a.py + (b.py - a.py) * q.t, s = 14 * (a.f + b.f) / 2;
      ctx.drawImage(CL[a.k].spr, x - s / 2, y - s / 2, s, s);
      return true;
    });
    if (Math.random() < .06) fire((Math.random() * nodes.length) | 0);

    // neuronas, de atrás hacia adelante
    hover = null; let best = 28;
    const order = nodes.map((p, i) => i).sort((i, j) => nodes[j].pz - nodes[i].pz);
    for (const i of order) {
      const p = nodes[i], s = (13 + p.fire * 24) * p.s * p.f * (R / 260 + .4);
      ctx.globalAlpha = Math.min(1, p.d * .9 + p.fire);
      ctx.drawImage(CL[p.k].spr, p.px - s / 2, p.py - s / 2, s, s);
      if (mouse) { const dm = Math.hypot(p.px - mouse.x, p.py - mouse.y); if (dm < best && p.d > .5) { best = dm; hover = i; } }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (hover !== null && nodes[hover].fire < .3) fire(hover);

    // etiquetas: gana la más cercana (o la que ya se ve) y se ocultan las que la taparían
    ctx.font = '500 11px "JetBrains Mono", monospace'; ctx.textBaseline = 'middle';
    const taken = [], near = w < 900 ? .75 : .55;
    for (const p of nodes.filter(p => p.label).sort((a, b) => b.d + b.la * .3 - a.d - a.la * .3)) {
      const hv = hover !== null && nodes[hover] === p;
      const x = p.px + 9, y = p.py - 9, tw = p.tw ||= ctx.measureText(p.label).width + 10;
      const free = x + tw < w && !taken.some(t => x < t[0] + t[2] + 4 && t[0] < x + tw + 4 && Math.abs(y - t[1]) < 20);
      const on = hv || (free && p.d > near);
      if (on) taken.push([x, y, tw]);
      p.la += ((on ? 1 : 0) - p.la) * .12;
      if (p.la < .03) continue;
      ctx.globalAlpha = p.la * (hv ? 1 : Math.min(1, p.d * 1.15));
      ctx.fillStyle = 'rgba(6,7,10,.65)'; ctx.fillRect(x, y, tw, 18);
      ctx.fillStyle = CL[p.k].col; ctx.fillText(p.label, p.px + 14, p.py);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }
  start();
})();

/* ---------- LOGROS (rotan solos) ---------- */
(function logros() {
  const [tipo, texto] = $('#logro').children;
  const L = [
    ['1er lugar', 'IBM Quantum Hackathon 2026'],
    ['1er lugar', 'Hackathon Smart City 2026'],
    ['Fundador', 'DISCA, empresa de software'],
    ['App adquirida', 'SILFY, en Google Play'],
    ['2do puesto', 'Demo Mode UTEC 2026'],
    ['Mejor de la sección', 'Proyectos Interdisciplinarios II'],
    ['Semifinalista', 'Disruptón 2026'],
    ['Autor', '74 ideas de negocios digitales'],
  ];
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    i = (i + 1) % L.length;
    tipo.textContent = L[i][0];
    texto.textContent = texto.dataset.text = L[i][1];
    if (!reduced) scramble(texto, 700);
  }, 3500);
})();

/* ---------- TYPING STATUS ---------- */
(function typing() {
  const el = $('#typing');
  const words = ['hackeando mi impresora (legalmente)', 'escribiendo Flutter', 'resolviendo CTFs en TryHackMe', 'aprendiendo algo nuevo'];
  let w = 0, i = 0, del = false;
  const step = () => {
    const word = words[w];
    el.textContent = word.slice(0, i);
    if (!del && i++ === word.length) { del = true; return setTimeout(step, 1600); }
    if (del && i-- === 0) { del = false; w = (w + 1) % words.length; }
    setTimeout(step, del ? 30 : 60);
  };
  step();
})();

/* ---------- CURSOR + MAGNET ---------- */
if (fine) {
  const cur = $('#cursor');
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; });
  (function loop() {
    cx += (x - cx) * .2; cy += (y - cy) * .2;
    cur.style.transform = `translate(${cx}px,${cy}px)`;
    requestAnimationFrame(loop);
  })();
  document.addEventListener('pointerover', e => cur.classList.toggle('is-hover', !!e.target.closest('a,button')));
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
  { t: 'SILFY', h: 82, f: ['mobile'], flag: 'Google Play · adquirida',
    d: 'App de turismo sostenible para San Ignacio, Cajamarca. Publicada en Google Play y adquirida por una entidad pública: hoy le transfiero el código, el proyecto de Firebase y la app.',
    s: ['Flutter', 'Firebase', 'Android'],
    l: { 'Google Play': 'https://play.google.com/store/apps/details?id=video.mondragon.app_san_ignacio', Artículo: 'https://medium.com/@fabricioricapa/silfy-c%C3%B3mo-un-equipo-de-estudiantes-llev%C3%B3-el-turismo-de-san-ignacio-al-celular-905dfe4a2c93', Código: 'https://github.com/FabricioRCP/SILFY---APP-SAN-IGNACIO' } },
  { t: 'Q-Niño', h: 255, f: ['hack', 'code'], flag: '🏆 1er lugar IBM',
    d: 'Grover Adaptive Search con Qiskit para asignar brigadas de emergencia ante El Niño. IBM Quantum Hackathon 2026.',
    s: ['Qiskit', 'Python', 'GAS'],
    l: { Demo: 'https://q-nino.vercel.app', Diapositivas: 'https://q-nino.vercel.app/slides', Código: 'https://github.com/FabricioRCP/q-nino-ibm-quantum-hackathon' } },
  { t: 'Cachimbo UTEC', h: 190, f: ['web'], flag: 'web',
    d: 'La web para estudiantes de UTEC: calculadora de notas, armador de horarios, trámites, sílabos, comunidad y un campus 3D navegable.',
    s: ['three.js', 'Supabase', 'JS'],
    l: { Web: 'https://cachimbo-utec.vercel.app', Artículo: 'https://medium.com/@fabricioricapa/gu%C3%ADa-universitaria-cachimbo-utec-f5c57ca4a5b4' } },
  { t: 'LumiAlerta', h: 48, f: ['hardware', 'hack', 'web'], flag: '🏆 1er lugar Smart City',
    d: 'Detecta en minutos los postes de luz que fallan, con IoT e IA. 1er lugar del Desafío Energía en la Hackathon Smart City 2026.',
    s: ['IoT', 'IA', 'Sensores'],
    l: { Demo: 'https://lumialerta-web.vercel.app', Presentación: 'https://lumialerta-web.vercel.app/presentacion/', Código: 'https://github.com/FabricioRCP/lumialerta-web' } },
  { t: 'Amauta', h: 285, f: ['hack', 'web'], flag: 'DevFest 2026',
    d: 'IA que prepara exámenes para docentes rurales. Hecha en la hackathon DevFest 2026.',
    s: ['IA', 'Educación', 'Web'],
    l: { App: 'https://web-oz32ofscr-larpers404.vercel.app/', Presentación: 'https://amauta-ppt.vercel.app/', Código: 'https://github.com/FabricioRCP/AmautaAI' } },
  { t: 'CraftIA', h: 30, f: ['hack', 'web'], flag: 'UTEC Ventures',
    d: 'Nació en el Hackathon Innova Vivienda y pivoteó hasta ser una plataforma que conecta constructoras con maestros de obra verificados.',
    s: ['Startup', 'IA', 'Web'],
    l: { Código: 'https://github.com/FabricioRCP/CraftIA---HACKATON-UTEC-VENTURES' } },
  { t: 'Guardián de Aves', h: 160, f: ['hardware'], flag: '🏆 mejor de la sección · PI 2',
    d: 'Comedero inteligente con ESP32-CAM, TinyML y Flask que reconoce aves. Mejor proyecto de la sección en Proyectos Interdisciplinarios II.',
    s: ['ESP32-CAM', 'TinyML', 'Flask'],
    l: { Código: 'https://github.com/FabricioRCP/guardian-aves' } },
  { t: 'AgroLink', h: 120, f: ['web'], flag: 'Demo Mode 2026',
    d: 'Seleccionado para Demo Mode 2026 de UTEC, con una demo web de realidad aumentada.',
    s: ['WebAR', 'Web'] },
  { t: 'CycloDrone', h: 15, f: ['hardware', 'hack'], flag: 'semifinal Disruptón',
    d: 'Dron con rotores cicloidales para inspección de seguridad en minería subterránea. Semifinalista de la Disruptón 2026.',
    s: ['Hardware', 'Diseño', 'Minería'] },
  { t: 'AcrediAI', h: 225, f: ['hack', 'web'], flag: 'prototipo',
    d: 'Prototipo de hackathon de junio de 2026.',
    s: ['IA', 'Web'],
    l: { Web: 'https://fabriciorcp.github.io/ACREDIAI/', Código: 'https://github.com/FabricioRCP/ACREDIAI' } },
  { t: 'Navidedica', h: 350, f: ['web'], flag: 'web',
    d: 'Sorpresas navideñas personalizadas para enviar por WhatsApp.',
    s: ['Web', 'JS'],
    l: { Web: 'https://navidad-dedicatorias.vercel.app', Código: 'https://github.com/FabricioRCP/navidad-dedicatorias' } },
  { t: 'Red de Transporte', h: 210, f: ['code'], flag: 'C++',
    d: 'Sistema de gestión de transporte público integrado en C++, hecho en grupo para Programación II.',
    s: ['C++', 'POO', 'Grafos'],
    l: { Web: 'https://red-integrada-lab18.vercel.app', Código: 'https://github.com/FabricioRCP/programacion-ii-utec-red-integrada' } },
  { t: 'Desatasca el Auto', h: 0, f: ['code'], flag: 'Python',
    d: 'Puzzle tipo Rush Hour en Python, hecho en grupo para Programación I.',
    s: ['Python', 'Juego'] },
  { t: 'EducaPro', h: 55, f: ['mobile'], flag: '2024',
    d: 'App educativa para leer libros clásicos sin derechos de autor e historias reales que inspiran. Uno de mis primeros proyectos con Flutter.',
    s: ['Flutter', 'Educación'],
    l: { Código: 'https://github.com/FabricioRCP/Web_EducaPro' } },
];
const grid = $('#projects');
const initials = t => t.split(/[\s-]+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
grid.innerHTML = PROJECTS.map((p, i) => `
  <article class="row reveal" data-i="${i}" data-f="${p.f.join(' ')}">
    <span class="row__n mono">${String(i + 1).padStart(2, '0')}</span>
    <h3 class="row__t">${p.t}</h3>
    <div class="row__d"><p>${p.d}</p>${p.l ? `<p class="row__l mono">${Object.entries(p.l).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${n} de ${p.t}">${n} ↗</a>`).join('')}</p>` : ''}</div>
    <div class="row__meta mono"><span class="row__flag">${p.flag}</span><span>${p.s.join(' · ')}</span></div>
  </article>`).join('');
// por JS y no con un atributo style: la CSP bloquea los estilos en línea
$$('.row', grid).forEach((el, i) => el.style.setProperty('--h', PROJECTS[i].h));
observeReveals();

$('#filters').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#filters button').forEach(x => x.classList.toggle('is-on', x === b));
  $$('.row').forEach(c => c.classList.toggle('is-hidden', b.dataset.f !== 'all' && !c.dataset.f.split(' ').includes(b.dataset.f)));
});

/* DISCA: cada piedra del logo se enciende con su disciplina */
$('#discaGrid').addEventListener('pointerover', e => {
  const k = e.target.closest('[data-p]')?.dataset.p;
  $$('#discaGrid [data-p]').forEach(x => x.classList.toggle('is-on', x.dataset.p === k));
});

/* vista previa flotante que sigue al cursor (solo desktop) */
if (fine) {
  const pv = document.createElement('div');
  pv.className = 'preview'; pv.setAttribute('aria-hidden', 'true');
  document.body.append(pv);
  let tx = 0, ty = 0, px = 0, py = 0, on = false;
  (function loop() {
    px += (tx - px) * .15; py += (ty - py) * .15;
    pv.style.transform = `translate(${px}px,${py}px) rotate(${(tx - px) * .04}deg)`;
    requestAnimationFrame(loop);
  })();
  grid.addEventListener('pointermove', e => {
    tx = e.clientX + 30; ty = e.clientY - 110;
    if (!on) { px = tx; py = ty; }
    const row = e.target.closest('.row');
    if (!row) return;
    if (pv.dataset.i !== row.dataset.i) {
      const p = PROJECTS[row.dataset.i];
      pv.dataset.i = row.dataset.i;
      pv.style.setProperty('--h', p.h);
      pv.innerHTML = `<b>${initials(p.t)}</b><span class="mono">${p.flag}</span><i class="mono">${p.s.join(' · ')}</i>`;
    }
    on = true; pv.classList.add('is-on');
  });
  grid.addEventListener('pointerleave', () => { on = false; pv.classList.remove('is-on'); });
}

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
  <span class="c">disca</span>       mi empresa
  <span class="c">quantum</span>     el hackathon de IBM
  <span class="c">hack</span>        ...
  <span class="c">social</span>      redes
  <span class="c">clear</span>       limpiar`,
    whoami: () => `<span class="w">Fabricio Ricapa</span> <span class="d">(aka Utechie)</span>
Ciberseguridad @ UTEC · 2do ciclo · miembro de CSH
CiberSecurity Dev | Flutter Developer
<span class="p">"Autodidacta: si no lo sé, lo aprendo."</span>`,
    skills: () => `<span class="c">[seguridad]</span>  kali · nmap · osint · metasploit · wireshark · forense ram · volatility 3 · privesc linux · PRET
<span class="c">[mobile]</span>     flutter · dart · firebase · clean architecture · figma
<span class="c">[web]</span>        js · three.js · supabase · webAR
<span class="c">[quantum]</span>    qiskit · grover adaptive search
<span class="c">[hardware]</span>   esp32 · esp32-cam · tinyml · flask
<span class="c">[code]</span>       python · c++ · matlab
<span class="c">[infra]</span>      windows server 2025`,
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
equipo: Quantum Action
proyecto: Q-Niño · Grover Adaptive Search sobre El Niño
<a class="c" href="https://q-nino.vercel.app" target="_blank" rel="noopener">q-nino.vercel.app</a>`,
    social: () => `linkedin   <a class="c" href="https://www.linkedin.com/in/fabricio-ricapa/" target="_blank" rel="noopener">/in/fabricio-ricapa</a>
github     <a class="c" href="https://github.com/FabricioRCP" target="_blank" rel="noopener">FabricioRCP</a>
instagram  <a class="c" href="https://www.instagram.com/fabricio_rcp/" target="_blank" rel="noopener">@fabricio_rcp</a>
medium     <a class="c" href="https://medium.com/@fabricioricapa" target="_blank" rel="noopener">@fabricioricapa</a>`,
    disca: () => `<span class="p">DISCA</span> · Datos, Ingeniería, Software, Ciberseguridad y Arquitectura
fundador: <span class="w">Fabricio Ricapa</span> · 18 demos en línea
<a class="c" href="https://disca-web.vercel.app" target="_blank" rel="noopener">disca-web.vercel.app</a>`,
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
    // hasOwn: sin esto, escribir "__proto__" o "constructor" rompe la terminal
    const fn = (Object.hasOwn(CMDS, cmd) && CMDS[cmd]) || (cmd.startsWith('sudo') && CMDS.sudo);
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
