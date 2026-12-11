(function () {
  'use strict';

  /* ---------- sem zoom no celular (iPhone incluso) ---------- */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });

  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IG = 'presidenterodrigo', DM = 'citratobarbearia';

  /* ---------- data do Diário Oficial ---------- */
  var meses = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  var hoje = new Date();
  var dataEl = document.getElementById('data-hoje');
  if (dataEl) dataEl.textContent = 'Edição de ' + hoje.getDate() + ' de ' + meses[hoje.getMonth()] + ' de ' + hoje.getFullYear();

  /* ---------- toast ---------- */
  var toast = document.getElementById('toast'), toastT;
  function avisa(msg) {
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toast.classList.remove('on'); }, 2600);
  }

  /* ---------- carimbo ---------- */
  function carimba(el, alvo) {
    if (!el) return;
    el.classList.remove('bate');
    void el.offsetWidth;
    el.classList.add('bate');
    if (alvo && !reduz) {
      setTimeout(function () {
        alvo.classList.remove('tremor'); void alvo.offsetWidth; alvo.classList.add('tremor');
      }, 260);
    }
  }

  /* ---------- contadores ---------- */
  function conta(el) {
    var fim = +el.dataset.count, fmt = el.dataset.fmt, t0 = null, dur = 1400;
    function mostra(v) {
      if (fmt === 'mil') el.textContent = (v / 1000).toFixed(1).replace('.', ',');
      else if (fmt === 'mi') el.textContent = (v / 1000).toFixed(2).replace('.', ',');
      else el.textContent = Math.round(v).toLocaleString('pt-BR');
    }
    if (reduz) { mostra(fim); return; }
    function passo(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      mostra(fim * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  /* ---------- reels (Instagram, 11/12/2026), do mais antigo ao mais novo ---------- */
  // v = views em mil; c = curtidas; m = comentários; e = envios
  var reels = [
    { d: 'nov', u: 'DgOBXgByEbI', v: 19.8 },
    { d: 'nov', u: 'DgP9gCaxwjA', v: 32.8 },
    { d: 'nov', u: 'DgQnSVXyDVx', v: 15.9 },
    { d: '01/12', u: 'Dgc07WmhgMU', v: 21.4 },
    { d: '02/12', u: 'DgdeGSWhi4I', v: 59, c: 2692, m: 58, e: 1710, t: 'SAC do sindicato: sigam as regras', vid: 1 },
    { d: '02/12', u: 'DgfZxAkv_XU', v: 30.6 },
    { d: '03/12', u: 'DggB0Ypz6Xc', v: 142, c: 4954, m: 163, e: 3145, t: 'SAC: respeita a instituição brotheragem', vid: 1 },
    { d: '04/12', u: 'Dgh_lTEz49L', v: 17 },
    { d: '04/12', u: 'Dgio3tATlrY', v: 20.7 },
    { d: '05/12', u: 'DgkjSnrT9Ft', v: 36.3 },
    { d: '05/12', u: 'DglM5sVzv5W', v: 64.3, c: 3499, m: 48, e: 3670, t: 'Aí tu decide se é bom ou não' },
    { d: '06/12', u: 'DgnH0uHTb23', v: 29.7, c: 1500, m: 72, t: 'Que mês...' },
    { d: '06/12', u: 'Dgn4DOtTJGC', v: 19.8, c: 536, m: 30, t: 'Mas eu errei? (collab com @conan502026)' },
    { d: '06/12', u: 'Dgn_Lx5zIWP', v: 114, c: 3366, m: 121, e: 3005, t: 'E aí, mano?' },
    { d: '07/12', u: 'Dgps96YTIBG', v: 17.4, c: 440, m: 15, t: 'Segundo o sindicato' },
    { d: '07/12', u: 'DgqXAa8TZtM', v: 258, c: 10000, m: 396, e: 51400, t: 'SAC do sindicato: ainda tô indeciso', vid: 1 },
    { d: '08/12', u: 'DgsRlV3TPf2', v: 34.4, c: 1157, m: 75, e: 285, t: 'Collab com Matheus Nachtergaele', vid: 1 },
    { d: '08/12', u: 'Dgs6zktTAMH', v: 336, c: 21900, m: 169, e: 7745, t: 'Treino com @conan502026: o final quebrou o presidente', vid: 1 },
    { d: '09/12', u: 'Dgu2idszzr3', v: 78.5, c: 3333, m: 252, e: 4652, t: 'Qual esporte é o mais suspeito?', vid: 1 },
    { d: '09/12', u: 'Dgvf9L0ybUA', v: 22.4, c: 1300, m: 42, t: 'Quem seria o Scar na vida real' },
    { d: '10/12', u: 'DgxbPaeRISX', v: 20.1, c: 924, m: 28, t: 'Consulta da caixinha' }
  ];
  var maior = Math.max.apply(null, reels.map(function (r) { return r.v; }));
  var barras = document.getElementById('barras');
  var ementa = document.getElementById('ementa');

  function fmtMil(n) {
    return n >= 1000 ? (n / 1000).toFixed(1).replace('.', ',').replace(',0', '') + ' mil' : String(n);
  }
  function fmtV(v) { return String(v).replace('.', ',') + ' mil'; }
  function mostraEmenta(i) {
    var r = reels[i];
    [].forEach.call(barras.children, function (li, j) { li.classList.toggle('ativa', i === j); });
    var meta = '<span><b>' + fmtV(r.v) + '</b> views</span>';
    if (r.c) meta += '<span><b>' + fmtMil(r.c) + '</b> curtidas</span>';
    if (r.m) meta += '<span><b>' + r.m + '</b> comentários</span>';
    if (r.e) meta += '<span><b>' + fmtMil(r.e) + '</b> envios</span>';
    ementa.innerHTML =
      '<p class="ementa__data">Reel de ' + r.d + '</p>' +
      '<p class="ementa__titulo">' + (r.t ? '“' + r.t + '”' : 'Reel do presidente') + '</p>' +
      '<p class="ementa__meta">' + meta + '</p>' +
      '<a href="https://www.instagram.com/' + r.ig + '/reel/' + r.u + '/" target="_blank" rel="noopener">Ver o reel no Instagram</a>';
  }
  reels.forEach(function (r, i) {
    var li = document.createElement('li');
    li.className = 'barra' + (r.v === maior ? ' barra--topo' : '') + (r.v >= 100 ? ' barra--grande' : '');
    var h = Math.max(5, Math.sqrt(r.v / maior) * 88);
    li.style.setProperty('--dl', (i * 45) + 'ms');
    li.innerHTML =
      '<button type="button" aria-label="Reel de ' + r.d + ': ' + fmtV(r.v) + ' views">' +
      '<span class="barra__val">' + (r.v >= 50 ? Math.round(r.v) + 'k' : '') + '</span>' +
      '<span class="barra__col" style="--h:' + h.toFixed(1) + '%"></span></button>';
    li.querySelector('button').addEventListener('click', function () { mostraEmenta(i); });
    barras.appendChild(li);
  });
  mostraEmenta(reels.findIndex(function (r) { return r.v === maior; }));

  /* ---------- nichos ---------- */
  var nichos = [
    { n: 'Suplemento', t: 'Creatina é obrigatória para todo filiado.', x: 'Um seguidor pergunta na caixinha o que tomar antes do treino. O presidente responde com o seu pote na mão e explica por que o resto é coisa de amador.', f: 'Formato sugerido: reel em collab + stories com cupom.' },
    { n: 'Academia', t: 'Vistoria oficial na sua academia.', x: 'O presidente aparece de surpresa, fiscaliza quem pula treino de perna e aprova a estrutura do lugar na frente da câmera.', f: 'Formato sugerido: ação presencial + reel em collab.' },
    { n: 'Luta e BJJ', t: 'Uniforme da delegação no tatame.', x: 'Kimono, rashguard ou luva da sua marca vira o uniforme da comitiva do sindicato no próximo treino.', f: 'Formato sugerido: reel em collab.' },
    { n: 'Moda masculina', t: 'Traje oficial para a assembleia.', x: 'Antes da reunião, o presidente escolhe a roupa. Os filiados votam nos comentários e o look vencedor leva o link da sua loja.', f: 'Formato sugerido: combo reel + stories com link.' },
    { n: 'Cuidados masculinos', t: 'Protocolo de higiene da diretoria.', x: 'Barbeiro de profissão, o presidente mostra o ritual com o seu produto: barba, cabelo, perfume. Dá crédito, porque ele entende do assunto.', f: 'Formato sugerido: stories com link + reel.' },
    { n: 'Bar e delivery', t: 'Reunião extraordinária com a mesa posta.', x: 'A diretoria se junta para votar a pauta da semana, e quem bota a comida e a bebida na mesa é a sua marca.', f: 'Formato sugerido: reel em collab ou ação presencial.' },
    { n: 'App ou serviço', t: 'Filiado que não baixa perde a carteirinha.', x: 'O presidente publica a medida provisória: todo membro precisa do seu app. Na legenda vai o link e o cupom.', f: 'Formato sugerido: reel + stories com link.' }
  ];
  var chips = document.getElementById('chips');
  var decreto = document.getElementById('decreto');
  var ramoSel = document.getElementById('f-ramo');
  function mostraNicho(i, carimbar) {
    var nn = nichos[i];
    [].forEach.call(chips.children, function (b, j) { b.setAttribute('aria-selected', i === j ? 'true' : 'false'); });
    document.getElementById('decreto-num').textContent = 'Decreto nº ' + String(i + 1).padStart(3, '0') + ' · ' + nn.n;
    document.getElementById('decreto-titulo').textContent = nn.t;
    document.getElementById('decreto-texto').textContent = nn.x;
    document.getElementById('decreto-formato').textContent = nn.f;
    if (carimbar) {
      decreto.classList.remove('troca'); void decreto.offsetWidth; decreto.classList.add('troca');
      carimba(decreto.querySelector('.carimbo'));
    }
    ramoSel.value = nn.n;
    montaOficio();
  }
  nichos.forEach(function (nn, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.setAttribute('role', 'tab'); b.textContent = nn.n;
    b.addEventListener('click', function () { mostraNicho(i, true); });
    chips.appendChild(b);
    var o = document.createElement('option'); o.textContent = nn.n; ramoSel.appendChild(o);
  });
  var outro = document.createElement('option'); outro.textContent = 'Outro'; ramoSel.appendChild(outro);

  /* ---------- requerimento / ofício ---------- */
  var fMarca = document.getElementById('f-marca');
  var fFormato = document.getElementById('f-formato');
  var oficioTxt = document.getElementById('oficio-texto');
  var numOficio = String(Math.floor(Math.random() * 900) + 100).padStart(4, '0');
  document.getElementById('oficio-num').textContent = 'Ofício nº ' + numOficio + '/' + hoje.getFullYear();

  function textoMensagem() {
    var marca = fMarca.value.trim() || '[nome da marca]';
    return 'Olá, vim pelo site do Presidente Rodrigo (@presidenterodrigo) e gostaria de falar sobre publicidade.\n\n' +
      'Marca: ' + marca + '\n' +
      'Ramo: ' + ramoSel.value + '\n' +
      'Formato: ' + fFormato.value;
  }
  function montaOficio() {
    if (!oficioTxt) return;
    oficioTxt.textContent = textoMensagem();
  }
  [fMarca, ramoSel, fFormato].forEach(function (el) {
    el.addEventListener('input', montaOficio);
    el.addEventListener('change', montaOficio);
  });

  // links "Valor no Direct" já escolhem o formato
  [].forEach.call(document.querySelectorAll('[data-formato]'), function (a) {
    a.addEventListener('click', function () { fFormato.value = a.dataset.formato; montaOficio(); });
  });

  function copia(txt) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(txt).then(function () { return true; }, function () { return copiaVelho(txt); });
    }
    return Promise.resolve(copiaVelho(txt));
  }
  function copiaVelho(txt) {
    var ta = document.createElement('textarea');
    ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; ta.style.fontSize = '16px';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, txt.length);
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta); return ok;
  }

  var oficio = document.getElementById('oficio');
  var carimboOficio = document.getElementById('carimbo-oficio');
  document.getElementById('btn-protocolar').addEventListener('click', function () {
    var txt = textoMensagem();
    // abre a aba já no clique (iPhone bloqueia janela aberta depois de promessa)
    var janela = window.open('https://ig.me/m/' + DM, '_blank', 'noopener');
    copia(txt).then(function (ok) {
      carimba(carimboOficio, oficio); soltaPapel();
      avisa(ok ? 'Texto copiado. Cole no Direct da Citrato e envie.' : 'Abra o Direct da Citrato e mande o texto do ofício.');
    });
    if (!janela) setTimeout(function () { location.href = 'https://ig.me/m/' + DM; }, 900);
  });
  document.getElementById('btn-copiar').addEventListener('click', function () {
    copia(textoMensagem()).then(function (ok) {
      carimba(carimboOficio, oficio);
      avisa(ok ? 'Texto copiado.' : 'Não deu pra copiar. Selecione o texto do ofício.');
    });
  });

  mostraNicho(0, false);

  /* ---------- título letra a letra ---------- */
  var ci = 0;
  [].forEach.call(document.querySelectorAll('[data-split]'), function (el) {
    var txt = el.textContent; el.textContent = '';
    txt.split(' ').forEach(function (w, wi, arr) {
      var pal = document.createElement('span'); pal.style.display = 'inline-block'; pal.style.whiteSpace = 'nowrap';
      w.split('').forEach(function (ch) {
        var s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; s.style.setProperty('--i', ci++); s.setAttribute('aria-hidden', 'true');
        pal.appendChild(s);
      });
      el.appendChild(pal);
      if (wi < arr.length - 1) { var sp = document.createElement('span'); sp.className = 'esp'; el.appendChild(sp); }
    });
  });

  /* ---------- mesa: paralaxe com mouse e rolagem ---------- */
  var mesa = document.getElementById('mesa');
  var carteira = document.querySelector('.carteira');
  if (mesa && !reduz) {
    var camadas = [].slice.call(mesa.querySelectorAll('[data-prof]'));
    var mx = 0, my = 0, sy = 0, pend = false;
    function aplica() {
      pend = false;
      camadas.forEach(function (el) {
        var p = +el.dataset.prof;
        var x = mx * p * 10, y = my * p * 10 - sy * p * 0.08;
        if (el === carteira) { el.style.left = x + 'px'; el.style.top = y + 'px'; }
        else el.style.translate = x + 'px ' + y + 'px';
      });
    }
    function agenda() { if (!pend) { pend = true; requestAnimationFrame(aplica); } }
    if (window.matchMedia('(hover:hover)').matches) {
      window.addEventListener('pointermove', function (e) {
        mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; agenda();
        if (carteira) carteira.style.transform = 'rotateY(' + (mx * 16) + 'deg) rotateX(' + (-my * 12) + 'deg)';
      }, { passive: true });
    }
    window.addEventListener('scroll', function () { sy = Math.min(scrollY, 900); agenda(); }, { passive: true });
  }

  /* ---------- plenário: celulares com os reels ---------- */
  var cores = ['#1a5a42', '#a8222a', '#b8892c', '#173f8a', '#5b2a86', '#0f6b62'];
  var celReels = [
    { u: 'Dgs6zktTAMH', tag: 'Recorde' },
    { u: 'DgqXAa8TZtM', tag: '51 mil envios' },
    { u: 'DggB0Ypz6Xc', tag: 'SAC do sindicato' },
    { u: 'Dgu2idszzr3', tag: '252 comentários' },
    { u: 'DgsRlV3TPf2', tag: 'Collab' },
    { u: 'DgdeGSWhi4I', tag: 'SAC do sindicato' }
  ].map(function (c) { var r = reels.filter(function (x) { return x.u === c.u; })[0]; r.tag = c.tag; r.ig = IG; return r; });
  var citratoReels = [
    { u: 'DcMUUuqJJCC', v: 2200, c: 45591, e: 219000, d: '18/08', t: 'A placa da porta: primeiro corte a R$ 10', tag: 'Recorde: 2,2 mi' },
    { u: 'DcD05Ejxtmz', v: 689, c: 19773, e: 61400, d: '15/08', t: 'Propaganda enganosa', tag: '61 mil envios' },
    { u: 'DYx00F5p_TU', v: 417, c: 58737, e: 5665, d: '25/05', t: 'Se os homens fizessem conteúdo igual às mulheres', tag: 'Collab @nt.zo' },
    { u: 'DZTSWN7pqgM', v: 209, c: 16171, e: 652, d: '07/06', t: 'É só fazer o corte, mano', tag: 'Collab @nt.zo' },
    { u: 'DUHGH_9iapE', v: 203, c: 9790, e: 523, d: '29/01', t: 'Não é possível', tag: 'Na cadeira' },
    { u: 'DZQsWKEJJLj', v: 201, c: 19464, e: 2246, d: '06/06', t: 'Pov: você mostrou o corte pro seu barbeiro', tag: 'Collab @nt.zo' }
  ].map(function (r) { r.ig = 'citratobarbearia'; return r; });
  celReels = citratoReels.concat(celReels);
  function fmtViews(v) { return v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + ' mi' : Math.round(v) + ' mil'; }
  var listaCel = document.getElementById('celulares');
  var palco = document.getElementById('palco');
  var pontos = document.getElementById('pontos');
  celReels.forEach(function (r, k) {
    var li = document.createElement('li');
    li.className = 'cel'; li.style.setProperty('--r', (k % 2 ? 3 : -3) + 'deg');
    li.innerHTML =
      '<div class="tela tela--video" style="--bg:' + cores[k % cores.length] + '">' +
      '<video src="video/' + r.u + '.mp4" poster="video/' + r.u + '.jpg" muted loop playsinline preload="none"></video>' +
      '<div class="tela__sombra"></div>' +
      '<div class="tela__topo"><span>@' + r.ig + '</span><span class="tela__tag">' + r.tag + '</span></div>' +
      '<button type="button" class="tela__som" aria-label="Ligar o som">🔇</button>' +
      '<div class="tela__base"><div class="tela__likes"><span>' + fmtViews(r.v) + '<small>views</small></span><span>♥ ' + fmtMil(r.c) + '<small>curtidas</small></span><span>' + fmtMil(r.e) + '<small>envios</small></span></div>' +
      '<p class="tela__leg">' + r.t + '</p></div></div>' +
      '<p class="cel__leg">' + (r.ig === IG ? 'Presidente' : 'Citrato') + ' · ' + r.d + ' · ' + (r.ig === IG ? '<a href="https://www.instagram.com/' + DM + '/" target="_blank" rel="noopener">seguir a Citrato</a>' : '<a href="https://www.instagram.com/' + DM + '/reel/' + r.u + '/" target="_blank" rel="noopener">ver no Instagram</a>') + '</p>';
    var v = li.querySelector('video'), som = li.querySelector('.tela__som');
    li.querySelector('.tela').addEventListener('click', function () {
      var ligar = v.muted;
      [].forEach.call(document.querySelectorAll('.cel video'), function (o) { o.muted = true; });
      [].forEach.call(document.querySelectorAll('.tela__som'), function (o) { o.textContent = '🔇'; o.setAttribute('aria-label', 'Ligar o som'); });
      v.muted = !ligar; som.textContent = ligar ? '🔊' : '🔇'; som.setAttribute('aria-label', ligar ? 'Desligar o som' : 'Ligar o som');
      if (ligar) { pausa(); vaiPara(k); v.play().catch(function () {}); }
    });
    listaCel.appendChild(li);
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Ir para o reel ' + (k + 1));
    b.addEventListener('click', function () { pausa(); vaiPara(k); });
    pontos.appendChild(b);
  });
  var cels = [].slice.call(listaCel.children), atual = -1;
  function vaiPara(k) {
    k = (k + cels.length) % cels.length;
    var c = cels[k];
    palco.scrollTo({ left: c.offsetLeft - (palco.clientWidth - c.offsetWidth) / 2, behavior: reduz ? 'auto' : 'smooth' });
  }
  function marcaAtivo() {
    var meio = palco.scrollLeft + palco.clientWidth / 2, melhor = 0, dist = 1e9;
    cels.forEach(function (c, k) { var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - meio); if (d < dist) { dist = d; melhor = k; } });
    if (melhor === atual) return;
    atual = melhor;
    cels.forEach(function (c, k) {
      c.classList.toggle('ativo', k === melhor);
      var v = c.querySelector('video'); if (v) { if (k === melhor && palcoVisivel) v.play().catch(function () {}); else { v.pause(); v.muted = true; var sb = c.querySelector('.tela__som'); if (sb) sb.textContent = '🔇'; } }
    });
    [].forEach.call(pontos.children, function (b, k) { b.setAttribute('aria-current', k === melhor ? 'true' : 'false'); });
  }
  var rolT; palco.addEventListener('scroll', function () { clearTimeout(rolT); rolT = setTimeout(marcaAtivo, 60); }, { passive: true });
  document.getElementById('seta-ant').addEventListener('click', function () { pausa(); vaiPara(atual - 1); });
  document.getElementById('seta-prox').addEventListener('click', function () { pausa(); vaiPara(atual + 1); });
  // anda sozinho até a pessoa mexer
  var auto = null, parado = false;
  function pausa() { parado = true; clearInterval(auto); }
  ['pointerdown', 'touchstart', 'wheel'].forEach(function (ev) { palco.addEventListener(ev, pausa, { passive: true }); });
  var palcoVisivel = false;
  var ioPalco = new IntersectionObserver(function (ents) {
    ents.forEach(function (en) {
      clearInterval(auto);
      palcoVisivel = en.isIntersecting;
      var va = cels[atual] && cels[atual].querySelector('video');
      if (va) { if (palcoVisivel) va.play().catch(function () {}); else va.pause(); }
      if (en.isIntersecting && !parado && !reduz) auto = setInterval(function () { vaiPara(atual + 1); }, 6500);
    });
  }, { threshold: .5 });
  ioPalco.observe(palco);
  requestAnimationFrame(function () { vaiPara(0); marcaAtivo(); });

  /* ---------- máquina de escrever nos rótulos ---------- */
  function digita(el) {
    if (el.dataset.feito) return; el.dataset.feito = 1;
    var t = el.textContent; if (reduz) return;
    el.textContent = ''; el.classList.add('digitando');
    var n = 0, iv = setInterval(function () {
      el.textContent = t.slice(0, ++n);
      if (n >= t.length) { clearInterval(iv); setTimeout(function () { el.classList.remove('digitando'); }, 900); }
    }, 55);
  }

  /* ---------- confete de papel ---------- */
  var confete = document.getElementById('confete');
  function soltaPapel() {
    if (reduz) return;
    var tipos = ['', 'v', 'd', 'g'];
    for (var n = 0; n < 46; n++) {
      var i = document.createElement('i');
      i.className = tipos[n % 4];
      i.style.left = (Math.random() * 100) + 'vw';
      i.style.setProperty('--x', (Math.random() * 160 - 80) + 'px');
      i.style.setProperty('--rr', (Math.random() * 900 - 450) + 'deg');
      i.style.setProperty('--d', (1.6 + Math.random() * 1.6) + 's');
      i.style.animationDelay = (Math.random() * .35) + 's';
      confete.appendChild(i);
    }
    setTimeout(function () { confete.innerHTML = ''; }, 3800);
  }

  /* ---------- entrada das seções ---------- */
  document.body.classList.add('is-in');
  [].forEach.call(document.querySelectorAll('.secao-cab, .tarifa, .doc, .decreto, .req__form, .oficio, .pauta__publico, .parecer'), function (el) { el.classList.add('rev'); });

  var io = new IntersectionObserver(function (ents) {
    ents.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add('is-in');
      var kk = el.querySelector('[data-type]'); if (kk) digita(kk);
      if (el.matches('.doc')) {
        [].forEach.call(el.querySelectorAll('[data-count]'), conta);
        setTimeout(function () { carimba(el.querySelector('.carimbo--doc')); }, 900);
      }
      if (el.matches('.decreto')) setTimeout(function () { carimba(el.querySelector('.carimbo')); }, 400);
      io.unobserve(el);
    });
  }, { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  [].forEach.call(document.querySelectorAll('.rev'), function (el) { io.observe(el); });

  var ioBarras = new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) { barras.classList.add('is-in'); ioBarras.disconnect(); } });
  }, { threshold: .3 });
  ioBarras.observe(barras);

  // carimbo da carteira logo na abertura
  setTimeout(function () {
    var c = document.querySelector('.carimbo--hero');
    carimba(c, carteira);
    [].forEach.call(document.querySelectorAll('.carteira [data-count]'), conta);
  }, reduz ? 0 : 900);
})();
