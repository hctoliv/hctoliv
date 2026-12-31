const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),faixa=(p,a,b)=>lim((p-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
const suave=t=>t*t*(3-2*t),forte=t=>t<.5?8*t**4:1-(-2*t+2)**4/2;
document.addEventListener('gesturestart',e=>e.preventDefault());
$$('[data-checkout]').forEach(a=>{const u=new URL(a.href);new URLSearchParams(location.search).forEach((v,k)=>k.toLowerCase().startsWith('utm_')&&u.searchParams.set(k,v));a.href=u});
// o mesmo player do site oficial: começa sozinho sem som e, no toque, volta ao início com som
let pediu=false;
function chamaPlayer(){if(pediu)return;pediu=true;const id='6b286b5528da80c436009d31',d=$('.player');
  d.innerHTML=`<vturb-smartplayer id="vid-${id}"></vturb-smartplayer>`;
  const s=document.createElement('script');s.async=true;s.src=`https://scripts.converteai.net/322025e4-06cb-4276-8238-b1fdb4a5c00d/players/${id}/v4/player.js`;
  s.onerror=()=>{d.innerHTML='<p class="falha">O vídeo não carregou. Recarregue a página para tentar de novo.</p>'};document.head.append(s)}
// p vai de 0 a 1 ao longo da cena, com um leve atraso para a rolagem ficar macia
function cena(pinta,mede){const c=$('.cena'),ch=$('.chegada');let p=-1,alvo=0,roda=false;
  const le=()=>lim((scrollY-c.offsetTop)/(c.offsetHeight-innerHeight));
  const passo=()=>{alvo=le();p+=(alvo-p)*.2;if(Math.abs(alvo-p)<.0006){p=alvo;roda=false}pinta(p);
    if(p>.3)chamaPlayer();ch.classList.toggle('on',p>.86);if(roda)requestAnimationFrame(passo)};
  const vai=()=>{if(!roda){roda=true;requestAnimationFrame(passo)}};
  const re=()=>{mede&&mede();p=le();vai()};
  addEventListener('scroll',vai,{passive:true});addEventListener('resize',re);document.fonts.ready.then(re);addEventListener('load',re);re();
  $$('[data-video]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();chamaPlayer();scrollTo({top:c.offsetTop+c.offsetHeight-innerHeight,behavior:'smooth'})}))}
const caixa=()=>{const r=$('.player').getBoundingClientRect(),f=$('.fixa').getBoundingClientRect();return{x:r.left-f.left,y:r.top-f.top,w:r.width,h:r.height}};
