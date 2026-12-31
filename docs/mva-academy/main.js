(()=>{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const B=document.body,D=document.documentElement,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
D.classList.add('js');
document.addEventListener('gesturestart',e=>e.preventDefault());

// o checkout recebe os UTMs da visita
$$('[data-checkout]').forEach(a=>{const u=new URL(a.href);new URLSearchParams(location.search).forEach((v,k)=>k.toLowerCase().startsWith('utm_')&&u.searchParams.set(k,v));a.href=u});

// trechos em loop: arquivo vertical no celular, horizontal no computador; só baixam ao chegar perto
const lado=()=>innerWidth/innerHeight<1?'m':'d';let atual=lado();
const filmes=$$('.filme video').map(v=>({v,perto:false,visivel:false}));
const poe=f=>{const n=f.v.dataset.v+'-'+atual;if(f.n===n)return;f.n=n;f.v.poster=`img/${n}.webp`;f.v.src=`video/${n}.mp4`;f.v.muted=true};
const toca=f=>{if(f.visivel&&!cineCheio()&&!document.hidden){poe(f);f.v.play().catch(()=>{})}else f.v.pause()};
const cine=$('#cine'),cineCheio=()=>!cine.hidden&&!cine.classList.contains('canto');
const tocaTudo=()=>filmes.forEach(f=>f.n&&toca(f));
const por=new Map(filmes.map(f=>[f.v,f]));
const ioP=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){poe(por.get(e.target));ioP.unobserve(e.target)}}),{rootMargin:'90% 0px'});
const ioV=new IntersectionObserver(es=>es.forEach(e=>{const f=por.get(e.target);f.visivel=e.isIntersecting;toca(f)}),{threshold:.05});
filmes.forEach(f=>{ioP.observe(f.v);ioV.observe(f.v)});
document.addEventListener('visibilitychange',tocaTudo);
// aparelho em economia de energia: o primeiro toque libera os vídeos
addEventListener('touchend',()=>filmes.forEach(f=>f.visivel&&f.v.paused&&toca(f)),{once:true,passive:true});

// cupom
async function copia(){try{await navigator.clipboard.writeText('HERDEIROS');return true}catch{const t=document.createElement('textarea');t.value='HERDEIROS';t.style.cssText='position:fixed;opacity:0';B.append(t);t.select();const o=document.execCommand('copy');t.remove();return o}}
const canhoto=$('.canhoto');
async function destaca(){const ok=await copia();canhoto.classList.add('solto');$('.c-a').textContent=ok?'Copiado. Cole no checkout.':'Digite HERDEIROS no checkout.';return ok}
canhoto.addEventListener('click',destaca);

// ampliar prints
const lupa=$('#lupa');
$$('[data-img]').forEach(b=>b.addEventListener('click',()=>{const i=$('img',lupa);i.src=`img/${b.dataset.img}.webp`;i.alt='Print original';lupa.showModal()}));
lupa.addEventListener('click',e=>{if(e.target.tagName!=='IMG')lupa.close()});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('viu');io.unobserve(e.target)}}),{threshold:.2});
$$('.conversa figure').forEach(f=>io.observe(f));
const mods=$$('.modulos li');
mods.forEach(l=>{const a=()=>mods.forEach(o=>o.classList.toggle('on',o===l));$('button',l).addEventListener('click',()=>{a();if(innerWidth<900)l.scrollIntoView({behavior:'smooth',inline:'start',block:'nearest'})});if(matchMedia('(hover:hover)').matches)l.addEventListener('pointerenter',a)});

// vídeo completo, com som, que acompanha a rolagem
const cv=$('video',cine),bar=$('input',cine),caps=$$('.caps button');let quemAbriu;
const cheio=()=>{cine.classList.remove('canto');D.style.overflow='hidden';tocaTudo()};
const canto=()=>{cine.classList.add('canto');D.style.overflow='';tocaTudo()};
const fecha=()=>{cv.pause();cine.hidden=true;D.style.overflow='';tocaTudo();quemAbriu?.focus({preventScroll:true})};
$$('.ouvir').forEach(b=>b.addEventListener('click',()=>{quemAbriu=b;cine.hidden=false;cheio();cv.play().catch(()=>cine.classList.add('parado'));$('.cine-pp').focus({preventScroll:true})}));
$('.mini').addEventListener('click',canto);$('.cine-x').addEventListener('click',fecha);
$('.cine-pp').addEventListener('click',()=>{if(cine.classList.contains('canto')){cheio();if(cv.paused)cv.play()}else cv.paused?cv.play():cv.pause()});
cine.addEventListener('wheel',e=>{if(cineCheio()&&e.deltaY>8)canto()},{passive:true});
let ty=0;cine.addEventListener('touchstart',e=>ty=e.touches[0].clientY,{passive:true});cine.addEventListener('touchmove',e=>{if(cineCheio()&&!e.target.closest('.cine-c')&&ty-e.touches[0].clientY>50)canto()},{passive:true});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!cine.hidden&&!lupa.open)fecha()});
cv.addEventListener('play',()=>cine.classList.remove('parado'));cv.addEventListener('pause',()=>cine.classList.add('parado'));
let mexe=false;bar.addEventListener('input',()=>{mexe=true;bar.style.setProperty('--p',bar.value/10+'%');if(cv.duration)cv.currentTime=bar.value/1000*cv.duration});bar.addEventListener('change',()=>mexe=false);
cv.addEventListener('timeupdate',()=>{const t=cv.currentTime;if(cv.duration&&!mexe){bar.value=t/cv.duration*1000;bar.style.setProperty('--p',bar.value/10+'%')}
  let k=0;caps.forEach((c,i)=>{if(t>=+c.dataset.t-.3)k=i});caps.forEach((c,i)=>c.classList.toggle('on',i===k));cine.classList.toggle('cupom',t>173)});
caps.forEach(c=>c.addEventListener('click',()=>{cv.currentTime=+c.dataset.t;cv.play()}));
$('.cine-cupom').addEventListener('click',async e=>{const b=e.currentTarget;b.textContent=await destaca()?'Cupom copiado':'Cupom: HERDEIROS'});

// abertura: o Λ do logo se abre sobre o vídeo
const iris=$('.iris'),ip=$('path',iris);
(()=>{if(calmo||scrollY>20){iris.remove();return}
  const W=innerWidth,H=innerHeight;iris.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const quadro=s=>{const x=W/2,y=H*.36,p=(a,b)=>`${x+a*s} ${y+b*s}`;ip.setAttribute('d',`M0 0H${W}V${H}H0ZM${p(0,-1)}L${p(1.25,1.5)}L${p(-1.25,1.5)}Z`)};
  const s0=Math.min(W,H)*.16,s1=Math.hypot(W,H)*1.6;quadro(s0);let t0;
  const f=t=>{t0??=t;const k=cl((t-t0-250)/1100);quadro(s0*Math.pow(s1/s0,k*k*(3-2*k)));k<1?requestAnimationFrame(f):iris.remove()};requestAnimationFrame(f)})();

// número que troca de moeda e vira janela
const sA=$('#inicio'),sC=$('#cambio'),fA=$('.filme',sA),tA=$('.abre-txt'),num=$('.numero');
const N={chao:$('.chao',num),mare:$('.mare',num),furo:$('.furo',num),real:$('.real',num),euro:$('.euro',num),n:$('.n27',num),jan:$('#janela rect')};
const l1=$('.l1'),l2=$('.l2'),fi=$('.fala-ia'),conta=$('#conta'),vIA=$('video',sC),grita=$('.grita');
let W,vh,L={},y0={};
function mede(){W=D.clientWidth;vh=$('.fixa',sC).offsetHeight;const at=(e,o)=>Object.entries(o).forEach(([k,v])=>e.setAttribute(k,v));
  at(num,{viewBox:`0 0 ${W} ${vh}`});at(N.chao,{width:W,height:vh,fill:'#0a0506'});at(N.mare,{width:W,height:vh,fill:'#cf1526'});
  if(W<900&&W<vh){const s=Math.min((W-40)/1810,vh*.27/1620,(l2.offsetTop-20-vh*.13)/3434),x=20;L={s,x1:x-80*s,y1:vh*.13+1620*s,x2:x-80*s,y2:vh*.13+1620*s*2.120}}
  else{const s=Math.min((W*.9)/(1964+1810),vh*.6/1620,(l2.offsetTop-16-vh*.46)/810),x=(W-(1964+1810)*s)/2;L={s,x1:x-80*s,y1:vh*.46+810*s,x2:x+1900*s,y2:vh*.46+810*s}}
  const e=L.s;at(N.jan,{x:0,y:L.y1-1880*e,width:W,height:1880*e+(e*110)});
  y0={a:sA.offsetTop,ah:sA.offsetHeight,c:sC.offsetTop,ch:sC.offsetHeight,mod:$('#modulos').offsetTop,cartas:$$('.carta').map((e,i)=>$('#operacao').offsetTop+i*e.offsetHeight),rel:$('#relatos').offsetTop,of:$('#oferta').offsetTop,duv:$('#duvidas').offsetTop,fim:$('#fim').offsetTop};pinta()}
const tr=(e,x,y,s)=>e.setAttribute('transform',`translate(${x} ${y}) scale(${s})`);
let ult='';
function pinta(){const y=scrollY;
  // abertura recolhe
  if(y<y0.c){const p=cl(y/(y0.ah-vh)),q=sm(.15,1,p);fA.style.clipPath=q?`inset(${q*9}% ${q*(W<900?6:11)}% ${q*24}% round ${q*26}px)`:'';const o=1-sm(.12,.42,p);tA.style.transform=`translateY(${-p*vh*.12}px)`;tA.style.opacity=o;tA.style.visibility=o?'':'hidden'}
  const p=(y-y0.c)/(y0.ch-vh);
  if(p>-1.2&&p<1.3){const g=sm(.14,.3,p),passo=L.s*2350,z=sm(.52,.74,p);
    tr(N.real,L.x1,L.y1-g*passo,L.s);
    const f=mix(1,W<900?11:16,z*z*z),s=L.s*f*(vh>W?Math.max(1,vh/W*.62):1),sf=mix(L.s,Math.max(W/230,vh/640),Math.pow(z,2.6));
    // zoom com centro na haste do €
    const ax=L.x1+400*L.s,ay=L.y1-800*L.s,k=sm(0,.75,z),cx=mix(ax,W/2,k),cy=mix(ay,vh/2,k);
    tr(N.euro,cx-400*sf,cy+800*sf+(1-g)*passo,sf);tr(N.furo,cx-400*sf,cy+800*sf,sf);
    tr(N.n,L.x2+(cx-ax)-(400-(L.x2-L.x1)/L.s)*0+(sf/L.s-1)*(L.x2-ax),L.y2+(cy-ay)+(sf/L.s-1)*(L.y2-ay),sf);
    N.mare.setAttribute('y',vh*(1-sm(.12,.32,p)));
    const abre=z>0;N.chao.style.display=N.mare.style.display=abre?'none':'';N.furo.style.display=abre?'':'none';
    const op=1-sm(.04,.26,z);N.euro.style.opacity=op;N.euro.style.display=op?'':'none';N.real.style.display=abre?'none':'';N.n.style.opacity=1-sm(.5,.8,z);N.jan.setAttribute('height',abre?vh*3:1990*L.s);N.jan.setAttribute('y',abre?-vh:L.y1-1880*L.s);
    num.style.display=p>.745?'none':'';
    l1.classList.toggle('on',p>-.12&&p<.13);l2.classList.toggle('on',p>.29&&p<.53);fi.classList.toggle('on',p>.73);
    const n=String(Math.round(27+133*cl((p-.27)/.12)));if(n!==ult)conta.textContent=ult=n}
  B.classList.toggle('andou',y>vh*.7);
  const t=y+44;let c=-1;y0.cartas.forEach((o,i)=>{if(y>=o-44)c=i});
  B.classList.toggle('claro',t>y0.rel&&t<y0.of||t<y0.mod&&(c===1||c===2));
  B.classList.toggle('semlogo',y>y0.mod-90&&y<y0.fim-90);
  B.classList.toggle('rubro',p>.2&&p<.66||y>y0.c+y0.ch-vh*.2&&y<y0.c+y0.ch+vh*.85);
  B.classList.toggle('compra',y+vh>y0.of+vh*.9&&y<y0.duv-vh*.3||y>y0.fim-vh*.4)}
let ped=false;addEventListener('scroll',()=>{if(!ped){ped=true;requestAnimationFrame(()=>{ped=false;pinta()})}},{passive:true});
let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw||innerWidth>899){lw=innerWidth;const l=lado();if(l!==atual){atual=l;filmes.forEach(f=>{if(f.n){poe(f);toca(f)}})}mede()}});
new ResizeObserver(mede).observe($('main'));document.fonts.ready.then(mede);mede();

// legenda gigante sincronizada com a fala
const FALA=[[0,'Hoje tem'],[.4,'Muse'],[1.4,'Claude'],[2.4,'Grok'],[3.2,'ChatGPT'],[4.6,'IAs que'],[5.4,'trabalham'],[6.3,'pela gente']];let fk=-1;
const diz=()=>{const t=vIA.currentTime;let k=0;FALA.forEach((f,i)=>{if(t>=f[0])k=i});if(k!==fk){fk=k;const s=document.createElement('span');s.textContent=FALA[k][1];grita.replaceChildren(s)}};diz();vIA.addEventListener('timeupdate',diz);
})();
