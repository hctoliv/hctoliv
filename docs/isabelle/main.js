(()=>{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
for(const e of['gesturestart','gesturechange'])document.addEventListener(e,x=>x.preventDefault(),{passive:false});
const anim=document.documentElement.classList.contains('anim');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),cor=(a,b,t)=>`rgb(${a.map((v,i)=>Math.round(mix(v,b[i],t)))})`;
const MB=matchMedia('(max-width:760px),(max-aspect-ratio:1/1)'),N=MB.matches?950:1500,S=window.SARDAS,rnd=Array.from({length:N},(_,i)=>{const s=Math.sin(i*127.1)*43758.5;return s-Math.floor(s)});
// transforma um nome em pontos dentro da caixa x,y,w,h
const off=document.createElement('canvas'),oc=off.getContext('2d',{willReadFrequently:true});
function nome(txt,x,y,w,h){
  const W=Math.max(40,Math.round(w)),H=Math.max(40,Math.round(h));off.width=W;off.height=H;
  const pal=txt.split(' ').filter(Boolean),ops=[[txt]];if(pal.length>1)ops.push(pal.length>2&&pal[0].length<4?[pal.slice(0,2).join(' '),pal.slice(2).join(' ')]:[pal[0],pal.slice(1).join(' ')]);
  let best=null;for(const ls of ops){oc.font='900 100px Anybody, Impact, sans-serif';const mw=Math.max(...ls.map(l=>oc.measureText(l).width),1);const fs=Math.min(W/mw*100*.98,H/ls.length/.86);if(!best||fs>best.fs)best={ls,fs}}
  oc.clearRect(0,0,W,H);oc.font=`900 ${best.fs}px Anybody, Impact, sans-serif`;oc.textBaseline='alphabetic';
  const lh=best.fs*.84,top=(H-lh*best.ls.length)/2;best.ls.forEach((l,i)=>oc.fillText(l,0,top+lh*(i+.9)));
  const d=oc.getImageData(0,0,W,H).data;let area=0;for(let i=3;i<d.length;i+=16)if(d[i]>128)area++;area*=4;
  let st=Math.max(2,Math.sqrt(area/N)),P;for(let k=0;k<8;k++){P=[];let r=0;for(let b=st/2;b<H;b+=st*.88,r++)for(let a=(r%2?st:st/2);a<W;a+=st)if(d[((b|0)*W+(a|0))*4+3]>128)P.push([x+a,y+b]);if(P.length<=N)break;st*=1.035}
  if(!P.length)P=[[x+w/2,y+h/2]];
  // embaralha para as sardas cruzarem o quadro
  const o=P.map((p,i)=>[Math.sin(i*91.7)*1e4%1,p]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
  return{p:Array.from({length:N},(_,i)=>o[i%o.length]),r:st*.43,n:o.length}}
function tela(c){const dpr=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;c.width=w*dpr;c.height=h*dpr;const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);return{x,w,h}}
const rato={x:-999,y:-999};if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{rato.x=e.clientX;rato.y=e.clientY},{passive:true});

function palco(){
  const sec=$('.palco'),fx=$('.fixo'),cv=$('#pontos'),ro=$('.rosto'),abre=$('.abre'),vaga=$('.vaga'),chao=$('.chao');
  const cenas=$$('.cena').map(el=>({el,foto:$('.cena-foto',el),txt:$('.cena-txt',el),nome:el.dataset.nome,bg:hex(el.dataset.bg),dot:hex(el.dataset.dot)}));
  const menta=hex('#a3c9b1'),sarda=hex('#a8431b');let T,vh,mob,rs,base,t=0,ult=-1,vis=true,lw=0;
  function mede(){T=tela(cv);vh=T.h;mob=MB.matches;ro.style.transform='none';const a=ro.getBoundingClientRect(),f=fx.getBoundingClientRect();
    rs={x:a.left-f.left,y:a.top-f.top,w:a.width,h:a.width*1260/1440};
    base=Array.from({length:N},(_,i)=>{const s=S[i%S.length];return[rs.x+s[0]*rs.w,rs.y+s[1]*rs.h,Math.max(1.1,s[2]*rs.w)]});
    const m=parseFloat(getComputedStyle(abre).paddingLeft);
    cenas.forEach(c=>{const th=c.txt.offsetHeight,b=mob?[m,vh*.56+14,T.w-2*m,Math.max(70,vh*.44-th-52)]:[m,vh*.16,T.w*.56-m*1.8,vh*.84-th-vh*.16];c.b=nome(c.nome,...b)});
    ult=-1}
  const INI=1.35;
  function quadro(ms){
    if(vis){const r=sec.getBoundingClientRect(),alvo=cl(-r.top/innerHeight,0,INI+cenas.length-.2);t+=(alvo-t)*.14;if(Math.abs(alvo-t)<.0004)t=alvo;
      desenha(ms*.001)}
    requestAnimationFrame(quadro)}
  function desenha(s){
    const x=T.x,h0=sm(.5,.95,t),px=(rato.x>0&&!mob)?(rato.x/T.w-.5):Math.sin(s*.5)*.25,z=1+t*.16;
    const ox=-px*18*(1-h0),oy=Math.sin(s*.7)*3;
    ro.style.transform=`translate3d(${ox}px,${oy}px,0) scale(${z})`;ro.style.opacity=1-h0;ro.style.visibility=h0<1?'visible':'hidden';
    const sai=sm(.12,.6,t);abre.style.opacity=1-sai;abre.style.transform=`translate3d(0,${-sai*60}px,0)`;abre.style.visibility=sai<1?'visible':'hidden';chao.style.opacity=1-sm(.4,.85,t);
    const cx=rs.x+rs.w*.5,cy=rs.y+rs.h*.4,foto=(b)=>[cx+(b[0]-cx)*z+ox,cy+(b[1]-cy)*z+oy];
    const v=foto([rs.x+rs.w*(mob?.632:.655),rs.y+rs.h*.525]);vaga.style.transform=`translate3d(${v[0]}px,${v[1]}px,0)`;vaga.style.opacity=1-sm(.08,.3,t);vaga.style.visibility=t<.3?'visible':'hidden';
    // cenas
    let k=-1,m=0,A,B;const u=t-INI;
    if(u<0){A=null;B=cenas[0].b;m=cl((t-.55)/(INI-.55))}else{k=Math.min(cenas.length-1,Math.floor(u));A=cenas[k].b;B=cenas[Math.min(cenas.length-1,k+1)].b;m=k<cenas.length-1?cl((u-k-.5)/.5):0}
    const ca=k<0?[menta,sarda]:[cenas[k].bg,cenas[k].dot],nx=cenas[Math.min(cenas.length-1,k+1)],e=sm(.15,.85,m);
    fx.style.setProperty('--cor',cor(ca[0],nx.bg,e));
    cenas.forEach((c,i)=>{const l=u-i,en=sm(-.42,.02,l),sa=i<cenas.length-1?sm(.5,.86,l):0,q=en*(1-sa);c.el.style.visibility=q>0?'visible':'hidden';if(q<=0)return;
      c.foto.style.clipPath=mob?`circle(${q*120}% at ${sa?100:50}% ${sa?0:100}%)`:`circle(${q*135}% at ${sa?100:0}% ${sa?20:60}%)`;c.foto.style.setProperty('--z',1.16-.14*cl(l+.4));
      c.txt.style.opacity=sm(-.12,.08,l)*(1-(i<cenas.length-1?sm(.42,.6,l):0));c.txt.style.transform=`translate3d(0,${(1-sm(-.2,.08,l))*30}px,0)`});
    // sardas
    x.clearRect(0,0,T.w,T.h);x.fillStyle=cor(ca[1],nx.dot,e);x.beginPath();
    const lig=sm(.05,.5,t),r=fx.getBoundingClientRect(),mx=rato.x-r.left,my=rato.y-r.top,nn=k<0&&m===0?S.length:N;
    for(let i=0;i<nn;i++){let a,b,R0,ax,ay;
      if(k<0){const p=foto(base[i]);ax=p[0];ay=p[1];let g=lig;if(!mob&&t<.5){const d=Math.hypot(ax-mx,ay-my);g=Math.max(g,1-sm(20,120,d))}else if(mob){const on=(Math.sin(s*1.6-base[i][1]*.02)-.55)*1.6;g=Math.max(g,cl(on)*.75)}R0=base[i][2]*1.25*g*z}
      else{ax=A.p[i][0];ay=A.p[i][1];R0=A.r}
      const q=cl((m-rnd[i]*.34)/.66),f=q*q*(3-2*q),bx=B.p[i][0],by=B.p[i][1];
      a=mix(ax,bx,f);b=mix(ay,by,f);
      if(q>0&&q<1){const o=Math.sin(q*Math.PI),an=rnd[i]*6.28+q*2.2;a+=Math.cos(an)*o*vh*.13;b+=Math.sin(an)*o*vh*.13}
      let R=mix(R0,B.r,f);if(k>=0||f>0){a+=Math.sin(s*1.3+i)*.5;b+=Math.cos(s*1.1+i*1.7)*.5}
      if(k>=0&&!mob){const dx=a-mx,dy=b-my,d=Math.hypot(dx,dy);if(d<95&&d>0){const o=(1-d/95)**2*46;a+=dx/d*o;b+=dy/d*o}}
      if(R<.35)continue;x.moveTo(a+R,b);x.arc(a,b,R,0,6.2832)}
    x.fill()}
  mede();lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw||!mob){lw=innerWidth;mede()}});
  new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(sec);
  requestAnimationFrame(quadro)}

function sua(){
  const c=$('#sua'),i=$('#m'),f=$('#f'),av=$('.aviso');let T,A,B,p=1,vis=false,lw=innerWidth,tm;
  const box=()=>[0,T.h*.14,T.w,T.h*.8];
  const mede=()=>{T=tela(c);A=B=nome((i.value.trim()||'SUA MARCA').toUpperCase(),...box())};
  mede();addEventListener('resize',()=>{if(innerWidth!==lw){lw=innerWidth;mede()}});
  const pos=(j)=>{const q=cl((p-rnd[j]*.3)/.7),e=q*q*(3-2*q),o=Math.sin(q*Math.PI)*T.h*.14,an=rnd[j]*6.28+q*2;return[mix(A.p[j][0],B.p[j][0],e)+Math.cos(an)*o,mix(A.p[j][1],B.p[j][1],e)+Math.sin(an)*o]};
  i.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{const a=Array.from({length:N},(_,j)=>pos(j)),r=mix(A.r,B.r,p);B=nome((i.value.trim()||'SUA MARCA').toUpperCase(),...box());A={p:a,r};p=anim?0:1;msg()},140)});
  let ant=0;function q(ms){const dt=Math.min(.05,(ms-ant)/1000);ant=ms;if(vis){p=cl(p+dt/.85);const x=T.x,s=ms*.001,r=c.getBoundingClientRect(),mx=rato.x-r.left,my=rato.y-r.top;x.clearRect(0,0,T.w,T.h);x.fillStyle='#17110f';x.beginPath();const R=mix(A.r,B.r,p);
    for(let j=0;j<N;j++){let[a,b]=pos(j);if(anim){a+=Math.sin(s*1.3+j)*.6;b+=Math.cos(s*1.1+j*1.7)*.6;const dx=a-mx,dy=b-my,d=Math.hypot(dx,dy);if(d<90&&d>0){const o=(1-d/90)**2*44;a+=dx/d*o;b+=dy/d*o}}x.moveTo(a+R,b);x.arc(a,b,R,0,6.2832)}x.fill()}requestAnimationFrame(q)}
  new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(c);requestAnimationFrame(q);
  let texto='';function msg(){const m=i.value.trim(),t=f.t.value;texto=`Oi, Isabelle! ${m?`Falo pela ${m}`:'Falo por uma marca'} e vim pelo seu site. Queremos você em ${t}. Podemos conversar?`;$('#mail').href='mailto:is4belle44@gmail.com?subject='+encodeURIComponent((m||'Marca')+' + Isabelle')+'&body='+encodeURIComponent(texto)}
  f.addEventListener('change',msg);f.addEventListener('submit',e=>{e.preventDefault();i.blur()});msg();
  $('#dm').addEventListener('click',()=>{msg();(navigator.clipboard?navigator.clipboard.writeText(texto):Promise.reject()).then(()=>av.textContent='Mensagem copiada. É só colar na DM.',()=>av.textContent=texto)})}

function lista(){const e=$('.espia'),im=$('img',e);if(!matchMedia('(hover:hover)').matches)return;let x=0,y=0,on=false;
  $$('.lista a').forEach(a=>{a.addEventListener('pointerenter',()=>{on=!!a.dataset.foto;if(on)im.src=a.dataset.foto;e.classList.toggle('on',on)});a.addEventListener('pointerleave',()=>e.classList.remove('on'))});
  (function q(){const w=e.offsetWidth,h=e.offsetHeight;x+=(cl(rato.x+40,0,innerWidth-w-20)-x)*.14;y+=(cl(rato.y-h/2,20,innerHeight-h-20)-y)*.14;e.style.transform=`translate3d(${x}px,${y}px,0)`;requestAnimationFrame(q)})()}

function fita(){const f=$('.fita');let d=false,x0,s0;f.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;d=true;x0=e.clientX;s0=f.scrollLeft;f.classList.add('puxa')});
  addEventListener('pointermove',e=>{if(d)f.scrollLeft=s0-(e.clientX-x0)*1.3});addEventListener('pointerup',()=>{d=false;f.classList.remove('puxa')});
  if(!anim)return;const sec=$('.looks');let mexeu=false;for(const e of['pointerdown','wheel','touchstart'])f.addEventListener(e,ev=>{if(e!=='wheel'||Math.abs(ev.deltaX)>4)mexeu=true},{passive:true});
  addEventListener('scroll',()=>{if(mexeu)return;const r=sec.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)f.scrollLeft=cl(1-r.bottom/(innerHeight+r.height))*(f.scrollWidth-f.clientWidth)*.8},{passive:true})}

const vai=()=>{if(anim)palco();sua();lista();fita()};
Promise.race([document.fonts.load('900 100px Anybody','ABC'),new Promise(r=>setTimeout(r,2500))]).then(vai,vai);
})();
