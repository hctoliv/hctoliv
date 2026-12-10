(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = '551150559454';
  var TZ = 'America/Sao_Paulo';

  function wa(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- data de hoje (estilo jornal) ---------- */
  var hojeTxt = '';
  try {
    hojeTxt = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  } catch (e) {}
  if (hojeTxt) $('#introData').textContent = 'Edição de ' + hojeTxt;

  /* ---------- intro (uma vez por sessão) ---------- */
  var intro = $('#intro');
  function startHero() { document.body.classList.add('go'); }
  var seen = false;
  try { seen = sessionStorage.getItem('cj-intro') === '1'; } catch (e) {}
  if (reduce || seen || /nointro/.test(location.search)) {
    intro.classList.add('done');
    startHero();
  } else {
    try { sessionStorage.setItem('cj-intro', '1'); } catch (e) {}
    var endIntro = function () { if (intro.classList.contains('done')) return; intro.classList.add('done'); setTimeout(startHero, 250); };
    setTimeout(endIntro, 2400);
    intro.addEventListener('click', endIntro);
  }

  /* ---------- WhatsApp ---------- */
  $$('[data-wa]').forEach(function (a) {
    a.href = wa(a.getAttribute('data-wa'));
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* ---------- aberto agora? (horário de São Paulo) ---------- */
  function agoraSP() {
    try {
      var p = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      var dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { d: dias[o.weekday], m: (+o.hour % 24) * 60 + (+o.minute) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  function fechaEm(d) { return d === 0 ? 17 * 60 : 24 * 60; }
  function status() {
    var t = agoraSP(), abre = 12 * 60, fecha = fechaEm(t.d);
    var st = $('#status'), tit = $('#stTit'), txt = $('#stTxt'), vis = $('#visAgora');
    var aberto = t.m >= abre && t.m < fecha, frase;
    if (aberto) {
      var falta = fecha - t.m;
      frase = (t.d === 0 ? 'Fecha às 17h' : 'Fecha à meia-noite') + (falta <= 60 ? ' · última hora' : '');
      tit.textContent = 'Aberto agora';
    } else {
      var amanhaDom = t.m >= fecha && t.d === 6;
      frase = t.m < abre ? 'Abre hoje ao meio-dia' : (amanhaDom ? 'Abre amanhã ao meio-dia (domingo, até 17h)' : 'Abre amanhã ao meio-dia');
      tit.textContent = 'Fechado agora';
    }
    st.classList.toggle('aberto', aberto);
    st.classList.toggle('fechado', !aberto);
    txt.textContent = frase;
    vis.textContent = (aberto ? 'Aberto agora · ' : 'Fechado agora · ') + frase.toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); });
  }
  status();
  setInterval(status, 60000);

  /* ---------- header / menu ---------- */
  var hd = $('#hd'), fab = $('.fab'), burger = $('#burger'), nav = $('#nav'), visSec = $('#visite'), orc = $('#orcamento');
  function perto(el) { var r = el.getBoundingClientRect(); return r.top < window.innerHeight * 0.75 && r.bottom > window.innerHeight * 0.25; }
  function onScroll() {
    var y = window.scrollY;
    hd.classList.toggle('solid', y > 40);
    fab.classList.toggle('on', y > window.innerHeight * 0.9 && !perto(visSec) && !perto(orc) && !perto($('.ft')) && !perto($('#eventos')) && !nav.classList.contains('open'));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  function closeNav() { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menu'); document.documentElement.classList.remove('nav-open'); }
  burger.addEventListener('click', function () {
    var open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.documentElement.classList.toggle('nav-open', open);
    onScroll();
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });
  window.addEventListener('resize', function () { if (window.innerWidth > 980 && nav.classList.contains('open')) closeNav(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });

  // iPhone ignora user-scalable=no: bloqueia o gesto de pinça. O toque duplo fica bloqueado
  // pelo touch-action no CSS. Sem listener de touchmove, para a rolagem continuar leve.
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });

  /* ---------- reveal ---------- */
  var revealEls = $$('.sec-hd, .bar__intro, .casa__intro, .adega__txt, .jornal__t, .jornal__cols, .natal__in, .ev__card, .orc, .vis__txt, .dlv__in, .ft__top');
  revealEls.forEach(function (el) { el.classList.add('rv'); });
  var foto = $('.jornal__foto');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealEls.concat([foto]).forEach(function (el) { io.observe(el); });
  } else revealEls.concat([foto]).forEach(function (el) { el.classList.add('in'); });

  /* ---------- contadores ---------- */
  function countUp(el) {
    var end = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = end + suf; return; }
    var start = end > 1000 ? end - 40 : 0, t0 = null, dur = 1600;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(start + (end - start) * e) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); io2.unobserve(en.target); } });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (n) { io2.observe(n); });
  }

  /* ---------- cardápio (dados do cardápio digital da casa, dez/2026) ---------- */
  var CARTA = {
    massas: [
      ['gnocchi-artesanal-gratinado-com-salsa-de-trufas-ne', 'Gnocchi gratinado com trufas negras', 'Gnocchi feito na casa, na fonduta de queijos nobres, gratinado com salsa de trufas negras, cogumelos e Parmigiano Reggiano 12 meses.', '122', 'Feito na casa'],
      ['ravioli-artesanal-de-burrata', 'Ravioli de Burrata', 'Massa fresca recheada com burrata cremosa, concassé de tomates frescos e pesto de manjericão da casa.', '104', 'Também em porção menor'],
      ['ravioli-artesanal-de-brie-ao-molho-de-prosecco', 'Ravioli de Brie ao Prosecco', 'Recheado com Brie e mel orgânico, no molho cremoso de Prosecco com gotas de geleia de damasco.', '114', 'Também em porção menor'],
      ['agnolotti-del-plin-de-cordeiro', 'Agnolotti del Plin de Cordeiro', 'Recheado com a paleta de cordeiro desfiada da casa, no molho do assado, com folhas crocantes de hortelã.', '114', 'Também em porção menor'],
      ['papardelle-artesanal-com-ragu-de-rabada', 'Pappardelle com Ragu de Rabada', 'Rabada desfiada no próprio molho, sobre pappardelle artesanal, com mini rúcula.', '122', 'Massa fresca'],
      ['lasanha-a-bolognesa-cafe-journal-20-a-25-minutos-d', 'Lasanha à Bolonhesa Café Journal', 'Massa artesanal, bolonhesa com tomates frescos e muçarela, assada no forno a carvão e finalizada com fonduta de queijos.', '122', '20 a 25 min de preparo']
    ],
    carnes: [
      ['file-mignon-angus-ao-madeira-com-batatas-mil-folha', 'Filé Mignon Angus ao Madeira', 'Grelhado no ponto que você pedir, com molho Madeira de Cabernet Sauvignon e cogumelos Paris. Batatas mil-folhas.', '168', 'Clássico da casa'],
      ['picadinho-de-file-mignon-cafe-journal', 'Picadinho de Filé Mignon', 'Um clássico paulistano: arroz, feijão, farofa de bacon, couve, banana, ovo frito e um mini pastel de queijo.', '139', 'Dos mais queridos'],
      ['paleta-de-cordeiro-em-baixa-temperatura-risoto-de-', 'Paleta de Cordeiro e Risoto de Açafrão', 'Cordeiro assado por longas horas, com redução do próprio molho e vinho tinto, sobre risoto de açafrão.', '169', 'Baixa temperatura'],
      ['picanha-de-tira-black-angus-grelhada-biro-biro', 'Picanha Black Angus e Biro-Biro', 'Picanha de tira no forno a carvão, arroz biro-biro, fritas, vinagrete, chimichurri e farofa da casa.', '210', 'Forno a carvão'],
      ['parmegiana-de-filet-mignon-angus-chips-de-batata-c', 'Parmegiana de Filé Mignon Angus', 'Empanado e gratinado com muçarela e molho de tomate artesanal, com arroz e chips de batata.', '154', 'Para matar a vontade'],
      ['bife-a-wellington', 'Bife à Wellington', 'Filé envolto em ragu de cogumelos, presunto cru e massa folhada, com molho Marsala, aspargos e tomates confit.', '189', 'Especial de fim de semana']
    ],
    mar: [
      ['polvo-grelhado-batatas-ao-murro', 'Polvo Grelhado e Batatas ao Murro', 'Polvo macio finalizado no forno a carvão com azeite de páprica, brócolis crispy e crisps de Parma.', '224', 'Forno a carvão'],
      ['robalo-ao-molho-de-camaroes', 'Robalo ao Molho de Camarões', 'Robalo assado, molho de tomates frescos, camarões e alcaparras, arroz de amêndoas e brócolis.', '194', 'Do mar'],
      ['robalo-misso-garden', 'Robalo Missô Garden', 'Robalo assado sobre molho de missô, com shitake, shimeji, aspargos e cenoura baby grelhados.', '172', 'Do mar'],
      ['salmao-assado-com-creme-de-espinafre-amendoas', 'Salmão com Creme de Espinafre', 'Salmão selado e finalizado no forno, creme de espinafre fresco, arroz com amêndoas e brócolis.', '149', 'Leve'],
      ['risoto-de-camaroes-cafe-journal', 'Risoto de Camarões Café Journal', 'Arbóreo com camarões rosa salteados em ervas e vinho branco, molho fumê e tomate concassé.', '198', 'Risoto'],
      ['risoto-de-pera-glaceada-gorgonzola-nozes', 'Risoto de Pera, Gorgonzola e Nozes', 'Peras salteadas na manteiga, gorgonzola derretido e nozes crocantes. Doce e salgado no ponto.', '129', 'Vegetariano']
    ],
    entradas: [
      ['camembert-folhado-com-frutas-vermelhas-cogumelos-f', 'Camembert Folhado', 'Camembert assado em massa folhada, coulis de frutas vermelhas, cogumelos salteados e figos flambados.', '115', 'Destaque da casa'],
      ['burrata-artesanal-cafe-journal', 'Burrata Artesanal', 'Com pesto clássico, azeite, mini tomates e manjericão. Pães de fermentação natural para acompanhar.', '94', 'Vegetariano'],
      ['tartare-de-salmao-cafe-journal', 'Tartare de Salmão', 'Salmão fresco em cubos, castanha-do-pará, ciboulette, flor de sal e raspas de limão siciliano.', '92', 'Também na versão leve'],
      ['steak-tartare-classico-chips-de-batata-crocante', 'Steak Tartare Clássico', 'Filé Angus picado na ponta da faca, alcaparras, cebola roxa, picles e chips de batata crocantes.', '119', 'Também na versão leve'],
      ['mix-de-pasteizinhos', 'Mix de Pasteizinhos', 'Crocantes, feitos na hora: carne, queijo e camarão. Para dividir com a mesa.', '76', '9 unidades'],
      ['croquetas-de-gruyere-e-cubinhos-de-jamon-serrano', 'Croquetas de Gruyère e Jamón', 'Cremosas por dentro, crocantes no panko, com geleia de pimenta dedo-de-moça e Grana Padano.', '74', '10 unidades']
    ],
    doces: [
      ['pudim-classico-25-anos-de-tradicao', 'Pudim Clássico de 25 anos', 'Cremoso, sem furinhos, com calda de caramelo artesanal. A sobremesa mais querida da casa há mais de duas décadas.', '39', 'A mais pedida'],
      ['esfera-de-chocolate-belga-po-de-ouro', 'Esfera de Chocolate Belga e Pó de Ouro', 'Chocolate belga meio amargo, brownie, sorvete de baunilha e ganache quente derramada na mesa.', '65', 'Para impressionar'],
      ['gran-gateau-de-doce-de-leite-sorvete-rochinha', 'Gran Gâteau de Doce de Leite', 'Doce de leite de búfala assado na hora, sorvete Rochinha de baunilha e farofa de nozes.', '62', 'Quente'],
      ['cocada-quente-com-sorvete-nozes', 'Cocada Quente com Sorvete', 'Cocada de forno com coco fresco e limão siciliano, sorvete de baunilha e farofa de nozes.', '45', 'Brasileira'],
      ['creme-brulee-cumaru', 'Crème Brûlée de Cumaru', 'Creme infusionado com cumaru e baunilha, crosta maçaricada na hora.', '45', 'Clássico francês'],
      ['mini-churros-com-doce-de-leite-de-bufala', 'Mini Churros', 'Açúcar e canela, com doce de leite de búfala ou ganache de chocolate belga.', '48', 'Para dividir']
    ]
  };
  var DRINKS = [
    ['g-t-sophia', 'G&T Sophia', 'Gin, limão taiti, tônica, xarope de rosas e gelo picado, finalizado com uma mini rosa.', '48', 'Dos mais pedidos'],
    ['carallijo-com-gelo-diamante', 'Carajillo com gelo diamante', 'Espresso Lavazza supergelado com licor 43, servido sobre gelo em forma de diamante.', '55', 'Autoral'],
    ['dry-tomato-cafe-journal', 'Dry Tomato Café Journal', 'Vodka, tomate-cereja macerado, manjericão, Cointreau e geleia de pimenta, com borda de sal.', '55', 'Autoral'],
    ['dama-da-noite', 'Dama da Noite', 'Gin, calda de amora artesanal, tangerina fresca e amarena.', '52', 'Autoral'],
    ['purple-gin', 'Purple Gin', 'Gin Black Berry, Maraschino, Lillet e limão siciliano, servido com alcaparrones.', '52', 'Autoral'],
    ['negroni', 'Negroni', 'Gin, vermute e bitter, sobre cubo único de gelo.', '52', 'Clássico'],
    ['vino-vitale', 'Vino Vitale', '“Vinho” de beterraba feito na casa, laranja, morangos e tônica. Sem álcool.', '39', 'Mocktail'],
    ['serenata', 'Serenata', 'Chá branco, flor de laranjeira, limão siciliano e manjericão. Sem álcool.', '39', 'Mocktail']
  ];

  var lista = $('#cartaLista'), img = $('#cartaImg'), cap = $('#cartaCap'), swapT;
  function src(slug, pasta) { return 'img/' + (pasta || 'pratos') + '/' + slug + '.webp'; }
  function show(li) {
    $$('.prato', lista).forEach(function (p) { p.classList.toggle('on', p === li); });
    var s = src(li.getAttribute('data-img')), nome = li.getAttribute('data-nome');
    if (img.getAttribute('src') === s) return;
    img.classList.add('swap');
    clearTimeout(swapT);
    swapT = setTimeout(function () {
      var pre = new Image();
      pre.onload = pre.onerror = function () { img.src = s; img.alt = nome; cap.textContent = nome; img.classList.remove('swap'); };
      pre.src = s;
    }, reduce ? 0 : 220);
  }
  function renderCat(cat) {
    lista.innerHTML = CARTA[cat].map(function (d) {
      return '<li class="prato" tabindex="0" data-img="' + esc(d[0]) + '" data-nome="' + esc(d[1]) + '">' +
        '<img class="thumb" src="' + src(d[0]) + '" alt="" loading="lazy" width="96" height="96">' +
        '<h3>' + esc(d[1]) + '</h3><span class="preco">R$ ' + esc(d[3]) + '</span><p>' + esc(d[2]) + '</p><small>' + esc(d[4]) + '</small></li>';
    }).join('');
    var first = $('.prato', lista);
    first.classList.add('on');
    img.src = src(first.getAttribute('data-img'));
    img.alt = cap.textContent = first.getAttribute('data-nome');
    $$('.prato', lista).forEach(function (li) {
      li.addEventListener('mouseenter', function () { show(li); });
      li.addEventListener('focus', function () { show(li); });
      li.addEventListener('click', function () { show(li); });
    });
  }
  $$('.tabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.tabs button').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
      renderCat(b.getAttribute('data-cat'));
      if (b.scrollIntoView && window.innerWidth < 600) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  renderCat('massas');
  // pré-carrega as fotos grandes do cardápio depois que a página assenta
  window.addEventListener('load', function () {
    setTimeout(function () { Object.keys(CARTA).forEach(function (k) { CARTA[k].forEach(function (d) { (new Image()).src = src(d[0]); }); }); }, 2500);
  });

  /* ---------- drinks ---------- */
  $('#railDrinks').innerHTML = DRINKS.map(function (d) {
    return '<figure class="dk"><div class="dk__img"><img src="' + src(d[0], 'drinks') + '" alt="' + esc(d[1]) + '" loading="lazy" width="900" height="1200"><span class="dk__tag">' + esc(d[4]) + '</span></div>' +
      '<figcaption><h3>' + esc(d[1]) + '<span>R$ ' + esc(d[3]) + '</span></h3><p>' + esc(d[2]) + '</p></figcaption></figure>';
  }).join('');

  /* ---------- trilhos (drinks e fotos da casa) ---------- */
  $$('.rail__ctl').forEach(function (ctl) {
    var rail = document.getElementById(ctl.getAttribute('data-rail')), bar = $('.rail__bar span', ctl);
    function railBar() {
      var max = rail.scrollWidth - rail.clientWidth;
      var w = Math.max(12, rail.clientWidth / rail.scrollWidth * 100);
      bar.style.width = w + '%';
      bar.style.left = (max > 0 ? rail.scrollLeft / max : 0) * (100 - w) + '%';
    }
    rail.addEventListener('scroll', railBar, { passive: true });
    window.addEventListener('resize', railBar);
    window.addEventListener('load', railBar);
    railBar();
    $$('.arw', ctl).forEach(function (b) {
      b.addEventListener('click', function () {
        rail.scrollBy({ left: +b.getAttribute('data-dir') * rail.clientWidth * 0.7, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    var drag = null;
    rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; drag = { x: e.clientX, s: rail.scrollLeft }; rail.style.scrollSnapType = 'none'; });
    window.addEventListener('pointermove', function (e) { if (drag) rail.scrollLeft = drag.s - (e.clientX - drag.x); });
    window.addEventListener('pointerup', function () { if (drag) { drag = null; rail.style.scrollSnapType = ''; } });
    rail.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  /* ---------- dia e noite (rolagem) ---------- */
  var dn = $('.dn'), dnTick = false;
  function dnUpdate() {
    dnTick = false;
    var r = dn.getBoundingClientRect(), total = r.height - window.innerHeight;
    var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
    p = Math.min(1, Math.max(0, (p - 0.15) / 0.7));
    dn.style.setProperty('--p', p.toFixed(3));
    dn.classList.toggle('noite', p > 0.5);
  }
  if (reduce) { dn.style.height = 'auto'; dn.style.setProperty('--p', '1'); dn.classList.add('noite'); }
  else {
    window.addEventListener('scroll', function () { if (!dnTick) { dnTick = true; requestAnimationFrame(dnUpdate); } }, { passive: true });
    window.addEventListener('resize', dnUpdate);
    dnUpdate();
  }

  /* ---------- orçamento de evento → WhatsApp ---------- */
  $$('[data-tipo]').forEach(function (a) {
    a.addEventListener('click', function () {
      var r = orc.querySelector('input[name="tipo"][value="' + a.getAttribute('data-tipo') + '"]');
      if (r) r.checked = true;
    });
  });
  var erro = $('#orcErro');
  orc.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = orc.elements;
    var nome = f.nome.value.trim().slice(0, 60);
    if (!nome) { erro.textContent = 'Coloque o seu nome para a gente saber com quem falar.'; f.nome.focus(); return; }
    erro.textContent = '';
    var tipo = orc.querySelector('input[name="tipo"]:checked').value;
    var linhas = ['Olá! Vim pelo site do Café Journal e quero um orçamento de evento ' + tipo.toLowerCase() + '.', 'Nome: ' + nome];
    if (f.data.value) {
      var p = f.data.value.split('-');
      if (p.length === 3) linhas.push('Data: ' + p[2] + '/' + p[1] + '/' + p[0]);
    }
    var n = parseInt(f.pessoas.value, 10);
    if (n > 0 && n <= 500) linhas.push('Convidados: ' + n);
    var oc = f.ocasiao.value.trim().slice(0, 80);
    if (oc) linhas.push('Ocasião: ' + oc);
    window.open(wa(linhas.join('\n')), '_blank', 'noopener');
  });

  /* ---------- mapa sob demanda (não carrega o Google até o clique) ---------- */
  $('#mapBtn').addEventListener('click', function () {
    var box = $('#mapa');
    var fr = document.createElement('iframe');
    fr.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Café Journal, Alameda dos Anapurus, 1121, Moema, São Paulo') + '&output=embed';
    fr.title = 'Mapa do Café Journal em Moema';
    fr.loading = 'lazy';
    fr.referrerPolicy = 'strict-origin-when-cross-origin';
    box.innerHTML = '';
    box.appendChild(fr);
  });
})();
