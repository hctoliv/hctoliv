(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FONE = '5571999885260';
  const zap = t => `https://wa.me/${FONE}?text=${encodeURIComponent(t)}`;
  document.documentElement.classList.add('js');
  addEventListener('gesturestart', e => e.preventDefault());
  $$('.zap').forEach(a => { a.href = zap('Olá, vim pelo site do Roger Sá e gostaria de falar sobre publicidade.'); a.target = '_blank'; a.rel = 'noopener'; });

  const ver = (els, fn, o = {}) => {
    const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { threshold: .2, ...o });
    els.forEach(e => io.observe(e));
  };
  const mexe = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
  const confete = (x, y) => {
    if (calmo) return;
    const cor = ['#c9f53a', '#ff5638', '#fff', '#ffb8dd', '#8fd3ff'];
    for (let i = 0; i < 44; i++) {
      const c = document.createElement('i'); c.className = 'conf'; c.style.background = cor[i % 5]; document.body.append(c);
      const a = Math.random() * 6.3, d = 90 + Math.random() * 230;
      c.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d - 120}px) rotate(300deg)`, offset: .4 }, { transform: `translate(${x + Math.cos(a) * d * 1.2}px,${y + 520}px) rotate(800deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => c.remove();
    }
  };

  /* pacotinho da abertura */
  const F = {
    inter: ['r-interclasse', 'Roger Sá', 'Interclasse 2015', 12], bahia: ['r-bahia', 'Roger Sá', 'Bahia, setor sofrência', 88],
    prof: ['r-prof', 'Prof. Roger', 'Tática de sofá', 4], pizza: ['r-pizza', 'Roger Sá', 'Pós-jogo, calabresa', 40],
    conc: ['r-aponta', 'Concorrente', 'Fechou publi ontem', '?', 'cinza']
  };
  const pacotes = [
    [['inter', 'bahia', 'bahia'], 'Repetida logo de cara.', 'Abrir mais um'],
    [['prof', 'conc', 'pizza'], 'Ih, saiu a do seu concorrente.', 'Abrir mais um, rápido'],
    [null, 'TIREI A RARA! É a sua!', 'Colar minha marca']
  ];
  const fig = ([i, n, s, num, c = ''], k) => `<div class="fig ${c}" style="--i:${k};--r:${[-9, 0, 9][k]}deg;--ty:${[10, -12, 10][k]}px"><i class="fig__n" style="font-size:14px;padding:6px 8px">${num}</i><img src="img/${i}.webp" alt=""><b>${n}</b><small>${s}</small></div>`;
  let pac = 0, preso = false;
  const pct = $('#pct'), rasgar = $('#rasgar'), palco = $('#palco');
  const abre = () => {
    if (preso) return;
    if (pac === pacotes.length) { $('#criar').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' }); return; }
    preso = true; navigator.vibrate?.(20);
    const [l, f, b] = pacotes[pac++];
    $('#leque').innerHTML = ''; mexe(pct, 'abre');
    setTimeout(() => {
      $('#leque').innerHTML = l ? l.map((k, i) => fig(F[k], i)).join('') : '<div class="fig foil rara" style="--r:-4deg"><i class="fig__n">1</i><div class="marca__c">Sua marca</div><b>Craque do álbum</b><small>Só existe uma</small></div>';
      $('#fala').textContent = f; mexe($('#fala'), 'pula'); mexe(palco, 'grita'); rasgar.textContent = b;
      if (!l) { const r = $('#leque').getBoundingClientRect(); confete(r.left + r.width / 2, r.top + r.height / 2); }
      preso = false;
    }, calmo ? 0 : 430);
  };
  rasgar.addEventListener('click', abre); pct.addEventListener('click', abre);

  /* legendas reais dos vídeos */
  const leg = ['Zerei a vida, sim ou claro?', 'Quem discorda é clubista', 'Pode confiar no pai', 'Querem parte 298?', 'Falou como nunca e perdeu como sempre', 'Já posso soltar a parte 2?', 'Quem discorda respira', 'Eu não aguento mais me iludir!'];
  $('.fita__t').innerHTML = [...leg, ...leg].map(t => `<span>${t}</span>`).join('');

  /* publis */
  const publis = [
    ['tcl', 'TCL', '8,6 milhões no TikTok', 'Chamei a torcida pra concorrer à final da Libertadores, em Lima. Meu parceiro ficou sabendo por último.'],
    ['lays', 'Lay’s', '6,2 milhões no TikTok', 'Dei aula de sobrevivência em jogo decisivo. Com slide, controle e batata.'],
    ['twix', 'Twix', 'Hat-Twix', 'Três gols é hat-trick. E dois? Agora tem nome.'],
    ['ifood', 'iFood', 'Farmácia às 22h', 'Cheguei do baba e tinha esquecido a lista da farmácia. O iFood salvou meu namoro.'],
    ['moto', 'Eletrikus', 'Embaixador em Salvador', 'Troquei o posto pela tomada e contei quanto sobra no fim do mês.'],
    ['perdigao', 'Perdigão', 'Copa do Nordeste', 'Quem perde paga quatro pizzas de calabresa. Calabresa me persegue.'],
    ['nuv', 'NUV', 'Cupom ROGER', 'Camisa oficial pra quem assina e desconto na conta de luz. Expliquei na mesa, com a camisa aberta.'],
    ['centauro', 'Centauro', 'Cupom ROGER10', 'Encontro com a namorada, camisa de time. Ela aprovou, tem prova.']
  ];
  const tri = $('#tri');
  tri.innerHTML = publis.map(([id, n, s, t]) => `<article><div class="fig fig--v"><div class="v"><video src="video/${id}.mp4" poster="img/p-${id}.webp" width="720" height="1280" muted loop playsinline preload="none" aria-label="Publi do Roger com ${n}"></video></div><b>${n}</b><small>${s}</small></div><p>${t}</p></article>`).join('')
    + '<article class="vaga"><div class="fig foil"><div class="marca__c">Sua marca</div><b>Vaga aberta</b><small>Falta só essa</small></div><a class="btn btn--lima" href="#criar">Quero essa vaga</a></article>';
  $$('.tri__n button').forEach(b => b.addEventListener('click', () => tri.scrollBy({ left: b.dataset.d * (tri.firstElementChild.offsetWidth + 18), behavior: 'smooth' })));
  const cores = [['#c9f53a'], ['#6b2ee6', '#fff'], ['#ffb8dd'], ['#ff5638'], ['#c5e4ff'], ['#160c2e', '#fff']];
  $('#bolo').innerHTML = ['PUMA', 'Coca-Cola', 'Red Bull', 'Dorflex', 'Postos Petrobras', 'Amazon', 'DHL', 'Pepsi', 'Penalty', 'meutudo', 'BSL', 'Talkify'].map((m, i) => { const [c, t] = cores[i % 6]; return `<li style="--c:${c};${t ? `--t:${t};` : ''}--r:${[-3, 2, -1, 3, -2, 1][i % 6]}deg">${m}</li>`; }).join('');

  /* vídeos: tocam sem som quando aparecem, um som por vez */
  const vids = $$('.v video');
  const som = (v, on) => { v.muted = !on; const b = $('.som', v.parentNode); b.textContent = on ? '🔊' : '🔇'; b.setAttribute('aria-label', on ? 'Desligar o som' : 'Ligar o som'); };
  const toca = v => v.play().catch(() => {});
  vids.forEach(v => {
    const b = document.createElement('button'); b.className = 'som'; b.type = 'button'; b.textContent = '🔇'; b.setAttribute('aria-label', 'Ligar o som'); v.parentNode.append(b);
    v.parentNode.addEventListener('click', () => { const on = v.muted; vids.forEach(o => o !== v && !o.muted && som(o, false)); som(v, on); if (on) v.currentTime = 0; toca(v); });
  });
  const iv = new IntersectionObserver(l => l.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!calmo) toca(v); } else { v.pause(); if (!v.muted) som(v, false); } }), { threshold: .55 });
  vids.forEach(v => iv.observe(v));

  /* colar figurinhas e contar números */
  const colar = $$('.slot .fig, .mar__v .fig'); colar.forEach((e, i) => { e.classList.add('cola'); e.style.animationDelay = (i % 2) * .15 + 's'; });
  ver($$('.slot, .mar__v .fig'), e => (e.matches('.fig') ? e : $('.fig', e)).classList.add('colou'), { threshold: .15 });
  ver([$('#atr')], e => e.classList.add('on'), { threshold: .4 });
  if (!calmo) ver($$('[data-n]:not(.slot)'), e => {
    const fim = +e.dataset.n, p = e.dataset.p || '', t0 = performance.now();
    const f = t => { const k = Math.min(1, (t - t0) / 1100); e.textContent = p + Math.round(fim * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }, { threshold: .6 });

  /* brilho das raras */
  const foil = () => $$('.foil');
  if (!calmo) {
    addEventListener('scroll', () => foil().forEach(f => { const r = f.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) f.style.setProperty('--lx', (r.top / innerHeight * 100).toFixed(1) + '%'); }), { passive: true });
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const f = e.target.closest?.('.foil'); foil().forEach(o => { if (o !== f) { o.style.removeProperty('--rx'); o.style.removeProperty('--ry'); } });
      if (!f) return; const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      f.style.setProperty('--ry', x * 16 + 'deg'); f.style.setProperty('--rx', -y * 14 + 'deg'); f.style.setProperty('--lx', 50 + x * 90 + '%');
    }, { passive: true });
  }

  /* pênalti */
  const gol = $('#gol'), gk = $('#goleiro'), bola = $('#bola'), zonas = $('#zonas'), pf = $('#penFala'), ms = $$('#marcas5 li');
  const nomes = ['no ângulo esquerdo', 'no meio, no alto', 'no ângulo direito', 'rasteiro na esquerda', 'no meio, rasteiro', 'rasteiro na direita'];
  zonas.innerHTML = nomes.map((n, i) => `<button type="button" data-z="${i}" aria-label="Bater ${n}"></button>`).join('');
  const fez = ['Entrou. Eu escorreguei.', 'Gol. O sol tava na minha cara.', 'Golaço. Vou fingir que deixei.', 'Tá, essa foi boa.'];
  const pegou = ['Peguei! De braço cruzado ainda.', 'Aprende com o pai!', 'Defendi. Podem gritar meu nome.', 'Essa até o goleiro do Score Hero pega.'];
  let n = 0, g = 0, trava = false;
  const volta = () => { gk.style.transform = ''; bola.style.transition = 'none'; bola.style.transform = ''; void bola.offsetWidth; bola.style.transition = ''; };
  zonas.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || trava || n > 4) return;
    trava = true; zonas.classList.add('off'); navigator.vibrate?.(15);
    const z = +b.dataset.z, G = gol.getBoundingClientRect(), r = b.getBoundingClientRect(), o = bola.getBoundingClientRect();
    const k = Math.random() < .36 ? z : [0, 1, 2, 3, 4, 5].filter(i => i !== z && i % 3 !== z % 3)[Math.floor(Math.random() * 4)];
    bola.style.transform = `translate(${r.left + r.width / 2 - o.left - o.width / 2}px,${r.top + r.height / 2 - o.top - o.height / 2}px) scale(.62) rotate(540deg)`;
    const col = k % 3 - 1, alto = k < 3; gk.style.transform = `translate(${col * G.width * .2}px,${alto ? -G.height * .07 : G.height * .03}px) rotate(${col * (alto ? 52 : 78)}deg)`;
    setTimeout(() => {
      const ok = k !== z; ms[n].className = ok ? 'g' : 'd'; ms[n].textContent = ok ? '✓' : '✕'; if (ok) g++; n++;
      const l = ok ? fez : pegou; pf.textContent = l[n % l.length]; mexe(pf, 'pula');
      if (ok) confete(r.left + r.width / 2, r.top);
      setTimeout(() => {
        volta(); trava = false;
        if (n > 4) { pf.textContent = g > 3 ? `${g} de 5. Tô contratando, sabe bater falta?` : g > 1 ? `${g} de 5. Dá pra jogar um interclasse comigo.` : `${g} de 5. Deixa que eu cuido do futebol e você cuida da marca.`; $('#denovo').hidden = false; }
        else zonas.classList.remove('off');
      }, 1150);
    }, 430);
  });
  $('#denovo').addEventListener('click', () => { n = g = 0; ms.forEach(m => { m.className = ''; m.textContent = ''; }); $('#denovo').hidden = true; zonas.classList.remove('off'); pf.textContent = 'Revanche valendo o orgulho. Escolhe o canto.'; });

  /* humor do Bahia */
  const hum = [['r-bahia', 'O Bahia é o mundooo!', 'Abraçando desconhecido', 'Sai no prazo'], ['r-interclasse', 'Se não for no sufoco, não é Bahia.', 'De braço cruzado', 'Sai no prazo, bufando'], ['r-perdeu', 'Eu não aguento mais me iludir!', 'Luto oficial de 3 dias', 'Sai no prazo, chorando']];
  hum.slice(1).forEach(h => { new Image().src = `img/${h[0]}.webp`; });
  const hb = $$('#humor button');
  hb.forEach((b, i) => b.addEventListener('click', () => {
    hb.forEach(o => o.setAttribute('aria-pressed', o === b)); const [im, f, c, p] = hum[i];
    $('#bahia').dataset.h = i; $('#bImg').src = `img/${im}.webp`; $('#bFala').textContent = f; $('#bClima').textContent = c; $('#bPrazo').textContent = p; mexe($('#bImg'), 'pula'); mexe($('#bFala'), 'pula');
  }));

  /* figurinha da marca */
  const segs = [
    ['Comida', 'Camisa 10 da larica', 9, 'Fome 100 · Dieta 0', m => `Jogo decisivo, visita chata em casa. Eu escondo ${m} e só libero pra quem torce pro Bahia.`],
    ['Moda', 'Ponta estiloso', 7, 'Estilo 98 · Marcação 3', m => `Encontro com a namorada e eu quero ir de camisa de time. ${m} entra e salva o encontro.`],
    ['Tecnologia', 'Meia armador', 8, 'Velocidade 97 · Bateria 100', m => `Pênalti aos 48 e tudo trava. Entra ${m} e eu vejo o gol antes do vizinho gritar.`],
    ['Saúde', 'Volante incansável', 5, 'Fôlego 99 · Preguiça 1', m => `Peladeiro de fim de semana, 10 minutos em campo e já pediu substituição. ${m} põe ele de volta.`],
    ['Serviço', 'Zagueiro de confiança', 4, 'Raça 100 · Enrolação 0', m => `Deu problema na hora do jogo. Alguém chama ${m} e resolve antes do intervalo.`],
    ['Evento', 'Centroavante artilheiro', 11, 'Público 100 · Vaga vazia 0', m => `Casa cheia, eu desafio alguém pra um X1 no meio da galera e quem perder paga o lanche. No telão, ${m}.`]
  ];
  const inp = $('#marca'); let s = 0;
  $('#seg').innerHTML = segs.map(([x], i) => `<button type="button" aria-pressed="${!i}">${x}</button>`).join('');
  const pinta = () => {
    const m = inp.value.trim(), nome = m || 'Sua marca', [seg, pos, num, at, id] = segs[s], c = $('#cNome');
    c.textContent = nome; const maior = Math.max(...nome.split(/\s+/).map(w => w.length)); c.style.fontSize = Math.max(13, Math.min(46, (c.clientWidth - 30) / (maior * .82))) + 'px';
    $('#cNum').textContent = num; $('#cPos').textContent = pos; $('#cAtr').textContent = at;
    const ideia = id(m || 'a sua marca'); $('#ideia').innerHTML = '<b>Ideia de vídeo:</b> '; $('#ideia').append(ideia);
    const a = $('#mandar'); a.href = zap(`Olá, vim pelo site do Roger Sá e gostaria de falar sobre publicidade.${m ? `\n\nMarca: ${m}` : ''}\nSegmento: ${seg}\nIdeia que saiu no site: ${ideia}`); a.target = '_blank'; a.rel = 'noopener';
  };
  inp.addEventListener('input', pinta);
  $$('#seg button').forEach((b, i, l) => b.addEventListener('click', () => { s = i; l.forEach(o => o.setAttribute('aria-pressed', o === b)); pinta(); mexe($('.cria__v'), 'pula'); }));
  pinta(); document.fonts?.ready.then(pinta); addEventListener('resize', pinta);

  /* VAR */
  const cab = $('#cabine'); let vt;
  const fecha = () => { cab.hidden = true; clearTimeout(vt); $('#var').focus({ preventScroll: true }); };
  const analisa = (t1, s1, t2, s2) => {
    cab.hidden = false; cab.classList.remove('ok'); $('#vB').hidden = true; $('#vT').textContent = t1; $('#vS').textContent = s1; clearTimeout(vt);
    vt = setTimeout(() => { cab.classList.add('ok'); $('#vT').textContent = t2; $('#vS').textContent = s2; $('#vB').hidden = false; mexe($('#vT'), 'pula'); $('#vB a').focus({ preventScroll: true }); }, calmo ? 300 : 2300);
  };
  let recl = 0;
  $('#var').addEventListener('click', () => { recl = 0; $('#vF').textContent = 'Reclamar com o juiz'; analisa('Lance em análise', 'Possível publi. Traçando a linha…', 'É publi!', 'A marca estava em posição legal. Segue o jogo.'); });
  $('#vF').addEventListener('click', () => { if (recl++) return fecha(); $('#vF').textContent = 'Aceitar o cartão e sair'; analisa('Juiz ouvindo a cabine', 'Reclamação registrada…', 'Cartão amarelo.', 'Por reclamação. A publi continua valendo.'); });
  cab.addEventListener('click', e => { if (e.target === cab) fecha(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !cab.hidden) fecha(); });
})();
