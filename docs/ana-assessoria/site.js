{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wa=t=>'https://wa.me/353876125249?text='+encodeURIComponent(t);
/* sem zoom no celular */
document.addEventListener('gesturestart',e=>e.preventDefault());
/* menu */
const ab=$('.abre'),me=$('#menu'),fecha=()=>{me.classList.remove('on');ab.setAttribute('aria-expanded','false')};
ab.onclick=()=>{const o=me.classList.toggle('on');ab.setAttribute('aria-expanded',o)};$$('a',me).forEach(a=>a.addEventListener('click',fecha));
addEventListener('keydown',e=>{if(e.key==='Escape'){fecha();fechaChat()}});
/* título que troca */
const tr=$('#troca');
if(tr&&!calmo){const L=['passaporte irlandês','IRP, sem atraso','Stamp 4','tax back'];let i=0;setInterval(()=>{if(document.hidden||scrollY>innerHeight)return;tr.classList.add('sai');setTimeout(()=>{i=(i+1)%L.length;tr.textContent=L[i];tr.classList.remove('sai')},290)},2800)}
/* passaporte: a rolagem só escolhe a página; o movimento é do CSS */
const jo=$('.jor'),barra=$('.barra'),chat=$('#chat');let et=-1;
if(jo){
 const fs=$$('.fd',jo),vs=$$('.vira',jo),ps=$$('.pts button',jo),ss=[...vs.map(v=>$('.sl',v)),$('.b .sl',jo)],N=5;
 const por=()=>jo.offsetHeight-$('.palco',jo).offsetHeight;
 const poe=n=>{if(n===et)return;et=n;fs.forEach((f,i)=>f.classList.toggle('on',i===n));ps.forEach((p,i)=>{p.classList.toggle('on',i===n);i===n?p.setAttribute('aria-current','step'):p.removeAttribute('aria-current')});vs.forEach((v,i)=>{v.classList.toggle('virada',i<n);v.style.zIndex=i<n?i+1:10-i});ss.forEach((s,i)=>s.classList.toggle('on',i===n))};
 const mede=()=>{const t=$('.topo').offsetHeight-jo.getBoundingClientRect().top;poe(Math.max(0,Math.min(N-1,Math.floor(t/por()*N))))};
 addEventListener('scroll',mede,{passive:true});addEventListener('resize',mede);mede();
 ps.forEach((p,i)=>p.onclick=()=>scrollTo({top:jo.getBoundingClientRect().top+scrollY-$('.topo').offsetHeight+por()*(i+.5)/N,behavior:calmo?'auto':'smooth'}));
}
const fixos=()=>{const r=jo&&jo.getBoundingClientRect(),d=r&&r.top<innerHeight*.4&&r.bottom>innerHeight*.75;barra.classList.toggle('on',scrollY>innerHeight*.7&&!d);chat.classList.toggle('off',!!d||scrollY<innerHeight*.3&&innerWidth<761)};
addEventListener('scroll',fixos,{passive:true});fixos();
/* portas */
$$('.porta').forEach((p,i)=>{const f=$('.fl',p),t=f.getAttribute('aria-label').replace('Abrir a porta: ','');const vai=o=>{p.classList.toggle('aberta',o);f.setAttribute('aria-expanded',o);f.setAttribute('aria-label',(o?'Fechar':'Abrir')+' a porta: '+t)};$('.vao',p).onclick=()=>vai(!p.classList.contains('aberta'));if(!i)vai(true)});
/* calculadoras */
if($('#contas')){
 const tb=$$('[role=tab]'),sel=(n,foco)=>tb.forEach((t,i)=>{const o=i===n;t.setAttribute('aria-selected',o);t.tabIndex=o?0:-1;$('#'+t.getAttribute('aria-controls')).hidden=!o;if(o&&foco)t.focus()});
 tb.forEach((t,i)=>{t.onclick=()=>sel(i);t.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d)sel((i+d+3)%3,1)}});
 const eu=n=>'€ '+Math.round(n).toLocaleString('pt-BR'),dt=d=>d.toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'}),le=v=>{const[a,m,d]=v.split('-').map(Number);return a>1950&&a<2100?new Date(a,m-1,d):null},mais=(d,a)=>{const r=new Date(d);r.setFullYear(r.getFullYear()+a);return r},hoje=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
 const teto={2023:500,2024:1000,2025:1000,2026:1000};
 const c1=()=>{const a=Math.max(0,+$('#alu').value||0),k=$('#casal').checked?2:1,an=$$('[name=ano]:checked').map(x=>+x.value),por=an.map(y=>[y,Math.min(teto[y]*k,a*12*.2)]),t=por.reduce((s,x)=>s+x[1],0);
  $('#r1').textContent=eu(t);$('#r1d').textContent=an.length?por.map(x=>x[0]+': '+eu(x[1])).join(' · '):'Marque pelo menos um ano.';
  $('#w1').href=wa(`Olá, Ana! Fiz a conta do aluguel no site. Pago € ${a} por mês, declaro ${k>1?'em casal':'sozinho(a)'}, anos: ${an.join(', ')||'nenhum'}. Deu até ${eu(t)}. Pode conferir?`)};
 const c2=()=>{const d=le($('#venc').value);if(!d)return;const a=new Date(d);a.setDate(a.getDate()-84);const h=hoje();
  $('#r2').textContent=dt(a);$('#r2d').textContent=d<h?'Seu IRP já venceu. Me chame hoje para vermos a saída.':a<=h?`A janela já está aberta. Peça antes de ${dt(d)}.`:`Faltam ${Math.round((a-h)/864e5)} dias. O cartão vence em ${dt(d)}.`;
  $('#w2').href=wa(`Olá, Ana! Meu IRP vence em ${dt(d)} e quero renovar. A janela ${a<=h?'já abriu':'abre em '+dt(a)}.`)};
 const c3=()=>{const d=le($('#ini').value),cs=$('#via3').checked;if(!d)return;const q=mais(d,cs?3:5),n=mais(d,cs?5:8),ja=q<=hoje();
  $('#r3').textContent=ja?'Você já tem o tempo':dt(q);$('#r3d').textContent=(ja?`Os ${cs?3:5} anos fecharam em ${dt(q)}. `:'')+(n>hoje()?`Se o projeto de lei passar como está, a data vira ${dt(n)}.`:'')+(cs?' Também precisa de 3 anos de casamento.':'');
  $('#w3').href=wa(`Olá, Ana! Tenho stamp que conta desde ${dt(d)}${cs?' e sou casado(a) com irlandês(a)':''}. Pela conta do site, ${ja?'já tenho o tempo':'posso pedir a cidadania em '+dt(q)}. Pode conferir?`)};
 $('#p1').addEventListener('input',c1);$('#p2').addEventListener('input',c2);$('#p3').addEventListener('input',c3);c1();c2();c3();
}
/* depoimentos */
const tl=$('.trilho');if(tl){const[a,p]=$$('.seta button'),anda=d=>tl.scrollBy({left:d*($('figure',tl).offsetWidth+18),behavior:calmo?'auto':'smooth'});a.onclick=()=>anda(-1);p.onclick=()=>anda(1);tl.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();anda(d)}}}
/* mini chat: roteiro fechado, sem IA, termina no WhatsApp */
const cx=$('#chat-cx'),ms=$('#chat-ms'),op=$('#chat-op'),bo=$('#chat-abre');let r={},geracao=0;
const diz=(t,eu)=>{const p=document.createElement('p');if(eu)p.className='eu';p.textContent=t;ms.append(p);ms.scrollTop=1e6};
const opcoes=(l,f)=>{op.replaceChildren(...l.map(t=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{diz(t,1);op.replaceChildren();const g=geracao;setTimeout(()=>{if(g===geracao)f(t)},350)};return b}))};
const AS={'IRP ou Stamp 4':['Qual é o seu stamp hoje?',['Stamp 1 ou 1G','Stamp 2','Stamp 3','Stamp 4','Ainda não tenho']],'Cidadania':['Há quanto tempo você mora na Irlanda?',['Menos de 3 anos','3 a 5 anos','Mais de 5 anos']],'Tax back':['O que você quer revisar?',['Aluguel','Casal','Filhos','Despesas médicas','Não sei']],'Benefícios':['Você tem filhos na Irlanda?',['Sim','Não']],'Outro assunto':['É urgente?',['Sim, tenho prazo','Não']]};
const comeca=()=>{geracao++;r={};ms.replaceChildren();diz('Oi! Responda duas perguntas e a sua mensagem chega pronta no meu WhatsApp.');diz('Qual é o assunto?');opcoes(Object.keys(AS),a=>{r.a=a;diz(AS[a][0]);opcoes(AS[a][1],x=>{r.x=x;diz('Certo. Toque abaixo para continuar comigo no WhatsApp.');const l=document.createElement('a');l.className='bt';l.target='_blank';l.rel='noopener';l.href=wa(`Olá, Ana! Vim pelo site. Assunto: ${r.a}. ${AS[r.a][0]} ${r.x}.`);l.textContent='Continuar no WhatsApp';const v=document.createElement('button');v.type='button';v.textContent='Recomeçar';v.onclick=comeca;op.replaceChildren(l,v)})})};
function fechaChat(){if(cx.hidden)return;cx.hidden=true;bo.setAttribute('aria-expanded','false');bo.focus()}
bo.onclick=()=>{cx.hidden=false;bo.setAttribute('aria-expanded','true');if(!ms.children.length)comeca();$('#chat-fecha').focus()};$('#chat-fecha').onclick=fechaChat;
}
