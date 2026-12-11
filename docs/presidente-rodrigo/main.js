(function () {
  'use strict';

  /* ---------- sem zoom no celular (iPhone incluso) ---------- */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });

  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IG = 'presidenterodrigo';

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

  /* ---------- reels (dados públicos, 11/12/2026) ---------- */
  var reels = [
    { d: '01/12', t: 'Até os caras sabem o que é bom', c: 1600, m: 45, u: 'DgaQFI2BSas', x: 'Fixado no perfil' },
    { d: '05/12', t: 'Aí tu decide se é bom ou não', c: 3500, m: 48, u: 'DglM5sVzv5W' },
    { d: '06/12', t: 'Que mês...', c: 1500, m: 72, u: 'DgnH0uHTb23', x: 'Desabafo do presidente' },
    { d: '06/12', t: 'Mas eu errei?', c: 536, m: 30, u: 'Dgn4DOtTJGC', x: 'Collab com @conan502026' },
    { d: '07/12', t: 'Segundo o sindicato', c: 440, m: 15, u: 'Dgps96YTIBG', x: 'Comissão de musculação' },
    { d: '08/12', t: 'Vem meu bem', c: 1200, m: 75, u: 'DgsRlV3TPf2', x: 'Collab com @mathnachtergaele' },
    { d: '08/12', t: 'O final quebrou o presidente', c: 21900, m: 169, u: 'Dgs6zktTAMH', x: 'Collab com @conan502026' },
    { d: '09/12', t: 'Qual esporte é o mais suspeito?', c: 3300, m: 252, u: 'Dgu2idszzr3', x: 'Recorde de comentários' },
    { d: '09/12', t: 'Quem seria o Scar na vida real', c: 1300, m: 42, u: 'Dgvf9L0ybUA', x: 'Collab com @conan502026' },
    { d: '10/12', t: 'Consulta da caixinha: o amigo tem namorado', c: 924, m: 28, u: 'DgxbPaeRISX', x: 'Contado com 10 horas no ar' }
  ];
  var maior = Math.max.apply(null, reels.map(function (r) { return r.c; }));
  var barras = document.getElementById('barras');
  var ementa = document.getElementById('ementa');

  function fmtMil(n) {
    return n >= 1000 ? (n / 1000).toFixed(1).replace('.', ',').replace(',0', '') + ' mil' : String(n);
  }
  function mostraEmenta(i) {
    var r = reels[i];
    [].forEach.call(barras.children, function (li, j) { li.classList.toggle('ativa', i === j); });
    ementa.innerHTML =
      '<p class="ementa__data">Reel de ' + r.d + (r.x ? ' · ' + r.x : '') + '</p>' +
      '<p class="ementa__titulo">“' + r.t + '”</p>' +
      '<p class="ementa__meta"><span><b>' + fmtMil(r.c) + '</b> curtidas</span><span><b>' + r.m + '</b> comentários</span></p>' +
      '<a href="https://www.instagram.com/' + IG + '/reel/' + r.u + '/" target="_blank" rel="noopener">Ver o reel no Instagram</a>';
  }
  reels.forEach(function (r, i) {
    var li = document.createElement('li');
    li.className = 'barra' + (r.c === maior ? ' barra--topo' : '');
    // escala raiz quadrada: o recorde não esmaga os outros
    var h = Math.max(6, Math.sqrt(r.c / maior) * 86);
    li.innerHTML =
      '<button type="button" aria-label="Reel de ' + r.d + ': ' + fmtMil(r.c) + ' curtidas">' +
      '<span class="barra__val">' + fmtMil(r.c).replace(' mil', 'k') + '</span>' +
      '<span class="barra__col" style="--h:' + h.toFixed(1) + '%"></span></button>' +
      '<span class="barra__data">' + r.d.slice(0, 2) + '</span>';
    li.querySelector('button').addEventListener('click', function () { mostraEmenta(i); });
    barras.appendChild(li);
  });
  mostraEmenta(reels.findIndex(function (r) { return r.c === maior; }));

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
    var janela = window.open('https://ig.me/m/' + IG, '_blank', 'noopener');
    copia(txt).then(function (ok) {
      carimba(carimboOficio, oficio);
      avisa(ok ? 'Texto copiado. Cole no Direct e envie.' : 'Abra o Direct e mande o texto do ofício.');
    });
    if (!janela) setTimeout(function () { location.href = 'https://ig.me/m/' + IG; }, 900);
  });
  document.getElementById('btn-copiar').addEventListener('click', function () {
    copia(textoMensagem()).then(function (ok) {
      carimba(carimboOficio, oficio);
      avisa(ok ? 'Texto copiado.' : 'Não deu pra copiar. Selecione o texto do ofício.');
    });
  });

  mostraNicho(0, false);

  /* ---------- carteira acompanha o dedo/mouse ---------- */
  var carteira = document.querySelector('.carteira');
  if (carteira && !reduz && window.matchMedia('(hover:hover)').matches) {
    carteira.parentElement.addEventListener('pointermove', function (e) {
      var r = carteira.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      carteira.style.transform = 'rotateY(' + (x * 14) + 'deg) rotateX(' + (-y * 14) + 'deg)';
    });
    carteira.parentElement.addEventListener('pointerleave', function () { carteira.style.transform = ''; });
  }

  /* ---------- entrada das seções ---------- */
  document.body.classList.add('is-in');
  [].forEach.call(document.querySelectorAll('.secao-cab, .comissao, .tarifa, .doc, .decreto, .req__form, .oficio, .pauta__publico'), function (el) { el.classList.add('rev'); });

  var io = new IntersectionObserver(function (ents) {
    ents.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add('is-in');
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
