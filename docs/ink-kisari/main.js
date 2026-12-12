(function () {
  'use strict';
  var IG = 'https://ig.me/m/ink.kisari';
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

  var ano = $('#ano'); if (ano) ano.textContent = new Date().getFullYear();

  /* Abertura: uma vez por sessão */
  var intro = $('#intro');
  var viu = false;
  try { viu = sessionStorage.getItem('kisari-intro') === '1'; } catch (e) {}
  if (intro && !viu && !reduz) {
    intro.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var pct = $('#introPct'), barra = $('#introBarra'), t0 = performance.now(), dur = 1500;
    var fechar = function () {
      if (intro.classList.contains('fim')) return;
      intro.classList.add('fim');
      document.documentElement.style.overflow = '';
      try { sessionStorage.setItem('kisari-intro', '1'); } catch (e) {}
      setTimeout(function () { intro.hidden = true; }, 800);
      iniciarOnda();
    };
    var passo = function (t) {
      var p = Math.min(1, (t - t0) / dur);
      var v = Math.round((1 - Math.pow(1 - p, 3)) * 100);
      pct.textContent = v; barra.style.width = v + '%';
      if (p < 1) requestAnimationFrame(passo); else setTimeout(fechar, 250);
    };
    requestAnimationFrame(passo);
    intro.addEventListener('click', fechar);
  } else {
    setTimeout(function () { iniciarOnda(); }, 300);
  }

  /* Topo e menu */
  var topo = $('#topo'), flutua = $('#flutua');
  var aoRolar = function () {
    var y = window.scrollY;
    topo.classList.toggle('rolou', y > 10);
    var ficha = $('#ficha').getBoundingClientRect();
    flutua.classList.toggle('mostra', y > window.innerHeight * 0.8 && (ficha.top > window.innerHeight || ficha.bottom < 0));
  };
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  var menuBtn = $('#menuBtn'), menu = $('#menu');
  var abrirMenu = function (abrir) {
    menu.hidden = !abrir;
    menuBtn.setAttribute('aria-expanded', String(abrir));
    menuBtn.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    document.documentElement.style.overflow = abrir ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', function () { abrirMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { abrirMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) abrirMenu(false); });

  /* Hero: retícula halftone gerada da própria foto; o dedo apaga os pontos */
  var arte = $('#heroArte'), cv = $('#halftone'), dica = $('#heroDica');
  var ctx = cv.getContext('2d');
  var img = $('img', arte);
  var passoPx = 9, cols = 0, lins = 0, lum = null, rev = null, dpr = 1, w = 0, h = 0;
  var ativo = true, sujo = true, temDedo = false, onda = -1, fundo = null, fctx = null, fdados = null;

  function amostrar() {
    var r = arte.getBoundingClientRect();
    w = r.width; h = r.height;
    if (!w || !h) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    passoPx = w < 420 ? 8 : 10;
    cols = Math.ceil(w / passoPx) + 1; lins = Math.ceil(h / passoPx) + 1;
    var off = document.createElement('canvas');
    off.width = cols; off.height = lins;
    var o = off.getContext('2d');
    /* object-fit: cover */
    var ir = img.naturalWidth / img.naturalHeight, cr = w / h, sw, sh, sx, sy;
    if (ir > cr) { sh = img.naturalHeight; sw = sh * cr; sx = (img.naturalWidth - sw) / 2; sy = 0; }
    else { sw = img.naturalWidth; sh = sw / cr; sx = 0; sy = (img.naturalHeight - sh) / 2; }
    o.drawImage(img, sx, sy, sw, sh, 0, 0, cols, lins);
    var d;
    try { d = o.getImageData(0, 0, cols, lins).data; } catch (e) { d = null; }
    lum = new Float32Array(cols * lins);
    var velho = rev, vc = cols, mn = 1, mx = 0, i;
    rev = new Float32Array(cols * lins);
    for (i = 0; i < cols * lins; i++) {
      var l = d ? (0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255 : 0.5;
      lum[i] = l; /* fundo escuro: claro = ponto grande */
      if (lum[i] < mn) mn = lum[i]; if (lum[i] > mx) mx = lum[i];
      if (velho && velho.length === rev.length && vc === cols) rev[i] = velho[i];
    }
    var ord = Array.prototype.slice.call(lum).sort(function (a, b) { return a - b; });
    mn = ord[Math.floor(ord.length * 0.03)]; mx = ord[Math.floor(ord.length * 0.97)];
    var faixa = Math.max(0.05, mx - mn);
    for (i = 0; i < lum.length; i++) lum[i] = Math.pow(Math.min(1, Math.max(0, (lum[i] - mn) / faixa)), 1.25);
    sujo = true;
  }

  function desenhar() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var base = passoPx * 0.58, x, y, i, cobre;
    /* fundo escuro: mapa pequeno ampliado com suavização, borda macia */
    if (!fundo || fundo.width !== cols || fundo.height !== lins) {
      fundo = document.createElement('canvas'); fundo.width = cols; fundo.height = lins;
      fctx = fundo.getContext('2d'); fdados = fctx.createImageData(cols, lins);
    }
    var fd = fdados.data;
    for (i = 0; i < rev.length; i++) {
      fd[i * 4] = 13; fd[i * 4 + 1] = 11; fd[i * 4 + 2] = 20;
      fd[i * 4 + 3] = Math.round(Math.min(1, (1 - rev[i]) * 1.15) * 255);
    }
    fctx.putImageData(fdados, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(fundo, -passoPx / 2, -passoPx / 2, cols * passoPx, lins * passoPx);
    ctx.globalAlpha = 1;
    for (var cor = 0; cor < 2; cor++) {
      ctx.fillStyle = cor ? '#ff3b4a' : '#c4a3ff';
      ctx.beginPath();
      for (y = 0; y < lins; y++) for (x = 0; x < cols; x++) {
        i = y * cols + x;
        cobre = 1 - rev[i];
        if (cobre <= 0.04) continue;
        var vermelho = ((x * 92821) ^ (y * 68917)) % 173 === 0;
        if (vermelho !== !!cor) continue;
        var r = base * (0.1 + lum[i] * 1.05) * cobre;
        if (cor) r = Math.min(r, base * 0.55);
        if (r < 0.35) continue;
        ctx.moveTo(x * passoPx + r, y * passoPx);
        ctx.arc(x * passoPx, y * passoPx, r, 0, 6.2832);
      }
      ctx.fill();
    }
  }

  function apagar(px, py, raio, forca) {
    var cx = px / passoPx, cy = py / passoPx, rc = raio / passoPx;
    var x0 = Math.max(0, Math.floor(cx - rc)), x1 = Math.min(cols - 1, Math.ceil(cx + rc));
    var y0 = Math.max(0, Math.floor(cy - rc)), y1 = Math.min(lins - 1, Math.ceil(cy + rc));
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var dd = Math.hypot(x - cx, y - cy) / rc;
      if (dd < 1) { var i = y * cols + x; rev[i] = Math.min(1, rev[i] + (1 - dd) * forca); }
    }
    sujo = true;
  }

  function iniciarOnda() { if (!reduz) onda = 0; else { for (var i = 0; rev && i < rev.length; i++) rev[i] = 0.75; sujo = true; } }

  function loop() {
    if (ativo && rev) {
      if (onda >= 0) {
        onda += 0.018;
        var maxR = Math.hypot(w, h) * 0.42;
        apagar(w * 0.5, h * 0.45, maxR * Math.min(1, onda), 0.11);
        if (onda > 1.1) onda = -1;
      } else if (!temDedo) {
        /* os pontos voltam devagar */
        var mudou = false;
        for (var i = 0; i < rev.length; i++) if (rev[i] > 0) { rev[i] = Math.max(0, rev[i] - 0.0035); mudou = true; }
        if (mudou) sujo = true;
      }
      if (sujo) { desenhar(); sujo = false; }
    }
    requestAnimationFrame(loop);
  }

  function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  var ultimo = null;
  cv.addEventListener('pointerdown', function (e) { temDedo = true; ultimo = pos(e); apagar(ultimo[0], ultimo[1], 46, 0.7); dica.classList.add('some'); });
  cv.addEventListener('pointermove', function (e) {
    var p = pos(e);
    if (e.pointerType === 'mouse') temDedo = true;
    if (!temDedo) return;
    if (ultimo) {
      var dx = p[0] - ultimo[0], dy = p[1] - ultimo[1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 10));
      for (var k = 1; k <= n; k++) apagar(ultimo[0] + dx * k / n, ultimo[1] + dy * k / n, e.pointerType === 'mouse' ? 52 : 44, 0.35);
    }
    ultimo = p;
    dica.classList.add('some');
  });
  var solta = function () { temDedo = false; ultimo = null; };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { cv.addEventListener(ev, solta); });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { ativo = en[0].isIntersecting; }).observe(arte);
  }
  var preparar = function () { amostrar(); };
  if (img.complete && img.naturalWidth) preparar(); else img.addEventListener('load', preparar);
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(amostrar, 150); });
  requestAnimationFrame(loop);

  $$('.stat i[data-v]').forEach(function (i) { i.style.setProperty('--v', i.getAttribute('data-v') + '%'); });

  /* Estilos (classes) */
  var classes = $$('.classe');
  var mapaChip = { anime: 'Anime / geek', cyber: 'Cybertribal / dark', black: 'Blackwork / bichos' };
  classes.forEach(function (c) {
    c.addEventListener('click', function () {
      classes.forEach(function (o) { o.setAttribute('aria-checked', String(o === c)); });
      var est = c.getAttribute('data-estilo');
      filtrar(est);
      marcarChip('estilo', mapaChip[est]);
    });
  });

  /* Galeria em quadros de mangá */
  var quadros = $$('.quadro'), filtros = $$('.filtro');
  function filtrar(f) {
    filtros.forEach(function (b) { var on = b.getAttribute('data-f') === f; b.classList.toggle('ativo', on); b.setAttribute('aria-selected', String(on)); });
    quadros.forEach(function (q, i) {
      var mostra = f === 'todos' || q.getAttribute('data-c') === f;
      q.classList.toggle('escondido', !mostra);
      q.classList.remove('entra');
      if (mostra) { void q.offsetWidth; q.style.animationDelay = (i % 8) * 40 + 'ms'; q.classList.add('entra'); }
    });
  }
  filtros.forEach(function (b) { b.addEventListener('click', function () { filtrar(b.getAttribute('data-f')); }); });

  var luz = $('#luz'), luzImg = $('#luzImg'), luzLeg = $('#luzLeg'), atual = 0, focoAntes = null;
  function visiveis() { return quadros.filter(function (q) { return !q.classList.contains('escondido'); }); }
  function mostrar(i) {
    var v = visiveis(); if (!v.length) return;
    atual = (i + v.length) % v.length;
    var im = $('img', v[atual]);
    luzImg.src = im.src; luzImg.alt = im.alt; luzLeg.textContent = v[atual].getAttribute('data-legenda');
  }
  quadros.forEach(function (q) {
    q.addEventListener('click', function () {
      focoAntes = q; luz.hidden = false; document.documentElement.style.overflow = 'hidden';
      mostrar(visiveis().indexOf(q)); $('#luzFechar').focus();
    });
  });
  function fecharLuz() { luz.hidden = true; document.documentElement.style.overflow = ''; if (focoAntes) focoAntes.focus(); }
  $('#luzFechar').addEventListener('click', fecharLuz);
  $('#luzAnt').addEventListener('click', function () { mostrar(atual - 1); });
  $('#luzProx').addEventListener('click', function () { mostrar(atual + 1); });
  luz.addEventListener('click', function (e) { if (e.target === luz) fecharLuz(); });
  document.addEventListener('keydown', function (e) {
    if (luz.hidden) return;
    if (e.key === 'Escape') fecharLuz();
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
    if (e.key === 'ArrowRight') mostrar(atual + 1);
  });
  var tx = null;
  luz.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  luz.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* Ficha de orçamento */
  var ficha = { estilo: 'Anime / geek', local: 'Antebraço', cor: 'Preto e cinza', primeira: 'Não' };
  var ideia = $('#fIdeia'), tam = $('#fTam'), tamTxt = $('#fTamTxt'), saida = $('#fichaTxt');
  function marcarChip(campo, valor) {
    var grupo = $('.chips[data-campo="' + campo + '"]'); if (!grupo) return;
    $$('.chip', grupo).forEach(function (c) { c.classList.toggle('ativo', c.getAttribute('data-v') === valor); });
    ficha[campo] = valor; montar();
  }
  $$('.chips').forEach(function (g) {
    var campo = g.getAttribute('data-campo');
    $$('.chip', g).forEach(function (c) { c.addEventListener('click', function () { marcarChip(campo, c.getAttribute('data-v')); }); });
  });
  function texto() {
    return 'Oi, Kisari! Quero um orçamento de tattoo.\n\n' +
      'Ideia: ' + (ideia.value.trim() || '(vou explicar aqui)') + '\n' +
      'Estilo: ' + ficha.estilo + '\n' +
      'Local: ' + ficha.local + '\n' +
      'Tamanho: uns ' + tam.value + ' cm\n' +
      'Cor: ' + ficha.cor + '\n' +
      'Primeira tattoo: ' + ficha.primeira + '\n\n' +
      'Vim pelo site ✦';
  }
  function montar() {
    tamTxt.textContent = tam.value + ' cm';
    tam.style.setProperty('--p', ((tam.value - tam.min) / (tam.max - tam.min) * 100) + '%');
    saida.textContent = texto();
  }
  ideia.addEventListener('input', montar);
  tam.addEventListener('input', montar);
  montar();

  function copiar(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    return new Promise(function (ok, erro) {
      var ta = document.createElement('textarea');
      ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? ok() : erro(); } catch (e) { erro(e); }
      document.body.removeChild(ta);
    });
  }
  $('#fichaEnviar').addEventListener('click', function () {
    var t = texto(), ok = $('#fichaOk');
    var abrir = function () { window.open(IG, '_blank', 'noopener'); };
    copiar(t).then(function () {
      ok.textContent = 'Copiado! Agora cole na conversa com a @ink.kisari.'; ok.hidden = false; abrir();
    }, function () {
      ok.textContent = 'Não deu pra copiar sozinho. Segure o texto da ficha, copie e cole na DM.'; ok.hidden = false; abrir();
    });
  });

  /* Checklist de cuidados */
  var itens = $$('#check button'), fim = $('#checkFim');
  itens.forEach(function (b) {
    b.addEventListener('click', function () {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      fim.hidden = !itens.every(function (x) { return x.getAttribute('aria-pressed') === 'true'; });
    });
  });

  /* Revelar ao rolar */
  var rv = $$('.cab, .classe, .passo, .ficha, .cartao, .check li, .onde-grid > div');
  if ('IntersectionObserver' in window && !reduz) {
    rv.forEach(function (el) { el.classList.add('rv'); });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vis'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
    var cls = $('.classes');
    new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { cls.classList.add('vista'); ob.disconnect(); } }, { threshold: 0.3 }).observe(cls);
  }
})();
