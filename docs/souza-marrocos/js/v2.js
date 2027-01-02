(function(){
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))},calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
['gesturestart','gesturechange'].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault()})});
addEventListener('scroll',function(){$('.topo').classList.toggle('f',scrollY>50);document.body.classList.toggle('rolou',scrollY>innerHeight*.8)},{passive:true});
// menu
var ham=$('.ham'),gav=$('#gaveta');function menu(a){ham.setAttribute('aria-expanded',a);gav.hidden=!a;document.body.style.overflow=a?'hidden':''}ham.onclick=function(){menu(gav.hidden)};gav.onclick=function(e){if(e.target.closest('a'))menu(false)};matchMedia('(min-width:801px)').addEventListener('change',function(){menu(false)});
// banners
var h=$('.hero');if(h){var sl=$$('.slide',h),dt=$$('.dots button',h),at=0,tm,ve=true;
var vai=function(i){at=(i+sl.length)%sl.length;sl.forEach(function(s,k){var o=k===at;s.classList.toggle('on',o);s.inert=!o;o?s.removeAttribute('aria-hidden'):s.setAttribute('aria-hidden','true')});dt.forEach(function(d,k){k===at?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current')});gira()},
gira=function(){clearTimeout(tm);h.classList.toggle('parado',calmo);if(!calmo&&ve)tm=setTimeout(function(){vai(at+1)},6500)};
dt.forEach(function(d,i){d.onclick=function(){vai(i)}});
new IntersectionObserver(function(e){ve=e[0].isIntersecting;gira()},{threshold:.2}).observe(h);
var x0,y0;h.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});h.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-x0,v=e.changedTouches[0].clientY-y0;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(v)*1.4)vai(at+(d<0?1:-1))},{passive:true})}
// carrosseis
$$('.setas').forEach(function(s){var t=s.closest('section').querySelector('.trilho');$$('button',s).forEach(function(b){b.onclick=function(){t.scrollBy({left:b.dataset.v*t.clientWidth*.75,behavior:calmo?'auto':'smooth'})}})});
// filtro
var li=$('.lista');if(li){var tb=$$('.tabs button'),bu=$('#busca');
var filtra=function(f){var n=0;$$('.cartao',li).forEach(function(c){var ok=f(c.dataset);c.hidden=!ok;if(ok)n++});li.scrollLeft=0;li.hidden=!n;$('.nada').hidden=!!n};
tb.forEach(function(b){b.onclick=function(){tb.forEach(function(x){x.setAttribute('aria-pressed',x===b)});filtra(function(d){return!b.dataset.t||d.t.split(' ').indexOf(b.dataset.t)>=0})}});
bu.onsubmit=function(e){e.preventDefault();var f=bu.f.value,d=bu.d.value;tb.forEach(function(x,i){x.setAttribute('aria-pressed',!i&&f==='0'&&d==='0')});filtra(function(c){return(f==='0'||c.f===f)&&(d==='0'||c.d===d)});$('#roteiros').scrollIntoView({behavior:calmo?'auto':'smooth'})}}
// fotos
var fita=$('.fita');if(fita){var pb=$('.pausa'),an=!calmo,na=false,mao=0,pos=0,rot=function(){pb.textContent=an?pb.dataset.a:pb.dataset.b};rot();pb.onclick=function(){an=!an;rot();if(an)roda()};
['pointerdown','touchstart','wheel'].forEach(function(n){fita.addEventListener(n,function(){mao=performance.now()+2500},{passive:true})});
var roda=function(t){if(!na||!an)return;requestAnimationFrame(roda);if(!t||t<mao){pos=fita.scrollLeft;return}var m=$('.tr span').offsetLeft-$('.tr').offsetLeft;pos+=.6;if(pos>=m)pos-=m;fita.scrollLeft=pos};
new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!na){na=v;roda()}na=v}).observe(fita)}
// mini chat de roteiro fechado
var ab=$('.abre-chat'),ch=$('#chat'),co=$('.ch-c'),T=SM.t,R;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;e.textContent=x;co.append(e);co.scrollTop=1e5;return e}
function passo(i){var k='fdqm'[i],o=document.createElement('div');el('p','',T['q'+(i+1)]);o.className='ch-o';SM.o[k].forEach(function(v){var b=document.createElement('button');b.textContent=v[1];b.onclick=function(){R[k]=v;o.remove();el('p','eu',v[1]);i<3?passo(i+1):fecha();var n=$('.ch-o button,.ch-o a',co);if(n)n.focus({preventScroll:true})};o.append(b)});co.append(o);co.scrollTop=1e5}
function fecha(){var c=SM.r.filter(function(r){return(R.f[0]==='0'||r.f===R.f[0])&&(R.d[0]==='0'||r.d===+R.d[0])})[0];if(c)el('p','',T.bil_t+': '+c.t+' ('+c.du+').');el('p','',T.cf);
var m=T.msg+'\n'+'fdqm'.split('').map(function(k,i){return T.mk[i]+': '+R[k][1]}).join('\n')+(c?'\n'+T.mk[4]+': '+c.t+' ('+c.du+')':''),o=document.createElement('div'),a=document.createElement('a'),b=document.createElement('button');o.className='ch-o';a.className='bt';a.href='https://wa.me/'+SM.wa+'?text='+encodeURIComponent(m);a.textContent=T.enviar;b.textContent=T.cr;b.onclick=ini;o.append(a,b);co.append(o);co.scrollTop=1e5}
function ini(){R={};co.textContent='';el('p','',T.co);passo(0)}
function chat(a){ch.hidden=!a;ab.setAttribute('aria-expanded',a);if(a&&!R)ini()}ab.onclick=function(){chat(ch.hidden)};$('.ch-x').onclick=function(){chat(false);ab.focus()};addEventListener('keydown',function(e){if(e.key==='Escape'){chat(false);if(!gav.hidden)menu(false)}});
})();
