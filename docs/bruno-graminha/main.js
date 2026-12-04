(function () {
  'use strict';

  // Número do WhatsApp da loja (só dígitos, com 55 + DDD). Vazio = o WhatsApp abre para escolher o contato.
  var WA = '';

  var D = window.BG, ITEMS = D.items, CATS = D.cats;
  var BYID = {}; ITEMS.forEach(function (p) { BYID[p.id] = p; });
  var CATN = {}; CATS.forEach(function (c) { CATN[c.id] = c.n; });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var app = $('#app');
  var BASE = location.origin + location.pathname;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function brl(v) { return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function img(f, s) { return 'img/p/' + f + '-' + (s || 'm') + '.webp'; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function waUrl(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }
  function sorted(list) { return list.slice().sort(function (a, b) { return a.o - b.o || CATS.findIndex(function (c) { return c.id === a.c; }) - CATS.findIndex(function (c) { return c.id === b.c; }); }); }
  function inCat(c) { return sorted(ITEMS.filter(function (p) { return p.c === c; })); }
  function find(name) { return ITEMS.filter(function (p) { return p.n === name; })[0]; }

  /* ---------- sem zoom no celular (pinça e toque duplo, inclusive iPhone) ---------- */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  // toque duplo: bloqueado por touch-action (pan-x pan-y / manipulation) no CSS, sem atrasar cliques rápidos.

  /* ---------- cards ---------- */
  function card(p, tag) {
    var a = p.f[0], b = p.f[1];
    var sz = p.s.length ? p.s.join(' · ') : '';
    return '<a class="card rv" href="#/produto/' + esc(p.id) + '">' +
      '<div class="card-img">' + (tag ? '<span class="tag">' + esc(tag) + '</span>' : '') +
      '<img src="' + img(a) + '" alt="' + esc(p.n) + '" width="480" height="600" loading="lazy" decoding="async">' +
      (b ? '<img src="' + img(b) + '" alt="" width="480" height="600" loading="lazy" decoding="async" aria-hidden="true">' : '') +
      '</div><p class="card-n">' + esc(p.n) + '</p><p class="card-p">' + brl(p.p) + '</p>' +
      (sz ? '<p class="card-s">' + esc(sz) + '</p>' : '') + '</a>';
  }
  function catChips(active) {
    return '<div class="cat-row">' +
      '<a class="chip" href="#/loja"' + (active === '' ? ' aria-current="page"' : '') + '>Tudo</a>' +
      CATS.map(function (c) { return '<a class="chip" href="#/loja/' + c.id + '"' + (active === c.id ? ' aria-current="page"' : '') + '>' + esc(c.n) + '</a>'; }).join('') +
      '</div>';
  }

  /* ---------- páginas ---------- */
  function home() {
    var news = [], perCat = {}, grp = {};
    sorted(ITEMS).forEach(function (p) {
      if (news.length >= 8 || /Teddy/.test(p.n) || grp[p.b] || (perCat[p.c] || 0) >= 2) return;
      grp[p.b] = 1; perCat[p.c] = (perCat[p.c] || 0) + 1; news.push(p);
    });
    var egip = ITEMS.filter(function (p) { return /Egípcio/.test(p.n) && !/Teddy/.test(p.n) && p.c === 'camisetas'; }).slice(0, 10);
    var conj = inCat('conjuntos');
    var editP = find('Camiseta Algodão Egípcio Basic Crown White') || egip[0];
    var tiles = ['camisetas', 'polos', 'conjuntos', 'bermudas-e-shorts', 'calcas', 'calcados', 'bones', 'oculos'].map(function (c) {
      var list = inCat(c), p = list[0];
      if (c === 'polos') p = list.filter(function (x) { return /Tricô Canelada/.test(x.n); })[0] || p;
      if (c === 'calcas') p = list[0];
      return '<a class="tile rv" href="#/loja/' + c + '"><img src="' + img(p.f[0]) + '" alt="" width="480" height="600" loading="lazy" decoding="async"><span>' + esc(CATN[c]) + '</span></a>';
    }).join('');

    return '' +
      '<section class="hero">' +
        '<div class="hero-img"><picture><source media="(min-width:900px)" srcset="img/hero-d.webp"><img src="img/hero-m.webp" alt="Bruno Graminha vestindo camiseta e bermuda off-white" width="1086" height="956" fetchpriority="high"></picture></div>' +
        '<div class="hero-box"><img class="crown" src="img/coroa-dourada.png" alt="" width="470" height="311">' +
          '<h1>Nova coleção</h1>' +
          '<p>Camisetas de algodão egípcio, polos, alfaiataria e tênis com a assinatura Bruno Graminha.</p>' +
          '<div class="hero-cta"><a class="btn btn-cream" href="#/loja">Ver a loja</a><a class="btn btn-ghost" href="#" data-wa="Olá! Vim pelo site e queria ver a nova coleção.">Comprar no WhatsApp</a></div>' +
        '</div>' +
      '</section>' +
      catChips(null) +
      '<section class="sec wrap pt-s"><div class="sec-hd"><h2>Novidades</h2><a href="#/loja">Ver tudo</a></div>' +
        '<div class="grid">' + news.map(function (p) { return card(p, 'Novo'); }).join('') + '</div></section>' +
      '<div class="perks">' +
        '<div class="perk"><b>WhatsApp</b><span>Dúvida de tamanho ou pedido, fale direto com a loja.</span></div>' +
        '<div class="perk"><b>Tabela de medidas</b><span>Em todas as peças, com centímetros reais.</span></div>' +
        '<div class="perk"><b>Até 10x no cartão</b><span>Pagamento seguro no checkout.</span></div>' +
        '<div class="perk"><b>Devolução em 7 dias</b><span>Não serviu ou não gostou, você devolve.</span></div>' +
      '</div>' +
      '<section class="sec wrap"><div class="sec-hd"><h2>Categorias</h2></div><div class="tiles">' + tiles + '</div></section>' +
      '<section class="sec edit"><div class="wrap edit-in">' +
        '<div class="edit-img rv"><img src="' + img(editP.f[0], 'g') + '" alt="' + esc(editP.n) + '" width="960" height="1200" loading="lazy" decoding="async"></div>' +
        '<div class="rv"><p class="eyebrow">Algodão egípcio</p><h2>A camiseta que você vai repetir</h2>' +
          '<p>Fio longo, toque macio e cor que aguenta lavagem. Modelagem que veste bem no ombro e no braço, sem apertar. Do básico com a coroa bordada ao brasão, em várias cores.</p>' +
          '<a class="btn btn-ink" href="#/loja/camisetas">Ver camisetas</a></div>' +
      '</div></section>' +
      '<section class="sec wrap"><div class="sec-hd"><h2>Algodão egípcio</h2><a href="#/loja/camisetas">Ver tudo</a></div>' +
        '<div class="rail">' + egip.map(function (p) { return card(p); }).join('') + '</div></section>' +
      '<section class="sec wrap pt0"><div class="sec-hd"><h2>Conjuntos prontos</h2><a href="#/loja/conjuntos">Ver tudo</a></div>' +
        '<div class="rail">' + conj.map(function (p) { return card(p); }).join('') + '</div></section>' +
      '<section class="sec wrap" id="duvidas"><div class="sec-hd"><h2>Dúvidas</h2></div>' + faqHtml() + '</section>' +
      '<section class="sec ig"><div class="wrap"><img class="crown" src="img/coroa-dourada.png" alt="" width="470" height="311" loading="lazy"><h2>@usebrunograminha</h2><p>Lançamentos e looks primeiro no Instagram.</p><a class="btn" href="https://instagram.com/usebrunograminha" target="_blank" rel="noopener noreferrer">Seguir no Instagram</a></div></section>';
  }

  var FAQ = [
    ['Como sei meu tamanho?', 'Cada peça tem a tabela de medidas logo acima do botão de compra. Se ficar em dúvida, mande sua altura e seu peso no WhatsApp que a gente indica o tamanho.'],
    ['Posso devolver ou trocar?', 'Sim. Em compra online você tem 7 dias depois de receber para devolver, como garante o Código de Defesa do Consumidor. Para trocar de tamanho, é só chamar no WhatsApp.'],
    ['Quais as formas de pagamento?', 'Cartão de crédito em até 10x e Pix, no checkout seguro da loja.'],
    ['Vocês enviam para todo o Brasil?', 'Sim. O frete e o prazo aparecem no checkout assim que você coloca o CEP.'],
    ['O que muda no algodão egípcio?', 'O fio é mais longo que o do algodão comum. A camiseta fica mais macia, faz menos bolinha e a cor dura mais.'],
    ['Posso comprar direto pelo WhatsApp?', 'Pode. Em cada peça tem o botão Comprar pelo WhatsApp, que já manda o nome, o tamanho e o link. Na sacola, o pedido inteiro vai numa mensagem só.']
  ];
  function faqHtml() {
    return '<div class="faq">' + FAQ.map(function (q) { return '<details><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>'; }).join('') + '</div>';
  }

  var shopState = { size: '', sort: 'rel' };
  function shop(cat) {
    var title = cat ? CATN[cat] : 'Toda a loja';
    if (cat && !CATN[cat]) return notFound();
    var list = cat ? inCat(cat) : sorted(ITEMS);
    var sizes = [];
    list.forEach(function (p) { p.s.forEach(function (s) { if (sizes.indexOf(s) < 0) sizes.push(s); }); });
    var ord = ['P', 'M', 'G', 'GG', 'XG', 'EGG', 'XGG'];
    sizes.sort(function (a, b) { var na = +a, nb = +b; if (!isNaN(na) && !isNaN(nb)) return na - nb; return ord.indexOf(a) - ord.indexOf(b); });
    if (sizes.indexOf(shopState.size) < 0) shopState.size = '';
    document.title = title + ' | Bruno Graminha';
    return '<div class="page-hd wrap"><nav class="crumbs" aria-label="Você está em"><a href="#/">Início</a><span>/</span><span>' + esc(title) + '</span></nav>' +
      '<h1 class="page-t">' + esc(title) + '</h1></div>' +
      '<div class="tools">' + catChips(cat || '') +
        '<div class="tools-2">' +
          (sizes.length ? '<span class="lbl">Tamanho</span>' + sizes.map(function (s) { return '<button class="sz-chip" data-size="' + esc(s) + '" aria-pressed="' + (shopState.size === s) + '">' + esc(s) + '</button>'; }).join('') : '') +
          '<label class="sort"><span class="skip">Ordenar</span><select id="sort" aria-label="Ordenar">' +
            '<option value="rel">Destaques</option><option value="asc">Menor preço</option><option value="desc">Maior preço</option><option value="az">A a Z</option>' +
          '</select></label>' +
        '</div></div>' +
      '<section class="wrap"><p class="count" id="count"></p><div class="grid" id="grid"></div></section>';
  }
  function fillShop(cat) {
    var list = cat ? inCat(cat) : sorted(ITEMS);
    if (shopState.size) list = list.filter(function (p) { return p.a.indexOf(shopState.size) >= 0; });
    if (shopState.sort === 'asc') list.sort(function (a, b) { return a.p - b.p; });
    if (shopState.sort === 'desc') list.sort(function (a, b) { return b.p - a.p; });
    if (shopState.sort === 'az') list.sort(function (a, b) { return a.n.localeCompare(b.n, 'pt-BR'); });
    $('#count').textContent = list.length + (list.length === 1 ? ' peça' : ' peças');
    $('#grid').innerHTML = list.length ? list.map(function (p) { return card(p); }).join('') : '<p class="empty">Nenhuma peça nesse tamanho agora. Chame no WhatsApp que a gente avisa quando chegar.</p>';
    $('#sort').value = shopState.sort;
    reveal();
  }

  function product(id) {
    var p = BYID[id];
    if (!p) return notFound();
    document.title = p.n + ' | Bruno Graminha';
    var sibs = ITEMS.filter(function (x) { return x.b === p.b; });
    var needSize = p.s.length > 0;
    var related = sorted(ITEMS.filter(function (x) { return x.c !== p.c && ['bones', 'oculos', 'cuidados'].indexOf(x.c) < 0; }));
    var pick = []; var seen = {};
    for (var i = 0; i < related.length && pick.length < 8; i++) { var r = related[(i * 7 + p.o + id.length) % related.length]; if (!seen[r.id]) { seen[r.id] = 1; pick.push(r); } }
    var same = inCat(p.c).filter(function (x) { return x.id !== p.id && x.b !== p.b; }).slice(0, 8);
    var gal = p.f.map(function (f, i) {
      return '<figure><img src="' + img(f, 'g') + '" alt="' + esc(p.n) + (p.f.length > 1 ? ', foto ' + (i + 1) : '') + '" width="960" height="1200"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + ' decoding="async"></figure>';
    }).join('');
    return '<div class="wrap"><div class="pdp">' +
      '<div class="gal"><div class="gal-track" id="galT">' + gal + '</div>' +
        (p.f.length > 1 ? '<div class="dots" id="dots">' + p.f.map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div><span class="gal-n" id="galN">1/' + p.f.length + '</span>' : '') +
      '</div>' +
      '<div class="info">' +
        '<nav class="crumbs" aria-label="Você está em"><a href="#/">Início</a><span>/</span><a href="#/loja/' + p.c + '">' + esc(CATN[p.c]) + '</a></nav>' +
        '<h1>' + esc(p.n) + '</h1>' +
        '<p class="price">' + brl(p.p) + '</p><p class="inst">Parcele em até 10x no cartão</p>' +
        (sibs.length > 1 ? '<div class="opt"><div class="opt-hd"><b>Cores <span>(' + sibs.length + ')</span></b></div><div class="colors">' +
          sibs.map(function (x) { return '<a href="#/produto/' + esc(x.id) + '" aria-label="' + esc(x.n) + '"' + (x.id === p.id ? ' aria-current="true"' : '') + '><img src="' + img(x.f[0]) + '" alt="" width="480" height="600" loading="lazy"></a>'; }).join('') +
          '</div></div>' : '') +
        (needSize ? '<div class="opt"><div class="opt-hd"><b>Tamanho <span id="szLbl"></span></b>' +
          (p.g ? '<button type="button" id="openGuide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h18v8H3z"/><path d="M7 8v3M11 8v4M15 8v3M19 8v4"/></svg>Tabela de medidas</button>' : '') +
          '</div><div class="sizes" id="sizes">' +
          p.s.map(function (s) { var ok = p.a.indexOf(s) >= 0; return '<button type="button" data-s="' + esc(s) + '" aria-pressed="false"' + (ok ? '' : ' disabled aria-label="' + esc(s) + ', esgotado"') + '>' + esc(s) + '</button>'; }).join('') +
          '</div><p class="err-msg" id="szErr" hidden>Escolha um tamanho.</p></div>' : '') +
        '<div class="buy" id="buy"><button type="button" class="btn btn-ink btn-block" id="add">Adicionar à sacola</button>' +
          '<a class="btn btn-wa btn-block" href="#" id="buyWa"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm5.8 15.7c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8.9 3.9.8.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>Comprar pelo WhatsApp</a></div>' +
        '<ul class="trust">' +
          '<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.5"/><circle cx="17" cy="17.5" r="1.5"/></svg><span>Envio para todo o Brasil. Frete e prazo calculados pelo CEP no checkout.</span></li>' +
          '<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/></svg><span>Devolução em até 7 dias depois de receber.</span></li>' +
          '<li><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span>Pagamento seguro, em até 10x no cartão ou Pix.</span></li>' +
        '</ul>' +
        '<div class="acc">' +
          '<details open><summary>Descrição</summary><div class="acc-b"><p>' + esc(p.d) + '</p></div></details>' +
          (p.g ? '<details><summary>Medidas</summary><div class="acc-b">' + guideTable(p.g, p.s) + '</div></details>' : '') +
          '<details><summary>Trocas e envio</summary><div class="acc-b"><p>Você tem 7 dias depois de receber para devolver a peça, sem precisar explicar o motivo. Para trocar de tamanho, chame no WhatsApp com o número do pedido.</p><p>A peça precisa voltar sem uso, com etiqueta.</p></div></details>' +
        '</div>' +
      '</div></div>' +
      (same.length ? '<section class="sec"><div class="sec-hd"><h2>Mais ' + esc(CATN[p.c].toLowerCase()) + '</h2><a href="#/loja/' + p.c + '">Ver tudo</a></div><div class="rail">' + same.map(function (x) { return card(x); }).join('') + '</div></section>' : '') +
      '<section class="sec pt0"><div class="sec-hd"><h2>Combina com</h2></div><div class="rail">' + pick.map(function (x) { return card(x); }).join('') + '</div></section>' +
      '</div>' +
      '<div class="stick" id="stick"><div><b>' + brl(p.p) + '</b><span>' + esc(p.n) + '</span></div><button type="button" class="btn btn-ink" id="add2">Adicionar</button></div>';
  }

  var GUIDES = {
    cima: { h: ['Tamanho', 'Tórax (cm)', 'Comprimento (cm)'], r: { P: [100, 68], M: [104, 70], G: [108, 72], GG: [114, 74], XG: [120, 76], EGG: [120, 76], XGG: [126, 78] },
      how: ['<b>Tórax:</b> passe a fita na parte mais larga do peito, por baixo dos braços.', '<b>Comprimento:</b> do ponto mais alto do ombro até a barra.'] },
    baixo: { h: ['Tamanho', 'Cintura (cm)', 'Quadril (cm)'], r: { P: ['76 a 80', '94 a 98'], M: ['82 a 86', '100 a 104'], G: ['88 a 92', '106 a 110'], GG: ['94 a 98', '112 a 116'], EGG: ['100 a 104', '118 a 122'] },
      how: ['<b>Cintura:</b> meça na altura do umbigo, sem apertar a fita.', '<b>Quadril:</b> passe a fita na parte mais larga do quadril.'] },
    num: { h: ['Tamanho', 'Cintura (cm)', 'Quadril (cm)'], r: { 38: [76, 94], 40: [80, 98], 42: [84, 102], 44: [88, 106], 46: [92, 110], 48: [96, 114] },
      how: ['<b>Cintura:</b> meça na altura onde você usa a calça.', '<b>Quadril:</b> passe a fita na parte mais larga do quadril.'] },
    pe: { h: ['Número', 'Comprimento do pé (cm)'], r: { 38: ['25,0'], 39: ['25,7'], 40: ['26,4'], 41: ['27,1'], 42: ['27,8'], 43: ['28,5'], 44: ['29,2'] },
      how: ['<b>Como medir:</b> fique em pé sobre uma folha, marque o calcanhar e a ponta do dedo maior e meça a distância.'] }
  };
  function guideTable(g, sizes) {
    var G = GUIDES[g]; if (!G) return '';
    var rows = (sizes && sizes.length ? sizes : Object.keys(G.r)).filter(function (s) { return G.r[s]; });
    return '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + G.h.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (s) { return '<tr><td>' + esc(s) + '</td>' + G.r[s].map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><div class="how">' + G.how.map(function (h) { return '<p>' + h + '</p>'; }).join('') + '</div>';
  }

  function help(sec) {
    document.title = 'Ajuda | Bruno Graminha';
    var tabs = [['', 'Medidas'], ['trocas', 'Trocas'], ['duvidas', 'Dúvidas'], ['privacidade', 'Privacidade']];
    var body = '';
    if (!sec) body = '<h2>Tabela de medidas</h2><p>Medidas do corpo, em centímetros. Entre dois tamanhos, escolha o maior para um caimento mais solto.</p>' +
      '<h3>Camisetas, polos, camisas e conjuntos</h3>' + guideTable('cima') + '<h3>Bermudas e shorts (P a EGG)</h3>' + guideTable('baixo') +
      '<h3>Calças e bermudas de alfaiataria (38 a 48)</h3>' + guideTable('num') + '<h3>Tênis e sandálias</h3>' + guideTable('pe');
    if (sec === 'trocas') body = '<h2>Trocas e devoluções</h2><h3>Devolução em 7 dias</h3><p>Em compra pela internet, você pode desistir em até 7 dias depois de receber, sem precisar explicar o motivo. O valor volta pela mesma forma de pagamento.</p>' +
      '<h3>Troca de tamanho</h3><p>Chame no WhatsApp com o número do pedido e o tamanho que você quer. A peça precisa voltar sem uso e com etiqueta.</p>' +
      '<h3>Defeito</h3><p>Se a peça chegou com defeito, mande uma foto no WhatsApp. A gente resolve a troca sem custo para você.</p>';
    if (sec === 'duvidas') body = '<h2>Dúvidas</h2>' + faqHtml();
    if (sec === 'privacidade') body = '<h2>Privacidade e cookies</h2><p>Usamos cookies necessários para a sacola e o checkout funcionarem. Cookies de medição, como Google Analytics e pixel de anúncios, só são ativados se você aceitar no aviso.</p>' +
      '<p>Você pode mudar sua escolha a qualquer momento em Preferências de cookies, no rodapé.</p><p>Os dados do pedido (nome, endereço, CPF e contato) são usados apenas para entregar a compra e emitir a nota fiscal, como prevê a LGPD. Para pedir acesso ou exclusão dos seus dados, fale com a loja pelo WhatsApp.</p>';
    return '<div class="page-hd wrap"><nav class="crumbs" aria-label="Você está em"><a href="#/">Início</a><span>/</span><span>Ajuda</span></nav><h1 class="page-t">Ajuda</h1>' +
      '<div class="help-nav">' + tabs.map(function (t) { return '<a class="chip" href="#/ajuda' + (t[0] ? '/' + t[0] : '') + '"' + ((sec || '') === t[0] ? ' aria-current="page"' : '') + '>' + t[1] + '</a>'; }).join('') + '</div>' +
      '<div class="help">' + body + '<div class="guide-wa"><a class="btn btn-wa" href="#" data-wa="Olá! Tenho uma dúvida sobre tamanho/troca."><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3z"/></svg>Tirar dúvida no WhatsApp</a></div></div></div>';
  }

  function notFound() {
    document.title = 'Página não encontrada | Bruno Graminha';
    return '<div class="wrap sec"><h1 class="page-t">Não achamos essa página</h1><p class="page-sub">A peça pode ter saído da loja.</p><p class="mt20"><a class="btn btn-ink" href="#/loja">Ver a loja</a></p></div>';
  }

  /* ---------- roteador ---------- */
  var current = '';
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/');
    var html, after;
    document.body.classList.remove('pdp-on');
    if (!h) { html = home(); document.title = 'Bruno Graminha | Moda masculina: camisetas, polos e alfaiataria'; }
    else if (parts[0] === 'loja') { var c = parts[1] || ''; if (current.indexOf('loja') !== 0) shopState = { size: '', sort: 'rel' }; html = shop(c); after = function () { if ($('#grid')) fillShop(c); }; }
    else if (parts[0] === 'produto') { html = product(decodeURIComponent(parts[1] || '')); after = bindProduct; document.body.classList.add('pdp-on'); }
    else if (parts[0] === 'ajuda') html = help(parts[1] || '');
    else html = notFound();
    current = h;
    app.innerHTML = html;
    window.scrollTo(0, 0);
    if (after) after();
    $$('.hd-nav a').forEach(function (a) { a.removeAttribute('aria-current'); if (a.getAttribute('href') === '#/' + h) a.setAttribute('aria-current', 'page'); });
    closeAll();
    bindWa(app);
    reveal();
    placeFloat();
  }

  /* ---------- produto ---------- */
  function bindProduct() {
    var id = location.hash.split('/')[2]; var p = BYID[decodeURIComponent(id || '')]; if (!p) return;
    var chosen = '';
    var szs = $('#sizes');
    if (szs && p.a.length === 1 && p.s.length === 1) chosen = p.a[0];
    function mark() {
      if (!szs) return;
      $$('button', szs).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.s === chosen)); });
      $('#szLbl').textContent = chosen ? '· ' + chosen : '';
    }
    mark();
    if (szs) szs.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      chosen = b.dataset.s; szs.classList.remove('err'); $('#szErr').hidden = true; mark();
    });
    function need() {
      if (!szs || chosen) return true;
      szs.classList.add('err'); $('#szErr').hidden = false;
      szs.scrollIntoView({ behavior: 'smooth', block: 'center' });
      toast('Escolha um tamanho');
      return false;
    }
    function add() { if (!need()) return; addToBag(p.id, chosen); }
    $('#add').addEventListener('click', add);
    $('#add2').addEventListener('click', add);
    $('#buyWa').addEventListener('click', function (e) {
      e.preventDefault(); if (!need()) return;
      var msg = 'Olá! Quero comprar:\n' + p.n + (chosen ? ' (tamanho ' + chosen + ')' : '') + ' por ' + brl(p.p) + '\n' + BASE + '#/produto/' + p.id;
      window.open(waUrl(msg), '_blank', 'noopener');
    });
    var og = $('#openGuide');
    if (og) og.addEventListener('click', function () { openGuide(p); });
    // galeria
    var t = $('#galT'), dots = $$('#dots i'), n = $('#galN');
    if (t && dots.length) t.addEventListener('scroll', function () {
      var i = Math.round(t.scrollLeft / t.clientWidth);
      dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
      if (n) n.textContent = (i + 1) + '/' + dots.length;
    }, { passive: true });
    // barra fixa
    var stick = $('#stick'), buy = $('#buy');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { stick.classList.toggle('on', !en.isIntersecting && en.boundingClientRect.top < 0); });
      });
      io.observe(buy);
    }
  }

  function openGuide(p) {
    $('#guideBody').innerHTML = '<p class="guide-note">' + esc(p.n) + '</p>' + guideTable(p.g, p.s) +
      '<div class="guide-wa"><a class="btn btn-wa btn-block" href="#" data-wa="' + esc('Olá! Qual tamanho fica bom pra mim na ' + p.n + '? Tenho __ m de altura e __ kg.') + '"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3z"/></svg>Não sei meu tamanho</a></div>';
    bindWa($('#guide'));
    open($('#guide'));
  }

  /* ---------- sacola ---------- */
  var bag = store('bg-sacola') || [];
  bag = bag.filter(function (l) { return BYID[l.id]; });
  function saveBag() { store('bg-sacola', bag); badge(); }
  function badge() {
    var n = bag.reduce(function (s, l) { return s + l.q; }, 0);
    var el = $('#bagN'); el.textContent = n; el.hidden = !n;
    $('#openBag').setAttribute('aria-label', 'Abrir sacola, ' + n + (n === 1 ? ' item' : ' itens'));
  }
  function addToBag(id, s) {
    var l = bag.filter(function (x) { return x.id === id && x.s === s; })[0];
    if (l) l.q++; else bag.push({ id: id, s: s, q: 1 });
    saveBag(); renderBag(); open($('#bag'));
  }
  function renderBag() {
    var body = $('#bagBody'), ft = $('#bagFt');
    if (!bag.length) {
      body.innerHTML = '<div class="bag-empty"><img src="img/coroa-dourada.png" alt="" width="64" height="42"><p>Sua sacola está vazia.</p><a class="btn btn-ink" href="#/loja" data-close>Ver a loja</a></div>';
      ft.innerHTML = ''; return;
    }
    var tot = 0;
    body.innerHTML = bag.map(function (l, i) {
      var p = BYID[l.id]; tot += p.p * l.q;
      return '<div class="line"><img src="' + img(p.f[0]) + '" alt="" width="480" height="600"><div><a href="#/produto/' + esc(p.id) + '">' + esc(p.n) + '</a>' +
        '<small>' + (l.s ? 'Tamanho ' + esc(l.s) + ' · ' : '') + brl(p.p) + '</small>' +
        '<div class="line-row"><div class="qty"><button type="button" data-dec="' + i + '" aria-label="Diminuir">−</button><span>' + l.q + '</span><button type="button" data-inc="' + i + '" aria-label="Aumentar">+</button></div>' +
        '<button type="button" class="rm" data-rm="' + i + '">Remover</button></div></div></div>';
    }).join('');
    ft.innerHTML = '<div class="tot"><span>Subtotal</span><b>' + brl(tot) + '</b></div>' +
      '<button type="button" class="btn btn-ink btn-block" id="checkout">Finalizar compra</button>' +
      '<a class="btn btn-wa btn-block" href="#" id="bagWa"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3z"/></svg>Finalizar pelo WhatsApp</a>' +
      '<p class="note">Frete calculado pelo CEP no checkout. Parcele em até 10x.</p>';
    $('#checkout').addEventListener('click', function () { toast('Na loja oficial, aqui abre o checkout seguro da Nuvemshop.'); });
    $('#bagWa').addEventListener('click', function (e) {
      e.preventDefault();
      var t = 0;
      var lines = bag.map(function (l) { var p = BYID[l.id]; t += p.p * l.q; return l.q + 'x ' + p.n + (l.s ? ' (' + l.s + ')' : '') + ' ' + brl(p.p * l.q); });
      window.open(waUrl('Olá! Quero fechar este pedido:\n' + lines.join('\n') + '\nTotal: ' + brl(t) + '\nMeu CEP: '), '_blank', 'noopener');
    });
  }
  $('#bagBody').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var i;
    if (b.dataset.inc != null) { i = +b.dataset.inc; bag[i].q++; }
    else if (b.dataset.dec != null) { i = +b.dataset.dec; bag[i].q--; if (bag[i].q < 1) bag.splice(i, 1); }
    else if (b.dataset.rm != null) { bag.splice(+b.dataset.rm, 1); }
    else return;
    saveBag(); renderBag();
  });

  /* ---------- painéis ---------- */
  var scrim = $('#scrim'), lastFocus = null;
  function open(el) {
    closePanels();
    lastFocus = document.activeElement;
    el.hidden = false; scrim.hidden = false; document.body.classList.add('lock');
    var f = $('[data-close]', el); if (f) f.focus();
  }
  function closePanels() {
    ['#bag', '#guide'].forEach(function (s) { $(s).hidden = true; });
    scrim.hidden = true; document.body.classList.remove('lock');
  }
  function closeAll() {
    closePanels(); setMenu(false); $('#search').hidden = true;
  }
  scrim.addEventListener('click', closePanels);
  document.addEventListener('click', function (e) {
    var c = e.target.closest('[data-close]');
    if (c && c.closest('.drawer,.sheet')) { closePanels(); if (lastFocus && c.tagName === 'BUTTON') lastFocus.focus(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeAll(); } });
  $('#openBag').addEventListener('click', function () { renderBag(); open($('#bag')); });

  /* ---------- menu ---------- */
  var burger = $('#burger'), menu = $('#menu');
  $('#menuCats').innerHTML = '<li><a href="#/loja">Ver tudo <small>' + ITEMS.length + '</small></a></li>' + CATS.map(function (c) { return '<li><a href="#/loja/' + c.id + '">' + esc(c.n) + ' <small>' + inCat(c.id).length + '</small></a></li>'; }).join('');
  $('#ftCats').innerHTML = CATS.map(function (c) { return '<li><a href="#/loja/' + c.id + '">' + esc(c.n) + '</a></li>'; }).join('');
  function setMenu(on) {
    menu.hidden = !on; burger.setAttribute('aria-expanded', String(on));
    burger.setAttribute('aria-label', on ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('lock', on);
  }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a') && !e.target.closest('[data-wa]')) setMenu(false); });

  /* ---------- busca ---------- */
  var sr = $('#search'), q = $('#q'), res = $('#searchRes');
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function doSearch() {
    var v = norm(q.value.trim());
    if (!v) { res.innerHTML = '<p class="hint">Mais buscados</p><div class="chips-q">' + ['Algodão egípcio', 'Polo cubana', 'Conjunto', 'Linho', 'Tênis', 'Boné'].map(function (t) { return '<button type="button" class="chip" data-q="' + t + '">' + t + '</button>'; }).join('') + '</div>'; return; }
    var words = v.split(/\s+/);
    var list = sorted(ITEMS.filter(function (p) { var n = norm(p.n + ' ' + CATN[p.c]); return words.every(function (w) { return n.indexOf(w) >= 0; }); }));
    res.innerHTML = list.length ? '<p class="count">' + list.length + (list.length === 1 ? ' resultado' : ' resultados') + '</p><div class="grid">' + list.slice(0, 40).map(function (p) { return card(p); }).join('') + '</div>' :
      '<p class="hint">Nada encontrado para “' + esc(q.value) + '”. Tente outra palavra ou chame no WhatsApp.</p>';
    reveal();
  }
  $('#openSearch').addEventListener('click', function () { setMenu(false); sr.hidden = false; document.body.classList.add('lock'); doSearch(); setTimeout(function () { q.focus(); }, 30); });
  $('#closeSearch').addEventListener('click', function () { sr.hidden = true; document.body.classList.remove('lock'); });
  q.addEventListener('input', doSearch);
  res.addEventListener('click', function (e) {
    var c = e.target.closest('[data-q]'); if (c) { q.value = c.dataset.q; doSearch(); return; }
    if (e.target.closest('a')) { sr.hidden = true; document.body.classList.remove('lock'); }
  });

  /* ---------- loja: filtros ---------- */
  app.addEventListener('click', function (e) {
    var b = e.target.closest('.sz-chip'); if (!b) return;
    shopState.size = shopState.size === b.dataset.size ? '' : b.dataset.size;
    $$('.sz-chip').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.size === shopState.size)); });
    fillShop(location.hash.split('/')[2] || '');
  });
  app.addEventListener('change', function (e) {
    if (e.target.id !== 'sort') return;
    shopState.sort = e.target.value; fillShop(location.hash.split('/')[2] || '');
  });

  /* ---------- WhatsApp ---------- */
  function bindWa(root) {
    $$('[data-wa]', root || document).forEach(function (a) {
      a.setAttribute('href', waUrl(a.getAttribute('data-wa')));
      a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer');
    });
  }

  /* ---------- cookies (LGPD) ---------- */
  var ck = $('#cookie');
  function placeFloat() {
    var wf = $('#waFloat');
    var h = ck.hidden ? 0 : ck.getBoundingClientRect().height + 12;
    wf.style.setProperty('--lift', h + 'px'); wf.classList.toggle('up', !!h);
  }
  function setConsent(v) { store('bg-cookies', { v: v, t: Date.now() }); ck.hidden = true; placeFloat(); toast(v ? 'Preferência salva: todos os cookies.' : 'Preferência salva: só os necessários.'); }
  $('#ckYes').addEventListener('click', function () { setConsent(true); });
  $('#ckNo').addEventListener('click', function () { setConsent(false); });
  $('#cookiePrefs').addEventListener('click', function () { ck.hidden = false; placeFloat(); });
  if (!store('bg-cookies')) setTimeout(function () { ck.hidden = false; placeFloat(); }, 900);

  /* ---------- toast e reveal ---------- */
  var tt;
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 2600); }
  var rio = 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches ?
    new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); } }); }, { rootMargin: '0px 0px -40px 0px' }) : null;
  function reveal() { $$('.rv:not(.in)').forEach(function (el) { if (rio) rio.observe(el); else el.classList.add('in'); }); }

  window.addEventListener('hashchange', route);
  window.addEventListener('resize', placeFloat);
  bindWa(document);
  badge();
  route();
})();
