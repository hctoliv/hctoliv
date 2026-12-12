(function () {
  'use strict';
  var WA = '5511947383789';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Sem zoom no celular: pinça (iOS) e toque duplo, sem listener de touchmove */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });
  var ultimoToque = 0;
  document.addEventListener('touchend', function (e) {
    var agora = Date.now();
    if (agora - ultimoToque < 300 && !e.target.closest('a,button,label,summary,input,select,textarea')) e.preventDefault();
    ultimoToque = agora;
  }, { passive: false });

  /* WhatsApp */
  function linkWa(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }
  $$('[data-wa]').forEach(function (a) {
    a.href = linkWa(a.getAttribute('data-wa'));
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });
  var ano = $('#ano'); if (ano) ano.textContent = new Date().getFullYear();

  /* Abertura: uma vez por sessão */
  var intro = $('#intro');
  var viu = false;
  try { viu = sessionStorage.getItem('dom-intro') === '1'; } catch (e) {}
  if (intro && !viu && !reduz) {
    intro.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var fechar = function () {
      if (intro.classList.contains('fim')) return;
      intro.classList.add('fim');
      document.documentElement.style.overflow = '';
      try { sessionStorage.setItem('dom-intro', '1'); } catch (e) {}
      setTimeout(function () { intro.hidden = true; }, 900);
    };
    setTimeout(fechar, 2200);
    intro.addEventListener('click', fechar);
  }

  /* Topo e menu */
  var topo = $('#topo'), burger = $('#burger'), menu = $('#menu');
  function fecharMenu() {
    menu.classList.remove('aberto'); topo.classList.remove('menu-on');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menu');
    document.documentElement.style.overflow = '';
  }
  burger.addEventListener('click', function () {
    var abre = !menu.classList.contains('aberto');
    if (!abre) return fecharMenu();
    menu.classList.add('aberto'); topo.classList.add('menu-on');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Fechar menu');
    document.documentElement.style.overflow = 'hidden';
  });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', fecharMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('aberto')) fecharMenu(); });

  /* Rolagem: cobertura do hero abre, topo fica sólido, linha do processo acende */
  var hero = $('#inicio'), palco = $('.hero__palco'), linha = $('#linha'), zap = $('.zap'), orc = $('#orcamento');
  var itensLinha = linha ? $$('li', linha) : [];
  var pendente = false;
  function rolagem() {
    pendente = false;
    var y = window.scrollY, vh = window.innerHeight;
    topo.classList.toggle('solido', y > 40);
    if (hero && !reduz) {
      var total = hero.offsetHeight - vh;
      var p = Math.min(1, Math.max(0, y / (total * 0.8)));
      palco.style.setProperty('--p', p.toFixed(3));
    }
    if (linha) {
      var r = linha.getBoundingClientRect();
      var lp = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / r.height));
      linha.style.setProperty('--lp', lp.toFixed(3));
      itensLinha.forEach(function (li, i) { li.classList.toggle('on', lp >= i / itensLinha.length + 0.02); });
    }
    if (zap && orc) {
      var o = orc.getBoundingClientRect();
      zap.classList.toggle('escondido', (o.top < vh * 0.6 && o.bottom > vh * 0.3) || y < vh * 0.5);
    }
  }
  window.addEventListener('scroll', function () { if (!pendente) { pendente = true; requestAnimationFrame(rolagem); } }, { passive: true });
  window.addEventListener('resize', rolagem, { passive: true });
  if (reduz && palco) palco.style.setProperty('--p', '1');
  rolagem();

  /* Revelar ao entrar na tela */
  var alvos = $$('.secao__cab, .card, .acab__grid > *, .linha li, .dom__grid > *, .orc__caixa, details, .chuva__palco');
  if ('IntersectionObserver' in window && !reduz) {
    alvos.forEach(function (el) { el.classList.add('rev'); });
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vis'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    alvos.forEach(function (el) { io.observe(el); });
  }

  /* Acabamento */
  var acabImg = $('#acabImg'), acabLeg = $('#acabLeg');
  $$('.tom').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.classList.contains('ativo')) return;
      $$('.tom').forEach(function (x) { x.classList.remove('ativo'); x.setAttribute('aria-selected', 'false'); });
      b.classList.add('ativo'); b.setAttribute('aria-selected', 'true');
      acabLeg.textContent = b.getAttribute('data-leg');
      var nova = new Image();
      nova.src = b.getAttribute('data-img');
      acabImg.classList.add('troca');
      var trocar = function () {
        acabImg.src = nova.src;
        acabImg.alt = b.getAttribute('data-alt');
        requestAnimationFrame(function () { acabImg.classList.remove('troca'); });
      };
      (nova.decode ? nova.decode() : Promise.resolve()).then(function () { setTimeout(trocar, 250); }, trocar);
    });
  });

  /* Obras: filtros e foto ampliada */
  var fotos = $$('#galeria .foto');
  $$('.filtros .pill').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.filtros .pill').forEach(function (x) { x.classList.remove('ativo'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('ativo'); b.setAttribute('aria-pressed', 'true');
      var f = b.getAttribute('data-f');
      fotos.forEach(function (ft) { ft.classList.toggle('some', f !== 'todas' && ft.getAttribute('data-t') !== f); });
    });
  });
  var caixa = $('#caixa'), caixaImg = $('#caixaImg'), atual = 0;
  function visiveis() { return fotos.filter(function (f) { return !f.classList.contains('some'); }); }
  function mostrar(i) {
    var v = visiveis(); if (!v.length) return;
    atual = (i + v.length) % v.length;
    var im = $('img', v[atual]);
    caixaImg.src = im.currentSrc || im.src;
    caixaImg.alt = im.alt;
  }
  if (caixa && typeof caixa.showModal === 'function') {
    fotos.forEach(function (f) {
      f.addEventListener('click', function () { mostrar(visiveis().indexOf(f)); caixa.showModal(); });
    });
    $('#caixaFechar').addEventListener('click', function () { caixa.close(); });
    $('#caixaAnt').addEventListener('click', function () { mostrar(atual - 1); });
    $('#caixaProx').addEventListener('click', function () { mostrar(atual + 1); });
    caixa.addEventListener('click', function (e) { if (e.target === caixa) caixa.close(); });
    caixa.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') mostrar(atual - 1);
      if (e.key === 'ArrowRight') mostrar(atual + 1);
    });
    var x0 = null;
    caixa.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    caixa.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* Teste de chuva */
  var palcoChuva = $('#palco'), cv = $('#ceu'), teto = $('#teto'), status = $('#chuvaStatus');
  var btnChuva = $('#btnChuva'), btnAbrir = $('#btnAbrir');
  if (palcoChuva && cv && cv.getContext) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, gotas = [], respingos = [], chovendo = false, aberto = false, visivel = false, rodando = false;
    palcoChuva.classList.add('sol');
    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = palcoChuva.clientWidth; H = palcoChuva.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function yTeto() { return teto.offsetTop + teto.offsetHeight / 2; }
    function noVao(x) { return aberto && x > W * 0.25 && x < W * 0.5; }
    function novaGota(topo) {
      return { x: Math.random() * (W + 60) - 30, y: topo ? Math.random() * -H * 0.3 : Math.random() * H * 0.3 - 20, v: 9 + Math.random() * 6, l: 10 + Math.random() * 12 };
    }
    function respingar(x, y, n) {
      for (var i = 0; i < n; i++) respingos.push({ x: x, y: y, vx: (Math.random() - 0.5) * 3, vy: -1.5 - Math.random() * 2.2, t: 0 });
    }
    function quadro() {
      if (!visivel || (!chovendo && !gotas.length && !respingos.length)) { rodando = false; ctx.clearRect(0, 0, W, H); return; }
      rodando = true;
      ctx.clearRect(0, 0, W, H);
      var yt = yTeto(), alvo = chovendo ? Math.round(W / 2.2) : 0;
      while (gotas.length < alvo) gotas.push(novaGota(true));
      ctx.strokeStyle = 'rgba(205,225,255,.8)'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (var i = gotas.length - 1; i >= 0; i--) {
        var g = gotas[i], ya = g.y;
        g.y += g.v; g.x -= g.v * 0.08;
        var chao = H - 6;
        if (ya < yt && g.y >= yt && !noVao(g.x)) { respingar(g.x, yt - 7, 2); gotas.splice(i, 1); if (chovendo) gotas.push(novaGota(true)); continue; }
        if (g.y >= chao) { respingar(g.x, chao, 2); gotas.splice(i, 1); if (chovendo) gotas.push(novaGota(true)); continue; }
        ctx.moveTo(g.x, g.y); ctx.lineTo(g.x + g.l * 0.08, g.y - g.l);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(210,228,255,.7)';
      for (var j = respingos.length - 1; j >= 0; j--) {
        var r = respingos[j];
        r.t++; r.x += r.vx; r.y += r.vy; r.vy += 0.25;
        if (r.t > 14) { respingos.splice(j, 1); continue; }
        ctx.fillRect(r.x, r.y, 1.6, 1.6);
      }
      requestAnimationFrame(quadro);
    }
    function ligar() { if (!rodando && visivel) requestAnimationFrame(quadro); }
    function atualizarStatus() {
      var t = chovendo ? (aberto ? 'Chovendo com o módulo aberto: entra ar e entra chuva.' : 'Chovendo. A água bate no vidro e a área fica seca.') : (aberto ? 'Dia de sol. Módulo aberto para ventilar.' : 'Dia de sol. Cobertura fechada.');
      status.textContent = t;
      palcoChuva.classList.toggle('sol', !chovendo);
    }
    btnChuva.addEventListener('click', function () {
      chovendo = !chovendo;
      btnChuva.setAttribute('aria-pressed', String(chovendo));
      btnChuva.textContent = chovendo ? 'Parar a chuva' : 'Fazer chover';
      atualizarStatus(); ligar();
    });
    btnAbrir.addEventListener('click', function () {
      aberto = !aberto;
      btnAbrir.setAttribute('aria-pressed', String(aberto));
      btnAbrir.textContent = aberto ? 'Fechar módulo' : 'Abrir módulo retrátil';
      teto.classList.toggle('aberto', aberto);
      atualizarStatus();
    });
    medir();
    window.addEventListener('resize', medir, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; ligar(); }, { threshold: 0.05 }).observe(palcoChuva);
    } else { visivel = true; }
  }

  /* Orçamento pelo WhatsApp */
  var form = $('#form'), erro = $('#formErro');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = form.nome.value.trim(), cidade = form.cidade.value.trim(), medida = form.medida.value.trim();
      form.nome.removeAttribute('aria-invalid'); form.cidade.removeAttribute('aria-invalid');
      if (!nome || !cidade) {
        erro.textContent = 'Preencha seu nome e o bairro/cidade da obra.';
        (nome ? form.cidade : form.nome).setAttribute('aria-invalid', 'true');
        (nome ? form.cidade : form.nome).focus();
        return;
      }
      erro.textContent = '';
      var prod = form.querySelector('input[name="produto"]:checked').value;
      var local = form.querySelector('input[name="local"]:checked').value;
      var msg = 'Olá, Caio! Sou ' + nome + ' e vi o site da Dom Coberturas.\n' +
        'Quero orçamento de: ' + prod + '\n' +
        'Local: ' + local + '\n' +
        'Bairro/cidade: ' + cidade + (medida ? '\nMedida aproximada: ' + medida : '') +
        '\nVou mandar fotos do espaço.';
      window.open(linkWa(msg), '_blank', 'noopener');
    });
  }
})();
