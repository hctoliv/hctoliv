{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const limpa = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const guarda = { ler(k, p) { try { return JSON.parse(localStorage.getItem('hvnsk-' + k)) ?? p } catch { return p } }, por(k, v) { try { localStorage.setItem('hvnsk-' + k, JSON.stringify(v)) } catch {} } };
const peca = n => PECAS.find(p => p.n === n);
const tem = p => Object.values(p.grade).some(q => q > 0);
const total = p => Object.values(p.grade).reduce((a, b) => a + b, 0);
const foto = (p, v = '') => `img/s/${p.f}${v}.webp`, cena = (p, v = '') => `img/${p.f}${v}.webp`;
const nome = p => `${p.tipo} ${p.nome}`;
const pix = v => v * (1 - REGRAS.pix);
const wa = t => `https://wa.me/${REGRAS.whats}?text=${encodeURIComponent(t)}`;
let sacola = guarda.ler('sacola', []).filter(i => peca(i.n)?.grade[i.t] >= i.q), favs = guarda.ler('favs', []).filter(peca);
let filtro = { linha: 'Tudo', tam: '', disp: false, ordem: 'num' };
const main = $('#conteudo');

/* medição: os mesmos eventos que GA4 e Meta esperam, só com consentimento */
const R = { coroa: '<svg class="risco coroa" viewBox="0 0 120 84" aria-hidden="true"><path d="M8 74L4 20l29 28L58 6l26 41 31-30-9 58C74 66 40 68 8 74zM22 60c24-5 50-6 72-1"/></svg>', seta: d => `<svg class="risco" viewBox="0 0 60 50" aria-hidden="true"><path d="${d < 0 ? 'M56 26C38 22 22 24 6 27M24 6C18 14 12 21 5 27c8 5 15 10 20 18' : 'M4 26c18-4 34-2 50 1M36 6c6 8 12 15 19 21-8 5-15 10-20 18'}"/></svg>`, estrela: '<svg class="risco estr" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4c3 30 12 41 45 46-32 4-41 14-45 46C46 65 36 54 5 50 37 46 46 34 50 4z"/></svg>' };
const mede = (event, d) => { if (guarda.ler('cookies') === 'sim') (window.dataLayer ||= []).push({ event, ...d }) };

const coracao = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20z"/></svg>';
const selo = p => !tem(p) ? '<span class="selo">Acabou</span>' : total(p) <= 6 ? '<span class="selo ult">Últimas</span>' : '';
const card = p => `<article class="card"><a class="ft" href="#peca-${p.n}" aria-label="${nome(p)}"><img src="${foto(p)}" alt="${nome(p)}, ${p.cores}" loading="lazy"><img src="${foto(p, '-2')}" alt="" loading="lazy">${selo(p)}</a>
<button class="fav" type="button" data-fav="${p.n}" aria-pressed="${favs.includes(p.n)}" aria-label="Favoritar ${p.nome}">${coracao}</button>
<h3><a href="#peca-${p.n}">${p.nome}</a></h3><small>${p.tipo}, ${p.cores.toLowerCase()}</small><p class="pr">${brl(p.preco)} <span>${brl(pix(p.preco))} no Pix</span></p><small>ou 3x de ${brl(p.preco / 3)}</small>
${tem(p) ? `<div class="tams" role="group" aria-label="Pôr na sacola por tamanho">${Object.entries(p.grade).filter(g => g[1]).map(([t]) => `<button type="button" data-add="${p.n}" data-t="${t}" aria-label="Pôr ${p.nome} ${t} na sacola">${t}</button>`).join('')}</div>` : `<a class="link" href="#peca-${p.n}">Avise-me quando voltar</a>`}</article>`;
const IC = { frete: 'M2 7h11v9H2zM13 10h5l3 3v3h-8M7 18.5a2 2 0 1 1-.01 0M17 18.5a2 2 0 1 1-.01 0', pix: 'M12 3l9 9-9 9-9-9zM8 12l4-4 4 4-4 4z', volta: 'M4 9h11a5 5 0 0 1 0 10H8M8 5L4 9l4 4', fala: 'M4 5h16v11H11l-5 4v-4H4z' };
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const confianca = `<section class="conf" aria-label="Condições"><div>${ic('frete')}<b>Frete grátis</b><p>Acima de R$ 399, para todo o Brasil</p></div><div>${ic('pix')}<b>5% off no Pix</b><p>Ou 3x sem juros no cartão</p></div><div>${ic('volta')}<b>7 dias para desistir</b><p>Contados do dia em que a peça chega</p></div><div>${ic('fala')}<b>Dúvida no tamanho?</b><p><button type="button" data-chat="tamanho">A gente ajuda no chat</button></p></div></section>`;
const kick = t => `<p class="kick">${t}</p>`;
const faixaLoja = `<a class="tira" href="#looks"><span>${kick('Cropped com jeans')}<b>Leve os dois e o frete sai grátis</b></span><img src="img/s/cropped-visao-008-coruja-2.webp" alt=""><img src="img/s/calca-jeans-visao-001-origem.webp" alt=""></a>`;
const faixaTrip = `<a class="tira azul" href="#euro-trip"><span>${kick('Próximo drop')}<b>Euro Trip 2027: entre na lista</b></span>${R.estrela}</a>`;
const trip = `<section class="trip-fx rasga">${R.estrela}<p class="tg gde" aria-hidden="true">Euro<br>Trip <i>2027</i></p><div>${kick('Lista aberta')}<h2>O próximo drop sai da lista</h2><p style="margin-top:10px;font-weight:500">Quem entra recebe a data e o link antes de todo mundo.</p>
<form data-form="trip"><div><label for="trip-nome">Nome</label><input id="trip-nome" required autocomplete="given-name"></div><div><label for="trip-zap">WhatsApp ou e-mail</label><input id="trip-zap" required></div><button class="bt">Quero entrar</button></form><p class="ok" role="status"></p></div></section>`;

const lookLinhas = ps => { const s = ps.reduce((a, p) => a + p.preco, 0), falta = ps.find(p => !tem(p));
  return `<ul>${ps.map(p => `<li><a href="#peca-${p.n}"><b>${p.nome}</b><br>${p.tipo}, ${brl(p.preco)}</a>${tem(p) ? `<select data-p="${p.n}" aria-label="Tamanho da ${p.nome}"><option value="">Tamanho</option>${Object.entries(p.grade).filter(g => g[1]).map(g => `<option>${g[0]}</option>`).join('')}</select>` : '<span>Acabou</span>'}</li>`).join('')}</ul><p class="tot">${brl(s)}<small>${s >= REGRAS.freteGratis ? 'Frete grátis neste look' : `Faltam ${brl(REGRAS.freteGratis - s)} para o frete grátis`}</small></p>${falta ? `<a class="bt linha-bt" href="#peca-${falta.n}">Avise-me da ${falta.nome}</a>` : '<button class="bt ip" type="button" data-look>Levar o look</button>'}<p class="ok" role="status"></p>` };
const lookHtml = l => { const ps = l.pecas.map(peca);
  return `<article class="look lk-card"><div class="dupla">${ps.map(p => `<a href="#peca-${p.n}"><img src="${foto(p)}" alt="${nome(p)}"></a>`).join('')}</div><div><h2>${l.t}</h2><p>${l.d}</p>${lookLinhas(ps)}</div></article>` };
const CIMA = ['008', '010', '009', '006', '007'].map(peca), BAIXO = ['001', '004', '003', '002', '005'].map(peca);
let giro;
function ligaBanners() {
  const t = $('#car'), ds = $$('[data-sl]'), n = ds.length, pz = $('#pausa'); let on = !matchMedia('(prefers-reduced-motion:reduce)').matches, q;
  const at = () => Math.round(t.scrollLeft / t.clientWidth), marca = () => ds.forEach((d, i) => d.setAttribute('aria-current', i === at()));
  const ir = i => t.scrollTo({ left: i * t.clientWidth, behavior: on ? 'smooth' : 'auto' });
  const liga = v => { on = v; clearInterval(giro); if (v) giro = setInterval(() => { if (!document.hidden && !t.matches(':hover') && scrollY < t.clientHeight && !$('dialog[open]')) ir((at() + 1) % n) }, 5500); pz.setAttribute('aria-label', v ? 'Pausar banners' : 'Rodar banners'); pz.firstChild.firstChild.setAttribute('d', v ? 'M8 5v14M16 5v14' : 'M8 5l10 7-10 7z') };
  t.onscroll = () => { clearTimeout(q); q = setTimeout(marca, 60) };
  t.addEventListener('touchstart', () => liga(false), { passive: true });
  ds.forEach((d, i) => d.onclick = () => { liga(false); t.scrollTo({ left: i * t.clientWidth, behavior: 'smooth' }) });
  pz.onclick = () => liga(!on); marca(); liga(on);
}
function ligaMontador() {
  const cima = $('.trilho.cima'), baixo = $('.trilho.baixo'), at = [0, 0];
  const pinta = () => { $('#lk').innerHTML = lookLinhas([CIMA[at[0]], BAIXO[at[1]]]) };
  [cima, baixo].forEach((t, k) => { let q; t.onscroll = () => { clearTimeout(q); q = setTimeout(() => { const i = Math.round(t.scrollLeft / t.clientWidth); if (i !== at[k]) { at[k] = i; pinta() } }, 90) } });
  $$('.seta').forEach(b => b.onclick = () => { const k = +b.dataset.k, t = [cima, baixo][k], n = t.children.length; t.scrollTo({ left: ((Math.round(t.scrollLeft / t.clientWidth) + +b.dataset.v + n) % n) * t.clientWidth, behavior: 'smooth' }) });
  pinta();
}

const telas = {
  inicio() {
    const fitas = ['Mente focada, alma livre', 'Não sigo caminhos', 'Eu crio os meus', 'Visão própria'];
    const fita = `<div class="fita"><div>${[0, 1, 2, 3, 4, 5].map(k => fitas.map(f => `<span${k ? ' aria-hidden="true"' : ''}>${f}</span>`).join('')).join('')}</div></div>`;
    const ad = (n, v, pc, cls = '') => { const p = peca(n); return `<a class="ad ${cls}" href="#peca-${n}" ><img src="${foto(p, v)}" alt="${nome(p)}"><span class="pc ${pc[1] || ''}" style="${pc[0]}">${p.nome}<br>${brl(p.preco).replace(',00', '')}</span></a>` };
    const par = (n, f, m, t, ant) => { const p = peca(n); return `<a class="par" href="#peca-${n}" style="--m:${m};--t:${t};--ant:${ant};--f:url(img/arte/${f}.svg)" aria-label="${nome(p)}, costas: ${p.costas}"><span class="frase"></span><img src="${foto(p, '-2')}" alt="" loading="lazy"><span class="lg">${p.nome}, ${brl(p.preco).replace(',00', '')}</span></a>` };
    const st = (n, v, c) => `<img class="st ${c}" src="${foto(peca(n), v)}" alt="">`;
    const slide = (cls, k, t, d, href, bt, arte) => `<div class="bn ${cls}">${arte}<div class="cp">${kick(k)}<h2>${t}</h2><p class="d">${d}</p><a class="bt" href="${href}">${bt}</a></div></div>`;
    const banners = [
      `<div class="bn muro"><img class="grafite" src="img/arte/visao.svg" alt="Visão Própria" width="976" height="1016">${R.coroa}<div class="ads">${ad('001', '', ['left:12%;top:38%', 'ip'], 'a1')}${ad('009', '', ['right:9%;top:66%;--r2:5deg'], 'a2 fora')}${ad('008', '-2', ['right:-5%;bottom:24%;--r2:6deg', 'ip'], 'a3')}</div><div class="hd"><p>Dez peças numeradas. Seis já acabaram.</p><a class="bt" href="#loja">Ver o drop</a></div></div>`,
      slide('rosa', 'Cropped com jeans', 'Leva os dois, frete grátis', 'Coruja e Origem por R$ 400, ou R$ 380 no Pix.', '#looks', 'Montar o meu', st('001', '-2', 's1') + st('008', '', 's2')),
      slide('preta', 'Só G e GG', 'Últimas da Além e da Própria', 'R$ 150 cada, ou 3x de R$ 50 sem juros.', '#loja-croppeds', 'Garantir a minha', '<span class="tagao"></span>' + st('010', '-2', 's1') + st('009', '', 's2')),
      slide('osso', 'Do P ao GG', 'O jeans largo da coleção', 'Origem, R$ 250 ou 3x de R$ 83,33. Perna reta, cordão na cintura.', '#peca-001', 'Escolher tamanho', '<span class="got n">001</span>' + st('001', '-2', 's1') + st('001', '', 's2')),
      slide('azul', 'Próximo drop', 'Euro Trip <i>2027</i>', 'A lista recebe a data e o link antes de todo mundo.', '#euro-trip', 'Entrar na lista', R.estrela + '<span class="olhao"></span>')];
    const cat = (t, href, n, v, c) => `<a href="${href}" style="--c:${c}"><span><img src="${foto(peca(n), v)}" alt="" loading="lazy"></span><b>${t}</b></a>`;
    const topo = (k, t, d, l = '') => `<header><div>${kick(k)}<h2>${t}</h2><p>${d}</p></div>${l}</header>`;
    main.innerHTML = `<h1 class="sr">Hovinski, coleção Visão Própria</h1><section class="car" aria-roledescription="carrossel" aria-label="Destaques"><div class="car-t" id="car">${banners.join('')}</div><div class="car-n"><button type="button" id="pausa" aria-label="Pausar banners"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button>${banners.map((_, i) => `<button type="button" data-sl="${i}" aria-label="Banner ${i + 1} de ${banners.length}"></button>`).join('')}</div></section>
${confianca}
<section class="cats" aria-label="Categorias">${cat('Croppeds', '#loja-croppeds', '008', '-2', '#ff8fd0')}${cat('Jeans', '#peca-001', '001', '', '#f4f0e6')}${cat('Tactel', '#loja-calcas', '004', '', '#263aff')}${cat('Moletons', '#loja-moletons', '006', '', '#ff8fd0')}${cat('Looks', '#looks', '005', '-2', '#f4f0e6')}</section>
<section class="fx pri">${topo('Tem na loja agora', 'Ainda tem', 'Toque no tamanho e a peça vai direto para a sacola.', '<a href="#loja">Ver as 10 peças</a>')}<div class="gr">${['008', '001', '009', '010'].map(peca).map(card).join('')}</div></section>
<section class="dois"><a class="mb pixb" href="#loja"><span class="cinco" aria-hidden="true">5%</span>${st('010', '', 's')}<span class="cp">${kick('Pagou no Pix')}<b>Desconto em tudo</b><span class="bt">Ver o drop</span></span></a><a class="mb molb" href="#loja-moletons">${st('006', '', 's')}<span class="cp">${kick('300 g/m², olho bordado')}<b>Quer o moletom de volta?</b><span class="bt">Pedir meu tamanho</span></span></a></section>
<div class="fitas">${fita}${fita}</div>
<section class="costas" aria-label="O que vai nas costas">${par('008', 'mente', '#f4f0e6', '#0d0d0e', '#0d0d0e')}${par('009', 'caminhos', '#263aff', '#f4f0e6', '#f4f0e6')}${par('010', 'visao', '#ff8fd0', '#0d0d0e', '#263aff')}</section>
<section class="fx">${topo('Look completo', 'Monte o seu', 'Passe para o lado em cima e embaixo até fechar o look.', '<a href="#looks">Looks prontos</a>')}<div class="mont"><div class="palco"><div class="trilho cima" tabindex="0" aria-label="Parte de cima">${CIMA.map(p => `<img src="${foto(p)}" alt="${nome(p)}">`).join('')}</div><div class="trilho baixo" tabindex="0" aria-label="Parte de baixo">${BAIXO.map(p => `<img src="${foto(p)}" alt="${nome(p)}">`).join('')}</div>${[0, 1].map(k => [-1, 1].map(v => `<button class="seta ${k ? 'b' : 'c'}" type="button" data-k="${k}" data-v="${v}" aria-label="${v < 0 ? 'Anterior' : 'Próxima'}, parte de ${k ? 'baixo' : 'cima'}">${R.seta(v)}</button>`).join('')).join('')}</div><div class="look lk-painel" id="lk"></div></div></section>
<section class="tamb">${st('009', '-2', 's')}<div>${kick('Sem chute')}<h2>Não sabe seu tamanho?</h2><p>Diga sua altura e como gosta de usar. A equipe responde com o tamanho certo.</p><button class="bt" type="button" data-chat="tamanho">Descobrir no chat</button></div></section>
<section class="fx">${topo('Esgotadas', 'Pede pra voltar', 'Diga seu tamanho e avisamos quando chegar.')}<div class="rola">${PECAS.filter(p => !tem(p)).map(card).join('')}</div></section>
${trip}
<a class="insta" href="https://www.instagram.com/hovinski/"><span>${kick('Bastidor e drop')}<b>Cola no @hovinski</b></span>${R.coroa}</a>`;
    ligaBanners();
    ligaMontador();
  },
  loja() {
    const tams = ['P', 'M', 'G', 'GG', 'G1', 'G2'];
    main.innerHTML = `<section class="fx"><header><div>${kick('10 peças, 4 com estoque')}<h1>O drop</h1><p>Visão Própria, peças numeradas de 001 a 010.</p></div></header>${faixaLoja}<div class="fil">${['Tudo', 'Calças', 'Moletons', 'Croppeds'].map(l => `<button type="button" data-linha="${l}">${l}</button>`).join('')}<select id="f-tam" aria-label="Tamanho"><option value="">Todos os tamanhos</option>${tams.map(t => `<option ${t === filtro.tam ? 'selected' : ''}>${t}</option>`).join('')}</select><select id="f-ordem" aria-label="Ordenar"><option value="num">Por número</option><option value="menor">Menor preço</option><option value="maior">Maior preço</option></select><label for="f-disp"><input type="checkbox" id="f-disp" ${filtro.disp ? 'checked' : ''}>Só disponíveis</label></div><p id="f-n" role="status" style="margin-bottom:16px;font-weight:600"></p><div class="gr" id="grade"></div></section>${confianca}`;
    const pinta = () => { $$('[data-linha]').forEach(b => b.setAttribute('aria-pressed', b.dataset.linha === filtro.linha));
      let l = PECAS.filter(p => (filtro.linha === 'Tudo' || p.linha === filtro.linha) && (!filtro.tam || (filtro.disp ? p.grade[filtro.tam] > 0 : filtro.tam in p.grade)) && (!filtro.disp || tem(p)));
      l.sort((a, b) => filtro.ordem === 'num' ? tem(b) - tem(a) || a.n - b.n : (a.preco - b.preco) * (filtro.ordem === 'menor' ? 1 : -1));
      $('#f-n').textContent = l.length === 1 ? '1 peça' : `${l.length} peças`; $('#grade').innerHTML = l.map(card).join('') || '<p>Nenhuma peça com esse filtro. Tente outro tamanho.</p>' };
    $$('[data-linha]').forEach(b => b.onclick = () => { filtro.linha = b.dataset.linha; pinta() });
    $('#f-ordem').value = filtro.ordem; $('#f-tam').onchange = e => { filtro.tam = e.target.value; pinta() }; $('#f-ordem').onchange = e => { filtro.ordem = e.target.value; pinta() }; $('#f-disp').onchange = e => { filtro.disp = e.target.checked; pinta() };
    pinta();
  },
  looks() { main.innerHTML = `<section class="fx"><header><div>${kick('Duas peças, um preço')}<h1>Looks</h1><p>Combinações da coleção, com o valor somado.</p></div></header><div class="looks">${LOOKS.map(lookHtml).join('')}</div></section>${confianca}` },
  'euro-trip'() { main.innerHTML = trip.replace('<h2>', '<h1>').replace('</h2>', '</h1>') + `<section class="fx"><header><div><h2>Enquanto isso</h2><p>As peças da Visão Própria que ainda têm tamanho.</p></div></header><div class="gr">${PECAS.filter(tem).map(card).join('')}</div></section>` },
  favoritos() { main.innerHTML = `<section class="fx"><header><div><h1>Favoritos</h1></div></header>${favs.length ? `<div class="gr">${favs.map(peca).map(card).join('')}</div>` : '<div class="vazio"><p>Toque no coração de uma peça para guardar aqui.</p><a class="bt" href="#loja">Ver a loja</a></div>'}</section>` },
  medidas() { main.innerHTML = `<section class="ajuda"><h1>Guia de medidas</h1><p>Pegue uma peça sua que veste bem, estique numa superfície plana e compare com a tabela.</p><h2>Como medir</h2><ul><li><b>Largura:</b> de uma axila à outra, com a peça fechada.</li><li><b>Comprimento:</b> do ombro até a barra.</li><li><b>Cintura:</b> de um lado ao outro do cós, sem esticar o elástico.</li><li><b>Gancho:</b> do cós até a costura entre as pernas.</li></ul>${[['Calças', ['P', 'M', 'G', 'GG', 'G1'], ['Cintura', 'Gancho', 'Comprimento']], ['Moletons', ['M', 'G', 'GG', 'G1', 'G2'], ['Largura', 'Comprimento', 'Manga']], ['Croppeds', ['P', 'M', 'G', 'GG'], ['Largura', 'Comprimento', 'Manga']]].map(([t, l, c]) => `<h2>${t}</h2><div class="scroll"><table><thead><tr><th>Tamanho</th>${c.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${l.map(x => `<tr><th>${x}</th>${c.map(() => '<td>a medir</td>').join('')}</tr>`).join('')}</tbody></table></div>`).join('')}<p class="nota" style="margin-top:20px">Faltam as medidas reais das peças. A Hovinski preenche antes de publicar.</p><a class="bt" href="${wa('Oi! Quero ajuda para escolher o tamanho.')}">Perguntar no WhatsApp</a></section>` },
  trocas() { main.innerHTML = `<section class="ajuda"><h1>Trocas e devoluções</h1><details open><summary>Me arrependi da compra</summary><div><p>Você tem 7 dias, contados do dia em que recebeu, para desistir. O valor pago volta inteiro, com o frete.</p></div></details><details><summary>A peça veio com defeito</summary><div><p>Você tem 90 dias para avisar. Mande foto pelo WhatsApp com o número do pedido.</p></div></details><details><summary>O tamanho não serviu</summary><div><p>Chame no WhatsApp com o número do pedido e o tamanho que você quer.</p><p class="nota">Falta a Hovinski definir o prazo e quem paga o frete da troca de tamanho.</p></div></details><details><summary>Como mando a peça de volta</summary><div><p>A peça precisa estar sem uso e com etiqueta. Enviamos as instruções de postagem pelo WhatsApp.</p></div></details><p style="margin-top:22px"><a class="bt" href="${wa('Oi! Quero trocar ou devolver uma peça. Meu pedido é o número ')}">Abrir pedido de troca</a></p></section>` },
  entrega() { main.innerHTML = `<section class="ajuda"><h1>Entrega e pagamento</h1><details open><summary>Quanto custa o frete</summary><div><p>Grátis acima de R$ 399 para todo o Brasil, e grátis em Maringá. Abaixo disso, o valor aparece quando você digita o CEP.</p></div></details><details><summary>Como acompanho meu pedido</summary><div><p>O código de rastreio chega no seu e-mail assim que a peça é postada.</p></div></details><details><summary>Formas de pagamento</summary><div><p>Pix com 5% de desconto ou cartão em até 3x sem juros.</p></div></details></section>` },
  sobre() { const p = peca('006'); main.innerHTML = `<section class="sobre"><img src="${foto(p)}" alt="Moletom Consciência com o olho da coleção"><div><h1>Rua de Maringá, desde 2021</h1><p>Roupa de rua em drops pequenos e numerados. A Visão Própria tem dez peças, de 001 Origem a 010 Própria.</p><p>O olho bordado nos moletons é o símbolo dela. As frases dos croppeds vão nas costas.</p><a class="bt" href="#loja">Ver o drop</a></div></section>${trip}` }
};
const junto = p => { const o = ['001', '008', '009', '010'].map(peca).filter(x => x.n !== p.n && x.linha !== p.linha).concat(['008', '001', '009'].map(peca).filter(x => x.n !== p.n && x.linha === p.linha)).slice(0, 2);
  const li = (x, k) => `<li><label><input type="checkbox" data-j="${x.n}" ${k < 2 ? 'checked' : ''} ${k ? '' : 'disabled'}><img src="${foto(x)}" alt=""><span><small>${k ? 'Combina com esta' : 'Esta peça'}</small><b>${x.nome}</b>${x.tipo}, ${brl(x.preco)}</span></label><select data-p="${x.n}" aria-label="Tamanho da ${x.nome}"><option value="">Tamanho</option>${Object.entries(x.grade).filter(g => g[1]).map(g => `<option>${g[0]}</option>`).join('')}</select></li>`;
  return `<section class="fx"><header><div>${kick('Compre junto')}<h2>Fica melhor com</h2></div></header><div class="junto" id="junto"><ul>${[p, ...o].map(li).join('')}</ul><div class="jt" id="jt"></div></div></section>` };
function ligaJunto() { const j = $('#junto'); if (!j) return;
  const sel = () => $$('[data-j]', j).filter(c => c.checked).map(c => peca(c.dataset.j));
  const pinta = () => { const l = sel(), s = l.reduce((a, p) => a + p.preco, 0), f = REGRAS.freteGratis - s; $('#jt').innerHTML = `<p>${l.length === 1 ? '1 peça' : `${l.length} peças`}</p><p class="tot">${brl(s)}</p><p>${brl(pix(s))} no Pix ou 3x de ${brl(s / 3)}</p><p class="fg">${f > 0 ? `Faltam ${brl(f)} para o frete grátis` : 'Com frete grátis'}</p><button class="bt ip largo" type="button" id="leva">Pôr ${l.length === 1 ? 'na' : `as ${l.length} na`} sacola</button><p class="ok" role="status"></p>`;
    $('#leva').onclick = () => { const ss = l.map(p => $(`select[data-p="${p.n}"]`, j)); if (ss.some(x => !x.value)) { $('.ok', j).textContent = 'Escolha o tamanho de cada peça.'; ss.find(x => !x.value).focus(); return } ss.forEach((x, k) => add(x.dataset.p, x.value, k === ss.length - 1)) } };
  $$('[data-j]', j).forEach(c => c.onchange = pinta); $$('select', j).forEach(x => x.addEventListener('change', () => { const o = $('.ok', j); if (o) o.textContent = '' })); pinta() }
function telaPeca(n) {
  const p = peca(n); if (!p) return telas.loja();
  const ok = tem(p), par = LOOKS.find(l => l.pecas.includes(n)); let tam = '';
  document.title = `${nome(p)} ${p.n} | Hovinski`;
  main.innerHTML = `<section class="pdp" style="--m:${p.muro[0]};--mt:${p.muro[1]}"><div class="vit"><span class="num got" aria-hidden="true">${p.n}</span><div class="pz" id="pz"><img src="${foto(p)}" alt="${nome(p)}"></div><div class="vts" role="group" aria-label="Ver a peça">${[['Frente', foto(p)], [p.costas ? 'Costas' : 'Outro lado', foto(p, '-2')], ['Na rua', cena(p)]].map(([t, s], i) => `<button type="button" data-vista="${s}" aria-pressed="${!i}">${t}</button>`).join('')}</div></div><div class="pi"><nav class="mig" aria-label="Você está em"><a href="#loja">Loja</a> / <a href="#loja-${limpa(p.linha)}">${p.linha}</a></nav>${ok && total(p) <= 6 ? kick('Últimas peças') : !ok ? kick('Esgotada') : kick('Tem na loja')}<p class="tp">${p.tipo} ${p.n}, ${p.cores.toLowerCase()}</p><h1>${p.nome}</h1>
<p class="pr">${brl(p.preco)}</p><p><span class="pix">${brl(pix(p.preco))} no Pix</span> ou 3x de ${brl(p.preco / 3)} sem juros</p><p style="margin-top:14px">${p.txt}</p>
<fieldset><legend>Tamanho <a href="#medidas">Guia de medidas</a></legend><div class="tams" id="tams">${Object.entries(p.grade).map(([t, q]) => `<button type="button" data-tam="${t}" class="${q ? '' : 'nao'}" aria-pressed="false" aria-label="${t}${q ? '' : ', esgotado'}">${t}</button>`).join('')}</div></fieldset><p class="est" id="est" role="status">${ok ? '' : 'Esgotada. Escolha seu tamanho para ser avisado.'}</p>
<div id="acao">${ok ? '<button class="bt largo" type="button" id="comprar">Pôr na sacola</button>' : ''}</div>
<form class="cep" id="cep-form"><label class="sr" for="cep">CEP</label><input id="cep" inputmode="numeric" maxlength="9" autocomplete="postal-code" placeholder="Digite o CEP"><button class="bt linha-bt">Ver frete</button></form><p id="cep-r" role="status" style="margin-bottom:16px;font-size:15px"></p>
<details open><summary>A peça</summary><div><ul><li>${p.corte}</li>${p.info.map(i => `<li>${i}</li>`).join('')}</ul></div></details><details><summary>Entrega e troca</summary><div><p>Frete grátis acima de R$ 399. Você tem 7 dias depois de receber para desistir da compra.</p><p style="margin-top:8px"><a href="#trocas">Como funciona a troca</a></p></div></details><details><summary>Avaliações</summary><div><p>Ainda sem avaliações. Quem compra recebe um convite para avaliar com foto.</p></div></details><button class="bt linha-bt largo duv" type="button" data-chat="peca">Tirar dúvida no chat</button></div></section>
${ok ? junto(p) : ''}<section class="fx duvs"><header><div>${kick('Antes de comprar')}<h2>Dúvidas da ${p.nome}</h2></div></header><div>${[['Como ela veste?', `${p.corte}. Compare com o <a href="#medidas">guia de medidas</a> ou pergunte no chat.`], ['Quanto fica o frete?', p.linha === 'Croppeds' ? 'Junto com o jeans Origem o pedido passa de R$ 399 e o frete sai grátis. Em Maringá é grátis.' : 'Com mais uma peça o pedido pode passar de R$ 399 e o frete sai grátis. Em Maringá é grátis.'], ['E se não servir?', 'Você tem 7 dias depois de receber para desistir, com o valor e o frete de volta. Para trocar o tamanho, <a href="#trocas">veja como funciona</a>.'], ['Como posso pagar?', `Pix por ${brl(pix(p.preco))} ou 3x de ${brl(p.preco / 3)} sem juros.`]].map(([q, a]) => `<details><summary>${q}</summary><div><p>${a}</p></div></details>`).join('')}</div></section>${faixaTrip}<section class="fx"><header><div>${kick('Da mesma coleção')}<h2>Veja também</h2></div><a href="#loja">Ver a loja</a></header><div class="gr">${PECAS.filter(x => x.n !== n && tem(x)).concat(PECAS.filter(x => x.n !== n && !tem(x))).slice(0, 4).map(card).join('')}</div></section>
${ok ? `<div class="fixo" id="fixo" hidden><span><b>${p.nome}</b><small>${brl(pix(p.preco))} no Pix</small></span><button class="bt" type="button" id="comprar2">Pôr na sacola</button></div>` : ''}`;
  $$('[data-vista]').forEach(b => b.onclick = () => { const z = $('#pz'); $$('[data-vista]').forEach(x => x.setAttribute('aria-pressed', x === b)); z.classList.add('gira'); setTimeout(() => { z.firstChild.src = b.dataset.vista; z.classList.toggle('ft', !b.dataset.vista.includes('/s/')); z.classList.remove('gira') }, 130) });
  const avise = t => `<form class="avise" data-form="avise"><b>Avisamos quando o ${t} voltar</b><div><label for="avise-c">WhatsApp ou e-mail</label><input id="avise-c" required></div><button class="bt">Avise-me</button></form><p class="ok" role="status"></p>`;
  $$('#tams button').forEach(b => b.onclick = () => { tam = b.dataset.tam; $$('#tams button').forEach(x => x.setAttribute('aria-pressed', x === b)); const q = p.grade[tam];
    $('#est').textContent = q ? q <= 3 ? `Só ${q === 1 ? 'resta 1' : `restam ${q}`} no ${tam}` : `${tam} disponível` : `${tam} esgotado`;
    const sj = $(`#junto select[data-p="${n}"]`); if (sj && q) sj.value = tam;
    $('#acao').innerHTML = q ? '<button class="bt largo" type="button" id="comprar">Pôr na sacola</button>' : avise(tam); liga() });
  const compra = () => { if (!tam || !p.grade[tam]) { $('#est').textContent = 'Escolha um tamanho primeiro'; $('#tams').scrollIntoView({ block: 'center' }); return } add(n, tam) };
  const liga = () => { const b = $('#comprar'); if (b) b.onclick = compra }; liga();
  if ($('#comprar2')) { $('#comprar2').onclick = compra; olho?.disconnect(); olho = new IntersectionObserver(([e]) => { const f = $('#fixo'); if (f) f.hidden = e.isIntersecting || e.boundingClientRect.top > 0 }); olho.observe($('#acao')); document.body.classList.add('com-fixo') }
  $('#cep').oninput = e => { const d = e.target.value.replace(/\D/g, '').slice(0, 8); e.target.value = d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d };
  $('#cep-form').onsubmit = e => { e.preventDefault(); const d = $('#cep').value.replace(/\D/g, ''); $('#cep-r').textContent = d.length < 8 ? 'Digite os 8 números do CEP.' : /^870/.test(d) ? 'Frete grátis para Maringá.' : p.preco >= REGRAS.freteGratis ? 'Frete grátis.' : `Na loja no ar, o Nuvem Envio mostra aqui o preço e o prazo. Faltam ${brl(REGRAS.freteGratis - p.preco)} para o frete grátis.` };
  ligaJunto();
  mede('view_item', { item: n, value: p.preco });
}
let olho;

/* sacola */
const soma = () => sacola.reduce((a, i) => a + peca(i.n).preco * i.q, 0);
function add(n, t, abre = true) { const p = peca(n), i = sacola.find(i => i.n === n && i.t === t); if (i) i.q = Math.min(i.q + 1, p.grade[t]); else sacola.push({ n, t, q: 1 }); mede('add_to_cart', { item: n, value: p.preco }); pintaSacola(); if (abre && !$('#sacola').open) $('#sacola').showModal() }
function pintaSacola() {
  guarda.por('sacola', sacola); const q = sacola.reduce((a, i) => a + i.q, 0), s = soma(), falta = REGRAS.freteGratis - s; $('#qtd').textContent = q; $('#qtd2').textContent = q || '';
  const fora = PECAS.filter(p => tem(p) && !sacola.some(i => i.n === p.n)), linhas = sacola.map(i => peca(i.n).linha);
  const sug = fora.filter(p => !linhas.includes(p.linha))[0] || fora[0];
  $('#sacola').innerHTML = `<header><h2>Sacola</h2><button class="x" type="button" data-fecha>Fechar</button></header>${q ? `<div class="meta ${falta <= 0 ? 'foi' : ''}" style="--w:${Math.min(100, s / REGRAS.freteGratis * 100)}%">${falta > 0 ? `Faltam ${brl(falta)} para o frete grátis<i></i>` : 'Você ganhou frete grátis'}</div>` : ''}<div class="g-corpo">${q ? sacola.map((i, k) => { const p = peca(i.n); return `<div class="item"><img src="${foto(p)}" alt=""><div><b>${nome(p)}</b><small>Tamanho ${i.t}</small><span class="qt"><button type="button" data-q="${k}" data-d="-1" aria-label="${i.q === 1 ? 'Tirar' : 'Diminuir'}">−</button><b>${i.q}</b><button type="button" data-q="${k}" data-d="1" aria-label="Aumentar" ${i.q >= p.grade[i.t] ? 'disabled style="opacity:.3"' : ''}>+</button></span></div><b>${brl(p.preco * i.q)}</b></div>` }).join('') + (sug ? `<div class="sug"><img src="${foto(sug)}" alt=""><div><b>${nome(sug)}</b><p>${brl(sug.preco)}${falta > 0 && sug.preco >= falta ? '. Com ela o frete sai grátis' : ''}</p><div class="tams">${Object.entries(sug.grade).filter(g => g[1]).map(([t]) => `<button type="button" data-add="${sug.n}" data-t="${t}" aria-label="Juntar ${sug.nome} ${t}">${t}</button>`).join('')}</div></div></div>` : '') : '<div class="vazio"><p>Sua sacola está vazia.</p><a class="bt" href="#loja" data-fecha>Ver a loja</a></div>'}</div>${q ? `<footer><dl><dt>Subtotal</dt><dd>${brl(s)}</dd><dt>Frete</dt><dd>${falta <= 0 ? 'Grátis' : 'Calculado no CEP'}</dd><dt class="gd">No Pix</dt><dd class="gd">${brl(pix(s))}</dd></dl><button class="bt largo" type="button" id="fim">Finalizar compra</button><p class="ok" role="status" style="font-size:14px"></p></footer>` : ''}`;
}
/* mini chat: roteiro fechado, sem IA. Termina no WhatsApp da marca */
const chat = { passos: [], dados: {} };
const fala = (t, eu) => { const c = $('#ch-c'); c.insertAdjacentHTML('beforeend', `<p class="${eu ? 'eu' : 'loja'}">${t}</p>`); c.scrollTop = 1e6 };
const desce = () => { $('#ch-c').scrollTop = 1e6 };
const opcoes = l => { $('#ch-o').innerHTML = l.map(([t], i) => `<button type="button" data-o="${i}">${t}</button>`).join(''); $$('#ch-o button').forEach((b, i) => b.onclick = () => { fala(esc(l[i][0]), 1); $('#ch-o').innerHTML = ''; setTimeout(() => { l[i][1](); $('#ch-o button,#ch-o input,#ch-o a')?.focus({ preventScroll: true }) }, 260) }); desce() };
const pergunta = (ph, tipo, cb) => { $('#ch-o').innerHTML = `<form><input ${tipo} placeholder="${ph}" aria-label="${ph}" required><button class="bt">Enviar</button></form>`; $('#ch-o form').onsubmit = e => { e.preventDefault(); const v = $('#ch-o input').value.trim(); if (!v) return; fala(esc(v), 1); cb(v) }; desce() };
const zap = (t, msg) => { mede('generate_lead', { lista: 'chat' }); $('#ch-o').innerHTML = `<a class="bt ip" href="${wa(msg)}" target="_blank" rel="noopener">${t}</a><button type="button" id="ch-v">Outra dúvida</button>`; $('#ch-v').onclick = () => { fala('Outra dúvida', 1); menu() }; desce() };
const fim = (...x) => opcoes([...x, ['Outra dúvida', menu], ['Falar com a equipe', () => roteiro.equipe()]]);
const vaiPara = h => () => { $('#chat').close(); location.hash = h };
const menu = () => { fala('Escolha o assunto:'); opcoes([['Qual é o meu tamanho?', () => roteiro.tamanho()], ['Frete e prazo', () => roteiro.frete()], ['Troca e devolução', () => roteiro.troca()], ['Pix e parcelas', () => roteiro.pagar()], ['Peça esgotada', () => roteiro.volta()], ['Euro Trip 2027', () => roteiro.trip()], ['Falar com a equipe', () => roteiro.equipe()]]) };
const roteiro = {
  menu: () => menu(),
  peca() { const p = peca($('#chat').dataset.peca); if (!p) return menu(); fala(`Sobre a ${nome(p)}, o que você quer saber?`); opcoes([['Qual é o meu tamanho?', () => roteiro.tamanho()], ['Quais tamanhos tem?', () => { const l = Object.entries(p.grade).filter(g => g[1]).map(g => g[0]); fala(l.length ? `Tem ${l.join(', ')}.` : 'Acabaram todos. Deixe seu tamanho na página da peça e avisamos quando voltar.'); fim() }], ['Frete e prazo', () => roteiro.frete()], ['Troca e devolução', () => roteiro.troca()], ['Falar com a equipe', () => roteiro.equipe()]]) },
  tamanho() { const p = peca($('#chat').dataset.peca), d = {}; const altura = () => { fala('Qual é a sua altura?'); opcoes(['Até 1,60 m', '1,61 a 1,70 m', '1,71 a 1,80 m', 'Mais de 1,80 m'].map(a => [a, () => { d.a = a; fala('Que tamanho você usa normalmente?'); opcoes(['P', 'M', 'G', 'GG', 'G1 ou maior'].map(t => [t, () => { d.t = t; fala('Como gosta de usar?'); opcoes(['Mais justo', 'Normal', 'Bem largo'].map(c => [c, () => { fala('Anotado. Chame no WhatsApp com isso já escrito e a equipe confirma o tamanho.'); zap('Confirmar no WhatsApp', `Oi! Quero saber meu tamanho: ${d.p}. Altura: ${d.a}. Uso ${d.t}. Gosto: ${c.toLowerCase()}.`) }])) }])) }])) };
    if (p) { d.p = nome(p); fala(`Vamos achar seu tamanho na ${nome(p)}.`); altura() } else { fala('Para qual peça?'); opcoes([['Cropped'], ['Jeans'], ['Tactel'], ['Moletom']].map(([t]) => [t, () => { d.p = t; altura() }])) } },
  frete() { fala('Frete grátis acima de R$ 399 para todo o Brasil. Digite seu CEP:'); pergunta('CEP', 'inputmode="numeric" maxlength="9" autocomplete="postal-code"', v => { const c = v.replace(/\D/g, ''); if (c.length !== 8) { fala('O CEP tem 8 números. Tente de novo:'); return } const f = REGRAS.freteGratis - soma(); fala(/^870/.test(c) ? 'Maringá tem frete grátis.' : f <= 0 ? 'Sua sacola já passou de R$ 399. O frete é grátis.' : `O valor e o prazo aparecem ao fechar a compra. ${soma() ? `Faltam ${brl(f)} na sua sacola para o frete grátis.` : 'O cropped Coruja com o jeans Origem já ganha frete grátis.'}`); fim(['Ver os looks', vaiPara('looks')]) }) },
  troca() { fala('Você tem 7 dias depois de receber para desistir, com o valor e o frete de volta. Se veio com defeito, são 90 dias para avisar.'); fim(['Ver as regras', vaiPara('trocas')]) },
  pagar() { fala('No Pix tem 5% de desconto. No cartão, até 3x sem juros.'); fim(['Ver o drop', vaiPara('loja')]) },
  volta() { fala('Qual peça você quer de volta?'); opcoes(PECAS.filter(p => !tem(p)).map(p => [`${p.tipo} ${p.nome}`, () => { fala('Abri a página da peça. Escolha seu tamanho e deixe o contato.'); setTimeout(vaiPara('peca-' + p.n), 700) }])) },
  trip() { fala('É o próximo drop. Ainda sem data aberta: quem está na lista sabe primeiro.'); fim(['Entrar na lista', vaiPara('euro-trip')]) },
  equipe() { const p = peca($('#chat').dataset.peca); fala('A equipe atende no WhatsApp.'); zap('Abrir o WhatsApp', p ? `Oi! Tenho uma dúvida sobre a ${nome(p)} (${p.n}).` : 'Oi! Vim pela loja e tenho uma dúvida.') }
};
function abreChat(qual = 'menu') { const d = $('#chat'); if (d.open && qual === 'menu') return d.close();
  d.innerHTML = `<header><img src="img/logo-branco.webp" alt="" width="528" height="194"><p><b>Atendimento</b>Respostas prontas. A equipe atende no WhatsApp.</p><button class="x" type="button" id="ch-x">Fechar</button></header><div id="ch-c" role="log" aria-live="polite"></div><div id="ch-o"></div>`;
  $('#ch-x').onclick = () => { d.close(); $('#abre-chat').focus() }; if (!d.open) d.show(); fala('Oi! Aqui é a Hovinski.'); (roteiro[qual] || menu)() }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#chat').open && !$('#sacola').open) $('#chat').close() });
/* busca */
function abreBusca() { const d = $('#busca'); d.innerHTML = `<form method="dialog"><label class="sr" for="q">Buscar</label><input id="q" type="search" placeholder="Moletom, bordô, 008, GG" autocomplete="off"><button class="x">Fechar</button></form><div class="res" id="res"></div>`; d.showModal();
  const pinta = () => { const t = limpa($('#q').value.trim()).split(/\s+/).filter(Boolean);
    const l = PECAS.filter(p => t.every(w => limpa([p.n, p.nome, p.tipo, p.linha, p.cores, p.costas || ''].join(' ')).includes(w) || Object.entries(p.grade).some(([g, q]) => q && g.toLowerCase() === w)));
    $('#res').innerHTML = l.map(p => `<a href="#peca-${p.n}" data-fecha><img src="${foto(p)}" alt="">${nome(p)}<br>${tem(p) ? brl(p.preco) : 'Esgotada'}</a>`).join('') || '<p>Nada com esse nome. Tente “calça” ou “preto”.</p>' };
  $('#q').oninput = pinta; $('#q').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#res a')?.click() } }; pinta(); $('#q').focus() }

document.addEventListener('click', e => { const t = e.target, b = s => t.closest(s); let x;
  if (x = b('[data-add]')) add(x.dataset.add, x.dataset.t);
  else if (x = b('[data-q]')) { const i = sacola[x.dataset.q]; i.q += +x.dataset.d; if (i.q < 1) sacola.splice(x.dataset.q, 1); pintaSacola() }
  else if (x = b('[data-fav]')) { const n = x.dataset.fav; favs = favs.includes(n) ? favs.filter(f => f !== n) : [...favs, n]; guarda.por('favs', favs); $$(`[data-fav="${n}"]`).forEach(f => f.setAttribute('aria-pressed', favs.includes(n))); if (rota() === 'favoritos') telas.favoritos() }
  else if (x = b('[data-look]')) { const l = x.closest('.look'), s = $$('select', l); if (s.some(i => !i.value)) { $('.ok', l).textContent = 'Escolha os dois tamanhos.'; return } $('.ok', l).textContent = ''; s.forEach((i, k) => add(i.dataset.p, i.value, k === s.length - 1)) }
  else if (x = b('[data-ck]')) { guarda.por('cookies', x.dataset.ck); $('#cookies').hidden = true }
  else if (b('#abre-sacola,#barra-sacola')) { pintaSacola(); $('#sacola').showModal() }
  else if (b('#abre-busca,#barra-busca')) abreBusca();
  else if (b('#rever-cookies')) $('#cookies').hidden = false;
  else if (b('#fim')) { mede('begin_checkout', { value: soma() }); $('#sacola footer .ok').textContent = 'Prévia: na loja no ar, daqui segue para o checkout da Nuvemshop.' }
  if (b('[data-fecha]') || t.tagName === 'DIALOG' && t.id !== 'chat') $$('dialog[open]').forEach(d => d.close());
  if (x = b('[data-chat]')) abreChat(x.dataset.chat);
});
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); mede('generate_lead', { lista: f.dataset.form }); f.parentElement.querySelector('.ok').textContent = { news: 'Pronto. Na loja no ar, seu e-mail entra na lista.', trip: 'Pronto. Na loja no ar, você recebe a data primeiro.', avise: 'Pronto. Na loja no ar, avisamos quando voltar.' }[f.dataset.form]; f.reset() });
document.addEventListener('gesturestart', e => e.preventDefault());

const rota = () => location.hash.slice(1) || 'inicio';
function vai() { const r = rota(); if (r === 'conteudo') return; olho?.disconnect(); document.body.classList.remove('com-fixo'); document.title = 'Loja Hovinski';
  clearInterval(giro); $('#chat').dataset.peca = r.startsWith('peca-') ? r.slice(5) : '';
  if (r.startsWith('loja-')) { filtro.linha = ['Calças', 'Moletons', 'Croppeds'].find(l => limpa(l) === r.slice(5)) || 'Tudo'; telas.loja(); }
  else if (r.startsWith('peca-')) telaPeca(r.slice(5)); else (telas[r] || telas.inicio)();
  $$('.barra [data-r]').forEach(a => a.classList.toggle('on', a.dataset.r === r.split('-')[0])); scrollTo(0, 0) }
addEventListener('hashchange', () => { vai(); main.focus({ preventScroll: true }) });
$('#avisos').innerHTML = [0, 1, 2, 3].map(k => ['Frete grátis acima de R$ 399', '5% off no Pix', '3x sem juros', 'Coruja e Origem do P ao GG', 'Lista da Euro Trip 2027 aberta'].map(t => `<span${k ? ' aria-hidden="true"' : ''}>${t}</span>`).join('')).join('');
const relogio = () => { $('#hora').textContent = 'Maringá ' + new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }) }; relogio(); setInterval(relogio, 10000);
vai(); pintaSacola(); if (!guarda.ler('cookies')) $('#cookies').hidden = false;
}
