/* Brothers Tattoo: um único loop de rolagem em rAF, sem scroll-jacking no celular */
(function () {
  'use strict';
  var WA = '5511930168560';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  /* Celular sem zoom: o iOS ignora user-scalable=no, então bloqueia pinça e toque duplo aqui */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  var lastTouch = 0;
  document.addEventListener('touchend', function (e) {
    var now = Date.now();
    if (now - lastTouch < 300 && !e.target.closest('a,button,label,summary,input,textarea')) e.preventDefault();
    lastTouch = now;
  }, { passive: false });

  function waLink(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }
  $$('[data-wa]').forEach(function (a) { a.href = waLink(a.getAttribute('data-wa')); });
  var ano = $('#ano'); if (ano) ano.textContent = String(new Date().getFullYear());

  /* ---------- Intro (uma vez por sessão, pulável) ---------- */
  var intro = $('#intro');
  function ready() { document.body.classList.add('is-ready'); }
  function endIntro() {
    if (!intro || intro.hidden) { ready(); return; }
    intro.classList.add('is-out');
    root.classList.remove('is-locked');
    ready();
    setTimeout(function () { intro.hidden = true; }, 750);
  }
  var seen = false;
  try { seen = sessionStorage.getItem('btIntro') === '1'; sessionStorage.setItem('btIntro', '1'); } catch (e) { seen = true; }
  if (intro && !seen && !reduce) {
    intro.hidden = false;
    root.classList.add('is-locked');
    var t = setTimeout(endIntro, 2700);
    $('#introSkip').addEventListener('click', function () { clearTimeout(t); endIntro(); });
    intro.addEventListener('click', function () { clearTimeout(t); endIntro(); });
    setTimeout(endIntro, 5000);
  } else {
    requestAnimationFrame(ready);
  }

  /* ---------- Menu ---------- */
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('menu-open', open);
    root.classList.toggle('is-locked', open);
    if (open) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('is-open'); }); }
    else { menu.classList.remove('is-open'); setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 300); }
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });

  /* ---------- Reveals, contadores e vídeos ---------- */
  function countUp(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (reduce || el.hasAttribute('data-plain')) { el.textContent = String(end); return; }
    var start = null, dur = 1400;
    (function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
    requestAnimationFrame(function step2(ts) { if (!start) start = ts; });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        $$('[data-count]', en.target).forEach(countUp);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.reveal').forEach(function (el) { io.observe(el); });

    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) {
          var src = v.querySelector('source[data-src]');
          if (src) { src.src = src.getAttribute('data-src'); src.removeAttribute('data-src'); v.load(); }
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else { v.pause(); }
      });
    }, { threshold: 0.15 });
    $$('video').forEach(function (v) { v.muted = true; v.setAttribute('muted', ''); vio.observe(v); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Manifesto palavra por palavra ---------- */
  var mt = $('#manifestoText'), words = [];
  if (mt) {
    var gold = /^(Excelência|valer|minuto\.)$/;
    var txt = mt.textContent.trim();
    mt.innerHTML = '';
    txt.split(' ').forEach(function (w, i, arr) {
      var s = document.createElement('span');
      s.className = 'w' + (gold.test(w) ? ' gold' : '');
      s.textContent = w;
      mt.appendChild(s);
      if (i < arr.length - 1) mt.appendChild(document.createTextNode(' '));
      words.push(s);
    });
    if (reduce) words.forEach(function (w) { w.classList.add('on'); });
  }

  /* ---------- Galeria presa (só desktop) ---------- */
  var trab = $('#trabalhos'), pin = $('#trabPin'), track = $('#track');
  var mqDesk = window.matchMedia('(min-width: 1024px)');
  var pinDist = 0;
  function setupPin() {
    if (mqDesk.matches && !reduce) {
      trab.classList.add('is-pinned');
      track.style.transform = '';
      pinDist = Math.max(0, track.scrollWidth - window.innerWidth);
      trab.style.setProperty('--pin-h', (window.innerHeight + pinDist) + 'px');
    } else {
      trab.classList.remove('is-pinned');
      trab.style.removeProperty('--pin-h');
      track.style.transform = '';
      pinDist = 0;
    }
  }
  var lastW = window.innerWidth;
  setupPin();
  window.addEventListener('resize', function () { if (window.innerWidth !== lastW) { lastW = window.innerWidth; setupPin(); } });
  window.addEventListener('load', setupPin);
  $$('img', track).forEach(function (im) { if (!im.complete) im.addEventListener('load', function () { if (pinDist) setupPin(); }); });
  track.addEventListener('scroll', function () { var h = $('#trabHint'); if (h && track.scrollLeft > 20) h.style.opacity = '0'; }, { passive: true });

  /* ---------- Loop de rolagem ---------- */
  var header = $('#header'), fab = $('#fab'), hero = $('.hero'), heroInner = $('.hero__inner'), heroVideo = $('.hero__video');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset || root.scrollTop;
    var vh = root.clientHeight;
    header.classList.toggle('is-solid', y > 24);
    fab.classList.toggle('is-on', y > vh * 0.7);
    var vis = $('#visite');
    fab.classList.toggle('is-away', vis.getBoundingClientRect().top < vh * 0.6);

    if (!reduce && hero) {
      var hh = hero.offsetHeight;
      if (y < hh) {
        var p = y / hh;
        heroInner.style.transform = 'translate3d(0,' + (p * 60).toFixed(1) + 'px,0)';
        heroInner.style.opacity = String(Math.max(0, 1 - p * 1.3).toFixed(3));
        heroVideo.style.transform = 'scale(' + (1.04 + p * 0.08).toFixed(4) + ')';
      }
    }

    if (words.length && !reduce) {
      var r = mt.getBoundingClientRect();
      var prog = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
      prog = Math.min(1, Math.max(0, prog));
      var n = Math.round(prog * words.length);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < n);
    }

    if (pinDist > 0) {
      var pr = pin.getBoundingClientRect();
      var total = trab.offsetHeight - vh;
      var pp = total > 0 ? Math.min(1, Math.max(0, -trab.getBoundingClientRect().top / total)) : 0;
      track.style.transform = 'translate3d(' + (-pp * pinDist).toFixed(1) + 'px,0,0)';
    }
  }
  function requestTick() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick);
  onScroll();

  /* ---------- Estêncil x pele: arrasta a agulha ---------- */
  var cmp = $('#compare'), range = $('#compareRange');
  if (cmp && range) {
    var setPos = function (v) { cmp.style.setProperty('--pos', v + '%'); };
    setPos(range.value);
    range.addEventListener('input', function () { setPos(range.value); });
    var dragging = false, sx = 0, sy = 0, decided = false, touched = false;
    var fromX = function (x) { var r = cmp.getBoundingClientRect(); var v = Math.min(100, Math.max(0, (x - r.left) / r.width * 100)); range.value = v; setPos(v); };
    cmp.addEventListener('pointerdown', function (e) { touched = true; dragging = true; decided = e.pointerType === 'mouse'; sx = e.clientX; sy = e.clientY; if (decided) fromX(e.clientX); });
    cmp.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      if (!decided) {
        var dx = Math.abs(e.clientX - sx), dy = Math.abs(e.clientY - sy);
        if (dx < 6 && dy < 6) return;
        decided = true;
        if (dy > dx) { dragging = false; return; }
      }
      fromX(e.clientX);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { cmp.addEventListener(ev, function () { dragging = false; }); });
    cmp.addEventListener('click', function (e) { if (e.target === range) return; });
    cmp.setAttribute('tabindex', '-1');
    range.style.pointerEvents = 'none';
    /* passada automática da agulha quando aparece na tela */
    if (!reduce && 'IntersectionObserver' in window) {
      var sweepIO = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        sweepIO.disconnect();
        var t0 = null, from = 92, to = 38, dur = 2200;
        (function sweep(ts) {
          if (touched) return;
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / dur), e2 = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          var v = from + (to - from) * e2; range.value = v; setPos(v);
          if (p < 1) requestAnimationFrame(sweep);
        })(performance.now());
      }, { threshold: 0.5 });
      setPos(92); range.value = 92;
      sweepIO.observe(cmp);
    }
  }

  /* ---------- Orçamento: ficha que vira mensagem ---------- */
  var form = $('#orcForm');
  var NOTAS = {
    'Realismo': 'Realismo pede tempo pra sombra e a hora do branco. Fotos de referência ajudam muito.',
    'Colorido': 'Cor bem saturada precisa de espaço: quanto maior, mais detalhe cabe.',
    'Fine Line': 'Traço fino fica lindo pequeno: palavras, ramos, datas e assinaturas.',
    'Maori': 'O grafismo é desenhado acompanhando o músculo, do ombro às costas.',
    'Old School': 'Linha grossa e cor chapada, feita pra durar.',
    'Ainda não sei': 'Sem problema. Conte a ideia que a equipe indica o estilo e o artista certo.'
  };
  function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function updateOrc() {
    var est = val('estilo'), loc = val('local'), prim = val('primeira');
    var tam = parseInt($('#tam').value, 10);
    var tamTxt = tam >= 40 ? tam + ' cm (fechamento)' : tam + ' cm';
    $('#tamOut').textContent = tam + ' cm';
    $('#tam').style.setProperty('--fill', ((tam - 3) / 57 * 100).toFixed(1) + '%');
    $('#fEstilo').textContent = est;
    $('#fLocal').textContent = cap(loc);
    $('#fTam').textContent = tamTxt;
    $('#fPrim').textContent = prim === 'sim' ? 'Sim, a primeira' : 'Já tenho outras';
    $('#fNota').textContent = NOTAS[est] || '';
    var ideia = $('#ideia').value.trim();
    var msg = 'Olá, Brothers Tattoo! Montei minha ficha no site:\n' +
      '• Estilo: ' + est + '\n' +
      '• Lugar: ' + loc + '\n' +
      '• Tamanho: ' + tamTxt + '\n' +
      '• ' + (prim === 'sim' ? 'É a minha primeira tatuagem' : 'Já tenho outras tatuagens') +
      (ideia ? '\n• Ideia: ' + ideia : '') +
      '\nPode me passar o orçamento?';
    $('#orcSend').href = waLink(msg);
  }
  if (form) {
    form.addEventListener('change', updateOrc);
    form.addEventListener('input', updateOrc);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    updateOrc();
  }

  /* ---------- Aberto agora (fuso de São Paulo) ---------- */
  function spNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { d: days[o.weekday], m: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  var HOURS = { 0: [600, 1080], 1: [600, 1320], 2: [600, 1320], 3: [600, 1320], 4: [600, 1320], 5: [600, 1320], 6: [600, 1080] };
  function fmt(m) { var h = Math.floor(m / 60), mm = m % 60; return h + 'h' + (mm ? String(mm).padStart(2, '0') : ''); }
  function updateStatus() {
    var st = $('#status'), tx = $('#statusText');
    var now = spNow(), h = HOURS[now.d];
    var open = !!h && now.m >= h[0] && now.m < h[1];
    st.classList.toggle('is-open', open); st.classList.toggle('is-closed', !open);
    if (open) { tx.textContent = 'Aberto agora · até ' + fmt(h[1]); }
    else {
      var label = '';
      if (h && now.m < h[0]) label = 'hoje às ' + fmt(h[0]);
      else { var nd = (now.d + 1) % 7; label = 'amanhã às ' + fmt(HOURS[nd][0]); }
      tx.textContent = 'Fechado agora · abre ' + label;
    }
    $$('#hours li').forEach(function (li) { li.classList.remove('today'); });
    var li = $('#hours li[data-day="' + (now.d === 0 || now.d === 6 ? 'e' : 'w') + '"]'); if (li) li.classList.add('today');
  }
  updateStatus();
  setInterval(updateStatus, 60000);
})();
