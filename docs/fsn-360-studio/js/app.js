(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],js=document.documentElement.classList.contains('js'),C=JSON.parse($('#cfg').textContent),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
['gesturestart','dblclick'].forEach(e=>document.addEventListener(e,x=>x.preventDefault()));
/* menu */
const mn=$('#menu'),ab=$('.abre'),fm=v=>{mn.hidden=!v;ab.setAttribute('aria-expanded',v);document.body.classList.toggle('aberto',v);document.body.style.overflow=v?'hidden':''};
ab.onclick=()=>fm(mn.hidden);mn.addEventListener('click',e=>e.target.closest('a')&&fm(false));addEventListener('keydown',e=>e.key==='Escape'&&fm(false));addEventListener('resize',()=>innerWidth>1180&&!mn.hidden&&fm(false));

/* a figura da marca: três laços, três países. Uma volta completa = 360 graus */
{const sec=$('.giro'),pal=$('.palco'),fig=$('.fig'),cv=$('canvas',fig),x=cv.getContext('2d'),lb=$$('.lobo',fig),cs=$$('.cena',pal),pin=$('.pinos'),pb=$$('button',pin),rl=$('.role');
let W,H,k=-1,alvo,s=null,vis=true,raf=0,t0=performance.now(),base;
const calc=()=>{const mob=innerWidth<=860;if(!js){const L=Math.min(W*.46,H*.5);return{cx:W/2,cy:H*.58,L,r:0,f:1}}
 const el=cs[k],top=el.offsetTop,hh=el.offsetHeight;
 const z=mob?top-6:H,mk=mob?`linear-gradient(#000 ${z-22}px,transparent ${z+2}px)`:'';fig.style.webkitMaskImage=mk;fig.style.maskImage=mk;
 if(k===0){if(mob){const L=Math.min((z-12)/1.8,W*.5);return{cx:W*.5,cy:8+L*1.03+(z-12-L*1.8)/2,L,r:-120,f:1}}
  const L=Math.min(H*.53,W*.27);return{cx:W*.715,cy:H*.5+L*.2,L,r:-120,f:1}}
 const r=120-120*k;
 /* celular: o laço do país deita e ocupa a largura da tela, acima do texto */
 if(mob){const L=Math.min(W*1.02,(z-14)/.74);return{cx:W/2-L*.5,cy:z*.5+L*.14,L,r:r+78,f:0}}
 const L=Math.min(H*.93,W*.62);return{cx:W*.74,cy:H*.985,L,r,f:0}};
const mede=()=>{W=fig.clientWidth;H=fig.clientHeight;const d=Math.min(devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);base=Math.max(120,Math.ceil(Math.min(H,1000)*.8));lb.forEach(l=>{l.style.width=base*.66+'px';l.style.height=base+'px';const i=l.firstElementChild;i.style.width=i.style.height=base+'px'});if(k>=0){alvo=calc();if(!s)s={...alvo}}};
const pinta=now=>{const nasc=js?cl((now-t0)/1500):1,ease=1-Math.pow(1-nasc,3),sopro=js?Math.sin(now/2600)*.035:0;
 x.clearRect(0,0,W,H);
 lb.forEach((l,i)=>{const at=js&&k>0&&i===k-1,g=-90+120*i+s.r,a=g*Math.PI/180,L=s.L,al=at?1:s.f;
  const ph=L*.86*ease,d=L*.53,px=s.cx+Math.cos(a)*d,py=s.cy+Math.sin(a)*d;
  l.style.opacity=al;l.style.transform=`translate(${px-base*.33}px,${py-base/2}px) rotate(${g+90}deg) scale(${ph/base})`;
  l.firstElementChild.style.transform=`translate(-50%,-50%) rotate(${-g-90}deg)`;
  const N=17;for(let n=0;n<N;n++){const q=n/(N-1),tw=(1-q)*.5*(1+sopro*4),b=L*(.07+.275*q+sopro*.4)*ease,A=L*(.5+.03*q)*ease,an=a-tw,c=L*.5;
   x.beginPath();x.ellipse(s.cx+Math.cos(an)*c,s.cy+Math.sin(an)*c,A,Math.max(b,1),an,0,7);x.strokeStyle=`hsl(${40+q*3} ${92}% ${34+q*20}%)`;x.globalAlpha=(at?.85:innerWidth<=860?.85*s.f:.2+.65*s.f);x.lineWidth=n===N-1?2.2:1.15;x.stroke()}});
 x.globalAlpha=1};
const quadro=now=>{raf=0;if(!vis||document.hidden||!cv.isConnected)return;let mexe=false;for(const c in alvo){const dv=alvo[c]-s[c];if(Math.abs(dv)>.01){s[c]+=dv*.085;mexe=true}else s[c]=alvo[c]}pinta(now);raf=requestAnimationFrame(quadro)};
const vai=()=>{if(!raf)raf=requestAnimationFrame(quadro)};
const troca=()=>{const r=sec.getBoundingClientRect(),h=sec.offsetHeight-pal.offsetHeight,n=js?Math.round(cl((68-r.top)/h)*3):0;if(n===k)return;k=n;if(js){cs.forEach((c,i)=>{c.classList.toggle('on',i===k)});pin.classList.toggle('on',k>0);rl.classList.toggle('nao',k>0);pb.forEach((b,i)=>b.classList.toggle('at',i===k-1))}alvo=calc();if(!s)s={...alvo}};
mede();troca();mede();
if(js){vai();addEventListener('scroll',troca,{passive:true});let lw=innerWidth,lh=innerHeight;addEventListener('resize',()=>{if(innerWidth!==lw||Math.abs(innerHeight-lh)>90){lw=innerWidth;lh=innerHeight;mede();troca()}});
 new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;if(vis)vai()}).observe(pal);document.addEventListener('visibilitychange',vai);document.fonts&&document.fonts.ready.then(()=>{mede()});
 const zp=$('.zap');new IntersectionObserver(e=>zp.classList.toggle('nao',e[e.length-1].isIntersecting),{rootMargin:'-40% 0px'}).observe(sec);
 const ir=n=>scrollTo({top:sec.offsetTop-68+(sec.offsetHeight-pal.offsetHeight)*n/3,behavior:'smooth'});
 pb.forEach(b=>b.onclick=()=>ir(+b.dataset.k));$$('a[href="#destinos"]').forEach(a=>a.onclick=e=>{e.preventDefault();ir(1)})
}else{pinta(0);addEventListener('resize',()=>{mede();s=calc();pinta(0)})}}

/* cinco etapas, 72 graus cada */
{const li=$$('.roda li'),an=$('.dial .an'),b=$('.dial b');let at=-1;const f=()=>{const y=innerHeight*.52;let n=0;li.forEach((l,i)=>{if(l.getBoundingClientRect().top<y)n=i});if(n===at)return;at=n;li.forEach((l,i)=>l.classList.toggle('at',i===n));an.style.strokeDasharray=`${72*(n+1)} 360`;b.textContent=72*(n+1)+'°'};addEventListener('scroll',f,{passive:true});f()}

/* calculadora */
{const i=$('#al'),o=$('.calc output'),eu=v=>{const n=v.toLocaleString(C.l==='en'?'en-US':'de-DE');return C.l==='es'?n+' €':C.l==='en'?'€'+n:'€ '+n},f=()=>{const v=+i.value;o.textContent=eu(v);$$('.paises article').forEach(a=>{$('.mi',a).textContent=eu(v*a.dataset.min);$('.ma',a).textContent=eu(v*a.dataset.max)})};i.addEventListener('input',f);f()}

/* plano para o WhatsApp */
{const F=$('.plano form'),n=$('.carta input'),m=$('.msg'),b=$('.carta .bt'),f=()=>{const d=new FormData(F),no=n.value.trim(),L=[(no?`${C.m[0]} ${no}.`:C.m[1])+' '+C.m[2],`${C.m[3]}: ${d.get('d')}`,`${C.m[4]}: ${d.get('q')}`,`${C.m[5]}: ${d.get('c')}`],i=d.getAll('i');if(i.length)L.push(`${C.m[6]}: ${i.join(', ')}`);const t=L.join('\n');m.textContent=t;b.href=`https://wa.me/${C.w}?text=${encodeURIComponent(t)}`};F.addEventListener('change',f);F.addEventListener('submit',e=>e.preventDefault());n.addEventListener('input',f);f()}
})();
