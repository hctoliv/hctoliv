(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EMAIL = 'leviiferreira7@gmail.com';
  document.documentElement.classList.add('js');
  addEventListener('gesturestart', e => e.preventDefault());

  const ver = (els, fn, o = {}) => {
    const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { threshold: .2, ...o });
    els.forEach(e => io.observe(e));
  };
  let tAviso;
  const avisa = t => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('on'), 3400); };

  /* pechincha do relógio */
  const papo = [
    ['R$ 500', 'Relógio bom, pai. Quinhentos conto.', 'Tá caro'],
    ['R$ 400', 'Quatrocentos, porque é você.', 'Ainda tá caro'],
    ['R$ 250', 'Duzentos e cinquenta e eu jogo a caixa.', 'Cadê a caixa?'],
    ['R$ 90', 'A caixa sumiu. Noventa.', 'Ele funciona?'],
    ['R$ 15', 'Duas vezes por dia ele acerta. Quinze e um salgado.', 'Nem de graça'],
    ['R$ 0', 'Toma, leva. Agora me dá a sua marca, que eu vendo melhor.', 'Fechou, vende a minha']
  ];
  let lance = 0;
  const caro = $('#caro'), preco = $('#preco');
  const mexe = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
  caro.addEventListener('click', () => {
    navigator.vibrate?.(15);
    if (lance === papo.length - 1) { $('#pov').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' }); return; }
    $('#antes').textContent = papo[lance][0];
    const [v, f, b] = papo[++lance];
    $('#valor').textContent = v; $('#fala').textContent = f; caro.textContent = b;
    if (lance === papo.length - 1) caro.classList.replace('btn--branco', 'btn--azul');
    mexe(preco, 'bate'); mexe($('#fala'), 'pula'); mexe($('.palco__levi'), 'balanca');
  });

  /* fita com legendas reais dos vídeos */
  const leg = ['Conhecem alguém assim? 😂', 'Vc n vai mais.', 'Dirligue o ar', 'Já começa a se estranhar', 'Acontece direto cmg', 'N acredito n po', 'É bom dms', 'Só tem eucariotes nesse grupo'];
  $('.fita__t').innerHTML = [...leg, ...leg].map(t => `<span>${t}</span>`).join('');

  /* a turma */
  const turma = [
    ['celular', 'O Perdido', 'Aquele amigo que sempre perde o celular', '2,5 milhões somando as redes', [['Memória', 3], ['Certeza de que foi roubado', 97]]],
    ['estressa', 'O Pavio Curto', 'Aquela pessoa que se estressa fácil', '3,7 milhões somando as redes', [['Paciência', 2], ['Volume da voz', 100]]],
    ['viagem', 'O Mala', 'A viagem com os amigos passou de 3 dias', '2,8 milhões somando as redes', [['Amizade no dia 1', 100], ['Amizade no dia 3', 5]]],
    ['palavras', 'O Professor', 'Aquela pessoa que sempre erra as palavras', '848,5 mil views no TikTok', [['Português', 6], ['Confiança', 100]]],
    ['coisas', 'O Fiscal', 'Aquele amigo que se estressa mais com suas coisas que você', '636,9 mil views no TikTok', [['Cuidado com o que é seu', 100], ['Cuidado com o que é dele', 4]]],
    ['vender', 'O Camelô', 'Aquele amigo que tenta vender tudo', '429,3 mil views no TikTok', [['Lábia', 100], ['Nota fiscal', 0]]]
  ];
  const trilho = $('#trilho');
  trilho.innerHTML = turma.map(([id, nome, pov, n, st], i) => `<article class="amigo" data-id="${id}">
    <div class="amigo__c"><header><b>${nome}</b><i>${i + 1}/${turma.length}</i></header>
    <div class="amigo__v"><video src="video/${id}.mp4" poster="img/p-${id}.webp" muted loop playsinline preload="none" aria-label="${pov}"></video><button class="som" type="button" aria-label="Ligar o som">🔇</button></div>
    <p class="amigo__n">${n}</p>
    ${st.map(([t, v]) => `<div class="st"><span>${t}<b>${v}%</b></span><i style="--v:${v}%"></i></div>`).join('')}</div>
    <button class="btn btn--branco" type="button">Conheço um desses 👍🏻</button></article>`).join('');
  const cards = $$('.amigo');
  let ativo = null, naTela = false;
  const toca = v => v.play().catch(() => {});
  const mudo = (v, m) => { v.muted = m; const b = $('.som', v.parentNode); b.textContent = m ? '🔇' : '🔊'; b.setAttribute('aria-label', m ? 'Ligar o som' : 'Desligar o som'); };
  const escolhe = () => {
    const r = trilho.getBoundingClientRect(), c = r.left + r.width / 2;
    const p = cards.reduce((a, b) => Math.abs(b.getBoundingClientRect().left + b.offsetWidth / 2 - c) < Math.abs(a.getBoundingClientRect().left + a.offsetWidth / 2 - c) ? b : a);
    if (p !== ativo) {
      const som = ativo && !$('video', ativo).muted;
      if (ativo) { ativo.classList.remove('at'); $('video', ativo).pause(); mudo($('video', ativo), true); }
      ativo = p; p.classList.add('at');
      if (som) mudo($('video', p), false);
      if (naTela && !calmo) toca($('video', p));
    }
  };
  let q; trilho.addEventListener('scroll', () => { cancelAnimationFrame(q); q = requestAnimationFrame(escolhe); }, { passive: true });
  if (innerWidth >= 900) { const c = cards[2]; trilho.scrollLeft = c.offsetLeft - trilho.offsetLeft - (trilho.clientWidth - c.offsetWidth) / 2; }
  escolhe();
  new IntersectionObserver(([e]) => { naTela = e.isIntersecting; const v = $('video', ativo); naTela ? !calmo && toca(v) : (v.pause(), mudo(v, true)); }, { threshold: .25 }).observe(trilho);
  const vaiPara = i => { const c = cards[Math.max(0, Math.min(cards.length - 1, i))]; trilho.scrollTo({ left: c.offsetLeft - trilho.offsetLeft - (trilho.clientWidth - c.offsetWidth) / 2, behavior: calmo ? 'auto' : 'smooth' }); };
  $$('.trilho__nav button').forEach(b => b.addEventListener('click', () => vaiPara(cards.indexOf(ativo) + +b.dataset.d)));
  trilho.addEventListener('click', e => {
    const c = e.target.closest('.amigo'); if (!c) return;
    if (e.target.closest('.btn')) {
      const [id, , pov] = turma[cards.indexOf(c)];
      $('#zapVid').src = `img/p-${id}.webp`; $('#zapPov').textContent = 'Pov: ' + pov[0].toLowerCase() + pov.slice(1);
      if (!calmo) for (let i = 0; i < 7; i++) {
        const s = document.createElement('span'); s.className = 'voa'; s.textContent = '👍🏻'; s.setAttribute('aria-hidden', 'true');
        s.style.cssText = `left:${e.clientX - 22}px;top:${e.clientY - 40}px;--vx:${(i - 3) * 38}px;--vr:${(i - 3) * 14}deg;animation-delay:${i * 35}ms`;
        document.body.append(s); setTimeout(() => s.remove(), 1300);
      }
      return avisa('Já mandei no grupo. Boa sorte.');
    }
    if (e.target.closest('.amigo__v')) { if (c !== ativo) return vaiPara(cards.indexOf(c)); const v = $('video', c); mudo(v, !v.muted); toca(v); }
  });
  /* números grandes contam até o valor */
  $$('.rec strong[data-n]').forEach(el => {
    const alvo = parseFloat(el.dataset.n.replace(',', '.')), casas = el.dataset.n.includes(',') ? 1 : 0, p = el.dataset.p || '';
    const poe = v => el.textContent = p + v.toFixed(casas).replace('.', ',');
    if (calmo) return;
    ver([el], () => { const t0 = performance.now(); const passo = t => { const x = Math.min(1, (t - t0) / 1100); poe(alvo * (1 - (1 - x) ** 3)); if (x < 1) requestAnimationFrame(passo); }; requestAnimationFrame(passo); }, { threshold: .5 });
  });

  /* mais vistos: toca só o que está na tela, um som por vez */
  const recs = $$('.rec video, .ovo video, .mar video');
  recs.forEach(v => {
    new IntersectionObserver(([e]) => { e.isIntersecting ? !calmo && toca(v) : (v.pause(), mudo(v, true)); }, { threshold: .4 }).observe(v);
    v.parentNode.addEventListener('click', () => { const liga = v.muted; recs.forEach(o => o !== v && mudo(o, true)); mudo(v, !liga); toca(v); });
  });


  /* grupo */
  ver([$('.zap__msgs')], el => $$('.m', el).forEach((m, i) => setTimeout(() => m.classList.add('vi'), calmo ? 0 : 200 + i * 750)), { threshold: .15 });
  const t0 = performance.now(), porMs = 2.7e6 / (60 * 864e5), conta = $('#conta');
  const conte = () => conta.textContent = Math.floor((performance.now() - t0) * porMs).toLocaleString('pt-BR');
  conte(); setInterval(conte, 500);

  /* boletim */
  const notas = [
    ['Reels', '114 mi de visualizações', '10'],
    ['Plateia', '22 mi de contas assistiram', '10'],
    ['Fazer rir', '9,9 mi de curtidas', '10'],
    ['Fofoca em grupo', '2,7 mi de compartilhamentos', '10'],
    ['Aula extra no TikTok', '32,2 mi de visualizações', '10'],
    ['Português', 'escreveu “dirligue”', '2,5']
  ];
  $('#notas').innerHTML = notas.map(([m, r, n]) => `<tr><th scope="row">${m}</th><td>${r}</td><td class="${n === '10' ? '' : 'ruim'}"><b>${n}</b></td></tr>`).join('');
  ver([$('#notas')], el => { $$('tr', el).forEach((t, i) => setTimeout(() => t.classList.add('vi'), calmo ? 0 : 150 + i * 260)); setTimeout(() => $('#carimbo').classList.add('vi'), calmo ? 0 : 2100); }, { threshold: .25 });

  /* dicionário: palavras das legendas dele */
  const dic = [
    ['Dirligue', 'Desligue, só que com convicção.', 'Dirligue o ar.'],
    ['Compiuter', 'Aparelho que serve pra tudo, menos trabalhar.', 'Só no compiuter.'],
    ['Barril', 'Situação complicada. Não tem chopp.', 'Barril dms.'],
    ['Pai', 'Você. Eu. O garçom. Às vezes, o próprio pai.', 'Desisti, pai.'],
    ['Eucariote', 'Integrante do grupo. Melhor não perguntar.', 'Só tem eucariotes nesse grupo.'],
    ['Publi', 'Quando a sua marca entra na piada e ninguém pula o vídeo.', 'Bora fechar uma?']
  ];
  $('#dic').innerHTML = dic.map(([p, d, e], i) => `<button type="button" class="pal" aria-expanded="false"><span class="pal__f"><b>${p}</b><i>toca aqui</i></span><span class="pal__v" aria-hidden="true"><span>${d}</span><i>“${e}”</i></span></button>`).join('');
  $$('.pal').forEach(b => b.addEventListener('click', () => { const on = b.classList.toggle('on'); b.setAttribute('aria-expanded', on); $('.pal__v', b).setAttribute('aria-hidden', !on); }));

  /* público */
  const dedos = $('#dedos');
  dedos.innerHTML = Array.from({ length: 100 }, (_, i) => `<span style="--i:${i}">👍🏻</span>`).join('');
  const chipsPub = $$('.pub .chips button');
  const diz = b => { const [f, g] = b.dataset.t.split('|'); $('#pubR b').textContent = f; $('#pubR span').textContent = g; };
  const filtra = b => { chipsPub.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); diz(b); [...dedos.children].forEach((d, i) => d.classList.toggle('on', i < +b.dataset.n)); };
  chipsPub.forEach(b => b.addEventListener('click', () => filtra(b)));
  diz(chipsPub[0]);
  ver([dedos], () => filtra(chipsPub.find(b => b.classList.contains('on')) || chipsPub[0]));

  /* marcas */
  const nomes = { adidas: 'adidas', ovomaltine: 'Ovomaltine', byd: 'BYD Original', 'fiori-jeep': 'Fiori Jeep', neosaldina: 'Neosaldina', 'south-co': 'South & Co.', cazolla: 'Cazolla', cif: 'Cif', topway: 'Topway', outback: 'Outback', sprite: 'Sprite', santander: 'Santander', tim: 'TIM', paralela: 'Shopping Paralela', ibercup: 'IberCup', ftw: 'FTW Fitoway Labs', 'salvador-shopping': 'Salvador Shopping', abitah: 'Abitah', nuv: 'NUV', parvi: 'Grupo Parvi' };
  const arena = $('#arena');
  const monta = () => {
    const W = arena.clientWidth, H = arena.clientHeight, D = Math.max(82, Math.min(168, W * .112));
    const el = Object.entries(nomes).map(([k, n]) => { const d = document.createElement('div'); d.className = 'bola'; d.innerHTML = `<img src="img/marcas/${k}.webp" alt="${n.replace('&', '&amp;')}" draggable="false">`; return d; });
    const sua = document.createElement('a'); sua.className = 'bola bola--sua'; sua.href = '#pov'; sua.draggable = false; sua.innerHTML = 'sua<br>marca'; el.push(sua);
    el.forEach((e, i) => { const s = i === el.length - 1 ? D * 1.45 : D; e.style.width = e.style.height = s + 'px'; e.style.setProperty('--s', s + 'px'); e._r = s / 2; arena.append(e); });
    if (calmo || !window.Matter) { arena.classList.add('parada'); return; }
    const { Engine, Bodies, Body, Composite } = Matter, en = Engine.create();
    const parede = (x, y, w, h) => Bodies.rectangle(x, y, w, h, { isStatic: true });
    let paredes = [];
    const cerca = () => { Composite.remove(en.world, paredes); const w = arena.clientWidth, h = arena.clientHeight; paredes = [parede(w / 2, h + 50, w + 400, 100), parede(-50, h / 2 - 1500, 100, h + 4000), parede(w + 50, h / 2 - 1500, 100, h + 4000)]; Composite.add(en.world, paredes); };
    cerca();
    const corpos = el.map((e, i) => Bodies.circle(D + Math.random() * (W - 2 * D), -D - i * D * .75, e._r + 1, { restitution: .55, friction: .05, frictionAir: .008 }));
    Composite.add(en.world, corpos);
    let largura = W;
    addEventListener('resize', () => { if (arena.clientWidth === largura) return; largura = arena.clientWidth; cerca(); corpos.forEach(b => Body.setPosition(b, { x: Math.min(largura - b.circleRadius, b.position.x), y: b.position.y })); });
    /* arrastar: horizontal ou mouse pega a bola; vertical no celular continua rolando a página */
    let pega = null, moveu = false;
    arena.addEventListener('pointerdown', e => {
      const a = e.target.closest('.bola'); moveu = false;
      const r = arena.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (a) { pega = { b: corpos[el.indexOf(a)], x, y, x0: x, y0: y }; if (e.pointerType === 'mouse') arena.setPointerCapture(e.pointerId); }
      if (e.pointerType !== 'mouse' || !a) corpos.forEach(b => { const dx = b.position.x - x, dy = b.position.y - y, d = Math.hypot(dx, dy) || 1; if (d < 170) Body.setVelocity(b, { x: dx / d * 9, y: -13 * (1 - d / 220) - 3 }); });
    });
    arena.addEventListener('pointermove', e => { if (!pega) return; const r = arena.getBoundingClientRect(); pega.x = e.clientX - r.left; pega.y = e.clientY - r.top; if (Math.hypot(pega.x - pega.x0, pega.y - pega.y0) > 8) moveu = true; });
    const larga = e => { if (pega && !moveu && e.type === 'pointerup' && pega.b === corpos.at(-1)) location.hash = '#pov'; pega = null; };
    arena.addEventListener('pointerup', larga); arena.addEventListener('pointercancel', larga);
    sua.addEventListener('click', e => { if (moveu) e.preventDefault(); });
    let roda = false, ult = 0;
    const quadro = n => {
      if (!roda) return;
      const dt = Math.min(33, n - ult || 16); ult = n;
      if (pega && moveu) { const b = pega.b, vx = (pega.x - b.position.x) * .25, vy = (pega.y - b.position.y) * .25, k = Math.min(1, 38 / (Math.hypot(vx, vy) || 1)); Body.setVelocity(b, { x: vx * k, y: vy * k }); }
      Engine.update(en, dt / 2); Engine.update(en, dt / 2);
      corpos.forEach((b, i) => { const r = el[i]._r, g = i === el.length - 1 ? Math.sin(b.angle) * .25 : b.angle; el[i].style.transform = `translate(${b.position.x - r}px,${b.position.y - r}px) rotate(${g}rad)`; });
      requestAnimationFrame(quadro);
    };
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !roda) { roda = true; ult = 0; requestAnimationFrame(quadro); } else if (!e.isIntersecting) roda = false; }, { threshold: .05 }).observe(arena);
    corpos.forEach((b, i) => el[i].style.transform = 'translateY(-400px)');
  };
  ver([arena], monta, { rootMargin: '200px', threshold: 0 });

  /* monta o pov */
  const segs = {
    Comida: ['s-dedo', 'aquele amigo que não quer nada, mas come do seu', ['O amigo jura que não está com fome.', 'Chega o pedido da {m}.', 'A mão dele chega antes da sua.']],
    Bebida: ['s-bravo', 'aquele amigo que pede só um gole', ['Você abre a sua {m} bem gelada.', 'Ele pede só um golinho.', 'Volta a garrafa vazia e um "nem gostei tanto".']],
    Moda: ['s-relogio', 'aquele amigo que pega sua roupa emprestada', ['Você compra uma peça nova na {m}.', 'Ele pede emprestada para uma noite só.', 'Seis meses depois, a foto de perfil dele é com ela.']],
    Carro: ['s-punho', 'aquele amigo que pega carona e quer mandar no som', ['Você busca o amigo no carro da {m}.', 'Ele mexe no banco, no ar e na música.', 'No fim, quer saber quanto custa e se você empresta.']],
    'Banco e telefonia': ['s-sorriso', 'aquele amigo que some na hora de dividir a conta', ['A conta chega e ele vai ao banheiro.', 'Você resolve tudo em um minuto com a {m}.', 'Ele volta: "ué, já pagaram?"']],
    Loja: ['s-relogio', 'aquele amigo que só vai dar uma olhadinha', ['Ele entra na {m} jurando que não vai comprar nada.', 'Corta. Seis sacolas na mão.', '"Era promoção, rapaz."']],
    Treino: ['s-punho', 'aquele amigo que treinou uma vez e já dá dica', ['Primeiro dia dele com a {m}.', 'Ele já corrige o treino de todo mundo.', 'No dia seguinte, não consegue levantar o braço.']]
  };
  const inp = $('#marca'); let seg = 'Comida';
  $('#seg').innerHTML = Object.keys(segs).map(s => `<button type="button">${s}</button>`).join('');
  const pinta = troca => {
    const m = inp.value.trim() || 'sua marca', [fig, pov, cena] = segs[seg];
    $('#telaPov').textContent = 'Pov: ' + pov;
    $('#telaMarca').textContent = 'Publi com ' + m;
    const passos = cena.map(c => c.replace('{m}', m));
    $('#cena').replaceChildren(...passos.map(c => Object.assign(document.createElement('li'), { textContent: c })));
    $$('#seg button').forEach(b => { const on = b.textContent === seg; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if (troca) { const i = $('#telaImg'); i.src = `img/${fig}.webp`; i.classList.remove('tr'); void i.offsetWidth; i.classList.add('tr'); }
    const corpo = `Olá, vim pelo site do Levi e gostaria de falar sobre publicidade.\n\nMarca: ${inp.value.trim()}\nO que vende: ${seg}\nIdeia que montei no site: Pov: ${pov}\n${passos.map((p, i) => `${i + 1}. ${p}`).join('\n')}\n\nData da campanha:\nInstagram:`;
    $('#mandar').href = `mailto:${EMAIL}?subject=${encodeURIComponent('Publi com o Levi' + (inp.value.trim() ? ' | ' + inp.value.trim() : ''))}&body=${encodeURIComponent(corpo)}`;
  };
  inp.addEventListener('input', () => pinta(false));
  $('#seg').addEventListener('click', e => { if (e.target.tagName === 'BUTTON') { seg = e.target.textContent; pinta(true); } });
  pinta(true);

  /* só tô olhando */
  const olhadas = [['Olha com carinho', 'Olhar é de graça. Por enquanto.'], ['Tô sem dinheiro', 'Relaxa, tá todo mundo.'], ['Vou falar com meu sócio', 'Chama ele. Eu espero aqui.'], ['Volto depois', 'Essa eu já ouvi hoje.'], ['Tá bom, vou levar', 'AÍ, PAI! Aperta de novo.']];
  let olha = 0;
  $('#olhando').addEventListener('click', e => {
    if (olha === olhadas.length) { location.href = $('#mail').href; return; }
    const [b, f] = olhadas[olha++]; e.currentTarget.textContent = b; $('#falaFim').textContent = f;
    mexe($('#falaFim'), 'pula'); mexe($('.fim__f img'), 'balanca');
    if (olha === olhadas.length) e.currentTarget.classList.replace('btn--vazio', 'btn--azul');
  });

  /* o vendedor não desiste: aparece no canto duas vezes */
  const espia = $('#espia'); let tEspia;
  const surge = t => { $('span', espia).textContent = t; espia.classList.add('on'); clearTimeout(tEspia); tEspia = setTimeout(() => espia.classList.remove('on'), 3800); const y0 = scrollY; const sai = () => { if (Math.abs(scrollY - y0) > 220) { espia.classList.remove('on'); removeEventListener('scroll', sai); } }; addEventListener('scroll', sai, { passive: true }); };
  espia.addEventListener('click', () => { espia.classList.remove('on'); avisa('Vendido! Mentira.'); });
  ver([$('.pub__txt')], () => setTimeout(() => surge('Ainda tem o relógio, viu?'), 900), { threshold: .6 });
  ver([$('.nuv__n')], () => setTimeout(() => surge('Tenho um carregador também.'), 900), { threshold: .8 });

  $('#direct').addEventListener('click', () => { navigator.clipboard?.writeText('Olá, vim pelo site do Levi e gostaria de falar sobre publicidade.').then(() => avisa('Mensagem copiada. É só colar no Direct.'), () => {}); });
})();
