(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* sem zoom de pinça no iPhone (toque duplo fica bloqueado pelo touch-action do CSS) */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev =>
    document.addEventListener(ev, e => e.preventDefault(), { passive: false }));

  /* menu do celular */
  const btnMenu = $('#btn-menu'), gaveta = $('#gaveta');
  const fechaMenu = () => {
    gaveta.hidden = true; btnMenu.setAttribute('aria-expanded', 'false');
    btnMenu.textContent = 'Menu'; document.body.classList.remove('travado');
  };
  btnMenu.addEventListener('click', () => {
    const abrir = gaveta.hidden;
    if (!abrir) return fechaMenu();
    gaveta.hidden = false; btnMenu.setAttribute('aria-expanded', 'true');
    btnMenu.textContent = 'Fechar'; document.body.classList.add('travado');
  });
  $$('a', gaveta).forEach(a => a.addEventListener('click', fechaMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !gaveta.hidden) fechaMenu(); });
  addEventListener('resize', () => { if (innerWidth > 1080 && !gaveta.hidden) fechaMenu(); });

  /* aparecer ao rolar */
  const alvos = $$('.cab, .num, .obra, .ent-foto, .ent-cards article, .serv-grid article, .pq-card, .pq-fotos, .passos, .condo-lista li, .comp-card, .perto-txt, .perto-cena, .perto-lista li, .av-grid blockquote, .gal-grid figure, .faq details, .ct-card');
  if ('IntersectionObserver' in window) {
    alvos.forEach(el => el.classList.add('rv'));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); }
    }), { threshold: .08, rootMargin: '0px 0px -30px 0px' });
    alvos.forEach(el => io.observe(el));
  }

  /* números contando */
  const contar = el => {
    const alvo = +el.dataset.n, dec = +(el.dataset.dec || 0), dur = 1800, t0 = performance.now();
    const passo = t => {
      const k = Math.min(1, (t - t0) / dur), v = alvo * (1 - Math.pow(1 - k, 3));
      el.textContent = dec ? v.toFixed(dec).replace('.', ',') : Math.round(v);
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  const contas = $$('.conta');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    contas.forEach(el => el.textContent = el.dataset.dec ? '0,0' : '0');
    const ioN = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { contar(e.target); ioN.unobserve(e.target); }
    }), { threshold: .6 });
    contas.forEach(el => ioN.observe(el));
  }


  /* mini chat que leva ao WhatsApp */
  const zap = $('#zap'), chat = $('#chat'), corpo = $('#chat-corpo'), form = $('#chat-form');
  if (zap && chat) {
    const FONE = '5521976476288';
    let assunto = '', iniciou = false;
    const bolha = (txt, eu) => { const b = document.createElement('div'); b.className = 'bolha' + (eu ? ' eu' : ''); b.textContent = txt; corpo.appendChild(b); corpo.scrollTop = corpo.scrollHeight; };
    const digita = (ms) => new Promise(r => {
      const d = document.createElement('div'); d.className = 'bolha digitando'; d.innerHTML = '<i></i><i></i><i></i>';
      corpo.appendChild(d); corpo.scrollTop = corpo.scrollHeight; setTimeout(() => { d.remove(); r(); }, ms);
    });
    const opcoes = ['Reforma de apartamento ou casa', 'Obra ou construção', 'Laudo técnico com ART', 'Autovistoria do condomínio', 'Fachada ou impermeabilização', 'Outro assunto'];
    const inicia = async () => {
      iniciou = true;
      await digita(700); bolha('Olá! Aqui é a Click Engenharia. 👋');
      await digita(900); bolha('Em que tipo de serviço podemos ajudar?');
      const box = document.createElement('div'); box.className = 'opcoes';
      opcoes.forEach(o => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.addEventListener('click', () => escolhe(o, box)); box.appendChild(b); });
      corpo.appendChild(box); corpo.scrollTop = corpo.scrollHeight;
    };
    const escolhe = async (o, box) => {
      assunto = o; box.remove(); bolha(o, true);
      await digita(800); bolha('Perfeito. Um engenheiro da Click continua a conversa com você no WhatsApp.');
      form.hidden = false; corpo.scrollTop = corpo.scrollHeight;
    };
    const abre = () => { chat.hidden = false; zap.setAttribute('aria-expanded', 'true'); if (!iniciou) inicia(); };
    const fecha = () => { chat.hidden = true; zap.setAttribute('aria-expanded', 'false'); };
    zap.addEventListener('click', e => { e.preventDefault(); chat.hidden ? abre() : fecha(); });
    $('#chat-x').addEventListener('click', fecha);
    $$('[data-chat]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); fechaMenu(); abre(); }));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !chat.hidden) fecha(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nome = $('#chat-nome').value.trim();
      const msg = 'Olá, vim pelo site da Click Engenharia' + (nome ? '. Meu nome é ' + nome : '') + '. Quero falar sobre: ' + (assunto || 'uma obra') + '.';
      window.open('https://wa.me/' + FONE + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }

  /* carrossel de obras (rolagem nativa + setas) */
  const trilho = $('#trilho');
  $$('.seta').forEach(b => b.addEventListener('click', () => {
    const card = $('.obra', trilho);
    const passo = card.getBoundingClientRect().width + 18;
    trilho.scrollBy({ left: passo * +b.dataset.dir, behavior: 'smooth' });
  }));

  /* modal das obras */
  const obras = {
    niteroi: { tit: 'Sala comercial · Centro de Niterói', fotos: [
      ['Antes', 'img/niteroi-antes.webp', 'Sala comercial vazia antes da reforma'],
      ['Durante', 'img/niteroi-durante.webp', 'Estrutura de drywall montada para dividir os ambientes'],
      ['Depois', 'img/niteroi-depois.webp', 'Escritório pronto com estante, iluminação e ripado']] },
    botafogo: { tit: 'Pintura com preparo da parede · Botafogo', fotos: [
      ['Sala', 'img/botafogo-sala.webp', 'Sala de estar e jantar depois da pintura'],
      ['Quarto', 'img/botafogo-quarto.webp', 'Quarto com parede pintada em lilás']] },
    concretagem: { tit: 'Concretagem de laje de terraço', fotos: [
      ['Laje', 'img/concretagem-terraco.webp', 'Laje do terraço preparada para concretagem'],
      ['Material', 'img/concretagem-escada.webp', 'Material subindo pela escada do prédio'],
      ['Cobertura', 'img/obra-cobertura.webp', 'Equipe trabalhando na cobertura']] },
    hidraulica: { tit: 'Banheiro do casal', fotos: [
      ['Projeto', 'img/planta-banheiro.webp', 'Planta do banheiro colada na parede da obra'],
      ['Teste', 'img/teste-hidraulico.webp', 'Tubulação exposta para o teste de estanqueidade antes de fechar']] },
    alvenaria: { tit: 'Alvenaria de vedação e vergas', fotos: [
      ['Alvenaria', 'img/alvenaria.webp', 'Tijolos assentados sobre a verga da janela'],
      ['Equipe', 'img/equipe-uniforme.webp', 'Profissional da Click carregando material']] }
  };
  const modal = $('#modal'), mImg = $('#modal-img'), mTit = $('#modal-tit'), mEtapa = $('#modal-etapa'), mAbas = $('#modal-abas');
  let atual = null, idx = 0;
  function mostra(i) {
    idx = (i + atual.fotos.length) % atual.fotos.length;
    const [rot, src, alt] = atual.fotos[idx];
    mImg.src = src; mImg.alt = alt; mEtapa.textContent = rot;
    $$('button', mAbas).forEach((b, j) => b.setAttribute('aria-pressed', j === idx));
  }
  $$('[data-abrir]').forEach(b => b.addEventListener('click', () => {
    atual = obras[b.dataset.abrir]; if (!atual) return;
    mTit.textContent = atual.tit;
    mAbas.replaceChildren(...atual.fotos.map((f, j) => {
      const bt = document.createElement('button');
      bt.type = 'button'; bt.textContent = f[0];
      bt.addEventListener('click', () => mostra(j));
      return bt;
    }));
    mostra(+(b.dataset.i || 0));
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
  }));
  const fechaModal = () => (modal.close ? modal.close() : modal.removeAttribute('open'));
  $('#modal-x').addEventListener('click', fechaModal);
  modal.addEventListener('click', e => { if (e.target === modal) fechaModal(); });
  let x0 = null;
  const foto = $('.modal-foto');
  foto.addEventListener('pointerdown', e => { x0 = e.clientX; });
  foto.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) mostra(idx + (dx < 0 ? 1 : -1));
  });
  foto.addEventListener('pointercancel', () => { x0 = null; });

  /* filtros da galeria */
  const filtros = $$('.filtros button');
  filtros.forEach(b => b.addEventListener('click', () => {
    filtros.forEach(o => o.setAttribute('aria-pressed', o === b));
    $$('#gal-grid figure').forEach(f => { f.hidden = !(b.dataset.f === 'tudo' || f.dataset.c === b.dataset.f); });
  }));

  $('#ano').textContent = new Date().getFullYear();
})();
