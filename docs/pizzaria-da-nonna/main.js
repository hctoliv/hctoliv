/* Pizzaria Da Nonna · main.js */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- contato (Google Maps e bio do Instagram, 06/12/2026) ---------- */
  var WA = '5511947968886';

  /* ---------- sabores (nomes tirados das fotos e legendas do Instagram; cardápio completo pendente do cliente) ----------
     c = coberturas desenhadas na pizza: tomate, manjericao, azeitona, pepperoni, pimentao, bacon, milho, batata, catupiry, morango, chocolate, cheddar */
  var SABORES = [
    { id: 'mucarela', n: 'Muçarela com tomate', d: 'Muçarela gratinada até dourar, rodelas de tomate e azeitona verde.', f: 'sabor-mussarela', w: 480, h: 600, tag: 'Queijo que puxa', c: ['tomate', 'azeitona'] },
    { id: 'marguerita', n: 'Marguerita', d: 'Molho de tomate, muçarela, tomate e manjericão fresco.', f: 'sabor-marguerita', w: 360, h: 450, tag: 'A clássica', c: ['tomate', 'manjericao'] },
    { id: 'pepperoni', n: 'Pepperoni com pimentão', d: 'Muçarela, pepperoni e pimentão verde em rodela.', f: 'sabor-pepperoni', w: 480, h: 600, c: ['pepperoni', 'pimentao'] },
    { id: 'cheddar', n: 'Cheddar com bacon', d: 'Cheddar cremoso por cima, bacon e azeitona.', f: 'sabor-cheddar', w: 360, h: 450, c: ['cheddar', 'bacon', 'azeitona'] },
    { id: 'batata', n: 'Batata palha', d: 'Muçarela, batata palha e fios de catupiry em xadrez.', f: 'sabor-batata', w: 360, h: 450, c: ['batata', 'catupiry'] },
    { id: 'milho', n: 'Milho com bacon', d: 'Muçarela, milho e bacon, saindo do forno a lenha.', f: 'sabor-milho', w: 480, h: 600, c: ['milho', 'bacon'] },
    { id: 'chocolate', n: 'Chocolate com morango', d: 'Chocolate, morango em pétala e fios de leite condensado.', f: 'sabor-chocolate', w: 480, h: 600, tag: 'Doce', c: ['chocolate', 'morango'] }
  ];
  var porId = {};
  SABORES.forEach(function (s) { porId[s.id] = s; });

  function waLink(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }

  /* ---------- sem zoom no celular (iPhone ignora user-scalable) ---------- */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });

  /* ---------- abertura: a caixa abre ---------- */
  var intro = $('#intro');
  function pronto() { document.body.classList.add('is-ready'); }
  function fecharIntro() {
    if (!intro || intro.hidden) { pronto(); return; }
    intro.classList.add('is-out');
    pronto();
    setTimeout(function () { intro.hidden = true; }, 520);
  }
  var viu = false;
  try { viu = sessionStorage.getItem('nonna-intro') === '1'; } catch (e) {}
  if (intro && !viu && !reduz) {
    intro.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { intro.classList.add('is-on'); }); });
    try { sessionStorage.setItem('nonna-intro', '1'); } catch (e) {}
    setTimeout(fecharIntro, 2500);
    $('#introSkip').addEventListener('click', fecharIntro);
  } else {
    requestAnimationFrame(pronto);
  }

  /* ---------- header e menu ---------- */
  var hdr = $('#hdr'), menuBtn = $('#menuBtn'), menu = $('#menu'), flut = $('.wa-flut');
  function setMenu(abrir) {
    menu.hidden = !abrir;
    menuBtn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('is-locked', abrir);
    hdr.classList.toggle('is-solid', abrir || window.scrollY > 30);
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (menu.hidden) hdr.classList.toggle('is-solid', y > 30);
    flut.classList.toggle('is-on', y > window.innerHeight * 0.7);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- links de WhatsApp ---------- */
  $$('[data-wa]').forEach(function (a) { a.href = waLink(a.getAttribute('data-wa')); });

  /* ---------- aberto agora (fuso de São Paulo) ---------- */
  // dom a qui 18:00 às 23:15; sex e sáb 10:30 às 24:00
  var HORAS = { 0: [1080, 1395], 1: [1080, 1395], 2: [1080, 1395], 3: [1080, 1395], 4: [1080, 1395], 5: [630, 1440], 6: [630, 1440] };
  function hm(min) { var h = Math.floor(min / 60), m = min % 60; return h + 'h' + (m ? (m < 10 ? '0' : '') + m : ''); }
  function agoraSP() {
    try {
      var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      var dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { d: dias[o.weekday], m: parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  function status() {
    var a = agoraSP(), h = HORAS[a.d], st = $('[data-status]'), tx = $('[data-status-txt]');
    var aberto = a.m >= h[0] && a.m < h[1];
    st.classList.toggle('is-aberto', aberto);
    if (aberto) tx.textContent = 'Aberto agora · fecha ' + (h[1] === 1440 ? 'à meia-noite' : 'às ' + hm(h[1]));
    else if (a.m < h[0]) tx.textContent = 'Fechado agora · abre hoje às ' + hm(h[0]);
    else tx.textContent = 'Fechado agora · abre amanhã às ' + hm(HORAS[(a.d + 1) % 7][0]);
    var placa = $('[data-placa]'); if (placa) { placa.classList.toggle('is-on', aberto); placa.textContent = aberto ? 'Aberto' : 'Fechado'; }
    $$('#horario li').forEach(function (li) { li.classList.toggle('is-hoje', +li.getAttribute('data-dia') === a.d); });
  }
  status();
  setInterval(status, 60000);

  /* ---------- vídeos tocam só quando aparecem ---------- */
  var vids = $$('video[data-auto]');
  if ('IntersectionObserver' in window) {
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !reduz) { if (v.preload === 'none') v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { vo.observe(v); });
  }

  /* ---------- montagem: legenda sincronizada com o vídeo ---------- */
  var forno = $('#fornoVideo'), barra = $('#fornoBarra'), passos = $$('#passos .passo');
  var iniciais = passos.map(function (p) { return parseFloat(p.getAttribute('data-ini')); });
  var atual = -1;
  function marcaPasso(i) {
    if (i === atual) return;
    atual = i;
    passos.forEach(function (p, k) { p.classList.toggle('is-on', k === i); });
  }
  marcaPasso(0);
  forno.addEventListener('timeupdate', function () {
    var t = forno.currentTime, i = 0;
    for (var k = 0; k < iniciais.length; k++) if (t >= iniciais[k]) i = k;
    marcaPasso(i);
    if (forno.duration) barra.style.width = (t / forno.duration * 100).toFixed(1) + '%';
  });
  passos.forEach(function (p, k) {
    p.style.cursor = 'pointer';
    p.addEventListener('click', function () { try { forno.currentTime = iniciais[k] + 0.05; } catch (e) {} marcaPasso(k); var pr = forno.play(); if (pr && pr.catch) pr.catch(function () {}); });
  });

  /* ---------- reveal ---------- */
  var rvs = $$('.jeito__head, .passo, .sabores__head, .monte__grid > *, .doce__txt, .marmita > *, .onde__grid > *, .faq details');
  rvs.forEach(function (el) { el.classList.add('rv'); });
  if ('IntersectionObserver' in window && !reduz) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rvs.forEach(function (el) { ro.observe(el); });
  } else rvs.forEach(function (el) { el.classList.add('is-in'); });

  /* ---------- trilho de sabores ---------- */
  var trilho = $('#trilho');
  SABORES.forEach(function (s) {
    var art = document.createElement('article');
    art.className = 'card';
    var foto = document.createElement('div'); foto.className = 'card__foto';
    var img = document.createElement('img');
    img.src = 'img/' + s.f + '.webp'; img.width = s.w; img.height = s.h; img.loading = 'lazy'; img.alt = 'Pizza ' + s.n + ' da Da Nonna'; img.draggable = false;
    foto.appendChild(img);
    if (s.tag) { var tg = document.createElement('span'); tg.className = 'card__tag'; tg.textContent = s.tag; foto.appendChild(tg); }
    var corpo = document.createElement('div'); corpo.className = 'card__corpo';
    var h3 = document.createElement('h3'); h3.textContent = s.n;
    var p = document.createElement('p'); p.textContent = s.d;
    var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Quero essa'; b.setAttribute('data-quero', s.id);
    corpo.appendChild(h3); corpo.appendChild(p); corpo.appendChild(b);
    art.appendChild(foto); art.appendChild(corpo);
    trilho.appendChild(art);
  });
  // arrastar com o mouse
  var arr = null;
  trilho.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.target.closest('button')) return;
    arr = { x: e.clientX, s: trilho.scrollLeft, moveu: false };
    trilho.classList.add('is-drag');
  });
  window.addEventListener('pointermove', function (e) {
    if (!arr) return;
    var dx = e.clientX - arr.x;
    if (Math.abs(dx) > 4) arr.moveu = true;
    trilho.scrollLeft = arr.s - dx;
  });
  window.addEventListener('pointerup', function () { if (arr) { arr = null; trilho.classList.remove('is-drag'); } });

  /* ---------- monte a sua: pizza em SVG ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var pz = $('#pz'), gA = $('#metadeA'), gB = $('#metadeB'), corte = $('#pzCorte'), legenda = $('#pzLegenda');
  var selA = $('#saborA'), selB = $('#saborB'), campoB = $('#campoB'), rotA = $('#rotA');
  var estado = { tipo: 'inteira', a: 'mucarela', b: 'pepperoni', borda: 'tradicional', qtd: 1, entrega: 'delivery' };

  SABORES.forEach(function (s) {
    [selA, selB].forEach(function (sel) { var o = document.createElement('option'); o.value = s.id; o.textContent = s.n; sel.appendChild(o); });
  });
  selA.value = estado.a; selB.value = estado.b;

  function el(tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
  // posições fixas espalhadas (espiral de Vogel), uma lista por cobertura
  function pontos(n, raio, giro) {
    var out = [], ang = 2.39996;
    for (var i = 0; i < n; i++) {
      var r = raio * Math.sqrt((i + 0.6) / n), t = i * ang + giro;
      out.push([200 + r * Math.cos(t), 200 + r * Math.sin(t)]);
    }
    return out;
  }
  function desenha(g, id) {
    while (g.firstChild) g.removeChild(g.firstChild);
    var s = porId[id], doce = s.c.indexOf('chocolate') > -1;
    if (doce) {
      g.appendChild(el('circle', { cx: 200, cy: 200, r: 172, fill: '#4a2516' }));
      g.appendChild(el('circle', { cx: 200, cy: 200, r: 165, fill: '#5b2e1b' }));
    } else {
      g.appendChild(el('circle', { cx: 200, cy: 200, r: 174, fill: '#c8452a' }));
      g.appendChild(el('circle', { cx: 200, cy: 200, r: 168, fill: s.c.indexOf('cheddar') > -1 ? '#f39a2b' : '#f5d47e' }));
      pontos(26, 160, 0.4).forEach(function (p) { g.appendChild(el('circle', { cx: p[0], cy: p[1], r: 7, fill: '#e8b85a', opacity: .55 })); });
    }
    s.c.forEach(function (c, ci) {
      var giro = ci * 1.3;
      if (c === 'tomate') pontos(9, 140, giro).forEach(function (p) { g.appendChild(el('circle', { cx: p[0], cy: p[1], r: 17, fill: '#e2452f', stroke: '#f08a6c', 'stroke-width': 3 })); });
      if (c === 'manjericao') pontos(8, 145, giro + 0.6).forEach(function (p, i) { g.appendChild(el('ellipse', { cx: p[0], cy: p[1], rx: 11, ry: 6, fill: '#3f7d3a', transform: 'rotate(' + (i * 47) + ' ' + p[0] + ' ' + p[1] + ')' })); });
      if (c === 'azeitona') pontos(12, 150, giro + 0.2).forEach(function (p) { g.appendChild(el('ellipse', { cx: p[0], cy: p[1], rx: 8, ry: 6.5, fill: '#7d8a2e', stroke: '#5c6620', 'stroke-width': 2 })); });
      if (c === 'pepperoni') pontos(18, 150, giro).forEach(function (p) { g.appendChild(el('circle', { cx: p[0], cy: p[1], r: 13, fill: '#a3271c', stroke: '#7c1b13', 'stroke-width': 2 })); });
      if (c === 'pimentao') pontos(9, 140, giro + 0.9).forEach(function (p) { g.appendChild(el('circle', { cx: p[0], cy: p[1], r: 11, fill: 'none', stroke: '#3a9a35', 'stroke-width': 4.5 })); });
      if (c === 'bacon') pontos(16, 150, giro).forEach(function (p, i) { g.appendChild(el('rect', { x: p[0] - 7, y: p[1] - 5, width: 14, height: 10, rx: 2, fill: '#b5543a', transform: 'rotate(' + (i * 33) + ' ' + p[0] + ' ' + p[1] + ')' })); });
      if (c === 'milho') pontos(60, 158, giro).forEach(function (p) { g.appendChild(el('circle', { cx: p[0], cy: p[1], r: 4.2, fill: '#f6c21c' })); });
      if (c === 'cheddar') pontos(10, 130, giro).forEach(function (p) { g.appendChild(el('circle', { cx: p[0], cy: p[1], r: 22, fill: '#f6a13a', opacity: .8 })); });
      if (c === 'batata') {
        pontos(220, 162, giro).forEach(function (p, i) { var a = (i * 61) % 180; g.appendChild(el('line', { x1: p[0] - 6, y1: p[1], x2: p[0] + 6, y2: p[1], stroke: i % 2 ? '#d88f22' : '#c97a16', 'stroke-width': 2.6, 'stroke-linecap': 'round', transform: 'rotate(' + a + ' ' + p[0] + ' ' + p[1] + ')' })); });
      }
      if (c === 'catupiry') {
        var gc = el('g', { 'clip-path': 'url(#clipIn)' });
        for (var k = -5; k <= 5; k++) {
          gc.appendChild(el('line', { x1: 200 + k * 38 - 170, y1: 30, x2: 200 + k * 38 + 170, y2: 370, stroke: '#fff7e6', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: .95 }));
          gc.appendChild(el('line', { x1: 200 + k * 38 + 170, y1: 30, x2: 200 + k * 38 - 170, y2: 370, stroke: '#fff7e6', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: .95 }));
        }
        g.appendChild(gc);
      }
      if (c === 'morango') {
        pontos(7, 60, giro).concat(pontos(12, 140, giro + 0.3)).forEach(function (p) {
          var a = Math.atan2(p[1] - 200, p[0] - 200) * 180 / Math.PI + 90;
          g.appendChild(el('path', { d: 'M' + p[0] + ' ' + (p[1] - 14) + ' C' + (p[0] + 12) + ' ' + (p[1] - 6) + ' ' + (p[0] + 8) + ' ' + (p[1] + 12) + ' ' + p[0] + ' ' + (p[1] + 14) + ' C' + (p[0] - 8) + ' ' + (p[1] + 12) + ' ' + (p[0] - 12) + ' ' + (p[1] - 6) + ' ' + p[0] + ' ' + (p[1] - 14) + 'Z', fill: '#e0303b', stroke: '#ff8a8f', 'stroke-width': 1.5, transform: 'rotate(' + a + ' ' + p[0] + ' ' + p[1] + ')' }));
        });
        var d = '';
        for (var i = 0; i < 8; i++) { var t = i * Math.PI / 4; d += 'M200 200 Q' + (200 + 120 * Math.cos(t + 0.4)) + ' ' + (200 + 120 * Math.sin(t + 0.4)) + ' ' + (200 + 150 * Math.cos(t)) + ' ' + (200 + 150 * Math.sin(t)) + ' '; }
        g.appendChild(el('path', { d: d, fill: 'none', stroke: '#fff3dc', 'stroke-width': 4.5, 'stroke-linecap': 'round', opacity: .9 }));
      }
    });
  }
  function nomePizza() {
    return estado.tipo === 'inteira' ? porId[estado.a].n : porId[estado.a].n + ' / ' + porId[estado.b].n;
  }
  function render(gira) {
    var inteira = estado.tipo === 'inteira';
    desenha(gA, estado.a);
    if (inteira) { gA.removeAttribute('clip-path'); while (gB.firstChild) gB.removeChild(gB.firstChild); }
    else { gA.setAttribute('clip-path', 'url(#clipA)'); desenha(gB, estado.b); }
    corte.style.opacity = estado.tipo === 'inteira' ? 0 : 1;
    pz.classList.toggle('pz--recheada', estado.borda === 'recheada');
    legenda.textContent = nomePizza() + (estado.borda === 'recheada' ? ', borda recheada' : '');
    campoB.hidden = estado.tipo === 'inteira';
    rotA.textContent = estado.tipo === 'inteira' ? 'Sabor' : 'Uma metade';
    $('#qtd').textContent = estado.qtd;
    if (gira && !reduz) { pz.classList.remove('is-gira'); void pz.getBoundingClientRect(); pz.classList.add('is-gira'); }
    atualizaLink();
  }
  function atualizaLink() {
    var linhas = ['Olá, Da Nonna! Quero fazer um pedido pelo site:'];
    var desc = estado.tipo === 'inteira' ? porId[estado.a].n : 'meio a meio, ' + porId[estado.a].n + ' e ' + porId[estado.b].n;
    linhas.push('• ' + estado.qtd + (estado.qtd > 1 ? ' pizzas ' : ' pizza ') + desc);
    linhas.push('• Borda ' + estado.borda);
    var obs = $('#obs').value.trim();
    if (obs) linhas.push('• Obs.: ' + obs);
    linhas.push(estado.entrega === 'delivery' ? '• Delivery (mando o endereço em seguida)' : '• Vou retirar no balcão');
    linhas.push('Qual o tamanho e o valor?');
    $('#enviar').href = waLink(linhas.join('\n'));
  }
  function grupo(attr, chave) {
    $$('[data-' + attr + ']').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-' + attr + ']').forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
        estado[chave] = b.getAttribute('data-' + attr);
        render(chave === 'tipo');
      });
    });
  }
  grupo('tipo', 'tipo'); grupo('borda', 'borda'); grupo('entrega', 'entrega');
  selA.addEventListener('change', function () { estado.a = selA.value; render(true); });
  selB.addEventListener('change', function () { estado.b = selB.value; render(true); });
  $('#menos').addEventListener('click', function () { if (estado.qtd > 1) { estado.qtd--; render(); } });
  $('#mais').addEventListener('click', function () { if (estado.qtd < 20) { estado.qtd++; render(); } });
  $('#obs').addEventListener('input', atualizaLink);
  render(false);

  // "Quero essa" nos cards e na sobremesa
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-quero]');
    if (!b) return;
    var id = b.getAttribute('data-quero');
    if (estado.tipo === 'meio') { estado.b = id; selB.value = id; }
    else { estado.a = id; selA.value = id; }
    if (b.classList.contains('card') || b.closest('.card')) { b.classList.add('is-ok'); b.textContent = 'Na sua pizza'; setTimeout(function () { b.classList.remove('is-ok'); b.textContent = 'Quero essa'; }, 1800); }
    render(true);
    var alvo = $('#monte');
    alvo.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- ano ---------- */
  var ano = $('[data-ano]'); if (ano) ano.textContent = new Date().getFullYear();
})();
