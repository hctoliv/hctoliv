/* Kiburguer · main.js */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- CONTATO: PENDENTE (o cliente ainda vai passar) ----------
     WA: só números com DDI e DDD, ex.: '5511999999999'.
     Enquanto estiver vazio, o WhatsApp abre para a pessoa escolher o contato. */
  var WA = '';
  var IG = ''; // ex.: 'kiburguer' (sem @)

  /* ---------- cardápio (cardápio oficial da Kiburguer) ---------- */
  // m = camadas do mini lanche (de cima pra baixo): pt pão topo, al alface, to tomate, ce cebola, pi picles,
  // mv maionese verde, mo molho, qj queijo, ba bacon, cc cebola caramelizada, ca carne, fr frango, pb pão base
  var LANCHES = [
    { n: 'X-Burger', p: 20, d: 'Blend 100% carne bovina e queijo.', t: [], m: ['pt', 'qj', 'ca', 'pb'] },
    { n: 'X-Burger Maionese Verde', p: 23, d: 'Blend 100% carne bovina, queijo e maionese verde caseira.', t: [], m: ['pt', 'mv', 'qj', 'ca', 'pb'] },
    { n: 'X-Bacon', p: 26, d: 'Blend 100% carne bovina, bacon e queijo.', t: ['bacon'], m: ['pt', 'ba', 'qj', 'ca', 'pb'] },
    { n: 'X-Salada', p: 26, d: 'Blend 100% carne bovina, queijo, alface, tomate e maionese verde.', t: ['salada'], m: ['pt', 'al', 'to', 'mv', 'qj', 'ca', 'pb'] },
    { n: 'X-Salada Bacon', p: 30, d: 'Blend 100% carne bovina, queijo, alface, tomate, bacon e maionese caseira.', t: ['salada', 'bacon'], m: ['pt', 'al', 'to', 'ba', 'qj', 'ca', 'pb'] },
    { n: 'Tasty Burger', p: 28, d: 'Blend 100% carne bovina, alface, tomate, cebola crua, picles, queijo e molho Tasty.', t: ['salada'], m: ['pt', 'al', 'to', 'ce', 'pi', 'mo', 'qj', 'ca', 'pb'] },
    { n: 'Big Burger', p: 33, d: 'Dois blends 100% carne bovina, alface, queijo, molho especial, cebola e picles.', t: ['salada', 'duplo'], m: ['pt', 'al', 'mo', 'qj', 'ca', 'ce', 'pi', 'qj', 'ca', 'pb'] },
    { n: 'X-Burger Duplo', p: 28, d: 'Dois blends 100% carne bovina e queijo.', t: ['duplo'], m: ['pt', 'qj', 'ca', 'qj', 'ca', 'pb'] },
    { n: 'Crispy Chicken', p: 20, d: 'Frango empanado crocante, alface, queijo e maionese verde.', t: ['salada', 'frango'], m: ['pt', 'al', 'mv', 'qj', 'fr', 'pb'] },
    { n: 'X-Cebola', p: 25, d: 'Blend 100% carne bovina, cebola caramelizada e queijo.', t: [], m: ['pt', 'cc', 'qj', 'ca', 'pb'] },
    { n: 'Especial', p: 26, d: 'Blend 100% carne bovina, ketchup, mostarda, cebola crua, picles e queijo.', t: [], m: ['pt', 'ce', 'pi', 'mo', 'qj', 'ca', 'pb'] }
  ];
  var COMBOS = [null, { n: 'Combo 1', p: 12, d: 'batata frita + bebida mini' }, { n: 'Combo 2', p: 15, d: 'batata frita + refrigerante lata' }];
  var BEBIDAS = ['Coca-Cola', 'Coca-Cola Zero', 'Guaraná', 'Guaraná Zero', 'Água'];
  var REFRIS = ['Coca-Cola', 'Coca-Cola Zero', 'Guaraná', 'Guaraná Zero'];
  var MOLHOS = ['Molho Tasty', 'Big Chefe', 'Maionese Verde'];
  var P_MOLHO = 5;

  function brl(v) { return 'R$ ' + v.toFixed(2).replace('.', ','); }
  function waLink(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }

  /* ---------- sem zoom no celular (iPhone ignora user-scalable) ---------- */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });

  /* ---------- abertura: a luz acende ---------- */
  var intro = $('#intro');
  function pronto() { document.body.classList.add('is-ready'); }
  function fecharIntro() {
    if (!intro || intro.hidden) { pronto(); return; }
    intro.classList.add('is-out');
    pronto();
    setTimeout(function () { intro.hidden = true; }, 520);
  }
  var viu = false;
  try { viu = sessionStorage.getItem('kib-intro') === '1'; } catch (e) {}
  if (intro && !viu && !reduz) {
    intro.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { intro.classList.add('is-on'); }); });
    try { sessionStorage.setItem('kib-intro', '1'); } catch (e) {}
    setTimeout(fecharIntro, 2600);
    $('#introSkip').addEventListener('click', fecharIntro);
  } else {
    requestAnimationFrame(pronto);
  }

  /* ---------- header e menu ---------- */
  var hdr = $('#hdr'), menuBtn = $('#menuBtn'), menu = $('#menu');
  function setMenu(abrir) {
    menu.hidden = !abrir;
    menuBtn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('is-locked', abrir);
    hdr.classList.toggle('is-solid', abrir || window.scrollY > 30);
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- contato ---------- */
  $$('[data-wa-simples]').forEach(function (a) { a.href = waLink('Olá, Kiburguer! Vim pelo site e queria fazer um pedido.'); });
  if (IG) {
    var igw = $('[data-ig-wrap]'), ig = $('[data-ig]');
    ig.href = 'https://www.instagram.com/' + IG + '/'; ig.textContent = '@' + IG; igw.hidden = false;
  }

  /* ---------- toast ---------- */
  var toast = $('#toast'), tTimer;
  function aviso(txt) {
    toast.textContent = txt; toast.classList.add('is-on');
    clearTimeout(tTimer); tTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 2200);
  }

  /* ---------- sheets (diálogos) ---------- */
  var aberto = null, ultimoFoco = null;
  function abrir(el) {
    if (aberto) fechar(aberto, true);
    ultimoFoco = document.activeElement;
    el.hidden = false; aberto = el;
    document.body.classList.add('is-locked');
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('is-on'); }); });
    var f = $('.sheet__x', el); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 60);
  }
  function fechar(el, rapido) {
    el = el || aberto; if (!el) return;
    el.classList.remove('is-on'); aberto = null;
    if (!(menu && !menu.hidden)) document.body.classList.remove('is-locked');
    if (rapido || reduz) el.hidden = true; else setTimeout(function () { if (!el.classList.contains('is-on')) el.hidden = true; }, 380);
    if (ultimoFoco && ultimoFoco.focus && !rapido) ultimoFoco.focus({ preventScroll: true });
  }
  $$('.sheet').forEach(function (s) {
    $$('[data-fechar]', s).forEach(function (b) { b.addEventListener('click', function () { fechar(s); }); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (aberto) fechar(aberto); else if (!menu.hidden) setMenu(false);
  });
  // foco preso dentro do diálogo aberto
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !aberto) return;
    var f = $$('button, input, a[href], [tabindex]:not([tabindex="-1"])', aberto).filter(function (x) { return !x.closest('[hidden]') && !x.disabled && x.offsetParent !== null; });
    if (!f.length) return;
    var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });

  /* ---------- lista do cardápio ---------- */
  var lista = $('#lista');
  var obs = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px' }) : null;

  LANCHES.forEach(function (l, i) {
    var li = document.createElement('li');
    li.className = 'item';
    li.setAttribute('data-t', l.t.join(' '));
    var mini = document.createElement('div'); mini.className = 'mini'; mini.setAttribute('aria-hidden', 'true');
    l.m.forEach(function (k) { var c = document.createElement('i'); c.className = 'm-' + k; mini.appendChild(c); });
    var num = document.createElement('span'); num.className = 'item__num'; num.textContent = String(i + 1).padStart(2, '0');
    var corpo = document.createElement('div'); corpo.className = 'item__corpo';
    var h = document.createElement('h3'); h.textContent = l.n;
    var p = document.createElement('p'); p.textContent = l.d;
    corpo.appendChild(h); corpo.appendChild(p);
    var lado = document.createElement('div'); lado.className = 'item__lado';
    var pr = document.createElement('span'); pr.className = 'preco'; pr.textContent = brl(l.p);
    var add = document.createElement('button'); add.type = 'button'; add.className = 'add'; add.textContent = '+';
    add.setAttribute('aria-label', 'Montar ' + l.n);
    add.addEventListener('click', function () { abrirMonta(i); });
    lado.appendChild(pr); lado.appendChild(add);
    li.appendChild(num); li.appendChild(mini); li.appendChild(corpo); li.appendChild(lado);
    li.style.transitionDelay = (i % 2) * 60 + 'ms';
    lista.appendChild(li);
    if (obs && !reduz) obs.observe(li); else li.classList.add('is-in');
  });

  // filtros
  $$('.filtros .chip').forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-f');
      $$('.filtros .chip').forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      $$('.item', lista).forEach(function (it) {
        var ok = f === 'todos' || it.getAttribute('data-t').split(' ').indexOf(f) > -1;
        it.hidden = !ok;
        if (ok) it.classList.add('is-in');
      });
    });
  });

  /* ---------- montador do lanche ---------- */
  var monta = $('#monta'), atual = null, qtd = 1;
  var gBeb = $('#grupoBebida'), bebidasEl = $('#bebidas'), molhosEl = $('#molhos');
  function pilula(nome, tipo, valor, grupo) {
    var lb = document.createElement('label'); lb.className = 'pil';
    var inp = document.createElement('input'); inp.type = tipo; inp.name = grupo; inp.value = valor;
    var sp = document.createElement('span'); sp.textContent = nome;
    lb.appendChild(inp); lb.appendChild(sp); return lb;
  }
  BEBIDAS.forEach(function (b, i) { var p = pilula(b, 'radio', b, 'bebida'); if (!i) $('input', p).checked = true; bebidasEl.appendChild(p); });
  MOLHOS.forEach(function (m) { molhosEl.appendChild(pilula(m, 'checkbox', m, 'molho')); });

  function lerMonta() {
    var c = +($('input[name="combo"]:checked', monta) || { value: 0 }).value;
    var beb = c ? ($('input[name="bebida"]:checked', monta) || {}).value : '';
    var mol = $$('input[name="molho"]:checked', monta).map(function (x) { return x.value; });
    var unit = LANCHES[atual].p + (c ? COMBOS[c].p : 0) + mol.length * P_MOLHO;
    return { c: c, beb: beb, mol: mol, unit: unit };
  }
  function atualizaMonta() {
    var r = lerMonta();
    gBeb.hidden = !r.c;
    $('#qVal').textContent = qtd;
    $('#montaTotal').textContent = brl(r.unit * qtd);
  }
  function abrirMonta(i) {
    atual = i; qtd = 1;
    var l = LANCHES[i];
    $('#montaNum').textContent = 'Lanche ' + String(i + 1).padStart(2, '0');
    $('#montaTit').textContent = l.n;
    $('#montaDesc').textContent = l.d + ' ' + brl(l.p);
    $('input[name="combo"][value="0"]', monta).checked = true;
    $$('input[name="molho"]', monta).forEach(function (x) { x.checked = false; });
    $('input[name="bebida"]', monta).checked = true;
    $('#montaObs').value = '';
    atualizaMonta();
    abrir(monta);
  }
  monta.addEventListener('change', atualizaMonta);
  $('#qMenos').addEventListener('click', function () { if (qtd > 1) { qtd--; atualizaMonta(); } });
  $('#qMais').addEventListener('click', function () { if (qtd < 20) { qtd++; atualizaMonta(); } });
  $('#montaOk').addEventListener('click', function () {
    var r = lerMonta(), l = LANCHES[atual];
    var det = [];
    if (r.c) det.push(COMBOS[r.c].n + ' (' + COMBOS[r.c].d + ', ' + r.beb + ')');
    if (r.mol.length) det.push('Molho extra: ' + r.mol.join(', '));
    var obsTxt = $('#montaObs').value.trim();
    if (obsTxt) det.push('Obs.: ' + obsTxt);
    addItem({ nome: l.n, det: det.join(' · '), unit: r.unit, q: qtd });
    fechar(monta);
    aviso(qtd + 'x ' + l.n + ' no pedido');
  });

  // bebidas avulsas
  var sabor = $('#sabor'), saboresEl = $('#sabores');
  REFRIS.forEach(function (r) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pil';
    b.innerHTML = '<span></span>'; b.firstChild.textContent = r;
    b.addEventListener('click', function () {
      addItem({ nome: 'Refrigerante', det: r, unit: 7, q: 1 }); fechar(sabor); aviso('Refrigerante ' + r + ' no pedido');
    });
    saboresEl.appendChild(b);
  });
  $$('[data-avulso]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.getAttribute('data-avulso') === 'agua') {
        addItem({ nome: 'Água', det: '', unit: 5, q: 1 }); aviso('Água no pedido');
        b.classList.add('is-ok'); b.textContent = '✓';
        setTimeout(function () { b.classList.remove('is-ok'); b.textContent = '+'; }, 900);
      } else abrir(sabor);
    });
  });

  /* ---------- comanda ---------- */
  var itens = [];
  var comanda = $('#comanda'), itensEl = $('#itens'), vazia = $('#vazia'), form = $('#pedidoForm'), fab = $('#fab');
  function total() { return itens.reduce(function (s, x) { return s + x.unit * x.q; }, 0); }
  function contagem() { return itens.reduce(function (s, x) { return s + x.q; }, 0); }
  function addItem(it) {
    var igual = itens.filter(function (x) { return x.nome === it.nome && x.det === it.det; })[0];
    if (igual) igual.q += it.q; else itens.push(it);
    render();
    fab.classList.remove('is-pop'); void fab.offsetWidth; fab.classList.add('is-pop');
  }
  function render() {
    itensEl.innerHTML = '';
    itens.forEach(function (x, i) {
      var li = document.createElement('li'); li.className = 'ci';
      var n = document.createElement('span'); n.className = 'ci__nome'; n.textContent = x.nome;
      var pr = document.createElement('span'); pr.className = 'ci__preco'; pr.textContent = brl(x.unit * x.q);
      var d = document.createElement('span'); d.className = 'ci__det'; d.textContent = x.det || ' ';
      var ctrl = document.createElement('span'); ctrl.className = 'ci__ctrl';
      var m = document.createElement('button'); m.type = 'button'; m.textContent = x.q > 1 ? '−' : '×';
      m.setAttribute('aria-label', x.q > 1 ? 'Tirar um ' + x.nome : 'Remover ' + x.nome);
      var q = document.createElement('span'); q.textContent = x.q;
      var p = document.createElement('button'); p.type = 'button'; p.textContent = '+'; p.setAttribute('aria-label', 'Mais um ' + x.nome);
      m.addEventListener('click', function () { if (x.q > 1) x.q--; else itens.splice(i, 1); render(); });
      p.addEventListener('click', function () { if (x.q < 20) x.q++; render(); });
      ctrl.appendChild(m); ctrl.appendChild(q); ctrl.appendChild(p);
      li.appendChild(n); li.appendChild(pr); li.appendChild(d); li.appendChild(ctrl);
      itensEl.appendChild(li);
    });
    var n = contagem();
    vazia.hidden = n > 0; form.hidden = n === 0;
    $$('[data-qtd]').forEach(function (el) { el.textContent = n; });
    var hq = $('.hdr__qtd'); if (hq) hq.hidden = n === 0;
    $$('[data-total]').forEach(function (el) { el.textContent = brl(total()); });
    fab.hidden = n === 0;
  }
  render();
  $$('[data-abrir-comanda]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!menu.hidden) setMenu(false);
      if (!itens.length) { location.hash = ''; document.getElementById('cardapio').scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' }); aviso('Escolha um lanche no cardápio'); return; }
      abrir(comanda);
    });
  });
  function tipo() { return ($('input[name="tipo"]:checked', form) || {}).value; }
  function pag() { return ($('input[name="pag"]:checked', form) || {}).value; }
  form.addEventListener('change', function () {
    $('#campoEnd').hidden = tipo() !== 'entrega';
    $('#campoTroco').hidden = pag() !== 'Dinheiro';
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var erro = $('#erro');
    var nome = $('#fNome').value.trim(), end = $('#fEnd').value.trim();
    if (!nome) { erro.textContent = 'Coloca seu nome pra Kiburguer saber de quem é o pedido.'; erro.hidden = false; $('#fNome').focus(); return; }
    if (tipo() === 'entrega' && !end) { erro.textContent = 'Falta o endereço de entrega.'; erro.hidden = false; $('#fEnd').focus(); return; }
    erro.hidden = true;
    var L = ['Olá, Kiburguer! Quero fazer um pedido pelo site:', ''];
    itens.forEach(function (x) {
      L.push(x.q + 'x ' + x.nome + ' (' + brl(x.unit * x.q) + ')');
      if (x.det) L.push('   ' + x.det);
    });
    L.push('', 'Total dos itens: ' + brl(total()));
    L.push(tipo() === 'entrega' ? 'Entrega em: ' + end : 'Vou retirar');
    var pg = 'Pagamento: ' + pag();
    var troco = $('#fTroco').value.trim();
    if (pag() === 'Dinheiro' && troco) pg += ' (troco para R$ ' + troco + ')';
    L.push(pg, 'Nome: ' + nome);
    window.open(waLink(L.join('\n')), '_blank', 'noopener');
  });

  /* ---------- scroll: um só loop ---------- */
  var stack = $('#stack'), camadas = $('#camadas');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (menu.hidden) hdr.classList.toggle('is-solid', y > 30);
    if (!reduz && stack) {
      var r = camadas.getBoundingClientRect(), vh = window.innerHeight;
      var total = r.height - vh;
      var p = total > 0 ? Math.min(1, Math.max(0, (-r.top + vh * 0.1) / (total * 0.6))) : 1;
      var e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      stack.style.setProperty('--p', e.toFixed(3));
      stack.classList.toggle('is-open', e > .55);
    }
  }
  if (reduz && stack) { stack.style.setProperty('--p', '1'); stack.classList.add('is-open'); }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- hero: o lanche segue o mouse ---------- */
  var stage = $('#heroStage');
  if (stage && !reduz && window.matchMedia('(hover: hover)').matches) {
    var burger = $('.hero__burger', stage);
    document.addEventListener('mousemove', function (e) {
      var x = e.clientX / window.innerWidth - .5, yy = e.clientY / window.innerHeight - .5;
      burger.style.setProperty('--mx', (x * 18).toFixed(1) + 'px');
      burger.style.setProperty('--my', (yy * 12).toFixed(1) + 'px');
      burger.style.setProperty('--rot', (x * 3).toFixed(2) + 'deg');
    }, { passive: true });
  }
})();
