{
const ZAP='5511989465634';
/* preços: última tabela publicada no Instagram (21/12/2026). Mudar aqui muda o site todo. */
const TIPOS={
 carro:{nome:'Carro',img:'img/carro.webp',alt:'Carro da autoescola com aluno aprovado',leg:'Categoria B',itens:[['Bronze',2,300],['Prata',6,600],['Ouro',10,900]],doze:true},
 moto:{nome:'Moto',img:'img/moto.webp',alt:'Aluno de moto em treino entre cones',leg:'Categoria A',itens:[['Bronze',2,300],['Prata',6,600],['Ouro',10,900]],doze:true},
 ambos:{nome:'Carro e moto',img:'img/oculos.webp',alt:'Aluna aprovada ao lado do carro da autoescola',leg:'Categorias A e B',itens:[['',4,400],['',12,900],['',20,1300]]}};
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s),real=n=>'R$ '+n.toLocaleString('pt-BR');
const liga=(a,t)=>{a.href=`https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`;a.target='_blank';a.rel='noopener'};
$$('[data-wa]').forEach(a=>liga(a,a.dataset.wa));
$$('[data-abas]').forEach(d=>d.innerHTML=Object.entries(TIPOS).map(([k,t])=>`<button type="button" data-tipo="${k}">${t.nome}</button>`).join(''));
Object.values(TIPOS).forEach(t=>{new Image().src=t.img});
const mostra=k=>{const t=TIPOS[k],m=t.itens[0];
  $$('[data-tipo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tipo===k));
  $('#cotaAulas').textContent=`${t.doze?'Matrícula + ':''}${m[1]} aulas`;$('#cotaPreco').textContent=real(m[2]);
  const f=$('#fotoTipo');f.src=t.img;f.alt=t.alt;$('#legTipo').textContent=t.leg;
  $('#lista').innerHTML=t.itens.map(([n,a,p],i)=>`<article${i===2?' class="melhor"':''}><div class="qt"><strong>${a}</strong> aulas</div><div class="ds"><h3>${n?'Pacote '+n:'Carro e moto'}</h3><p>${real(p/a)} por aula${n?', com matrícula':''}${i===2?'. O menor preço por aula.':''}</p></div><div class="pr"><strong>${real(p)}</strong><span>${t.doze?'à vista, ou até 12x com juros':'valor total do pacote'}</span></div><a class="bt" data-i="${i}">Quero este</a></article>`).join('');
  $$('#lista a').forEach(a=>{const[n,q,p]=t.itens[a.dataset.i];liga(a,`Olá! Vim pelo site e quero o pacote ${n?n+' ':''}de ${q} aulas, ${t.nome.toLowerCase()} (${real(p)}). Ainda está nesse valor?`);a.setAttribute('aria-label',`Quero o pacote de ${q} aulas, ${t.nome.toLowerCase()}, no WhatsApp`)});
  $('#barraTipo').textContent=t.nome+', a partir de';$('#barraPreco').textContent=real(m[2]);liga($('#barraZap'),`Olá! Vim pelo site e quero saber dos pacotes de ${t.nome.toLowerCase()}.`)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-tipo]');if(b)mostra(b.dataset.tipo)});
mostra('carro');
/* fotos */
const fotos=$('#fotos'),anda=d=>fotos.scrollBy({left:d*(fotos.firstElementChild.offsetWidth+16),behavior:'smooth'});
$('#ant').onclick=()=>anda(-1);$('#prox').onclick=()=>anda(1);
fotos.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();anda(e.key==='ArrowRight'?1:-1)}});
/* cabeçalho e barra do celular */
const vHero=new IntersectionObserver(([e])=>{$('#barra').classList.toggle('on',!e.isIntersecting)},{rootMargin:'-90px 0px 0px'});vHero.observe($('.hero'));
const vFim=new IntersectionObserver(([e])=>$('#barra').classList.toggle('some',e.isIntersecting));vFim.observe($('#contato'));
const topo=()=>$('#topo').classList.toggle('cheio',scrollY>24);addEventListener('scroll',topo,{passive:true});topo();
/* sem zoom no iPhone, sem atrapalhar a rolagem */
document.addEventListener('gesturestart',e=>e.preventDefault());
}
