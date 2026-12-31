const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.addEventListener('gesturestart',e=>e.preventDefault());

// o checkout recebe os UTMs da visita
$$('[data-checkout]').forEach(a=>{const u=new URL(a.href);new URLSearchParams(location.search).forEach((v,k)=>k.toLowerCase().startsWith('utm_')&&u.searchParams.set(k,v));a.href=u});

// cupom
const avisos=$$('[data-copia] span');
async function copia(){try{await navigator.clipboard.writeText('HERDEIROS');avisos.forEach(a=>a.textContent='Copiado')}catch{avisos.forEach(a=>a.textContent='Digite no checkout')}}
$$('[data-copia]').forEach(b=>b.addEventListener('click',copia));$$('[data-checkout]').forEach(a=>a.addEventListener('click',copia));

// player do site oficial: carrega perto da chegada, começa sem som
const player=$('.player');let pediu=false;
function chamaPlayer(){if(pediu)return;pediu=true;const id='6b286b5528da80c436009d31';player.innerHTML=`<vturb-smartplayer id="vid-${id}"></vturb-smartplayer>`;
  const s=document.createElement('script');s.async=true;s.src=`https://scripts.converteai.net/322025e4-06cb-4276-8238-b1fdb4a5c00d/players/${id}/v4/player.js`;
  s.onerror=()=>{player.innerHTML='<p class="falha">O vídeo não carregou. Recarregue a página para tentar de novo.</p>'};document.head.append(s)}

// cena: a abertura recua enquanto o quadro do vídeo se levanta
const astro=$('.hero .astro'),trio=$('.trio'),ladoE=$('.lado.e'),ladoD=$('.lado.d'),txt=$('.hero-t'),quadro=$('.quadro'),topo=$('.topo'),fixo=$('.fixo'),oferta=$('#oferta'),fim=$('.fim'),astroFim=$('.fim .astro');
let marcado=false;
function pinta(){marcado=false;const H=innerHeight,H2=0;document.body.classList.toggle('rolou',scrollY>60);topo.classList.toggle('sobre',scrollY>H*.8);
  const q=quadro.getBoundingClientRect(),t=lim((H-q.top)/(H*.72));
  if(q.top<H*1.15&&scrollY>40)chamaPlayer();
  if(!calmo){if(scrollY<H*1.6){const k=lim(scrollY/(H*.5)),sobe=Math.max(0,trio.offsetTop-H*.13);trio.style.transform=`translate3d(0,${-k*sobe}px,0)`;ladoE.style.transform=`translate3d(${-k*12}%,${k*3}%,0) rotate(${-9-k*3}deg)`;ladoD.style.transform=`translate3d(${k*12}%,${k*3}%,0) rotate(${9+k*3}deg)`;astro.style.transform=`translate3d(0,${-k*H*.2}px,0)`;txt.style.transform=`translate3d(0,${-k*sobe}px,0)`;txt.style.opacity=1-k*2.6;txt.style.visibility=k>.39?'hidden':''}
    const e=1-(1-t)**3;player.style.transform=t>=1?'none':`rotateX(${(1-e)*34}deg) scale(${.8+e*.2})`;player.classList.toggle('ok',t>=1);
    const f=fim.getBoundingClientRect();if(f.top<H)astroFim.style.transform=`translate3d(0,${lim(f.top/H)*180}px,0)`}
  const o=oferta.getBoundingClientRect();fixo.classList.toggle('on',scrollY>H*.9&&!(o.top<H*.75&&o.bottom>H*.3))}
const pede=()=>{if(!marcado){marcado=true;requestAnimationFrame(pinta)}};
addEventListener('scroll',pede,{passive:true});addEventListener('resize',pede);pinta();

// entradas
$$('h2,.bento .cd,.fone,.relatos li,.cartao').forEach(e=>e.classList.add('sobe'));
const conta=$('[data-conta]');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('vis');
  if(e.target.contains(conta)&&!calmo){const t0=performance.now(),f=t=>{const k=lim((t-t0-200)/1500);conta.textContent=Math.round(27+133*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}}),{rootMargin:'0px 0px -12% 0px'});
$$('.sobe,.trilha li').forEach(e=>io.observe(e));

// módulos
const trilho=$('.trilho');$$('[data-anda]').forEach(b=>b.addEventListener('click',()=>trilho.scrollBy({left:b.dataset.anda*(trilho.firstElementChild.offsetWidth+20)*2,behavior:'smooth'})));

// prints
const z=$('.zoom');$$('[data-print]').forEach(b=>b.addEventListener('click',()=>{$('img',z).src=b.dataset.print;z.showModal()}));z.addEventListener('click',e=>{if(e.target.tagName!=='IMG')z.close()});

// título: a última parte troca letra por letra
const gira=$('.gira');
if(!calmo)document.fonts.ready.then(()=>{const ps=$$('b',gira);ps.forEach(b=>{b.innerHTML=[...b.textContent].map((c,i)=>`<u style="--c:${i}">${c}</u>`).join('')});
  gira.style.width=ps[0].offsetWidth+'px';gira.classList.add('vivo');let n=0;
  const mede=()=>{gira.style.width=ps[n].offsetWidth+'px'};addEventListener('resize',mede);
  setInterval(()=>{if(document.hidden||scrollY>innerHeight)return;const a=ps[n];n=(n+1)%ps.length;const b=ps[n];
    a.classList.remove('on');a.classList.add('sai');b.classList.add('on');mede();
    setTimeout(()=>{$$('u',a).forEach(u=>u.style.transition='none');a.classList.remove('sai');a.offsetWidth;$$('u',a).forEach(u=>u.style.transition='')},1000)},2600)});
