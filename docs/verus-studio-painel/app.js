(function(){
"use strict";
/* Painel Verus Studio Barber: mesma base do painel Rosa França (via Brothers Tattoo), adaptada para barbearia. Sem comissão da agência. */
const LOJA={nome:"Verus Studio Barber",ig:"@verusstudio_",wa:"5511984253611",end:"R. Platina, 266, Tatuapé"};
const IC={
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 agenda:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M8 14h3"/>',
 caixa:'<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 11h18"/><path d="M7 15h3"/><path d="M8 7V5h8v2"/>',
 clientes:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>',
 funis:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
 clube:'<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>',
 produtos:'<path d="M9 3h6v4l2 3v10a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V10l2-3z"/><path d="M9 7h6"/>',
 barbeiros:'<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M8.2 15 19 4M15.8 15 5 4"/>',
 marketing:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
 instagram:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".7"/>',
 conexoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
 equipe:'<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const GRUPOS=[
 ["Principal",[["inicio","Visão geral"]]],
 ["Atendimento",[["agenda","Agenda"],["caixa","Comandas e caixa"],["clientes","Clientes"]]],
 ["Vendas",[["funis","Funis"],["clube","Clube Verus"],["produtos","Produtos"]]],
 ["Equipe",[["barbeiros","Barbeiros"]]],
 ["Marketing",[["marketing","Anúncios e canais"],["instagram","Instagram"]]],
 ["Conta",[["conexoes","Integrações"],["equipe","Acessos"]]]];
const VIEWS=GRUPOS.flatMap(g=>g[1].map(v=>[v[0],v[1],g[0]]));

/* tabela de preços real do site (verusbarberstudio.vercel.app) */
const SERV=[
 {k:"corte",nome:"Corte",min:30,preco:55},
 {k:"corte_barba",nome:"Corte e barba",min:60,preco:110},
 {k:"corte_sobr",nome:"Corte e sobrancelha",min:35,preco:70},
 {k:"bigode",nome:"Bigode",min:10,preco:15},
 {k:"progressiva",nome:"Progressiva",min:50,preco:100,apartir:1},
 {k:"trancas",nome:"Tranças",min:120,preco:200,apartir:1}];
const servDe=k=>SERV.find(s=>s.k===k)||{k,nome:k||"Serviço",min:30,preco:0};
/* horário real: terça a sexta 9h-20h, sábado 9h-18h, domingo e segunda fechado */
const HORARIO={2:[9,20],3:[9,20],4:[9,20],5:[9,20],6:[9,18]};
const horasDia=w=>{const h=HORARIO[w];return h?h[1]-h[0]:0};
/* Clube Verus: planos sugeridos, valores a definir com a Duda */
const PLANOS=[
 {k:"corte",nome:"Verus Corte",preco:129,cobre:["corte","corte_sobr"],txt:"Cortes à vontade de terça a sexta. Sobrancelha inclusa."},
 {k:"completo",nome:"Verus Completo",preco:219,cobre:["corte","corte_barba","corte_sobr","bigode"],txt:"Corte e barba à vontade, qualquer dia de funcionamento."}];
const planoDe=k=>PLANOS.find(p=>p.k===k)||PLANOS[0];
const ORIGENS=["Trinks","WhatsApp","Direct do Instagram","Indicação","Passou na frente","Anúncio (Meta)","Google"];
const AG_ST=["Agendado","Confirmado","Atendido","Faltou","Cancelado"];
const PAGTO=["Pix","Cartão de débito","Cartão de crédito","Dinheiro","Clube"];
const CANAIS=[["Meta Ads","Anúncio (Meta)"],["Google Ads","Google"],["Instagram (sem anúncio)","Direct do Instagram"]];
/* um funil por tipo de venda, cada um com cor, etapas e regra próprias */
const FUNIS=[
 {k:"novo",nome:"Cliente novo",cor:"#3A74FF",regra:"Quem chega pela primeira vez. A meta é a segunda visita em até 30 dias: quem volta duas vezes costuma virar fixo.",
  etapas:[["chamou","Chamou"],["marcou","Horário marcado"],["veio","1ª visita"],["voltou","Voltou"],["fiel","Cliente fixo"],["perdido","Não voltou"]]},
 {k:"trancas",nome:"Tranças",cor:"#C9D2E2",regra:"Serviço de 2 h ou mais com a Duda, a partir de R$ 200. Pede foto de referência e sinal para segurar a cadeira.",
  etapas:[["pediu","Mandou referência"],["orcado","Orçamento enviado"],["sinal","Sinal pago"],["marcado","Agendado"],["feito","Feito"],["perdido","Não fechou"]]},
 {k:"clube",nome:"Clube Verus",cor:"#7FA6FF",regra:"Cliente que vem todo mês é o melhor candidato ao clube. A recepção oferece na hora de pagar a comanda.",
  etapas:[["interesse","Perguntou"],["proposta","Recebeu a proposta"],["assinou","Assinou"],["perdido","Não quis"]]}];
const funDe=k=>FUNIS.find(f=>f.k===k)||FUNIS[0];
const MOTIVOS={novo:["Não respondeu","Achou caro","Mora longe","Foi em outra barbearia","Não gostou do corte"],trancas:["Achou caro","Não pagou o sinal","Data não serviu","Fez em outro lugar","Não respondeu"],clube:["Vem pouco","Achou caro","Prefere pagar avulso","Vai se mudar"]};
const SINAL_TRANCAS=.3;  /* sinal sugerido para tranças: 30% (a confirmar) */
const S={clientes:[],agend:[],produtos:[],clube:[],funil:[],barbeiros:[],campanhas:[],instagram:[],config:{},loaded:false,db:null,dbState:"loading",periodo:"30",agBarb:"Todos",agVer:"proximas",cliFiltro:"Todos",funilSel:"novo",caixaDia:null};
const main=document.getElementById("main"),nav=document.getElementById("nav");

/* ---------- utilidades ---------- */
const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const N=v=>{const n=Number(v);return isFinite(n)?n:0};
const brl=v=>N(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0});
const brl2=v=>N(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL",minimumFractionDigits:2,maximumFractionDigits:2});
const int=v=>Math.round(N(v)).toLocaleString("pt-BR");
const pct=(v,d=1)=>(N(v)*100).toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d})+"%";
const MESES=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const SEMANA=["dom","seg","ter","qua","qui","sex","sáb"];
const dt=iso=>{if(!iso)return "—";const d=new Date(iso);if(isNaN(d))return "—";return d.getDate()+" "+MESES[d.getMonth()]};
const dtFull=iso=>{if(!iso)return "—";const d=new Date(iso);if(isNaN(d))return "—";return d.toLocaleDateString("pt-BR")};
const hora=iso=>{const d=new Date(iso);return isNaN(d)?"—":String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
const daysAgo=iso=>{const d=new Date(iso);return isNaN(d)?Infinity:(Date.now()-d.getTime())/864e5};
const ago=iso=>{const x=daysAgo(iso);if(!isFinite(x))return "—";if(x<0){const f=-x;if(f<1)return "em "+Math.max(1,Math.round(f*24))+" h";if(f<2)return "amanhã";return "em "+Math.floor(f)+" dias"}if(x<1/24)return "agora";if(x<1)return "há "+Math.round(x*24)+" h";if(x<2)return "ontem";return "há "+Math.floor(x)+" dias"};
const inPeriod=iso=>S.periodo==="tudo"?true:daysAgo(iso)<=Number(S.periodo)&&daysAgo(iso)>=-1/24;
const mesKey=iso=>{const d=new Date(iso);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const mesNome=k=>{const [y,m]=String(k).split("-");return (MESES[Number(m)-1]||"?")+"/"+String(y).slice(2)};
const mesInPeriod=k=>{if(S.periodo==="tudo")return true;const [y,m]=String(k).split("-").map(Number);const end=new Date(y,m,0);return daysAgo(end.toISOString())<=Number(S.periodo)+31};
const addDias=(iso,n)=>iso?new Date(new Date(iso).getTime()+n*864e5).toISOString():null;
const diasEntre=(a,b)=>a&&b?(new Date(b)-new Date(a))/864e5:null;
const diaKey=iso=>{const d=new Date(iso);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const hojeKey=()=>diaKey(new Date().toISOString());
const diaNome=k=>{const [y,m,d]=k.split("-").map(Number);const x=new Date(y,m-1,d);const dif=Math.round((x-new Date(new Date().toDateString()))/864e5);return (dif===0?"Hoje":dif===1?"Amanhã":dif===-1?"Ontem":SEMANA[x.getDay()])+" · "+d+" "+MESES[m-1]};
const fmtMin=m=>m==null?"—":m<60?Math.round(m)+" min":(m/60).toLocaleString("pt-BR",{maximumFractionDigits:1})+" h";
const waLink=(tel,msg)=>{const n=String(tel||"").replace(/\D/g,"");if(!n)return "";return "https://wa.me/"+(n.length<=11?"55"+n:n)+(msg?"?text="+encodeURIComponent(msg):"")};
const safeImg=u=>/^(img\/|https:\/\/)/.test(String(u||""))?u:"";
const fmtTel=t=>{const n=String(t||"").replace(/\D/g,"").replace(/^55(?=\d{10,11}$)/,"");return n.length===11?"("+n.slice(0,2)+") "+n.slice(2,7)+"-"+n.slice(7):n.length===10?"("+n.slice(0,2)+") "+n.slice(2,6)+"-"+n.slice(6):String(t||"")};
const primeiro=n=>String(n||"").split(" ")[0];
function toast(msg){const t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
const barDe=id=>S.barbeiros.find(a=>String(a.id)===String(id));
const barNome=id=>{const a=barDe(id);return a?a.nome:"quem estiver livre"};
const barCor=id=>{const a=barDe(id);return a&&/^#[0-9a-f]{6}$/i.test(a.cor)?a.cor:"#3A74FF"};
const cliDe=id=>S.clientes.find(c=>String(c.id)===String(id));
const iniciais=n=>String(n||"?").trim().split(/\s+/).slice(0,2).map(p=>p[0]||"").join("").toUpperCase()||"?";
const media=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const foto=(img,txt,cls)=>{const u=safeImg(img);return u?'<img class="'+(cls||"")+'" src="'+esc(u)+'" alt="" loading="lazy">':'<span class="ph0 '+(cls||"")+'">'+esc(txt||"VS")+'</span>'};
const totProd=a=>(a.produtos||[]).reduce((x,p)=>x+N(p.v)*Math.max(1,N(p.q)),0);
/* valor que entrou no caixa por atendimento (serviço pago avulso + produtos); no clube o serviço já foi pago na mensalidade */
const valorServ=a=>a.pagamento==="Clube"?0:N(a.valor);
const totComanda=a=>valorServ(a)+totProd(a)+N(a.gorjeta);
const atendidos=()=>S.agend.filter(a=>a.status==="Atendido");
const ativosAg=()=>S.agend.filter(a=>["Agendado","Confirmado"].includes(a.status));
/* histórico de cada cliente (calculado uma vez por render) */
let HIST=null;
function hist(){
  if(HIST)return HIST;HIST={};
  atendidos().slice().sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio))).forEach(a=>{const k=String(a.clienteId||a.cliente);(HIST[k]=HIST[k]||[]).push(a)});
  const px={};ativosAg().forEach(a=>{const k=String(a.clienteId);if(!px[k]||String(a.inicio)<String(px[k].inicio))px[k]=a});
  Object.defineProperty(HIST,"_prox",{value:px,enumerable:false});
  return HIST}
function perfil(c){
  const H=hist(),vs=H[String(c.id)]||[];
  const ult=vs.length?vs[vs.length-1].inicio:null;
  const ints=[];for(let i=1;i<vs.length;i++)ints.push(diasEntre(vs[i-1].inicio,vs[i].inicio));
  const intervalo=ints.length?media(ints.slice(-5)):null;
  const ticket=vs.length?media(vs.map(a=>N(a.valor)+totProd(a))):null;
  const desde=ult?daysAgo(ult):null;
  const prox=H._prox[String(c.id)]||null;
  const limite=intervalo?Math.max(intervalo*1.6,28):45;
  const sumido=!!(ult&&!prox&&desde>limite&&vs.length>=2&&!c.mudou);
  const assin=S.clube.find(x=>String(x.clienteId)===String(c.id)&&x.status!=="Cancelado");
  return {vs,ult,intervalo,ticket,desde,prox,sumido,visitas:vs.length,assin,gasto:vs.reduce((x,a)=>x+totComanda(a),0)}}
const pagoClube=()=>{const e=[];S.clube.forEach(c=>(c.pagamentos||[]).forEach(p=>e.push([p.em,N(p.valor),"Clube",c])));return e};
/* tudo que entrou: comandas e mensalidades do clube */
function entradas(){
  const e=atendidos().map(a=>[a.inicio,totComanda(a),a.pagamento,a]).filter(x=>x[1]>0);
  return e.concat(pagoClube())}

/* ---------- regras de "deu bom ou ruim" ---------- */
function veredCanal(c){
  const leads=N(c.leads),inv=N(c.investimento);
  if(c.plataforma==="Instagram (sem anúncio)")return {nivel:"neutral",rot:"Sem custo",txt:"Post sem anúncio pago."};
  if(!leads)return {nivel:inv>0?"bad":"neutral",rot:inv>0?"Fraco":"Sem dados",txt:inv>0?"Gastou e ainda não trouxe clientes.":""};
  const cpl=inv/leads;
  if(cpl<=12)return {nivel:"good",rot:"Deu bom",txt:"Cada cliente novo custou "+brl2(cpl)+", menos que um corte."};
  if(cpl<=30)return {nivel:"mid",rot:"Na média",txt:"Cada cliente novo custou "+brl2(cpl)+". Se ele voltar duas vezes, já pagou."};
  return {nivel:"bad",rot:"Caro",txt:"Cada cliente novo custou "+brl2(cpl)+". Está caro para barbearia."};
}

/* ---------- navegação ---------- */
function curView(){const h=(location.hash||"").slice(1);return VIEWS.some(v=>v[0]===h)?h:"inicio"}
function renderNav(){
  const c=curView();
  const amanha=diaKey(addDias(new Date().toISOString(),1));
  const badge={agenda:S.agend.filter(a=>a.status==="Agendado"&&[hojeKey(),amanha].includes(diaKey(a.inicio))).length,
    clientes:S.clientes.filter(x=>perfil(x).sumido).length,
    funis:S.funil.filter(f=>["chamou","pediu","interesse"].includes(f.etapa)).length,
    clube:S.clube.filter(x=>x.status==="Atrasado").length,
    produtos:S.produtos.filter(p=>N(p.estoque)<=N(p.minimo)).length};
  nav.innerHTML=GRUPOS.map(([g,items])=>'<div class="grp">'+esc(g)+'</div>'+items.map(([k,l])=>'<a href="#'+k+'" class="'+(k===c?"on":"")+'"'+(k===c?' aria-current="page"':"")+'>'+svg(k)+'<span>'+esc(l)+'</span>'+(badge[k]?'<span class="badge">'+badge[k]+'</span>':"")+'</a>').join("")).join("");
  const v=VIEWS.find(x=>x[0]===c);document.getElementById("crumb").innerHTML=esc(v[2])+' / <b>'+esc(v[1])+'</b>';
}
window.addEventListener("hashchange",()=>{document.getElementById("app").classList.remove("open");renderNav();render();window.scrollTo(0,0)});

function head(eyebrow,title,sub,actions){
  return '<div class="top"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+esc(title)+'</h1>'+(sub?'<p class="sub">'+esc(sub)+'</p>':"")+'</div><div class="controls">'+(actions||"")+'</div></div>';
}
function alertas(){
  const al=[];
  const amanha=diaKey(addDias(new Date().toISOString(),1));
  const semConf=S.agend.filter(a=>a.status==="Agendado"&&diaKey(a.inicio)===amanha).sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio)));
  if(semConf.length)al.push(["bad",semConf.length===1?"Horário de amanhã às "+hora(semConf[0].inicio)+" com "+esc(semConf[0].cliente)+" ainda não foi confirmado.":semConf.length+" horários de amanhã ainda sem confirmação ("+semConf.slice(0,3).map(a=>esc(primeiro(a.cliente))+" "+hora(a.inicio)).join(", ")+(semConf.length>3?"…":"")+"). A mensagem pronta está na agenda.","agenda"]);
  S.agend.filter(a=>["Agendado","Confirmado"].includes(a.status)&&daysAgo(a.inicio)>N(a.min||30)/1440+1/24).forEach(a=>al.push(["mid","O horário de "+esc(a.cliente)+" ("+esc(dt(a.inicio))+" às "+hora(a.inicio)+") não foi fechado na comanda nem marcado como falta.","agenda"]));
  S.clube.filter(c=>c.status==="Atrasado").forEach(c=>al.push(["bad","Mensalidade do "+esc(planoDe(c.plano).nome)+" de "+esc(c.cliente)+" está atrasada.","clube"]));
  S.funil.filter(f=>["chamou","pediu","interesse"].includes(f.etapa)&&daysAgo(f.atualizadoEm)>1/12).forEach(f=>al.push(["mid",esc(f.nome)+" chamou "+esc(ago(f.atualizadoEm))+" ("+esc(funDe(f.tipo).nome.toLowerCase())+") e ainda não teve resposta.","funis"]));
  S.funil.filter(f=>f.tipo==="trancas"&&f.etapa==="orcado"&&daysAgo(f.atualizadoEm)>2).forEach(f=>al.push(["mid","Orçamento de tranças de "+esc(f.nome)+" ("+brl(f.valor)+") sem resposta "+esc(ago(f.atualizadoEm))+".","funis"]));
  S.produtos.filter(p=>N(p.estoque)<=N(p.minimo)).forEach(p=>al.push(["mid",esc(p.nome)+": restam "+int(p.estoque)+" no estoque.","produtos"]));
  const sum=S.clientes.filter(x=>perfil(x).sumido);
  if(sum.length)al.push(["mid",sum.length+" clientes passaram do tempo de costume sem voltar. A mensagem de volta já está pronta.","clientes"]);
  return al;
}
function renderTop(){
  const al=alertas(),c=document.getElementById("sinoCnt");c.hidden=!al.length;c.textContent=al.length;
  document.getElementById("sinoPop").innerHTML='<div class="pop-h"><b>Avisos</b><span class="faint">'+al.length+' pendente'+(al.length===1?"":"s")+'</span></div>'+(al.length?'<ul>'+al.map(([n,t,v])=>'<li><a href="#'+v+'"><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+'</span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:16px">Nada pendente.</p>');
  const sel=document.getElementById("periodo");
  sel.innerHTML=[["7","Últimos 7 dias"],["30","Últimos 30 dias"],["90","Últimos 90 dias"],["tudo","Todo o histórico"]].map(([v,l])=>'<option value="'+v+'"'+(S.periodo===v?" selected":"")+'>'+l+'</option>').join("");
}
function exemploBanner(extra){
  const tem=[...S.clientes,...S.agend,...S.campanhas].some(x=>x.exemplo);
  return tem?'<div class="banner"><b>Dados de exemplo.</b><span>'+(extra||"Clientes, horários e números abaixo são ilustrativos. Serviços, preços, horário de funcionamento, barbeiros e fotos são os reais do site e do Instagram da Verus. Os exemplos saem quando o Trinks, o WhatsApp e o Pix forem conectados.")+'</span></div>':"";
}
function stateMsg(){
  if(S.dbState==="none")return '<div class="banner"><b>Sem acesso aos dados.</b><span>Entre com sua conta para ver e editar as informações do painel.</span></div>';
  if(S.dbState==="slow")return '<div class="banner"><b>Demorando para carregar.</b><span>Os dados ainda não chegaram. Confira a internet e abra a página de novo.</span></div>';
  if(S.dbState==="loading")return '<div class="banner"><b>Carregando dados…</b></div>';
  return "";
}

/* ---------- gráficos ---------- */
function barChart(items,fmt,semDestaque){
  if(!items.length)return '<div class="empty">Ainda sem dados neste período.</div>';
  const W=560,H=200,pl=8,pb=26,pt=22,max=Math.max(...items.map(i=>i.v),1);
  const bw=(W-pl*2)/items.length;let s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Gráfico de barras">';
  for(let g=1;g<=3;g++){const y=pt+(H-pt-pb)*(1-g/3);s+='<line x1="'+pl+'" x2="'+(W-pl)+'" y1="'+y+'" y2="'+y+'" stroke="var(--line)" stroke-width="1"/>'}
  items.forEach((it,i)=>{const h=(H-pt-pb)*(it.v/max),w=Math.min(bw*.56,64),x=pl+i*bw+(bw-w)/2,y=H-pb-h;const last=!semDestaque&&i===items.length-1;
    s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+Math.max(h,1)+'" rx="5" fill="'+(last?"url(#ouro)":"rgba(58,116,255,.38)")+'"/>';
    s+='<text x="'+(x+w/2)+'" y="'+(y-6)+'" text-anchor="middle" style="font-weight:700;fill:var(--ink)">'+esc(fmt(it.v))+'</text>';
    s+='<text x="'+(x+w/2)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(it.l)+'</text>'});
  return '<div class="chart">'+s+'</svg></div>';
}
function barras(rows,fmt,cor){
  if(!rows.length)return '<div class="empty">Ainda sem dados neste período.</div>';
  const mx=Math.max(...rows.map(r=>r[1]),1);
  return '<div class="funnel">'+rows.map(([l,v,c])=>'<div class="row"><span>'+esc(l)+'</span><div class="bar"><span style="width:'+(v/mx*100)+'%'+((c||cor)?';background:'+(String(c||cor).startsWith("#")?(c||cor):"var(--"+(c||cor)+")"):"")+'"></span></div><b class="num" style="text-align:right">'+esc((fmt||int)(v))+'</b></div>').join("")+'</div>';
}
function kpi(l,v,h,cls){return '<div class="kpi '+(cls||"")+'"><span class="l">'+esc(l)+'</span><span class="v">'+esc(v)+'</span><span class="h">'+esc(h)+'</span></div>'}
function proxDias(n){const out=[];for(let i=0;i<n;i++)out.push(diaKey(addDias(new Date().toISOString(),i)));return out}
/* capacidade em horas dos barbeiros ativos nos próximos n dias */
function capacidade(dias){const bs=S.barbeiros.filter(b=>b.ativo!==false);return dias.reduce((a,k)=>{const w=new Date(k+"T12:00:00").getDay();return a+bs.filter(b=>!(b.folga||[]).includes(w)).length*horasDia(w)},0)}

/* ---------- visões ---------- */
const pagIcone={"Pix":"Pix","Cartão de débito":"Débito","Cartão de crédito":"Crédito","Dinheiro":"Dinheiro","Clube":"Clube"};
const stCls=s=>s==="Atendido"?"good":s==="Faltou"?"bad":s==="Confirmado"?"neutral":s==="Cancelado"?"neutral":"mid";
function msgConfirma(a){return "Oi, "+primeiro(a.cliente)+"! Aqui é da Verus Studio Barber. Confirmando seu horário "+(diaKey(a.inicio)===diaKey(addDias(new Date().toISOString(),1))?"amanhã":diaKey(a.inicio)===hojeKey()?"hoje":"no dia "+dtFull(a.inicio))+" às "+hora(a.inicio)+" com "+barNome(a.barbeiroId)+" ("+servDe(a.servico).nome.toLowerCase()+"). Rua Platina, 266. Pode confirmar? Se não puder vir, avisa aqui que a gente libera o horário."}
function msgVolta(c,p){const b=barDe(c.barbeiroId);return "Fala, "+primeiro(c.nome)+"! Aqui é "+(b?(b.nome==="Duda"?"a Duda":"o "+b.nome):"a Verus")+". Já faz "+Math.floor(p.desde)+" dias do seu último corte. Bora deixar na régua de novo? Tenho horário essa semana, é só responder aqui que eu já reservo."}

function vInicio(){
  const at=atendidos().filter(a=>inPeriod(a.inicio));
  const ent=entradas().filter(e=>inPeriod(e[0]));const fat=ent.reduce((a,e)=>a+e[1],0);
  const hojeAt=atendidos().filter(a=>diaKey(a.inicio)===hojeKey());
  const fatHoje=entradas().filter(e=>diaKey(e[0])===hojeKey()).reduce((a,e)=>a+e[1],0);
  const pass=S.agend.filter(a=>["Atendido","Faltou"].includes(a.status)&&inPeriod(a.inicio));const falt=pass.filter(a=>a.status==="Faltou").length;
  const dias7=proxDias(7);const sem=ativosAg().filter(a=>dias7.includes(diaKey(a.inicio)));const horas=sem.reduce((x,a)=>x+N(a.min)/60,0);const cap=capacidade(dias7);
  const ativos=S.clube.filter(c=>["Ativo","Atrasado"].includes(c.status));const mrr=ativos.reduce((x,c)=>x+planoDe(c.plano).preco,0);
  const ticket=at.length?at.reduce((x,a)=>x+N(a.valor)+totProd(a),0)/at.length:0;
  const al=alertas();
  const hoje=S.agend.filter(a=>diaKey(a.inicio)===hojeKey()&&a.status!=="Cancelado").sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio)));
  const porServ={};at.forEach(a=>{const k=servDe(a.servico).nome;porServ[k]=(porServ[k]||0)+1});
  const vMes={};entradas().forEach(([d,v])=>{if(daysAgo(d)<0)return;const k=mesKey(d);vMes[k]=(vMes[k]||0)+v});
  const sum=S.clientes.map(c=>[c,perfil(c)]).filter(x=>x[1].sumido).sort((a,b)=>b[1].gasto-a[1].gasto);
  return head("Visão geral","Como está a Verus","A cadeira de hoje, o que entrou no caixa, o clube e quem está sumido. Tudo num lugar só.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Atendidos hoje",int(hojeAt.length),brl(fatHoje)+" no caixa · "+int(hoje.filter(a=>["Agendado","Confirmado"].includes(a.status)).length)+" ainda na agenda")
   +kpi("Faturamento",brl(fat),"comandas e clube no período")
   +kpi("Ticket médio",brl(ticket),"serviço e produto por atendimento")
   +kpi("Faltas",pass.length?pct(falt/pass.length,0):"—",falt+" de "+pass.length+" horários")
   +kpi("Agenda da semana",cap?pct(Math.min(1,horas/cap),0):"—",int(sem.length)+" horários · "+int(horas)+" h de cadeira")
   +kpi("Clube Verus",brl(mrr),"por mês · "+int(ativos.length)+" assinantes","accent")
   +'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Hoje na cadeira</h2><a class="btn sm" href="#agenda">Ver agenda</a></div>'
   +(hoje.length?'<ul class="wlist hoje">'+hoje.map(a=>'<li><span style="display:flex;gap:10px;align-items:center;min-width:0"><i class="dot" style="background:'+barCor(a.barbeiroId)+'"></i><span><b>'+hora(a.inicio)+'</b> · '+esc(a.cliente)+'<br><span class="faint">'+esc(barNome(a.barbeiroId))+' · '+esc(servDe(a.servico).nome)+(a.pagamento==="Clube"||a.clube?' · clube':"")+'</span></span></span><span class="chip '+stCls(a.status)+'">'+esc(a.status)+'</span></li>').join("")+'</ul>':'<div class="empty">'+(HORARIO[new Date().getDay()]?"Nenhum horário marcado para hoje.":"Hoje a Verus está fechada (domingo e segunda).")+'</div>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Precisa de atenção</h2><p>'+al.length+(al.length===1?" item":" itens")+'</p></div>'
   +(al.length?'<ul class="alerts">'+al.slice(0,7).map(([n,t,v])=>'<li><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span><a href="#'+v+'" style="color:inherit;text-decoration:none">'+t+'</a></span></li>').join("")+'</ul>':'<div class="empty">Tudo em dia.</div>')
   +'</section></div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Entrada por mês</h2><p>comandas e clube</p></div>'+barChart(Object.keys(vMes).sort().slice(1).slice(-6).map(k=>({l:mesNome(k),v:vMes[k]})),v=>v>=1000?"R$ "+(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil":brl(v))+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Serviços mais feitos</h2><p>no período</p></div>'+barras(Object.entries(porServ).sort((a,b)=>b[1]-a[1]))+'</section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Quem sumiu da cadeira</h2><a class="btn sm" href="#clientes">Ver todos</a></div>'
   +(sum.length?'<ul class="wlist">'+sum.slice(0,5).map(([c,p])=>'<li><span>'+esc(c.nome)+'<br><span class="faint">vinha a cada '+Math.round(p.intervalo)+' dias · último corte '+esc(ago(p.ult))+'</span></span><a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(c.telefone,msgVolta(c,p)))+'">Chamar</a></li>').join("")+'</ul>':'<div class="empty">Ninguém sumido. Todo mundo voltando no tempo de costume.</div>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Como pagaram</h2><p>no período</p></div>'+(()=>{const m={};ent.forEach(e=>{const k=e[2]==="Clube"?"Clube (mensalidade)":pagIcone[e[2]]||e[2]||"—";m[k]=(m[k]||0)+e[1]});return barras(Object.entries(m).sort((a,b)=>b[1]-a[1]),brl)})()+'</section>'
   +'</div>';
}

function vAgenda(){
  const dias=proxDias(7);
  const bs=S.barbeiros.filter(b=>b.ativo!==false);
  const filtroB=a=>S.agBarb==="Todos"||String(a.barbeiroId)===String(S.agBarb);
  let as=S.agVer==="proximas"?S.agend.filter(a=>(diaKey(a.inicio)>=hojeKey()&&a.status!=="Cancelado")||["Agendado","Confirmado"].includes(a.status)):S.agend.filter(a=>diaKey(a.inicio)<hojeKey()&&!["Agendado","Confirmado"].includes(a.status));
  as=as.filter(filtroB).sort((a,b)=>S.agVer==="proximas"?String(a.inicio).localeCompare(String(b.inicio)):String(b.inicio).localeCompare(String(a.inicio)));
  as=as.slice(0,S.agVer==="proximas"?80:40);
  const grupos={};as.forEach(a=>{const k=diaKey(a.inicio);(grupos[k]=grupos[k]||[]).push(a)});
  const sem=ativosAg().filter(a=>dias.includes(diaKey(a.inicio)));
  const horas=sem.reduce((x,a)=>x+N(a.min)/60,0),cap=capacidade(dias);
  const conf=sem.filter(a=>a.status==="Confirmado").length;
  const pass=S.agend.filter(a=>["Atendido","Faltou"].includes(a.status)&&inPeriod(a.inicio));const falt=pass.filter(a=>a.status==="Faltou").length;
  const trinks=sem.filter(a=>a.origem==="Trinks").length;
  const cel=(b,k)=>{const w=new Date(k+"T12:00:00").getDay();const h=ativosAg().concat(S.agend.filter(a=>a.status==="Atendido")).filter(a=>String(a.barbeiroId)===String(b.id)&&diaKey(a.inicio)===k).reduce((x,a)=>x+N(a.min)/60,0);const tot=horasDia(w);const fech=!tot||(b.folga||[]).includes(w);const r=tot?h/tot:0;const l=r>=.75?"l3":r>=.45?"l2":h>0?"l1":"";return '<td><div class="cel '+(fech&&!h?"off":l)+'">'+(fech&&!h?"fechado":h?pct(Math.min(1,r),0):"livre")+'</div></td>'};
  const card=a=>{const late=["Agendado","Confirmado"].includes(a.status)&&daysAgo(a.inicio)>N(a.min||30)/1440+1/24;const c=cliDe(a.clienteId);const pf=c?perfil(c):null;
    return '<article class="sess" style="--c:'+barCor(a.barbeiroId)+'"><div class="hr">'+hora(a.inicio)+'<small>'+fmtMin(a.min)+'</small></div>'
     +'<div class="bd"><div class="who"><b>'+esc(a.cliente)+'</b><span class="chip '+stCls(a.status)+'">'+esc(late?"Sem fechamento":a.status)+'</span>'+(a.clube||a.pagamento==="Clube"?'<span class="tag st">Clube</span>':"")+(pf&&pf.visitas===0&&a.status!=="Atendido"?'<span class="tag novo">1ª vez</span>':"")+'</div>'
     +'<div class="faint">'+esc(servDe(a.servico).nome)+' · '+esc(barNome(a.barbeiroId))+' · '+(a.clube||a.pagamento==="Clube"?"coberto pelo clube":brl(a.valor))+(a.origem?(a.origem==="Passou na frente"?" · encaixe na hora":' · marcou pelo '+esc(a.origem)):"")+'</div>'
     +(c&&c.pref?'<div class="ia"><b>Como gosta:</b> '+esc(c.pref)+'</div>':"")
     +(a.status==="Atendido"?'<div class="faint">Comanda: '+brl(totComanda(a))+' · '+esc(a.pagamento||"—")+((a.produtos||[]).length?' · '+esc(a.produtos.map(p=>p.nome).join(", ")):"")+'</div>':"")+'</div>'
     +'<div class="acts">'+(["Agendado","Confirmado"].includes(a.status)?(a.status==="Agendado"&&a.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" data-act="confirmarAg" data-id="'+esc(a.id)+'" href="'+esc(waLink(a.telefone,msgConfirma(a)))+'">Confirmar</a>':"")
       +'<button class="btn sm pri" data-act="atender" data-id="'+esc(a.id)+'">Fechar comanda</button><button class="btn sm" data-act="faltou" data-id="'+esc(a.id)+'">Faltou</button>':"")
       +'<button class="btn sm" data-act="editarAg" data-id="'+esc(a.id)+'">Editar</button></div></article>'};
  return head("Agenda","Cadeira da Duda e do Léo","Horários por dia e por barbeiro, de terça a sábado. Confirmação vai pelo WhatsApp na véspera e, quando o cliente sai, o horário vira comanda.",'<button class="btn" data-act="encaixe">Encaixe agora</button><button class="btn pri" data-act="novoAg">Marcar horário</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Próximos 7 dias",int(sem.length)+" horários",int(horas)+" h de cadeira")+kpi("Ocupação",cap?pct(Math.min(1,horas/cap),0):"—","de "+int(cap)+" h abertas na semana")+kpi("Confirmados",sem.length?pct(conf/sem.length,0):"—",conf+" de "+sem.length+" da semana")+kpi("Vieram pelo Trinks",sem.length?pct(trinks/sem.length,0):"—","o resto pelo WhatsApp e Direct")+kpi("Faltas",pass.length?pct(falt/pass.length,0):"—",falt+" no período · cada falta é cadeira vazia","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Ocupação da semana</h2><p>quanto da cadeira já está marcado</p></div><div class="ocupwrap"><table class="ocup"><thead><tr><th></th>'+dias.map(k=>{const [,m,d]=k.split("-").map(Number);const w=new Date(k+"T12:00:00").getDay();return '<th>'+(k===hojeKey()?"hoje":SEMANA[w])+'<br><span class="faint">'+d+'/'+m+'</span></th>'}).join("")+'</tr></thead><tbody>'
   +bs.map(b=>'<tr><td class="nm"><span class="mini">'+foto(b.foto,iniciais(b.nome),"av-sm")+esc(b.nome)+'</span></td>'+dias.map(k=>cel(b,k)).join("")+'</tr>').join("")+'</tbody></table></div><p class="faint">Dia com cadeira livre é dia de mandar a mensagem de volta para quem sumiu.</p></section>'
   +'<div class="chips-filter">'+[["Todos","Todos"],...bs.map(b=>[String(b.id),b.nome])].map(([v,l])=>'<button data-act="filtroBarb" data-v="'+esc(v)+'" class="'+(String(S.agBarb)===v?"on":"")+'">'+esc(l)+'</button>').join("")+'<span style="width:12px"></span>'+[["proximas","Hoje e próximos"],["passadas","Já aconteceram"]].map(([v,l])=>'<button data-act="agVer" data-v="'+v+'" class="'+(S.agVer===v?"on":"")+'">'+l+'</button>').join("")+'</div>'
   +(as.length?Object.keys(grupos).map(k=>'<div class="ag-dia"><h3><b>'+esc(diaNome(k))+'</b> '+grupos[k].length+' horário'+(grupos[k].length===1?"":"s")+'</h3>'+grupos[k].map(card).join("")+'</div>').join("")
    :'<div class="empty">Nenhum horário aqui.</div>');
}

function vCaixa(){
  const dias=[];for(let i=0;i<14;i++){const k=diaKey(addDias(new Date().toISOString(),-i));if(HORARIO[new Date(k+"T12:00:00").getDay()])dias.push(k)}
  const dia=S.caixaDia&&dias.includes(S.caixaDia)?S.caixaDia:dias[0];
  const coms=atendidos().filter(a=>diaKey(a.inicio)===dia).sort((a,b)=>String(b.inicio).localeCompare(String(a.inicio)));
  const mens=pagoClube().filter(e=>diaKey(e[0])===dia);
  const abertas=dia===hojeKey()?S.agend.filter(a=>diaKey(a.inicio)===dia&&["Agendado","Confirmado"].includes(a.status)&&daysAgo(a.inicio)>0):[];
  const tot=coms.reduce((x,a)=>x+totComanda(a),0)+mens.reduce((x,e)=>x+e[1],0);
  const porPag={};coms.forEach(a=>{const v=totComanda(a);if(!v)return;const k=a.pagamento||"—";porPag[k]=(porPag[k]||0)+v});mens.forEach(e=>{porPag["Mensalidade do clube"]=(porPag["Mensalidade do clube"]||0)+e[1]});
  const prod=coms.reduce((x,a)=>x+totProd(a),0);const gorj=coms.reduce((x,a)=>x+N(a.gorjeta),0);
  const rep=S.barbeiros.map(b=>{const cs=coms.filter(a=>String(a.barbeiroId)===String(b.id));const serv=cs.reduce((x,a)=>x+N(a.valor),0);return {b,n:cs.length,serv,rep:Math.round(serv*N(b.repasse)/100),gorj:cs.reduce((x,a)=>x+N(a.gorjeta),0)}});
  const sem=[];for(let i=6;i>=0;i--){const k=diaKey(addDias(new Date().toISOString(),-i));const w=new Date(k+"T12:00:00").getDay();if(!HORARIO[w])continue;sem.push({l:SEMANA[w]+" "+Number(k.slice(8)),v:entradas().filter(e=>diaKey(e[0])===k).reduce((x,e)=>x+e[1],0)})}
  return head("Comandas e caixa","Caixa de "+(dia===hojeKey()?"hoje":diaNome(dia).toLowerCase()),"Cada atendimento vira uma comanda com o serviço, os produtos e a forma de pagamento. No fim do dia o caixa fecha sozinho, separado por Pix, cartão e dinheiro, com a parte de cada barbeiro.",'<select data-act="caixaDia" aria-label="Dia do caixa">'+dias.map(k=>'<option value="'+k+'"'+(k===dia?" selected":"")+'>'+esc(diaNome(k))+'</option>').join("")+'</select><button class="btn pri" data-act="encaixe">Nova comanda</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Entrou no dia",brl(tot),int(coms.length)+" comandas"+(mens.length?" e "+mens.length+" mensalidades":""))+kpi("Ticket médio",coms.length?brl(coms.reduce((x,a)=>x+N(a.valor)+totProd(a),0)/coms.length):"—","serviço e produto")+kpi("Produtos",brl(prod),int(coms.reduce((x,a)=>x+(a.produtos||[]).length,0))+" vendidos")+kpi("Pelo clube",int(coms.filter(a=>a.pagamento==="Clube").length),"atendimentos já pagos na mensalidade")+kpi("Gorjetas",brl(gorj),"vão direto para o barbeiro","accent")+'</div>'
   +(abertas.length?'<section class="panel warnp"><div class="panel-h"><h2>Comandas para fechar</h2><p>'+abertas.length+' horário'+(abertas.length===1?"":"s")+' de hoje que já passaram</p></div><ul class="wlist">'+abertas.map(a=>'<li><span><b>'+hora(a.inicio)+'</b> · '+esc(a.cliente)+'<br><span class="faint">'+esc(servDe(a.servico).nome)+' · '+esc(barNome(a.barbeiroId))+'</span></span><span style="display:flex;gap:6px"><button class="btn sm pri" data-act="atender" data-id="'+esc(a.id)+'">Fechar</button><button class="btn sm" data-act="faltou" data-id="'+esc(a.id)+'">Faltou</button></span></li>').join("")+'</ul></section>':"")
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Fechamento do caixa</h2><p>por forma de pagamento</p></div>'+barras(Object.entries(porPag).sort((a,b)=>b[1]-a[1]),brl)+'<ul class="wlist" style="margin-top:12px"><li><span>Total do dia</span><b class="num">'+brl(tot)+'</b></li><li><span>Dinheiro que tem que estar na gaveta</span><b class="num">'+brl(porPag["Dinheiro"]||0)+'</b></li></ul></section>'
   +'<section class="panel"><div class="panel-h"><h2>Parte de cada barbeiro</h2><p>sobre os serviços do dia</p></div><ul class="wlist">'+rep.map(r=>'<li><span class="mini">'+foto(r.b.foto,iniciais(r.b.nome),"av-sm")+'<span><b>'+esc(r.b.nome)+'</b><br><span class="faint">'+int(r.n)+' atendimentos · '+brl(r.serv)+' em serviços'+(r.gorj?' · '+brl(r.gorj)+' de gorjeta':"")+'</span></span></span><b class="num">'+(N(r.b.repasse)?brl(r.rep)+' <span class="faint">('+int(r.b.repasse)+'%)</span>':'<span class="faint">dona</span>')+'</b></li>').join("")+'</ul><p class="faint">Atendimento pelo clube entra no repasse pelo valor da tabela, pago no fim do mês.</p></section>'
   +'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Comandas do dia</h2><p>'+coms.length+'</p></div>'
   +(coms.length?'<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Hora</th><th>Barbeiro</th><th>Serviço</th><th>Produtos</th><th>Pagamento</th><th class="r">Total</th></tr></thead><tbody>'
     +coms.map(a=>'<tr><td><b>'+esc(a.cliente)+'</b></td><td>'+hora(a.inicio)+'</td><td>'+esc(barNome(a.barbeiroId))+'</td><td>'+esc(servDe(a.servico).nome)+'<div class="faint">'+(a.pagamento==="Clube"?"clube":brl(a.valor))+'</div></td><td>'+((a.produtos||[]).length?esc(a.produtos.map(p=>p.nome).join(", "))+'<div class="faint">'+brl(totProd(a))+'</div>':'<span class="faint">—</span>')+'</td><td><span class="tag">'+esc(pagIcone[a.pagamento]||a.pagamento||"—")+'</span></td><td class="r"><b>'+brl(totComanda(a))+'</b></td></tr>').join("")+'</tbody></table></div>'
     :'<div class="empty">Nenhuma comanda neste dia.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Últimos dias</h2><p>entrada por dia aberto</p></div>'+barChart(sem,v=>v>=1000?(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil":brl(v))+'</section>';
}

function vClientes(){
  const ps=S.clientes.map(c=>[c,perfil(c)]);
  const mesAtual=new Date().getMonth()+1;
  const aniv=([c])=>c.aniver&&Number(String(c.aniver).slice(0,2))===mesAtual;
  const F={"Todos":()=>true,"Sumidos":x=>x[1].sumido,"Aniversariantes":aniv,"Clube":x=>!!x[1].assin,"Novos":x=>x[1].visitas<=1&&daysAgo(x[0].criadoEm)<45};
  let ls=ps.filter(F[S.cliFiltro]||F.Todos).sort((a,b)=>S.cliFiltro==="Sumidos"?b[1].gasto-a[1].gasto:(a[1].desde??999)-(b[1].desde??999));
  const ativos=ps.filter(x=>x[1].desde!=null&&x[1].desde<=60);
  const novos=ps.filter(x=>x[1].vs.length&&daysAgo(x[1].vs[0].inicio)<=90&&daysAgo(x[1].vs[0].inicio)>=30);
  const voltaram=novos.filter(x=>x[1].vs.length>1&&diasEntre(x[1].vs[0].inicio,x[1].vs[1].inicio)<=30).length;
  const freq=media(ps.map(x=>x[1].intervalo).filter(x=>x));
  const sum=ps.filter(x=>x[1].sumido);
  return head("Clientes","Quem senta na cadeira","Cada cliente com as visitas, o barbeiro de costume, como gosta do corte e de quantos em quantos dias costuma voltar. Quem passa do tempo de costume entra em “Sumidos” com a mensagem pronta.",'<button class="btn pri" data-act="novoCli">Cadastrar cliente</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Clientes ativos",int(ativos.length),"vieram nos últimos 60 dias")+kpi("Voltam a cada",freq?Math.round(freq)+" dias":"—","em média")+kpi("Novos que voltaram",novos.length?pct(voltaram/novos.length,0):"—","2ª visita em até 30 dias")+kpi("Sumidos",int(sum.length),brl(sum.reduce((x,[,p])=>x+N(p.ticket)*30/Math.max(14,N(p.intervalo)),0))+" por mês parados")+kpi("Aniversariantes",int(ps.filter(aniv).length),"neste mês · um mimo traz de volta","accent")+'</div>'
   +'<div class="chips-filter">'+Object.keys(F).map(f=>'<button data-act="filtroCli" data-v="'+esc(f)+'" class="'+(S.cliFiltro===f?"on":"")+'">'+esc(f)+' · '+ps.filter(F[f]).length+'</button>').join("")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.slice(0,60).map(([c,p])=>{
      const st=p.sumido?["bad","Sumido"]:p.prox?["good","Marcado "+dt(p.prox.inicio)]:p.visitas<=1?["neutral","Novo"]:["neutral","Em dia"];
      return '<article class="lead"><div class="mini">'+'<span class="ph0 av-c" style="--c:'+barCor(c.barbeiroId)+'">'+esc(iniciais(c.nome))+'</span><div style="min-width:0"><div class="who"><b>'+esc(c.nome)+'</b><span class="chip '+st[0]+'">'+esc(st[1])+'</span>'+(p.assin?'<span class="tag st">'+esc(planoDe(p.assin.plano).nome)+'</span>':"")+(aniv([c])?'<span class="tag novo">aniversário '+esc(String(c.aniver).slice(3)+"/"+String(c.aniver).slice(0,2))+'</span>':"")+'</div>'
       +'<div class="ficha" style="margin:8px 0 6px"><span>'+int(p.visitas)+' visita'+(p.visitas===1?"":"s")+'</span>'+(p.intervalo?'<span>volta a cada '+Math.round(p.intervalo)+' dias</span>':"")+(p.ticket?'<span>ticket '+brl(p.ticket)+'</span>':"")+'<span>com '+esc(barNome(c.barbeiroId))+'</span></div>'
       +'<div class="faint">'+esc(fmtTel(c.telefone))+(p.ult?' · último corte '+esc(ago(p.ult))+' ('+esc(servDe(p.vs[p.vs.length-1].servico).nome.toLowerCase())+')':' · ainda não veio')+(c.origem?' · chegou pelo '+esc(c.origem):"")+'</div>'
       +(c.pref?'<div class="ia"><b>Como gosta:</b> '+esc(c.pref)+'</div>':"")+'</div></div>'
       +'<div class="acts">'+(c.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(c.telefone,p.sumido?msgVolta(c,p):aniv([c])?"Feliz aniversário, "+primeiro(c.nome)+"! Presente da Verus: o bigode é por nossa conta no seu próximo corte este mês. Bora marcar?":"Fala, "+primeiro(c.nome)+"! Aqui é da Verus Studio Barber."))+'">'+(p.sumido?"Chamar de volta":aniv([c])?"Parabéns":"WhatsApp")+'</a>':"")
       +(!p.prox?'<button class="btn sm pri" data-act="agendarCli" data-id="'+esc(c.id)+'">Marcar</button>':"")
       +'<button class="btn sm" data-act="editarCli" data-id="'+esc(c.id)+'">Editar</button></div></article>'}).join("")+'</div>'+(ls.length>60?'<p class="faint">Mostrando 60 de '+ls.length+'. Use a busca no topo para achar alguém.</p>':"")
     :'<div class="empty">Ninguém aqui.</div>');
}

function vFunis(){
  const f=funDe(S.funilSel);
  const its=S.funil.filter(x=>x.tipo===f.k);
  const cols=f.etapas.map(([k,l])=>{const it=its.filter(n=>n.etapa===k).sort((a,b)=>String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)));return {k,l,it,tot:it.reduce((a,n)=>a+N(n.valor),0)}});
  const fim=f.etapas[f.etapas.length-2][0];
  const ganhos=its.filter(n=>n.etapa===fim||(f.k==="trancas"&&["marcado","feito"].includes(n.etapa))||(f.k==="novo"&&["voltou","fiel"].includes(n.etapa)));
  const perd=its.filter(n=>n.etapa==="perdido");
  const abertos=its.filter(n=>!["perdido",fim].includes(n.etapa));
  const k1=f.k==="novo"?[kpi("Chamaram",int(its.length),"contatos neste funil"),kpi("Vieram",int(its.filter(n=>["veio","voltou","fiel"].includes(n.etapa)).length),"fizeram a 1ª visita"),kpi("Voltaram",int(its.filter(n=>["voltou","fiel"].includes(n.etapa)).length),"a meta deste funil"),kpi("Viraram fixos",int(its.filter(n=>n.etapa==="fiel").length),"3 visitas ou mais","accent")]
    :f.k==="trancas"?[kpi("Em conversa",int(abertos.length),brl(abertos.reduce((a,n)=>a+N(n.valor),0))+" em orçamentos"),kpi("Sinais a receber",int(cols[1].it.length),brl(cols[1].it.reduce((a,n)=>a+Math.round(N(n.valor)*SINAL_TRANCAS),0))),kpi("Fechadas",int(ganhos.length),brl(ganhos.reduce((a,n)=>a+N(n.valor),0))),kpi("Fechamento",ganhos.length+perd.length?pct(ganhos.length/(ganhos.length+perd.length),0):"—","dos decididos","accent")]
    :[kpi("Interessados",int(abertos.length),"perguntaram ou receberam a proposta"),kpi("Assinaram",int(ganhos.length),brl(ganhos.reduce((a,n)=>a+N(n.valor),0))+"/mês a mais"),kpi("Não quiseram",int(perd.length),"motivo anotado"),kpi("Conversão",ganhos.length+perd.length?pct(ganhos.length/(ganhos.length+perd.length),0):"—","das propostas decididas","accent")];
  const msg=n=>f.k==="trancas"?(n.etapa==="pediu"?"Oi, "+primeiro(n.nome)+"! Aqui é a Duda, da Verus. Vi sua referência de tranças. Pelo modelo e comprimento fica em "+brl(n.valor||200)+", umas "+(N(n.valor)>=300?"3":"2")+" horas. Quer que eu reserve um horário?":"Oi, "+primeiro(n.nome)+"! Para segurar sua data das tranças, o sinal é de "+brl(Math.round(N(n.valor||200)*SINAL_TRANCAS))+" no Pix, abatido no dia. Posso mandar a chave?")
    :f.k==="clube"?"Fala, "+primeiro(n.nome)+"! Você vem quase todo mês, então o Clube Verus compensa: "+planoDe(n.plano||"corte").nome+" por "+brl(planoDe(n.plano||"corte").preco)+"/mês, "+planoDe(n.plano||"corte").txt.toLowerCase()+" Quer entrar?"
    :n.etapa==="chamou"?"Fala, "+primeiro(n.nome)+"! Aqui é da Verus Studio Barber. Corte sai R$ 55 e corte com barba R$ 110. Qual dia fica bom pra você?":"Fala, "+primeiro(n.nome)+"! Curtiu o corte? Já faz uns dias, bora marcar o próximo pra manter na régua?";
  return head("Funis","Um funil para cada tipo de venda","Cada funil tem a sua cor, as suas etapas e a sua regra. Arraste o cartão ou mude a etapa nele.",'<button class="btn pri" data-act="novoFunil">Adicionar contato</button>')
   +stateMsg()+exemploBanner()
   +'<div class="tabs" role="tablist">'+FUNIS.map(x=>'<button role="tab" aria-selected="'+(x.k===f.k)+'" data-act="trocaFunil" data-v="'+x.k+'" class="'+(x.k===f.k?"on":"")+'" style="--c:'+x.cor+'"><i></i>'+esc(x.nome)+'<span>'+S.funil.filter(n=>n.tipo===x.k&&n.etapa!=="perdido").length+'</span></button>').join("")+'</div>'
   +'<div class="banner regra" style="--c:'+f.cor+'"><b>Regra do funil</b><span>'+esc(f.regra)+'</span></div>'
   +'<div class="kpis">'+k1.join("")+'</div>'
   +'<div class="board" style="--fc:'+f.cor+'">'+cols.map(c=>'<div class="col" data-col="'+c.k+'"><div class="col-h"><b>'+esc(c.l)+' · '+c.it.length+'</b><span class="num">'+(c.tot?brl(c.tot):"")+'</span></div>'
     +(c.it.length?c.it.map(n=>'<div class="card" draggable="true" data-neg="'+esc(n.id)+'" title="Clique para editar" style="border-left:3px solid '+f.cor+'"><span class="t">'+esc(n.nome)+'</span>'
       +'<span class="carro">'+esc(n.obs||"")+'</span>'
       +'<div class="meta">'+(N(n.valor)?'<b class="num">'+brl(n.valor)+(f.k==="clube"?"/mês":"")+'</b>':'<span></span>')+'<span class="tag">'+esc(n.origem||"—")+'</span></div>'
       +(n.etapa==="perdido"&&n.motivo?'<span class="chip bad" style="align-self:flex-start">'+esc(n.motivo)+'</span>':"")
       +'<div class="meta"><span class="faint">'+esc(ago(n.atualizadoEm))+'</span><select data-act="etapaFun" data-id="'+esc(n.id)+'" aria-label="Mudar etapa">'+f.etapas.map(([k,l])=>'<option value="'+k+'"'+(k===n.etapa?" selected":"")+'>'+l+'</option>').join("")+'</select></div>'
       +(n.telefone&&!["perdido","fiel","feito","assinou"].includes(n.etapa)?'<a class="btn sm wa" target="_blank" rel="noopener" data-act="respondeuFun" data-id="'+esc(n.id)+'" href="'+esc(waLink(n.telefone,msg(n)))+'">WhatsApp</a>':"")+'</div>').join(""):'<p class="faint" style="padding:4px">Vazio</p>')
     +'</div>').join("")+'</div>'
   +(()=>{if(!perd.length)return "";const m={};perd.forEach(n=>{const k=n.motivo||"Sem motivo anotado";m[k]=(m[k]||0)+1});return '<section class="panel"><div class="panel-h"><h2>Por que não foi</h2><p>'+perd.length+' neste funil</p></div>'+barras(Object.entries(m).sort((a,b)=>b[1]-a[1]),null,"bad")+'</section>'})();
}

function vClube(){
  const cs=S.clube.slice().sort((a,b)=>(a.status==="Atrasado"?-1:0)-(b.status==="Atrasado"?-1:0)||String(a.cliente).localeCompare(String(b.cliente)));
  const ativos=S.clube.filter(c=>["Ativo","Atrasado"].includes(c.status));
  const mrr=ativos.reduce((x,c)=>x+planoDe(c.plano).preco,0);
  const canc=S.clube.filter(c=>c.status==="Cancelado"&&inPeriod(c.canceladoEm));
  const mes=mesKey(new Date().toISOString());
  const uso=c=>atendidos().filter(a=>String(a.clienteId)===String(c.clienteId)&&a.pagamento==="Clube"&&daysAgo(a.inicio)<=30);
  const usoTab=c=>uso(c).reduce((x,a)=>x+servDe(a.servico).preco,0);
  const usoMed=media(ativos.map(c=>uso(c).length));
  const vale=ativos.reduce((x,c)=>x+usoTab(c),0);
  /* candidatos: vêm a cada 21 dias ou menos e não são do clube */
  const cand=S.clientes.map(c=>[c,perfil(c)]).filter(([c,p])=>!p.assin&&p.intervalo&&p.intervalo<=24&&p.visitas>=3&&!p.sumido).sort((a,b)=>a[1].intervalo-b[1].intervalo);
  return head("Clube Verus","Assinatura mensal","Cliente paga um valor fixo por mês e corta quando quiser. Para a barbearia, é dinheiro certo no começo do mês e cliente que não troca de barbeiro. A cobrança vai no Pix automático.",'<button class="btn pri" data-act="novoAssin">Nova assinatura</button>')
   +stateMsg()+exemploBanner("Os planos e os valores são uma sugestão para a Duda aprovar. Assinantes e números são de exemplo.")
   +'<div class="kpis">'+kpi("Assinantes",int(ativos.length),int(ativos.filter(c=>c.status==="Atrasado").length)+" com mensalidade atrasada")+kpi("Receita fixa",brl(mrr),"por mês, entra antes do primeiro corte do mês")+kpi("Uso médio",usoMed!=null?usoMed.toLocaleString("pt-BR",{maximumFractionDigits:1})+" visitas":"—","por assinante nos últimos 30 dias")+kpi("Valeria avulso",brl(vale),"o que os assinantes usaram pela tabela")+kpi("Cancelaram",int(canc.length),"no período","accent")+'</div>'
   +'<div class="planos">'+PLANOS.map(p=>{const n=ativos.filter(c=>c.plano===p.k).length;return '<article class="plano"><div class="plano-h"><span class="kicker">'+esc(p.nome)+'</span><b>'+brl(p.preco)+'<small>/mês</small></b></div><p class="muted">'+esc(p.txt)+'</p><div class="ficha">'+p.cobre.map(k=>'<span>'+esc(servDe(k).nome)+'</span>').join("")+'</div><div class="faint">'+n+' assinante'+(n===1?"":"s")+' · '+brl(n*p.preco)+'/mês · empata com '+(p.preco/servDe(p.k==="completo"?"corte_barba":"corte").preco).toLocaleString("pt-BR",{maximumFractionDigits:1})+' '+(p.k==="completo"?"cortes com barba":"cortes")+' avulsos</div></article>'}).join("")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Assinantes</h2><p>'+cs.length+'</p></div>'
   +(cs.length?'<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Plano</th><th>Situação</th><th>Vence dia</th><th class="r">Usou em 30 dias</th><th class="r">Pela tabela</th><th></th></tr></thead><tbody>'
     +cs.map(c=>{const u=uso(c);const st=c.status==="Ativo"?"good":c.status==="Atrasado"?"bad":"neutral";return '<tr><td><b>'+esc(c.cliente)+'</b><div class="faint">desde '+esc(dtFull(c.inicio))+'</div></td><td>'+esc(planoDe(c.plano).nome)+'<div class="faint">'+brl(planoDe(c.plano).preco)+'/mês</div></td><td><span class="chip '+st+'">'+esc(c.status)+'</span>'+(c.status==="Cancelado"&&c.motivo?'<div class="faint">'+esc(c.motivo)+'</div>':"")+'</td><td>'+int(c.venc)+'</td><td class="r">'+int(u.length)+' visita'+(u.length===1?"":"s")+'</td><td class="r">'+brl(usoTab(c))+'</td><td>'+(c.status==="Atrasado"&&c.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(c.telefone,"Oi, "+primeiro(c.cliente)+"! A mensalidade do "+planoDe(c.plano).nome+" ("+brl(planoDe(c.plano).preco)+") venceu dia "+c.venc+". Segue o Pix para manter seus cortes liberados. Qualquer coisa, chama aqui."))+'">Cobrar</a> ':"")+(c.status==="Atrasado"?'<button class="btn sm pri" data-act="pagouClube" data-id="'+esc(c.id)+'">Pagou</button> ':"")+'<button class="btn sm" data-act="editarAssin" data-id="'+esc(c.id)+'">Editar</button></td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">Nenhum assinante ainda.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Quem já devia estar no clube</h2><p>vem a cada 3 semanas ou menos e paga avulso</p></div>'
   +(cand.length?'<ul class="wlist">'+cand.slice(0,8).map(([c,p])=>{const gastoMes=N(p.ticket)*30/p.intervalo;const pl=p.ticket>=95?planoDe("completo"):planoDe("corte");return '<li><span>'+esc(c.nome)+'<br><span class="faint">vem a cada '+Math.round(p.intervalo)+' dias · gasta uns '+brl(gastoMes)+'/mês avulso · '+esc(pl.nome)+' sai '+brl(pl.preco)+'</span></span><button class="btn sm" data-act="ofertaClube" data-id="'+esc(c.id)+'" data-plano="'+pl.k+'">Oferecer</button></li>'}).join("")+'</ul>':'<div class="empty">Nenhum candidato agora.</div>')+'</section>';
}

function vProdutos(){
  const ps=S.produtos.slice().sort((a,b)=>(N(a.estoque)<=N(a.minimo)?-1:0)-(N(b.estoque)<=N(b.minimo)?-1:0)||String(a.nome).localeCompare(String(b.nome)));
  const vend={};atendidos().filter(a=>inPeriod(a.inicio)).forEach(a=>(a.produtos||[]).forEach(p=>{const k=String(p.id||p.nome);const x=vend[k]=vend[k]||{q:0,v:0};x.q+=Math.max(1,N(p.q));x.v+=N(p.v)*Math.max(1,N(p.q))}));
  const totV=Object.values(vend).reduce((x,v)=>x+v.v,0),totQ=Object.values(vend).reduce((x,v)=>x+v.q,0);
  const lucro=S.produtos.reduce((x,p)=>{const v=vend[String(p.id)];return x+(v?v.q*(N(p.preco)-N(p.custo)):0)},0);
  const parado=S.produtos.reduce((x,p)=>x+N(p.estoque)*N(p.custo),0);
  const at=atendidos().filter(a=>inPeriod(a.inicio));const comProd=at.filter(a=>(a.produtos||[]).length).length;
  return head("Produtos","Bancada Fox for Men","Os produtos que a Verus usa e vende, parceria oficial com a Fox for Men. Venda entra pela comanda e baixa o estoque sozinha.",'<button class="btn pri" data-act="novoProd">Cadastrar produto</button>')
   +stateMsg()+exemploBanner("A marca parceira é real (Fox for Men). Lista de produtos, preços, custos e estoque são de exemplo até a Verus passar a tabela.")
   +'<div class="kpis">'+kpi("Vendido no período",brl(totV),int(totQ)+" unidades")+kpi("Lucro nos produtos",brl(lucro),"preço menos custo")+kpi("Atendimentos com produto",at.length?pct(comProd/at.length,0):"—","meta sugerida: 1 a cada 4")+kpi("Dinheiro parado",brl(parado),"estoque pelo custo")+kpi("Para repor",int(S.produtos.filter(p=>N(p.estoque)<=N(p.minimo)).length),"no mínimo ou abaixo","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Estoque</h2><p>'+ps.length+' produtos</p></div>'
   +(ps.length?'<div class="tablewrap"><table><thead><tr><th>Produto</th><th class="r">Preço</th><th class="r">Margem</th><th class="r">Vendidos</th><th class="r">Estoque</th><th></th></tr></thead><tbody>'
     +ps.map(p=>{const v=vend[String(p.id)]||{q:0,v:0};const baixo=N(p.estoque)<=N(p.minimo);return '<tr><td><b>'+esc(p.nome)+'</b><div class="faint">'+esc(p.marca||"")+'</div></td><td class="r">'+brl(p.preco)+'</td><td class="r">'+(N(p.preco)?pct((N(p.preco)-N(p.custo))/N(p.preco),0):"—")+'</td><td class="r">'+int(v.q)+'</td><td class="r"><span class="chip '+(baixo?"bad":N(p.estoque)<=N(p.minimo)*2?"mid":"good")+'">'+int(p.estoque)+' un.</span><div class="faint">mínimo '+int(p.minimo)+'</div></td><td><button class="btn sm'+(baixo?" pri":"")+'" data-act="reporProd" data-id="'+esc(p.id)+'">Repor</button> <button class="btn sm" data-act="editarProd" data-id="'+esc(p.id)+'">Editar</button></td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">Nenhum produto cadastrado.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Mais vendidos</h2><p>no período</p></div>'+barras(S.produtos.map(p=>[p.nome,(vend[String(p.id)]||{q:0}).q]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]))+'</section>';
}

function vBarbeiros(){
  const st=S.barbeiros.map(b=>{const id=String(b.id);
    const as=S.agend.filter(a=>String(a.barbeiroId)===id&&inPeriod(a.inicio));
    const at=as.filter(a=>a.status==="Atendido"),fa=as.filter(a=>a.status==="Faltou");
    const serv=at.reduce((x,a)=>x+(a.pagamento==="Clube"?servDe(a.servico).preco:N(a.valor)),0);
    const prod=at.reduce((x,a)=>x+totProd(a),0);
    const cls=new Set(at.map(a=>String(a.clienteId)));const fixos=S.clientes.filter(c=>String(c.barbeiroId)===id&&perfil(c).visitas>=3).length;
    const horas=at.reduce((x,a)=>x+N(a.min)/60,0);
    const prox=ativosAg().filter(a=>String(a.barbeiroId)===id&&proxDias(7).includes(diaKey(a.inicio))).reduce((x,a)=>x+N(a.min)/60,0);
    return {b,at:at.length,fa:fa.length,tot:at.length+fa.length,serv,prod,rep:Math.round(serv*N(b.repasse)/100),cls:cls.size,fixos,horas,prox,ticket:at.length?(serv+prod)/at.length:0,gorj:at.reduce((x,a)=>x+N(a.gorjeta),0)}});
  const tot=st.reduce((x,s)=>x+s.serv+s.prod,0),rep=st.reduce((x,s)=>x+s.rep,0);
  return head("Barbeiros","Quem está na cadeira","Atendimentos, faturamento, clientes fixos e repasse de cada um no período. O repasse é a parte combinada com o barbeiro; o resto fica com a casa.",'<button class="btn pri" data-act="novoBarb">Cadastrar barbeiro</button>')
   +stateMsg()+exemploBanner("Nomes, fotos e especialidades são os reais do site. Porcentagem de repasse e números são de exemplo.")
   +'<div class="kpis">'+kpi("Na equipe",int(S.barbeiros.filter(b=>b.ativo!==false).length),"com agenda aberta")+kpi("Faturado no período",brl(tot),"serviços (clube pela tabela) e produtos")+kpi("Repasse",brl(rep),tot?pct(rep/tot,0)+" do faturado":"—")+kpi("Fica com a casa",brl(tot-rep),"antes de aluguel e material","accent")+'</div>'
   +'<div class="arts">'+st.map(x=>'<article class="art" style="--c:'+barCor(x.b.id)+'"><div class="art-h">'+foto(x.b.foto,iniciais(x.b.nome),"av")+'<div><b>'+esc(x.b.nome)+'</b> <span class="faint">· '+esc(x.b.papel||"")+'</span>'+(x.b.ativo===false?' <span class="tag">fora da agenda</span>':"")+'<div class="ficha" style="margin-top:6px">'+(x.b.esp||[]).map(e=>'<span>'+esc(e)+'</span>').join("")+'</div></div></div>'
     +'<div class="nums"><div><span>Atendimentos</span><b>'+int(x.at)+'</b></div><div><span>Horas de cadeira</span><b>'+int(x.horas)+'</b></div><div><span>Faturado</span><b>'+brl(x.serv+x.prod)+'</b></div><div><span>Ticket médio</span><b>'+brl(x.ticket)+'</b></div><div><span>Clientes fixos</span><b>'+int(x.fixos)+'</b></div><div><span>Faltas</span><b>'+(x.tot?pct(x.fa/x.tot,0):"—")+'</b></div><div><span>'+(N(x.b.repasse)?"Repasse ("+int(x.b.repasse)+"%)":"Repasse")+'</span><b>'+(N(x.b.repasse)?brl(x.rep):"dona")+'</b></div><div><span>Próximos 7 dias</span><b>'+int(x.prox)+' h</b></div></div>'
     +(N(x.b.repasse)?'<div class="split" title="Repasse e casa"><i style="width:'+N(x.b.repasse)+'%;background:var(--c)"></i><i style="flex:1;background:rgba(205,220,255,.12)"></i></div>':"")
     +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="faint">'+(x.gorj?brl(x.gorj)+" de gorjeta no período":"")+'</span><button class="btn sm" data-act="editarBarb" data-id="'+esc(x.b.id)+'">Editar</button></div></article>').join("")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Trabalhos da casa</h2><p>do site e do Instagram</p></div><div class="galeria">'+[1,2,3,4,5,6,7,8].map(i=>'<img src="img/cortes/corte'+i+'.webp" alt="Corte feito na Verus" loading="lazy">').join("")+'</div></section>';
}

function vMarketing(){
  const camp=S.campanhas.filter(c=>mesInPeriod(c.mes)).sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const pagas=camp.filter(c=>c.plataforma!=="Instagram (sem anúncio)");
  const inv=pagas.reduce((a,c)=>a+N(c.investimento),0),imp=camp.reduce((a,c)=>a+N(c.impressoes),0),ld=pagas.reduce((a,c)=>a+N(c.leads),0);
  const novos=S.clientes.map(c=>[c,perfil(c)]).filter(([c,p])=>p.vs.length&&inPeriod(p.vs[0].inicio));
  const porOrig={};novos.forEach(([c,p])=>{const k=c.origem||"—";const x=porOrig[k]=porOrig[k]||{n:0,volta:0,fat:0};x.n++;if(p.visitas>1)x.volta++;x.fat+=p.gasto});
  const pagosNovos=novos.filter(([c])=>["Anúncio (Meta)","Google"].includes(c.origem));const fatP=pagosNovos.reduce((x,[,p])=>x+p.gasto,0);
  const invMes={};pagas.forEach(c=>invMes[c.mes]=(invMes[c.mes]||0)+N(c.investimento));
  return head("Anúncios e canais","De onde vem cliente novo","Quanto custou trazer cada cliente novo, por onde ele chegou e se voltou. Em barbearia o que paga o anúncio é a segunda e a terceira visita.",'<button class="btn pri" data-act="novaCampanha">Lançar números</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Investido",brl(inv),"anúncios no período")+kpi("Vezes que apareceu",int(imp),"impressões no período")+kpi("Contatos de anúncio",int(ld),ld?"cada um custou "+brl2(inv/ld):"—")+kpi("Clientes novos",int(novos.length),"1ª visita no período")+kpi("Retorno",inv?(fatP/inv).toLocaleString("pt-BR",{maximumFractionDigits:1})+"x":"—","o que os clientes de anúncio já gastaram","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Clientes novos por canal</h2><p>no período</p></div>'
   +(Object.keys(porOrig).length?'<div class="tablewrap"><table><thead><tr><th>Canal</th><th class="r">Novos</th><th class="r">Voltaram</th><th class="r">Já gastaram</th></tr></thead><tbody>'+Object.entries(porOrig).sort((a,b)=>b[1].n-a[1].n).map(([k,x])=>'<tr><td><b>'+esc(k)+'</b></td><td class="r">'+int(x.n)+'</td><td class="r">'+(x.n?pct(x.volta/x.n,0):"—")+'</td><td class="r">'+brl(x.fat)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Sem clientes novos no período.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Campanhas</h2><p>Bom: cliente novo até R$ 12 · Na média: até R$ 30</p></div>'
   +(camp.length?'<div class="tablewrap"><table><thead><tr><th>Campanha</th><th>Mês</th><th class="r">Investido</th><th class="r">Impressões</th><th class="r">Cliques</th><th class="r">Contatos</th><th>Resultado</th></tr></thead><tbody>'
    +camp.map(c=>{const v=veredCanal(c);return '<tr><td><b>'+esc(c.nome)+'</b><div class="faint">'+esc(c.plataforma)+'</div></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+brl(c.investimento)+'</td><td class="r">'+int(c.impressoes)+'</td><td class="r">'+int(c.cliques)+'</td><td class="r">'+int(c.leads)+'</td><td><span class="chip '+v.nivel+'">'+esc(v.rot)+'</span><div class="faint" style="margin-top:4px;max-width:28ch">'+esc(v.txt)+'</div></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhuma campanha neste período. Use “Lançar números” até o Meta e o Google serem conectados.</div>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Investimento por mês</h2><p>todos os canais pagos</p></div>'+barChart(Object.keys(invMes).sort().slice(-6).map(k=>({l:mesNome(k),v:invMes[k]})),brl)+'</section>';
}
function vInstagram(){
  const ig=S.instagram.slice().sort((a,b)=>String(a.mes).localeCompare(String(b.mes)));
  const u=ig[ig.length-1]||{},p=ig[ig.length-2]||{};
  const cresc=p.seguidores?N(u.seguidores)-N(p.seguidores):0;
  const org=S.campanhas.filter(c=>c.plataforma==="Instagram (sem anúncio)").sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const dm=S.clientes.filter(c=>c.origem==="Direct do Instagram"&&inPeriod(c.criadoEm)).length;
  return head("Instagram",LOJA.ig,"Crescimento do perfil e o que os reels e posts sem anúncio trouxeram. Vídeo de corte com antes e depois é o que mais traz cliente novo para barbearia.")
   +stateMsg()+exemploBanner("Seguidores partem do número real do perfil em 08/12/2026 (3.000). Alcance, interações e meses anteriores são de exemplo até o Instagram ser conectado.")
   +'<div class="kpis">'+kpi("Seguidores",int(u.seguidores),(cresc>=0?"+":"")+int(cresc)+" no último mês")+kpi("Alcance no mês",int(u.alcance),"contas que viram algum post")+kpi("Interações",int(u.interacoes),"curtidas, comentários, salvos")+kpi("Posts no mês",int(u.posts),"meta sugerida: 3 reels por semana")+kpi("Clientes pelo Direct",int(dm),"novos no período","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Seguidores</h2><p>ao fim de cada mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.seguidores)})),v=>(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil")+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Alcance</h2><p>por mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.alcance)})),v=>(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil")+'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Conteúdos de destaque</h2><p>alcance e contatos no Direct</p></div>'+(org.length?'<div class="tablewrap"><table><thead><tr><th>Conteúdo</th><th>Mês</th><th class="r">Alcance</th><th class="r">Contatos</th></tr></thead><tbody>'+org.map(c=>'<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+int(c.impressoes)+'</td><td class="r">'+int(c.leads)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Sem conteúdos lançados.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>No perfil</h2><p>trabalhos reais da casa</p></div><div class="galeria">'+[1,2,3,4,5,6,7,8].map(i=>'<img src="img/cortes/corte'+i+'.webp" alt="Corte da Verus" loading="lazy">').join("")+'</div></section>';
}
function vEquipe(){
  const pessoas=[["Duda","Dona e barbeira","Administrador","Vê e edita tudo, inclusive caixa, repasse e clube"],["Recepção","Atendimento e agenda","Recepção","Agenda, comandas, clientes, funis e cobrança do clube (sem repasse)"],...S.barbeiros.filter(b=>b.ativo!==false&&b.nome!=="Duda").map(b=>[b.nome,"Barbeiro · "+(b.esp||[]).slice(0,3).join(", "),"Barbeiro","A própria agenda, os próprios clientes e o próprio repasse"]),["Hector Oliveira","Marketing e tecnologia","Agência","Anúncios, Instagram, integrações e relatórios"]];
  return head("Acessos","Quem usa o painel","Cada pessoa entra com a própria conta e vê só o que precisa. O barbeiro vê a própria cadeira e o próprio repasse, não o dos outros. O acesso é liberado por convite.")
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Pessoa</th><th>Função</th><th>Perfil</th><th>Pode</th></tr></thead><tbody>'
   +pessoas.map(([n,f,p,o])=>{const b=S.barbeiros.find(x=>x.nome===n);return '<tr><td><div class="mini">'+(b?foto(b.foto,iniciais(n),"av-sm"):'<span class="ph0 av-sm">'+esc(iniciais(n))+'</span>')+'<b>'+esc(n)+'</b></div></td><td>'+esc(f)+'</td><td><span class="tag">'+esc(p)+'</span></td><td class="muted">'+esc(o)+'</td></tr>'}).join("")
   +'</tbody></table></div><p class="faint">Peça ao Hector para criar os acessos de cada pessoa.</p></section>';
}
function vConexoes(){
  const c=(nome,status,nivel,oque,precisa)=>'<section class="panel"><div class="panel-h"><h2>'+nome+'</h2><span class="chip '+nivel+'">'+status+'</span></div><p class="muted">'+oque+'</p><div><b style="font-size:.84rem">O que falta:</b><ul>'+precisa.map(p=>'<li>'+p+'</li>').join("")+'</ul></div></section>';
  return head("Integrações","De onde vêm os dados","Cada conexão abaixo troca os exemplos pelos números de verdade.")
   +'<section class="panel"><div class="panel-h"><h2>Caminho de um cliente</h2></div><div class="flow"><span class="n">Instagram, anúncio ou indicação</span><span class="a">→</span><span class="n">Trinks ou WhatsApp</span><span class="a">→</span><span class="n">Horário confirmado</span><span class="a">→</span><span class="n">Comanda</span><span class="a">→</span><span class="n">Volta no tempo certo</span><span class="a">→</span><span class="n">Clube Verus</span></div></section>'
   +'<div class="conn">'
   +c("Trinks (agenda online)","Pronto para ligar","mid","A Verus já recebe horários pelo Trinks. Ligado ao painel, cada horário marcado lá cai aqui na agenda do barbeiro, com o serviço e o cliente.",["Acesso de administrador ao Trinks da Verus","Escolher se a agenda principal fica no Trinks ou no painel"])
   +c("WhatsApp","Em montagem","mid","Confirmação na véspera, mensagem de volta para quem sumiu, parabéns de aniversário e cobrança do clube, tudo com um toque no painel.",["Ligar o número (11) 98425-3611 pelo QR code","Aprovar os textos das mensagens com a Duda"])
   +c("Pix automático do clube","Aguardando banco","neutral","Cobra a mensalidade do Clube Verus todo mês sozinho e marca “Pagou” quando cai. Quem atrasa entra nos avisos.",["Conta PJ com Pix por API (Asaas, Mercado Pago ou banco)","Definir os valores dos planos"])
   +c("Maquininha","Aguardando acesso","neutral","As vendas no cartão entram na comanda certa e o caixa do dia bate sozinho com o extrato.",["Dizer qual maquininha a Verus usa (Stone, InfinitePay, Mercado Pago…)"])
   +c("Meta Ads e Instagram","Aguardando acesso","neutral","Traz investimento, alcance, cliques e contatos de cada campanha, e os números do "+esc(LOJA.ig)+".",["Hector como parceiro no Gerenciador de Negócios da Verus","Conta de anúncios e Instagram ligados a esse Gerenciador"])
   +c("Google (Perfil da Empresa)","Aguardando acesso","neutral","Nota e avaliações da Verus no Google. Depois de cada corte, o cliente recebe o pedido de avaliação junto com o agradecimento.",["Acesso de gerente ao Perfil da Empresa no Google"])
   +'</div>';
}

/* ---------- render ---------- */
let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const v=curView();const fn={inicio:vInicio,agenda:vAgenda,caixa:vCaixa,clientes:vClientes,funis:vFunis,clube:vClube,produtos:vProdutos,barbeiros:vBarbeiros,marketing:vMarketing,instagram:vInstagram,conexoes:vConexoes,equipe:vEquipe}[v];HIST=null;
  main.innerHTML=fn();
  main.querySelectorAll(".tablewrap table").forEach(t=>{const hs=[...t.querySelectorAll("thead th")].map(h=>h.textContent.trim());t.classList.add("rtable");t.querySelectorAll("tbody tr").forEach(tr=>[...tr.children].forEach((td,i)=>{if(hs[i])td.setAttribute("data-label",hs[i]);if(i>0)td.innerHTML='<div class="cv">'+td.innerHTML+'</div>'}))});
  renderNav();renderTop();})}

/* ---------- formulários ---------- */
const dlg=document.getElementById("dlg"),dlgForm=document.getElementById("dlgForm");
const dIn=iso=>iso?String(iso).slice(0,10):"";
const dtl=iso=>{if(!iso)return "";const d=new Date(iso);if(isNaN(d))return "";const p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+"T"+p(d.getHours())+":"+p(d.getMinutes())};
const SIMNAO=[["1","Sim"],["","Não"]];
function openForm(title,fields,init,onSave){
  init=init||{};
  let h='<h2>'+esc(title)+'</h2>';
  const fld=f=>{let v=init[f.k]!=null?init[f.k]:(f.def!=null?f.def:"");if(f.bool)v=v?"1":"";const id="f_"+f.k;
    const opts=f.bool?SIMNAO:f.opts;
    if(opts)return '<label for="'+id+'">'+esc(f.l)+'<select id="'+id+'" name="'+f.k+'">'+opts.map(o=>{const [ov,ol]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(ov)+'"'+(String(ov)===String(v)?" selected":"")+'>'+esc(ol)+'</option>'}).join("")+'</select></label>';
    if(f.area)return '<label for="'+id+'">'+esc(f.l)+'<textarea id="'+id+'" name="'+f.k+'" rows="3">'+esc(v)+'</textarea></label>';
    return '<label for="'+id+'">'+esc(f.l)+'<input id="'+id+'" name="'+f.k+'" type="'+(f.t||"text")+'"'+(f.t==="number"?' step="any" min="0" inputmode="decimal"':"")+(f.t==="tel"?' inputmode="tel"':"")+' value="'+esc(v)+'"'+(f.req?" required":"")+'></label>'};
  for(let i=0;i<fields.length;i++){const f=fields[i];if(f.half&&fields[i+1]&&fields[i+1].half){h+='<div class="row2">'+fld(f)+fld(fields[i+1])+'</div>';i++}else h+=fld(f)}
  h+='<div class="acts"><button type="button" class="btn" id="dlgCancel">Cancelar</button><button type="submit" class="btn pri">Salvar</button></div>';
  dlgForm.innerHTML=h;
  dlgForm.onsubmit=async ev=>{ev.preventDefault();const fd=new FormData(dlgForm);const out={};
    fields.forEach(f=>{let v=fd.get(f.k);if(f.bool)v=!!v;else if(f.t==="number")v=N(v);else if(f.t==="date"&&v)v=new Date(v+"T12:00:00").toISOString();else if(f.t==="datetime-local"&&v)v=new Date(v).toISOString();else if((f.t==="date"||f.t==="datetime-local"))v=null;out[f.k]=v});
    try{await onSave(out);dlg.close();}catch(e){toast("Não deu para salvar: "+(e&&e.message||"tente de novo"))}};
  document.getElementById("dlgCancel").onclick=()=>{dlg.close();render()};
  dlg.showModal();
}
function botaoExcluir(col,id,msg){
  const acts=dlgForm.querySelector(".acts");if(!acts)return;
  const ex=document.createElement("button");ex.type="button";ex.className="btn danger";ex.textContent="Excluir";ex.style.marginRight="auto";
  ex.onclick=async()=>{
    if(!ex.dataset.ok){ex.dataset.ok="1";ex.textContent="Sim, excluir";return}
    if(!needDb())return;ex.disabled=true;
    try{await S.db.collection(col).doc(id).delete();dlg.close();toast(msg||"Excluído")}
    catch(e){toast(e&&e.message||"Não deu para excluir.");ex.disabled=false;ex.textContent="Excluir";delete ex.dataset.ok}};
  acts.prepend(ex)}
function needDb(){if(!S.db){toast("Entre com sua conta para salvar alterações.");return false}return true}
const now=()=>new Date().toISOString();
async function add(col,data){if(!needDb())return;const r=await S.db.collection(col).add(data);toast("Salvo");return r}
async function upd(col,id,data,quieto){if(!needDb())return;await S.db.collection(col).doc(id).update(data);if(!quieto)toast("Salvo")}
const barbOpts=vazio=>[...(vazio?[["",vazio]]:[]),...S.barbeiros.filter(b=>b.ativo!==false).map(b=>[String(b.id),b.nome])];
const servOpts=()=>SERV.map(s=>[s.k,s.nome+" · "+fmtMin(s.min)+" · "+(s.apartir?"a partir de ":"")+brl(s.preco)]);
const cliOpts=()=>[["","Cliente novo (digite o nome abaixo)"],...S.clientes.slice().sort((a,b)=>String(a.nome).localeCompare(String(b.nome))).map(c=>[String(c.id),c.nome])];
const prodOpts=()=>[["","Nenhum"],...S.produtos.filter(p=>N(p.estoque)>0).map(p=>[String(p.id),p.nome+" · "+brl(p.preco)])];
/* se o cliente tem clube ativo e o serviço está no plano, o pagamento é "Clube" */
function cobreClube(clienteId,servico){const a=S.clube.find(x=>String(x.clienteId)===String(clienteId)&&x.status==="Ativo");return !!(a&&planoDe(a.plano).cobre.includes(servico))}

/* ---------- agenda ---------- */
const agFields=[{k:"clienteId",l:"Cliente",opts:[]},{k:"cliente",l:"Nome (se for novo)"},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"origem",l:"Marcou pelo",opts:ORIGENS,half:1},{k:"barbeiroId",l:"Barbeiro",opts:[],half:1},{k:"servico",l:"Serviço",opts:[],half:1},{k:"inicio",l:"Dia e hora",t:"datetime-local",req:1,half:1},{k:"status",l:"Situação",opts:AG_ST,half:1},{k:"obs",l:"Anotação"}];
const agF=()=>agFields.map(f=>f.k==="clienteId"?Object.assign({},f,{opts:cliOpts()}):f.k==="barbeiroId"?Object.assign({},f,{opts:barbOpts()}):f.k==="servico"?Object.assign({},f,{opts:servOpts()}):f);
async function salvaAg(d,id){
  let c=cliDe(d.clienteId);
  if(!c){if(!String(d.cliente||"").trim())throw new Error("Escolha o cliente ou digite o nome");
    const r=await S.db.collection("clientes").add({nome:d.cliente.trim(),telefone:d.telefone,barbeiroId:d.barbeiroId,origem:d.origem,criadoEm:now()});d.clienteId=r.id;c={id:r.id,nome:d.cliente.trim(),telefone:d.telefone}}
  const sv=servDe(d.servico);
  const out=Object.assign({},d,{cliente:c.nome,telefone:d.telefone||c.telefone,min:sv.min,valor:sv.preco,clube:cobreClube(d.clienteId,d.servico)});
  if(id)return upd("agend",id,out);
  return add("agend",Object.assign(out,{criadoEm:now()}));
}
function marcar(init){
  const amanha=new Date(Date.now()+864e5);while(!HORARIO[amanha.getDay()])amanha.setDate(amanha.getDate()+1);amanha.setHours(10,0,0,0);
  openForm("Marcar horário",agF(),Object.assign({status:"Agendado",servico:"corte",origem:"WhatsApp",barbeiroId:S.barbeiros[0]&&String(S.barbeiros[0].id),inicio:dtl(amanha.toISOString())},init||{}),d=>salvaAg(d));
}
/* fechar comanda: serviço, produto, pagamento */
function atender(a){
  const clube=a.clube||cobreClube(a.clienteId,a.servico);
  const fs=[{k:"servico",l:"Serviço feito",opts:servOpts(),half:1},{k:"valor",l:"Valor do serviço (R$)",t:"number",half:1},{k:"prod1",l:"Produto vendido",opts:prodOpts(),half:1},{k:"q1",l:"Quantidade",t:"number",half:1},{k:"prod2",l:"Outro produto",opts:prodOpts(),half:1},{k:"gorjeta",l:"Gorjeta (R$)",t:"number",half:1},{k:"pagamento",l:"Pagamento",opts:PAGTO}];
  openForm("Comanda de "+a.cliente,fs,{servico:a.servico,valor:clube?0:a.valor,q1:1,pagamento:clube?"Clube":"Pix"},async d=>{
    const produtos=[];[[d.prod1,d.q1],[d.prod2,1]].forEach(([pid,q])=>{const p=S.produtos.find(x=>String(x.id)===String(pid));if(p)produtos.push({id:String(p.id),nome:p.nome,v:N(p.preco),q:Math.max(1,N(q)||1)})});
    const sv=servDe(d.servico);
    await upd("agend",a.id,{status:"Atendido",servico:d.servico,min:sv.min,valor:d.pagamento==="Clube"?sv.preco:N(d.valor),pagamento:d.pagamento,produtos,gorjeta:N(d.gorjeta),fechadoEm:now()},true);
    for(const p of produtos){const x=S.produtos.find(y=>String(y.id)===p.id);if(x)await upd("produtos",x.id,{estoque:Math.max(0,N(x.estoque)-p.q)},true)}
    toast("Comanda fechada: "+brl(totComanda({valor:d.pagamento==="Clube"?0:N(d.valor),pagamento:d.pagamento,produtos,gorjeta:N(d.gorjeta)})));
  });
}
function encaixe(){
  const n=new Date();n.setSeconds(0,0);
  openForm("Encaixe agora",agF().filter(f=>f.k!=="status"),{status:"Agendado",servico:"corte",origem:"Passou na frente",barbeiroId:S.barbeiros[0]&&String(S.barbeiros[0].id),inicio:dtl(n.toISOString())},async d=>{d.status="Confirmado";await salvaAg(d)});
}

/* ---------- funis ---------- */
const funF=tipo=>{const f=funDe(tipo);return [{k:"nome",l:"Nome",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"origem",l:"Veio de",opts:ORIGENS,half:1},{k:"etapa",l:"Etapa",opts:f.etapas,half:1},{k:"valor",l:tipo==="clube"?"Plano (R$/mês)":tipo==="trancas"?"Valor das tranças (R$)":"Valor (R$, opcional)",t:"number",half:1},{k:"motivo",l:"Se não foi, por quê?",opts:["",...(MOTIVOS[tipo]||[])]},{k:"obs",l:tipo==="trancas"?"Modelo e comprimento":"Anotação",area:1}]};
function editarFun(id){const n=S.funil.find(x=>x.id===id);if(!n)return;
  openForm("Editar · "+funDe(n.tipo).nome,funF(n.tipo),n,async d=>{d.atualizadoEm=now();await upd("funil",id,d)});botaoExcluir("funil",id)}
async function moverFun(id,etapa){const n=S.funil.find(x=>x.id===id);if(!n||n.etapa===etapa)return;
  if(!funDe(n.tipo).etapas.some(e=>e[0]===etapa))return;
  if(etapa==="perdido"&&!n.motivo){openForm("Por que "+primeiro(n.nome)+" não foi?",[{k:"motivo",l:"Motivo",opts:MOTIVOS[n.tipo]||[]},{k:"obs",l:"Detalhe (opcional)",area:1}],{obs:n.obs},d=>upd("funil",id,{etapa,motivo:d.motivo,obs:d.obs,atualizadoEm:now()}));return}
  const antes=n.etapa;n.etapa=etapa;render();
  try{await upd("funil",id,{etapa,atualizadoEm:now()},true);toast("Etapa: "+funDe(n.tipo).etapas.find(e=>e[0]===etapa)[1])}catch(e){n.etapa=antes;throw e}
  if(n.tipo==="clube"&&etapa==="assinou"&&!S.clube.some(c=>c.cliente===n.nome&&c.status!=="Cancelado")){const c=S.clientes.find(x=>x.nome===n.nome);novaAssin({clienteId:c?String(c.id):"",plano:N(n.valor)>=200?"completo":"corte"})}
  if(n.tipo==="trancas"&&etapa==="marcado"){const c=S.clientes.find(x=>x.nome===n.nome);marcar({clienteId:c?String(c.id):"",cliente:c?"":n.nome,telefone:n.telefone,servico:"trancas",barbeiroId:"duda",origem:n.origem||"WhatsApp"})}
}
let arrastando=null;
main.addEventListener("dragstart",e=>{const c=e.target.closest&&e.target.closest(".card[data-neg]");if(!c)return;arrastando=c.dataset.neg;c.classList.add("drag");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",arrastando)}catch(_){}});
main.addEventListener("dragend",()=>{arrastando=null;main.querySelectorAll(".drag,.alvo").forEach(x=>x.classList.remove("drag","alvo"))});
main.addEventListener("dragover",e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();main.querySelectorAll(".alvo").forEach(x=>x!==col&&x.classList.remove("alvo"));col.classList.add("alvo")});
main.addEventListener("drop",async e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();const id=arrastando;arrastando=null;
  try{await moverFun(id,col.dataset.col)}catch(err){toast("Não deu para mover.");render()}});

/* ---------- clube ---------- */
const assinFields=[{k:"clienteId",l:"Cliente",opts:[]},{k:"plano",l:"Plano",opts:PLANOS.map(p=>[p.k,p.nome+" · "+brl(p.preco)+"/mês"]),half:1},{k:"venc",l:"Vence todo dia",t:"number",half:1},{k:"status",l:"Situação",opts:["Ativo","Atrasado","Pausado","Cancelado"],half:1},{k:"motivo",l:"Se cancelou, por quê?",opts:["","Vem pouco","Achou caro","Mudou de bairro","Prefere pagar avulso"],half:1}];
const assinF=()=>assinFields.map(f=>f.k==="clienteId"?Object.assign({},f,{opts:cliOpts().slice(1)}):f);
function novaAssin(init){openForm("Nova assinatura do clube",assinF().filter(f=>f.k!=="motivo"),Object.assign({plano:"corte",venc:new Date().getDate(),status:"Ativo"},init||{}),async d=>{const c=cliDe(d.clienteId);if(!c)throw new Error("Escolha o cliente");const p=planoDe(d.plano);
  await add("clube",Object.assign(d,{cliente:c.nome,telefone:c.telefone,inicio:now(),pagamentos:d.status==="Ativo"?[{mes:mesKey(now()),valor:p.preco,em:now()}]:[]}))})}

/* ---------- mudanças em selects ---------- */
main.addEventListener("change",async e=>{
  const t=e.target;const a=t.dataset.act,id=t.dataset.id;
  try{
    if(a==="etapaFun")await moverFun(id,t.value);
    if(a==="caixaDia"){S.caixaDia=t.value;render()}
  }catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para salvar. Confira se você tem permissão para editar.");render()}
});

const cliFields=[{k:"nome",l:"Nome",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"aniver",l:"Aniversário (MM-DD)",half:1},{k:"barbeiroId",l:"Barbeiro de costume",opts:[],half:1},{k:"origem",l:"Chegou pelo",opts:["",...ORIGENS],half:1},{k:"pref",l:"Como gosta do corte",area:1},{k:"mudou",l:"Mudou de cidade (não contar como sumido)?",bool:1}];
const cliF=()=>cliFields.map(f=>f.k==="barbeiroId"?Object.assign({},f,{opts:barbOpts("Qualquer um")}):f);
const barbFields=[{k:"nome",l:"Nome",req:1},{k:"papel",l:"Função",half:1},{k:"repasse",l:"Repasse (%), 0 se for dono",t:"number",half:1},{k:"esp",l:"Especialidades (separadas por vírgula)"},{k:"cor",l:"Cor na agenda",opts:[["#3A74FF","Azul Verus"],["#C9D2E2","Cromado"],["#7FA6FF","Azul claro"],["#5FB8A6","Verde-água"],["#E8A15A","Laranja"]],half:1},{k:"ativo",l:"Com agenda aberta?",bool:1,half:1}];
const prodFields=[{k:"nome",l:"Produto",req:1},{k:"marca",l:"Marca",half:1},{k:"preco",l:"Preço de venda (R$)",t:"number",half:1},{k:"custo",l:"Custo (R$)",t:"number",half:1},{k:"estoque",l:"Estoque (un.)",t:"number",half:1},{k:"minimo",l:"Avisar quando chegar a",t:"number"}];
const campFields=[{k:"nome",l:"Nome da campanha",req:1},{k:"plataforma",l:"Onde",opts:CANAIS.map(c=>c[0]),half:1},{k:"mes",l:"Mês (AAAA-MM)",def:mesKey(now()),half:1},{k:"investimento",l:"Investido (R$)",t:"number",half:1},{k:"impressoes",l:"Impressões",t:"number",half:1},{k:"cliques",l:"Cliques",t:"number",half:1},{k:"leads",l:"Contatos gerados",t:"number",half:1}];

/* ---------- cliques ---------- */
main.addEventListener("click",e=>{
  const card=e.target.closest(".card[data-neg]");
  if(card&&!e.target.closest("select,button,a")){editarFun(card.dataset.neg);return}
  const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;
  const a=b.dataset.act,id=b.dataset.id;
  const silencio=p=>p.catch(()=>toast("Não deu para salvar."));
  if(a==="filtroBarb"){S.agBarb=b.dataset.v;render();return}
  if(a==="agVer"){S.agVer=b.dataset.v;render();return}
  if(a==="filtroCli"){S.cliFiltro=b.dataset.v;render();return}
  if(a==="trocaFunil"){S.funilSel=b.dataset.v;render();return}
  if(a==="confirmarAg"){silencio(upd("agend",id,{status:"Confirmado",confirmadoEm:now()},true));return}
  if(a==="respondeuFun"){const n=S.funil.find(x=>x.id===id);if(n)silencio(upd("funil",id,{atualizadoEm:now(),respondido:true},true));return}
  if(a==="novoAg")marcar();
  if(a==="encaixe")encaixe();
  if(a==="agendarCli"){const c=cliDe(id);if(c)marcar({clienteId:String(c.id),telefone:c.telefone,barbeiroId:c.barbeiroId||(S.barbeiros[0]&&String(S.barbeiros[0].id)),servico:(perfil(c).vs.slice(-1)[0]||{}).servico||"corte"})}
  if(a==="atender"){const x=S.agend.find(y=>y.id===id);if(x)atender(x)}
  if(a==="faltou"){const x=S.agend.find(y=>y.id===id);if(!x)return;openForm(x.cliente+" faltou?",[{k:"obs",l:"O que aconteceu (opcional)",area:1}],{obs:x.obs},d=>upd("agend",id,{status:"Faltou",obs:d.obs}))}
  if(a==="editarAg"){const x=S.agend.find(y=>y.id===id);if(!x)return;openForm("Editar horário",agF(),Object.assign({},x,{inicio:dtl(x.inicio)}),d=>salvaAg(d,id));botaoExcluir("agend",id,"Horário removido")}
  if(a==="novoCli")openForm("Cadastrar cliente",cliF(),{origem:"WhatsApp"},d=>add("clientes",Object.assign(d,{criadoEm:now()})));
  if(a==="editarCli"){const c=cliDe(id);if(!c)return;openForm("Editar "+c.nome,cliF(),c,d=>upd("clientes",id,d));botaoExcluir("clientes",id,"Cliente removido")}
  if(a==="novoFunil"){const f=funDe(S.funilSel);openForm("Adicionar contato · "+f.nome,funF(f.k).filter(x=>x.k!=="motivo"),{etapa:f.etapas[0][0],origem:"Direct do Instagram",valor:f.k==="trancas"?200:f.k==="clube"?129:""},d=>add("funil",Object.assign(d,{tipo:f.k,criadoEm:now(),atualizadoEm:now()})))}
  if(a==="novoAssin")novaAssin();
  if(a==="editarAssin"){const c=S.clube.find(x=>x.id===id);if(!c)return;openForm("Assinatura de "+c.cliente,assinF(),c,d=>{if(d.status==="Cancelado"&&c.status!=="Cancelado")d.canceladoEm=now();const cl=cliDe(d.clienteId);if(cl){d.cliente=cl.nome;d.telefone=cl.telefone}return upd("clube",id,d)});botaoExcluir("clube",id)}
  if(a==="pagouClube"){const c=S.clube.find(x=>x.id===id);if(c)silencio(upd("clube",id,{status:"Ativo",pagamentos:(c.pagamentos||[]).concat([{mes:mesKey(now()),valor:planoDe(c.plano).preco,em:now()}])}))}
  if(a==="ofertaClube"){const c=cliDe(id);if(!c)return;const p=planoDe(b.dataset.plano);
    if(!S.funil.some(n=>n.tipo==="clube"&&n.nome===c.nome&&n.etapa!=="perdido"))silencio(add("funil",{tipo:"clube",nome:c.nome,telefone:c.telefone,origem:c.origem||"Indicação",etapa:"proposta",valor:p.preco,plano:p.k,obs:"Vem a cada "+Math.round(perfil(c).intervalo)+" dias",criadoEm:now(),atualizadoEm:now()}));
    window.open(waLink(c.telefone,"Fala, "+primeiro(c.nome)+"! Você vem direto, então o Clube Verus compensa: "+p.nome+" por "+brl(p.preco)+"/mês. "+p.txt+" Quer que eu ative pra você?"),"_blank","noopener")}
  if(a==="novoProd")openForm("Cadastrar produto",prodFields,{marca:"Fox for Men",minimo:3},d=>add("produtos",d));
  if(a==="editarProd"){const p=S.produtos.find(x=>x.id===id);if(!p)return;openForm("Editar "+p.nome,prodFields,p,d=>upd("produtos",id,d));botaoExcluir("produtos",id,"Produto removido")}
  if(a==="reporProd"){const p=S.produtos.find(x=>x.id===id);if(!p)return;openForm("Repor "+p.nome,[{k:"q",l:"Quantas unidades chegaram?",t:"number",req:1},{k:"custo",l:"Custo por unidade (R$)",t:"number"}],{q:Math.max(6,N(p.minimo)*3),custo:p.custo},d=>upd("produtos",id,{estoque:N(p.estoque)+N(d.q),custo:N(d.custo)||p.custo}))}
  if(a==="novoBarb")openForm("Cadastrar barbeiro",barbFields,{repasse:50,cor:"#5FB8A6",ativo:true,papel:"Barbeiro"},d=>add("barbeiros",Object.assign(d,{esp:String(d.esp||"").split(",").map(x=>x.trim()).filter(Boolean),folga:[0,1]})));
  if(a==="editarBarb"){const x=barDe(id);if(!x)return;openForm("Editar "+x.nome,barbFields,Object.assign({},x,{esp:(x.esp||[]).join(", "),ativo:x.ativo!==false}),d=>upd("barbeiros",x.id,Object.assign(d,{esp:String(d.esp||"").split(",").map(y=>y.trim()).filter(Boolean)})))}
  if(a==="novaCampanha")openForm("Lançar números de campanha",campFields,null,d=>add("campanhas",d));
});
/* ---------- topo: período, busca, avisos, conta ---------- */
const $=id=>document.getElementById(id);
const pops=["sinoPop","avPop","buscaPop"];
function closePops(except){pops.forEach(p=>{if(p!==except)$(p).hidden=true})}
$("periodo").addEventListener("change",e=>{S.periodo=e.target.value;try{localStorage.setItem("vs_periodo",S.periodo)}catch(_){}render()});
$("sino").addEventListener("click",e=>{e.stopPropagation();closePops("sinoPop");$("sinoPop").hidden=!$("sinoPop").hidden});
$("avatarBtn").addEventListener("click",e=>{e.stopPropagation();closePops("avPop");$("avPop").hidden=!$("avPop").hidden});
document.addEventListener("click",e=>{if(!e.target.closest(".menuwrap,.search"))closePops()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closePops();$("app").classList.remove("open")}});
$("burger").addEventListener("click",()=>$("app").classList.add("open"));
$("scrim").addEventListener("click",()=>$("app").classList.remove("open"));
$("busca").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase(),pop=$("buscaPop");if(q.length<2){pop.hidden=true;return}
  const r=[...S.barbeiros.map(b=>[b.nome,"Barbeiro · "+(b.esp||[]).join(", "),"barbeiros"]),...S.clientes.map(c=>{const p=perfil(c);return [c.nome,"Cliente · "+p.visitas+" visitas"+(p.ult?" · último corte "+ago(p.ult):"")+(p.sumido?" · sumido":""),"clientes"]}),...S.agend.filter(a=>daysAgo(a.inicio)<7).map(a=>[a.cliente,"Horário · "+dt(a.inicio)+" "+hora(a.inicio)+" · "+barNome(a.barbeiroId)+" · "+a.status,"agenda"]),...S.funil.map(n=>[n.nome,"Funil "+funDe(n.tipo).nome+" · "+((funDe(n.tipo).etapas.find(e=>e[0]===n.etapa)||[0,n.etapa])[1]),"funis"]),...S.clube.map(c=>[c.cliente,planoDe(c.plano).nome+" · "+c.status,"clube"]),...S.produtos.map(p=>[p.nome,"Produto · "+int(p.estoque)+" no estoque","produtos"])].filter(x=>String(x[0]+" "+x[1]).toLowerCase().includes(q)).slice(0,8);
  pop.innerHTML='<div class="pop-h"><b>Resultados</b><span class="faint">'+r.length+'</span></div>'+(r.length?'<ul>'+r.map(([n,d,v])=>'<li><a href="#'+v+'"><span><b>'+esc(n)+'</b><br><span class="faint">'+esc(d)+'</span></span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:14px">Nada encontrado.</p>');
  closePops("buscaPop");pop.hidden=false});
$("buscaPop").addEventListener("click",()=>{$("buscaPop").hidden=true;$("busca").value=""});
$("sinoPop").addEventListener("click",e=>{if(e.target.closest("a"))$("sinoPop").hidden=true});

/* ---------- login ---------- */
const ME={name:"",avatarUrl:"",ok:false};
function picHtml(){return ME.avatarUrl&&/^https:\/\//.test(ME.avatarUrl)?'<img alt="" src="'+esc(ME.avatarUrl)+'">':esc(iniciais(ME.name))}
function logado(){try{return sessionStorage.getItem("vs_login")==="1"}catch(_){return false}}
const MODO=["api","demo"].includes(window.VS_MODO)?window.VS_MODO:"artifact";
function showLogin(state,erro){
  $("app").hidden=true;$("login").hidden=false;drawGrain();
  const c=$("loginCard");
  let h='<div><h1>Entrar no painel</h1><p class="muted" style="margin-top:6px">Agenda, comandas, clientes, clube e caixa da Verus num lugar só.</p></div>';
  if(MODO==="demo"){
    h+='<div class="who"><div class="pic">VS</div><div><div class="faint">Prévia para aprovação</div><b>Dados de exemplo, preços e equipe reais</b></div></div>'
     +'<button class="btn pri" id="entrar">Entrar na prévia</button>'
     +'<p class="fine">Nesta prévia nada sai do seu aparelho. O que você editar fica salvo só neste navegador.</p>';
    c.innerHTML=h;$("entrar").onclick=()=>{ME.name="Recepção";ME.ok=true;entrar()};return;
  }
  if(MODO==="api"){
    h+='<form id="loginForm" style="display:flex;flex-direction:column;gap:14px" novalidate>'
     +'<label class="lf" for="lgEmail">E-mail<input id="lgEmail" type="email" autocomplete="username" required></label>'
     +'<label class="lf" for="lgSenha">Senha<input id="lgSenha" type="password" autocomplete="current-password" required></label>'
     +(erro?'<div class="banner"><span>'+esc(erro)+'</span></div>':"")
     +'<button class="btn pri" type="submit" id="lgBtn">Entrar</button></form>'
     +'<p class="fine">Esqueceu a senha? Fale com o Hector para criar uma nova.</p>';
    c.innerHTML=h;const f=$("loginForm");
    f.onsubmit=async ev=>{ev.preventDefault();const bt=$("lgBtn");bt.disabled=true;bt.textContent="Entrando…";
      try{const r=await fetch("/api/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:$("lgEmail").value.trim(),senha:$("lgSenha").value})});
        const j=await r.json().catch(()=>({}));
        if(!r.ok){showLogin(null,j.erro||"Não deu para entrar. Tente de novo.");return}
        ME.name=j.nome||j.email;ME.ok=true;entrar();ligarDb(apiDb());
      }catch(_){showLogin(null,"Sem conexão. Confira a internet e tente de novo.")}};
    return;
  }
  if(state==="loading")h+='<div class="who"><div class="pic">…</div><div class="muted">Verificando sua conta…</div></div>';
  else if(ME.ok)h+='<div class="who"><div class="pic">'+picHtml()+'</div><div><div class="faint">Você vai entrar como</div><b>'+esc(ME.name||"Usuário convidado")+'</b></div></div><button class="btn pri" id="entrar">Entrar</button>';
  else h+='<div class="banner"><span>Para entrar, acesse com sua conta. O acesso é liberado por convite da Verus Studio Barber.</span></div>';
  c.innerHTML=h;const b=$("entrar");if(b){b.onclick=entrar}
}
function entrar(){try{sessionStorage.setItem("vs_login","1")}catch(_){}$("login").hidden=true;$("app").hidden=false;renderConta();render()}
async function sair(){try{sessionStorage.removeItem("vs_login")}catch(_){}closePops();if(MODO==="api"){try{await fetch("/api/logout",{method:"POST"})}catch(_){}if(apiTimer)clearInterval(apiTimer)}showLogin()}
function renderConta(){
  $("avPic").innerHTML=picHtml();$("avNome").textContent=ME.name||"Conta";
  $("avPop").innerHTML='<div class="pop-h"><span><b>'+esc(ME.name||"Usuário")+'</b><br><span class="faint">Verus Studio Barber · Tatuapé</span></span></div><ul><li><a href="#equipe">Acessos</a></li><li><a href="#conexoes">Integrações</a></li>'+(MODO==="demo"?'<li><button id="resetBtn">Voltar aos dados de exemplo</button></li>':"")+'<li><button id="sairBtn">Sair</button></li></ul>';
  if($("resetBtn"))$("resetBtn").onclick=()=>{closePops();S.db&&S.db._reset&&S.db._reset();toast("Exemplos restaurados")};
  $("sairBtn").onclick=sair;$("avPop").querySelectorAll("a").forEach(a=>a.onclick=()=>closePops());
}
/* fundo do login: linhas de navalha em azul e cromado */
function drawGrain(){
  const cv=$("grain");if(!cv||$("login").hidden)return;const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;
  const x=cv.getContext("2d");x.scale(dpr,dpr);x.clearRect(0,0,r.width,r.height);
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let k=0;k<26;k++){const y0=r.height*(k/26)+rnd()*20,amp=10+rnd()*26,f=.004+rnd()*.006,ph=rnd()*6;
    x.strokeStyle=k%7===3?"rgba(201,210,226,.30)":"rgba(58,116,255,"+(.10+rnd()*.14).toFixed(3)+")";x.lineWidth=k%7===3?1.2:1;x.setLineDash(k%3===0?[2,5]:[]);
    x.beginPath();for(let px=r.width*.35;px<=r.width+10;px+=6){const yy=y0+Math.sin(px*f+ph)*amp+Math.sin(px*f*2.3+ph)*amp*.35;px<=r.width*.35?x.moveTo(px,yy):x.lineTo(px,yy)}x.stroke()}
  x.setLineDash([]);
  const g=x.createLinearGradient(0,r.height,r.width,0);g.addColorStop(0,"rgba(4,6,10,1)");g.addColorStop(.55,"rgba(4,6,10,.72)");g.addColorStop(1,"rgba(4,6,10,.1)");x.fillStyle=g;x.fillRect(0,0,r.width,r.height);
}
window.addEventListener("resize",drawGrain);

/* ---------- dados ---------- */
try{const p=localStorage.getItem("vs_periodo");if(p)S.periodo=p}catch(_){}
const COLS=["clientes","agend","produtos","clube","funil","barbeiros","campanhas","instagram"];
function ligarDb(db){
  S.db=db;let got=0;
  COLS.forEach(c=>db.collection(c).onSnapshot(snap=>{S[c]=snap.docs.map(d=>Object.assign({id:d.id},d.data()));if(!S["_"+c]){S["_"+c]=1;got++}if(got>=COLS.length){S.loaded=true;S.dbState="ok";clearTimeout(slow)}render()},()=>{S.dbState="slow";render()}));
  db.doc("config/geral").onSnapshot(s=>{S.config=s.exists?s.data():{};render()},()=>{});
}
/* banco via API do Cloudflare (mesma interface do painel Rosa França) */
let apiTimer=null;
function apiDb(){
  let cache=null;const subs={};
  const strip=d=>{const o=Object.assign({},d);delete o.id;return o};
  function emit(path){const fns=subs[path]||[];if(!cache)return;
    if(path.includes("/")){const [c,id]=path.split("/");const d=(cache[c]||[]).find(x=>x.id===id);fns.forEach(f=>f({exists:!!d,data:()=>d?strip(d):undefined}))}
    else{const arr=cache[path]||[];fns.forEach(f=>f({docs:arr.map(d=>({id:d.id,exists:true,data:()=>strip(d)}))}))}}
  async function refresh(){const r=await fetch("/api/all",{cache:"no-store"});if(r.status===401){sair();throw new Error("sessão")}if(!r.ok)throw new Error("Erro "+r.status);cache=await r.json();Object.keys(subs).forEach(emit)}
  async function call(m,url,body){const r=await fetch(url,{method:m,headers:{"content-type":"application/json"},body:body?JSON.stringify(body):undefined});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.erro||("Erro "+r.status));await refresh();return j}
  const sub=(path,f)=>{(subs[path]=subs[path]||[]).push(f);emit(path);return()=>{}};
  const doc=(c,id)=>({id,update:d=>call("PATCH","/api/"+c+"/"+encodeURIComponent(id),d),delete:()=>call("DELETE","/api/"+c+"/"+encodeURIComponent(id)),onSnapshot:f=>sub(c+"/"+id,f)});
  const db={collection:c=>({add:async d=>{const j=await call("POST","/api/"+c,d);return doc(c,j.id)},doc:id=>doc(c,id),onSnapshot:f=>sub(c,f)}),doc:path=>{const [c,id]=path.split("/");return doc(c,id)}};
  refresh().catch(()=>{S.dbState="slow";render()});
  apiTimer=setInterval(()=>{if(!document.hidden)refresh().catch(()=>{})},20000);
  return db;
}
/* banco da prévia: fica no navegador (localStorage), começa com exemplos */
function demoDb(){
  const KEY="vs_painel_demo_v1";let data=null;const subs={};
  try{data=JSON.parse(localStorage.getItem(KEY)||"null")}catch(_){}
  if(!data||!data.barbeiros||data.v!==SEMENTE_V||data.dia!==hojeKey())data=semente();
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(_){}};save();
  const strip=d=>{const o=Object.assign({},d);delete o.id;return o};
  function emit(path){const fns=subs[path]||[];
    if(path.includes("/")){const [c,id]=path.split("/");const d=c==="config"?data.config:(data[c]||[]).find(x=>String(x.id)===String(id));fns.forEach(f=>f({exists:!!d,data:()=>d?strip(d):undefined}))}
    else{const arr=data[path]||[];fns.forEach(f=>f({docs:arr.map(d=>({id:String(d.id),exists:true,data:()=>strip(d)}))}))}}
  const tudo=()=>Object.keys(subs).forEach(emit);
  const sub=(path,f)=>{(subs[path]=subs[path]||[]).push(f);setTimeout(()=>emit(path),0);return()=>{}};
  const doc=(c,id)=>({id,
    update:async d=>{const x=(data[c]||[]).find(y=>String(y.id)===String(id));if(!x)throw new Error("Registro não encontrado");Object.assign(x,d);save();tudo()},
    delete:async()=>{data[c]=(data[c]||[]).filter(y=>String(y.id)!==String(id));save();tudo()},
    onSnapshot:f=>sub(c+"/"+id,f)});
  return {_reset:()=>{data=semente();save();tudo()},
    collection:c=>({add:async d=>{const id=c.slice(0,3)+Date.now().toString(36)+Math.random().toString(36).slice(2,6);(data[c]=data[c]||[]).push(Object.assign({id},d));save();tudo();return doc(c,id)},doc:id=>doc(c,id),onSnapshot:f=>sub(c,f)}),
    doc:path=>{const [c,id]=path.split("/");return doc(c,id)}};
}
/* exemplos: clientes, horários e números fictícios. Reais: serviços e preços, horário, barbeiros, fotos, parceria Fox for Men e seguidores (08/12/2026) */
const SEMENTE_V=3;
function semente(){
  let seed=20261208;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const pesos=o=>{const t=Object.values(o).reduce((a,b)=>a+b,0);let r=rnd()*t;for(const k in o){r-=o[k];if(r<=0)return k}return Object.keys(o)[0]};
  const T0=new Date();T0.setHours(0,0,0,0);
  const em=(d,min)=>new Date(T0.getTime()+d*864e5+min*6e4).toISOString();
  const agora=Date.now();
  const barbeiros=[
    {id:"duda",nome:"Duda",papel:"Dona e barbeira",esp:["Tranças","Corte","Barba e bigode","Estética facial"],repasse:0,cor:"#3A74FF",foto:"img/duda.webp",ativo:true,folga:[0,1]},
    {id:"leo",nome:"Léo",papel:"Barbeiro",esp:["Corte","Barba e bigode","Depilação","Sobrancelha"],repasse:50,cor:"#C9D2E2",foto:"img/leo.webp",ativo:true,folga:[0,1]}];
  const produtos=[["Pomada Modeladora Matte",49,24,9,4],["Pomada Efeito Molhado",49,24,6,4],["Óleo para Barba",45,21,3,4],["Balm para Barba",42,20,8,3],["Shampoo 3 em 1",39,18,11,4],["Loção Pós-barba",44,21,7,3],["Pó Texturizador",55,27,5,3]]
    .map(([n,p,c,e,m],i)=>({id:"p"+(i+1),nome:n,marca:"Fox for Men",preco:p,custo:c,estoque:e,minimo:m,exemplo:true}));
  const NOMES=["Gabriel","Lucas","Matheus","Pedro","Guilherme","Rafael","Felipe","Bruno","Thiago","Vinícius","Gustavo","Leonardo","Caio","Henrique","Diego","Rodrigo","João","Enzo","Arthur","Murilo","Kauã","Igor","Danilo","Renan","Wesley","Samuel","André","Marcelo","Eduardo","Fábio","Ricardo","Luan","Davi","Otávio","Nicolas","Victor","Alan","Jonathan","Paulo","Ítalo"];
  const SOBR=["Silva","Santos","Oliveira","Souza","Lima","Pereira","Costa","Ferreira","Rodrigues","Almeida","Nascimento","Carvalho","Gomes","Araújo","Ribeiro","Martins","Rocha","Barbosa","Teixeira","Moreira","Cardoso","Mendes","Freitas","Pinto","Moura","Cavalcanti","Dias","Castro","Campos","Nunes"];
  const PREF=["Degradê navalhado, 1 em cima na tesoura","Low fade com barba desenhada","Social baixo, risca do lado esquerdo","Mid fade, topo texturizado","Corte na tesoura, sem máquina","Pezinho quadrado e barba na régua","Disfarçado no 0, franja curta","Taper fade, acabamento na navalha","Corte e sobrancelha com risquinho","Barba cheia, só alinhar o contorno",""];
  const FEM=["Ana","Bia","Camila","Júlia","Larissa","Bruna","Letícia","Mariana","Rayssa","Tainá"];
  const usados=new Set();const nome=f=>{let n;do{n=pick(f||NOMES)+" "+pick(SOBR)}while(usados.has(n));usados.add(n);return n};
  const tel=()=>"119"+String(Math.floor(60000000+rnd()*39999999));
  const clientes=[],SIM=[];
  for(let i=0;i<250;i++){
    const tranca=i<14;const nm=tranca?nome(i<10?FEM:NOMES):nome();
    const barb=tranca?"duda":rnd()<.55?"duda":"leo";
    const serv=tranca?"trancas":pesos({corte:48,corte_barba:26,corte_sobr:16,progressiva:3,bigode:1});
    const intervalo=tranca?45+Math.floor(rnd()*30):serv==="corte_barba"?13+Math.floor(rnd()*14):16+Math.floor(rnd()*22);
    const novo=rnd()<.18;const start=novo?-Math.floor(rnd()*70):-130;
    const stop=!novo&&rnd()<.11?-Math.floor(intervalo*2+rnd()*30):null;
    const origem=novo?pesos({"Direct do Instagram":30,"Anúncio (Meta)":24,"Indicação":18,"Google":10,"Trinks":10,"Passou na frente":8}):pesos({"Indicação":36,"Trinks":20,"Direct do Instagram":18,"WhatsApp":14,"Passou na frente":12});
    const mm=1+Math.floor(rnd()*12),dd=1+Math.floor(rnd()*28);
    const c={id:"c"+(i+1),nome:nm,telefone:tel(),barbeiroId:barb,origem,pref:tranca?pick(["Nagô, 8 fileiras","Box braids médias","Nagô com desenho lateral","Twist curto"]):pick(PREF),aniver:String(mm).padStart(2,"0")+"-"+String(dd).padStart(2,"0"),criadoEm:em(start>-130?start:-130-Math.floor(rnd()*300),600),exemplo:true};
    clientes.push(c);
    SIM.push({c,serv,intervalo,start,stop,next:start>-130?start:-130+Math.floor(rnd()*intervalo),clube:null});
  }
  /* clube: quem vem com frequência e não faz tranças */
  const clube=[];const elegiveis=SIM.filter(s=>s.serv!=="trancas"&&s.intervalo<=22&&!s.stop&&s.start===-130).slice(0,19);
  elegiveis.forEach((s,i)=>{const plano=s.serv==="corte_barba"?"completo":"corte";const ini=-20-Math.floor(rnd()*110);const venc=[5,10,15,20][i%4];
    const st=i<14?"Ativo":i<16?"Atrasado":"Cancelado";const canc=st==="Cancelado"?-5-Math.floor(rnd()*40):null;
    s.clube={plano,ini,canc};if(st!=="Cancelado")s.intervalo=Math.max(8,Math.round(s.intervalo*.7));
    const pags=[];const d0=new Date(T0.getTime()+ini*864e5);
    for(let m=0;m<6;m++){const pd=new Date(d0.getFullYear(),d0.getMonth()+m,m===0?d0.getDate():venc,10);if(pd.getTime()>agora)break;if(canc!=null&&pd.getTime()>T0.getTime()+canc*864e5)break;
      if(st==="Atrasado"&&mesKey(pd.toISOString())===mesKey(new Date().toISOString())&&m>0)break;pags.push({mes:mesKey(pd.toISOString()),valor:planoDe(plano).preco,em:pd.toISOString()})}
    clube.push({id:"cl"+(i+1),clienteId:s.c.id,cliente:s.c.nome,telefone:s.c.telefone,plano,venc,status:st,inicio:em(ini,600),pagamentos:pags,canceladoEm:canc!=null?em(canc,600):null,motivo:st==="Cancelado"?pick(["Vem pouco","Achou caro"]):"",exemplo:true})});
  /* agenda: simula os dias, cada barbeiro chamando quem está no tempo de voltar */
  const agend=[];let aid=0;
  const pagto=()=>pesos({"Pix":46,"Cartão de crédito":19,"Cartão de débito":21,"Dinheiro":14});
  for(let d=-130;d<=7;d++){
    const dia=new Date(T0.getTime()+d*864e5+12*36e5);const w=dia.getDay();const h=HORARIO[w];if(!h)continue;
    barbeiros.forEach(b=>{
      if((b.folga||[]).includes(w))return;
      let t=h[0]*60;const fim=h[1]*60;
      const fila=SIM.filter(s=>s.c.barbeiroId===b.id&&s.next<=d&&s.start<=d&&(s.stop==null||d<s.stop)&&!(s.clube&&s.clube.canc!=null&&d>s.clube.canc&&rnd()<.5)).sort((x,y)=>x.next-y.next);
      const taxa=d<=0?1:d===1?.92:d===2?.8:d<=4?.65:.5;
      for(const s of fila){
        if(d>0&&rnd()>taxa)continue;
        if(rnd()<.28)t+=pick([15,30,30,45]);
        const sv=servDe(s.serv==="corte"&&rnd()<.12?"corte_sobr":s.serv);
        if(t+sv.min>fim)break;
        const ini=em(d,t);const passou=new Date(ini).getTime()+sv.min*6e4<agora;
        const temClube=s.clube&&d>=s.clube.ini&&(s.clube.canc==null||d<=s.clube.canc)&&planoDe(s.clube.plano).cobre.includes(sv.k);
        const preco=sv.k==="trancas"?pick([200,250,280,320]):sv.k==="progressiva"?pick([100,120,150]):sv.preco;
        const a={id:"a"+(++aid),clienteId:s.c.id,cliente:s.c.nome,telefone:s.c.telefone,barbeiroId:b.id,servico:sv.k,min:sv.min,valor:preco,inicio:ini,origem:pesos({"Trinks":45,"WhatsApp":35,"Direct do Instagram":14,"Passou na frente":6}),clube:!!temClube,exemplo:true};
        if(passou){
          if(rnd()<.045&&d<0){a.status="Faltou"}
          else{a.status="Atendido";a.pagamento=temClube?"Clube":pagto();a.produtos=[];
            if(rnd()<.22){const p=pick(produtos);a.produtos.push({id:p.id,nome:p.nome,v:p.preco,q:1})}
            if(rnd()<.1)a.gorjeta=pick([5,10,10,20])}
        }else a.status=d===0?(rnd()<.75?"Confirmado":"Agendado"):d===1?(rnd()<.45?"Confirmado":"Agendado"):"Agendado";
        agend.push(a);t+=sv.min;
        if(a.status!=="Faltou")s.next=d+s.intervalo+Math.floor(rnd()*7)-3;else s.next=d+3;
      }
    });
  }
  /* um horário de hoje que já passou e ficou sem fechar, para mostrar o aviso */
  const semFechar=agend.filter(a=>diaKey(a.inicio)===hojeKey()&&a.status==="Atendido").slice(-1)[0];
  if(semFechar){semFechar.status="Confirmado";delete semFechar.pagamento;delete semFechar.produtos}
  /* funis */
  const novosC=SIM.filter(s=>s.start>-60).map(s=>s.c);
  const F=(tipo,nm,tl,etapa,horas,extra)=>Object.assign({id:"f"+tipo+Math.floor(rnd()*1e6),tipo,nome:nm,telefone:tl||tel(),etapa,origem:pick(["Direct do Instagram","Anúncio (Meta)","Indicação","WhatsApp"]),criadoEm:new Date(agora-horas*36e5*3).toISOString(),atualizadoEm:new Date(agora-horas*36e5).toISOString(),exemplo:true},extra||{});
  const funil=[
    F("novo",nome(),"","chamou",.6,{obs:"Perguntou preço de corte e barba",origem:"Anúncio (Meta)"}),F("novo",nome(),"","chamou",3,{obs:"Quer horário sábado de manhã",origem:"Direct do Instagram"}),F("novo",nome(),"","chamou",20,{obs:"Viu o reel do degradê",origem:"Direct do Instagram"}),
    F("novo",nome(),"","marcou",8,{obs:"Marcou corte com o Léo pelo Trinks",origem:"Google"}),F("novo",nome(),"","marcou",30,{obs:"Indicado pelo primo",origem:"Indicação"}),
    ...novosC.slice(0,4).map((c,i)=>F("novo",c.nome,c.telefone,"veio",48+i*30,{obs:"1ª visita com "+(c.barbeiroId==="duda"?"a Duda":"o Léo"),origem:c.origem,valor:55})),
    ...novosC.slice(4,7).map((c,i)=>F("novo",c.nome,c.telefone,"voltou",100+i*40,{obs:"Voltou em "+(18+i*4)+" dias",origem:c.origem,valor:110})),
    ...novosC.slice(7,9).map((c,i)=>F("novo",c.nome,c.telefone,"fiel",300+i*60,{obs:"3 visitas",origem:c.origem,valor:165})),
    F("novo",nome(),"","perdido",200,{motivo:"Não respondeu"}),F("novo",nome(),"","perdido",400,{motivo:"Mora longe"}),
    F("trancas",nome(FEM),"","pediu",2,{valor:250,obs:"Box braids até o ombro, mandou 3 referências"}),F("trancas",nome(),"","pediu",26,{valor:200,obs:"Nagô 6 fileiras com desenho"}),
    F("trancas",nome(FEM),"","orcado",70,{valor:320,obs:"Box braids longas, 3 h"}),F("trancas",nome(),"","sinal",30,{valor:200,obs:"Sinal de R$ 60 pago no Pix"}),
    F("trancas",nome(FEM),"","marcado",50,{valor:280,obs:"Sábado 9h com a Duda"}),F("trancas",nome(),"","feito",240,{valor:200,obs:"Foto postada no Instagram"}),F("trancas",nome(FEM),"","perdido",300,{valor:250,motivo:"Não pagou o sinal"}),
    F("clube",SIM[30].c.nome,SIM[30].c.telefone,"interesse",5,{valor:129,obs:"Perguntou na comanda"}),F("clube",SIM[41].c.nome,SIM[41].c.telefone,"proposta",40,{valor:219,obs:"Vem a cada 2 semanas fazer barba"}),F("clube",SIM[52].c.nome,SIM[52].c.telefone,"proposta",90,{valor:129}),
    F("clube",elegiveis[0].c.nome,elegiveis[0].c.telefone,"assinou",500,{valor:129}),F("clube",elegiveis[1].c.nome,elegiveis[1].c.telefone,"assinou",800,{valor:219}),F("clube",SIM[60].c.nome,SIM[60].c.telefone,"perdido",300,{valor:129,motivo:"Prefere pagar avulso"})];
  const M=k=>{const d=new Date();d.setMonth(d.getMonth()-k);return mesKey(d.toISOString())};
  const C=(n,p,m,inv,imp,cl,ld)=>({id:"cp"+Math.floor(rnd()*1e7),nome:n,plataforma:p,mes:m,investimento:inv,impressoes:imp,cliques:cl,leads:ld,exemplo:true});
  const campanhas=[
    C("Corte + barba a 3 km do Tatuapé","Meta Ads",M(0),420,38000,690,31),C("Tranças com a Duda","Meta Ads",M(0),250,21000,380,9),C("Pesquisa: barbearia no Tatuapé","Google Ads",M(0),300,4200,260,22),
    C("Corte + barba a 3 km do Tatuapé","Meta Ads",M(1),400,35500,610,26),C("Pesquisa: barbearia no Tatuapé","Google Ads",M(1),300,3900,230,18),C("Clube Verus: lançamento","Meta Ads",M(1),300,24000,410,7),
    C("Nova identidade Verus","Meta Ads",M(2),350,30500,540,19),C("Pesquisa: barbearia no Tatuapé","Google Ads",M(2),250,3500,190,13),
    C("Reel: degradê navalhado antes e depois","Instagram (sem anúncio)",M(0),0,14800,0,12),C("Reel: tranças nagô com desenho","Instagram (sem anúncio)",M(1),0,22600,0,15),C("Apresento a vocês a Verus","Instagram (sem anúncio)",M(2),0,9800,0,6)];
  const instagram=[[5,2280,8200,610,9],[4,2400,9100,700,11],[3,2520,10400,780,12],[2,2690,15800,1160,14],[1,2850,18900,1320,13],[0,3000,21400,1490,15]].map(([m,s,a,i,p])=>({id:"i"+m,mes:M(m),seguidores:s,alcance:a,interacoes:i,posts:p,exemplo:true}));
  return {v:SEMENTE_V,dia:hojeKey(),clientes,agend,produtos,clube,funil,barbeiros,campanhas,instagram,config:{}};
}
const slow=setTimeout(()=>{if(!S.loaded){S.dbState="slow";render()}},10000);
if(MODO==="demo"){
  ligarDb(demoDb());
  if(logado()){ME.name="Recepção";ME.ok=true;entrar()}else showLogin();
}else if(MODO==="api"){
  (async()=>{
    try{const r=await fetch("/api/me",{cache:"no-store"});if(r.ok){const j=await r.json();ME.name=j.nome||j.email;ME.ok=true;entrar();ligarDb(apiDb());return}}catch(_){}
    showLogin();
  })();
}else{
  if(logado()){$("app").hidden=false;render()}else showLogin("loading");
  (async()=>{
    const cl=window.claude;
    const [db,user]=cl&&cl.use?await Promise.all([cl.use("db"),cl.use("user")]):[null,null];
    if(user){try{const m=await user.me();ME.name=m.name||"";ME.avatarUrl=m.avatarUrl||"";ME.ok=!!m.id||!!m.name}catch(_){}}
    if(db)ME.ok=true;
    if(logado())renderConta();else showLogin();
    if(!db){clearTimeout(slow);S.dbState="none";render();return}
    ligarDb(db);
  })();
}
})();
