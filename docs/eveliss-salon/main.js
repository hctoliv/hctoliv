(() => {
  'use strict';
  const WA = '5511930306161';
  const SAUDACAO = 'Olá, gostaria de viver uma experiência Eveliss.';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const waLink = txt => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(txt);

  /* ---------- WhatsApp ---------- */
  $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); });

  /* ---------- intro (uma vez por sessão; ?intro repete) ---------- */
  const intro = $('#intro');
  let seen = false;
  try { seen = sessionStorage.getItem('eveliss-intro') === '1'; } catch (e) {}
  if (location.search.includes('intro')) seen = false;
  const ready = () => root.classList.add('is-ready');
  if (!seen && !reduce) {
    root.classList.add('intro-on');
    const out = () => {
      if (intro.classList.contains('is-out')) return;
      intro.classList.add('is-out');
      setTimeout(ready, 300);
      setTimeout(() => root.classList.remove('intro-on'), 1200);
      try { sessionStorage.setItem('eveliss-intro', '1'); } catch (e) {}
    };
    setTimeout(out, 2300);
    intro.addEventListener('click', out);
    addEventListener('keydown', out, { once: true });
  } else {
    ready();
  }

  let lenis = null;
  /* ---------- menu ---------- */
  const burger = $('#burger');
  const fecha = () => { root.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menu'); if (lenis) lenis.start(); };
  burger.addEventListener('click', () => {
    const open = root.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    if (lenis) open ? lenis.stop() : lenis.start();
  });
  $$('#nav a').forEach(a => a.addEventListener('click', fecha));
  addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });

  /* ---------- rolagem suave ---------- */
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  } else if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }
  // âncoras internas (abas da tabela levam até a tabela)
  const tabAlvo = { cabelos: 'tab-cabelos', 'head-spa': 'tab-head-spa', tratamentos: 'tab-tratamentos' };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    let alvo = document.getElementById(id);
    if (tabAlvo[id]) { abreAba($('#' + tabAlvo[id])); alvo = $('#momento'); }
    if (id === 'unhas') alvo = $('#unhas');
    if (!alvo) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(alvo, { offset: -70 });
    else alvo.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---------- header ---------- */
  const hd = $('#hd');
  let lastY = 0;

  /* ---------- hero: o arco se abre ---------- */
  const hero = $('#hero') || $('.hero');
  const arch = $('#heroArch');
  const stick = $('.hero__stick');
  let VW = innerWidth, VH = stick.clientHeight;
  addEventListener('resize', () => { if (innerWidth !== VW || innerWidth > 900) { VW = innerWidth; VH = stick.clientHeight; } });
  function heroFrame() {
    if (reduce) { hero.style.setProperty('--copy', '1'); hero.classList.add('is-static'); return; }
    const r = hero.getBoundingClientRect();
    const total = Math.max(1, hero.offsetHeight - VH);
    const p = clamp(-r.top / total);
    const e = ease(clamp(p / 0.6));
    const vw = VW, vh = VH;
    const w0 = Math.min(vw < 600 ? vw * 0.68 : 420, vw * 0.7);
    const h0 = Math.min(vw < 600 ? vh * 0.6 : 640, vh * 0.72);
    const desk = vw > 900;
    const w1 = desk ? Math.min(vw * 0.5, vh * 0.95, 860) : vw;
    const w = w0 + (w1 - w0) * e;
    const h = h0 + (vh - h0) * e;
    const rad = (1 - e) * (w / 2) + (desk ? e * Math.min(w1 / 2, 300) : 0);
    const x1 = desk ? vw - w1 / 2 - Math.max(24, vw * 0.04) : vw / 2;
    arch.style.setProperty('--ax', (vw / 2 + (x1 - vw / 2) * e) + 'px');
    arch.style.setProperty('--ay', (desk ? vh / 2 + e * 0 : vh / 2) + 'px');
    arch.style.setProperty('--aw', w + 'px');
    arch.style.setProperty('--ah', h + 'px');
    arch.style.setProperty('--ar', `${rad}px ${rad}px ${(1 - e) * 4}px ${(1 - e) * 4}px`);
    arch.style.setProperty('--line', String(desk ? 1 : 1 - e));
    arch.style.setProperty('--veil', String(desk ? 0.35 - 0.2 * e : 0.35 + 0.65 * e));
    hero.style.setProperty('--vert', String(1 - e));
    hero.style.setProperty('--copy', String(clamp((p - 0.35) / 0.3)));
  }

  /* ---------- manifesto palavra por palavra ---------- */
  const man = $('#manifesto');
  const words = man.textContent.trim().split(/\s+/);
  man.textContent = '';
  words.forEach((w, i) => {
    const s = document.createElement('span');
    s.className = 'w';
    s.textContent = w;
    man.appendChild(s);
    if (i < words.length - 1) man.appendChild(document.createTextNode(' '));
  });
  const wEls = $$('.w', man);
  function manFrame() {
    const r = man.getBoundingClientRect();
    const p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35));
    const n = reduce ? wEls.length : Math.round(p * wEls.length);
    wEls.forEach((el, i) => el.classList.toggle('on', i < n));
  }

  /* ---------- tríptico com velocidades diferentes ---------- */
  const cols = $$('.trip__col');
  function tripFrame() {
    if (reduce || innerWidth < 600) return;
    cols.forEach(c => {
      const r = c.getBoundingClientRect();
      const off = (r.top + r.height / 2 - innerHeight / 2) * parseFloat(c.dataset.speed || 0);
      c.style.transform = `translateY(${off}px)`;
    });
  }

  /* ---------- loop único ---------- */
  let ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY;
    heroFrame();
    manFrame();
    tripFrame();
    hd.classList.toggle('is-solid', y > innerHeight * 1.2);
    hd.classList.toggle('is-hidden', innerWidth > 900 && y > lastY + 2 && y > innerHeight * 1.6 && !root.classList.contains('menu-open'));
    if (y < lastY - 2) hd.classList.remove('is-hidden');
    root.classList.toggle('show-wa', y > innerHeight * 1.5);
    lastY = y;
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();

  /* ---------- head spa: trilho horizontal preso (desktop) ---------- */
  if (!reduce && window.gsap && window.ScrollTrigger) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', () => {
      const track = $('#spaTrack');
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      const tw = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '#rituais', pin: '.spa__pin', start: 'top top', end: () => '+=' + dist(), scrub: 0.6, invalidateOnRefresh: true }
      });
      return () => tw.kill();
    });
    addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal]').forEach(el => io.observe(el));

  /* ---------- vídeos só tocam na tela ---------- */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; const p = v.play(); if (p) p.catch(() => {}); }
    else v.pause();
  }), { threshold: 0.15 });
  $$('video').forEach(v => vio.observe(v));

  /* ---------- números ---------- */
  const nio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    nio.unobserve(e.target);
    const el = e.target, alvo = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suf || '';
    const fmt = v => v.toFixed(dec).replace('.', ',') + suf;
    if (reduce) { el.textContent = fmt(alvo); return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => {
      const k = ease(clamp((t - t0) / dur));
      el.textContent = fmt(alvo * k);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => nio.observe(el));

  /* ---------- tabela: abas ---------- */
  const tabs = $$('.tabs [role="tab"]');
  function abreAba(t) {
    tabs.forEach(b => {
      const on = b === t;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      $('#' + b.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => abreAba(t));
    t.addEventListener('keydown', e => {
      const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!k) return;
      const n = tabs[(i + k + tabs.length) % tabs.length];
      abreAba(n); n.focus();
    });
  });

  /* ---------- comanda → WhatsApp ---------- */
  const escolhidos = new Map();
  const lista = $('#comandaList'), vazio = $('#comandaEmpty'), enviar = $('#comandaSend'), comanda = $('#comanda');
  $$('.svc').forEach(ul => {
    const cat = ul.dataset.cat;
    $$('button', ul).forEach(b => {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        const nome = b.textContent.trim();
        const chave = cat + '|' + nome;
        const on = !escolhidos.has(chave);
        if (on) escolhidos.set(chave, { cat, nome }); else escolhidos.delete(chave);
        b.setAttribute('aria-pressed', String(on));
        desenha();
        comanda.classList.remove('pulse'); void comanda.offsetWidth; comanda.classList.add('pulse');
      });
    });
  });
  function mensagem() {
    const periodo = ($('input[name="periodo"]:checked') || {}).value || 'manhã';
    if (!escolhidos.size) return SAUDACAO + ' Vim pelo site e quero agendar, de preferência pela ' + periodo + '.';
    const itens = [...escolhidos.values()].map(i => '• ' + i.nome + ' (' + i.cat + ')').join('\n');
    return SAUDACAO + '\nMontei meu momento no site:\n' + itens + '\nMelhor período: ' + periodo + '.\nPode me passar valores e horários?';
  }
  function desenha() {
    lista.textContent = '';
    escolhidos.forEach(i => {
      const li = document.createElement('li');
      li.textContent = i.nome + ' ';
      const sm = document.createElement('small');
      sm.textContent = i.cat;
      li.appendChild(sm);
      lista.appendChild(li);
    });
    vazio.hidden = escolhidos.size > 0;
    $('#comandaBarN').textContent = escolhidos.size;
    barra();
    enviar.textContent = escolhidos.size ? `Enviar ${escolhidos.size} ${escolhidos.size > 1 ? 'serviços' : 'serviço'} pelo WhatsApp` : 'Enviar pelo WhatsApp';
    enviar.href = waLink(mensagem());
  }
  const bar = $('#comandaBar');
  let comandaVisivel = false, naTabela = false;
  function barra() { bar.classList.toggle('on', escolhidos.size > 0 && naTabela && !comandaVisivel); }
  new IntersectionObserver(es => { comandaVisivel = es[0].isIntersecting; barra(); }, { threshold: 0.25 }).observe(comanda);
  new IntersectionObserver(es => { naTabela = es[0].isIntersecting; barra(); }).observe($('#momento'));
  bar.addEventListener('click', () => { if (lenis) lenis.scrollTo(comanda, { offset: -90 }); else comanda.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  $$('input[name="periodo"]').forEach(r => r.addEventListener('change', desenha));
  $('#comandaClear').addEventListener('click', () => {
    escolhidos.clear();
    $$('.svc button').forEach(b => b.setAttribute('aria-pressed', 'false'));
    desenha();
  });
  desenha();

  /* ---------- aberto agora (São Paulo) ---------- */
  const status = $('#status');
  function abertoAgora() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const dia = get('weekday');
    const min = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
    const horario = { Mon: [600, 1320], Tue: [540, 1320], Wed: [540, 1320], Thu: [540, 1320], Fri: [540, 1320], Sat: [540, 1320] }[dia];
    const aberto = !!horario && min >= horario[0] && min < horario[1];
    status.classList.toggle('aberto', aberto);
    status.classList.toggle('fechado', !aberto);
    status.textContent = aberto ? 'Aberto agora · fecha às 22h' : 'Fechado agora';
  }
  abertoAgora();
  setInterval(abertoAgora, 60000);

  /* ---------- mapa só perto da tela ---------- */
  const mapa = $('#mapa');
  const mio = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return;
    mio.disconnect();
    const f = document.createElement('iframe');
    f.src = mapa.dataset.src;
    f.title = 'Mapa: Eveliss Salon, Rua Platina, 1000, Tatuapé';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    mapa.appendChild(f);
  }, { rootMargin: '400px' });
  mio.observe(mapa);

  $('#ano').textContent = new Date().getFullYear();
})();
