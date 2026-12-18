(function () {
  'use strict';
  var WA = '5511965505695';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Sem zoom no celular: pinça (gesturestart) e toque duplo. Sem listener de touchmove. */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });
  var ultimoToque = 0;
  document.addEventListener('touchend', function (e) {
    var agora = Date.now();
    if (agora - ultimoToque < 300 && !e.target.closest('a,button,label,summary,input,select')) e.preventDefault();
    ultimoToque = agora;
  }, { passive: false });

  /* WhatsApp */
  function linkWa(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }
  function prepWa(a, msg) { a.href = linkWa(msg); a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  $$('[data-wa]').forEach(function (a) { prepWa(a, a.getAttribute('data-wa')); });

  var ano = $('#ano'); if (ano) ano.textContent = new Date().getFullYear();

  var aviso = $('#aviso'), avisoT;
  function avisar(t) {
    aviso.textContent = t; aviso.classList.add('on');
    clearTimeout(avisoT); avisoT = setTimeout(function () { aviso.classList.remove('on'); }, 2600);
  }

  /* Abertura: uma vez por sessão. Terra seca -> céu azul com o coração */
  var intro = $('#intro');
  var viu = false;
  try { viu = sessionStorage.getItem('rld-intro') === '1'; } catch (e) {}
  if (intro && !viu && !reduz) {
    intro.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var t1, t2;
    var fechar = function () {
      if (intro.classList.contains('fim')) return;
      clearTimeout(t1); clearTimeout(t2);
      intro.classList.add('fim');
      document.documentElement.style.overflow = '';
      try { sessionStorage.setItem('rld-intro', '1'); } catch (e) {}
      setTimeout(function () { intro.hidden = true; }, 800);
    };
    t1 = setTimeout(function () { intro.classList.add('cor'); }, 2300);
    t2 = setTimeout(fechar, 4900);
    $('.intro-pular', intro).addEventListener('click', fechar);
    intro.addEventListener('click', function (e) { if (e.target === intro) fechar(); });
  }

  /* Topo */
  var topo = $('#topo'), flutua = $('.flutua');
  var hero = $('.hero'), heroH = hero.offsetHeight;
  var hist = $('.historia');
  var tick = false;
  function rolar() {
    tick = false;
    var y = window.scrollY || window.pageYOffset;
    topo.classList.toggle('solido', y > 40);
    flutua.classList.toggle('on', y > heroH * 0.6);
    /* a cor volta conforme a pessoa desce: terra seca vira céu */
    var p = Math.min(1, Math.max(0, y / (heroH * 0.7)));
    hero.style.setProperty('--seca', (1 - p).toFixed(3));
    var r = hist.getBoundingClientRect();
    var q = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (r.height * 0.9)));
    hist.style.setProperty('--ceu-p', q.toFixed(3));
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(rolar); } }, { passive: true });
  window.addEventListener('resize', function () { heroH = hero.offsetHeight; rolar(); });
  rolar();

  /* Menu */
  var burger = $('.burger'), menu = $('#menu');
  function abrirMenu(abre) {
    burger.setAttribute('aria-expanded', abre ? 'true' : 'false');
    burger.setAttribute('aria-label', abre ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('menu-on', abre);
    if (abre) {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('aberto'); });
      document.documentElement.style.overflow = 'hidden';
    } else {
      menu.classList.remove('aberto');
      document.documentElement.style.overflow = '';
      setTimeout(function () { if (!menu.classList.contains('aberto')) menu.hidden = true; }, 300);
    }
  }
  burger.addEventListener('click', function () { abrirMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { abrirMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-on')) abrirMenu(false); });

  /* Próximo culto: domingo 18h30, horário de São Paulo */
  function agoraSP() {
    try {
      var s = new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' });
      return new Date(s);
    } catch (e) { return new Date(); }
  }
  (function () {
    var d = agoraSP(), dia = d.getDay(), min = d.getHours() * 60 + d.getMinutes();
    var falta = (7 - dia) % 7, txt, ini = 18 * 60 + 30;
    if (falta === 0 && min < ini) txt = 'Culto hoje, às 18h30';
    else if (falta === 0 && min < ini + 120) txt = 'Culto acontecendo agora';
    else {
      if (falta === 0) falta = 7;
      txt = falta === 1 ? 'Próximo culto: amanhã, 18h30' : 'Próximo culto: domingo, 18h30 (em ' + falta + ' dias)';
    }
    $('#proximo').textContent = txt;
    $('#culto-quando').textContent = txt;
  })();

  /* Revelar */
  if ('IntersectionObserver' in window && !reduz) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('.revela').forEach(function (el) { io.observe(el); });
  } else { $$('.revela').forEach(function (el) { el.classList.add('visto'); }); }

  /* Mesa: trilho de projetos */
  var trilho = $('#trilho'), lugares = $$('.lugar', trilho), pontos = $('.mesa-pontos');
  lugares.forEach(function () { pontos.appendChild(document.createElement('i')); });
  var bolinhas = $$('i', pontos);
  function atual() {
    var c = trilho.scrollLeft + trilho.clientWidth / 2, melhor = 0, dist = 1e9;
    lugares.forEach(function (l, i) { var m = l.offsetLeft + l.offsetWidth / 2, dd = Math.abs(m - c); if (dd < dist) { dist = dd; melhor = i; } });
    return melhor;
  }
  function marcar() { var a = atual(); bolinhas.forEach(function (b, i) { b.classList.toggle('on', i === a); }); }
  trilho.addEventListener('scroll', function () { requestAnimationFrame(marcar); }, { passive: true });
  marcar();
  function irPara(i) {
    i = Math.max(0, Math.min(lugares.length - 1, i));
    var l = lugares[i];
    trilho.scrollTo({ left: l.offsetLeft - (trilho.clientWidth - l.offsetWidth) / 2, behavior: reduz ? 'auto' : 'smooth' });
  }
  $$('.seta').forEach(function (b) { b.addEventListener('click', function () { irPara(atual() + Number(b.getAttribute('data-dir'))); }); });

  /* Detalhe de cada projeto (textos do site oficial do Instituto) */
  var P = {
    maos: {
      t: 'Mãos que Alimentam',
      f: ['maos-3', 'maos-2', 'maos-4', 'maos-1', 'maos-marmita'],
      p: ['Uma refeição quente para quem vive na rua da região. Um marmitex de cada vez, um abraço e uma troca de experiência a cada encontro.',
          'Cada doação leva mais que comida: leva calor humano, dignidade e esperança para quem quase sempre é esquecido.'],
      n: ['Marmitex', 'Alimentos para o preparo', 'Descartáveis', 'Voluntários para a entrega'],
      w: 'Olá! Quero ajudar o projeto Mãos que Alimentam (marmitex para quem vive na rua).'
    },
    cesta: {
      t: 'Cesta Solidária',
      f: ['cesta-2', 'cesta-1', 'cesta-3', 'cesta-4', 'cesta-5'],
      p: ['Cesta básica para lares de baixa renda da comunidade. Cada cesta é um passo para um prato cheio e uma esperança renovada.',
          'Doar uma cesta é mostrar para a família que ninguém ali está esquecido.'],
      n: ['Cesta básica completa', 'Arroz e feijão', 'Óleo, açúcar e café', 'Leite'],
      w: 'Olá! Quero doar para o projeto Cesta Solidária.'
    },
    feira: {
      t: 'Feirinha',
      f: ['feira-1', 'feira-2', 'feira-3', 'feira-4', 'feira-5'],
      p: ['Produtos de feira direto para a mesa de famílias carentes. Em parceria com comércios locais, o Instituto junta fruta, verdura e legume de qualidade e distribui para quem mais precisa.',
          'Juntos, cestas vazias viram mesas fartas.'],
      n: ['Frutas', 'Verduras e legumes', 'Comércios parceiros', 'Transporte'],
      w: 'Olá! Quero ajudar o projeto Feirinha (frutas, verduras e legumes).'
    },
    bebe: {
      t: 'Bebê a Bordo',
      f: ['bebe-2', 'bebe-1', 'bebe-3', 'bebe-4', 'bebe-5'],
      p: ['Apoio para gestantes de baixa renda e seus bebês. Cada vida nova merece começar com amor, conforto e dignidade.',
          'Cada fralda e cada roupinha dá à mãe a certeza de que ela não está sozinha.'],
      n: ['Fraldas', 'Roupas de bebê', 'Itens de higiene', 'Enxoval'],
      w: 'Olá! Quero doar para o projeto Bebê a Bordo (fraldas e roupas de bebê).'
    },
    crianca: {
      t: 'Criança Feliz',
      f: ['crianca-1', 'crianca-2', 'crianca-4', 'crianca-6', 'crianca-7', 'crianca-8'],
      p: ['Toda criança merece a alegria de um presente, roupa nova e um calçado que sirva. No Criança Feliz, padrinhos e madrinhas se ligam a crianças cadastradas e mandam presentes nos eventos do ano.',
          'É uma troca de amor: a criança sabe que tem alguém torcendo por ela.'],
      n: ['Padrinhos e madrinhas', 'Brinquedos', 'Roupas e calçados', 'Doces para as festas'],
      w: 'Olá! Quero ser padrinho/madrinha no projeto Criança Feliz.'
    },
    mob: {
      t: 'Mobilidade Amiga',
      f: ['mob-2', 'mob-1', 'mob-3'],
      p: ['Equipamentos de mobilidade para pessoas com necessidades especiais. Cada cadeira de rodas, andador ou muleta abre a porta para a liberdade e a autonomia.',
          'Seja grande ou pequena, a sua doação faz diferença real.'],
      n: ['Cadeira de rodas', 'Cadeira de banho', 'Andador', 'Muletas'],
      w: 'Olá! Tenho um equipamento de mobilidade (cadeira, andador ou muleta) para doar ao projeto Mobilidade Amiga.'
    }
  };
  var dlg = $('#projeto');
  function abrirProj(k, idx) {
    var d = P[k]; if (!d) return;
    $('#proj-num').textContent = 'Lugar ' + (idx + 1) + ' de 6';
    $('#proj-titulo').textContent = d.t;
    var fotos = $('#proj-fotos'); fotos.innerHTML = '';
    d.f.forEach(function (n) {
      var im = document.createElement('img'); im.src = 'img/' + n + '.webp'; im.alt = 'Foto do projeto ' + d.t; im.loading = 'lazy'; im.decoding = 'async';
      fotos.appendChild(im);
    });
    var tx = $('#proj-texto'); tx.innerHTML = '';
    d.p.forEach(function (s) { var p = document.createElement('p'); p.textContent = s; tx.appendChild(p); });
    var ul = $('#proj-precisa'); ul.innerHTML = '';
    d.n.forEach(function (s) { var li = document.createElement('li'); li.textContent = s; ul.appendChild(li); });
    prepWa($('#proj-wa'), d.w);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    document.documentElement.style.overflow = 'hidden';
    fotos.scrollLeft = 0; fotos.scrollTop = 0;
  }
  lugares.forEach(function (l, i) { l.addEventListener('click', function () { abrirProj(l.getAttribute('data-proj'), i); }); });
  function prepDialog(d) {
    $('.fechar', d).addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
  }
  prepDialog(dlg);

  /* Doação: monta a mensagem e o coração cresce */
  var itens = $$('.itens input'), enviar = $('#doar-enviar'), nota = $('#doar-nota'), coracao = $('#coracao'), cn = $('#coracao-n');
  function atualizaDoacao() {
    var marcados = itens.filter(function (i) { return i.checked; }).map(function (i) { return i.value; });
    var n = marcados.length;
    cn.textContent = n;
    coracao.classList.toggle('tem', n > 0);
    coracao.style.setProperty('--s', (1 + Math.min(n, 6) * 0.05).toFixed(2));
    coracao.classList.remove('bate'); void coracao.offsetWidth; coracao.classList.add('bate');
    if (n) {
      prepWa(enviar, 'Olá! Vi o site do Instituto Resgate em Lo-Debar e quero doar:\n- ' + marcados.join('\n- ') + '\n\nComo faço para entregar?');
      enviar.removeAttribute('aria-disabled');
      nota.textContent = n === 1 ? '1 item marcado. O pouco vira muito.' : n + ' itens marcados. O pouco vira muito.';
    } else {
      enviar.href = '#'; enviar.removeAttribute('target');
      enviar.setAttribute('aria-disabled', 'true');
      nota.textContent = 'Marque pelo menos um item.';
    }
  }
  itens.forEach(function (i) { i.addEventListener('change', atualizaDoacao); });
  enviar.setAttribute('aria-disabled', 'true');
  enviar.addEventListener('click', function (e) {
    if (enviar.getAttribute('aria-disabled') === 'true') { e.preventDefault(); avisar('Marque o que você quer doar'); }
  });

  /* Copiar PIX */
  $('#pix-copiar').addEventListener('click', function () {
    var chave = '37505322000100';
    var ok = function () { avisar('Chave PIX copiada'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(chave).then(ok, function () { copiaVelha(chave); ok(); });
    } else { copiaVelha(chave); ok(); }
  });
  function copiaVelha(t) {
    var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* Galeria com lupa */
  var lupa = $('#lupa'), lupaImg = $('#lupa-img'), gs = $$('#gal .g'), gi = 0;
  function mostra(i) {
    gi = (i + gs.length) % gs.length;
    var img = $('img', gs[gi]);
    lupaImg.src = gs[gi].getAttribute('data-src'); lupaImg.alt = img.alt;
  }
  gs.forEach(function (g, i) {
    g.addEventListener('click', function () {
      mostra(i);
      if (lupa.showModal) lupa.showModal(); else lupa.setAttribute('open', '');
      document.documentElement.style.overflow = 'hidden';
    });
  });
  $('.lupa-seta.ant').addEventListener('click', function () { mostra(gi - 1); });
  $('.lupa-seta.prox').addEventListener('click', function () { mostra(gi + 1); });
  lupa.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') mostra(gi - 1); if (e.key === 'ArrowRight') mostra(gi + 1); });
  var sx = null;
  lupa.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lupa.addEventListener('touchend', function (e) {
    if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) mostra(gi + (dx < 0 ? 1 : -1));
  }, { passive: true });
  prepDialog(lupa);

  /* Mapa só carrega no clique */
  $('#mapa-btn').addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Rua Augusto Ferreira Ramos, 276 - Jardim Nove de Julho, São Paulo - SP, 03947-030') + '&output=embed';
    f.title = 'Mapa: Rua Augusto Ferreira Ramos, 276, Jardim Nove de Julho, São Paulo';
    f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    $('#mapa').innerHTML = ''; $('#mapa').appendChild(f);
  });
})();
