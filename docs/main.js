(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const WA = '5511983094478';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Celular sem zoom: bloqueia pinça no Safari (o resto fica com touch-action no CSS)
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t =>
    document.addEventListener(t, e => e.preventDefault(), { passive: false }));

  // WhatsApp com mensagem pronta
  const waLink = msg => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); });

  // Confirmação de 18+ (uma vez por sessão)
  const gate = $('#gate');
  let ok = false;
  try { ok = sessionStorage.getItem('fda18') === '1'; } catch (e) {}
  if (new URLSearchParams(location.search).has('previa')) ok = true;
  const start = () => document.body.classList.add('started');
  if (ok) start();
  else {
    gate.hidden = false;
    document.body.classList.add('locked');
    $('#gate-yes').focus({ preventScroll: true });
  }
  $('#gate-yes').addEventListener('click', e => {
    try { sessionStorage.setItem('fda18', '1'); } catch (err) {}
    burst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, 60);
    gate.classList.add('is-out');
    document.body.classList.remove('locked');
    start();
    setTimeout(() => { gate.hidden = true; }, 1000);
  });

  // Menu do celular
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.hidden = !open;
    document.body.classList.toggle('locked', open);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
  addEventListener('resize', () => { if (innerWidth > 960 && !menu.hidden) setMenu(false); });

  // Revelar ao entrar na tela
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));

  // Mapa só perto da tela
  const map = $('#map');
  const mio = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return;
    const f = document.createElement('iframe');
    f.title = 'Mapa: Rua Joel Jorge de Melo, 749, Vila Mariana, São Paulo';
    f.src = map.dataset.src;
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    map.appendChild(f);
    mio.disconnect();
  }, { rootMargin: '400px 0px' });
  mio.observe(map);

  // Manifesto palavra por palavra
  const man = $('#words');
  const gold = ['tempo', 'seu.'];
  man.innerHTML = man.textContent.trim().split(/\s+/).map(w =>
    `<span class="w${gold.includes(w) ? ' gold' : ''}">${w}</span>`).join(' ');
  const words = $$('.w', man);

  // Montador de reserva → WhatsApp
  const form = $('#res'), msg = $('#msg'), send = $('#send');
  const build = () => {
    const d = new FormData(form);
    const txt = `Olá! Vi o site e queria agendar uma massagem n${d.get('amb').slice(0,1)} ${d.get('amb').slice(2)}, ${d.get('dia')} ${d.get('per')}.`;
    if (msg.textContent !== txt) {
      msg.textContent = txt;
      msg.classList.remove('flash'); void msg.offsetWidth; msg.classList.add('flash');
    }
    send.href = waLink(txt);
  };
  form.addEventListener('change', build);
  form.addEventListener('submit', e => e.preventDefault());
  build();

  // ——— Fada: luz dourada que segue o cursor ———
  const cv = $('#fairy'), cx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const parts = [];
  const fairy = { x: -100, y: -100, tx: -100, ty: -100, on: false };
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    steamSize();
  };
  function spark(x, y, spread = 6, speed = .6) {
    parts.push({
      x: x + (Math.random() - .5) * spread, y: y + (Math.random() - .5) * spread,
      vx: (Math.random() - .5) * speed, vy: (Math.random() - .2) * speed + .15,
      r: Math.random() * 1.6 + .4, life: 1, d: Math.random() * .012 + .01
    });
  }
  function burst(x, y, n) {
    if (reduce) return;
    for (let i = 0; i < n; i++) spark(x, y, 30, 3.2);
    wake();
  }
  const hero = $('#inicio');
  if (fine && !reduce) {
    addEventListener('pointermove', e => {
      fairy.tx = e.clientX; fairy.ty = e.clientY;
      if (!fairy.on) { fairy.x = e.clientX; fairy.y = e.clientY; fairy.on = true; }
      wake();
    }, { passive: true });
    document.addEventListener('pointerleave', () => { fairy.on = false; });
  }
  if (!fine && !reduce) {
    addEventListener('touchstart', e => {
      const t = e.touches[0];
      for (let i = 0; i < 8; i++) spark(t.clientX, t.clientY, 18, 1.4);
      wake();
    }, { passive: true });
  }

  // ——— Vapor da hidro ———
  const st = $('#steam'), sx = st.getContext('2d');
  let SW = 0, SH = 0, steamOn = false;
  const puffs = Array.from({ length: 18 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * .25 + .15, v: Math.random() * .0006 + .0003, a: Math.random() * Math.PI * 2 }));
  function steamSize() {
    const r = st.getBoundingClientRect();
    SW = r.width; SH = r.height;
    st.width = Math.round(SW * .5); st.height = Math.round(SH * .5);
  }
  new IntersectionObserver(es => { steamOn = es[0].isIntersecting; if (steamOn) wake(); }).observe(st);

  // ——— Um só loop: rolagem, fada e vapor ———
  const top = $('#top'), wa = $('.wa');
  const caps = $$('.cap'), hidro = $('#hidro');
  let running = false, lastY = -1;

  function scrollWork() {
    const y = scrollY, vh = innerHeight;
    top.classList.toggle('is-solid', y > 40);
    wa.classList.toggle('is-on', y > vh * .7);
    if (reduce) return;

    const r = man.getBoundingClientRect();
    const p = clamp((vh * .82 - r.top) / (r.height + vh * .3));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));

    caps.forEach(c => {
      const b = c.getBoundingClientRect();
      if (b.bottom < -50 || b.top > vh + 50) return;
      const q = clamp((vh - b.top) / (vh * .75));
      c.style.setProperty('--p', q.toFixed(3));
    });
    const hb = hidro.getBoundingClientRect();
    if (hb.bottom > 0 && hb.top < vh) hidro.style.setProperty('--p', clamp((vh - hb.top) / (vh + hb.height)).toFixed(3));
  }

  function loop(t) {
    let busy = false;
    if (scrollY !== lastY) { lastY = scrollY; scrollWork(); }

    cx.clearRect(0, 0, W, H);
    if (fairy.on) {
      fairy.x += (fairy.tx - fairy.x) * .14;
      fairy.y += (fairy.ty - fairy.y) * .14;
      const moving = Math.abs(fairy.tx - fairy.x) + Math.abs(fairy.ty - fairy.y) > .5;
      if (moving) { spark(fairy.x, fairy.y); busy = true; }
      const g = cx.createRadialGradient(fairy.x, fairy.y, 0, fairy.x, fairy.y, 22);
      g.addColorStop(0, 'rgba(255,240,190,.95)');
      g.addColorStop(.25, 'rgba(230,205,130,.45)');
      g.addColorStop(1, 'rgba(201,180,106,0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(fairy.x, fairy.y, 22, 0, 7); cx.fill();
      // luz da porta acompanha a fada enquanto o topo está na tela
      const hb = hero.getBoundingClientRect();
      if (hb.bottom > 0) {
        hero.style.setProperty('--lx', ((fairy.x - hb.left) / hb.width * 100).toFixed(2) + '%');
        hero.style.setProperty('--ly', ((fairy.y - hb.top) / hb.height * 100).toFixed(2) + '%');
      }
      if (moving) busy = true;
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const s = parts[i];
      s.x += s.vx; s.y += s.vy; s.vy += .01; s.life -= s.d;
      if (s.life <= 0) { parts.splice(i, 1); continue; }
      cx.globalAlpha = s.life;
      cx.fillStyle = s.life > .6 ? '#fff3c8' : '#d8c27a';
      const q = s.r * (0.9 + s.life) * 1.3; cx.beginPath(); cx.moveTo(s.x, s.y - q); cx.lineTo(s.x + q * .6, s.y); cx.lineTo(s.x, s.y + q); cx.lineTo(s.x - q * .6, s.y); cx.closePath(); cx.fill();
    }
    cx.globalAlpha = 1;
    if (parts.length) busy = true;

    if (steamOn && !reduce) {
      const w = st.width, h = st.height;
      sx.clearRect(0, 0, w, h);
      puffs.forEach(pf => {
        pf.y -= pf.v * 16; pf.a += .004;
        if (pf.y < -pf.r) { pf.y = 1 + pf.r; pf.x = Math.random(); }
        const x = (pf.x + Math.sin(pf.a) * .04) * w, y = pf.y * h, rr = pf.r * Math.max(w, h) * .5;
        const g = sx.createRadialGradient(x, y, 0, x, y, rr);
        const alpha = .10 * Math.sin(clamp(pf.y) * Math.PI);
        g.addColorStop(0, `rgba(245,232,205,${alpha.toFixed(3)})`);
        g.addColorStop(1, 'rgba(245,232,205,0)');
        sx.fillStyle = g; sx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      });
      busy = true;
    }

    if (busy) requestAnimationFrame(loop);
    else running = false;
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(loop); } }

  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => { size(); lastY = -1; wake(); });
  size();
  scrollWork();
  wake();
})();
