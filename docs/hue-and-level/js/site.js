{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let lang='en';const L=(en,pt)=>lang==='pt'?pt:en;

// Cores: tinta, texto sobre a tinta, cor do botão em fundo claro, texto do botão
const COLORS=[
 ['Barn red','Tijolo','#a8322a','#ffffff'],['Gold','Ouro','#dfa43a','#191b1c'],
 ['Pine','Mata','#3d5c48','#ffffff'],['Harbor','Porto','#35596f','#ffffff'],
 ['Slate','Grafite','#45494c','#ffffff'],['Chalk','Giz','#efece2','#191b1c','#191b1c','#ffffff']];
let color=0;
const SERVICES=[
 ['exterior','Exterior painting','Pintura externa','Siding, trim, doors and shutters. Scraped, primed and painted in two coats.','Paredes, molduras, portas e venezianas. Raspagem, primer e duas demãos.'],
 ['interior','Interior painting','Pintura interna','Walls, ceilings, trim and cabinets, one room or the whole house.','Paredes, tetos, molduras e armários, de um cômodo à casa inteira.'],
 ['bath','Bathrooms','Banheiros','Tile, vanities, walls and fixtures, planned so you are not without a shower for long.','Revestimento, gabinetes, paredes e louças, com plano para você não ficar muito tempo sem chuveiro.'],
 ['kitchen-after','Kitchens','Cozinhas','New cabinets or your old ones repainted, counters, backsplash and floors.','Armários novos ou os seus repintados, bancada, revestimento e piso.'],
 ['deck','Decks and fences','Decks e cercas','Loose boards replaced, rails fixed, wood stained or painted.','Troca de tábuas soltas, conserto de guarda-corpo, verniz ou pintura.'],
 ['trim','Carpentry and drywall','Carpintaria e drywall','Trim, doors, shelves, holes and cracks made good before the paint goes on.','Molduras, portas, prateleiras, furos e trincas resolvidos antes da tinta.']];
const WHEN=[['As soon as possible','O quanto antes'],['In 1 to 3 months','Em 1 a 3 meses'],['Just planning','Ainda planejando']];
const TOWNS=['Framingham','Natick','Marlborough','Ashland','Hopkinton','Holliston','Sudbury','Wayland','Southborough','Hudson','Milford','Westborough'];
const JOBS={kitchen:['Oak cabinets and yellowed walls became painted cabinets, white tile and a wood floor. The layout stayed the same.','Armários de carvalho e paredes amareladas viraram armários pintados, azulejo branco e piso de madeira. A planta ficou igual.'],
 house:['Peeling siding, scraped, primed and painted. The after shows the color you picked at the top of the page.','Fachada descascando, raspada, com primer e pintada. O depois mostra a cor que você escolheu no topo da página.']};

// Pintura da casa: passadas de rolo verticais sobre a máscara da fachada
const siding=new Image(),W=1400,H=1240;let layer=null,raf=0;
function coat(hex){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 x.fillStyle=hex;x.fillRect(0,0,W,H);x.globalCompositeOperation='multiply';x.drawImage(siding,0,0);x.globalCompositeOperation='destination-in';x.drawImage(siding,0,0);return c}
function paint(anim){if(!siding.complete||!siding.naturalWidth)return;
 const next=coat(COLORS[color][2]),prev=layer,a=$('#wall').getContext('2d'),b=$('#wall2').getContext('2d');layer=next;cancelAnimationFrame(raf);
 b.clearRect(0,0,W,H);b.drawImage(next,0,0);
 const full=()=>{a.clearRect(0,0,W,H);a.drawImage(next,0,0)};
 if(!anim||still)return full();
 const x0=150,x1=1050,n=9,w=(x1-x0)/n,t0=performance.now();
 const step=now=>{const t=(now-t0)/1000;if(t>1.5)return full();
  a.clearRect(0,0,W,H);if(prev)a.drawImage(prev,0,0);a.save();a.beginPath();
  for(let i=0;i<n;i++){let p=Math.min(1,Math.max(0,(t-i*.1)/.55));p=p*p*(3-2*p);if(!p)continue;const h=60+p*900,x=x0+i*w,up=i%2;
   if(up)a.rect(x,960-h,w+1,h);else a.rect(x,0,w+1,h)}
  a.clip();a.clearRect(0,0,W,H);a.drawImage(next,0,0);a.restore();raf=requestAnimationFrame(step)};
 raf=requestAnimationFrame(step)}

// Amostra com as cinco etapas da parede
function rnd(s){return()=>(s=s*16807%2147483647)/2147483647}
function blob(x,cx,cy,rx,ry,r){x.beginPath();for(let i=0;i<14;i++){const a=i/14*6.283,k=.6+r()*.6;x.lineTo(cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k)}x.closePath();x.fill()}
function strip(c,k){const w=c.width=260,h=c.height=900,x=c.getContext('2d'),r=rnd(k*97+11),hex=COLORS[color][2];
 x.fillStyle=['#cfc8b6','#d3ccbb','#eef0ee','#eef0ee',hex][k];x.fillRect(0,0,w,h);
 if(k<2)for(let i=0;i<46;i++){const cy=Math.round(r()*10)*90+62+r()*22,cx=r()*w,rx=10+r()*36,ry=4+r()*13;
  if(!k){x.fillStyle='#00000030';blob(x,cx+2,cy+3,rx,ry,r);x.fillStyle=r()<.5?'#8b7660':'#776551';blob(x,cx,cy,rx,ry,r)}
  else if(i%3){x.fillStyle='#b99f7f66';blob(x,cx,cy,rx*1.3,ry*1.5,r);x.fillStyle='#b99f7f99';blob(x,cx,cy,rx,ry,r)}else{x.fillStyle='#f3efe6';blob(x,cx,cy,rx*.6,ry,r)}}
 if(k===1){x.strokeStyle='#ffffff30';for(let i=0;i<220;i++){const a=r()*w,b=r()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+30,b+4*r());x.stroke()}}
 if(k===3){x.fillStyle=hex;x.globalAlpha=.72;x.fillRect(0,0,w,h);for(let i=0;i<40;i++){x.globalAlpha=.04+r()*.07;x.fillStyle=i%2?hex:'#fff';x.fillRect(r()*w,0,30+r()*60,h)}x.globalAlpha=1}
 for(let y=0;y<h;y+=90){let g=x.createLinearGradient(0,y,0,y+90);g.addColorStop(0,'#00000038');g.addColorStop(.1,'#0000000c');g.addColorStop(.6,'#ffffff00');g.addColorStop(.93,'#ffffff2e');g.addColorStop(.95,'#00000070');g.addColorStop(1,'#00000050');x.fillStyle=g;x.fillRect(0,y,w,90)}}
const strips=[0,1,2,3,4].map(()=>$('#strips').appendChild(document.createElement('canvas')));
function roll(){const li=$$('.steps li'),vh=innerHeight,line=innerWidth>820?vh*.72:vh*.98;
 li.forEach((e,i)=>{const b=e.getBoundingClientRect();let p=i?(line-b.top)/(b.height*(innerWidth>820?.75:.5)):1;if(still)p=1;p=Math.min(1,Math.max(0,p));strips[i].style.setProperty('--r',(100-p*100).toFixed(1)+'%')})}

function setColor(i,anim){color=i;const c=COLORS[i],s=document.documentElement.style;
 s.setProperty('--paint',c[2]);s.setProperty('--on',c[3]);s.setProperty('--btn',c[4]||c[2]);s.setProperty('--btnOn',c[5]||c[3]);
 $('meta[name=theme-color]').content=c[2];
 $$('#chips button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));paint(anim);strips.forEach((c,k)=>k>2&&strip(c,k));write()}

// Textos dinâmicos
const pick=(type,name,arr)=>arr.map((a,i)=>`<label><input type="${type}" name="${name}" id="${name}${i}" value="${i}"><span>${L(...a)}</span></label>`).join('');
let job='kitchen';
function build(){
 $('#chips').innerHTML=COLORS.map((c,i)=>`<button type="button" aria-pressed="${i===color}" style="--c:${c[2]}"><i></i><span>${L(c[0],c[1])}</span></button>`).join('');
 $$('#chips button').forEach((b,i)=>b.onclick=()=>setColor(i,true));
 $('#tiles').innerHTML=SERVICES.map(s=>`<button type="button"><span class="ph"><img src="img/${s[0]}.webp" alt="" loading="lazy"></span><span class="tx"><strong>${L(s[1],s[2])}</strong>${L(s[3],s[4])}<br><u>${L('Ask about this','Pedir orçamento')}</u></span></button>`).join('');
 $$('#tiles button').forEach((b,i)=>b.onclick=()=>{$('#need'+i).checked=true;write();go('#quote')});
 const on=$$('#form input:checked').map(e=>e.id);
 $('#picks').innerHTML=pick('checkbox','need',SERVICES.map(s=>[s[1],s[2]]));$('#when').innerHTML=pick('radio','time',WHEN);
 on.forEach(id=>$('#'+id).checked=true);
 $('#jobText').textContent=L(...JOBS[job]);towns();write()}
const go=s=>$(s).scrollIntoView();
function message(){const need=$$('[name=need]:checked').map(e=>L(SERVICES[e.value][1],SERVICES[e.value][2]).toLowerCase()),t=$('[name=time]:checked'),n=$('#name').value.trim(),p=$('#place').value.trim(),o=$('#notes').value.trim();
 const list=need.length>1?need.slice(0,-1).join(', ')+L(' and ',' e ')+need.at(-1):need[0];
 const paints=$('#need0').checked||$('#need1').checked;
 return[L('Hi, Hue & Level!','Oi, Hue & Level!')+(n?L(` I'm ${n}.`,` Aqui é ${n}.`):''),
  list?L(`I'd like a quote for ${list}.`,`Quero um orçamento de ${list}.`):L("I'd like a quote.",'Quero um orçamento.'),
  p&&L(`Town: ${p}.`,`Cidade: ${p}.`),t&&L('When: ','Quando: ')+L(...WHEN[t.value]).toLowerCase()+'.',
  paints&&L(`Color I liked: ${COLORS[color][0]}.`,`Cor que gostei: ${COLORS[color][1]}.`),o].filter(Boolean).join('\n')}
function write(){if($('#need0'))$('#bubble').textContent=message()}
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function towns(){const q=plain($('#town').value),hit=TOWNS.filter(t=>plain(t).startsWith(q));
 $('#list').innerHTML=TOWNS.map(t=>`<button type="button" class="${q&&!hit.includes(t)?'off':''}">${t}</button>`).join('');
 $$('#list button').forEach((b,i)=>b.onclick=()=>{$('#place').value=TOWNS[i];write();go('#quote')});
 $('#townMsg').textContent=!q?L('Or tap your town in the list.','Ou toque na sua cidade na lista.'):hit.length===1?L(`Yes, we work in ${hit[0]}. Tap it to ask for a quote.`,`Sim, atendemos ${hit[0]}. Toque no nome para pedir orçamento.`):hit.length?L('Keep typing.','Continue digitando.'):L('Not on our usual route. Send a message and we will tell you if we can get there.','Fora da nossa rota de sempre. Mande mensagem e dizemos se dá para ir.')}

function setLang(l){lang=l;document.documentElement.lang=l==='pt'?'pt-BR':'en';
 $$('[data-pt]').forEach(e=>{e.dataset.en??=e.textContent;e.textContent=e.dataset[l]});
 $('#lang-en').setAttribute('aria-pressed',l==='en');$('#lang-pt').setAttribute('aria-pressed',l==='pt');build();try{localStorage.setItem('hl-lang',l)}catch{}}
$('#lang-en').onclick=()=>setLang('en');$('#lang-pt').onclick=()=>setLang('pt');

$('#menu').onclick=()=>{const o=$('#nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',o)};
$$('#nav a').forEach(a=>a.onclick=()=>{$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false)});
$('#range').oninput=e=>$('#ba').style.setProperty('--x',e.target.value+'%');
$$('[data-job]').forEach(b=>b.onclick=()=>{job=b.dataset.job;$$('[data-job]').forEach(o=>o.setAttribute('aria-pressed',o===b));const h=job==='house';
 $('#afterImg').src=h?'img/house.webp':'img/kitchen-after.webp';$('#beforeImg').src=h?'img/house-before.webp':'img/kitchen-before.webp';
 $('#wall2').hidden=!h;$('#ba').classList.toggle('sq',h);$('#range').value=50;$('#ba').style.setProperty('--x','50%');$('#jobText').textContent=L(...JOBS[job])});
$('#town').oninput=towns;$('#form').oninput=write;$('#form').onsubmit=e=>e.preventDefault();
// Demonstração: abre o WhatsApp com a mensagem pronta, sem número. No site de um cliente: https://wa.me/<numero>?text=
$$('.wa').forEach(b=>b.addEventListener('click',()=>{const a=document.createElement('a');a.href='https://wa.me/?text='+encodeURIComponent(message());a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove()}));
$('#copy').onclick=async e=>{const b=e.currentTarget;let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false;getSelection().selectAllChildren($('#bubble'))}
 b.textContent=ok?L('Copied','Copiado'):L('Selected, now copy','Selecionado, agora copie');setTimeout(()=>b.textContent=L(b.dataset.en,b.dataset.pt),1800)};

for(const ev of['gesturestart','gesturechange'])document.addEventListener(ev,e=>e.preventDefault());
let tick=0;addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;roll()})},{passive:true});addEventListener('resize',roll);
let past=false,inForm=false;const dock=()=>$('#dock').classList.toggle('on',past&&!inForm);
const heroSeen=new IntersectionObserver(([e])=>{past=!e.isIntersecting;dock()}),formSeen=new IntersectionObserver(([e])=>{inForm=e.isIntersecting;dock()});
heroSeen.observe($('.hero'));formSeen.observe($('#quote'));

let first='en';try{first=localStorage.getItem('hl-lang')||'en'}catch{}
if(location.hash==='#pt')first='pt';if(location.hash==='#en')first='en';
strips.forEach(strip);setLang(first);setColor(0,false);roll();
siding.onload=()=>setTimeout(()=>paint(true),450);siding.src='img/siding.webp';
}
