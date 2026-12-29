{
const ZAP='5511989465634';
/* preços: última tabela publicada no Instagram (21/12/2026). Mudar aqui muda o site todo. */
const TIPOS={
 carro:{nome:'Carro',img:'img/carro.webp',alt:'Carro da autoescola com aluno aprovado',leg:'Categoria B',itens:[['Bronze',2,300],['Prata',6,600],['Ouro',10,900]],doze:true},
 moto:{nome:'Moto',img:'img/moto.webp',alt:'Aluno de moto em treino entre cones',leg:'Categoria A',itens:[['Bronze',2,300],['Prata',6,600],['Ouro',10,900]],doze:true},
 ambos:{nome:'Carro e moto',img:'img/oculos.webp',alt:'Aluna aprovada ao lado do carro da autoescola',leg:'Categorias A e B',itens:[['',4,400],['',12,900],['',20,1300]]}};
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s),real=n=>'R$\u00a0'+n.toLocaleString('pt-BR');
const liga=(a,t)=>{a.href=`https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`;a.target='_blank';a.rel='noopener'};
const leve=matchMedia('(prefers-reduced-motion:reduce)').matches,raiz=document.documentElement;
let atual='carro',escolheu=false,livre=!leve;
/* de onde a pessoa veio: G Google, M Instagram ou Facebook, O outro, D direto. Vai num código no fim da mensagem. */
const q=new URLSearchParams(location.search),fonte=(q.get('utm_source')||'').toLowerCase();
const veio=q.get('gclid')||q.get('gbraid')||q.get('wbraid')||fonte==='google'?'G':q.get('fbclid')||/facebook|instagram|meta|^ig$/.test(fonte)?'M':fonte?'O':'';
let origem=null;try{origem=JSON.parse(localStorage.getItem('sr_origem'))}catch(e){}
if(!origem||!origem.n||Date.now()-origem.t>2592e6||(veio&&origem.s==='D')){origem={s:veio||'D',n:1000+Math.floor(Math.random()*9000),t:Date.now()};try{localStorage.setItem('sr_origem',JSON.stringify(origem))}catch(e){}}
const cod=` (código ${origem.s}-${origem.n})`;
/* eventos prontos para o Google Analytics ou Tag Manager da autoescola; sem a tag instalada, nada sai daqui */
const marca=(nome,p)=>{(window.dataLayer=window.dataLayer||[]).push({event:nome,origem:origem.s,...p})};
$$('[data-wa]').forEach(a=>liga(a,a.dataset.wa+cod));
$$('[data-abas]').forEach(d=>d.innerHTML=Object.entries(TIPOS).map(([k,t])=>`<button type="button" data-tipo="${k}">${t.nome}</button>`).join(''));
Object.values(TIPOS).forEach(t=>{new Image().src=t.img});
let conta=0;
const rola=(els,de,ate)=>{const id=++conta;if(leve||de===ate){els.forEach(e=>e.textContent=real(ate));return}const t0=performance.now(),f=t=>{if(id!==conta)return;const x=Math.min(1,(t-t0)/600),v=x===1?ate:Math.round((de+(ate-de)*(1-(1-x)**3))/10)*10;els.forEach(e=>e.textContent=real(v));if(x<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
let preco=0;
const mostra=k=>{const t=TIPOS[k],m=t.itens[0],anima=preco>0;atual=k;$('#inicio').dataset.cena=k;
  $$('[data-tipo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tipo===k));
  $('#cotaAulas').textContent=`${t.doze?'Matrícula + ':''}${m[1]} aulas`;rola([$('#cotaPreco'),$('#barraPreco')],preco||m[2],m[2]);preco=m[2];
  const f=$('#fotoTipo');f.src=t.img;f.alt=t.alt;$('#legTipo').textContent=t.leg;if(anima){f.classList.remove('abre-foto');void f.offsetWidth;f.classList.add('abre-foto')}
  $('#lista').innerHTML=t.itens.map(([n,a,p],i)=>`<article class="${i===2?'melhor ':''}${anima?'chega':''}" style="--d:${i*.07}s"><div class="qt"><strong>${a}</strong> aulas</div><div class="ds"><h3>${n?'Pacote '+n:'Carro e moto'}</h3><p>${real(p/a)} por aula${n?', com matrícula':''}${i===2?'. O menor preço por aula.':''}</p></div><div class="pr"><strong>${real(p)}</strong><span>${t.doze?'à vista, ou até 12x com juros':'valor total do pacote'}</span></div><a class="bt" data-i="${i}">Quero este</a></article>`).join('');
  $$('#lista a').forEach(a=>{const[n,q,p]=t.itens[a.dataset.i],pac=`pacote ${n?n+' ':''}de ${q} aulas, ${t.nome.toLowerCase()} (${real(p)})`;liga(a,`Olá! Vim pelo site e quero o ${pac}. Ainda está nesse valor?${cod}`);a.setAttribute('aria-label',`Quero o pacote de ${q} aulas, ${t.nome.toLowerCase()}`);a.addEventListener('click',e=>{e.preventDefault();abre('pacote',{cat:t.nome,pac},a)})});
  $('#barraTipo').textContent=t.nome+', a partir de';};
document.addEventListener('click',e=>{const b=e.target.closest('[data-tipo]');if(b){livre=false;escolheu=true;$('#lista').setAttribute('aria-live','polite');mostra(b.dataset.tipo);marca('categoria_escolhida',{categoria:TIPOS[b.dataset.tipo].nome})}});
mostra('carro');
/* conversa: 3 toques e abre o WhatsApp com o pedido pronto */
const PERG=[
 {k:'cat',txt:'O que você quer dirigir?',ops:['Carro','Moto','Carro e moto']},
 {k:'fase',txt:'Como está sua habilitação hoje?',ops:['Vou tirar a primeira','Já comecei o processo','Já tenho CNH']},
 {k:'quando',txt:'Quando você quer começar?',ops:['Esta semana','Este mês','Nos próximos meses','Só pesquisando']}];
const chat=$('#chat'),cb=$('#chatB'),veu=$('#veu'),convite=$('#convite'),go=$('#chatGo'),pular=$('#chatPular'),lanc=$('#lanc');
let resp={},vez=0,volta=null,rodada=0,concluiu=false;
const min=t=>t[0].toLowerCase()+t.slice(1);
const texto=()=>{const r=resp;if(!r.cat)return'Olá! Vim pelo site e quero tirar minha CNH.'+cod;
 return`Olá! Vim pelo site.\n${r.pac?'Quero o '+r.pac+'. Ainda está nesse valor?':'Quero aulas de: '+r.cat.toLowerCase()}${r.fase?'\nHabilitação: '+min(r.fase):''}${r.quando?'\nComeçar: '+min(r.quando):''}\n${cod.trim()}`};
const atualiza=()=>{liga(go,texto());liga(pular,texto());$('#chatP').style.transform=`scaleX(${PERG.filter(p=>resp[p.k]).length/PERG.length})`};
const desce=()=>{cb.scrollTop=cb.scrollHeight};
const bolha=(t,c)=>{const d=document.createElement('div');d.className='msg '+c;d.textContent=t;cb.append(d);desce();return d};
const fala=(t,depois)=>{const id=rodada,d=bolha('','a dig');d.setAttribute('aria-hidden','true');d.innerHTML='<u></u><u></u><u></u>';setTimeout(()=>{if(id!==rodada)return;d.remove();bolha(t,'a');depois&&depois()},leve?0:620)};
const vai=()=>{const u=go.href;if(window.top===window&&/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)){location.href=u;return}const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove()};
const pergunta=()=>{while(PERG[vez]&&resp[PERG[vez].k])vez++;const P=PERG[vez];if(!P)return;
 let t=P.txt;if(P.k==='fase'&&!resp.pac){const c=Object.values(TIPOS).find(x=>x.nome===resp.cat);t=`Os pacotes de ${resp.cat.toLowerCase()} começam em ${real(c.itens[0][2])}. ${t}`}
 fala(t,()=>{const ops=document.createElement('div');ops.className='ops';P.ops.forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.textContent=o;b.style.setProperty('--d',i*.06+'s');b.onclick=()=>{
   ops.remove();bolha(o,'u');resp[P.k]=o;vez++;atualiza();chat.focus({preventScroll:true});marca('chat_resposta',{pergunta:P.k,resposta:o});
   if(P.k==='cat'){const k=Object.keys(TIPOS).find(x=>TIPOS[x].nome===o);escolheu=true;livre=false;if(k!==atual)mostra(k)}
   if(PERG.every(p=>resp[p.k])){concluiu=true;bolha('Pronto! Seu pedido abriu no WhatsApp. Se não abriu, toque no botão abaixo.','a');go.hidden=false;pular.hidden=true;marca('whatsapp_click',{botao:'chat',quando:resp.quando});vai();return}
   pergunta()};ops.append(b)});cb.append(ops);desce()})};
const abre=(de,dados,el)=>{livre=false;volta=el||null;convite.classList.remove('on');
 /* só começa de novo quando há um pacote novo ou quando a conversa anterior terminou */
 if(!cb.childElementCount||dados||concluiu){rodada++;cb.textContent='';resp={...dados};vez=0;concluiu=false;go.hidden=true;pular.hidden=false;
  fala(dados?`Boa! Anotei: ${dados.pac}. Faltam 2 perguntas.`:'Oi! Com 3 toques eu monto seu pedido e abro o WhatsApp da autoescola.',pergunta)}
 atualiza();chat.inert=false;chat.classList.add('on');veu.classList.add('on');lanc.classList.add('off');raiz.classList.add('preso');chat.focus({preventScroll:true});marca('chat_aberto',{botao:de})};
const fecha=()=>{chat.classList.remove('on');veu.classList.remove('on');lanc.classList.remove('off');raiz.classList.remove('preso');chat.inert=true;if(volta&&volta.isConnected)volta.focus({preventScroll:true})};
chat.tabIndex=-1;
$$('[data-wa]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();abre(a.dataset.de||'botao',null,a)}));
$$('[data-chat]').forEach(b=>b.addEventListener('click',()=>abre(b.dataset.chat,null,b)));
$('#chatX').onclick=fecha;veu.onclick=fecha;$('#conviteX').onclick=()=>convite.classList.remove('on');
document.addEventListener('keydown',e=>{if(!chat.classList.contains('on'))return;if(e.key==='Escape')fecha();
 if(e.key==='Tab'){const f=[...chat.querySelectorAll('button,a[href]')].filter(x=>x.offsetParent),a=document.activeElement;if(e.shiftKey&&(a===f[0]||a===chat)){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&a===f.at(-1)){e.preventDefault();f[0].focus()}}});
go.addEventListener('click',()=>marca('whatsapp_click',{botao:'chat_final'}));pular.addEventListener('click',()=>marca('whatsapp_click',{botao:'pulou'}));
/* convite uma vez por visita, depois de 15 s e fora da abertura, nunca por cima do formulário */
let foraDoTopo=false,passou=false;
const convida=()=>{if(!foraDoTopo||!passou)return;let visto;try{visto=sessionStorage.getItem('sr_convite')}catch(e){}if(visto||cb.childElementCount||$('#ficha').contains(document.activeElement))return;passou=false;convite.classList.add('on');try{sessionStorage.setItem('sr_convite','1')}catch(e){}};
setTimeout(()=>{passou=true;convida()},15000);
/* formulário curto */
const ficha=$('#ficha'),av=$('#fichaAviso');
ficha.addEventListener('focusin',()=>convite.classList.remove('on'));
ficha.addEventListener('submit',e=>{e.preventDefault();const nome=ficha.elements.nome,fone=ficha.elements.fone,n=nome.value.trim().replace(/\s+/g,' '),d=fone.value.replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,'');let falta=null;
 [[nome,n.length>1,'Escreva seu nome.'],[fone,d.length===10||d.length===11,'Confira o WhatsApp: DDD e número.']].forEach(c=>{c[0].setAttribute('aria-invalid',!c[1]);if(!c[1]&&!falta)falta=c});
 av.classList.toggle('erro',!!falta);if(falta){av.textContent=falta[2];falta[0].focus();return}
 liga(go,`Olá! Vim pelo site. Meu nome é ${n} e quero ${escolheu?'aulas de '+TIPOS[atual].nome.toLowerCase():'tirar minha CNH'}.\nMeu WhatsApp: ${fone.value.trim()}\n${cod.trim()}`);marca('whatsapp_click',{botao:'formulario'});av.textContent='Abrindo o WhatsApp com seu pedido. Se não abrir, toque no botão de novo.';vai()});
/* abertura alterna carro, moto e os dois enquanto a pessoa está parada no topo */
addEventListener('scroll',()=>{if(scrollY>40)livre=false},{passive:true});
['pointerdown','focusin'].forEach(n=>document.addEventListener(n,e=>{if(!e.target.closest('.faixa'))livre=false}));
if(livre){const rel=setInterval(()=>{if(!livre){clearInterval(rel);return}if(document.hidden||raiz.classList.contains('parado'))return;const c=Object.keys(TIPOS);mostra(c[(c.indexOf(atual)+1)%c.length])},5200)}
/* faixa sem emenda e botão de pausa */
{const u=$('.trilho ul');for(let i=0;i<2;i++){const c=u.cloneNode(true);c.setAttribute('aria-hidden','true');u.after(c)}
$('#pausa').onclick=e=>e.currentTarget.setAttribute('aria-label',raiz.classList.toggle('parado')?'Retomar o movimento':'Pausar o movimento')}
/* entradas na rolagem */
if(!leve){const ve=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('v');ve.unobserve(e.target);setTimeout(()=>e.target.classList.remove('r','v','jan'),1900)}}),{rootMargin:'0px 0px -8%'});
 const grupo=(s,c='r')=>$$(s).forEach(e=>{const i=[...e.parentElement.children].indexOf(e);e.style.setProperty('--d',Math.min(i,5)*.08+'s');e.classList.add(c);ve.observe(e)});
 grupo('section:not(.hero) h2');grupo('.vitrine figure,.vitrine #lista,.extras>div,.fotos li,.falas blockquote,.casa .duas>div>p,.dados,.passos li,details,#ficha,.info>div');
 const casa=$('.casa img');casa.classList.add('jan');ve.observe(casa);
 /* linha da matrícula à CNH acompanha a rolagem */
 const ps=[...$$('.passos li')],anda2=()=>{const h=innerHeight,emLinha=innerWidth>=760,cx=ps[0].parentElement.getBoundingClientRect(),geral=(h*.82-cx.top)/(h*.42)*ps.length;ps.forEach((li,i)=>{const r=li.getBoundingClientRect(),x=emLinha?geral-i:(h*.68-r.top)/r.height;li.style.setProperty('--p',Math.max(0,Math.min(1,x)));li.classList.toggle('falta',x<=0)})};
 let ped=0;const pede=()=>{if(!ped)ped=requestAnimationFrame(()=>{ped=0;anda2()})};addEventListener('scroll',pede,{passive:true});addEventListener('resize',pede);anda2();
 /* total das taxas conta ao aparecer */
 const tot=$('.taxas .tot dd'),fim=55345,vt=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;vt.disconnect();const t0=performance.now(),f=t=>{const x=Math.min(1,Math.max(0,(t-t0)/900));tot.textContent='R$ '+(fim*(1-(1-x)**3)/100).toFixed(2).replace('.',',');if(x<1)requestAnimationFrame(f)};requestAnimationFrame(f)});vt.observe(tot)}
/* fotos */
const fotos=$('#fotos'),anda=d=>fotos.scrollBy({left:d*(fotos.firstElementChild.offsetWidth+16),behavior:'smooth'});
$('#ant').onclick=()=>anda(-1);$('#prox').onclick=()=>anda(1);
fotos.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();anda(e.key==='ArrowRight'?1:-1)}});
/* cabeçalho e barra do celular */
const vHero=new IntersectionObserver(([e])=>{foraDoTopo=!e.isIntersecting;$('#barra').classList.toggle('on',foraDoTopo);lanc.classList.toggle('on',foraDoTopo);if(!foraDoTopo)convite.classList.remove('on');convida()},{rootMargin:'-90px 0px 0px'});vHero.observe($('.hero'));
const vFim=new IntersectionObserver(([e])=>$('#barra').classList.toggle('some',e.isIntersecting));vFim.observe($('#contato'));
const topo=()=>$('#topo').classList.toggle('cheio',scrollY>24);addEventListener('scroll',topo,{passive:true});topo();
/* sem zoom no iPhone, sem atrapalhar a rolagem */
document.addEventListener('gesturestart',e=>e.preventDefault());
}
