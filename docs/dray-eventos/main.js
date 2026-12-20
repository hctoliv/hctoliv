/* Dray Eventos Esportivos · prévia em modo demonstração
   Tudo fica salvo no navegador (localStorage). Na versão final, o mesmo
   modelo de dados vai para um banco online e o organizador lança pelo painel. */
(function () {
  'use strict';

  var CONFIG = {
    WHATSAPP: '',          /* número da Dray com DDI, ex.: 5511900000000. Vazio = só demonstração */
    PIN_DEMO: '1234',
    VAGAS_CLASSIFICA: 4
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var D = window.DRAY;
  var KEY = 'dray-demo-v1';
  var POS = { GOL: 'Goleiro', ZAG: 'Zagueiro', LAT: 'Lateral', MEI: 'Meio-campo', ATA: 'Atacante' };

  /* ---------- helpers ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'style') Object.keys(v).forEach(function (p) { el.style.setProperty(p, v[p]); });
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
    el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
  function limpa(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
  function por(arr, k) { var o = {}; arr.forEach(function (x) { o[x[k]] = x; }); return o; }

  /* ---------- estado ---------- */
  var S;
  function salvar() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* modo privado */ } }
  function novoEstado() { var s = D.seed(); s.camp = 'society'; s.meu = {}; s.mexido = false; return s; }
  function carregar() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || s.v !== 1 || !Array.isArray(s.campeonatos)) s = novoEstado();
    /* demonstração que ninguém mexeu e ficou velha: remonta com as datas de hoje */
    else if (!s.mexido && s.criado !== D.hojeSP() && D.addDias(s.criado, 6) < D.hojeSP()) {
      var meu = s.meu, camp = s.camp; s = novoEstado(); s.meu = meu || {}; s.camp = camp || 'society';
    }
    S = s; salvar();
  }
  function camp() { return S.campeonatos.filter(function (c) { return c.id === S.camp; })[0] || S.campeonatos[0]; }
  function timeDe(c, id) { return c.times.filter(function (t) { return t.id === id; })[0]; }
  function jogDe(c, id) { return c.jogadores.filter(function (p) { return p.id === id; })[0]; }
  function meuId() { return (S.meu || {})[camp().id] || null; }
  function sessao() { try { return JSON.parse(sessionStorage.getItem('dray-sessao') || 'null'); } catch (e) { return null; } }
  function setSessao(v) { try { if (v) sessionStorage.setItem('dray-sessao', JSON.stringify(v)); else sessionStorage.removeItem('dray-sessao'); } catch (e) {} }

  /* ---------- datas (fuso de São Paulo) ---------- */
  var DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  function dataBR(iso, curto) {
    var p = iso.split('-');
    return curto ? p[2] + '/' + p[1] : p[2] + '/' + p[1] + '/' + p[0];
  }
  function diaRel(iso) {
    var hoje = D.hojeSP();
    if (iso === hoje) return 'Hoje';
    if (iso === D.addDias(hoje, 1)) return 'Amanhã';
    if (iso === D.addDias(hoje, -1)) return 'Ontem';
    return DIAS[new Date(iso + 'T12:00:00Z').getUTCDay()] + ', ' + dataBR(iso, true);
  }
  function instante(iso, hora) { return new Date(iso + 'T' + (hora || '00:00') + ':00-03:00').getTime(); }

  /* ---------- números do campeonato ---------- */
  function placar(j) {
    var m = 0, v = 0;
    j.gols.forEach(function (g) { if (g.t === j.m) m++; else v++; });
    return [m, v];
  }
  function ordemJogos(a, b) { return (a.data + a.hora).localeCompare(b.data + b.hora) || a.campo.localeCompare(b.campo); }
  function encerrados(c) { return c.jogos.filter(function (j) { return j.status === 'encerrado'; }).sort(ordemJogos); }
  function agendados(c) { return c.jogos.filter(function (j) { return j.status !== 'encerrado'; }).sort(ordemJogos); }

  function tabela(c) {
    var linhas = {};
    c.times.forEach(function (t) { linhas[t.id] = { t: t, P: 0, J: 0, V: 0, E: 0, D: 0, GP: 0, GC: 0, SG: 0, forma: [] }; });
    encerrados(c).forEach(function (j) {
      var a = linhas[j.m], b = linhas[j.v]; if (!a || !b) return;
      var pl = placar(j), gm = pl[0], gv = pl[1];
      a.J++; b.J++; a.GP += gm; a.GC += gv; b.GP += gv; b.GC += gm;
      if (gm > gv) { a.V++; a.P += 3; b.D++; a.forma.push('V'); b.forma.push('D'); }
      else if (gm < gv) { b.V++; b.P += 3; a.D++; a.forma.push('D'); b.forma.push('V'); }
      else { a.E++; b.E++; a.P++; b.P++; a.forma.push('E'); b.forma.push('E'); }
    });
    return Object.keys(linhas).map(function (k) { var l = linhas[k]; l.SG = l.GP - l.GC; return l; })
      .sort(function (x, y) { return y.P - x.P || y.V - x.V || y.SG - x.SG || y.GP - x.GP || x.t.nome.localeCompare(y.t.nome, 'pt-BR'); });
  }
  function artilharia(c) {
    var cont = {};
    encerrados(c).forEach(function (j) { j.gols.forEach(function (g) { cont[g.j] = (cont[g.j] || 0) + 1; }); });
    return Object.keys(cont).map(function (id) { return { p: jogDe(c, id), gols: cont[id] }; })
      .filter(function (x) { return x.p; })
      .sort(function (a, b) { return b.gols - a.gols || nomeCurto(a.p).localeCompare(nomeCurto(b.p), 'pt-BR'); });
  }
  function goleiros(c) {
    var g = {};
    function conta(id, sofridos) {
      if (!id) return;
      var x = g[id] || (g[id] = { J: 0, GS: 0, zero: 0 });
      x.J++; x.GS += sofridos; if (!sofridos) x.zero++;
    }
    encerrados(c).forEach(function (j) { var pl = placar(j); conta(j.gkM, pl[1]); conta(j.gkV, pl[0]); });
    return Object.keys(g).map(function (id) { var x = g[id]; x.p = jogDe(c, id); x.media = x.GS / x.J; return x; })
      .filter(function (x) { return x.p; })
      .sort(function (a, b) { return a.media - b.media || b.zero - a.zero || b.J - a.J; });
  }
  function nomeCurto(p) {
    var partes = p.nome.trim().split(/\s+/);
    return partes.length > 1 ? partes[0] + ' ' + partes[partes.length - 1] : partes[0];
  }
  function nomePublico(p) { return p.apelido ? p.apelido : nomeCurto(p); }

  /* ---------- peças visuais ---------- */
  function escudo(t, tam) {
    return h('span', { class: 'escudo' + (tam ? ' escudo-' + tam : ''), 'aria-hidden': 'true', style: { '--c1': t.c1, '--c2': t.c2 } }, t.sigla);
  }
  function badge(txt, tipo) { return h('span', { class: 'badge badge-' + tipo }, txt); }

  var toastT;
  function toast(msg) {
    var el = $('#toast'); el.textContent = msg; el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 3200);
  }
  function erro(id, msg) { var el = $(id); if (!msg) { el.hidden = true; el.textContent = ''; return; } el.textContent = msg; el.hidden = false; }

  /* ---------- seletor de campeonato ---------- */
  function renderCampSel() {
    var sel = limpa($('#campSel'));
    S.campeonatos.forEach(function (c) {
      sel.appendChild(h('option', { value: c.id, selected: c.id === S.camp }, c.curto + (c.status === 'inscricoes' ? ' · inscrições abertas' : '')));
    });
  }
  $('#campSel').addEventListener('change', function (e) { S.camp = e.target.value; rodadaSel = null; salvar(); renderTudo(); });

  /* ---------- hero / placar ---------- */
  var alvoCont = null;
  function proximoDoCamp(c) {
    var meu = meuId(), limite = Date.now() - 90 * 60 * 1000;
    var lista = agendados(c).filter(function (j) { return instante(j.data, j.hora) > limite; });
    if (!lista.length) lista = agendados(c);
    var doMeu = meu ? lista.filter(function (j) { return j.m === meu || j.v === meu; }) : [];
    return doMeu[0] || lista[0] || null;
  }
  function renderHero() {
    var c = camp();
    $('#heroCamp').textContent = c.nome + ' · ' + c.categoria;
    var M = limpa($('#placarM')), V = limpa($('#placarV'));
    var tag = $('#placarTag'), rod = $('#placarRod'), num = $('#placarNum'), q = $('#placarQuando'), loc = $('#placarLocal');
    var prox = proximoDoCamp(c);
    alvoCont = null;
    $('#placar').classList.toggle('sem-jogo', !prox && !encerrados(c).length);

    function lado(el, t) { el.appendChild(escudo(t, 'g')); el.appendChild(h('span', { class: 'placar-nome' }, t.nome)); }

    if (prox) {
      var tm = timeDe(c, prox.m), tv = timeDe(c, prox.v);
      var meu = meuId();
      tag.textContent = meu && (prox.m === meu || prox.v === meu) ? 'Próximo jogo do seu time' : 'Próximo jogo';
      rod.textContent = 'Rodada ' + prox.rodada;
      lado(M, tm); lado(V, tv);
      num.textContent = 'VS';
      q.textContent = diaRel(prox.data) + ' · ' + prox.hora;
      loc.textContent = prox.campo;
      alvoCont = instante(prox.data, prox.hora);
    } else if (encerrados(c).length) {
      var u = encerrados(c).slice(-1)[0], pl = placar(u);
      tag.textContent = 'Último resultado'; rod.textContent = 'Rodada ' + u.rodada;
      lado(M, timeDe(c, u.m)); lado(V, timeDe(c, u.v));
      num.textContent = pl[0] + ' : ' + pl[1];
      q.textContent = diaRel(u.data); loc.textContent = 'Campeonato encerrado';
    } else {
      tag.textContent = 'Inscrições abertas';
      rod.textContent = c.times.length + ' times inscritos';
      M.appendChild(h('span', { class: 'placar-grande' }, 'Inscrições'));
      V.appendChild(h('span', { class: 'placar-grande' }, 'abertas'));
      num.textContent = '';
      q.textContent = 'até ' + dataBR(c.prazo);
      loc.textContent = 'Começa em ' + dataBR(c.inicio, true);
      alvoCont = instante(c.prazo, '23:59');
    }
    tick();
  }
  function tick() {
    var el = $('#placarCont');
    if (!alvoCont) { el.hidden = true; return; }
    var dif = Math.max(0, alvoCont - Date.now());
    el.hidden = false;
    var d = Math.floor(dif / 864e5), hh = Math.floor(dif / 36e5) % 24, mm = Math.floor(dif / 6e4) % 60, ss = Math.floor(dif / 1e3) % 60;
    var partes = [[d, 'dias'], [hh, 'horas'], [mm, 'min'], [ss, 'seg']];
    if (!el.firstChild) partes.forEach(function () { el.appendChild(h('span', { class: 'cont-b' }, h('b'), h('small'))); });
    $$('.cont-b', el).forEach(function (b, i) {
      b.firstChild.textContent = String(partes[i][0]).padStart(2, '0');
      b.lastChild.textContent = partes[i][1];
    });
  }
  setInterval(tick, 1000);

  /* ---------- meu time ---------- */
  function renderMeuTime() {
    var c = camp(), box = limpa($('#meuTimeIn')), meu = meuId(), t = meu && timeDe(c, meu);
    if (!t) {
      box.appendChild(h('p', { class: 'meu-titulo' }, 'Qual é o seu time? Toque para acompanhar de perto.'));
      var lista = h('div', { class: 'meu-lista' });
      c.times.forEach(function (tt) {
        lista.appendChild(h('button', { type: 'button', class: 'meu-op', onclick: function () { escolherMeu(tt.id); } }, escudo(tt), h('span', null, tt.nome)));
      });
      box.appendChild(lista);
      return;
    }
    var tab = tabela(c), pos = tab.findIndex(function (l) { return l.t.id === t.id; }), lin = tab[pos];
    var prox = agendados(c).filter(function (j) { return j.m === t.id || j.v === t.id; })[0];
    var art = artilharia(c).filter(function (a) { return a.p.time === t.id; })[0];
    var card = h('div', { class: 'meu-card', style: { '--c1': t.c1, '--c2': t.c2 } },
      h('div', { class: 'meu-id' }, escudo(t, 'g'),
        h('div', null, h('small', null, 'Seu time'), h('strong', null, t.nome))),
      h('dl', { class: 'meu-nums' },
        h('div', null, h('dt', null, 'Posição'), h('dd', null, lin && lin.J ? (pos + 1) + 'º' : '–')),
        h('div', null, h('dt', null, 'Pontos'), h('dd', null, lin ? lin.P : 0)),
        h('div', null, h('dt', null, 'Saldo'), h('dd', null, lin ? (lin.SG > 0 ? '+' : '') + lin.SG : 0))),
      h('div', { class: 'meu-info' },
        h('p', null, h('span', null, 'Próximo jogo'), h('b', null, prox ? (function () {
          var adv = timeDe(c, prox.m === t.id ? prox.v : prox.m);
          return (prox.m === t.id ? 'x ' : '@ ') + adv.nome + ' · ' + diaRel(prox.data) + ', ' + prox.hora;
        })() : 'sem jogo marcado')),
        h('p', null, h('span', null, 'Artilheiro do time'), h('b', null, art ? nomePublico(art.p) + ' · ' + art.gols + (art.gols > 1 ? ' gols' : ' gol') : 'ainda sem gols'))),
      h('div', { class: 'meu-acoes' },
        h('button', { type: 'button', class: 'btn btn-linha btn-sm', onclick: function () { abrirTime(t.id); } }, 'Ver elenco e jogos'),
        h('button', { type: 'button', class: 'link-btn', onclick: function () { escolherMeu(null); } }, 'Trocar de time'))
    );
    box.appendChild(card);
  }
  function escolherMeu(id) {
    S.meu = S.meu || {};
    if (id) S.meu[camp().id] = id; else delete S.meu[camp().id];
    salvar(); renderTudo();
    if (id) toast('Pronto. ' + timeDe(camp(), id).nome + ' fica em destaque em todo o site.');
  }

  /* ---------- faixa de placares ---------- */
  function statusJogo(j) {
    if (j.status === 'encerrado') return { txt: 'Fim', cls: 'fim' };
    var t = instante(j.data, j.hora), agora = Date.now();
    if (agora >= t && agora < t + 90 * 60 * 1000) return { txt: 'Em jogo', cls: 'vivo' };
    if (agora >= t + 90 * 60 * 1000) return { txt: 'Aguardando', cls: 'ag' };
    return { txt: j.hora, cls: 'ag' };
  }
  function renderPlacares() {
    var c = camp(), tr = limpa($('#placares')), meu = meuId();
    var enc = encerrados(c), ag = agendados(c);
    var lista = [];
    if (enc.length) { var ur = enc[enc.length - 1].rodada; lista = enc.filter(function (j) { return j.rodada === ur; }); }
    if (ag.length) { var pr = ag[0].rodada; lista = lista.concat(ag.filter(function (j) { return j.rodada === pr; })); }
    tr.parentNode.hidden = !lista.length;
    var rodAnt = null;
    lista.forEach(function (j) {
      if (j.rodada !== rodAnt) { rodAnt = j.rodada; tr.appendChild(h('span', { class: 'pc-rod' }, h('b', null, j.rodada + 'ª'), h('small', null, 'rodada'))); }
      var st = statusJogo(j), enc1 = j.status === 'encerrado', pl = placar(j);
      function lado(t, g, o) {
        return h('span', { class: 'pc-l' + (enc1 && g > o ? ' pc-v' : '') + (t.id === meu ? ' pc-meu' : '') }, escudo(t, 'p'), h('span', { class: 'pc-s' }, t.sigla), h('b', null, enc1 ? g : ''));
      }
      tr.appendChild(h('button', { type: 'button', class: 'pc', onclick: function () { abrirJogo(j.id); },
        'aria-label': timeDe(c, j.m).nome + (enc1 ? ' ' + pl[0] + ' x ' + pl[1] + ' ' : ' contra ') + timeDe(c, j.v).nome + ', ' + diaRel(j.data) },
        h('span', { class: 'pc-st pc-' + st.cls }, (enc1 ? 'Fim' : st.cls === 'ag' && st.txt === j.hora ? diaRel(j.data).replace(/,.*$/, '') + ' ' + j.hora : st.txt)),
        lado(timeDe(c, j.m), pl[0], pl[1]), lado(timeDe(c, j.v), pl[1], pl[0])));
    });
  }

  /* ---------- jogos ---------- */
  var rodadaSel = null;
  function renderRodadas() {
    var c = camp(), box = limpa($('#rodadas'));
    var nums = [];
    c.jogos.forEach(function (j) { if (nums.indexOf(j.rodada) < 0) nums.push(j.rodada); });
    nums.sort(function (a, b) { return a - b; });
    if (!nums.length) { box.hidden = true; return; }
    box.hidden = false;
    if (rodadaSel == null || nums.indexOf(rodadaSel) < 0) {
      var prox = proximoDoCamp(c);
      rodadaSel = prox ? prox.rodada : nums[nums.length - 1];
    }
    var k = nums.indexOf(rodadaSel);
    var jogos = c.jogos.filter(function (j) { return j.rodada === rodadaSel; });
    var feita = jogos.every(function (j) { return j.status === 'encerrado'; });
    function ir(d) { return function () { rodadaSel = nums[k + d]; renderRodadas(); renderJogos(); }; }
    box.appendChild(h('button', { type: 'button', class: 'rn-seta', 'aria-label': 'Rodada anterior', disabled: k === 0, onclick: ir(-1) }, '‹'));
    box.appendChild(h('div', { class: 'rn-meio', 'aria-live': 'polite' },
      h('b', null, rodadaSel + 'ª rodada'),
      h('small', null, diaRel(jogos[0].data) + (feita ? ' · encerrada' : '') + ' · ' + rodadaSel + ' de ' + nums.length)));
    box.appendChild(h('button', { type: 'button', class: 'rn-seta', 'aria-label': 'Próxima rodada', disabled: k === nums.length - 1, onclick: ir(1) }, '›'));
  }
  function linhaJogo(c, j, comData) {
    var tm = timeDe(c, j.m), tv = timeDe(c, j.v), meu = meuId();
    var enc = j.status === 'encerrado', pl = placar(j), st = statusJogo(j);
    function lado(t, g, o) {
      return h('span', { class: 'lj-t' + (enc && g > o ? ' lj-v' : '') + (enc && g < o ? ' lj-p' : '') + (t.id === meu ? ' lj-meu' : '') },
        escudo(t, 'p'), h('span', { class: 'lj-nome' }, t.nome), h('b', { class: 'lj-g' }, enc ? g : ''));
    }
    return h('button', {
      type: 'button', class: 'lj' + ((j.m === meu || j.v === meu) ? ' lj-dest' : ''), onclick: function () { abrirJogo(j.id); },
      'aria-label': tm.nome + (enc ? ' ' + pl[0] + ' x ' + pl[1] + ' ' : ' contra ') + tv.nome + ', ' + diaRel(j.data) + ' às ' + j.hora + ', ' + j.campo
    },
      h('span', { class: 'lj-st' },
        h('b', { class: 'lj-' + st.cls }, enc ? 'Fim' : st.txt),
        h('small', null, comData ? dataBR(j.data, true) : j.campo.replace('Campo ', 'C'))),
      h('span', { class: 'lj-times' }, lado(tm, pl[0], pl[1]), lado(tv, pl[1], pl[0])));
  }
  function renderJogos() {
    var c = camp(), box = limpa($('#listaJogos')), so = $('#soMeu').checked, meu = meuId();
    $('#soMeu').parentNode.hidden = !meu || !c.jogos.length;
    if (!c.jogos.length) {
      box.appendChild(vazio('A tabela de jogos sai quando as inscrições fecharem, em ' + dataBR(c.prazo) + '. O primeiro sábado de jogos é ' + dataBR(c.inicio) + '.'));
      return;
    }
    var lista = so && meu ? c.jogos.filter(function (j) { return j.m === meu || j.v === meu; }).sort(ordemJogos)
      : c.jogos.filter(function (j) { return j.rodada === rodadaSel; }).sort(ordemJogos);
    $('#rodadas').hidden = !!(so && meu);
    var dia = null;
    lista.forEach(function (j) {
      var chave = so && meu ? 'Rodada ' + j.rodada + ' · ' + diaRel(j.data) : diaRel(j.data) + ' · ' + dataBR(j.data);
      if (chave !== dia) { dia = chave; box.appendChild(h('p', { class: 'lj-dia' }, chave)); }
      box.appendChild(linhaJogo(c, j, false));
    });
  }
  $('#soMeu').addEventListener('change', renderJogos);
  function vazio(txt) { return h('p', { class: 'vazio' }, txt); }

  /* ---------- classificação ---------- */
  function renderTabela() {
    var c = camp(), wrap = limpa($('#tabelaWrap')), meu = meuId();
    var tab = tabela(c);
    var algumJogo = tab.some(function (l) { return l.J; });
    $('#criterios').textContent = 'Critérios de desempate: pontos, vitórias, saldo de gols e gols marcados.' +
      '';
    var cols = [['P', 'Pontos'], ['J', 'Jogos'], ['V', 'Vitórias'], ['E', 'Empates'], ['D', 'Derrotas'], ['GP', 'Gols pró'], ['GC', 'Gols contra'], ['SG', 'Saldo de gols']];
    var thead = h('tr', null, h('th', { scope: 'col', class: 'c-pos' }, h('span', { class: 'sr' }, 'Posição'), '#'), h('th', { scope: 'col', class: 'c-time' }, 'Time'));
    cols.forEach(function (cc) { thead.appendChild(h('th', { scope: 'col', class: 'c-' + cc[0], title: cc[1] }, h('abbr', { title: cc[1] }, cc[0]))); });
    thead.appendChild(h('th', { scope: 'col', class: 'c-forma' }, 'Últimos'));
    var tbody = h('tbody');
    tab.forEach(function (l, i) {
      var cls = (l.t.id === meu ? 'tr-meu ' : '') + (algumJogo && c.status === 'andamento' && i < CONFIG.VAGAS_CLASSIFICA ? 'tr-g4' : '');
      var tr = h('tr', { class: cls.trim() || null },
        h('td', { class: 'c-pos' }, h('span', { class: 'pos' }, i + 1)),
        h('th', { scope: 'row', class: 'c-time' },
          h('button', { type: 'button', class: 'tt', onclick: function () { abrirTime(l.t.id); } }, escudo(l.t), h('span', { class: 'tt-nome' }, l.t.nome), h('span', { class: 'tt-sigla' }, l.t.sigla))));
      cols.forEach(function (cc) {
        var v = l[cc[0]]; if (cc[0] === 'SG' && v > 0) v = '+' + v;
        tr.appendChild(h('td', { class: 'c-' + cc[0] }, v));
      });
      var f = h('td', { class: 'c-forma' });
      l.forma.slice(-5).forEach(function (r) { f.appendChild(h('span', { class: 'fm fm-' + r, title: r === 'V' ? 'Vitória' : r === 'E' ? 'Empate' : 'Derrota' }, r)); });
      tr.appendChild(f);
      tbody.appendChild(tr);
    });
    var leg = limpa($('#legenda'));
    if (algumJogo && c.status === 'andamento') leg.appendChild(h('span', { class: 'lg lg-g4' }, 'Semifinal (' + CONFIG.VAGAS_CLASSIFICA + ' primeiros, na demonstração)'));
    if (meu) leg.appendChild(h('span', { class: 'lg lg-meu' }, 'Seu time'));
    leg.appendChild(h('span', { class: 'lg' }, h('span', { class: 'fm fm-V' }, 'V'), h('span', { class: 'fm fm-E' }, 'E'), h('span', { class: 'fm fm-D' }, 'D'), ' últimos jogos'));
    wrap.appendChild(h('table', { class: 'tabela' }, h('caption', { class: 'sr' }, 'Classificação da ' + c.nome), h('thead', null, thead), tbody));
  }

  /* ---------- rankings ---------- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  function svg(tag, at) { var el = document.createElementNS(SVGNS, tag); Object.keys(at || {}).forEach(function (k) { el.setAttribute(k, at[k]); }); return el; }
  function camisa(t, num, grande) {
    var s = svg('svg', { viewBox: '0 0 48 48', class: 'camisa' + (grande ? ' camisa-g' : ''), 'aria-hidden': 'true' });
    s.style.setProperty('--c1', t.c1); s.style.setProperty('--c2', t.c2);
    s.appendChild(svg('path', { class: 'cm-corpo', d: 'M16 5l-11 6 4 10 5-2v24h20V19l5 2 4-10-11-6c-1 3-4 5-8 5s-7-2-8-5z' }));
    s.appendChild(svg('path', { class: 'cm-gola', d: 'M16 5c1 3 4 5 8 5s7-2 8-5' }));
    var tx = svg('text', { x: '24', y: '33', 'text-anchor': 'middle', class: 'cm-num' }); tx.textContent = num;
    s.appendChild(tx);
    return s;
  }
  function linhaRanking(c, i, p, valor, rotulo, extra, barra) {
    var t = timeDe(c, p.time), meu = meuId();
    return h('li', { class: 'rk' + (i === 0 ? ' rk-lider' : '') + (t.id === meu ? ' rk-meu' : '') },
      h('span', { class: 'rk-pos' }, (i + 1) + 'º'),
      camisa(t, p.numero),
      h('div', { class: 'rk-nome' },
        h('b', null, nomePublico(p)),
        h('small', null, t.nome + (extra ? ' · ' + extra : '')),
        barra != null ? h('span', { class: 'rk-barra', style: { '--w': barra + '%' } }) : null),
      h('span', { class: 'rk-val' }, h('b', null, valor), h('small', null, rotulo)));
  }
  function renderArt() {
    var c = camp(), box = limpa($('#listaArt')), lista = artilharia(c);
    if (!lista.length) { box.appendChild(vazio(c.jogos.length ? 'Ainda não saiu gol neste campeonato.' : 'A artilharia começa a contar no primeiro jogo.')); return; }
    var max = lista[0].gols, ol = h('ol', { class: 'rk-lista' });
    lista.slice(0, 10).forEach(function (a, i) { ol.appendChild(linhaRanking(c, i, a.p, a.gols, a.gols > 1 ? 'gols' : 'gol', POS[a.p.pos], Math.round(a.gols / max * 100))); });
    box.appendChild(ol);
  }
  function renderGol() {
    var c = camp(), box = limpa($('#listaGol')), lista = goleiros(c);
    if (!lista.length) { box.appendChild(vazio('O ranking dos goleiros aparece depois da primeira rodada.')); return; }
    var ol = h('ol', { class: 'rk-lista' });
    lista.slice(0, 10).forEach(function (g, i) {
      ol.appendChild(linhaRanking(c, i, g.p, g.media.toFixed(2).replace('.', ','), 'por jogo',
        g.GS + (g.GS === 1 ? ' gol sofrido' : ' gols sofridos') + ' em ' + g.J + (g.J === 1 ? ' jogo' : ' jogos') + (g.zero ? ' · ' + g.zero + ' sem sofrer' : ''), null));
    });
    box.appendChild(ol);
  }

  /* ---------- destaques ---------- */
  function renderLideres() {
    var c = camp(), box = limpa($('#lideres'));
    $('#destaques').hidden = !encerrados(c).length;
    if (!encerrados(c).length) return;
    var art = artilharia(c)[0], gk = goleiros(c)[0], tab = tabela(c).filter(function (l) { return l.J; });
    var ataque = tab.slice().sort(function (a, b) { return b.GP - a.GP; })[0];
    var defesa = tab.slice().sort(function (a, b) { return a.GC - b.GC; })[0];
    function card(rot, visual, nome, sub, val, unid, fn) {
      return h('button', { type: 'button', class: 'ld', onclick: fn }, h('span', { class: 'ld-rot' }, rot), visual,
        h('b', { class: 'ld-nome' }, nome), h('small', null, sub), h('span', { class: 'ld-val' }, h('b', null, val), ' ', unid));
    }
    if (art) box.appendChild(card('Artilheiro', camisa(timeDe(c, art.p.time), art.p.numero, true), nomePublico(art.p), timeDe(c, art.p.time).nome, art.gols, art.gols > 1 ? 'gols' : 'gol', function () { $('#artilharia').scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' }); }));
    if (gk) box.appendChild(card('Goleiro menos vazado', camisa(timeDe(c, gk.p.time), gk.p.numero, true), nomePublico(gk.p), timeDe(c, gk.p.time).nome, gk.media.toFixed(2).replace('.', ','), 'por jogo', function () { $('#goleiros').scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' }); }));
    if (ataque) box.appendChild(card('Melhor ataque', escudo(ataque.t, 'g'), ataque.t.nome, ataque.J + ' jogos', ataque.GP, 'gols', function () { abrirTime(ataque.t.id); }));
    if (defesa) box.appendChild(card('Melhor defesa', escudo(defesa.t, 'g'), defesa.t.nome, defesa.J + ' jogos', defesa.GC, defesa.GC === 1 ? 'gol sofrido' : 'gols sofridos', function () { abrirTime(defesa.t.id); }));
  }

  /* ---------- times ---------- */
  function renderTimes() {
    var c = camp(), box = limpa($('#gridTimes')), meu = meuId();
    c.times.forEach(function (t) {
      var n = c.jogadores.filter(function (p) { return p.time === t.id; }).length;
      box.appendChild(h('button', { type: 'button', class: 'tc' + (t.id === meu ? ' tc-meu' : ''), style: { '--c1': t.c1, '--c2': t.c2 }, onclick: function () { abrirTime(t.id); } },
        escudo(t, 'g'), h('b', null, t.nome), h('small', null, n + (n === 1 ? ' jogador inscrito' : ' jogadores inscritos'))));
    });
  }

  /* ---------- confirmação ---------- */
  var acaoConfirma = null;
  function confirmar(msg, rotulo, fn) {
    $('#cfTexto').textContent = msg;
    $('#cfSim').textContent = rotulo;
    acaoConfirma = fn;
    abrir($('#modalConfirma'));
    $('#cfNao').focus();
  }
  $('#cfSim').addEventListener('click', function () { var fn = acaoConfirma; acaoConfirma = null; fechar($('#modalConfirma')); if (fn) fn(); });

  /* ---------- modais ---------- */
  function abrir(dlg) {
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.documentElement.classList.add('modal-aberto');
  }
  function fechar(dlg) { if (dlg.open) { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); } }
  $$('dialog').forEach(function (dlg) {
    dlg.addEventListener('close', function () { if (!$('dialog[open]')) document.documentElement.classList.remove('modal-aberto'); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-fechar]')) fechar(dlg); });
  });

  function abrirTime(id) {
    var c = camp(), t = timeDe(c, id), box = limpa($('#mtConteudo')), meu = meuId();
    var tab = tabela(c), pos = tab.findIndex(function (l) { return l.t.id === id; }), lin = tab[pos];
    var elenco = c.jogadores.filter(function (p) { return p.time === id; }).sort(function (a, b) { return a.numero - b.numero; });
    var golsPor = {}; encerrados(c).forEach(function (j) { j.gols.forEach(function (g) { if (g.t === id) golsPor[g.j] = (golsPor[g.j] || 0) + 1; }); });
    box.appendChild(h('div', { class: 'mt-cab', style: { '--c1': t.c1, '--c2': t.c2 } }, escudo(t, 'g'),
      h('div', null, h('h3', { id: 'mtTitulo' }, t.nome), h('p', null, lin && lin.J ? (pos + 1) + 'º lugar · ' + lin.P + ' pontos · ' + lin.V + 'V ' + lin.E + 'E ' + lin.D + 'D' : c.nome))));
    box.appendChild(h('button', { type: 'button', class: 'btn btn-sm ' + (meu === id ? 'btn-linha' : 'btn-led'), onclick: function () { escolherMeu(meu === id ? null : id); fechar($('#modalTime')); } },
      meu === id ? 'Deixar de acompanhar' : 'Acompanhar este time'));
    var jogos = c.jogos.filter(function (j) { return j.m === id || j.v === id; }).sort(ordemJogos);
    if (jogos.length) {
      box.appendChild(h('h4', null, 'Jogos'));
      var lj = h('div', { class: 'lista-jogos painel' });
      jogos.forEach(function (j) { lj.appendChild(linhaJogo(c, j, true)); });
      box.appendChild(lj);
    }
    box.appendChild(h('h4', null, 'Elenco (' + elenco.length + ')'));
    var ul = h('ul', { class: 'elenco-lista' });
    elenco.forEach(function (p) {
      ul.appendChild(h('li', null, camisa(t, p.numero), h('span', { class: 'el-nome' }, h('b', null, nomePublico(p)), p.apelido ? h('small', null, nomeCurto(p)) : null),
        h('span', { class: 'el-pos' }, POS[p.pos]), golsPor[p.id] ? h('span', { class: 'el-gols' }, golsPor[p.id] + (golsPor[p.id] > 1 ? ' gols' : ' gol')) : null));
    });
    if (!elenco.length) ul.appendChild(h('li', { class: 'vazio' }, 'Nenhum jogador inscrito ainda.'));
    box.appendChild(ul);
    fechar($('#modalJogo'));
    abrir($('#modalTime'));
  }

  function abrirJogo(id) {
    var c = camp(), j = c.jogos.filter(function (x) { return x.id === id; })[0]; if (!j) return;
    var box = limpa($('#mjConteudo')), tm = timeDe(c, j.m), tv = timeDe(c, j.v), enc = j.status === 'encerrado', pl = placar(j);
    box.appendChild(h('p', { class: 'eyebrow' }, 'Rodada ' + j.rodada + ' · ' + c.curto));
    box.appendChild(h('div', { class: 'sm-placar' },
      h('button', { type: 'button', class: 'sm-time', onclick: function () { abrirTime(tm.id); } }, escudo(tm, 'g'), h('span', null, tm.nome)),
      h('span', { class: 'sm-num' }, enc ? pl[0] + ' : ' + pl[1] : 'VS'),
      h('button', { type: 'button', class: 'sm-time', onclick: function () { abrirTime(tv.id); } }, escudo(tv, 'g'), h('span', null, tv.nome))));
    box.appendChild(h('p', { class: 'sm-quando' }, diaRel(j.data) + ' (' + dataBR(j.data) + ') · ' + j.hora + ' · ' + j.campo));
    if (enc) {
      var ul = h('ul', { class: 'sm-gols' });
      j.gols.forEach(function (g) {
        var p = jogDe(c, g.j), lado = g.t === j.m ? 'm' : 'v';
        ul.appendChild(h('li', { class: 'sm-' + lado }, h('span', { class: 'sm-min' }, g.min ? g.min + "'" : ''), h('span', null, '⚽ ' + (p ? nomePublico(p) : 'Gol'))));
      });
      if (!j.gols.length) ul.appendChild(h('li', { class: 'vazio' }, 'Jogo sem gols.'));
      box.appendChild(h('h4', null, 'Gols'));
      box.appendChild(ul);
      var gm = jogDe(c, j.gkM), gv = jogDe(c, j.gkV);
      if (gm || gv) box.appendChild(h('p', { class: 'nota' }, 'Goleiros: ' + (gm ? nomePublico(gm) : '?') + ' e ' + (gv ? nomePublico(gv) : '?') + '.'));
    } else {
      box.appendChild(h('p', { class: 'nota' }, 'Chegue 30 minutos antes com o documento de todos os jogadores inscritos.'));
    }
    fechar($('#modalTime'));
    abrir($('#modalJogo'));
  }

  /* ---------- inscrição ---------- */
  function renderInsc() {
    var c = camp(), aberta = c.status === 'inscricoes', st = limpa($('#inscStatus'));
    st.appendChild(h('div', { class: 'insc-badge ' + (aberta ? 'ok' : 'fechada') },
      h('b', null, aberta ? 'Inscrições abertas' : 'Inscrições encerradas'),
      h('span', null, aberta ? c.nome + ': até ' + dataBR(c.prazo) + ', no máximo ' + c.limite + ' jogadores por time.'
        : c.nome + ': inscrições encerradas antes da 1ª rodada. Troca de jogador só falando com a organização.')));
    var outra = S.campeonatos.filter(function (x) { return x.id !== c.id && x.status === 'inscricoes'; })[0];
    if (!aberta && outra) st.appendChild(h('button', { type: 'button', class: 'btn btn-led btn-sm', onclick: function () { S.camp = outra.id; rodadaSel = null; salvar(); renderTudo(); $('#inscricao').scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' }); } }, 'Inscrever na ' + outra.curto));

    var sel = limpa($('#loginTime'));
    sel.appendChild(h('option', { value: '' }, 'Escolha o seu time'));
    c.times.forEach(function (t) { sel.appendChild(h('option', { value: t.id }, t.nome)); });
    var cods = limpa($('#listaCodigos'));
    c.times.forEach(function (t) { cods.appendChild(h('li', null, h('span', null, t.nome), h('code', null, t.codigo))); });

    var ses = sessao();
    var logado = ses && ses.camp === c.id && timeDe(c, ses.time);
    $('#formLogin').hidden = !!logado;
    $('#painelTime').hidden = !logado;
    if (logado) renderPainel(c, timeDe(c, ses.time), aberta);

    $$('#formTime .campo, #formTime .campo-dupla, #formTime button').forEach(function (el) { el.hidden = !aberta; });
    $('#novoTimeTxt').textContent = aberta ? 'Preencha os dados do time. A Dray confere e libera o código de acesso para o responsável.'
      : 'As inscrições de times novos para a ' + c.curto + ' já fecharam.';
  }
  function renderPainel(c, t, aberta) {
    var id = limpa($('#painelId'));
    id.appendChild(escudo(t, 'g'));
    id.appendChild(h('div', null, h('small', null, 'Você está gerenciando'), h('b', null, t.nome)));
    var elenco = c.jogadores.filter(function (p) { return p.time === t.id; }).sort(function (a, b) { return a.numero - b.numero; });
    $('#painelCont').textContent = elenco.length + ' de ' + c.limite + ' jogadores inscritos' + (aberta ? ' · inscrições até ' + dataBR(c.prazo) : ' · inscrições encerradas');
    $('#formJog').hidden = !aberta || elenco.length >= c.limite;
    var box = limpa($('#elencoEdit'));
    box.appendChild(h('h4', null, 'Elenco do time'));
    var ul = h('ul', { class: 'elenco-lista' });
    elenco.forEach(function (p) {
      ul.appendChild(h('li', null, h('span', { class: 'num' }, p.numero),
        h('span', { class: 'el-nome' }, h('b', null, p.nome), h('small', null, (p.apelido ? '"' + p.apelido + '" · ' : '') + POS[p.pos] + ' · ' + dataBR(p.nasc))),
        aberta ? h('button', { type: 'button', class: 'el-tirar', 'aria-label': 'Tirar ' + p.nome + ' da inscrição', onclick: function () { tirarJogador(p.id); } }, 'Tirar') : null));
    });
    if (!elenco.length) ul.appendChild(h('li', { class: 'vazio' }, 'Nenhum jogador inscrito ainda. Comece pelo goleiro.'));
    box.appendChild(ul);
  }
  function tirarJogador(id) {
    var c = camp(), p = jogDe(c, id); if (!p) return;
    confirmar('Tirar ' + p.nome + ' da inscrição?', 'Tirar', function () {
    c.jogadores = c.jogadores.filter(function (x) { return x.id !== id; });
    S.mexido = true; salvar(); renderTudo(); toast(p.nome + ' saiu da inscrição.');
    });
  }

  $('#formLogin').addEventListener('submit', function (e) {
    e.preventDefault();
    var c = camp(), t = timeDe(c, $('#loginTime').value), cod = $('#loginCod').value.trim().toUpperCase();
    if (!t) return erro('#loginErro', 'Escolha o seu time na lista.');
    if (cod !== t.codigo) return erro('#loginErro', 'Esse código não bate com o do ' + t.nome + '. Confira com a Dray.');
    erro('#loginErro'); $('#loginCod').value = '';
    setSessao({ camp: c.id, time: t.id });
    renderInsc(); toast('Bem-vindo, ' + t.nome + '.');
  });
  $('#sair').addEventListener('click', function () { setSessao(null); renderInsc(); });

  function idade(iso) {
    var hoje = D.hojeSP().split('-').map(Number), n = iso.split('-').map(Number);
    var a = hoje[0] - n[0]; if (hoje[1] < n[1] || (hoje[1] === n[1] && hoje[2] < n[2])) a--; return a;
  }
  function normaliza(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }

  $('#formJog').addEventListener('submit', function (e) {
    e.preventDefault();
    var c = camp(), ses = sessao(), t = ses && timeDe(c, ses.time);
    if (!t || c.status !== 'inscricoes') return;
    var nome = $('#jNome').value.replace(/\s+/g, ' ').trim(), ap = $('#jApelido').value.trim(), num = parseInt($('#jNum').value, 10), pos = $('#jPos').value, nasc = $('#jNasc').value;
    var elenco = c.jogadores.filter(function (p) { return p.time === t.id; });
    if (nome.split(' ').length < 2 || nome.length < 5) return erro('#jogErro', 'Escreva o nome completo, com sobrenome.');
    if (!(num >= 1 && num <= 99)) return erro('#jogErro', 'O número da camisa vai de 1 a 99.');
    var dono = elenco.filter(function (p) { return p.numero === num; })[0];
    if (dono) return erro('#jogErro', 'A camisa ' + num + ' já é do ' + dono.nome + '.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nasc)) return erro('#jogErro', 'Coloque a data de nascimento.');
    var id = idade(nasc);
    if (id < 14 || id > 80) return erro('#jogErro', 'Confira a data de nascimento: o campeonato é para quem tem a partir de 14 anos.');
    var repetido = c.jogadores.filter(function (p) { return normaliza(p.nome) === normaliza(nome); })[0];
    if (repetido) return erro('#jogErro', nome + ' já está inscrito no ' + timeDe(c, repetido.time).nome + '. Um jogador só pode jogar por um time.');
    if (elenco.length >= c.limite) return erro('#jogErro', 'O time já chegou ao limite de ' + c.limite + ' jogadores.');
    erro('#jogErro');
    c.jogadores.push({ id: t.id + '-n' + Date.now().toString(36), time: t.id, nome: nome, apelido: ap, numero: num, pos: pos, nasc: nasc });
    S.mexido = true; salvar();
    e.target.reset(); $('#jPos').value = 'MEI';
    renderTudo(); toast(nome + ' inscrito com a camisa ' + num + '.');
  });

  $('#formTime').addEventListener('submit', function (e) {
    e.preventDefault();
    var c = camp(); if (c.status !== 'inscricoes') return;
    var nome = $('#tNome').value.replace(/\s+/g, ' ').trim(), resp = $('#tResp').value.trim(), fone = $('#tFone').value.replace(/\D/g, '');
    if (nome.length < 3) return erro('#timeErro', 'Escreva o nome do time.');
    if (c.times.some(function (t) { return normaliza(t.nome) === normaliza(nome); })) return erro('#timeErro', 'Já existe um time com esse nome no campeonato.');
    if (resp.length < 3) return erro('#timeErro', 'Escreva o nome do responsável.');
    if (fone.length < 10 || fone.length > 11) return erro('#timeErro', 'Coloque o WhatsApp com DDD.');
    erro('#timeErro');
    var letras = normaliza(nome).replace(/[^a-z ]/g, '').split(' ').filter(Boolean);
    var sigla = letras.length > 2 ? letras.map(function (w) { return w[0]; }).join('')
      : letras.length === 2 ? letras[0].slice(0, 2) + letras[1][0] : (letras[0] || 'time');
    sigla = sigla.toUpperCase().slice(0, 3).padEnd(3, 'X');
    var tid = 'n' + Date.now().toString(36);
    var t = { id: tid, nome: nome, sigla: sigla, c1: $('#tC1').value, c2: $('#tC2').value, resp: resp, codigo: sigla + '-' + (1000 + Math.floor(Math.random() * 9000)) };
    c.times.push(t);
    S.mexido = true; salvar();
    setSessao({ camp: c.id, time: tid });
    e.target.reset();
    if (CONFIG.WHATSAPP) {
      var msg = 'Olá, Dray! Quero inscrever o time ' + nome + ' na ' + c.nome + '. Responsável: ' + resp + '.';
      window.open('https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    }
    renderTudo();
    toast(nome + ' inscrito. Código do time: ' + t.codigo + '. Agora é só inscrever os jogadores.');
    $('#areaTime').scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
  });

  /* telefone com máscara simples */
  $('#tFone').addEventListener('input', function (e) {
    var d = e.target.value.replace(/\D/g, '').slice(0, 11), out = d;
    if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length > 7) out = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
    e.target.value = out;
  });

  /* ---------- área do organizador ---------- */
  function orgOk() { try { return sessionStorage.getItem('dray-org') === '1'; } catch (e) { return false; } }
  $('#abrirOrg').addEventListener('click', function () { renderOrg(); abrir($('#modalOrg')); });
  $('#formPin').addEventListener('submit', function (e) {
    e.preventDefault();
    if ($('#pin').value !== CONFIG.PIN_DEMO) return erro('#pinErro', 'PIN errado.');
    erro('#pinErro'); $('#pin').value = '';
    try { sessionStorage.setItem('dray-org', '1'); } catch (x) {}
    renderOrg();
  });
  var orgJogo = null;
  function renderOrg() {
    var ok = orgOk();
    $('#formPin').hidden = ok;
    var box = $('#orgPainel'); box.hidden = !ok; if (!ok) return;
    limpa(box);
    var c = camp();
    box.appendChild(h('p', { class: 'form-txt' }, 'Campeonato: ', h('b', null, c.nome), '. Troque no seletor do topo do site.'));
    if (c.status === 'inscricoes') {
      box.appendChild(h('p', { class: 'form-txt' }, c.times.length + ' times inscritos. Quando fechar as inscrições, a tabela de jogos é montada sozinha, um jogo contra cada time, aos sábados a partir de ' + dataBR(c.inicio) + '.'));
      box.appendChild(h('button', {
        type: 'button', class: 'btn btn-led btn-cheio', disabled: c.times.length < 3,
        onclick: function () {
          confirmar('Fechar as inscrições e montar a tabela de jogos da ' + c.curto + '?', 'Montar a tabela', function () {
          c.jogos = D.gerarJogos(c, c.inicio); c.status = 'andamento'; c.inscricaoAte = c.prazo;
          S.mexido = true; salvar(); rodadaSel = null; renderTudo(); renderOrg(); toast('Tabela montada: ' + c.jogos.length + ' jogos.');
          });
        }
      }, 'Fechar inscrições e montar a tabela'));
      return;
    }
    var sel = h('select', { id: 'orgSel', onchange: function (e) { orgJogo = e.target.value; renderEditor(); } });
    var rodAtual = null, grupo = null;
    c.jogos.slice().sort(function (a, b) { return a.rodada - b.rodada || ordemJogos(a, b); }).forEach(function (j) {
      if (j.rodada !== rodAtual) { rodAtual = j.rodada; grupo = h('optgroup', { label: 'Rodada ' + j.rodada }); sel.appendChild(grupo); }
      var pl = placar(j);
      grupo.appendChild(h('option', { value: j.id }, timeDe(c, j.m).sigla + (j.status === 'encerrado' ? ' ' + pl[0] + ' x ' + pl[1] + ' ' : ' x ') + timeDe(c, j.v).sigla + ' · ' + dataBR(j.data, true) + ' ' + j.hora));
    });
    if (!orgJogo || !c.jogos.some(function (j) { return j.id === orgJogo; })) orgJogo = (agendados(c)[0] || c.jogos[0]).id;
    sel.value = orgJogo;
    box.appendChild(h('label', { class: 'campo' }, h('span', null, 'Jogo'), sel));
    box.appendChild(h('div', { id: 'orgEditor' }));
    renderEditor();
  }
  function renderEditor() {
    var c = camp(), j = c.jogos.filter(function (x) { return x.id === orgJogo; })[0], box = limpa($('#orgEditor'));
    if (!j) return;
    var rascunho = { gols: j.gols.map(function (g) { return { j: g.j, t: g.t, min: g.min }; }) };
    var data = h('input', { type: 'date', value: j.data, required: true });
    var hora = h('input', { type: 'time', value: j.hora, required: true });
    var campo = h('input', { type: 'text', value: j.campo, maxlength: '20' });
    box.appendChild(h('div', { class: 'campo-tripla' },
      h('label', { class: 'campo' }, h('span', null, 'Dia'), data),
      h('label', { class: 'campo' }, h('span', null, 'Horário'), hora),
      h('label', { class: 'campo' }, h('span', null, 'Campo'), campo)));

    var lados = h('div', { class: 'org-lados' });
    var gkSel = {};
    [[j.m, 'gkM'], [j.v, 'gkV']].forEach(function (par) {
      var tid = par[0], t = timeDe(c, tid);
      var elenco = c.jogadores.filter(function (p) { return p.time === tid; }).sort(function (a, b) { return a.numero - b.numero; });
      var lista = h('ul', { class: 'org-gols' });
      var gk = h('select', null, h('option', { value: '' }, 'Escolha o goleiro'));
      elenco.forEach(function (p) { gk.appendChild(h('option', { value: p.id, selected: (j[par[1]] || (elenco.filter(function (x) { return x.pos === 'GOL'; })[0] || {}).id) === p.id }, p.numero + ' · ' + nomePublico(p))); });
      gkSel[par[1]] = gk;
      var placarEl = h('span', { class: 'org-pl' });
      function desenha() {
        limpa(lista);
        var meus = rascunho.gols.filter(function (g) { return g.t === tid; });
        placarEl.textContent = meus.length;
        meus.forEach(function (g) {
          var s = h('select', { 'aria-label': 'Quem fez o gol', onchange: function (e) { g.j = e.target.value; } });
          elenco.forEach(function (p) { s.appendChild(h('option', { value: p.id, selected: p.id === g.j }, p.numero + ' · ' + nomePublico(p))); });
          var m = h('input', { type: 'number', inputmode: 'numeric', min: '1', max: '120', value: g.min || '', placeholder: 'min', 'aria-label': 'Minuto', oninput: function (e) { g.min = parseInt(e.target.value, 10) || null; } });
          lista.appendChild(h('li', null, s, m, h('button', { type: 'button', class: 'el-tirar', 'aria-label': 'Tirar gol', onclick: function () { rascunho.gols.splice(rascunho.gols.indexOf(g), 1); desenha(); } }, '×')));
        });
      }
      desenha();
      lados.appendChild(h('div', { class: 'org-lado' },
        h('div', { class: 'org-lado-cab' }, escudo(t), h('b', null, t.nome), placarEl),
        h('label', { class: 'campo' }, h('span', null, 'Goleiro'), gk),
        lista,
        h('button', { type: 'button', class: 'btn btn-linha btn-sm', disabled: !elenco.length, onclick: function () {
          var atac = elenco.filter(function (p) { return p.pos !== 'GOL'; })[0] || elenco[0];
          rascunho.gols.push({ j: atac.id, t: tid, min: null }); desenha();
        } }, '+ Gol do ' + t.sigla)));
    });
    box.appendChild(lados);
    var errEl = h('p', { class: 'form-erro', role: 'alert', hidden: true });
    box.appendChild(errEl);
    function aplicarData() {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(data.value) || !/^\d{2}:\d{2}$/.test(hora.value)) { errEl.textContent = 'Confira o dia e o horário.'; errEl.hidden = false; return false; }
      j.data = data.value; j.hora = hora.value; j.campo = campo.value.trim() || j.campo; return true;
    }
    box.appendChild(h('div', { class: 'org-acoes' },
      h('button', { type: 'button', class: 'btn btn-led', onclick: function () {
        if (!aplicarData()) return;
        if (!gkSel.gkM.value || !gkSel.gkV.value) { errEl.textContent = 'Escolha o goleiro dos dois times (é o que conta no ranking de goleiros).'; errEl.hidden = false; return; }
        j.gols = rascunho.gols.slice().sort(function (a, b) { return (a.min || 99) - (b.min || 99); });
        j.gkM = gkSel.gkM.value; j.gkV = gkSel.gkV.value; j.status = 'encerrado';
        S.mexido = true; salvar(); renderTudo(); renderOrg();
        var pl = placar(j); toast('Resultado salvo: ' + timeDe(c, j.m).sigla + ' ' + pl[0] + ' x ' + pl[1] + ' ' + timeDe(c, j.v).sigla + '. Tabela atualizada.');
      } }, 'Salvar resultado'),
      h('button', { type: 'button', class: 'btn btn-linha', onclick: function () {
        if (!aplicarData()) return;
        j.status = 'agendado'; j.gols = []; j.gkM = null; j.gkV = null;
        S.mexido = true; salvar(); renderTudo(); renderOrg(); toast('Jogo salvo como agendado em ' + dataBR(j.data, true) + ' às ' + j.hora + '.');
      } }, 'Salvar só dia e horário')));
  }

  $('#resetDemo').addEventListener('click', function () {
    confirmar('Voltar a demonstração para o começo? O que foi inscrito neste aparelho será apagado.', 'Reiniciar', function () {
    S = novoEstado(); salvar(); setSessao(null); rodadaSel = null; renderTudo(); toast('Demonstração reiniciada.');
    });
  });

  /* ---------- navegação ---------- */
  var navLinks = $$('.nav-app a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-nav') === en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['jogos', 'classificacao', 'destaques', 'artilharia', 'goleiros', 'times', 'inscricao'].forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  function renderTudo() {
    renderCampSel(); renderHero(); renderMeuTime(); renderPlacares(); renderRodadas(); renderJogos();
    renderTabela(); renderLideres(); renderArt(); renderGol(); renderTimes(); renderInsc();
  }

  carregar();
  renderTudo();
  requestAnimationFrame(function () { document.documentElement.classList.add('pronto'); });
})();
