(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const R=document.documentElement,js=R.classList.contains('js'),pin=R.classList.contains('pin');
if(js)matchMedia('(min-width:1001px)').addEventListener('change',()=>location.reload());
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);

/* sem zoom no celular (pinça e toque duplo) */
['gesturestart','gesturechange'].forEach(e=>document.addEventListener(e,x=>x.preventDefault(),{passive:false}));

/* menu */
const ab=$('.abre');
const fecha=v=>{$('.menu').style.top=Math.round($('.topo').getBoundingClientRect().bottom)+'px';document.body.classList.toggle('aberto',v);ab.setAttribute('aria-expanded',v);ab.setAttribute('aria-label',v?'Fechar menu':'Abrir menu');document.body.style.overflow=v?'hidden':''};
ab.onclick=()=>fecha(!document.body.classList.contains('aberto'));
$$('.menu a').forEach(a=>a.addEventListener('click',()=>fecha(false)));
addEventListener('keydown',e=>e.key==='Escape'&&fecha(false));
addEventListener('resize',()=>innerWidth>1000&&fecha(false));

/* relógios */
const rel=()=>$$('[data-tz]').forEach(t=>t.textContent=new Intl.DateTimeFormat('pt-BR',{timeZone:t.dataset.tz,hour:'2-digit',minute:'2-digit'}).format(new Date()));
rel();setInterval(rel,20000);

/* topo e botão do WhatsApp */
const topo=$('.topo'),zap=$('.zap'),vi=$('.viagem'),cont=$('#contato'),chat=$('#chat');let ult=0;
const barra=()=>{const y=scrollY,h=innerHeight;topo.classList.toggle('fixo',!vi||y>(pin?h*.35:60));
 if(pin&&Math.abs(y-ult)>6){topo.classList.toggle('some',y>ult&&y>h*.3);ult=y}
 if(innerWidth>1000)topo.style.top=Math.max(0,38-y)+'px';const c=cont.getBoundingClientRect(),pd=$('.pd');zap.classList.toggle('on',!chat.classList.contains('ab')&&(y<h*.12&&!(pd&&innerWidth<761)||y>(pin&&vi?vi.offsetHeight-h*.5:pd?h*.6:0))&&!(c.top<h*.7&&c.bottom>h*.3))};
addEventListener('scroll',barra,{passive:true});barra();

/* palco: a estrela da marca abre cada destino */
if(vi&&js&&!pin){
 const g=$('.estat g'),on=$('.onde'),pal=$('.pal'),L=[['Lisboa','Portugal','de Lisboa'],['Madrid','Espanha','de Madrid'],['Florença','Itália','de Florença'],['Nova York','Estados Unidos','de Nova York']];
 if(innerWidth<761)$('.estat').setAttribute('viewBox','0 0 994 900');
 const im=[$('image',g)];['espanha','italia','estados-unidos'].forEach(k=>{const n=im[0].cloneNode();n.setAttribute('href','img/'+k+'-m.webp');n.style.opacity=0;g.append(n);im.push(n)});
 const foto=n=>im.forEach((m,i)=>m.style.opacity=i===n||i===0?1:0);
 let v=0;setInterval(()=>{if(document.hidden||scrollY>40)return;v=(v+1)%4;foto(v);on.innerHTML='<b>'+L[v][0]+'</b>'+L[v][1];pal.classList.add('sai');setTimeout(()=>{pal.textContent=L[v][2];pal.classList.remove('sai')},340)},3200);
 /* a estrela desce a página: o sticky segura a posição, o script só cuida de tamanho, giro e foto */
 const es=$('.estat'),vaga=$('.vaga'),pc=$('.palco'),ds=$$('.dest'),d=document.createElement('div');tr=document.createElement('div');tr.className='trilha';d.className='desce';pc.prepend(tr);tr.append(d);d.append(es);
 const bd=document.createElementNS('http://www.w3.org/2000/svg','path');bd.setAttribute('d',$('clipPath path',es).getAttribute('d'));const ch=bd.cloneNode();ch.setAttribute('class','chapa');bd.setAttribute('class','bd');es.append(ch,bd);
 let W=0,H,T,cx,cy,lg,lados,k=-1,alvo=0,at=0,roda=0;
 const mede=()=>{if(innerWidth===W)return;W=innerWidth;H=innerHeight;const r=vaga.getBoundingClientRect(),vb=es.viewBox.baseVal,z=Math.min(r.width/vb.width,r.height/vb.height);
  T=r.top+scrollY;d.style.top=T+'px';es.style.cssText='left:'+r.left+'px;width:'+r.width+'px;height:'+r.height+'px';
  const ox=(r.width-vb.width*z)/2+505*z,oy=(r.height-vb.height*z)/2+430*z;es.style.transformOrigin=ox+'px '+oy+'px';cx=r.left+ox;cy=T+oy;lg=942*z;d.style.height=oy+H*.58-cy+Math.min(104,W*.18)*.95+'px';
  lados=ds.map(e=>e.getBoundingClientRect().top+scrollY);k=-1;alvo=at=scrollY;pinta()};
 const pinta=()=>{const y=Math.max(0,at),p=ease(cl(y/(H*.62))),fim=cl(y/(lados[3]||1)),vy=mix(cy,H*mix(.44,.58,fim),p);
  const doc=y+vy,alt=lados[1]-lados[0];let perto=1e9,n=0;lados.forEach((t,i)=>{perto=Math.min(perto,Math.abs(doc-t));if(doc>t-alt*.45)n=i});
  const pulso=ease(cl(1-perto/(alt*.3))),tam=Math.min(104,W*.18)*(1+pulso*.75),s=mix(1,tam/lg,p),o=Math.sin(doc/alt*6.28);
  es.style.transform='translate('+(mix(cx,W-10-tam*.56,p)-cx).toFixed(1)+'px,'+(vy-cy).toFixed(1)+'px) scale('+s.toFixed(4)+') rotate('+(p*(-8+o*14)).toFixed(2)+'deg)';
  bd.style.opacity=p.toFixed(2);ch.style.opacity=(ease(cl(p*2-1))*(1-ease(cl(pulso*2.2)))).toFixed(2);on.style.opacity=(1-cl(p*4)).toFixed(2);if(y>40&&n!==k){k=n;foto(n)}else if(y<=40)k=-1};
 const passo=()=>{at+=(alvo-at)*.22;if(Math.abs(alvo-at)<.5)at=alvo;pinta();roda=at===alvo?0:requestAnimationFrame(passo)};
 addEventListener('scroll',()=>{alvo=scrollY;if(!roda)roda=requestAnimationFrame(passo)},{passive:true});
 const refaz=()=>{W=0;mede()};
 addEventListener('resize',mede);addEventListener('load',refaz);if(document.fonts)document.fonts.ready.then(refaz);mede();
}
if(vi&&pin){
 const palco=$('.palco'),ds=$$('.dest'),hero=$('.hero .txt'),onde=$('.onde'),vaga=$('.vaga'),pts=$$('.pontos button'),pbox=$('.pontos');
 $('.estat').style.visibility='hidden';
 const P=[['M',525,0],['L',675,362],['L',982,370],['C',640,470,250,780,12,1190],['C',70,960,190,740,343,583],['L',40,366],['L',370,358]];
 const CX=505,CY=430;
 const estrela=(x,y,s)=>'path("'+P.map(c=>c[0]+c.slice(1).map((v,i)=>((i%2?(v-CY)*s+y:(v-CX)*s+x)).toFixed(1)).join(' ')).join('')+'Z")';
 const foco={portugal:[.34,.42],espanha:[.58,.5],italia:[.52,.5],'estados-unidos':[.53,.5]};
 const local=[['Lisboa','Portugal'],['Madrid','Espanha'],['Florença','Itália'],['Nova York','Estados Unidos']];
 /* fotos que se revezam dentro da estrela */
 const ciclo=ds.slice(1).map(d=>{const p=$('picture',d).cloneNode(true);$('img',p).loading='eager';$('img',p).alt='';p.style.cssText='opacity:0;transition:opacity 1.1s';$('picture',ds[0]).after(p);return p});
 const fotos0=[$('picture',ds[0]),...ciclo];let vez=0,ja=0,tp;const pal=$('.pal');
 const mostra=n=>{vez=n;ciclo.forEach((p,i)=>p.style.opacity=i+1===n?1:0);onde.innerHTML='<b>'+local[n][0]+'</b>'+local[n][1];const q=ja&&n===0&&atual<.01?'de Lisboa':['do mundo','de Madrid','de Florença','de Nova York'][n];ja=1;pal.classList.add('sai');clearTimeout(tp);tp=setTimeout(()=>{pal.textContent=q;pal.classList.remove('sai')},340)};
 setInterval(()=>{if(atual<.01&&!document.hidden)mostra((vez+1)%4)},3200);
 const ini=[0,1.45,2.7,3.95],dur=[.9,.7,.7,.7];
 let W,H,S,x0,y0,s0,alvo=0,atual=0,rodando=false;
 const mede=()=>{W=palco.clientWidth;H=palco.clientHeight;const r=vaga.getBoundingClientRect(),p=palco.getBoundingClientRect();
  s0=W<761?Math.min(W*.92/970,r.height/860):Math.min(r.width/970,r.height/1190);x0=r.right-p.left-(982-CX)*s0-(r.width-970*s0)/(W<761?3:6);y0=r.top-p.top+(W<761?0:(r.height-1190*s0)/2)+CY*s0;S=Math.hypot(W,H)/2/88;le();atual=alvo;pinta()};
 const pinta=()=>{
  ds.forEach((d,i)=>{const e=cl((atual-ini[i])/dur[i]);
   const coberta=i<3&&atual>=ini[i+1]+dur[i+1];
   d.style.visibility=(i&&e<=0)||coberta?'hidden':'visible';
   d.style.setProperty('--t',ease(cl((e-.72)/.28)).toFixed(3));
   d.style.pointerEvents=e>.9?'auto':'none';
   if(i&&e<=0)return;
   const ax=i?W*(W<761?.5:.74):x0,ay=i?H*.34:y0,a=i?.012:s0,q=i?1-Math.pow(1-e,1.5):ease(e);
   const s=a*Math.pow(S/a,q),x=mix(ax,W/2,ease(q)),y=mix(ay,H/2,ease(q));
   d.style.clipPath=e>=1?'none':estrela(x,y,s);
   if(i){$('picture',d).style.transform='scale('+mix(1.18,1,ease(e)).toFixed(4)+')';return}
   const l=Math.max(0,x-CX*s),r=Math.min(W,x+(990-CX)*s),t=Math.max(0,y-CY*s),b=Math.min(H,y+(1190-CY)*s);
   const f=Math.max(mix(Math.max((r-l)/W,(b-t)/H)*1.02,1,q),(r-l)/W,(b-t)/H);
   fotos0.forEach((p,n)=>{const fo=foco[ds[n].dataset.k];
    const tx=cl(mix(x-fo[0]*W*f,0,q),r-W*f,l),ty=cl(mix(y-fo[1]*H*f,0,q),b-H*f,t);
    p.style.transformOrigin='0 0';p.style.transform=`translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${f.toFixed(4)})`});
  });
  if(atual>.03&&vez)mostra(0);
  const o=cl(1-atual*3.2);hero.style.opacity=onde.style.opacity=o;hero.style.transform=`translateY(${(-atual*60).toFixed(1)}px)`;hero.style.visibility=o?'visible':'hidden';
  const k=ini.reduce((a,v,i)=>atual>=v+dur[i]*.6?i:a,-1);pbox.classList.toggle('on',k>=0);pts.forEach((b,i)=>b.classList.toggle('at',i===k));
 };
 const le=()=>{alvo=cl(-vi.getBoundingClientRect().top/H,0,5.2)};
 const passo=()=>{atual+=(alvo-atual)*.2;if(Math.abs(alvo-atual)<.0008)atual=alvo;pinta();if(atual!==alvo)requestAnimationFrame(passo);else rodando=false};
 addEventListener('scroll',()=>{le();if(!rodando&&alvo!==atual){rodando=true;requestAnimationFrame(passo)}},{passive:true});
 let lw=0;addEventListener('resize',()=>{if(innerWidth!==lw||innerWidth>760){lw=innerWidth;mede()}});lw=innerWidth;
 mede();document.fonts&&document.fonts.ready.then(mede);
 const ir=i=>scrollTo({top:vi.offsetTop+(ini[i]+dur[i]+.2)*H,behavior:'smooth'});
 pts.forEach((b,i)=>b.onclick=()=>ir(i));
 $$('a[href="#destinos"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();ir(0)}));
 if(location.hash==='#destinos')setTimeout(()=>scrollTo(0,vi.offsetTop+1.1*H),60);
 /* teclado: focar um botão de destino leva até ele */
 ds.forEach((d,i)=>$('a',d).addEventListener('focus',()=>{if($('a',d).matches(':focus-visible'))ir(i)}));
}

/* passaporte */
const cam=$('#cam');
if(cam){
 const B=JSON.parse($('#dados').textContent),pass=$('.pass'),objs=$('#objs'),selo=$('.selo');let obj='trabalhar';
 let g='';for(let k=0;k<16;k++){let d='';for(let i=0;i<=240;i++){const t=i/240*Math.PI*2,r=185+k*3+62*Math.sin(9*t+k*.21);d+=(i?'L':'M')+(250+r*Math.cos(t)*1.12).toFixed(1)+' '+(250+r*Math.sin(t)).toFixed(1)}g+=`<path d="${d}Z" stroke-width=".8"/>`}
 $('.gui').innerHTML=g;
 const cor={portugal:'#0b7d37',espanha:'#b25a06',italia:'#1a4a8e','estados-unidos':'#0d2547'};
 const fr={portugal:'<circle cx="150" cy="117" r="98"/><circle cx="150" cy="117" r="88" stroke-width="2"/>',espanha:'<rect x="36" y="38" width="228" height="158" rx="16"/><rect x="45" y="47" width="210" height="140" rx="9" stroke-width="2"/>',italia:'<ellipse cx="150" cy="117" rx="128" ry="84"/><ellipse cx="150" cy="117" rx="118" ry="74" stroke-width="2"/>','estados-unidos':'<path d="M90 24H210L268 117 210 210H90L32 117Z"/><path d="M96 34H204L256 117 204 200H96L44 117Z" stroke-width="2"/>'};
 const gira={portugal:-9,espanha:6,italia:-5,'estados-unidos':8};
 const limpa=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,'<');
 const escolhe=(novo)=>{
  const k=cam.elements.p.value,d=B.d[k];
  if(novo){if(!d.v[obj])obj='trabalhar';objs.innerHTML=B.o.filter(o=>d.v[o[0]]).map(o=>`<label><input type="radio" name="o" value="${o[0]}"${o[0]===obj?' checked':''}><span>${o[1]}</span></label>`).join('')}
  obj=cam.elements.o.value;const v=d.v[obj],hoje=new Date().toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'}).replace(/ de /g,' ').replace('.','').toUpperCase(),c=cor[k];
  selo.innerHTML=`<g class="bate"><g transform="rotate(${gira[k]} 150 117)" fill="none" stroke="${c}" stroke-width="5">${fr[k]}<g fill="${c}" stroke="none" text-anchor="middle" font-family="Poppins" font-weight="600"><text x="150" y="82" font-size="16">eVisa</text><text x="150" y="124" font-size="${d.nome.length>9?20:29}" letter-spacing="1">${d.nome.toUpperCase()}</text><text x="150" y="148" font-size="14">${hoje}</text><path transform="translate(139 158) scale(.022)" d="M525 0L675 362 982 370C640 470 250 780 12 1190 70 960 190 740 343 583L40 366 370 358Z"/></g></g></g>`;
  $('h3',pass).textContent=v[0];$('.de',pass).textContent=v[1];
  $('.bt',pass).href='https://wa.me/'+B.w+'?text='+encodeURIComponent(`Olá! Quero falar sobre: ${v[0]} (${d.nome}).`);
  $('.mrz',pass).textContent=('V<EVISA<<'+limpa(d.nome)+'<<'+limpa(obj)).padEnd(38,'<').slice(0,38)+'\n'+('MAD<'+d.sig+'<'+new Date().getFullYear()+'<<CIDADAO<DO<MUNDO').padEnd(38,'<').slice(0,38);
 };
 $$('.ct').forEach(a=>a.addEventListener('click',()=>{const r=$(`[name=p][value=${a.dataset.p}]`,cam);r.checked=true;obj=a.dataset.o;escolhe(true)}));
 cam.addEventListener('change',e=>{escolhe(e.target.name==='p');if(e.target.name==='o'&&innerWidth<1001&&pass.getBoundingClientRect().top>innerHeight*.45)pass.scrollIntoView({behavior:js?'smooth':'auto',block:'center'})});escolhe(true);
}

/* rota */
const rota=$('.rota');
if(rota&&js){const an=$('.an',rota),es=$('.es',rota),ol=$('ol',rota),L=an.getTotalLength();
 const f=()=>{const r=(innerWidth<761?ol:$('.ln',rota)).getBoundingClientRect(),h=innerHeight;
  const p=innerWidth<761?cl((h*.62-r.top)/r.height):cl((h*.92-r.top)/(h*.62));
  an.style.strokeDashoffset=1-p;const q=an.getPointAtLength(L*p);es.setAttribute('transform',`translate(${q.x} ${q.y})`);ol.style.setProperty('--r',p.toFixed(3))};
 addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f()}
else if(rota){$('.es',rota).setAttribute('transform','translate(1262 18)');$('ol',rota).style.setProperty('--r',1)}

/* carrossel, mapa, telefone e entradas */
{const t=$('.trilho');if(t)$$('.setas button').forEach((b,i)=>b.onclick=()=>t.scrollBy({left:(i?1:-1)*(t.firstElementChild.offsetWidth+16)*(innerWidth>1100?2:1),behavior:js?'smooth':'auto'}));
 const m=$('.mapa');if(m){const f=()=>m.setAttribute('viewBox',innerWidth<761?'241 30 640 640':'0 0 1020 714');f();addEventListener('resize',f)}
 if(js){const al=!pin?[]:[...$$('.sec h2,.sec .ch,.ct,.op1,.op2,.falas blockquote,.regras article,.apoio li,.rota li,.quem .foto,.pass,form.f,.outros a')];al.forEach(e=>{e.classList.add('rv');const i=[...e.parentElement.children].filter(x=>x.tagName===e.tagName).indexOf(e);if(/BLOCKQUOTE|^A$/.test(e.tagName))e.style.setProperty('--d',Math.min(i,3)*.09+'s')});
  const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<0){e.target.classList.add('vi');io.unobserve(e.target);if(e.target.matches('.fone'))conta()}}),{threshold:.12});[...al,m,$('.fone')].forEach(e=>e&&io.observe(e))}
 const conta=()=>{let s=900;const c=$('.cron'),id=setInterval(()=>{s--;c.textContent=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(!s)clearInterval(id)},1000)};}

/* números */
if(pin){const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const b=e.target,n=+b.dataset.n,t0=performance.now();
 const q=t=>{const k=cl((t-t0)/1300);b.textContent=(b.dataset.p||'')+Math.round(n*(1-Math.pow(1-k,4))).toLocaleString('pt-BR')+(b.dataset.s||'');k<1&&requestAnimationFrame(q)};requestAnimationFrame(q)}),{threshold:.6});$$('[data-n]').forEach(b=>io.observe(b))}

/* mini chat: roteiro fechado, termina no WhatsApp */
{
 const B=JSON.parse($('#dados').textContent),conv=$('.conv',chat),resp=$('.resp',chat);let pais='',obj='',passo=0;
 const diz=(t,eu)=>{const p=document.createElement('p');p.textContent=t;if(eu)p.className='eu';conv.append(p)};
 const fim=()=>{conv.scrollTop=conv.scrollHeight};
 const fala=(ms,depois)=>{resp.replaceChildren();const v=++passo;ms.forEach((m,i)=>setTimeout(()=>{if(v!==passo)return;diz(m);if(i===ms.length-1)depois();fim()},js?350+i*650:0))};
 const ops=l=>{resp.replaceChildren(...l.map(([t,f])=>{const b=document.createElement('button');b.type='button';b.className='op';b.textContent=t;b.onclick=()=>{diz(t,1);f()};return b}));if(document.activeElement===document.body)resp.firstChild.focus({preventScroll:true})};
 const preco=()=>fala(['A primeira videochamada tem 15 minutos e é gratuita.','A consulta detalhada tem 40 minutos e custa €100, com pagamento antecipado. Para o valor do processo, fale com a equipe.'],()=>ops([['Escolher meu destino',()=>{pais='';destino()}],['Falar com a equipe',()=>nome()]]));
 const destino=()=>fala(['Para onde você quer ir?'],()=>ops([...Object.entries(B.d).map(([k,d])=>[d.nome,()=>{pais=k;motivo()}]),['Ainda não sei',()=>{pais='';nome()}],['Quanto custa?',preco]]));
 const motivo=()=>fala(['O que você quer fazer '+({portugal:'em Portugal',espanha:'na Espanha',italia:'na Itália','estados-unidos':'nos Estados Unidos'})[pais]+'?'],()=>ops([...B.o.filter(o=>B.d[pais].v[o[0]]).map(o=>[o[1],()=>{obj=o[0];const v=B.d[pais].v[obj];nome(['Seu caso costuma começar por: '+v[0]+'. '+v[1]])}]),['Outro motivo',()=>{obj='';nome()}]]));
 const nome=(antes=[])=>fala([...antes,'Qual é o seu nome?'],()=>{const f=document.createElement('form');f.innerHTML='<input name="n" aria-label="Seu nome" placeholder="Seu nome" autocomplete="given-name" maxlength="60" required><button class="bt">Enviar</button>';resp.replaceChildren(f);const c=$('input',f);f.onsubmit=e=>{e.preventDefault();const n=c.value.trim();if(!n)return;diz(n,1);fecho(n)};if(innerWidth>760)c.focus({preventScroll:true})});
 const fecho=n=>{const d=B.d[pais],v=d&&d.v[obj];
  const m='Olá! Meu nome é '+n+'.'+(v?` Quero falar sobre: ${v[0]} (${d.nome}).`:d?` Meu destino é: ${d.nome}.`:' Ainda estou escolhendo o destino.')+' Gostaria de agendar a videochamada gratuita.';
  fala(['Pronto, '+n+'. Sua mensagem já está escrita. Abra o WhatsApp e toque em enviar.'],()=>{const a=document.createElement('a');a.className='bt';a.target='_blank';a.rel='noopener';a.href='https://wa.me/'+B.w+'?text='+encodeURIComponent(m);a.innerHTML=zap.innerHTML+'Abrir o WhatsApp';const r=document.createElement('button');r.type='button';r.className='op';r.textContent='Recomeçar';r.onclick=inicio;resp.replaceChildren(a,r);a.focus({preventScroll:true})})};
 const inicio=()=>{conv.replaceChildren();pais=chat.dataset.pais;obj='';diz('Olá! Em poucas perguntas eu encaminho você para a equipe da eVisa.');pais?motivo():destino()};
 const abre=v=>{chat.hidden=!v;chat.classList.toggle('ab',v);barra();if(v){if(!conv.children.length)inicio();$('.fe',chat).focus({preventScroll:true})}else zap.focus({preventScroll:true})};
 zap.addEventListener('click',e=>{e.preventDefault();abre(true)});$('.fe',chat).onclick=()=>abre(false);
 addEventListener('keydown',e=>e.key==='Escape'&&!chat.hidden&&abre(false));
 const vv=window.visualViewport;if(vv){const t=()=>{chat.style.setProperty('--tec',Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px');fim()};vv.addEventListener('resize',t);vv.addEventListener('scroll',t)}
}

/* contato */
$('#form').addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.target),m=d.get('msg').trim();
 const l=document.createElement('a');l.target='_blank';l.rel='noopener';l.href='https://wa.me/34690262730?text='+encodeURIComponent(`Olá! Meu nome é ${d.get('nome').trim()}. Destino: ${d.get('pais')}. Objetivo: ${d.get('obj')}.${m?' '+m:''}`);document.body.append(l);l.click();l.remove()});
})();
