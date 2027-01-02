(function(){
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
var calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
// sem zoom no celular
['gesturestart','gesturechange'].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault()})});
var topo=$('.topo'),dia=$('#dia'),barra=$('.barra'),horas=$$('.hora'),hb=$$('.hs button'),lim=[.17,.45,.755],at=0;
function rol(){var y=scrollY;if(barra)barra.classList.toggle('on',y>innerHeight*.7);
if(!dia){topo.classList.toggle('f',y>60);return}
var tot=dia.offsetHeight-innerHeight,p=Math.min(1,Math.max(0,y/tot));topo.classList.toggle('f',y>tot+innerHeight*.9);
if(y>dia.offsetHeight)return;
dia.style.setProperty('--p',p);dia.style.setProperty('--fim',Math.max(0,(p-.9)*10));dia.classList.toggle('rolou',p>.02);
var i=p<lim[0]?0:p<lim[1]?1:p<lim[2]?2:3;if(i!==at){at=i;horas.forEach(function(h,k){h.classList.toggle('on',k===i);h.classList.toggle('foi',k<i)});hb.forEach(function(b,k){k===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')})}}
addEventListener('scroll',rol,{passive:true});addEventListener('resize',rol);rol();
hb.forEach(function(b,i){b.onclick=function(){scrollTo({top:(dia.offsetHeight-innerHeight)*[0,.32,.65,.92][i],behavior:calmo?'auto':'smooth'})}});
// menu
var ham=$('.ham'),gav=$('#gaveta');function menu(a){ham.setAttribute('aria-expanded',a);gav.hidden=!a;document.body.style.overflow=a?'hidden':''}
ham.onclick=function(){menu(gav.hidden)};gav.addEventListener('click',function(e){if(e.target.closest('a'))menu(false)});addEventListener('keydown',function(e){if(e.key==='Escape'&&!gav.hidden){menu(false);ham.focus()}});matchMedia('(min-width:801px)').addEventListener('change',function(){menu(false)});
if(!window.SM)return;var D=SM.r,T=SM.t;
// mapa de estrelas
var mapa=$('#mapa'),rota=$('.rota',mapa),fb=$$('.mapa-h .chips button'),lista,ix,pronto=false;
function mostra(){var r=lista[ix];rota.classList.remove('vai');rota.setAttribute('d',r.p);rota.getBoundingClientRect();if(pronto)rota.classList.add('vai');
$$('.est',mapa).forEach(function(g){var k=r.s.indexOf(g.dataset.k);g.classList.toggle('on',k>=0);$('path',g).style.transitionDelay=$('text',g).style.transitionDelay=k>=0&&!calmo?k*.22+'s':'0s'});
var f=$('.ficha');$('.fi-a img',f).src=r.m;$('.fi-a',f).href=$('.fi-u',f).href=r.u;$('.fi-a',f).setAttribute('aria-label',r.t);$('.fi-d',f).textContent=r.du;$('h3',f).textContent=r.t;$('.fi-i',f).textContent=r.i;$('.fi-n',f).textContent=r.n;$('.fi-k',f).textContent=(ix+1)+' / '+lista.length}
function sai(k){fb.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.f===k)});lista=D.filter(function(r){return r.f===k});ix=0;mostra()}
fb.forEach(function(b){b.onclick=function(){sai(b.dataset.f)}});$$('.est.g',mapa).forEach(function(g){g.onclick=function(){sai(g.dataset.k)}});
$$('.se').forEach(function(b){b.onclick=function(){ix=(ix+ +b.dataset.v+lista.length)%lista.length;mostra()}});sai('rak');
new IntersectionObserver(function(e,o){if(e[0].isIntersecting){pronto=true;rota.classList.add('vai');o.disconnect()}},{threshold:.35}).observe($('.ceu',mapa));
// filtro por dias
var db=$$('.dias button');db.forEach(function(b){b.onclick=function(){db.forEach(function(x){x.setAttribute('aria-pressed',x===b)});var f=function(){$$('#roteiros .cartao').forEach(function(c){c.hidden=b.dataset.d!=='0'&&c.dataset.d!==b.dataset.d})};document.startViewTransition&&!calmo?document.startViewTransition(f):f()}});
// leque
var li=$$('.leque li');function abre(l){li.forEach(function(x){x.classList.toggle('on',x===l);$('button',x).setAttribute('aria-expanded',x===l)})}
li.forEach(function(l){$('button',l).onclick=function(){abre(l)};l.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')abre(l)})});
// fita de fotos
var fita=$('.fita'),pb=$('.pausa'),anda=!calmo,na=false,mao=0,pos=0;function rot(){pb.textContent=anda?T.pausa:T.toca;pb.setAttribute('aria-pressed',!anda)}rot();pb.onclick=function(){anda=!anda;rot()};
new IntersectionObserver(function(e){na=e[0].isIntersecting}).observe(fita);['pointerdown','touchstart','wheel'].forEach(function(n){fita.addEventListener(n,function(){mao=performance.now()+2500},{passive:true})});
(function f(t){requestAnimationFrame(f);if(!na||!anda||t<mao){pos=fita.scrollLeft;return}var m=$('.tr span').offsetLeft-$('.tr').offsetLeft;pos+=.6;if(pos>=m)pos-=m;fita.scrollLeft=pos})(0);
// monte sua viagem
var fm=$('#form'),dl=$('.bilhete dl'),L='';
function v(n){var i=$('input[name='+n+']:checked',fm);return i?{v:i.value,x:i.nextSibling.textContent}:null}
function calc(){var a={f:v('f'),d:v('d'),q:v('q'),m:v('m')},r=null;
if(a.f||a.d){var c=D.filter(function(r){return(!a.f||a.f.v==='0'||r.f===a.f.v)});if(a.d&&a.d.v!=='0'){var n=+a.d.v;r=c.filter(function(r){return r.d===n})[0]||null}else r=c[0]}
$('.bi-t').textContent=r?r.t:T.bil_n;var li=[];
[['f',0],['d',1],['q',2],['m',3]].forEach(function(k){var o=a[k[0]];if(o)li.push([T.mk[k[1]],k[0]==='d'&&o.v!=='0'?o.x+' '+T.dias[+o.v>1?1:0]:o.x])});
dl.innerHTML='';li.forEach(function(x){var t=document.createElement('dt'),d=document.createElement('dd');t.textContent=x[0];d.textContent=x[1];dl.append(t,d)});
var m=T.msg+'\n'+li.map(function(x){return x[0]+': '+x[1]}).join('\n')+(r?'\n'+T.mk[4]+': '+r.t+' ('+r.du+')':'');$('.bi-u').href='https://wa.me/'+SM.wa+'?text='+encodeURIComponent(m)}
fm.addEventListener('change',calc);fm.addEventListener('submit',function(e){e.preventDefault()});calc();
})();
