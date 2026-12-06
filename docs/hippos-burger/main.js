/* Hippo's Burger · main.js */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = { carrao: '551126590333', mooca: '551123640558' };
  var UNI_NOME = { carrao: 'Vila Carrão', mooca: 'Mooca' };

  /* ---------- sem zoom no celular (iPhone ignora user-scalable) ---------- */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });

  /* ---------- abertura ---------- */
  var intro = $('#intro');
  function pronto() { document.body.classList.add('is-ready'); }
  function fecharIntro() {
    if (!intro || intro.hidden) { pronto(); return; }
    intro.classList.add('is-out');
    pronto();
    setTimeout(function () { intro.hidden = true; }, 520);
  }
  var viu = false;
  try { viu = sessionStorage.getItem('hippos-intro') === '1'; } catch (e) {}
  if (intro && !viu && !reduz) {
    intro.hidden = false;
    requestAnimationFrame(function () { intro.classList.add('is-on'); });
    try { sessionStorage.setItem('hippos-intro', '1'); } catch (e) {}
    setTimeout(fecharIntro, 2300);
    $('#introSkip').addEventListener('click', fecharIntro);
  } else {
    requestAnimationFrame(pronto);
  }

  /* ---------- header e menu ---------- */
  var hdr = $('#hdr');
  var menuBtn = $('#menuBtn');
  var menu = $('#menu');
  function setMenu(abrir) {
    menu.hidden = !abrir;
    menuBtn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('is-locked', abrir);
    hdr.classList.toggle('is-solid', abrir || window.scrollY > 30);
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!menu.hidden) setMenu(false); if (!comanda.hidden) fecharComanda(); }
  });

  /* ---------- horário (fuso de São Paulo) ---------- */
  // salão Vila Carrão: [abre, fecha] em minutos; 1440 = meia-noite
  var SALAO = { 0: [660, 1380], 1: [600, 1380], 2: [600, 1380], 3: [600, 1380], 4: [600, 1380], 5: [600, 1440], 6: [660, 1440] };
  function agoraSP() {
    var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { d: dias[o.weekday], m: parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10) };
  }
  function hhmm(m) { return m >= 1440 ? 'meia-noite' : Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : ''); }
  function status() {
    var t = agoraSP(); var h = SALAO[t.d];
    var salaoAberto = t.m >= h[0] && t.m < h[1];
    var delivAberto = t.m >= 660 || t.m < 240;
    var curto, longo;
    if (salaoAberto) { curto = 'Salão aberto até ' + hhmm(h[1]); longo = 'Salão aberto até ' + hhmm(h[1]); }
    else if (delivAberto) { curto = 'Delivery aberto até 4h'; longo = 'Delivery aberto até 4h'; }
    else { curto = 'Abre às ' + hhmm(h[0]); longo = 'Abre hoje às ' + hhmm(h[0]); }
    $$('[data-status]').forEach(function (el) { el.hidden = false; el.innerHTML = '<span class="dot' + (salaoAberto || delivAberto ? ' is-open' : '') + '"></span>' + curto; });
    $$('[data-status-long]').forEach(function (el) { el.textContent = longo + ' · Vila Carrão'; });
    $$('[data-status-dot]').forEach(function (el) { el.classList.toggle('is-open', salaoAberto || delivAberto); });
    var sc = $('[data-status-carrao]');
    if (sc) { sc.textContent = salaoAberto ? 'Salão aberto agora' : (delivAberto ? 'Só delivery agora' : 'Fechado agora'); sc.classList.toggle('is-open', salaoAberto || delivAberto); }
    var linhas = $$('.uni__horas div');
    var idx = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1, 6: 2, 0: 3 }[t.d];
    linhas.forEach(function (l, i) { l.classList.toggle('is-hoje', i === idx); });
  }
  status(); setInterval(status, 60000);

  /* ---------- WhatsApp simples ---------- */
  $$('[data-wa]').forEach(function (a) {
    a.href = 'https://wa.me/' + WA[a.getAttribute('data-wa')] + '?text=' + encodeURIComponent(a.getAttribute('data-msg') || '');
  });

  /* ---------- cardápio ---------- */
  var MENU = window.HIPPOS_MENU || [];
  var tabs = $('#tabs'), grade = $('#grade'), catDesc = $('#catDesc');
  function brl(v) { return 'R$ ' + v.toFixed(2).replace('.', ','); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var obsItem = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); obsItem.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px' }) : null;

  function variantes(it) {
    var v = [{ k: 'Lanche', p: it.p }];
    if (it.b) v.push({ k: 'Box', p: it.b });
    if (it.dp) v.push({ k: 'Duplo', p: it.dp });
    if (it.db) v.push({ k: 'Duplo Box', p: it.db });
    return v;
  }

  function cardItem(it, cat) {
    var vs = variantes(it);
    var el = document.createElement('article');
    el.className = 'item' + (it.i ? '' : ' item--sem-foto');
    var foto = it.i ? '<div class="item__foto"><picture><source srcset="img/menu/' + it.id + '.avif" type="image/avif"><img src="img/menu/' + it.id + '.webp" alt="' + esc(it.n) + '" width="560" height="560" loading="lazy" decoding="async"></picture></div>' : '';
    var ops = vs.length > 1 ? '<div class="opcoes" role="group" aria-label="Versão do ' + esc(it.n) + '">' + vs.map(function (v, i) {
      return '<button type="button" aria-pressed="' + (i === 0) + '" data-i="' + i + '">' + v.k + '</button>';
    }).join('') + '</div>' : '';
    el.innerHTML = foto + '<div class="item__corpo"><h3>' + esc(it.n) + '</h3>' + (it.d ? '<p>' + esc(it.d) + '</p>' : '') + ops +
      '<div class="item__base"><span class="item__preco"><small>' + (vs.length > 1 ? 'Lanche' : '&nbsp;') + '</small>' + brl(it.p) + '</span>' +
      '<button type="button" class="add" aria-label="Pôr ' + esc(it.n) + ' na comanda">+</button></div></div>';
    var sel = 0;
    var precoEl = $('.item__preco', el);
    $$('.opcoes button', el).forEach(function (b) {
      b.addEventListener('click', function () {
        sel = +b.getAttribute('data-i');
        $$('.opcoes button', el).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        precoEl.innerHTML = '<small>' + vs[sel].k + '</small>' + brl(vs[sel].p);
      });
    });
    var add = $('.add', el);
    add.addEventListener('click', function () {
      addComanda(it, vs[sel]);
      add.classList.add('is-ok'); add.textContent = '✓';
      setTimeout(function () { add.classList.remove('is-ok'); add.textContent = '+'; }, 900);
    });
    return el;
  }

  function mostrarCat(id, foco) {
    var cat = MENU.filter(function (c) { return c.id === id; })[0] || MENU[0];
    $$('.tab', tabs).forEach(function (t) {
      var on = t.getAttribute('data-cat') === cat.id;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      if (on && foco) t.focus();
      if (on) {
        var alvo = t.offsetLeft - (tabs.clientWidth - t.offsetWidth) / 2;
        if (tabs.scrollTo) tabs.scrollTo({ left: Math.max(0, alvo), behavior: reduz ? 'auto' : 'smooth' }); else tabs.scrollLeft = alvo;
      }
    });
    catDesc.textContent = cat.d || '';
    grade.innerHTML = '';
    cat.items.forEach(function (it, i) {
      var c = cardItem(it, cat);
      c.style.transitionDelay = Math.min(i, 8) * 40 + 'ms';
      grade.appendChild(c);
      if (obsItem && !reduz) obsItem.observe(c); else c.classList.add('is-in');
    });
  }
  if (MENU.length) {
    MENU.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tab'; b.setAttribute('role', 'tab');
      b.setAttribute('data-cat', c.id); b.textContent = c.n;
      b.addEventListener('click', function () {
        mostrarCat(c.id);
        var topo = $('#cardapio').getBoundingClientRect().top + window.scrollY;
        var tabsTop = tabs.getBoundingClientRect().top + window.scrollY - hdr.offsetHeight;
        if (window.scrollY > tabsTop) window.scrollTo({ top: tabsTop, behavior: reduz ? 'auto' : 'smooth' });
        void topo;
      });
      tabs.appendChild(b);
    });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var ts = $$('.tab', tabs); var i = ts.indexOf(document.activeElement);
      if (i < 0) return;
      var n = ts[(i + (e.key === 'ArrowRight' ? 1 : ts.length - 1)) % ts.length];
      mostrarCat(n.getAttribute('data-cat'), true);
    });
    mostrarCat(MENU[0].id);
  }

  /* ---------- comanda ---------- */
  var comanda = $('#comanda'), cBtn = $('#comandaBtn');
  var itens = [];
  try { itens = JSON.parse(sessionStorage.getItem('hippos-comanda') || '[]'); } catch (e) { itens = []; }
  function salvar() { try { sessionStorage.setItem('hippos-comanda', JSON.stringify(itens)); } catch (e) {} }
  function addComanda(it, v) {
    var key = it.id + '|' + v.k;
    var ja = itens.filter(function (x) { return x.key === key; })[0];
    if (ja) ja.q++; else itens.push({ key: key, n: it.n, v: v.k, p: v.p, q: 1 });
    salvar(); render();
    cBtn.classList.remove('is-pulse'); void cBtn.offsetWidth; cBtn.classList.add('is-pulse');
  }
  function total() { return itens.reduce(function (s, x) { return s + x.p * x.q; }, 0); }
  function msg() {
    var uni = ($('input[name=uni]:checked') || {}).value || 'carrao';
    var modo = ($('input[name=modo]:checked') || {}).value || 'Entrega';
    var nome = $('#cNome').value.trim(), end = $('#cEnd').value.trim(), obs = $('#cObs').value.trim();
    var l = ["Olá, Hippo's! Quero fazer um pedido pela unidade " + UNI_NOME[uni] + ':', ''];
    itens.forEach(function (x) { l.push(x.q + 'x ' + x.n + (x.v !== 'Lanche' ? ' (' + x.v + ')' : '') + ' · ' + brl(x.p * x.q)); });
    l.push('', 'Total dos itens: ' + brl(total()), modo + (modo === 'Entrega' && end ? ': ' + end : ''));
    if (nome) l.push('Nome: ' + nome);
    if (obs) l.push('Obs.: ' + obs);
    return { uni: uni, txt: l.join('\n') };
  }
  function atualizarLink() {
    var m = msg();
    var a = $('#comandaEnviar');
    a.href = 'https://wa.me/' + WA[m.uni] + '?text=' + encodeURIComponent(m.txt);
    a.setAttribute('aria-disabled', itens.length ? 'false' : 'true');
    $('#campoEnd').hidden = (($('input[name=modo]:checked') || {}).value === 'Retirada');
  }
  function render() {
    var qt = itens.reduce(function (s, x) { return s + x.q; }, 0);
    cBtn.hidden = qt === 0;
    $('#comandaQt').textContent = qt;
    $('#comandaTotal').textContent = brl(total());
    $('#comandaTotal2').textContent = brl(total());
    $('#comandaVazia').hidden = qt > 0;
    var ul = $('#comandaItens');
    ul.innerHTML = itens.map(function (x, i) {
      return '<li><span class="ci__nome">' + esc(x.n) + (x.v !== 'Lanche' ? '<small>' + esc(x.v) + '</small>' : '') + '</span><span class="ci__preco">' + brl(x.p * x.q) + '</span>' +
        '<span class="ci__qt"><button type="button" data-m="' + i + '" aria-label="Tirar um ' + esc(x.n) + '">−</button><span>' + x.q + '</span><button type="button" data-p="' + i + '" aria-label="Mais um ' + esc(x.n) + '">+</button></span></li>';
    }).join('');
    atualizarLink();
  }
  $('#comandaItens').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var i = +(b.getAttribute('data-m') || b.getAttribute('data-p'));
    if (b.hasAttribute('data-p')) itens[i].q++; else { itens[i].q--; if (itens[i].q <= 0) itens.splice(i, 1); }
    salvar(); render();
    if (!itens.length) $('.comanda__x').focus();
  });
  var ultimoFoco = null;
  function abrirComanda() {
    ultimoFoco = document.activeElement;
    comanda.hidden = false; cBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-locked');
    setTimeout(function () { $('.comanda__x').focus(); }, 50);
  }
  function fecharComanda() {
    comanda.hidden = true; cBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
    if (ultimoFoco) ultimoFoco.focus();
  }
  cBtn.addEventListener('click', abrirComanda);
  $$('[data-fechar]', comanda).forEach(function (b) { b.addEventListener('click', fecharComanda); });
  $$('input', comanda).forEach(function (i) { i.addEventListener('input', atualizarLink); i.addEventListener('change', atualizarLink); });
  comanda.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = $$('button,a[href],input', comanda).filter(function (x) { return !x.closest('[hidden]') && x.offsetParent !== null; });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  render();

  /* ---------- vídeos: só tocam na tela ---------- */
  var vids = $$('video[data-autoplay]');
  if ('IntersectionObserver' in window) {
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (v.preload === 'none') { v.preload = 'auto'; v.load(); }
          if (!reduz) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        } else if (!v.paused) v.pause();
      });
    }, { rootMargin: '120px 0px', threshold: 0.15 });
    vids.forEach(function (v) { vo.observe(v); });
  }

  /* ---------- contadores ---------- */
  function contar(el) {
    var alvo = parseFloat(el.getAttribute('data-count')), dec = +(el.getAttribute('data-dec') || 0);
    if (reduz) return;
    var t0 = null, dur = 1300;
    function passo(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur); k = 1 - Math.pow(1 - k, 3);
      var tx = (alvo * k).toFixed(dec).split('.');
      el.innerHTML = tx[0] + (tx[1] ? '<span class="virg">,</span>' + tx[1] : '');
      if (k < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { contar(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (el) { co.observe(el); });
  }

  /* ---------- manifesto palavra por palavra ---------- */
  var man = $('[data-words]');
  var palavras = [];
  if (man && !reduz) {
    man.innerHTML = man.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join(' ');
    palavras = $$('.w', man);
  }

  /* ---------- um loop de scroll só ---------- */
  var reels = $$('.reel[data-speed]');
  var desk = window.matchMedia('(min-width: 901px)');
  var tick = false;
  function onScroll() {
    tick = false;
    var y = window.scrollY, vh = window.innerHeight;
    hdr.classList.toggle('is-solid', y > 30 || !menu.hidden);
    if (!reduz && desk.matches) {
      reels.forEach(function (r) { r.style.transform = 'translate3d(0,' + (y * parseFloat(r.getAttribute('data-speed'))).toFixed(1) + 'px,0)'; });
    } else if (reels.length && reels[0].style.transform) {
      reels.forEach(function (r) { r.style.transform = ''; });
    }
    if (palavras.length) {
      var rc = man.getBoundingClientRect();
      var k = (vh * 0.85 - rc.top) / (rc.height + vh * 0.35);
      var n = Math.round(Math.max(0, Math.min(1, k)) * palavras.length);
      for (var i = 0; i < palavras.length; i++) palavras[i].classList.toggle('is-on', i < n);
    }
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal ---------- */
  if ('IntersectionObserver' in window && !reduz) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.open__card,.uni,.num,.sec-head,.open__head').forEach(function (el) { el.setAttribute('data-rv', ''); ro.observe(el); });
  }
})();
