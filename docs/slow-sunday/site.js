{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],S=window.S;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* sem zoom no celular */
for(const e of ['gesturestart','gesturechange'])document.addEventListener(e,x=>x.preventDefault());

/* vidro da abertura */
const win=$('#win'),cv=$('#cv'),cx=cv.getContext('2d'),sp=$('#sp'),hint=$('#hint'),again=$('#again');
let W=0,H=0,last=null,cells=new Set(),auto=0,done=false,soap=new Image(),touched=false;
const GX=18,GY=14;
function lay(){
  const r=win.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;
  cx.setTransform(d,0,0,d,0,0);cx.globalCompositeOperation='source-over';
  const k=Math.max(W/soap.width,H/soap.height),w=soap.width*k,h=soap.height*k;
  cx.drawImage(soap,(W-w)*.45,(H-h)*.5,w,h);cells.clear();last=null;
}
const size=()=>Math.max(64,Math.min(W,H)*.2);
function move(x,y){sp.style.transform=`translate(${x}px,${y}px) rotate(${(x/W-.5)*-16}deg)`}
function wipe(x,y){
  move(x,y);const a=last||{x:x-1,y},s=size();last={x,y};if(done)return;
  cx.globalCompositeOperation='destination-out';cx.lineCap='round';
  for(const [w,o] of [[1.25,.25],[1.1,.4],[.92,1]]){cx.lineWidth=s*w;cx.strokeStyle=`rgba(0,0,0,${o})`;cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(x,y);cx.stroke()}
  const n=Math.max(1,Math.ceil(Math.hypot(x-a.x,y-a.y)/20)),rr=s*.5;
  for(let i=0;i<=n;i++){const px=a.x+(x-a.x)*i/n,py=a.y+(y-a.y)*i/n;
    for(let gx=0;gx<GX;gx++)for(let gy=0;gy<GY;gy++)if(Math.hypot((gx+.5)/GX*W-px,(gy+.5)/GY*H-py)<rr)cells.add(gx*99+gy)}
  if(touched&&cells.size>GX*GY*.66){done=true;win.classList.add('done');hint.textContent=S.cl;again.hidden=false}
}
function demo(){
  const P=[[.1,.86],[.3,.68],[.46,.8],[.62,.66],[.8,.78]],t0=performance.now(),id=++auto;
  const step=t=>{if(id!==auto)return;const u=cl((t-t0)/1700),v=u*(P.length-1),i=Math.min(P.length-2,Math.floor(v)),f=(1-Math.cos((v-i)*Math.PI))/2;
    wipe((P[i][0]+(P[i+1][0]-P[i][0])*f)*W,(P[i][1]+(P[i+1][1]-P[i][1])*f)*H);if(u<1)requestAnimationFrame(step);else last=null};
  requestAnimationFrame(step);
}
function start(){done=false;touched=false;win.classList.remove('done');again.hidden=true;hint.textContent=S.hint;lay();if(calm)move(W*.72,H*.7);else demo()}
const at=e=>{const r=win.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
win.addEventListener('pointerdown',e=>{if(e.target===again)return;auto++;touched=true;last=null;wipe(...at(e))});
win.addEventListener('pointermove',e=>{if(e.target===again)return;if(e.pointerType==='mouse'||e.pressure>0||e.buttons){if(!touched){auto++;touched=true;last=null}wipe(...at(e))}});
for(const t of ['pointerleave','pointerup','pointercancel'])win.addEventListener(t,()=>last=null);
again.onclick=start;
soap.onload=start;soap.src=$('#win img').src.replace(/index\.html.*$/,'').replace('hero-w.webp','')+(innerWidth<=760?'hero-t-soap.webp':'hero-w-soap.webp');
let ow=innerWidth;addEventListener('resize',()=>{if(innerWidth!==ow&&soap.complete){ow=innerWidth;start()}});

/* casa sendo limpa na rolagem */
const rooms=$('#rooms'),rs=$$('.room'),dots=$$('.dots li'),bar=$('#bar'),q=$('#quote'),hero=$('.hero');
let tick=false;
function frame(){tick=false;
  const r=rooms.getBoundingClientRect(),vh=innerHeight,t=cl(-r.top/(r.height-vh))*rs.length;
  if(r.top<vh*1.2&&r.bottom>-vh*.2)rs.forEach((el,i)=>{
    const inn=i?cl((i-t)/.2):0,p=cl((t-i-.02)/.62);
    el.style.setProperty('--in',inn);el.style.setProperty('--p',p*1.06);el.style.visibility=inn>=1||t>i+1.05?'hidden':'';
    $$('li',el).forEach((li,k)=>li.classList.toggle('on',p>(k+1)/4.4));
    dots[i].classList.toggle('on',t>=i&&(t<i+1||i===rs.length-1));
  });
  const a=q.getBoundingClientRect(),z=$('.end').getBoundingClientRect();bar.classList.toggle('up',hero.getBoundingClientRect().bottom<60&&r.bottom<vh*.9&&!(a.top<vh*.8&&a.bottom>vh*.3)&&z.top>vh*.6);
}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});addEventListener('resize',frame);

/* serviços */
const tabs=$$('[role=tab]'),f=$('#f');
function pick(k,sync=true){tabs.forEach((b,i)=>{b.setAttribute('aria-selected',i===k);b.tabIndex=i===k?0:-1});let n=0;
  $$('.inc li').forEach(li=>{const y=li.dataset.m[k]==='1';li.classList.toggle('on',y);n+=y});
  $('#cnt').textContent=n;$('#svd').textContent=S.sv[k][1];$('#inc').setAttribute('aria-labelledby',tabs[k].id);if(k===2)f.freq[3].checked=true;if(sync){f.service[k].checked=true;msg()}}
tabs.forEach((b,i)=>{b.onclick=()=>pick(i);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const j=(i+d+3)%3;pick(j);tabs[j].focus()}}});

/* antes e depois */
$$('.fr').forEach(el=>$('input',el).addEventListener('input',e=>el.style.setProperty('--x',e.target.value+'%')));

/* região */
function town(t,sync=true){$$('.tw').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));$$('.map [data-t]').forEach(p=>p.classList.toggle('on',p.dataset.t===t));
  if($$('.tw').some(b=>b.dataset.t===t))$('#got span').textContent=S.go.replace('{t}',t);if(sync){$('#town').value=t;msg()}}
$$('.tw,.map .s').forEach(b=>b.addEventListener('click',()=>town(b.dataset.t)));

/* orçamento */
const N=i=>+$('#'+i).textContent,pl=(n,w)=>n+' '+w[n===1?0:1];
function text(){const L=[S.hi,'',f.service.value+', '+f.freq.value.toLowerCase(),S.home+': '+pl(N('bed'),S.bed)+', '+pl(N('bath'),S.bath)];
  const x=$$('[name=extra]:checked').map(e=>e.value);if(x.length)L.push(S.ext+': '+x.join(', '));if($('#pets').checked)L.push(S.pets);
  if($('#town').value)L.push(S.town+': '+$('#town').value);if($('#note').value.trim())L.push(S.note+': '+$('#note').value.trim());if($('#name').value.trim())L.push(S.name+': '+$('#name').value.trim());return L.join('\n')}
function msg(){$('#msg').textContent=text()}
$$('.stp button').forEach(b=>b.onclick=()=>{const o=$('#'+b.dataset.f);o.textContent=cl(+o.textContent+ +b.dataset.d,+o.dataset.min,9);msg()});
f.addEventListener('input',e=>{if(e.target.name==='service')pick([...f.service].indexOf(e.target),false);if(e.target.id==='town')town(e.target.value,false);if(e.target.id==='name')$('#ne').textContent='';msg()});

/* demonstração: nada é enviado */
const dg=$('#dg');
function show(k,m){$('#dgt').textContent=S[k+'T'];$('#dgp').textContent=S[k+'P'];$('#dgm').textContent=k==='tel'?'':m;$('#dgn').textContent=k==='tel'?window.TEL:'';dg.showModal()}
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.go,S.hello)));
const send=k=>{if(!$('#name').value.trim()){$('#ne').textContent=S.nameErr;$('#name').focus();return}show(k,text())};
f.addEventListener('submit',e=>{e.preventDefault();send('wa')});$('#sms').onclick=()=>send('sms');
dg.addEventListener('click',e=>{if(e.target===dg)dg.close()});

/* mantém o que foi preenchido quando a prévia atualiza */
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({bed:N('bed'),bath:N('bath'),service:f.service.value,freq:f.freq.value,x:$$('[name=extra]').map(e=>e.checked),pets:$('#pets').checked,town:$('#town').value,name:$('#name').value,note:$('#note').value}));
pick(0);msg();frame();
hot?.ready?.(d=>{if(!d||!d.service)return;$('#bed').textContent=d.bed;$('#bath').textContent=d.bath;f.freq.value=d.freq;$$('[name=extra]').forEach((e,i)=>e.checked=d.x[i]);$('#pets').checked=d.pets;$('#name').value=d.name;$('#note').value=d.note;pick(Math.max(0,S.sv.findIndex(s=>s[0]===d.service)));if(d.town)town(d.town);msg()});
}
