const $=s=>document.querySelector(s);
['gesturestart','gesturechange'].forEach(e=>document.addEventListener(e,x=>x.preventDefault()));
const ba=$('#ba'),r=ba.querySelector('input');let touched=false,drag=false;
const set=v=>{v=Math.max(0,Math.min(100,v));ba.style.setProperty('--x',v+'%');r.value=v};
const at=e=>{const b=ba.getBoundingClientRect();set((e.clientX-b.left)/b.width*100)};
ba.addEventListener('pointerdown',e=>{touched=drag=true;ba.setPointerCapture(e.pointerId);if(e.pointerType==='mouse')at(e)});
ba.addEventListener('pointermove',e=>{if(drag)at(e)});
['pointerup','pointercancel'].forEach(n=>ba.addEventListener(n,()=>drag=false));
r.addEventListener('input',()=>{touched=true;set(+r.value)});
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();let t0;
    const step=t=>{if(touched)return;t0??=t;const p=Math.min((t-t0)/2400,1);set(p<.5?50+42*Math.sin(p*Math.PI):92-64*(1-Math.cos((p-.5)*2*Math.PI))/2);if(p<1)requestAnimationFrame(step)};
    setTimeout(()=>requestAnimationFrame(step),500)},{threshold:.5}).observe(ba);
}
const q={bed:3,bath:2},f=$('#f');
const text=()=>{const s=f.querySelector('[name=s]:checked').value,c=$('#city').value.trim(),office=s==='office cleaning';
  const n=(v,w)=>v+' '+w+(v===1?'':'s');
  return `Hi! I'd like a free estimate for ${s}.`+(office?'':` It has ${n(q.bed,'bedroom')} and ${n(q.bath,'bathroom')}.`)+(c?` I'm in ${c}.`:'')+' When are you available?'};
const draw=()=>{const t=text();$('#msg').textContent=t;$('#rooms').hidden=t.includes('office');$('#rooms').style.display=$('#rooms').hidden?'none':'';$('#bed').textContent=q.bed;$('#bath').textContent=q.bath;
  $('#em').href='mailto:ttasksolutions@gmail.com?subject='+encodeURIComponent('Free estimate')+'&body='+encodeURIComponent(t)};
f.addEventListener('submit',e=>e.preventDefault());f.addEventListener('input',draw);
f.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;q[b.dataset.k]=Math.max(1,Math.min(9,q[b.dataset.k]+ +b.dataset.d));draw()});
$('#ms').addEventListener('click',async()=>{const n=$('#note');try{await navigator.clipboard.writeText(text());n.innerHTML='Copied. <a href="https://m.me/957238527473651" target="_blank" rel="noopener">Open Messenger</a> and paste it.'}catch{n.innerHTML='Select the message above to copy it, then <a href="https://m.me/957238527473651" target="_blank" rel="noopener">open Messenger</a>.'}});
document.querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{f.querySelector(`[value="${b.dataset.s}"]`).checked=true;draw();$('#estimate').scrollIntoView()}));
let h=false,e=false;const bar=()=>$('#bar').classList.toggle('on',!h&&!e);
new IntersectionObserver(x=>{h=x[0].isIntersecting;bar()}).observe($('.copy'));new IntersectionObserver(x=>{e=x[0].isIntersecting;bar()}).observe($('#estimate'));
draw();
