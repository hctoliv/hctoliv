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
  var topo = $('#topo'), barra = $('.barra'), hero = $('.hero');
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

  /* painel de partidas: letras que viram */
  var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var VOOS = [
    ['07:40', 'BRASÍLIA', 'Aéreo + hotel', 'ok'], ['08:15', 'LISBOA', 'Aéreo internacional', 'emb'],
    ['09:30', 'RECIFE', 'Convenção de vendas', 'emi'], ['10:05', 'SANTIAGO', 'Viagem de incentivo', 'ok'],
    ['11:20', 'RIO DE JANEIRO', 'Translado executivo', 'ok'], ['12:45', 'NOVA YORK', 'Visto e seguro', 'emi'],
    ['14:10', 'CURITIBA', 'Encontro de liderança', 'emb'], ['15:30', 'MIAMI', 'Aéreo + seguro', 'ok']
  ];
  var ST = { ok: ['Confirmado', 'st--ok'], emb: ['Embarque', 'st--emb'], emi: ['Emitido', 'st--emi'] };
  var lista = $('[data-painel]');
  function pintar(el, txt) {
    el.innerHTML = '';
    for (var i = 0; i < txt.length; i++) { var s = document.createElement('i'); s.textContent = txt[i] === ' ' ? ' ' : txt[i]; el.appendChild(s); }
  }
  function virar(el, alvo) {
    if (calmo) { pintar(el, alvo); return; }
    var passo = 0, max = 12;
    var id = setInterval(function () {
      passo++;
      var out = '';
      for (var i = 0; i < alvo.length; i++) {
        var c = alvo[i];
        out += (c === ' ' || passo >= max - Math.min(i, 8)) ? c : CH[(Math.random() * CH.length) | 0];
      }
      pintar(el, out);
      if (passo >= max) { clearInterval(id); pintar(el, alvo); }
    }, 50);
  }
  function linha(li, v) {
    $('.painel__h', li).textContent = v[0];
    virar($('.flap', li), v[1]);
    $('.painel__serv', li).textContent = v[2];
    var st = $('.st', li); st.className = 'st ' + ST[v[3]][1]; st.textContent = ST[v[3]][0];
  }
  if (lista) {
    var linhas = [];
    for (var k = 0; k < 4; k++) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="painel__h"></span><span class="painel__dest"><span class="flap"></span><span class="painel__serv"></span></span><span class="st"></span>';
      lista.appendChild(li); linhas.push(li);
      linha(li, VOOS[k]);
    }
    var base = 0;
    if (!calmo) setInterval(function () {
      if (document.hidden) return;
      base = (base + 4) % VOOS.length;
      linhas.forEach(function (li, i) { setTimeout(function () { linha(li, VOOS[(base + i) % VOOS.length]); }, i * 220); });
    }, 5200);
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

  /* cotação → WhatsApp */
  var form = $('#form-cotacao');
  if (form) {
    var aviso = $('.bilhete__aviso', form);
    var hoje = new Date(); hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
    var hojeTxt = hoje.toISOString().slice(0, 10);
    form.ida.min = hojeTxt; form.volta.min = hojeTxt;
    form.ida.addEventListener('change', function () { form.volta.min = form.ida.value || hojeTxt; });
    function br(d) { if (!d) return ''; var p = d.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
    function limpa(v) { return String(v || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 120); }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      aviso.textContent = '';
      form.nome.classList.remove('erro');
      var nome = limpa(form.nome.value);
      if (!nome) { aviso.textContent = 'Coloque seu nome para o consultor saber com quem falar.'; form.nome.classList.add('erro'); form.nome.focus(); return; }
      if (form.ida.value && form.volta.value && form.volta.value < form.ida.value) { aviso.textContent = 'A volta está antes da ida. Confira as datas.'; form.volta.focus(); return; }
      var tipo = form.querySelector('input[name=tipo]:checked').value;
      var itens = $$('input[name=itens]:checked', form).map(function (i) { return i.value; });
      var l = ['Olá! Vim pelo site da Valorize e quero uma cotação.', '', '*' + tipo + '*'];
      var o = limpa(form.origem.value), d = limpa(form.destino.value);
      if (o || d) l.push('Trecho: ' + (o || '?') + ' → ' + (d || '?'));
      if (form.ida.value) l.push('Ida: ' + br(form.ida.value));
      if (form.volta.value) l.push('Volta: ' + br(form.volta.value));
      var p = parseInt(form.pessoas.value, 10);
      if (p > 0) l.push('Pessoas: ' + p);
      if (itens.length) l.push('Incluir: ' + itens.join(', '));
      l.push('', 'Nome: ' + nome);
      var emp = limpa(form.empresa.value);
      if (emp) l.push('Empresa: ' + emp);
      window.open(linkWa(l.join('\n')), '_blank', 'noopener');
    });
  }

  var ano = $('[data-ano]'); if (ano) ano.textContent = new Date().getFullYear();
})();
