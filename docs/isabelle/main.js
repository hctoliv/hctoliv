(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches,mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
const EMAIL='is4belle44@gmail.com',lim=(v,a,b)=>Math.min(b,Math.max(a,v));
document.addEventListener('gesturestart',e=>e.preventDefault());

// contador da abertura, até o frame 44
if(!calmo){const c=$('[data-conta]'),t0=performance.now();(function f(t){const p=lim((t-t0)/1450,0,1);c.textContent=String(Math.round(p*44)).padStart(2,'0');p<1&&requestAnimationFrame(f)})(t0)}

let lenis;if(mouse&&!calmo&&window.Lenis){lenis=new Lenis({lerp:.11,anchors:true});(function r(t){lenis.raf(t);requestAnimationFrame(r)})(0)}

// vídeos só rodam na tela
const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;e.isIntersecting&&!calmo?v.play().catch(()=>{}):v.pause()}));
$$('video').forEach(v=>{if(calmo)v.removeAttribute('autoplay');vio.observe(v)});
// no celular a abertura troca de take
const canais=$$('.canal');let k=1;
if(!calmo)setInterval(()=>{if(innerWidth>820||scrollY>innerHeight||document.hidden)return;canais[k].classList.remove('is-on');k=(k+1)%3;canais[k].classList.add('is-on')},3400);

// palavras que acendem
const mp=$('[data-palavras]');const sep=n=>{[...n.childNodes].forEach(x=>{if(x.nodeType===3){const f=document.createDocumentFragment();x.textContent.split(/(\s+)/).forEach(p=>{if(!p.trim()){f.append(p);return}const s=document.createElement('span');s.className='w';s.textContent=p;f.append(s)});x.replaceWith(f)}else sep(x)})};sep(mp);
const ws=$$('.w',mp);

// tira de filme presa na rolagem
const jobs=$('.jobs'),jan=$('.jobs__janela'),tira=$('.tira'),barra=$('.jobs__barra i');let curso=0,larg=0;
function mede(){const w=innerWidth;const pode=!calmo&&innerHeight>=560;jobs.classList.toggle('preso',pode);if(pode){curso=Math.max(0,tira.offsetWidth-w);jobs.style.height=curso+$('.jobs__palco').offsetHeight+'px';jan.scrollLeft=0}else{jobs.style.height='';tira.style.transform='';curso=0}larg=w}
const fichas=$$('.ficha'),topo=$('.topo'),giros=$$('[data-gira]');let ant=0;
function rola(){const y=scrollY,h=innerHeight;
 topo.classList.toggle('some',y>ant&&y>h*.7);topo.classList.toggle('solido',y>h*.8);if(Math.abs(y-ant)>3)ant=y;
 if(calmo)return;
 const m=mp.getBoundingClientRect(),q=lim((h*.82-m.top)/(m.height+h*.25),0,1)*ws.length;ws.forEach((w,i)=>w.classList.toggle('on',i<q));
 if(curso){const p=lim(-jobs.getBoundingClientRect().top/curso,0,1);tira.style.transform=`translate3d(${-p*curso}px,0,0)`;barra.style.transform=`scaleX(${p})`}
 fichas.forEach((f,i)=>{const n=fichas[i+1];if(!n)return;const a=f.getBoundingClientRect(),b=n.getBoundingClientRect(),p=lim(1-(b.top-a.top)/a.height,0,1);f.firstElementChild.style.transform=`scale(${1-p*.07}) rotate(${(i%2?1:-1)*p*1.6}deg)`});
 giros.forEach(g=>{const r=g.getBoundingClientRect(),p=(r.top+r.height/2-h/2)/h;g.style.transform=`translateY(${p*g.dataset.gira*9}px) rotate(${p*g.dataset.gira*2-g.dataset.gira*.9}deg)`})}
let tick;addEventListener('scroll',()=>{tick||(tick=requestAnimationFrame(()=>{tick=0;rola()}))},{passive:true});
addEventListener('resize',()=>{if(innerWidth!==larg||mouse){mede();rola()}});
addEventListener('load',()=>{mede();rola()});document.fonts&&document.fonts.ready.then(()=>{mede();rola()});mede();rola();
// teclado: traz o frame focado para a tela
tira.addEventListener('focusin',e=>{if(!curso||!e.target.matches(':focus-visible'))return;jan.scrollLeft=0;$('.jobs__palco').scrollLeft=0;const x=e.target.closest('li').offsetLeft;scrollTo({top:jobs.offsetTop+lim(x-60,0,curso)})});

// camisa 3D: gira com a rolagem e com o dedo
const cs=$('.cam'),cv=$('.cam__3d'),cts=$$('.cam__t'),cg=$$('.cam__g');let c3,mao=0,alvoMao=0,noPalco=false,passo=0;
const K=[[0,-.5,.05,1,0,0],[.2,.28,.03,1,0,0],[.36,.34,.05,2.35,-.2,-.215],[.52,.12,.05,2.35,-.2,-.215],[.7,Math.PI,.04,1,0,0],[.9,Math.PI+.22,.04,1.02,0,0],[1,Math.PI+.5,.04,1,0,0]];
const suave=q=>q*q*(3-2*q),quadro=p=>{let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const a=K[i],b=K[i+1],q=suave(lim((p-a[0])/(b[0]-a[0]),0,1));return a.map((v,n)=>v+(b[n]-v)*q)};
const progCam=()=>{const r=cs.getBoundingClientRect();return lim(-r.top/Math.max(1,r.height-innerHeight),0,1)};
function fase(){const p=progCam(),f=calmo?0:p<.24?0:p<.58?1:2;if(f!==passo){passo=f;alvoMao=0;cts.forEach((t,i)=>t.classList.toggle('is-on',i===f))}cg[0].style.visibility=p<.6?'visible':'hidden';cg[1].style.visibility=p<.6?'hidden':'visible';if(!calmo)cg.forEach((g,i)=>[...g.children].forEach((s,n)=>s.style.transform=`translateX(${(n?1:-1)*(i?(p-.8):(p-.1))*14}vw)`))}
addEventListener('scroll',fase,{passive:true});fase();
let pc=0;function giraCam(t){if(!noPalco)return;const p=calmo?.12:progCam();pc+=(p-pc)*.14;mao+=(alvoMao-mao)*.12;const[,g,i,z,x,y]=quadro(pc),cel=innerWidth<=820;
 c3.pinta(calmo?0:t/1000,{giro:g+mao+(calmo?0:Math.sin(t/1900)*.05),incl:i,zoom:cel?(z>1.1?1+(z-1)*.72:z*1.14):z,x:cel?0:x,y:y+(cel?.055:0)});requestAnimationFrame(giraCam)}
new IntersectionObserver(async(e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();try{const m=await import('./m/camisa3d.js');c3=await m.monta(cv,'m/',innerWidth<=820||matchMedia('(pointer:coarse)').matches);cs.classList.add('viva');
 new IntersectionObserver(q=>{const a=noPalco;noPalco=q[0].isIntersecting;if(noPalco&&!a){pc=calmo?.12:progCam();requestAnimationFrame(giraCam)}}).observe(cs);
 new ResizeObserver(()=>c3.mede()).observe(cv);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();noPalco=false;cs.classList.remove('viva')});
 let x0=null;cv.addEventListener('pointerdown',e=>{x0=e.clientX;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(x0===null)return;alvoMao+=(e.clientX-x0)/innerWidth*(innerWidth<821?5:7);x0=e.clientX});['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>x0=null))
 }catch(x){console.warn('camisa em foto',x)}},{rootMargin:'1200px 0px'}).observe(cs);

// folha de contato
const frs=$$('.fr'),esc=[],sel=$('.sel'),slot=$('[data-escolhidos]');
let visivel=false,noForm=false;
const barraSel=()=>sel.classList.toggle('on',esc.length>0&&visivel&&!noForm);
new IntersectionObserver(e=>{visivel=e[0].isIntersecting;barraSel()},{rootMargin:'-25% 0px -10%'}).observe($('.folha'));
new IntersectionObserver(e=>{noForm=e[0].isIntersecting;barraSel()}).observe($('.casting'));
function pinta(){$$('[data-total]').forEach(e=>e.textContent=esc.length);$('[data-seltxt]').textContent=esc.length===1?'frame circulado':'frames circulados';
 slot.textContent='';if(!esc.length){const a=document.createElement('a');a.href='#folha';a.textContent='circule os frames na folha de contato';slot.append(a)}
 const max=esc.length>8?7:8;esc.slice(0,max).forEach(f=>{const i=new Image;i.src=`img/${f.dataset.img}-p.webp`;i.alt=`Frame ${f.dataset.n}, ${f.dataset.t}`;slot.append(i)});
 if(esc.length>max){const u=document.createElement('u');u.textContent='+'+(esc.length-max);slot.append(u)}barraSel()}
frs.forEach(f=>f.addEventListener('click',()=>{const i=esc.indexOf(f);i<0?esc.push(f):esc.splice(i,1);f.setAttribute('aria-pressed',i<0);pinta()}));pinta();
if(mouse){const l=$('.lupa'),li=l.firstElementChild,cont=$('.contato');let at;
 cont.addEventListener('pointermove',e=>{const f=e.target.closest('.fr__img')||e.target.closest('.fr')?.querySelector('.fr__img');if(!f){l.classList.remove('on');return}
  const r=f.getBoundingClientRect(),n=f.parentNode.dataset.img,z=2.1;if(at!==n){at=n;li.style.backgroundImage=`url(img/${n+(/^(cachos|capuz|perola)$/.test(n)?'-p':'')}.webp)`}
  const im=f.querySelector('img'),nw=im.naturalWidth||4,nh=im.naturalHeight||5,s=Math.max(r.width/nw,r.height/nh)*z,w=nw*s,h=nh*s;
  const x=(e.clientX-r.left)*z+(w-r.width*z)/2,y=(e.clientY-r.top)*z+(h-r.height*z)/2;
  li.style.backgroundSize=`${w}px ${h}px`;li.style.backgroundPosition=`${116-x}px ${116-y}px`;l.style.transform=`translate(${e.clientX+(e.clientX>innerWidth-300?-150:150)}px,${e.clientY-60}px)`;l.classList.add('on')});
 cont.addEventListener('pointerleave',()=>l.classList.remove('on'));addEventListener('scroll',()=>l.classList.remove('on'),{passive:true})}

// pedido
const form=$('form'),av=$('.aviso'),d=new Date,num='44-'+String(d.getDate()).padStart(2,'0')+String(d.getMonth()+1).padStart(2,'0');
$('[data-num]').textContent='nº '+num;
$('[data-cod]').innerHTML=[...'ISABELLE44SP'+num].map((c,i)=>{const n=c.charCodeAt(0);return`<i style="width:${1+n%4}px;margin-right:${1+(n>>2)%3}px"></i>`}).join('');
const val=n=>form.elements[n].value.trim();
form.addEventListener('input',e=>{$('[data-o=marca]').textContent=val('marca')||'sua marca';$('[data-o=tipo]').textContent=val('tipo');$('[data-o=data]').textContent=val('data')||'a combinar';e.target.closest('.cp')?.classList.remove('erro')});
const texto=()=>[`Oi, Isabelle! Aqui é ${val('nome')?val('nome')+', da ':'da '}${val('marca')}.`,'',`Trabalho: ${val('tipo')}`,`Data e cidade: ${val('data')||'a combinar'}`,esc.length?`Frames que circulamos: ${esc.map(f=>`${f.dataset.n} (${f.dataset.t})`).join(', ')}`:'',val('ideia')?`Ideia: ${val('ideia')}`:''].filter((l,i)=>l||i===1).join('\n');
const falta=()=>{if(val('marca'))return false;const i=form.elements.marca;i.closest('.cp').classList.add('erro');av.textContent='Falta o nome da marca.';i.focus();return true};
const copia=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0;font-size:16px';document.body.append(a);a.select();let o=false;try{o=document.execCommand('copy')}catch{}a.remove();return o}};
form.addEventListener('submit',e=>{e.preventDefault();if(falta())return;location.href=`mailto:${EMAIL}?subject=${encodeURIComponent(`Casting ${num}: ${val('marca')}`)}&body=${encodeURIComponent(texto())}`;av.textContent='Pedido aberto no seu e-mail. Se não abriu, use a DM.'});
$('[data-dm]').addEventListener('click',e=>{if(falta()){e.preventDefault();return}copia(texto()).then(o=>av.textContent=o?'Pedido copiado. Cole na DM dela.':'A DM abriu. Escreva o pedido por lá.')});
$('[data-copia]').addEventListener('click',async e=>{const b=$('b',e.currentTarget);const o=await copia(EMAIL);b.textContent=o?'copiado':'selecione';setTimeout(()=>b.textContent='copiar',2000)});
})();
