(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const ZAP = '5521976476288';
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* sem zoom no celular (pinça e toque duplo, inclusive iPhone) */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev =>
    document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
  // toque duplo: bloqueado por touch-action: manipulation no CSS

  /* loader */
  const libera = () => {
    $('#loader')?.classList.add('fora');
    document.body.classList.add('pronto');
    contaRdo();
  };
  if (document.readyState === 'complete') setTimeout(libera, 300);
  else window.addEventListener('load', () => setTimeout(libera, 350));
  setTimeout(libera, 2500);

  /* contadores do RDO */
  let contou = false;
  function contaRdo() {
    if (contou) return; contou = true;
    $$('[data-conta]').forEach(el => {
      const alvo = +el.dataset.conta; let n = 0;
      const t = setInterval(() => { n++; el.textContent = n; if (n >= alvo) clearInterval(t); }, reduz ? 0 : 140);
    });
  }

  /* topo e menu */
  const topo = $('#topo'), zap = $('.zap');
  const burguer = $('#burguer'), menu = $('#menu');
  burguer.addEventListener('click', () => {
    const ab = burguer.getAttribute('aria-expanded') !== 'true';
    burguer.setAttribute('aria-expanded', ab);
    burguer.setAttribute('aria-label', ab ? 'Fechar menu' : 'Abrir menu');
    menu.classList.toggle('aberto', ab);
    topo.classList.toggle('menu-on', ab);
    document.body.style.overflow = ab ? 'hidden' : '';
  });
  $$('a', menu).forEach(a => a.addEventListener('click', () => {
    burguer.setAttribute('aria-expanded', 'false');
    menu.classList.remove('aberto');
    topo.classList.remove('menu-on');
    document.body.style.overflow = '';
  }));

  /* revelar ao rolar */
  const alvosRv = $$('.cab, .card, .galeria figure, .entregas div, .condo-lista li, .comp-txt, .comp-foto, .faq-lista details, .caso, .painel-app, .pedido');
  alvosRv.forEach(el => el.classList.add('rv'));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  alvosRv.forEach(el => io.observe(el));
  const relogio = $('.relogio');
  if (relogio) io.observe(relogio);

  /* raio-x: camadas que abrem com a rolagem */
  const raiox = $('#raio-x');
  const camadasVisor = $$('.visor-camada');
  const itensCam = $$('#camadas li');
  const hudEtapa = $('#hud-etapa'), hudPct = $('#hud-pct'), barra = $('#visor-barra');
  function raioxScroll() {
    if (innerWidth <= 860) return;
    const r = raiox.getBoundingClientRect();
    const total = raiox.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    const n = camadasVisor.length;
    const pos = p * (n - 1);
    camadasVisor.forEach((c, i) => {
      if (i === 0) return;
      const local = Math.min(1, Math.max(0, pos - (i - 1)));
      c.style.clipPath = `inset(${(1 - local) * 100}% 0 0 0)`;
    });
    const ativa = Math.min(n - 1, Math.round(pos));
    itensCam.forEach((li, i) => li.classList.toggle('ativa', i === ativa));
    hudEtapa.textContent = `ETAPA 0${ativa + 1}/0${n}`;
    hudPct.textContent = Math.round(p * 100) + '%';
    barra.style.width = p * 100 + '%';
  }

  /* passos com linha de progresso */
  const passos = $('#passos'), itensPasso = $$('#passos li');
  function passosScroll() {
    const r = passos.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / (r.height + innerHeight * .3)));
    passos.style.setProperty('--pp', p);
    itensPasso.forEach((li, i) => li.classList.toggle('feito', p >= (i + .3) / itensPasso.length || r.top < innerHeight * .6 && innerWidth <= 1024));
  }

  let tick = false;
  function aoRolar() {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      topo.classList.toggle('solido', y > 40);
      zap.classList.toggle('on', y > innerHeight * .6);
      raioxScroll(); passosScroll();
      tick = false;
    });
  }
  addEventListener('scroll', aoRolar, { passive: true });
  addEventListener('resize', aoRolar);
  aoRolar();

  /* antes, durante, depois */
  const etapas = ['antes', 'durante', 'depois'];
  let etapaAtual = 0;
  const imgsCaso = $$('.caso-img'), botoesLt = $$('.linha-tempo button');
  const selo = $('#caso-selo'), ltProg = $('#lt-progresso');
  function irEtapa(i) {
    etapaAtual = (i + etapas.length) % etapas.length;
    const nome = etapas[etapaAtual];
    imgsCaso.forEach(im => im.classList.toggle('ativa', im.dataset.etapa === nome));
    botoesLt.forEach((b, j) => b.setAttribute('aria-selected', j === etapaAtual));
    selo.textContent = nome.toUpperCase();
    ltProg.style.transform = `translateX(${etapaAtual * 100}%)`;
  }
  botoesLt.forEach((b, i) => b.addEventListener('click', () => irEtapa(i)));
  const visor = $('#caso-visor');
  let x0 = null;
  visor.addEventListener('pointerdown', e => { x0 = e.clientX; });
  visor.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) irEtapa(etapaAtual + (dx < 0 ? 1 : -1));
    else irEtapa(etapaAtual + 1);
  });
  visor.addEventListener('pointercancel', () => { x0 = null; });

  /* perfis de serviço */
  const botoesPerfil = $$('.perfis button');
  botoesPerfil.forEach(b => b.addEventListener('click', () => {
    botoesPerfil.forEach(o => o.setAttribute('aria-selected', o === b));
    $$('.perfil-painel').forEach(p => {
      const on = p.dataset.painel === b.dataset.perfil;
      p.hidden = !on; p.classList.toggle('ativo', on);
    });
  }));

  /* painel da obra */
  const dias = $('#dias'), diaNum = $('#dia-num'), pctTotal = $('#pct-total');
  const anel = $('#anel-valor'), frentes = $$('#frentes li'), pend = $('#pend'), nota = $('#painel-nota');
  const C = 2 * Math.PI * 52;
  const notas = [
    [10, 'Demolição em andamento. Plano de reforma aprovado pelo síndico.'],
    [25, 'Elétrica e hidráulica começando. Material do revestimento comprado.'],
    [45, 'Teste hidráulico feito antes de fechar as paredes. Sem vazamento.'],
    [65, 'Revestimento da cozinha atrasou 2 dias por entrega do porcelanato. Já replanejado.'],
    [85, 'Pintura nos quartos. Marcenaria agendada para a próxima semana.'],
    [90, 'Vistoria final com o cliente. Pendências zeradas e chave na mão.']
  ];
  function painel() {
    const d = +dias.value;
    diaNum.textContent = d;
    dias.style.setProperty('--p', ((d - 1) / 89 * 100) + '%');
    let soma = 0;
    frentes.forEach(li => {
      const ini = +li.dataset.ini, fim = +li.dataset.fim;
      const prev = Math.min(100, Math.max(0, (d - ini) / (fim - ini) * 100));
      let feito = prev;
      const atraso = li.querySelector('span').textContent === 'Revestimento' && d > 50 && d < 80;
      if (atraso) feito = Math.max(0, prev - 14);
      li.classList.toggle('atraso', atraso);
      li.querySelector('.prev').style.width = prev + '%';
      li.querySelector('.feito').style.width = feito + '%';
      li.querySelector('b').textContent = Math.round(feito) + '%';
      soma += feito;
    });
    const total = d >= 90 ? 100 : Math.round(soma / frentes.length);
    pctTotal.textContent = total + '%';
    anel.style.strokeDasharray = C;
    anel.style.strokeDashoffset = C * (1 - total / 100);
    const p = d >= 90 ? 0 : Math.max(1, Math.round(12 - d / 9));
    pend.querySelector('b').textContent = p;
    pend.classList.toggle('zero', p === 0);
    nota.textContent = (notas.find(n => d <= n[0]) || notas[notas.length - 1])[1];
  }
  dias.addEventListener('input', painel);
  painel();
  // anima o painel quando aparece
  const ioPainel = new IntersectionObserver(es => {
    if (!es[0].isIntersecting || reduz) return;
    ioPainel.disconnect();
    let d = 1; dias.value = 1; painel();
    const t = setInterval(() => { d += 1; dias.value = d; painel(); if (d >= 42) clearInterval(t); }, 28);
  }, { threshold: .4 });
  ioPainel.observe($('.painel-app'));

  /* pedido de visita pelo WhatsApp */
  const form = $('#pedido'), previa = $('#previa-txt');
  const escolhas = { imovel: [], servico: [], quando: [] };
  $$('.chips').forEach(grupo => {
    const campo = grupo.dataset.campo, multi = grupo.classList.contains('multi');
    $$('button', grupo).forEach(b => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      if (!multi) $$('button', grupo).forEach(o => o.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', on);
      escolhas[campo] = $$('button[aria-pressed=true]', grupo).map(o => o.textContent.trim());
      montaMsg();
    }));
  });
  const limpa = s => s.replace(/[<>]/g, '').trim().slice(0, 60);
  function montaMsg() {
    const nome = limpa($('#nome').value), bairro = limpa($('#bairro').value);
    let m = `Olá, Click Engenharia!${nome ? ' Sou ' + nome + '.' : ''} Quero pedir uma visita técnica.`;
    if (escolhas.imovel.length) m += `\nImóvel: ${escolhas.imovel[0]}`;
    if (escolhas.servico.length) m += `\nPreciso de: ${escolhas.servico.join(', ')}`;
    if (bairro) m += `\nLocal: ${bairro}`;
    if (escolhas.quando.length) m += `\nQuando: ${escolhas.quando[0]}`;
    previa.textContent = m;
    return m;
  }
  $('#nome').addEventListener('input', montaMsg);
  $('#bairro').addEventListener('input', montaMsg);
  form.addEventListener('submit', e => {
    e.preventDefault();
    window.open(`https://wa.me/${ZAP}?text=${encodeURIComponent(montaMsg())}`, '_blank', 'noopener');
  });

  $('#ano').textContent = new Date().getFullYear();
})();
