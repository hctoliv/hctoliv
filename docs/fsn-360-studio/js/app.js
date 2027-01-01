(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],js=document.documentElement.classList.contains('js'),C=JSON.parse($('#cfg').textContent),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
['gesturestart','dblclick'].forEach(e=>document.addEventListener(e,x=>x.preventDefault()));
/* menu */
const mn=$('#menu'),ab=$('.abre'),fm=v=>{mn.hidden=!v;ab.setAttribute('aria-expanded',v);document.body.classList.toggle('aberto',v);document.body.style.overflow=v?'hidden':''};
ab.onclick=()=>fm(mn.hidden);mn.addEventListener('click',e=>e.target.closest('a')&&fm(false));addEventListener('keydown',e=>e.key==='Escape'&&fm(false));addEventListener('resize',()=>innerWidth>1180&&!mn.hidden&&fm(false));

/* a figura da marca: três laços, três países. Nada roda sem parar: o JS só define a posição e o CSS anima */
{const sec=$('.giro'),pal=$('.palco'),fig=$('.fig'),fl=$('.flor'),lb=$$('.lobo',fl),im=$$('.ft img',fl),cs=$$('.cena',pal),pin=$('.pinos'),pb=$$('button',pin),rl=$('.role');let k=-1,B=0;
const mede=()=>{const W=pal.clientWidth,H=pal.clientHeight,mob=innerWidth<=860,el=cs[Math.max(k,0)];let z=js?(mob?el.offsetTop-4:H):fig.clientHeight,L,cx,cy,r,f=1;
 if(!js){L=Math.min(W*.46,z*.5);cx=fig.clientWidth/2;cy=z*.58;r=0}
 else if(k<1){r=-120;if(mob){L=Math.min((z-12)/1.8,W*.5);cx=W*.5;cy=8+L*1.03+(z-12-L*1.8)/2}else{L=Math.min(H*.53,W*.27);cx=W*.715;cy=H*.5+L*.2}}
 else{r=120-120*k;if(mob){L=Math.min(W*1.02,(z-14)/.74);cx=W/2-L*.5;cy=z*.5+L*.14;r+=78}else{L=Math.min(H*.93,W*.62);cx=W*.74;cy=H*.985}}
 const nb=js?Math.round(mob?W*1.02:Math.min(H*.93,W*.62)):Math.round(L);if(nb!==B){B=nb;fl.style.setProperty('--b',B+'px')}
 if(js)fig.style.height=mob?z+'px':'';
 fl.style.transform=`translate3d(${cx}px,${cy}px,0) rotate(${r}deg) scale(${L/B})`;
 lb.forEach((l,i)=>{l.style.opacity=js&&k>0?(i===k-1?1:0):1;im[i].style.transform=`rotate(${-r-120*i}deg)`})};
const troca=()=>{const n=js?Math.round(cl((68-sec.getBoundingClientRect().top)/(sec.offsetHeight-pal.offsetHeight))*3):0;if(n===k)return;k=n;
 if(js){cs.forEach((c,i)=>c.classList.toggle('on',i===k));pin.classList.toggle('on',k>0);rl.classList.toggle('nao',k>0);pb.forEach((b,i)=>b.classList.toggle('at',i===k-1))}mede()};
troca();requestAnimationFrame(()=>requestAnimationFrame(()=>fl.classList.add('vivo')));
let lw=innerWidth,lh=innerHeight;addEventListener('resize',()=>{if(innerWidth!==lw||Math.abs(innerHeight-lh)>90){lw=innerWidth;lh=innerHeight;mede()}});document.fonts&&document.fonts.ready.then(mede);
if(js){let es=0;addEventListener('scroll',()=>{if(!es){es=1;requestAnimationFrame(()=>{es=0;troca()})}},{passive:true});
 const zp=$('.zap');new IntersectionObserver(e=>zp.classList.toggle('nao',e[e.length-1].isIntersecting),{rootMargin:'-40% 0px'}).observe(sec);
 const ir=n=>scrollTo({top:sec.offsetTop-68+(sec.offsetHeight-pal.offsetHeight)*n/3,behavior:'smooth'});
 pb.forEach(b=>b.onclick=()=>ir(+b.dataset.k));$$('a[href="#destinos"]').forEach(a=>a.onclick=e=>{e.preventDefault();ir(1)})}}

/* cinco etapas, 72 graus cada */
{const li=$$('.roda li'),an=$('.dial .an'),b=$('.dial b');let at=-1;const f=()=>{const y=innerHeight*.52;let n=0;li.forEach((l,i)=>{if(l.getBoundingClientRect().top<y)n=i});if(n===at)return;at=n;li.forEach((l,i)=>l.classList.toggle('at',i===n));an.style.strokeDasharray=`${72*(n+1)} 360`;b.textContent=72*(n+1)+'°'};addEventListener('scroll',f,{passive:true});f()}

/* calculadora */
{const i=$('#al'),o=$('.calc output'),eu=v=>{const n=v.toLocaleString(C.l==='en'?'en-US':'de-DE');return C.l==='es'?n+' €':C.l==='en'?'€'+n:'€ '+n},f=()=>{const v=+i.value;o.textContent=eu(v);$$('.paises article').forEach(a=>{$('.mi',a).textContent=eu(v*a.dataset.min);$('.ma',a).textContent=eu(v*a.dataset.max)})};i.addEventListener('input',f);f()}

/* plano para o WhatsApp */
{const F=$('.plano form'),n=$('.carta input'),m=$('.msg'),b=$('.carta .bt'),f=()=>{const d=new FormData(F),no=n.value.trim(),L=[(no?`${C.m[0]} ${no}.`:C.m[1])+' '+C.m[2],`${C.m[3]}: ${d.get('d')}`,`${C.m[4]}: ${d.get('q')}`,`${C.m[5]}: ${d.get('c')}`],i=d.getAll('i');if(i.length)L.push(`${C.m[6]}: ${i.join(', ')}`);const t=L.join('\n');m.textContent=t;b.href=`https://wa.me/${C.w}?text=${encodeURIComponent(t)}`};F.addEventListener('change',f);F.addEventListener('submit',e=>e.preventDefault());n.addEventListener('input',f);f()}
})();
