(function () {
  'use strict';
  var WA = '5511966147014';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* sem zoom no celular (pinça e toque duplo no iPhone) */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });

  /* links de WhatsApp */
  function linkWa(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }
  $$('[data-wa]').forEach(function (a) {
    a.href = linkWa(a.getAttribute('data-wa'));
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });

  /* topo sólido + barra de atalhos */
  var topo = $('#topo'), barra = $('.barra'), hero = $('.busca');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    topo.classList.toggle('solido', y > 40 || document.body.classList.contains('travado'));
    if (barra) barra.classList.toggle('on', y > hero.offsetHeight * 0.6);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* menu do celular */
  var burger = $('.topo__burger'), menu = $('#menu');
  function fechar() {
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menu');
    menu.classList.remove('aberto');
    document.body.classList.remove('travado');
    setTimeout(function () { if (!menu.classList.contains('aberto')) menu.hidden = true; }, 300);
    onScroll();
  }
  burger.addEventListener('click', function () {
    if (burger.getAttribute('aria-expanded') === 'true') { fechar(); return; }
    menu.hidden = false;
    requestAnimationFrame(function () { menu.classList.add('aberto'); });
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Fechar menu');
    document.body.classList.add('travado');
    onScroll();
  });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', fechar); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) fechar(); });

  /* painel de embarque: letras que viram */
  var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚÇ ';
  var frases = [
    ['AÉREO NACIONAL', 'GRU → BRASÍLIA', 'CGH → RIO', 'VCP → RECIFE'],
    ['AÉREO INTERNACIONAL', 'GRU → LISBOA', 'GRU → NOVA YORK', 'GRU → SANTIAGO'],
    ['HOTEL E TRANSLADO', 'CARRO NA PORTA', 'HOTEL CONFIRMADO', 'SEGURO ATIVO'],
    ['EVENTO CORPORATIVO', 'CONVENÇÃO', 'INCENTIVO', 'CONGRESSO']
  ];
  var flaps = $$('.flap');
  function pintar(el, txt) {
    el.innerHTML = '';
    for (var i = 0; i < txt.length; i++) { var s = document.createElement('i'); s.textContent = txt[i] === ' ' ? ' ' : txt[i]; el.appendChild(s); }
  }
  function virar(el, alvo) {
    var tam = Math.max(alvo.length, el.children.length);
    var passo = 0, max = 10;
    var id = setInterval(function () {
      passo++;
      var out = '';
      for (var i = 0; i < tam; i++) {
        var c = alvo[i] || ' ';
        out += (passo >= max - Math.min(i, max - 1) * 0.5 || c === ' ' || c === '→') ? c : CH[(Math.random() * CH.length) | 0];
      }
      pintar(el, out.replace(/\s+$/, ''));
      if (passo >= max) { clearInterval(id); pintar(el, alvo); }
    }, 55);
  }
  flaps.forEach(function (f) { pintar(f, f.getAttribute('data-flap')); });
  if (!calmo && flaps.length) {
    var rodada = 0;
    setInterval(function () {
      if (document.hidden) return;
      rodada++;
      flaps.forEach(function (f, i) {
        setTimeout(function () { virar(f, frases[i][rodada % frases[i].length]); }, i * 180);
      });
    }, 3800);
  }
  var hora = $('[data-hora]');
  function relogio() {
    try {
      hora.textContent = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }).format(new Date()) + ' BRT';
    } catch (e) { hora.textContent = ''; }
  }
  if (hora) { relogio(); setInterval(relogio, 20000); }

  /* reveal e contadores */
  var fmt = new Intl.NumberFormat('pt-BR');
  function contar(el) {
    var fim = +el.getAttribute('data-count');
    if (calmo) { el.textContent = fmt.format(fim); return; }
    var t0 = null, dur = 1400;
    function f(t) {
      if (!t0) t0 = t;
      var k = Math.min((t - t0) / dur, 1);
      el.textContent = fmt.format(Math.round(fim * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('visto');
        if (e.target.hasAttribute('data-count')) contar(e.target);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.reveal, [data-count]').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('visto'); });
  }

  /* mapa só quando pedir ou chegar perto */
  var mapa = $('[data-mapa]');
  function abrirMapa() {
    if (!mapa || mapa.querySelector('iframe')) return;
    var f = document.createElement('iframe');
    f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Av. Pereira Barreto, 1479, São Bernardo do Campo, SP') + '&output=embed';
    f.title = 'Mapa do escritório da Valorize Viagens';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    mapa.innerHTML = '';
    mapa.appendChild(f);
  }
  if (mapa) {
    mapa.querySelector('button').addEventListener('click', abrirMapa);
    if ('IntersectionObserver' in window) {
      var iom = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { abrirMapa(); iom.disconnect(); } }, { rootMargin: '300px' });
      iom.observe(mapa);
    }
  }

  /* cotação no topo (categorias como na Decolar) → WhatsApp */
  var CATS = {
    passagens: { titulo: 'Passagens aéreas corporativas', nome: 'Passagens aéreas', campos: [
      ['origem', 'Saindo de', 'text', 'Cidade'], ['destino', 'Indo para', 'text', 'Cidade'],
      ['ida', 'Ida', 'date'], ['volta', 'Volta', 'date'], ['pessoas', 'Viajantes', 'number', '1']] },
    hoteis: { titulo: 'Hotéis para sua equipe', nome: 'Hospedagem', campos: [
      ['destino', 'Cidade', 'text', 'Onde vão ficar', 1], ['ida', 'Entrada', 'date'], ['volta', 'Saída', 'date'], ['pessoas', 'Hóspedes', 'number', '1']] },
    eventos: { titulo: 'Eventos corporativos', nome: 'Evento corporativo', campos: [
      ['tipo', 'Tipo de evento', 'select', ['Convenção de vendas', 'Encontro de liderança', 'Congresso', 'Outro']],
      ['destino', 'Cidade', 'text', 'Onde vai ser'], ['ida', 'Data', 'date'], ['pessoas', 'Participantes', 'number', '50']] },
    incentivo: { titulo: 'Viagens de incentivo', nome: 'Viagem de incentivo', campos: [
      ['destino', 'Destino desejado', 'text', 'Brasil ou exterior', 1], ['ida', 'A partir de', 'date'], ['pessoas', 'Participantes', 'number', '20']] },
    translados: { titulo: 'Carros e translados', nome: 'Carro ou translado', campos: [
      ['origem', 'Buscar em', 'text', 'Endereço ou aeroporto'], ['destino', 'Levar até', 'text', 'Endereço ou hotel'],
      ['ida', 'Data', 'date'], ['pessoas', 'Pessoas', 'number', '1']] },
    seguro: { titulo: 'Seguro viagem', nome: 'Seguro viagem', campos: [
      ['destino', 'Destino', 'text', 'País ou região', 1], ['ida', 'Ida', 'date'], ['volta', 'Volta', 'date'], ['pessoas', 'Viajantes', 'number', '1']] },
    vistos: { titulo: 'Vistos e documentação', nome: 'Assessoria de visto', campos: [
      ['destino', 'País', 'text', 'Para onde vão', 1], ['ida', 'Data da viagem', 'date'], ['pessoas', 'Pessoas', 'number', '1']] }
  };
  var form = $('#form-cotacao');
  if (form) {
    var box = $('[data-campos]', form), tit = $('[data-titulo]', form), aviso = $('.busca__aviso', form);
    var hoje = new Date(); hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
    var hojeTxt = hoje.toISOString().slice(0, 10);
    var atual = 'passagens';
    function montar(cat) {
      atual = cat;
      var c = CATS[cat];
      tit.textContent = c.titulo;
      box.innerHTML = '';
      c.campos.forEach(function (f) {
        var lab = document.createElement('label');
        lab.className = 'bc' + (f[4] ? ' bc--larga' : '');
        var sp = document.createElement('span'); sp.textContent = f[1]; lab.appendChild(sp);
        var el;
        if (f[2] === 'select') {
          el = document.createElement('select');
          f[3].forEach(function (o) { var op = document.createElement('option'); op.textContent = o; el.appendChild(op); });
        } else {
          el = document.createElement('input'); el.type = f[2];
          if (f[3] && f[2] !== 'date') el.placeholder = f[3];
          if (f[2] === 'date') el.min = hojeTxt;
          if (f[2] === 'number') { el.min = 1; el.max = 5000; el.inputMode = 'numeric'; }
          if (f[2] === 'text') el.autocomplete = 'off';
        }
        el.name = f[0];
        lab.appendChild(el);
        box.appendChild(lab);
      });
      var ida = form.elements.ida, volta = form.elements.volta;
      if (ida && volta) ida.addEventListener('change', function () { volta.min = ida.value || hojeTxt; });
      aviso.textContent = '';
    }
    $$('.cat').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.cat').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
        montar(b.getAttribute('data-cat'));
      });
    });
    montar('passagens');
    function br(d) { if (!d) return ''; var p = d.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
    function limpa(v) { return String(v || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 120); }
    function val(n) { var e = form.elements[n]; return e ? e.value : ''; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      aviso.textContent = '';
      $$('.bc', form).forEach(function (x) { x.classList.remove('erro'); });
      var d = form.elements.destino;
      if (d && !limpa(d.value)) { aviso.textContent = 'Diga o destino para o consultor montar a cotação.'; d.parentNode.classList.add('erro'); d.focus(); return; }
      if (val('ida') && val('volta') && val('volta') < val('ida')) { aviso.textContent = 'A volta está antes da ida. Confira as datas.'; return; }
      var c = CATS[atual];
      var l = ['Olá! Vim pelo site da Valorize e quero uma cotação.', '', '*' + c.nome + '*'];
      if (val('tipo')) l.push('Tipo: ' + limpa(val('tipo')));
      var o = limpa(val('origem')), dd = limpa(val('destino'));
      if (o) l.push((atual === 'translados' ? 'Buscar em: ' : 'Saindo de: ') + o);
      if (dd) l.push((atual === 'translados' ? 'Levar até: ' : 'Destino: ') + dd);
      if (val('ida')) l.push((form.elements.volta ? 'Ida: ' : 'Data: ') + br(val('ida')));
      if (val('volta')) l.push('Volta: ' + br(val('volta')));
      var p = parseInt(val('pessoas'), 10);
      if (p > 0) l.push('Pessoas: ' + p);
      window.open(linkWa(l.join('\n')), '_blank', 'noopener');
    });
  }

  var ano = $('[data-ano]'); if (ano) ano.textContent = new Date().getFullYear();
})();
