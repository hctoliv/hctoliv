/* Alex Visagista: um único loop de rolagem em rAF, sem scroll-jacking no celular */
(function () {
  'use strict';
  var WA = '5511953573195';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  /* Celular sem zoom: o iOS ignora user-scalable=no, então bloqueia pinça e gestos aqui */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  var lastTouch = 0;
  document.addEventListener('touchend', function (e) {
    var now = Date.now();
    if (now - lastTouch < 300 && !e.target.closest('a,button,label,summary,input')) e.preventDefault();
    lastTouch = now;
  }, { passive: false });

  function waLink(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }

  /* WhatsApp com mensagem pronta */
  $$('[data-wa]').forEach(function (a) { a.href = waLink(a.getAttribute('data-wa')); });

  /* Ano no rodapé */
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
  try { seen = sessionStorage.getItem('alexIntro') === '1'; sessionStorage.setItem('alexIntro', '1'); } catch (e) { seen = true; }
  if (intro && !seen && !reduce) {
    intro.hidden = false;
    root.classList.add('is-locked');
    $$('.intro__word span', intro).forEach(function (s, i) { s.style.animationDelay = (0.9 + i * 0.045) + 's'; });
    var t = setTimeout(endIntro, 2500);
    $('#introSkip').addEventListener('click', function () { clearTimeout(t); endIntro(); });
    intro.addEventListener('click', function () { clearTimeout(t); endIntro(); });
    setTimeout(endIntro, 5000); /* trava de segurança */
  } else {
    requestAnimationFrame(ready);
  }

  /* ---------- Menu ---------- */
  var burger = $('#burger');
  var menu = $('#menu');
  function setMenu(open) {
    if (!menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('menu-open', open);
    root.classList.toggle('is-locked', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('is-open'); });
    } else {
      menu.classList.remove('is-open');
      setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 300);
    }
  }
  if (burger) burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });

  /* ---------- Reveals ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.reveal').forEach(function (el) { io.observe(el); });

    /* Vídeos: carregam e tocam só quando aparecem */
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) {
          var src = v.querySelector('source[data-src]');
          if (src) { src.src = src.getAttribute('data-src'); src.removeAttribute('data-src'); v.load(); }
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else { v.pause(); }
      });
    }, { threshold: 0.2 });
    $$('video').forEach(function (v) { v.muted = true; v.setAttribute('muted', ''); vio.observe(v); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Manifesto palavra por palavra ---------- */
  var mt = $('#manifestoText');
  var words = [];
  if (mt) {
    var gold = /^(essência|identidade\.|características)/i;
    mt.innerHTML = '';
    'Mais do que um corte ou uma cor, acredito em uma beleza que respeita sua essência, valoriza suas características e fortalece sua identidade.'.split(' ').forEach(function (w, i, arr) {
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
  var pinDist = 0, lastW = 0;
  function setupPin() {
    var w = window.innerWidth;
    if (w === lastW && trab.classList.contains('is-pinned') === (mqDesk.matches && !reduce)) return;
    lastW = w;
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
  if (trab && track) {
    setupPin();
    window.addEventListener('resize', setupPin);
    window.addEventListener('load', function () { lastW = 0; setupPin(); });
  }

  /* ---------- Loop de rolagem ---------- */
  var header = $('#header'), fab = $('#fab'), hero = $('.hero'), heroInner = $('.hero__inner'), heroVideo = $('.hero__video');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset || root.scrollTop;
    var vh = root.clientHeight;
    header.classList.toggle('is-solid', y > 24);
    if (fab) {
      fab.classList.toggle('is-on', y > vh * 0.7);
      var vis = $('#visite');
      fab.classList.toggle('is-away', !!vis && vis.getBoundingClientRect().top < vh * 0.6);
    }

    if (!reduce && hero) {
      var hh = hero.offsetHeight;
      if (y < hh) {
        var p = y / hh;
        heroInner.style.transform = 'translate3d(0,' + (p * 60).toFixed(1) + 'px,0)';
        heroInner.style.opacity = String(Math.max(0, 1 - p * 1.4).toFixed(3));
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
      var total = pin.offsetHeight - vh;
      var pp = total > 0 ? Math.min(1, Math.max(0, -pr.top / total)) : 0;
      track.style.transform = 'translate3d(' + (-pp * pinDist).toFixed(1) + 'px,0,0)';
    }
  }
  function requestTick() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick);
  onScroll();

  /* Dica de arrastar some depois do primeiro arrasto */
  if (track) track.addEventListener('scroll', function () { var h = $('#trabHint'); if (h && track.scrollLeft > 20) h.style.opacity = '0'; }, { passive: true });

  /* ---------- Antes e depois ---------- */
  var cmp = $('#compare'), range = $('#compareRange');
  if (cmp && range) {
    var setPos = function (v) { cmp.style.setProperty('--pos', v + '%'); };
    range.addEventListener('input', function () { setPos(range.value); });
    /* arrasto direto na foto, sem travar a rolagem vertical */
    var dragging = false, sx = 0, sy = 0, decided = false;
    var fromX = function (x) { var r = cmp.getBoundingClientRect(); var v = Math.min(100, Math.max(0, (x - r.left) / r.width * 100)); range.value = v; setPos(v); };
    cmp.addEventListener('pointerdown', function (e) { dragging = true; decided = e.pointerType === 'mouse'; sx = e.clientX; sy = e.clientY; if (decided) fromX(e.clientX); });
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
  }

  /* ---------- Leitura do rosto ---------- */
  var quiz = $('#quiz');
  var NAMES = { oval: 'Oval', redondo: 'Redondo', quadrado: 'Quadrado', retangular: 'Retangular', coracao: 'Coração', losango: 'Losango', 'nao-sei': 'Não sei ainda' };
  var HAIR = {
    oval: 'Rosto oval tem proporção equilibrada e aceita bem de laterais baixas a volume no topo. A escolha vem mais do seu estilo do que de correção.',
    redondo: 'No rosto redondo, altura no topo e laterais mais baixas alongam a face. Linhas retas e risca marcada trazem definição.',
    quadrado: 'Mandíbula forte é ponto a favor. Topo com textura e laterais limpas mantêm a força sem endurecer o rosto.',
    retangular: 'O rosto já é alongado, então pouco volume no topo. Laterais com um pouco mais de comprimento e franja leve equilibram.',
    coracao: 'Testa mais larga e queixo fino pedem um pouco de volume nas laterais e uma barba que preencha o queixo.',
    losango: 'Maçãs do rosto marcadas. Volume na testa e no queixo, com laterais não tão rentes, suavizam as linhas.',
    'nao-sei': 'Sem problema: a consultoria começa exatamente por aí. O Alex mede proporções, testa e mandíbula e te mostra o seu formato.'
  };
  var BEARD = {
    sem: 'Sem barba, o contorno do rosto aparece e o corte vira o protagonista.',
    curta: 'Barba curta desenhada define a mandíbula sem pesar.',
    cheia: 'Barba cheia pede desenho de bochecha e pescoço alinhado ao formato do rosto.'
  };
  var GOAL = {
    presenca: { t: 'Para transmitir mais presença, o foco é contraste e linhas bem definidas.', m: 'mais presença' },
    profissional: { t: 'Para uma imagem profissional, acabamento limpo e um visual fácil de manter na rotina.', m: 'uma imagem profissional' },
    leve: { t: 'Para um visual leve, textura natural e manutenção simples no dia a dia.', m: 'um visual leve' },
    mudanca: { t: 'Para mudar tudo, a consultoria completa mostra até onde dá para ir com segurança.', m: 'mudar tudo' }
  };
  var BEARD_MSG = { sem: 'sem barba', curta: 'barba curta', cheia: 'barba cheia' };
  function val(name) { var el = quiz.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function updateQuiz() {
    var r = val('rosto'), o = val('objetivo'), b = val('barba');
    $$('.face__shapes path').forEach(function (p) {
      var on = p.getAttribute('data-shape') === r;
      if (on && !p.classList.contains('on')) { p.classList.remove('on'); void p.getBoundingClientRect(); }
      p.classList.toggle('on', on);
    });
    $('#faceName').textContent = NAMES[r] || '';
    $('#resHair').textContent = HAIR[r] || '';
    $('#resBeard').textContent = BEARD[b] || '';
    $('#resGoal').textContent = GOAL[o] ? GOAL[o].t : '';
    var rosto = r === 'nao-sei' ? 'ainda não sei meu formato de rosto' : 'meu rosto é ' + NAMES[r].toLowerCase();
    var msg = 'Olá Alex! Fiz a leitura do rosto no site: ' + rosto + ', quero ' + (GOAL[o] ? GOAL[o].m : '') + ' e uso ' + (BEARD_MSG[b] || '') + '. Quero agendar minha consultoria.';
    $('#quizSend').href = waLink(msg);
  }
  if (quiz) {
    quiz.addEventListener('change', updateQuiz);
    quiz.addEventListener('submit', function (e) { e.preventDefault(); });
    updateQuiz();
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
  var HOURS = { 0: [480, 900], 1: null, 2: [480, 1320], 3: [480, 1320], 4: [480, 1320], 5: [480, 1320], 6: [480, 1320] };
  function fmt(m) { var h = Math.floor(m / 60), mm = m % 60; return h + 'h' + (mm ? String(mm).padStart(2, '0') : ''); }
  function updateStatus() {
    var st = $('#status'), tx = $('#statusText'); if (!st) return;
    var now = spNow(), h = HOURS[now.d];
    var open = !!h && now.m >= h[0] && now.m < h[1];
    st.classList.toggle('is-open', open); st.classList.toggle('is-closed', !open);
    if (open) { tx.textContent = 'Aberto agora · até ' + fmt(h[1]); }
    else {
      var d = now.d, label = '';
      if (h && now.m < h[0]) { label = 'hoje às ' + fmt(h[0]); }
      else {
        for (var i = 1; i <= 7; i++) { var nd = (d + i) % 7; if (HOURS[nd]) { label = (i === 1 ? 'amanhã' : ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][nd]) + ' às ' + fmt(HOURS[nd][0]); break; } }
      }
      tx.textContent = 'Fechado agora · abre ' + label;
    }
    $$('#hours li').forEach(function (li) { li.classList.remove('today'); });
    var key = now.d === 0 ? '0' : now.d === 1 ? '1' : '2';
    var li = $('#hours li[data-day="' + key + '"]'); if (li) li.classList.add('today');
  }
  updateStatus();
  setInterval(updateStatus, 60000);
})();
