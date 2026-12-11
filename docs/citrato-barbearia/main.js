(function () {
  'use strict';
  var WA = '5521974828518';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Sem zoom no celular: gesto de pinça e toque duplo (sem listener de touchmove) */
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
  $$('[data-wa]').forEach(function (a) {
    a.href = linkWa(a.getAttribute('data-wa'));
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });

  var ano = $('#ano'); if (ano) ano.textContent = new Date().getFullYear();

  /* Abertura: uma vez por sessão */
  var intro = $('#intro');
  function comecar() { document.body.classList.add('pronto'); }
  var viu = false;
  try { viu = sessionStorage.getItem('citrato-intro') === '1'; } catch (e) {}
  if (intro && !viu && !reduz) {
    intro.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var fechar = function () {
      if (intro.classList.contains('fim')) return;
      intro.classList.add('fim');
      document.documentElement.style.overflow = '';
      comecar();
      setTimeout(function () { intro.hidden = true; }, 700);
    };
    setTimeout(fechar, 2600);
    intro.addEventListener('click', fechar);
    try { sessionStorage.setItem('citrato-intro', '1'); } catch (e) {}
  } else {
    requestAnimationFrame(comecar);
  }

  /* Menu */
  var btn = $('#btnMenu'), menu = $('#menu');
  function abrirMenu(abre) {
    btn.setAttribute('aria-expanded', abre ? 'true' : 'false');
    btn.setAttribute('aria-label', abre ? 'Fechar menu' : 'Abrir menu');
    if (abre) {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('aberto'); });
      document.documentElement.style.overflow = 'hidden';
    } else {
      menu.classList.remove('aberto');
      document.documentElement.style.overflow = '';
      setTimeout(function () { if (btn.getAttribute('aria-expanded') === 'false') menu.hidden = true; }, 350);
    }
  }
  btn.addEventListener('click', function () { abrirMenu(btn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { abrirMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!menu.hidden) abrirMenu(false); fecharLuz(); }
  });

  /* Aberto agora (fuso de São Paulo, mesmo do Rio) */
  var HORAS = { 0: null, 1: null, 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 22], 6: [9, 18] };
  var NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function agoraRio() {
    try {
      var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      var d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
      return { dia: d, h: parseInt(o.hour, 10) + parseInt(o.minute, 10) / 60 };
    } catch (e) { var n = new Date(); return { dia: n.getDay(), h: n.getHours() + n.getMinutes() / 60 }; }
  }
  function proximaAbertura(dia) {
    for (var i = 1; i <= 7; i++) {
      var d = (dia + i) % 7;
      if (HORAS[d]) return (i === 1 ? 'amanhã' : NOMES[d]) + ' às ' + HORAS[d][0] + 'h';
    }
    return '';
  }
  function atualizaStatus() {
    var a = agoraRio(), h = HORAS[a.dia], txt, aberto = false;
    if (h && a.h >= h[0] && a.h < h[1]) { aberto = true; txt = 'Aberto agora · até ' + h[1] + 'h'; }
    else if (h && a.h < h[0]) txt = 'Fechado · abre hoje às ' + h[0] + 'h';
    else txt = 'Fechado · abre ' + proximaAbertura(a.dia);
    ['#statusHero', '#statusVisite'].forEach(function (s) {
      var el = $(s); if (!el) return;
      el.textContent = txt;
      el.classList.toggle('aberto', aberto);
      el.classList.toggle('fechado', !aberto);
    });
    $$('.horas tr').forEach(function (tr) { tr.classList.toggle('hoje', +tr.getAttribute('data-dia') === a.dia); });
  }
  atualizaStatus();
  setInterval(atualizaStatus, 60000);

  /* Hero: troca de fotos dentro da cápsula */
  var fotos = $$('#heroFotos img'), num = $('#heroNum'), atual = 0;
  if (fotos.length > 1 && !reduz) {
    setInterval(function () {
      if (document.hidden) return;
      fotos[atual].classList.remove('on');
      atual = (atual + 1) % fotos.length;
      fotos[atual].classList.add('on');
      if (num) num.textContent = ('0' + (atual + 1)).slice(-2);
    }, 3400);
  }

  /* Revelar ao rolar */
  var reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduz) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visto'); });
  }

  /* Montador de dose */
  var doses = $$('.dose'), lista = $('#receitaLista'), total = $('#receitaTotal'), enviar = $('#receitaEnviar'), nome = $('#nome'), dia = $('#dia');
  function brl(v) { return 'R$ ' + v.toLocaleString('pt-BR'); }
  function montaReceita() {
    var sel = doses.filter(function (d) { return d.getAttribute('aria-pressed') === 'true'; });
    var soma = 0, temConsulta = false;
    lista.textContent = '';
    if (!sel.length) {
      var li = document.createElement('li'); li.className = 'vazio'; li.textContent = 'Nenhuma dose destacada ainda.'; lista.appendChild(li);
    }
    sel.forEach(function (d) {
      var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
      var p = d.getAttribute('data-preco');
      a.textContent = d.getAttribute('data-nome');
      if (p) { soma += +p; b.textContent = brl(+p); } else { temConsulta = true; b.textContent = 'consulte'; }
      li.appendChild(a); li.appendChild(b); lista.appendChild(li);
    });
    total.textContent = brl(soma) + (temConsulta ? ' +' : '');
    var n = (nome.value || '').trim().slice(0, 40);
    var msg = 'Oi! Vim pelo site da Citrato' + (n ? ', aqui é ' + n : '') + '.\n';
    if (sel.length) {
      msg += 'Quero marcar:\n' + sel.map(function (d) {
        var p = d.getAttribute('data-preco');
        return '• ' + d.getAttribute('data-nome') + (p ? ' (' + brl(+p) + ')' : '');
      }).join('\n');
      if (soma) msg += '\nTotal estimado: ' + brl(soma) + (temConsulta ? ' + itens a consultar' : '');
    } else {
      msg += 'Quero marcar um horário.';
    }
    if (dia.value) msg += '\nMelhor dia: ' + dia.value + '.';
    msg += '\nQual horário vocês têm?';
    enviar.href = linkWa(msg);
  }
  doses.forEach(function (d) {
    d.addEventListener('click', function () {
      d.setAttribute('aria-pressed', d.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      montaReceita();
    });
  });
  nome.addEventListener('input', montaReceita);
  dia.addEventListener('change', montaReceita);
  montaReceita();

  /* Galeria: presa no desktop, rolagem lateral no celular */
  var result = $('#resultados'), trilho = $('#trilho'), barra = $('#trilhoBarra');
  var desk = window.matchMedia('(min-width: 1025px)');
  var distancia = 0;
  function medeGaleria() {
    if (desk.matches && !reduz) {
      result.classList.add('preso');
      trilho.style.transform = '';
      distancia = Math.max(0, trilho.scrollWidth - window.innerWidth);
      result.style.setProperty('--alt', (window.innerHeight + distancia) + 'px');
    } else {
      result.classList.remove('preso');
      result.style.removeProperty('--alt');
      trilho.style.transform = '';
      distancia = 0;
    }
    rolagem();
  }
  function rolagem() {
    if (result.classList.contains('preso')) {
      var r = result.getBoundingClientRect();
      var prog = Math.min(1, Math.max(0, -r.top / Math.max(1, distancia)));
      trilho.style.transform = 'translate3d(' + (-prog * distancia).toFixed(1) + 'px,0,0)';
      barra.style.transform = 'scaleX(' + Math.max(0.08, prog) + ')';
    }
  }
  trilho.addEventListener('scroll', function () {
    if (result.classList.contains('preso')) return;
    var max = trilho.scrollWidth - trilho.clientWidth;
    barra.style.transform = 'scaleX(' + Math.max(0.08, max > 0 ? trilho.scrollLeft / max : 1) + ')';
  }, { passive: true });

  /* Um único laço de rolagem */
  var topo = $('#topo'), flutua = $('.flutua'), pedido = false, escondeFlutua = false;
  /* O botão flutuante sai de cena onde já existe um botão de WhatsApp grande */
  if ('IntersectionObserver' in window) {
    var visiveis = new Set();
    var ioF = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) visiveis.add(en.target); else visiveis.delete(en.target); });
      escondeFlutua = visiveis.size > 0;
      aoRolar();
    });
    ['.receita', '.visite__acoes', '.rodape', '.hero__acoes'].forEach(function (s) { var el = $(s); if (el) ioF.observe(el); });
  }
  function aoRolar() {
    pedido = false;
    var y = window.scrollY || window.pageYOffset;
    topo.classList.toggle('solido', y > 40);
    flutua.classList.toggle('ver', y > window.innerHeight * 0.7 && !escondeFlutua);
    rolagem();
  }
  window.addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(aoRolar); } }, { passive: true });
  var tReset;
  window.addEventListener('resize', function () { clearTimeout(tReset); tReset = setTimeout(medeGaleria, 150); });
  window.addEventListener('load', medeGaleria);
  medeGaleria(); aoRolar();

  /* Foto ampliada */
  var luz = $('#luz'), luzImg = $('#luzImg'), ultimoFoco = null;
  function abrirLuz(src, alt) {
    ultimoFoco = document.activeElement;
    luzImg.src = src; luzImg.alt = alt || '';
    luz.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    $('#luzFechar').focus();
  }
  function fecharLuz() {
    if (luz.hidden) return;
    luz.hidden = true; luzImg.src = 'data:,';
    document.documentElement.style.overflow = '';
    if (ultimoFoco) ultimoFoco.focus();
  }
  $$('.card img').forEach(function (img) {
    img.parentNode.addEventListener('click', function () { abrirLuz(img.getAttribute('data-g'), img.alt); });
  });
  $('#luzFechar').addEventListener('click', fecharLuz);
  luz.addEventListener('click', function (e) { if (e.target === luz) fecharLuz(); });

  /* Mapa só carrega no clique */
  var mapaBtn = $('#mapaAbrir');
  mapaBtn.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://www.google.com/maps?q=Citrato+Barbearia,+R.+General+Azeredo,+382+-+Realengo,+Rio+de+Janeiro+-+RJ&output=embed';
    f.title = 'Mapa da Citrato Barbearia em Realengo';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    mapaBtn.replaceWith(f);
  });
})();
