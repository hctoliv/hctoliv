(function(){
"use strict";
/* Painel Brothers Tattoo: mesma base do painel Rosa França, adaptada para estúdio de tatuagem. Sem comissão da agência. */
const LOJA={nome:"Brothers Tattoo",ig:"@brotherstattoooficial",wa:"5511930168560",end:"R. Apucarana, 1226/1230, Tatuapé"};
const IC={
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 leads:'<path d="M5.5 18.5l1-3.4A7 7 0 1 1 9.2 18z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
 vendas:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
 desenhos:'<path d="M4 20l4-1 10.5-10.5a2.1 2.1 0 0 0-3-3L5 16z"/><path d="M13.5 7.5l3 3"/>',
 agenda:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M8 14h3"/>',
 artistas:'<path d="M14.5 3.5l6 6-9.5 9.5-3.5.5.5-3.5z"/><path d="M3 21l4.5-4.5"/>',
 cuidados:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
 marketing:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
 instagram:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".7"/>',
 conexoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
 equipe:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const GRUPOS=[
 ["Principal",[["inicio","Visão geral"]]],
 ["Comercial",[["leads","Fichas de orçamento"],["vendas","Funil de orçamentos"]]],
 ["Estúdio",[["desenhos","Desenhos"],["agenda","Agenda"],["artistas","Artistas"]]],
 ["Depois da sessão",[["cuidados","Cuidados e retoques"]]],
 ["Marketing",[["marketing","Anúncios e canais"],["instagram","Instagram"]]],
 ["Conta",[["conexoes","Integrações"],["equipe","Equipe e acessos"]]]];
const VIEWS=GRUPOS.flatMap(g=>g[1].map(v=>[v[0],v[1],g[0]]));

/* Quatro funis, cada um com um trabalho só, e um entrega para o outro:
   orçamento (até o sinal pago) → desenho (até a arte aprovada) → agenda (as sessões, uma ou várias) → cuidados (cicatrização, foto e retoque) */
const ETAPAS=[["ficha","Ficha recebida"],["conversa","Em conversa"],["orcamento","Orçamento enviado"],["sinal","Esperando o sinal"],["fechado","Sinal pago"],["perdido","Não fechou"]];
const DES_ST=["Criando o desenho","Desenho enviado","Ajustes pedidos","Aprovado"];
const SES_ST=["Agendada","Confirmada","Concluída","Faltou","Remarcada"];
const POS_FASES=[["d1","Cuidados enviados"],["d7","Cicatrizando"],["d30","Foto cicatrizada"],["retoque","Retoque"],["fim","Concluído"]];
const RETOQUE_ST=["A avaliar","Não precisa","Precisa","Agendado","Feito"];
const ESTILOS=["Realismo","Colorido","Fine Line","Maori","Old School","Fechamento","Não sei"];
const LUGARES=["Braço","Antebraço","Perna","Coxa","Costas","Peito","Mão/dedo","Costela","Pescoço"];
const ORIGENS=["Ficha do site","Anúncio (Meta)","Instagram (sem anúncio)","Google","Indicação de cliente","Cliente que voltou"];
const CANAIS=[["Meta Ads","Anúncio (Meta)"],["Google Ads","Google"],["Instagram (sem anúncio)","Instagram (sem anúncio)"]];
const LEAD_STATUS=["Novo","Em conversa","Virou orçamento","Sem interesse"];
const MOTIVOS=["Achou caro","Não pagou o sinal","Data não serviu","Fez em outro estúdio","Desistiu da ideia","Menor sem responsável","Não respondeu mais"];
const SINAL_PCT=.3;      /* sinal sugerido: 30% do orçamento, abatido na última sessão (regra de exemplo, a confirmar) */
const RETOQUE_DIAS=60;  /* retoque sem custo até 60 dias depois da última sessão (a confirmar com o estúdio) */
const HORAS_DIA=8;      /* horas de cadeira por artista por dia, para medir a ocupação */
const S={leads:[],negocios:[],projetos:[],sessoes:[],pos:[],artistas:[],campanhas:[],instagram:[],config:{},loaded:false,db:null,dbState:"loading",periodo:"90",leadFiltro:"Todos",desFiltro:"Em aberto",agArtista:"Todos",agVer:"proximas",posFiltro:"Em andamento"};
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
const inPeriod=iso=>S.periodo==="tudo"?true:daysAgo(iso)<=Number(S.periodo)&&daysAgo(iso)>=-1;
const mesKey=iso=>{const d=new Date(iso);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const mesNome=k=>{const [y,m]=String(k).split("-");return (MESES[Number(m)-1]||"?")+"/"+String(y).slice(2)};
const mesInPeriod=k=>{if(S.periodo==="tudo")return true;const [y,m]=String(k).split("-").map(Number);const end=new Date(y,m,0);return daysAgo(end.toISOString())<=Number(S.periodo)};
const addDias=(iso,n)=>iso?new Date(new Date(iso).getTime()+n*864e5).toISOString():null;
const diasEntre=(a,b)=>a&&b?(new Date(b)-new Date(a))/864e5:null;
const diaKey=iso=>{const d=new Date(iso);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const hojeKey=()=>diaKey(new Date().toISOString());
const diaNome=k=>{const [y,m,d]=k.split("-").map(Number);const x=new Date(y,m-1,d);const dif=Math.round((x-new Date(new Date().toDateString()))/864e5);return (dif===0?"Hoje":dif===1?"Amanhã":dif===-1?"Ontem":SEMANA[x.getDay()])+" · "+d+" "+MESES[m-1]};
const etapaNome=k=>(ETAPAS.find(e=>e[0]===k)||[k,k])[1];
const posNome=k=>(POS_FASES.find(f=>f[0]===k)||[k,k])[1];
const minResp=l=>l.respondidoEm?Math.max(0,(new Date(l.respondidoEm)-new Date(l.criadoEm))/6e4):null;
const fmtMin=m=>m==null?"—":m<60?Math.round(m)+" min":m<1440?(m/60).toLocaleString("pt-BR",{maximumFractionDigits:1})+" h":Math.round(m/1440)+" dias";
const waLink=(tel,msg)=>{const n=String(tel||"").replace(/\D/g,"");if(!n)return "";return "https://wa.me/"+(n.length<=11?"55"+n:n)+(msg?"?text="+encodeURIComponent(msg):"")};
const safeImg=u=>/^(img\/|https:\/\/)/.test(String(u||""))?u:"";
const primeiro=n=>String(n||"").split(" ")[0];
function toast(msg){const t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
const artDe=id=>S.artistas.find(a=>String(a.id)===String(id));
const artNome=id=>{const a=artDe(id);return a?a.nome:"artista a definir"};
const artCor=id=>{const a=artDe(id);return a&&/^#[0-9a-f]{6}$/i.test(a.cor)?a.cor:"#D1A54D"};
const projDe=id=>S.projetos.find(p=>String(p.id)===String(id));
const thumb=(img,txt)=>{const u=safeImg(img);return u?'<img src="'+esc(u)+'" alt="" loading="lazy">':'<span class="ph0">'+esc(txt||"BT")+'</span>'};
const descTattoo=x=>[x.estilo,x.lugar,x.tamanho?x.tamanho+" cm":""].filter(Boolean).join(" · ");
/* sessões de um projeto, em ordem */
const sessDe=pid=>S.sessoes.filter(s=>String(s.projetoId)===String(pid)).sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio)));
const pagoProj=p=>N(p.sinal)+sessDe(p.id).filter(s=>s.status==="Concluída").reduce((a,s)=>a+N(s.valor),0);
/* cuidados: contados da última sessão */
const posFaseAuto=p=>{const d=daysAgo(p.dataSessao);if(p.fase)return p.fase;return d<7?"d1":d<30?"d7":"d30"};
const retoquePrazo=p=>addDias(p.dataSessao,RETOQUE_DIAS);
const retoqueResta=p=>RETOQUE_DIAS-daysAgo(p.dataSessao);

/* ---------- regras de "deu bom ou ruim" ---------- */
function veredCanal(c){
  const leads=N(c.leads),inv=N(c.investimento);
  if(c.plataforma==="Instagram (sem anúncio)")return {nivel:"neutral",rot:"Sem custo",txt:"Post sem anúncio pago."};
  if(!leads)return {nivel:inv>0?"bad":"neutral",rot:inv>0?"Fraco":"Sem dados",txt:inv>0?"Gastou e ainda não trouxe fichas.":""};
  const cpl=inv/leads;
  if(cpl<=15)return {nivel:"good",rot:"Deu bom",txt:"Cada ficha custou "+brl2(cpl)+"."};
  if(cpl<=30)return {nivel:"mid",rot:"Na média",txt:"Cada ficha custou "+brl2(cpl)+". Dá para melhorar."};
  return {nivel:"bad",rot:"Caro",txt:"Cada ficha custou "+brl2(cpl)+". Está caro para tatuagem."};
}

/* ---------- navegação ---------- */
function curView(){const h=(location.hash||"").slice(1);return VIEWS.some(v=>v[0]===h)?h:"inicio"}
function renderNav(){
  const c=curView();
  const amanha=diaKey(addDias(new Date().toISOString(),1));
  const badge={leads:S.leads.filter(l=>l.status==="Novo").length,
    desenhos:S.projetos.filter(p=>p.status==="Ajustes pedidos"||(p.status==="Criando o desenho"&&p.prazoDesenho&&daysAgo(p.prazoDesenho)>0)).length,
    agenda:S.sessoes.filter(s=>s.status==="Agendada"&&[hojeKey(),amanha].includes(diaKey(s.inicio))).length,
    cuidados:S.pos.filter(p=>pendPos(p).length).length};
  nav.innerHTML=GRUPOS.map(([g,items])=>'<div class="grp">'+esc(g)+'</div>'+items.map(([k,l])=>'<a href="#'+k+'" class="'+(k===c?"on":"")+'"'+(k===c?' aria-current="page"':"")+'>'+svg(k)+'<span>'+esc(l)+'</span>'+(badge[k]?'<span class="badge">'+badge[k]+'</span>':"")+'</a>').join("")).join("");
  const v=VIEWS.find(x=>x[0]===c);document.getElementById("crumb").innerHTML=esc(v[2])+' / <b>'+esc(v[1])+'</b>';
}
window.addEventListener("hashchange",()=>{document.getElementById("app").classList.remove("open");renderNav();render();window.scrollTo(0,0)});

function head(eyebrow,title,sub,actions){
  return '<div class="top"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+esc(title)+'</h1>'+(sub?'<p class="sub">'+esc(sub)+'</p>':"")+'</div><div class="controls">'+(actions||"")+'</div></div>';
}
/* o que falta em cada cuidado pós-sessão */
function pendPos(p){
  const d=daysAgo(p.dataSessao),f=[];
  if(p.fase==="fim")return f;
  if(!p.d1)f.push("d1");
  if(d>=7&&!p.d7)f.push("d7");
  if(d>=30&&!p.foto)f.push("foto");
  if(p.retoque==="Precisa"&&retoqueResta(p)<=15)f.push("retoque");
  return f;
}
function alertas(){
  const al=[];
  const amanha=diaKey(addDias(new Date().toISOString(),1));
  S.leads.filter(l=>l.status==="Novo"&&daysAgo(l.criadoEm)>1/12).forEach(l=>al.push(["bad",esc(l.nome)+" mandou a ficha ("+esc(descTattoo(l))+") "+esc(ago(l.criadoEm))+" e ainda está sem resposta.","leads"]));
  S.negocios.filter(n=>n.etapa==="orcamento"&&daysAgo(n.atualizadoEm)>3).forEach(n=>al.push(["mid","Orçamento de "+esc(n.cliente)+" ("+brl(n.valor)+") sem resposta "+esc(ago(n.atualizadoEm))+".","vendas"]));
  S.negocios.filter(n=>n.etapa==="sinal"&&daysAgo(n.atualizadoEm)>2).forEach(n=>al.push(["mid",esc(n.cliente)+" aceitou o orçamento "+esc(ago(n.atualizadoEm))+" e ainda não pagou o sinal de "+brl(n.sinal||N(n.valor)*SINAL_PCT)+". A data ainda não está garantida.","vendas"]));
  S.projetos.filter(p=>p.status==="Ajustes pedidos").forEach(p=>al.push(["mid",esc(p.cliente)+" pediu ajuste no desenho ("+esc(artNome(p.artistaId))+").","desenhos"]));
  S.projetos.filter(p=>p.status==="Desenho enviado"&&daysAgo(p.enviadoEm)>3).forEach(p=>al.push(["mid","Desenho de "+esc(p.cliente)+" enviado "+esc(ago(p.enviadoEm))+" sem resposta.","desenhos"]));
  S.projetos.filter(p=>p.status==="Aprovado"&&!sessDe(p.id).some(s=>["Agendada","Confirmada"].includes(s.status))&&sessDe(p.id).filter(s=>s.status==="Concluída").length<N(p.sessoesPrev||1)).forEach(p=>al.push(["mid","Desenho de "+esc(p.cliente)+" aprovado e sem sessão marcada.","desenhos"]));
  S.sessoes.filter(s=>s.status==="Agendada"&&diaKey(s.inicio)===amanha).forEach(s=>al.push(["bad","Sessão de amanhã às "+hora(s.inicio)+" com "+esc(s.cliente)+" ainda não foi confirmada.","agenda"]));
  S.sessoes.filter(s=>["Agendada","Confirmada"].includes(s.status)&&diaKey(s.inicio)===hojeKey()&&!(s.anamnese&&s.termo)).forEach(s=>al.push(["mid",esc(s.cliente)+" tem sessão hoje às "+hora(s.inicio)+" e falta "+(!s.anamnese&&!s.termo?"a ficha de saúde e o termo":!s.anamnese?"a ficha de saúde":"o termo")+".","agenda"]));
  S.sessoes.filter(s=>["Agendada","Confirmada"].includes(s.status)&&daysAgo(s.inicio)>.25).forEach(s=>al.push(["mid","A sessão de "+esc(s.cliente)+" do dia "+esc(dt(s.inicio))+" não foi fechada como concluída ou falta.","agenda"]));
  S.pos.forEach(p=>{const pf=pendPos(p);
    if(pf.includes("d1"))al.push(["bad",esc(p.cliente)+" tatuou "+esc(ago(p.dataSessao))+" e não recebeu os cuidados.","cuidados"]);
    if(pf.includes("d7"))al.push(["mid","Uma semana da tattoo de "+esc(p.cliente)+": perguntar como está a cicatrização.","cuidados"]);
    if(pf.includes("foto"))al.push(["mid","Pedir a foto cicatrizada de "+esc(p.cliente)+" (tatuou "+esc(dt(p.dataSessao))+").","cuidados"]);
    if(pf.includes("retoque"))al.push(["bad","O retoque sem custo de "+esc(p.cliente)+" vence em "+Math.max(0,Math.ceil(retoqueResta(p)))+" dias e não foi marcado.","cuidados"])});
  return al;
}
function renderTop(){
  const al=alertas(),c=document.getElementById("sinoCnt");c.hidden=!al.length;c.textContent=al.length;
  document.getElementById("sinoPop").innerHTML='<div class="pop-h"><b>Avisos</b><span class="faint">'+al.length+' pendente'+(al.length===1?"":"s")+'</span></div>'+(al.length?'<ul>'+al.map(([n,t,v])=>'<li><a href="#'+v+'"><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+'</span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:16px">Nada pendente.</p>');
  const sel=document.getElementById("periodo");
  sel.innerHTML=[["30","Últimos 30 dias"],["90","Últimos 90 dias"],["tudo","Todo o histórico"]].map(([v,l])=>'<option value="'+v+'"'+(S.periodo===v?" selected":"")+'>'+l+'</option>').join("");
}
function exemploBanner(extra){
  const tem=[...S.leads,...S.negocios,...S.projetos,...S.sessoes,...S.pos,...S.campanhas].some(x=>x.exemplo);
  return tem?'<div class="banner"><b>Dados de exemplo.</b><span>'+(extra||"Clientes, artistas, valores e números abaixo são ilustrativos. As fotos são trabalhos reais do Instagram do estúdio. Os exemplos saem quando o WhatsApp, a agenda e o Meta forem conectados.")+'</span></div>':"";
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
    s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+Math.max(h,1)+'" rx="5" fill="'+(last?"url(#ouro)":"rgba(209,165,77,.38)")+'"/>';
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
const iniciais=n=>String(n||"?").trim().split(/\s+/).slice(0,2).map(p=>p[0]||"").join("").toUpperCase()||"?";
const media=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function steps(lista,atual,datas,feito){
  const i=lista.findIndex(f=>f[0]===atual);
  return '<div class="steps" style="--n:'+lista.length+'">'+lista.map(([k,l],j)=>'<div class="step '+(feito||j<i?"done":j===i?"now":"todo")+'"><div class="ln"></div><b>'+esc(l)+'</b><span class="faint num">'+(datas[k]?esc(dt(datas[k])):"—")+'</span></div>').join("")+'</div>'+'<div class="stepcap">'+(feito?"Concluído":"Etapa "+(i+1)+" de "+lista.length+": <b>"+esc((lista[i]||["",""])[1])+"</b>")+'</div>';
}

/* ---------- visões ---------- */
const faixa=t=>{t=N(t);return t>=40?"Fechamento (40 cm ou mais)":t>20?"Grande (21 a 39 cm)":t>10?"Média (11 a 20 cm)":"Pequena (até 10 cm)"};
const FAIXAS=["Pequena (até 10 cm)","Média (11 a 20 cm)","Grande (21 a 39 cm)","Fechamento (40 cm ou mais)"];
const mediana=a=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2};
const entradas=()=>{/* dinheiro que entrou: sinais pagos e valores recebidos nas sessões */
  const e=[];S.negocios.filter(n=>n.etapa==="fechado"&&n.fechadoEm).forEach(n=>e.push([n.fechadoEm,N(n.sinal),n.artistaId]));
  S.sessoes.filter(s=>s.status==="Concluída").forEach(s=>e.push([s.inicio,N(s.valor),s.artistaId]));return e};
function proxDias(n){const out=[];for(let i=0;i<n;i++)out.push(diaKey(addDias(new Date().toISOString(),i)));return out}
const ativasSess=()=>S.sessoes.filter(s=>["Agendada","Confirmada"].includes(s.status));

function vInicio(){
  const leads=S.leads.filter(l=>inPeriod(l.criadoEm));
  const sinais=S.negocios.filter(n=>n.etapa==="fechado"&&inPeriod(n.fechadoEm));
  const perd=S.negocios.filter(n=>n.etapa==="perdido"&&inPeriod(n.atualizadoEm));
  const ent=entradas().filter(e=>inPeriod(e[0]));const caixa=ent.reduce((a,e)=>a+e[1],0);
  const passadas=S.sessoes.filter(s=>["Concluída","Faltou"].includes(s.status)&&inPeriod(s.inicio));
  const faltas=passadas.filter(s=>s.status==="Faltou").length;
  const dias7=proxDias(7);const sem=ativasSess().filter(s=>dias7.includes(diaKey(s.inicio)));
  const horas=sem.reduce((a,s)=>a+N(s.horas),0),cap=S.artistas.filter(a=>a.ativo!==false).length*HORAS_DIA*6;
  const negs=S.negocios.filter(n=>inPeriod(n.criadoEm));
  const funil=[["Fichas e contatos",leads.length+negs.filter(n=>!n.leadId).length],["Viraram orçamento",negs.length],["Receberam o valor",negs.filter(n=>["orcamento","sinal","fechado"].includes(n.etapa)||n.orcou).length],["Pagaram o sinal",negs.filter(n=>n.etapa==="fechado").length]];
  const fmax=Math.max(funil[0][1],1);
  const al=alertas();
  const porOrigem={};leads.forEach(l=>{const k=l.origem||"—";porOrigem[k]=(porOrigem[k]||0)+1});
  const porEstilo={};leads.forEach(l=>{const k=l.estilo||"Não sei";porEstilo[k]=(porEstilo[k]||0)+1});
  const vMes={};entradas().forEach(([d,v])=>{if(daysAgo(d)<0)return;const k=mesKey(d);vMes[k]=(vMes[k]||0)+v});
  const hoje=ativasSess().concat(S.sessoes.filter(s=>s.status==="Concluída")).filter(s=>diaKey(s.inicio)===hojeKey()).sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio)));
  return head("Visão geral","Como está a Brothers","Fichas que chegaram, sinais pagos, a agenda dos artistas e o que precisa de atenção hoje.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Fichas de orçamento",int(leads.length),int(leads.filter(l=>l.status==="Novo").length)+" esperando resposta")
   +kpi("Sinais pagos",int(sinais.length),brl(sinais.reduce((a,n)=>a+N(n.sinal),0))+" de sinal")
   +kpi("Fechamento",sinais.length+perd.length?pct(sinais.length/(sinais.length+perd.length),0):"—","dos orçamentos decididos")
   +kpi("Faltas",passadas.length?pct(faltas/passadas.length,0):"—",faltas+" de "+passadas.length+" sessões")
   +kpi("Entrou no caixa",brl(caixa),"sinais e sessões no período")
   +kpi("Agenda da semana",cap?pct(Math.min(1,horas/cap),0):"—",int(sem.length)+" sessões · "+int(horas)+" h de cadeira","accent")
   +'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Precisa de atenção</h2><p>'+al.length+(al.length===1?" item":" itens")+'</p></div>'
   +(al.length?'<ul class="alerts">'+al.slice(0,7).map(([n,t,v])=>'<li><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span><a href="#'+v+'" style="color:inherit;text-decoration:none">'+t+'</a></span></li>').join("")+'</ul>':'<div class="empty">Tudo em dia.</div>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Hoje no estúdio</h2><a class="btn sm" href="#agenda">Ver agenda</a></div>'
   +(hoje.length?'<ul class="wlist">'+hoje.map(s=>'<li><span style="display:flex;gap:10px;align-items:center;min-width:0"><i class="dot" style="background:'+artCor(s.artistaId)+'"></i><span><b>'+hora(s.inicio)+'</b> · '+esc(s.cliente)+'<br><span class="faint">'+esc(artNome(s.artistaId))+' · '+esc(s.desc||"")+'</span></span></span><span class="chip '+(s.status==="Concluída"?"good":s.status==="Confirmada"?"neutral":"mid")+'">'+esc(s.status)+'</span></li>').join("")+'</ul>':'<div class="empty">Nenhuma sessão marcada para hoje.</div>')
   +'</section></div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Da ficha ao sinal</h2><p>no período escolhido</p></div><div class="funnel">'
   +funil.map(([l,v])=>'<div class="row"><span>'+l+'</span><div class="bar"><span style="width:'+(v/fmax*100)+'%"></span></div><b class="num" style="text-align:right">'+int(v)+'</b></div>').join("")
   +'</div><p class="faint">'+(funil[0][1]?"De cada 100 fichas, "+Math.round(funil[3][1]/funil[0][1]*100)+" viraram sinal pago.":"")+'</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Estilos mais pedidos</h2><p>nas fichas do período</p></div>'+barras(Object.entries(porEstilo).sort((a,b)=>b[1]-a[1]).slice(0,7))+'</section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>De onde vêm as fichas</h2><p>no período</p></div>'+barChart(Object.entries(porOrigem).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>({l:k.replace("Anúncio (Meta)","Meta").replace("Instagram (sem anúncio)","Instagram").replace("Indicação de cliente","Indicação").replace("Cliente que voltou","Voltou").replace("Ficha do site","Site"),v})),int,true)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Entrada por mês</h2><p>sinais e sessões</p></div>'+barChart(Object.keys(vMes).sort().slice(-6).map(k=>({l:mesNome(k),v:vMes[k]})),v=>v>=1000?"R$ "+Math.round(v/1000)+" mil":brl(v))+'</section>'
   +'</div>';
}

function vLeads(){
  const filtros=["Todos",...LEAD_STATUS];
  let ls=S.leads.slice().sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
  if(S.leadFiltro!=="Todos")ls=ls.filter(l=>l.status===S.leadFiltro);
  const cont=k=>k==="Todos"?S.leads.length:S.leads.filter(l=>l.status===k).length;
  const per=S.leads.filter(l=>inPeriod(l.criadoEm));const rs=per.map(minResp).filter(x=>x!=null);const med=media(rs);const r15=rs.filter(x=>x<=15).length;
  const lug={};per.forEach(l=>{const k=l.lugar||"—";lug[k]=(lug[k]||0)+1});
  const prim=per.filter(l=>l.primeira).length;
  return head("Fichas de orçamento","Quem quer tatuar","Cada ficha do site e cada conversa do WhatsApp, com estilo, lugar do corpo, tamanho e se é a primeira tatuagem. É o que o artista precisa para dar o valor.",'<button class="btn pri" data-act="novoLead">Adicionar ficha</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Fichas no período",int(per.length),int(per.filter(l=>l.status==="Novo").length)+" esperando resposta")+kpi("Tempo médio de resposta",fmtMin(med),"da ficha até o primeiro retorno")+kpi("Respondidas em 15 min",rs.length?pct(r15/rs.length,0):"—","quem responde rápido fecha mais")+kpi("Primeira tatuagem",per.length?pct(prim/per.length,0):"—","pedem mais conversa e cuidado")+kpi("Viraram orçamento",per.length?pct(per.filter(l=>l.status==="Virou orçamento").length/per.length,0):"—","das fichas do período","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Lugar do corpo</h2><p>nas fichas do período</p></div>'+barras(Object.entries(lug).sort((a,b)=>b[1]-a[1]).slice(0,8))+'</section>'
   +'<div class="chips-filter">'+filtros.map(f=>'<button data-act="filtroLead" data-v="'+esc(f)+'" class="'+(S.leadFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(l=>{
      const st=l.status==="Novo"?"bad":l.status==="Virou orçamento"?"good":l.status==="Sem interesse"?"neutral":"mid";
      return '<article class="lead"><div><div class="who"><b>'+esc(l.nome)+'</b><span class="chip '+st+'">'+esc(l.status)+'</span>'+(l.primeira?'<span class="tag st">1ª tatuagem</span>':"")+(l.menor?'<span class="tag" style="color:var(--bad)">menor de idade</span>':"")+'</div>'
       +'<div class="ficha" style="margin:8px 0 6px">'+[l.estilo,l.lugar,l.tamanho?l.tamanho+" cm":"",l.refs?l.refs+" fotos de referência":""].filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join("")+'</div>'
       +'<div class="faint">'+esc(l.telefone)+' · veio de <b>'+esc(l.origem||"—")+'</b>'+(l.campanha?' ('+esc(l.campanha)+')':"")+' · '+esc(ago(l.criadoEm))+(minResp(l)!=null?' · respondida em '+fmtMin(minResp(l)):"")+'</div></div>'
       +'<div class="acts"><select data-act="statusLead" data-id="'+esc(l.id)+'" aria-label="Situação da ficha">'+LEAD_STATUS.map(s=>'<option'+(s===l.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
       +(l.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(l.telefone,"Oi, "+primeiro(l.nome)+"! Aqui é da Brothers Tattoo. Recebemos sua ficha"+(l.estilo&&l.estilo!=="Não sei"?" de "+l.estilo.toLowerCase():"")+(l.lugar?" no "+l.lugar.toLowerCase():"")+". Pode mandar uma foto do lugar e referências da ideia?"))+'" data-act="respondeuLead" data-id="'+esc(l.id)+'">WhatsApp</a>':"")
       +(l.status!=="Virou orçamento"?'<button class="btn sm" data-act="leadParaNegocio" data-id="'+esc(l.id)+'">Montar orçamento</button>':"")+'</div>'
       +(l.ideia?'<div class="ia"><b>A ideia:</b> '+esc(l.ideia)+'</div>':"")+'</article>'}).join("")+'</div>'
     :'<div class="empty">Nenhuma ficha aqui. Quando a ficha do site e o WhatsApp estiverem ligados, cada pedido novo aparece nesta lista sozinho.</div>');
}

function vVendas(){
  const cols=ETAPAS.map(([k,l])=>{const it=S.negocios.filter(n=>n.etapa===k).sort((a,b)=>String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)));return {k,l,it,tot:it.reduce((a,n)=>a+N(n.valor),0)}});
  const aberto=S.negocios.filter(n=>!["fechado","perdido"].includes(n.etapa));
  const sinMes=S.negocios.filter(n=>n.etapa==="fechado"&&mesKey(n.fechadoEm)===mesKey(new Date().toISOString()));
  const ciclo=media(S.negocios.filter(n=>n.etapa==="fechado"&&inPeriod(n.fechadoEm)).map(n=>diasEntre(n.criadoEm,n.fechadoEm)).filter(x=>x!=null));
  const fech=S.negocios.filter(n=>n.etapa==="fechado");
  const ref=FAIXAS.map(f=>{const vs=fech.filter(n=>faixa(n.tamanho)===f).map(n=>N(n.valor));return [f,vs.length,mediana(vs)]}).filter(x=>x[1]);
  return head("Funil de orçamentos","Da ficha ao sinal pago","A data só fica garantida com o sinal ("+Math.round(SINAL_PCT*100)+"% do valor, abatido na última sessão). Quando o sinal entra, o projeto vai para o artista desenhar. Arraste o cartão ou mude a etapa nele.",'<button class="btn pri" data-act="novoNegocio">Novo orçamento</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Em negociação",int(aberto.length),brl(aberto.reduce((a,n)=>a+N(n.valor),0))+" em tatuagens")+kpi("Esperando o sinal",int(cols[3].it.length),brl(cols[3].it.reduce((a,n)=>a+N(n.sinal||N(n.valor)*SINAL_PCT),0))+" de sinal a receber")+kpi("Tempo até o sinal",ciclo!=null?Math.round(ciclo)+" dias":"—","da ficha ao sinal pago")+kpi("Sinais no mês",int(sinMes.length),brl(sinMes.reduce((a,n)=>a+N(n.sinal),0))+" · "+brl(sinMes.reduce((a,n)=>a+N(n.valor),0))+" fechados","accent")+'</div>'
   +'<div class="board">'+cols.map(c=>'<div class="col" data-col="'+c.k+'"><div class="col-h"><b>'+esc(c.l)+' · '+c.it.length+'</b><span class="num">'+brl(c.tot)+'</span></div>'
     +(c.it.length?c.it.map(n=>{const temProj=S.projetos.some(p=>p.negocioId===n.id);return '<div class="card" draggable="true" data-neg="'+esc(n.id)+'" title="Clique para editar"><span class="t">'+esc(n.cliente)+'</span><span class="carro">'+esc(descTattoo(n)||"ideia a definir")+'</span>'
       +'<span class="faint" style="display:flex;gap:6px;align-items:center"><i class="dot" style="background:'+artCor(n.artistaId)+'"></i>'+esc(artNome(n.artistaId))+(N(n.sessoesPrev)>1?' · '+int(n.sessoesPrev)+' sessões':"")+'</span>'
       +'<div class="meta"><b class="num">'+(N(n.valor)?brl(n.valor):"sem valor")+'</b><span class="tag">'+esc(n.origem||"—")+'</span></div>'
       +(n.etapa==="sinal"?'<span class="chip mid" style="align-self:flex-start">sinal de '+brl(n.sinal||N(n.valor)*SINAL_PCT)+' pendente</span>':"")
       +(n.etapa==="fechado"?'<span class="chip good" style="align-self:flex-start">sinal '+brl(n.sinal)+' pago</span>':"")
       +(n.etapa==="perdido"&&n.motivoPerda?'<span class="chip bad" style="align-self:flex-start">'+esc(n.motivoPerda)+'</span>':"")
       +'<div class="meta"><span class="faint">'+(n.etapa==="fechado"?"pagou "+esc(dt(n.fechadoEm)):"mexido "+esc(ago(n.atualizadoEm)))+'</span>'
       +'<select data-act="etapaNeg" data-id="'+esc(n.id)+'" aria-label="Mudar etapa">'+ETAPAS.map(([k,l])=>'<option value="'+k+'"'+(k===n.etapa?" selected":"")+'>'+l+'</option>').join("")+'</select></div>'
       +(n.etapa==="sinal"&&n.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(n.telefone,"Oi, "+primeiro(n.cliente)+"! Para garantir sua data com "+artNome(n.artistaId)+", falta só o sinal de "+brl(n.sinal||N(n.valor)*SINAL_PCT)+" (abatido na última sessão). Posso mandar o Pix?"))+'">Cobrar o sinal</a>':"")
       +(n.etapa==="fechado"&&!temProj?'<button class="btn sm pri" data-act="abrirProjeto" data-id="'+esc(n.id)+'">Mandar para o desenho</button>':"")
       +(n.etapa==="fechado"&&temProj?'<a class="btn sm" href="#desenhos">Ver o desenho</a>':"")+'</div>'}).join(""):'<p class="faint" style="padding:4px">Vazio</p>')
     +'</div>').join("")+'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Quanto vem fechando</h2><p>valor do meio, por tamanho</p></div>'
   +(ref.length?'<ul class="wlist">'+ref.map(([f,n,v])=>'<li><span>'+esc(f)+'<br><span class="faint">'+n+' orçamento'+(n===1?"":"s")+' fechado'+(n===1?"":"s")+'</span></span><b class="num">'+brl(v)+'</b></li>').join("")+'</ul><p class="faint">Ajuda a recepção a dar uma faixa de preço antes do artista olhar a ideia.</p>':'<div class="empty">Ainda sem orçamentos fechados.</div>')+'</section>'
   +(()=>{const ps=S.negocios.filter(n=>n.etapa==="perdido"&&inPeriod(n.atualizadoEm));if(!ps.length)return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2></div><div class="empty">Nenhum orçamento perdido no período.</div></section>';const m={};ps.forEach(n=>{const k=n.motivoPerda||"Sem motivo anotado";m[k]=(m[k]||0)+1});
      return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2><p>'+ps.length+' orçamento'+(ps.length===1?"":"s")+' perdido'+(ps.length===1?"":"s")+'</p></div>'+barras(Object.entries(m).sort((a,b)=>b[1]-a[1]),null,"bad")+'<p class="faint">“Não pagou o sinal” costuma cair com lembrete em 24 h e Pix copia e cola na mesma mensagem.</p></section>'})()
   +'</div>';
}

function vDesenhos(){
  const ord=k=>DES_ST.indexOf(k);
  const abertos=S.projetos.filter(p=>p.status!=="Aprovado"||!sessDe(p.id).length);
  let ps=(S.desFiltro==="Em aberto"?abertos:S.projetos).slice().sort((a,b)=>(b.status==="Ajustes pedidos")-(a.status==="Ajustes pedidos")||ord(a.status)-ord(b.status)||String(a.criadoEm).localeCompare(String(b.criadoEm)));
  const aprov=S.projetos.filter(p=>p.aprovadoEm&&inPeriod(p.aprovadoEm));
  const ateAprov=media(aprov.map(p=>diasEntre(p.criadoEm,p.aprovadoEm)));
  const rodadas=media(aprov.map(p=>N(p.ajustes)));
  const semData=S.projetos.filter(p=>p.status==="Aprovado"&&!sessDe(p.id).length);
  return head("Desenhos","Cada projeto antes da agulha","Com o sinal pago, o artista cria o desenho do zero e manda para o cliente aprovar. Ajustes ficam anotados. Com o desenho aprovado, é só marcar a sessão.",'<button class="btn pri" data-act="novoProjeto">Novo projeto</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Sendo desenhados",int(S.projetos.filter(p=>p.status==="Criando o desenho").length),"com o artista agora")+kpi("Com o cliente",int(S.projetos.filter(p=>["Desenho enviado","Ajustes pedidos"].includes(p.status)).length),"esperando aprovação ou ajuste")+kpi("Do sinal ao desenho ok",ateAprov!=null?Math.round(ateAprov)+" dias":"—","média dos aprovados no período")+kpi("Rodadas de ajuste",rodadas!=null?rodadas.toLocaleString("pt-BR",{maximumFractionDigits:1}):"—","por desenho aprovado")+kpi("Aprovados sem data",int(semData.length),semData.length?"marque a sessão enquanto o cliente está animado":"todos com sessão marcada","accent")+'</div>'
   +'<div class="chips-filter">'+["Em aberto","Todos"].map(f=>'<button data-act="filtroDes" data-v="'+f+'" class="'+(S.desFiltro===f?"on":"")+'">'+f+' · '+(f==="Todos"?S.projetos.length:abertos.length)+'</button>').join("")+'</div>'
   +(ps.length?'<div class="leadlist">'+ps.map(p=>{const st=p.status==="Aprovado"?"good":p.status==="Ajustes pedidos"?"bad":p.status==="Desenho enviado"?"mid":"neutral";const ss=sessDe(p.id);const feitas=ss.filter(s=>s.status==="Concluída").length;const prox=ss.find(s=>["Agendada","Confirmada"].includes(s.status));
     const quando=p.status==="Criando o desenho"?(p.prazoDesenho?"desenho até "+dt(p.prazoDesenho):"sinal pago "+ago(p.criadoEm)):p.status==="Desenho enviado"?"enviado "+ago(p.enviadoEm):p.status==="Ajustes pedidos"?"ajuste pedido "+ago(p.ajusteEm):"aprovado "+dt(p.aprovadoEm);
     return '<article class="lead"><div class="mini">'+thumb(p.img,iniciais(p.estilo))+'<div style="min-width:0"><div class="who"><b>'+esc(p.cliente)+'</b><span class="chip '+st+'">'+esc(p.status)+'</span>'+(N(p.ajustes)?'<span class="tag">'+int(p.ajustes)+'º ajuste</span>':"")+'</div>'
      +'<div class="faint">'+esc(descTattoo(p))+' · <i class="dot" style="background:'+artCor(p.artistaId)+';vertical-align:0"></i> '+esc(artNome(p.artistaId))+' · '+esc(quando)+'</div>'
      +'<div class="faint">'+brl(p.valor)+' · sinal '+brl(p.sinal)+' pago'+(N(p.sessoesPrev)>1?' · '+feitas+' de '+int(p.sessoesPrev)+' sessões feitas':"")+(prox?' · próxima sessão '+esc(dt(prox.inicio))+' às '+hora(prox.inicio):"")+'</div></div></div>'
      +'<div class="acts"><select data-act="statusDes" data-id="'+esc(p.id)+'" aria-label="Situação do desenho">'+DES_ST.map(s=>'<option'+(s===p.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
      +(p.telefone&&p.status==="Criando o desenho"?'<a class="btn sm st" target="_blank" rel="noopener" data-act="enviouDes" data-id="'+esc(p.id)+'" href="'+esc(waLink(p.telefone,"Oi, "+primeiro(p.cliente)+"! O desenho da sua tattoo ficou pronto. Te mando aqui para você ver com calma. Se quiser mudar algo, é só falar."))+'">Enviar desenho</a>':"")
      +(p.status==="Aprovado"&&!prox&&feitas<Math.max(1,N(p.sessoesPrev))?'<button class="btn sm pri" data-act="agendarSessao" data-id="'+esc(p.id)+'">Marcar '+(feitas?"próxima ":"")+'sessão</button>':"")
      +'<button class="btn sm" data-act="editarProjeto" data-id="'+esc(p.id)+'">Editar</button></div>'
      +(p.status==="Ajustes pedidos"&&p.obs?'<div class="ia"><b>O cliente pediu:</b> '+esc(p.obs)+'</div>':p.obs?'<div class="ia"><b>Anotação:</b> '+esc(p.obs)+'</div>':"")+'</article>'}).join("")+'</div>'
    :'<div class="empty">Nenhum desenho em aberto. Quando um sinal for pago, use “Mandar para o desenho” no funil.</div>');
}

function vAgenda(){
  const dias=proxDias(7);
  const arts=S.artistas.filter(a=>a.ativo!==false);
  const filtroA=s=>S.agArtista==="Todos"||String(s.artistaId)===String(S.agArtista);
  let ss=S.agVer==="proximas"?S.sessoes.filter(s=>daysAgo(s.inicio)<.5||["Agendada","Confirmada"].includes(s.status)):S.sessoes.filter(s=>daysAgo(s.inicio)>=.5&&!["Agendada","Confirmada"].includes(s.status));
  ss=ss.filter(filtroA).sort((a,b)=>S.agVer==="proximas"?String(a.inicio).localeCompare(String(b.inicio)):String(b.inicio).localeCompare(String(a.inicio)));
  if(S.agVer!=="proximas")ss=ss.slice(0,30);
  const grupos={};ss.forEach(s=>{const k=diaKey(s.inicio);(grupos[k]=grupos[k]||[]).push(s)});
  const sem=ativasSess().filter(s=>dias.includes(diaKey(s.inicio)));
  const horas=sem.reduce((a,s)=>a+N(s.horas),0),cap=arts.length*HORAS_DIA*6;
  const conf=sem.filter(s=>s.status==="Confirmada").length;
  const passadas=S.sessoes.filter(s=>["Concluída","Faltou"].includes(s.status)&&inPeriod(s.inicio));const faltas=passadas.filter(s=>s.status==="Faltou").length;
  const fichaOk=sem.filter(s=>s.anamnese&&s.termo).length;
  const cel=(a,k)=>{const d=new Date(k+"T12:00:00");const h=ativasSess().filter(s=>String(s.artistaId)===String(a.id)&&diaKey(s.inicio)===k).reduce((x,s)=>x+N(s.horas),0);const folga=(a.folga||[]).includes(d.getDay());const l=h>=6?"l3":h>=3?"l2":h>0?"l1":"";return '<td><div class="cel '+(folga&&!h?"off":l)+'">'+(folga&&!h?"folga":h?int(h)+" h":"livre")+'</div></td>'};
  const card=s=>{const p=projDe(s.projetoId);const tot=Math.max(N(p&&p.sessoesPrev)||1,N(s.totalSessoes)||1);const late=["Agendada","Confirmada"].includes(s.status)&&daysAgo(s.inicio)>.25;const sinOk=p?N(p.sinal)>0:s.sinalOk!==false;const desOk=p?p.status==="Aprovado":s.desenhoOk!==false;
    const st=s.status==="Concluída"?"good":s.status==="Faltou"?"bad":s.status==="Confirmada"?"neutral":s.status==="Remarcada"?"neutral":"mid";
    const msgConf="Oi, "+primeiro(s.cliente)+"! Confirmando sua sessão "+(diaKey(s.inicio)===diaKey(addDias(new Date().toISOString(),1))?"amanhã":"no dia "+dtFull(s.inicio))+" às "+hora(s.inicio)+" com "+artNome(s.artistaId)+" na Brothers (R. Apucarana, 1226/1230). Venha alimentado, hidratado e com roupa que deixe o lugar livre. Pode confirmar?";
    return '<article class="sess" style="--c:'+artCor(s.artistaId)+'"><div class="hr">'+hora(s.inicio)+'<small>'+int(s.horas)+' h</small></div>'
     +'<div class="bd"><div class="who"><b>'+esc(s.cliente)+'</b><span class="chip '+st+'">'+esc(late?"Sem fechamento":s.status)+'</span>'+(tot>1?'<span class="tag">sessão '+int(s.n||1)+' de '+int(tot)+'</span>':"")+'</div>'
     +'<div class="faint">'+esc(s.desc||(p?descTattoo(p):""))+' · '+esc(artNome(s.artistaId))+(N(s.valor)?' · '+brl(s.valor)+(s.status==="Concluída"?" recebido":" a receber"):"")+'</div>'
     +'<div class="ficha"><span class="'+(sinOk?"ok":"no")+'">Sinal '+(sinOk?"pago":"pendente")+'</span><span class="'+(desOk?"ok":"no")+'">Desenho '+(desOk?"aprovado":"não aprovado")+'</span><span class="'+(s.anamnese?"ok":"no")+'">Ficha de saúde</span><span class="'+(s.termo?"ok":"no")+'">Termo assinado</span>'+(s.menor?'<span class="'+(s.autorizacao?"ok":"no")+'">Responsável presente</span>':"")+'</div></div>'
     +'<div class="acts">'+(["Agendada","Confirmada"].includes(s.status)?(s.status==="Agendada"&&s.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" data-act="confirmarSess" data-id="'+esc(s.id)+'" href="'+esc(waLink(s.telefone,msgConf))+'">Confirmar</a>':"")
       +(!(s.anamnese&&s.termo)?'<button class="btn sm st" data-act="fichaSess" data-id="'+esc(s.id)+'">Ficha e termo</button>':"")
       +'<button class="btn sm pri" data-act="concluirSess" data-id="'+esc(s.id)+'">Concluir</button><button class="btn sm" data-act="faltouSess" data-id="'+esc(s.id)+'">Faltou</button>':"")
       +'<button class="btn sm" data-act="editarSess" data-id="'+esc(s.id)+'">Editar</button></div></article>'};
  return head("Agenda","Cadeira de cada artista","Sessões por dia e por artista. Cada sessão mostra se o sinal entrou, se o desenho foi aprovado e se a ficha de saúde e o termo foram assinados. Confirmação vai pelo WhatsApp na véspera.",'<button class="btn pri" data-act="novaSessao">Marcar sessão</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Próximos 7 dias",int(sem.length)+" sessões",int(horas)+" h de cadeira")+kpi("Ocupação",cap?pct(Math.min(1,horas/cap),0):"—","de "+int(cap)+" h possíveis na semana")+kpi("Confirmadas",sem.length?pct(conf/sem.length,0):"—",conf+" de "+sem.length+" da semana")+kpi("Ficha e termo prontos",sem.length?pct(fichaOk/sem.length,0):"—","pode adiantar pelo link")+kpi("Faltas",passadas.length?pct(faltas/passadas.length,0):"—",faltas+" no período · o sinal fica com o estúdio","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Ocupação da semana</h2><p>horas marcadas por artista</p></div><div class="ocupwrap"><table class="ocup"><thead><tr><th></th>'+dias.map(k=>{const [,m,d]=k.split("-").map(Number);const w=new Date(k+"T12:00:00").getDay();return '<th>'+(k===hojeKey()?"hoje":SEMANA[w])+'<br><span class="faint">'+d+'/'+m+'</span></th>'}).join("")+'</tr></thead><tbody>'
   +arts.map(a=>'<tr><td class="nm"><i class="dot" style="background:'+artCor(a.id)+';margin-right:8px"></i>'+esc(a.nome)+'</td>'+dias.map(k=>cel(a,k)).join("")+'</tr>').join("")+'</tbody></table></div></section>'
   +'<div class="chips-filter">'+[["Todos","Todos"],...arts.map(a=>[String(a.id),a.nome])].map(([v,l])=>'<button data-act="filtroArt" data-v="'+esc(v)+'" class="'+(String(S.agArtista)===v?"on":"")+'">'+esc(l)+'</button>').join("")+'<span style="width:12px"></span>'+[["proximas","Próximas"],["passadas","Já aconteceram"]].map(([v,l])=>'<button data-act="agVer" data-v="'+v+'" class="'+(S.agVer===v?"on":"")+'">'+l+'</button>').join("")+'</div>'
   +(ss.length?Object.keys(grupos).map(k=>'<div class="ag-dia"><h3><b>'+esc(diaNome(k))+'</b> '+grupos[k].length+' sess'+(grupos[k].length===1?"ão":"ões")+'</h3>'+grupos[k].map(card).join("")+'</div>').join("")
    :'<div class="empty">Nenhuma sessão aqui.</div>');
}

function vArtistas(){
  const arts=S.artistas.slice();
  const st=arts.map(a=>{const id=String(a.id);
    const ss=S.sessoes.filter(s=>String(s.artistaId)===id&&inPeriod(s.inicio));
    const conc=ss.filter(s=>s.status==="Concluída"),falt=ss.filter(s=>s.status==="Faltou");
    const fat=entradas().filter(e=>String(e[2])===id&&inPeriod(e[0])).reduce((x,e)=>x+e[1],0);
    const negs=S.negocios.filter(n=>String(n.artistaId)===id&&inPeriod(n.atualizadoEm));const fe=negs.filter(n=>n.etapa==="fechado").length,pe=negs.filter(n=>n.etapa==="perdido").length;
    const pos=S.pos.filter(p=>String(p.artistaId)===id);const ret=pos.filter(p=>["Precisa","Agendado","Feito"].includes(p.retoque)).length;const aval=pos.filter(p=>p.retoque&&p.retoque!=="A avaliar").length;
    const prox=ativasSess().filter(s=>String(s.artistaId)===id&&proxDias(7).includes(diaKey(s.inicio))).reduce((x,s)=>x+N(s.horas),0);
    return {a,conc:conc.length,horas:conc.reduce((x,s)=>x+N(s.horas),0),falt:falt.length,tot:conc.length+falt.length,fat,rep:Math.round(fat*N(a.repasse)/100),fe,pe,ret,aval,prox}});
  const tot=st.reduce((x,s)=>x+s.fat,0),rep=st.reduce((x,s)=>x+s.rep,0);
  return head("Artistas","Quem está na cadeira","Sessões, faturamento e repasse de cada artista no período. O repasse é a parte combinada com cada um; o resto fica com o estúdio.",'<button class="btn pri" data-act="novoArtista">Cadastrar artista</button>')
   +stateMsg()+exemploBanner("Nomes, porcentagens e números são de exemplo. Troque pelos artistas da casa em “Editar”.")
   +'<div class="kpis">'+kpi("Artistas na casa",int(arts.filter(a=>a.ativo!==false).length),"com agenda aberta")+kpi("Faturado no período",brl(tot),"sinais e sessões")+kpi("Repasse aos artistas",brl(rep),tot?pct(rep/tot,0)+" do faturado":"—")+kpi("Fica com o estúdio",brl(tot-rep),"antes de material e aluguel","accent")+'</div>'
   +'<div class="arts">'+st.map(x=>'<article class="art" style="--c:'+artCor(x.a.id)+'"><div class="art-h"><span class="av">'+esc(iniciais(x.a.nome))+'</span><div><b>'+esc(x.a.nome)+'</b>'+(x.a.ativo===false?' <span class="tag">fora da agenda</span>':"")+'<div class="faint">'+esc((x.a.estilos||[]).join(", "))+'</div></div></div>'
     +'<div class="nums"><div><span>Sessões feitas</span><b>'+int(x.conc)+'</b></div><div><span>Horas de cadeira</span><b>'+int(x.horas)+'</b></div><div><span>Faturado</span><b>'+brl(x.fat)+'</b></div><div><span>Repasse ('+int(x.a.repasse)+'%)</span><b>'+brl(x.rep)+'</b></div><div><span>Fechamento</span><b>'+(x.fe+x.pe?pct(x.fe/(x.fe+x.pe),0):"—")+'</b></div><div><span>Faltas</span><b>'+(x.tot?pct(x.falt/x.tot,0):"—")+'</b></div><div><span>Precisou retoque</span><b>'+(x.aval?pct(x.ret/x.aval,0):"—")+'</b></div><div><span>Próximos 7 dias</span><b>'+int(x.prox)+' h</b></div></div>'
     +'<div class="split" title="Repasse e estúdio"><i style="width:'+N(x.a.repasse)+'%;background:var(--c)"></i><i style="flex:1;background:rgba(240,232,216,.12)"></i></div>'
     +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="faint">'+(x.a.instagram?esc(x.a.instagram):"")+'</span><button class="btn sm" data-act="editarArtista" data-id="'+esc(x.a.id)+'">Editar</button></div></article>').join("")+'</div>';
}

function vCuidados(){
  let ps=S.pos.slice();
  if(S.posFiltro==="Em andamento")ps=ps.filter(p=>p.fase!=="fim");else if(S.posFiltro==="Pendentes")ps=ps.filter(p=>pendPos(p).length);
  ps.sort((a,b)=>pendPos(b).length-pendPos(a).length||String(b.dataSessao).localeCompare(String(a.dataSessao)));
  const per=S.pos.filter(p=>inPeriod(p.dataSessao));
  const fotos=per.filter(p=>daysAgo(p.dataSessao)>=30);const fotoOk=fotos.filter(p=>p.foto).length;
  const aval=per.filter(p=>p.retoque&&p.retoque!=="A avaliar");const ret=aval.filter(p=>["Precisa","Agendado","Feito"].includes(p.retoque)).length;
  const cic=S.pos.filter(p=>p.fase!=="fim"&&daysAgo(p.dataSessao)<30).length;
  const MSG={
    d1:p=>"Oi, "+primeiro(p.cliente)+"! Obrigado por tatuar com a gente. Cuidados com a sua tattoo: lave 2 a 3 vezes por dia com sabonete neutro e água fria, seque com papel toalha e passe uma camada fina da pomada indicada. Nada de sol, piscina, mar ou sauna por 30 dias. Não coce nem tire as casquinhas. Qualquer dúvida, chama aqui.",
    d7:p=>"Oi, "+primeiro(p.cliente)+"! Uma semana da sua tattoo. Como está a cicatrização? Descascar e coçar um pouco é normal. Se tiver vermelhidão forte ou inchaço, manda uma foto pra gente.",
    foto:p=>"Oi, "+primeiro(p.cliente)+"! Sua tattoo já deve estar cicatrizada. Manda uma foto com luz natural? O "+primeiro(artNome(p.artistaId))+" vai avaliar se precisa de retoque (sem custo até "+dtFull(retoquePrazo(p))+"). E se puder deixar sua avaliação no Google, ajuda muito o estúdio.",
    retoque:p=>"Oi, "+primeiro(p.cliente)+"! O "+primeiro(artNome(p.artistaId))+" viu a foto e vale um retoque rápido, sem custo. Qual dia fica bom para você até "+dtFull(retoquePrazo(p))+"?"};
  const linha=p=>{const pf=pendPos(p);const d=daysAgo(p.dataSessao);const fase=p.fase==="fim"?"fim":!p.d1?"d1":!p.d7&&d<30?"d7":!p.foto?"d30":"retoque";
    const datas={d1:p.d1,d7:p.d7,d30:p.foto,retoque:p.retoqueEm,fim:p.fimEm};
    const resta=retoqueResta(p);
    const prox=!p.d1?"d1":d>=7&&!p.d7&&d<30?"d7":d>=30&&!p.foto?"foto":p.retoque==="Precisa"?"retoque":null;
    const rot={d1:"Enviar cuidados",d7:"Perguntar como está",foto:"Pedir foto cicatrizada",retoque:"Marcar retoque"};
    return '<article class="proj"><div class="proj-h"><div class="mini">'+thumb(p.img,iniciais(p.estilo))+'<div><h3>'+esc(p.cliente)+' · '+esc(descTattoo(p))+'</h3><div class="faint"><i class="dot" style="background:'+artCor(p.artistaId)+';vertical-align:0"></i> '+esc(artNome(p.artistaId))+' · tatuou '+esc(dtFull(p.dataSessao))+' ('+esc(ago(p.dataSessao))+')'+(p.avaliacao?' · <span style="color:var(--good)">avaliou no Google</span>':"")+'</div></div></div>'
     +'<div class="controls">'+(p.fase==="fim"?'<span class="chip good">Concluído</span>':pf.length?'<span class="chip '+(pf.includes("d1")||pf.includes("retoque")?"bad":"mid")+'">'+(pf.length)+' pendente'+(pf.length===1?"":"s")+'</span>':'<span class="chip neutral">em dia</span>')
     +(prox&&p.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" data-act="posMsg" data-k="'+prox+'" data-id="'+esc(p.id)+'" href="'+esc(waLink(p.telefone,MSG[prox](p)))+'">'+rot[prox]+'</a>':"")
     +(p.fase!=="fim"?'<select data-act="retoquePos" data-id="'+esc(p.id)+'" aria-label="Retoque"><option value="" disabled'+(p.retoque?"":" selected")+'>Retoque…</option>'+RETOQUE_ST.map(r=>'<option'+(r===p.retoque?" selected":"")+'>'+r+'</option>').join("")+'</select>':"")
     +(p.fase!=="fim"&&(p.foto||p.retoque==="Feito"||p.retoque==="Não precisa")?'<button class="btn sm pri" data-act="fimPos" data-id="'+esc(p.id)+'">Concluir</button>':"")
     +'<button class="btn sm" data-act="editarPos" data-id="'+esc(p.id)+'">Editar</button></div></div>'
     +steps(POS_FASES,fase,datas,p.fase==="fim")
     +(p.retoque==="Precisa"||p.retoque==="Agendado"?'<p class="faint">Retoque sem custo até <b style="color:var(--'+(resta<=15?"bad":"ink")+')">'+esc(dtFull(retoquePrazo(p)))+'</b>'+(resta>=0?" (faltam "+Math.ceil(resta)+" dias)":" (prazo passou)")+'.</p>':"")
     +(p.foto&&!p.portfolio?'<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm st" data-act="portPos" data-id="'+esc(p.id)+'">Foto aprovada para o Instagram</button></div>':p.portfolio?'<span class="tag st" style="align-self:flex-start">foto cicatrizada no portfólio</span>':"")+'</article>'};
  return head("Cuidados e retoques","Depois da agulha","Contado da última sessão: cuidados no mesmo dia, como está na primeira semana, foto cicatrizada com 30 dias e retoque sem custo até "+RETOQUE_DIAS+" dias. A foto cicatrizada vira conteúdo e o pedido de avaliação no Google vai junto.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Cicatrizando",int(cic),"tatuagens com menos de 30 dias")+kpi("Pendências",int(S.pos.filter(p=>pendPos(p).length).length),"mensagens para mandar hoje")+kpi("Fotos cicatrizadas",fotos.length?pct(fotoOk/fotos.length,0):"—",fotoOk+" de "+fotos.length+" com 30 dias ou mais")+kpi("Precisaram de retoque",aval.length?pct(ret/aval.length,0):"—","das avaliadas no período")+kpi("Avaliaram no Google",int(per.filter(p=>p.avaliacao).length),"vindas do pedido junto da foto","accent")+'</div>'
   +'<div class="chips-filter">'+["Em andamento","Pendentes","Todos"].map(f=>'<button data-act="filtroPos" data-v="'+f+'" class="'+(S.posFiltro===f?"on":"")+'">'+f+' · '+(f==="Todos"?S.pos.length:f==="Pendentes"?S.pos.filter(p=>pendPos(p).length).length:S.pos.filter(p=>p.fase!=="fim").length)+'</button>').join("")+'</div>'
   +(ps.length?ps.map(linha).join(""):'<div class="empty">Nada aqui. Quando uma sessão final é concluída na agenda, o cliente entra nesta lista sozinho.</div>');
}

function vMarketing(){
  const camp=S.campanhas.filter(c=>mesInPeriod(c.mes)).sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const pagas=camp.filter(c=>c.plataforma!=="Instagram (sem anúncio)");
  const inv=pagas.reduce((a,c)=>a+N(c.investimento),0),imp=camp.reduce((a,c)=>a+N(c.impressoes),0),ld=pagas.reduce((a,c)=>a+N(c.leads),0);
  const origensPagas=CANAIS.filter(c=>c[0]!=="Instagram (sem anúncio)").map(c=>c[1]);
  const fechP=S.negocios.filter(n=>n.etapa==="fechado"&&origensPagas.includes(n.origem)&&inPeriod(n.fechadoEm));
  const fatP=fechP.reduce((a,n)=>a+N(n.valor),0);
  const todas=[...CANAIS,["Ficha do site","Ficha do site"],["Indicação de cliente","Indicação de cliente"],["Cliente que voltou","Cliente que voltou"]];
  const canais=todas.map(([p,o])=>{const cs=camp.filter(c=>c.plataforma===p);const vs=S.negocios.filter(n=>n.etapa==="fechado"&&n.origem===o&&inPeriod(n.fechadoEm));const ls=S.leads.filter(l=>l.origem===o&&inPeriod(l.criadoEm)).length;
    return {p,inv:cs.reduce((a,c)=>a+N(c.investimento),0),leads:Math.max(cs.reduce((a,c)=>a+N(c.leads),0),ls),vendas:vs.length,fat:vs.reduce((a,n)=>a+N(n.valor),0)}}).filter(c=>c.inv||c.leads||c.vendas);
  const invMes={};pagas.forEach(c=>invMes[c.mes]=(invMes[c.mes]||0)+N(c.investimento));
  return head("Anúncios e canais","Quanto cada canal trouxe","Meta, Google, a ficha do site e as indicações: quanto custou, quantas fichas chegaram e quanto virou tatuagem fechada.",'<button class="btn pri" data-act="novaCampanha">Lançar números</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Investido",brl(inv),"anúncios no período")
   +kpi("Vezes que apareceu",int(imp),"impressões no período")
   +kpi("Fichas de anúncio",int(ld),ld?"cada uma custou "+brl2(inv/ld):"—")
   +kpi("Fechadas de anúncio",int(fechP.length),brl(fatP)+" em tatuagens")
   +kpi("Retorno",inv?(fatP/inv).toLocaleString("pt-BR",{maximumFractionDigits:1})+"x":"—","cada R$ 1 em anúncio virou isso em tatuagem","accent")
   +'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Resultado por canal</h2><p>no período</p></div>'
   +(canais.length?'<div class="tablewrap"><table><thead><tr><th>Canal</th><th class="r">Investido</th><th class="r">Fichas</th><th class="r">Custo por ficha</th><th class="r">Fechadas</th><th class="r">Em tatuagens</th></tr></thead><tbody>'
    +canais.sort((a,b)=>b.fat-a.fat||b.leads-a.leads).map(c=>'<tr><td><b>'+esc(c.p)+'</b></td><td class="r">'+(c.inv?brl(c.inv):"—")+'</td><td class="r">'+int(c.leads)+'</td><td class="r">'+(c.inv&&c.leads?brl2(c.inv/c.leads):"—")+'</td><td class="r">'+int(c.vendas)+'</td><td class="r">'+brl(c.fat)+'</td></tr>').join("")
    +'</tbody></table></div>':'<div class="empty">Sem números neste período.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Campanhas</h2><p>Bom: ficha até R$ 15 · Na média: até R$ 30</p></div>'
   +(camp.length?'<div class="tablewrap"><table><thead><tr><th>Campanha</th><th>Mês</th><th class="r">Investido</th><th class="r">Impressões</th><th class="r">Cliques</th><th class="r">Fichas</th><th>Resultado</th></tr></thead><tbody>'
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
  const leadsIg=S.leads.filter(l=>l.origem==="Instagram (sem anúncio)"&&inPeriod(l.criadoEm)).length;
  const fotosNovas=S.pos.filter(x=>x.foto&&!x.portfolio).length;
  return head("Instagram",LOJA.ig,"Crescimento do perfil e o que os reels e posts sem anúncio trouxeram. Vídeo de sessão e foto cicatrizada são o que mais traz ficha.")
   +stateMsg()+exemploBanner("Seguidores e posts partem dos números reais do perfil em 04/12/2026 (95,4 mil seguidores). Alcance, interações e meses anteriores são de exemplo até o Instagram ser conectado.")
   +'<div class="kpis">'+kpi("Seguidores",int(u.seguidores),(cresc>=0?"+":"")+int(cresc)+" no último mês")+kpi("Alcance no mês",int(u.alcance),"contas que viram algum post")+kpi("Interações",int(u.interacoes),"curtidas, comentários, salvos")+kpi("Posts no mês",int(u.posts),"meta sugerida: 4 reels por semana")+kpi("Fotos cicatrizadas na fila",int(fotosNovas),"prontas para virar post","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Seguidores</h2><p>ao fim de cada mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.seguidores)})),v=>(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil")+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Alcance</h2><p>por mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.alcance)})),v=>Math.round(v/1000)+" mil")+'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Conteúdos de destaque</h2><p>'+int(leadsIg)+' fichas vindas do perfil no período</p></div>'+(org.length?'<div class="tablewrap"><table><thead><tr><th>Conteúdo</th><th>Mês</th><th class="r">Alcance</th><th class="r">Fichas</th></tr></thead><tbody>'+org.map(c=>'<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+int(c.impressoes)+'</td><td class="r">'+int(c.leads)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Sem conteúdos lançados.</div>')+'</section>';
}
function vEquipe(){
  const pessoas=[["Donos do estúdio","Gestão","Administrador","Vê e edita tudo, inclusive faturamento e repasse"],["Recepção","Atendimento e agenda","Recepção","Fichas, funil, agenda, ficha de saúde e cuidados (sem repasse)"],...S.artistas.filter(a=>a.ativo!==false).map(a=>[a.nome,"Artista · "+(a.estilos||[]).join(", "),"Artista","A própria agenda, os próprios desenhos e o próprio repasse"]),["Hector Oliveira","Marketing e tecnologia","Agência","Anúncios, Instagram, integrações e relatórios"]];
  return head("Equipe e acessos","Quem usa o painel","Cada pessoa entra com a própria conta e vê só o que precisa. O artista vê a própria cadeira, não a dos outros. O acesso é liberado por convite.")
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Pessoa</th><th>Função</th><th>Perfil</th><th>Pode</th></tr></thead><tbody>'
   +pessoas.map(([n,f,p,o])=>'<tr><td><div style="display:flex;align-items:center;gap:10px"><span style="width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--gold-grad);color:#0B0A08;font-weight:800;font-size:.78rem;flex:none">'+esc(iniciais(n))+'</span><b>'+esc(n)+'</b></div></td><td>'+esc(f)+'</td><td><span class="tag">'+esc(p)+'</span></td><td class="muted">'+esc(o)+'</td></tr>').join("")
   +'</tbody></table></div><p class="faint">Os nomes dos artistas e da recepção entram quando o estúdio passar a lista. Peça ao Hector para criar os acessos.</p></section>';
}
function vConexoes(){
  const c=(nome,status,nivel,oque,precisa)=>'<section class="panel"><div class="panel-h"><h2>'+nome+'</h2><span class="chip '+nivel+'">'+status+'</span></div><p class="muted">'+oque+'</p><div><b style="font-size:.84rem">O que falta:</b><ul>'+precisa.map(p=>'<li>'+p+'</li>').join("")+'</ul></div></section>';
  return head("Integrações","De onde vêm os dados","Cada conexão abaixo troca os exemplos pelos números de verdade.")
   +'<section class="panel"><div class="panel-h"><h2>Caminho de uma tatuagem</h2></div><div class="flow"><span class="n">Instagram, anúncio ou indicação</span><span class="a">→</span><span class="n">Ficha do site ou WhatsApp</span><span class="a">→</span><span class="n">Orçamento</span><span class="a">→</span><span class="n">Sinal</span><span class="a">→</span><span class="n">Desenho aprovado</span><span class="a">→</span><span class="n">Sessões</span><span class="a">→</span><span class="n">Cuidados e retoque</span></div><p class="faint">A ficha do site já monta estilo, lugar, tamanho e se é a primeira tatuagem. Com a conexão, ela cai aqui como ficha nova, com a origem.</p></section>'
   +'<div class="conn">'
   +c("Ficha do site","Pronta para ligar","mid","A ficha de orçamento do site hoje abre o WhatsApp com a mensagem pronta. Ligada ao painel, cada ficha enviada também entra em “Fichas de orçamento”.",["Publicar o site no domínio do estúdio","Ligar o envio da ficha ao painel (uma linha no site)"])
   +c("WhatsApp com atendente","Em montagem","mid","Recebe as mensagens, pede foto do lugar e referências, responde dúvidas (primeira tattoo, cuidados, sinal) e passa a ficha para o painel com um resumo.",["Ligar o número (11) 93016-8560 pelo QR code","Combinar com o estúdio as respostas de preço e o valor do sinal"])
   +c("Ficha de saúde e termo","Modelo pronto","neutral","Link enviado na confirmação da sessão: o cliente preenche a ficha de saúde (alergias, remédios, diabetes, gravidez) e assina o termo pelo celular. Menor de idade pede o responsável.",["Revisar o texto do termo com o estúdio","Definir quanto tempo guardar as fichas"])
   +c("Pix do sinal","Aguardando banco","neutral","Gera o Pix copia e cola do sinal na mensagem de cobrança e marca “Sinal pago” sozinho quando cai.",["Conta PJ do estúdio com Pix por API (Mercado Pago, Asaas ou banco)"])
   +c("Meta Ads e Instagram","Aguardando acesso","neutral","Traz investimento, alcance, cliques e fichas de cada campanha, e os números do "+esc(LOJA.ig)+".",["Hector como parceiro no Gerenciador de Negócios do estúdio","Conta de anúncios e Instagram ligados a esse Gerenciador"])
   +c("Google (Perfil da Empresa)","Aguardando acesso","neutral","Nota e avaliações (hoje 4,8 com 214) e quantas vieram do pedido junto da foto cicatrizada.",["Acesso de gerente ao Perfil da Empresa no Google"])
   +'</div>';
}

/* ---------- render ---------- */
let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const v=curView();const fn={inicio:vInicio,leads:vLeads,vendas:vVendas,desenhos:vDesenhos,agenda:vAgenda,artistas:vArtistas,cuidados:vCuidados,marketing:vMarketing,instagram:vInstagram,conexoes:vConexoes,equipe:vEquipe}[v];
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
const artOpts=vazio=>[...(vazio?[["",vazio]]:[]),...S.artistas.filter(a=>a.ativo!==false).map(a=>[String(a.id),a.nome+" · "+(a.estilos||[]).slice(0,2).join(", ")])];
const projOpts=cur=>[["","Sem projeto (avulsa)"],...S.projetos.filter(p=>p.status==="Aprovado"||String(p.id)===String(cur||"")).map(p=>[String(p.id),p.cliente+" · "+descTattoo(p)])];
const sinalDe=n=>N(n.sinal)||Math.round(N(n.valor)*SINAL_PCT/10)*10;

/* ---------- orçamentos ---------- */
const negFields=[{k:"cliente",l:"Nome do cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"origem",l:"Origem",opts:["",...ORIGENS],half:1},{k:"estilo",l:"Estilo",opts:ESTILOS,half:1},{k:"lugar",l:"Lugar do corpo",opts:LUGARES,half:1},{k:"tamanho",l:"Tamanho (cm)",t:"number",half:1},{k:"artistaId",l:"Artista",opts:[],half:1},{k:"valor",l:"Valor total (R$)",t:"number",half:1},{k:"sessoesPrev",l:"Sessões previstas",t:"number",half:1},{k:"sinal",l:"Sinal (R$, vazio = "+Math.round(SINAL_PCT*100)+"%)",t:"number",half:1},{k:"etapa",l:"Etapa",opts:ETAPAS,half:1},{k:"motivoPerda",l:"Se não fechou, por quê?",opts:["",...MOTIVOS]},{k:"obs",l:"Ideia e observações",area:1}];
const negF=()=>negFields.map(f=>f.k==="artistaId"?Object.assign({},f,{opts:artOpts("Escolher depois")}):f);
function marcas(et,n){const d={};if(et==="fechado"){d.fechadoEm=now();d.sinal=sinalDe(Object.assign({},n))}if(et==="sinal"&&!N(n&&n.sinal))d.sinal=sinalDe(Object.assign({},n));if(["orcamento","sinal","fechado"].includes(et))d.orcou=true;return d}
function editarNeg(id){const n=S.negocios.find(x=>x.id===id);if(!n)return;
  const fs=negF();
  openForm("Editar orçamento",fs,n,async d=>{
    const mud={};fs.map(f=>f.k).forEach(k=>{const a=d[k],b=n[k];if(String(a??"")!==String(b??""))mud[k]=a});
    if(!Object.keys(mud).length)return;
    mud.atualizadoEm=now();if(mud.etapa)Object.assign(mud,marcas(mud.etapa,Object.assign({},n,mud)));
    await upd("negocios",id,mud)});
  botaoExcluir("negocios",id)}
async function moverNeg(id,etapa){const n=S.negocios.find(x=>x.id===id);if(!n||n.etapa===etapa)return;
  if(etapa==="perdido"&&!n.motivoPerda){perguntaMotivo(n);return}
  if(["orcamento","sinal","fechado"].includes(etapa)&&!N(n.valor)){openForm("Qual o valor da tattoo de "+n.cliente+"?",[{k:"valor",l:"Valor total (R$)",t:"number",req:1},{k:"sessoesPrev",l:"Sessões previstas",t:"number",def:1},{k:"artistaId",l:"Artista",opts:artOpts()}],n,async d=>{const x=Object.assign({},n,d);await upd("negocios",id,Object.assign(d,{etapa,atualizadoEm:now()},marcas(etapa,x)))});return}
  const d=Object.assign({etapa,atualizadoEm:now()},marcas(etapa,n));
  const antes=n.etapa;n.etapa=etapa;render();
  try{await upd("negocios",id,d,true);toast(etapa==="fechado"?"Sinal pago. Agora é mandar para o desenho.":"Etapa: "+etapaNome(etapa))}catch(e){n.etapa=antes;throw e}}
function perguntaMotivo(n){openForm("Por que "+n.cliente+" não fechou?",[{k:"motivoPerda",l:"Motivo",opts:MOTIVOS},{k:"obs",l:"Detalhe (opcional)",area:1}],{obs:n.obs},async d=>{await upd("negocios",n.id,{etapa:"perdido",motivoPerda:d.motivoPerda,obs:d.obs,atualizadoEm:now()})})}
let arrastando=null;
main.addEventListener("dragstart",e=>{const c=e.target.closest&&e.target.closest(".card[data-neg]");if(!c)return;arrastando=c.dataset.neg;c.classList.add("drag");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",arrastando)}catch(_){}});
main.addEventListener("dragend",()=>{arrastando=null;main.querySelectorAll(".drag,.alvo").forEach(x=>x.classList.remove("drag","alvo"))});
main.addEventListener("dragover",e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();main.querySelectorAll(".alvo").forEach(x=>x!==col&&x.classList.remove("alvo"));col.classList.add("alvo")});
main.addEventListener("drop",async e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();const id=arrastando;arrastando=null;
  try{await moverNeg(id,col.dataset.col)}catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para mover.");render()}});

/* ---------- desenhos ---------- */
const projFields=[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"artistaId",l:"Artista",opts:[],half:1},{k:"estilo",l:"Estilo",opts:ESTILOS,half:1},{k:"lugar",l:"Lugar do corpo",opts:LUGARES,half:1},{k:"tamanho",l:"Tamanho (cm)",t:"number",half:1},{k:"sessoesPrev",l:"Sessões previstas",t:"number",half:1},{k:"valor",l:"Valor total (R$)",t:"number",half:1},{k:"sinal",l:"Sinal pago (R$)",t:"number",half:1},{k:"status",l:"Situação",opts:DES_ST,half:1},{k:"prazoDesenho",l:"Desenho pronto até",t:"date",half:1},{k:"obs",l:"Anotação ou ajuste pedido",area:1}];
const projF=()=>projFields.map(f=>f.k==="artistaId"?Object.assign({},f,{opts:artOpts("Escolher depois")}):f);
async function mudarDes(p,st){
  if(st==="Ajustes pedidos"){openForm("O que "+primeiro(p.cliente)+" quer mudar?",[{k:"obs",l:"Ajuste pedido",area:1}],{obs:""},d=>upd("projetos",p.id,{status:st,obs:d.obs,ajustes:N(p.ajustes)+1,ajusteEm:now()}));return}
  const d={status:st};if(st==="Desenho enviado")d.enviadoEm=now();if(st==="Aprovado")d.aprovadoEm=p.aprovadoEm||now();
  await upd("projetos",p.id,d,true);toast(st==="Aprovado"?"Desenho aprovado. Pode marcar a sessão.":"Situação: "+st);
}

/* ---------- agenda ---------- */
const sessFields=[{k:"projetoId",l:"Projeto",opts:[]},{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"artistaId",l:"Artista",opts:[],half:1},{k:"inicio",l:"Dia e hora",t:"datetime-local",req:1,half:1},{k:"horas",l:"Duração (horas)",t:"number",half:1},{k:"n",l:"Sessão nº",t:"number",half:1},{k:"totalSessoes",l:"De quantas",t:"number",half:1},{k:"valor",l:"Valor desta sessão (R$)",t:"number",half:1},{k:"status",l:"Situação",opts:SES_ST,half:1},{k:"anamnese",l:"Ficha de saúde preenchida?",bool:1,half:1},{k:"termo",l:"Termo assinado?",bool:1,half:1},{k:"menor",l:"Menor de idade?",bool:1,half:1},{k:"autorizacao",l:"Responsável presente?",bool:1,half:1},{k:"desc",l:"Descrição (estilo, lugar, tamanho)"}];
const sessF=cur=>sessFields.map(f=>f.k==="projetoId"?Object.assign({},f,{opts:projOpts(cur)}):f.k==="artistaId"?Object.assign({},f,{opts:artOpts()}):f);
function completaSess(d){const p=projDe(d.projetoId);if(p){if(!d.cliente)d.cliente=p.cliente;if(!d.telefone)d.telefone=p.telefone;if(!d.desc)d.desc=descTattoo(p);if(!d.artistaId)d.artistaId=p.artistaId}return d}
function agendar(p){
  const feitas=p?sessDe(p.id).filter(s=>s.status==="Concluída").length:0;const tot=p?Math.max(1,N(p.sessoesPrev)):1;
  const amanha=new Date(Date.now()+864e5);amanha.setHours(13,0,0,0);
  const init=p?{projetoId:String(p.id),cliente:p.cliente,telefone:p.telefone,artistaId:p.artistaId,desc:descTattoo(p),n:feitas+1,totalSessoes:tot,valor:Math.max(0,Math.round((N(p.valor)-N(p.sinal))/tot)),horas:N(p.tamanho)>=40?5:N(p.tamanho)>15?4:2,status:"Agendada",inicio:dtl(amanha.toISOString())}:{status:"Agendada",horas:3,n:1,totalSessoes:1,inicio:dtl(amanha.toISOString())};
  openForm(p?"Marcar sessão de "+p.cliente:"Marcar sessão",sessF(init.projetoId),init,d=>{completaSess(d);if(!d.artistaId)throw new Error("Escolha o artista");return add("sessoes",Object.assign(d,{criadoEm:now()}))});
}
function concluirSess(s){
  const tot=Math.max(1,N(s.totalSessoes)||N((projDe(s.projetoId)||{}).sessoesPrev));
  openForm("Concluir sessão de "+s.cliente,[{k:"valor",l:"Valor recebido hoje (R$)",t:"number"},{k:"ultima",l:"Foi a última sessão desta tattoo?",bool:1},{k:"obs",l:"Anotação (opcional)"}],{valor:s.valor,ultima:N(s.n||1)>=tot,obs:s.obs},async d=>{
    await upd("sessoes",s.id,{status:"Concluída",valor:d.valor,obs:d.obs,concluidaEm:now()},true);
    const p=projDe(s.projetoId);
    if(d.ultima){await S.db.collection("pos").add({cliente:s.cliente,telefone:s.telefone,artistaId:s.artistaId,projetoId:s.projetoId||"",estilo:p?p.estilo:"",lugar:p?p.lugar:"",tamanho:p?p.tamanho:"",img:p?p.img:"",dataSessao:s.inicio,retoque:"A avaliar",criadoEm:now()});toast("Sessão concluída. Os cuidados já estão na fila.")}
    else toast("Sessão concluída. Marque a próxima em Desenhos.");
  });
}

/* ---------- mudanças em selects ---------- */
main.addEventListener("change",async e=>{
  const t=e.target;
  const a=t.dataset.act,id=t.dataset.id;
  try{
    if(a==="statusLead"){const l=S.leads.find(x=>x.id===id);await upd("leads",id,Object.assign({status:t.value},l&&!l.respondidoEm&&t.value!=="Novo"?{respondidoEm:now()}:{}))}
    if(a==="etapaNeg")await moverNeg(id,t.value);
    if(a==="statusDes"){const p=projDe(id);if(p)await mudarDes(p,t.value)}
    if(a==="retoquePos"){const p=S.pos.find(x=>x.id===id);if(p)await upd("pos",id,Object.assign({retoque:t.value},t.value==="Feito"?{retoqueEm:now()}:{}))}
  }catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para salvar. Confira se você tem permissão para editar.");render()}
});

const leadFields=[{k:"nome",l:"Nome",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"origem",l:"De onde veio",opts:ORIGENS,half:1},{k:"estilo",l:"Estilo",opts:ESTILOS,half:1},{k:"lugar",l:"Lugar do corpo",opts:LUGARES,half:1},{k:"tamanho",l:"Tamanho (cm)",t:"number",half:1},{k:"primeira",l:"Primeira tatuagem?",bool:1,half:1},{k:"menor",l:"Menor de idade?",bool:1,half:1},{k:"refs",l:"Fotos de referência",t:"number",half:1},{k:"campanha",l:"Campanha ou anúncio (se souber)"},{k:"ideia",l:"A ideia",area:1}];
const artFields=[{k:"nome",l:"Nome do artista",req:1},{k:"estilos",l:"Estilos (separados por vírgula)"},{k:"repasse",l:"Repasse ao artista (%)",t:"number",half:1},{k:"cor",l:"Cor na agenda",opts:[["#D1A54D","Ouro"],["#8B74E8","Roxo estêncil"],["#E06B5A","Vermelho"],["#5FB8A6","Verde-água"],["#D9D2C3","Creme"],["#6FA3E0","Azul"]],half:1},{k:"instagram",l:"Instagram do artista",half:1},{k:"ativo",l:"Com agenda aberta?",bool:1,half:1}];
const posFields=[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"artistaId",l:"Artista",opts:[],half:1},{k:"dataSessao",l:"Última sessão",t:"date",half:1},{k:"retoque",l:"Retoque",opts:RETOQUE_ST,half:1},{k:"d1",l:"Cuidados enviados em",t:"date",half:1},{k:"d7",l:"Perguntou na 1ª semana em",t:"date",half:1},{k:"foto",l:"Foto cicatrizada recebida em",t:"date",half:1},{k:"avaliacao",l:"Avaliou no Google?",bool:1,half:1}];
const campFields=[{k:"nome",l:"Nome da campanha",req:1},{k:"plataforma",l:"Onde",opts:CANAIS.map(c=>c[0]),half:1},{k:"mes",l:"Mês (AAAA-MM)",def:mesKey(now()),half:1},{k:"investimento",l:"Investido (R$)",t:"number",half:1},{k:"impressoes",l:"Impressões",t:"number",half:1},{k:"cliques",l:"Cliques",t:"number",half:1},{k:"leads",l:"Fichas geradas",t:"number",half:1}];

/* ---------- cliques ---------- */
main.addEventListener("click",e=>{
  const card=e.target.closest(".card[data-neg]");
  if(card&&!e.target.closest("select,button,a")){editarNeg(card.dataset.neg);return}
  const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;
  const a=b.dataset.act,id=b.dataset.id;
  const silencio=p=>p.catch(()=>toast("Não deu para salvar."));
  if(a==="filtroLead"){S.leadFiltro=b.dataset.v;render();return}
  if(a==="filtroDes"){S.desFiltro=b.dataset.v;render();return}
  if(a==="filtroArt"){S.agArtista=b.dataset.v;render();return}
  if(a==="agVer"){S.agVer=b.dataset.v;render();return}
  if(a==="filtroPos"){S.posFiltro=b.dataset.v;render();return}
  /* links de WhatsApp que também avançam o registro */
  if(a==="respondeuLead"){const l=S.leads.find(x=>x.id===id);if(l&&l.status==="Novo")silencio(upd("leads",id,{status:"Em conversa",respondidoEm:l.respondidoEm||now()},true));return}
  if(a==="enviouDes"){silencio(upd("projetos",id,{status:"Desenho enviado",enviadoEm:now()},true));return}
  if(a==="confirmarSess"){silencio(upd("sessoes",id,{status:"Confirmada",confirmadaEm:now()},true));return}
  if(a==="posMsg"){const k=b.dataset.k;const campo={d1:"d1",d7:"d7",foto:"foto"}[k];if(campo)silencio(upd("pos",id,{[campo]:now()},true));else if(k==="retoque")silencio(upd("pos",id,{retoque:"Agendado"},true));return}
  if(a==="novoLead")openForm("Adicionar ficha",leadFields,{origem:"Ficha do site",estilo:"Realismo",lugar:"Braço"},d=>add("leads",Object.assign(d,{status:"Novo",criadoEm:now()})));
  if(a==="leadParaNegocio"){const l=S.leads.find(x=>x.id===id);if(!l)return;
    const sug=S.artistas.find(x=>x.ativo!==false&&(x.estilos||[]).includes(l.estilo));
    openForm("Montar orçamento para "+l.nome,negF().filter(f=>!["etapa","motivoPerda","sinal"].includes(f.k)),{cliente:l.nome,telefone:l.telefone,origem:l.origem,estilo:l.estilo,lugar:l.lugar,tamanho:l.tamanho,artistaId:sug?String(sug.id):"",sessoesPrev:N(l.tamanho)>=40?4:1,obs:l.ideia},
    async d=>{await add("negocios",Object.assign(d,{etapa:N(d.valor)?"orcamento":"conversa",orcou:!!N(d.valor),primeira:!!l.primeira,leadId:id,utm:l.campanha||"",criadoEm:now(),atualizadoEm:now()}));await S.db.collection("leads").doc(id).update({status:"Virou orçamento",respondidoEm:l.respondidoEm||now()})})}
  if(a==="novoNegocio")openForm("Novo orçamento",negF(),{etapa:"conversa",sessoesPrev:1,estilo:"Realismo",lugar:"Braço"},
    d=>add("negocios",Object.assign(d,{criadoEm:now(),atualizadoEm:now()},marcas(d.etapa,d))));
  if(a==="abrirProjeto"){const n=S.negocios.find(x=>x.id===id);if(!n)return;
    openForm("Mandar para o desenho: "+n.cliente,[{k:"artistaId",l:"Artista",opts:artOpts()},{k:"prazoDesenho",l:"Desenho pronto até",t:"date"},{k:"obs",l:"Ideia para o artista",area:1}],{artistaId:n.artistaId,prazoDesenho:dIn(addDias(now(),5)),obs:n.obs},
    d=>add("projetos",{cliente:n.cliente,telefone:n.telefone,negocioId:id,artistaId:d.artistaId,estilo:n.estilo,lugar:n.lugar,tamanho:n.tamanho,valor:N(n.valor),sinal:N(n.sinal),sessoesPrev:Math.max(1,N(n.sessoesPrev)),status:"Criando o desenho",prazoDesenho:d.prazoDesenho,obs:d.obs,ajustes:0,criadoEm:now()}))}
  if(a==="novoProjeto")openForm("Novo projeto",projF(),{status:"Criando o desenho",sessoesPrev:1,estilo:"Realismo",lugar:"Braço",prazoDesenho:dIn(addDias(now(),5))},d=>add("projetos",Object.assign(d,{ajustes:0,criadoEm:now()},d.status==="Aprovado"?{aprovadoEm:now()}:{})));
  if(a==="editarProjeto"){const p=projDe(id);if(!p)return;openForm("Editar projeto",projF(),Object.assign({},p,{prazoDesenho:dIn(p.prazoDesenho)}),d=>{if(d.status==="Aprovado"&&p.status!=="Aprovado")d.aprovadoEm=now();if(d.status==="Desenho enviado"&&p.status!=="Desenho enviado")d.enviadoEm=now();return upd("projetos",id,d)});botaoExcluir("projetos",id)}
  if(a==="agendarSessao"){const p=projDe(id);if(p)agendar(p)}
  if(a==="novaSessao")agendar(null);
  if(a==="editarSess"){const s=S.sessoes.find(x=>x.id===id);if(!s)return;openForm("Editar sessão",sessF(s.projetoId),Object.assign({},s,{inicio:dtl(s.inicio)}),d=>upd("sessoes",id,completaSess(d)));botaoExcluir("sessoes",id)}
  if(a==="fichaSess"){const s=S.sessoes.find(x=>x.id===id);if(!s)return;openForm("Ficha de saúde e termo de "+s.cliente,[{k:"anamnese",l:"Ficha de saúde preenchida? (alergias, remédios, diabetes, gravidez)",bool:1},{k:"termo",l:"Termo de consentimento assinado?",bool:1},{k:"menor",l:"Menor de idade?",bool:1,half:1},{k:"autorizacao",l:"Responsável presente?",bool:1,half:1}],s,d=>upd("sessoes",id,d))}
  if(a==="concluirSess"){const s=S.sessoes.find(x=>x.id===id);if(s)concluirSess(s)}
  if(a==="faltouSess"){const s=S.sessoes.find(x=>x.id===id);if(!s)return;openForm(s.cliente+" faltou?",[{k:"obs",l:"O que aconteceu (opcional)",area:1}],{obs:s.obs},d=>upd("sessoes",id,{status:"Faltou",obs:d.obs}))}
  if(a==="novoArtista")openForm("Cadastrar artista",artFields,{repasse:50,cor:"#5FB8A6",ativo:true},d=>add("artistas",Object.assign(d,{estilos:String(d.estilos||"").split(",").map(x=>x.trim()).filter(Boolean),folga:[1]})));
  if(a==="editarArtista"){const x=artDe(id);if(!x)return;openForm("Editar "+x.nome,artFields,Object.assign({},x,{estilos:(x.estilos||[]).join(", "),ativo:x.ativo!==false}),d=>upd("artistas",x.id,Object.assign(d,{estilos:String(d.estilos||"").split(",").map(y=>y.trim()).filter(Boolean)})));botaoExcluir("artistas",x.id,"Artista removido")}
  if(a==="fimPos")silencio(upd("pos",id,{fase:"fim",fimEm:now()}));
  if(a==="portPos")silencio(upd("pos",id,{portfolio:true}));
  if(a==="editarPos"){const p=S.pos.find(x=>x.id===id);if(!p)return;const init=Object.assign({},p);["dataSessao","d1","d7","foto"].forEach(k=>init[k]=dIn(p[k]));openForm("Editar cuidados",posFields.map(f=>f.k==="artistaId"?Object.assign({},f,{opts:artOpts()}):f),init,d=>upd("pos",id,d));botaoExcluir("pos",id)}
  if(a==="novaCampanha")openForm("Lançar números de campanha",campFields,null,d=>add("campanhas",d));
});
/* ---------- topo: período, busca, avisos, conta ---------- */
const $=id=>document.getElementById(id);
const pops=["sinoPop","avPop","buscaPop"];
function closePops(except){pops.forEach(p=>{if(p!==except)$(p).hidden=true})}
$("periodo").addEventListener("change",e=>{S.periodo=e.target.value;try{localStorage.setItem("bt_periodo",S.periodo)}catch(_){}render()});
$("sino").addEventListener("click",e=>{e.stopPropagation();closePops("sinoPop");$("sinoPop").hidden=!$("sinoPop").hidden});
$("avatarBtn").addEventListener("click",e=>{e.stopPropagation();closePops("avPop");$("avPop").hidden=!$("avPop").hidden});
document.addEventListener("click",e=>{if(!e.target.closest(".menuwrap,.search"))closePops()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closePops();$("app").classList.remove("open")}});
$("burger").addEventListener("click",()=>$("app").classList.add("open"));
$("scrim").addEventListener("click",()=>$("app").classList.remove("open"));
$("busca").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase(),pop=$("buscaPop");if(q.length<2){pop.hidden=true;return}
  const r=[...S.leads.map(l=>[l.nome,"Ficha · "+(l.status||"")+" · "+descTattoo(l),"leads"]),...S.negocios.map(n=>[n.cliente,"Orçamento · "+etapaNome(n.etapa)+" · "+brl(n.valor),"vendas"]),...S.projetos.map(p=>[p.cliente,"Desenho · "+p.status+" · "+artNome(p.artistaId),"desenhos"]),...S.sessoes.map(x=>[x.cliente,"Sessão · "+dt(x.inicio)+" "+hora(x.inicio)+" · "+artNome(x.artistaId)+" · "+x.status,"agenda"]),...S.pos.map(p=>[p.cliente,"Cuidados · tatuou "+dt(p.dataSessao),"cuidados"]),...S.artistas.map(a=>[a.nome,"Artista · "+(a.estilos||[]).join(", "),"artistas"])].filter(x=>String(x[0]+" "+x[1]).toLowerCase().includes(q)).slice(0,8);
  pop.innerHTML='<div class="pop-h"><b>Resultados</b><span class="faint">'+r.length+'</span></div>'+(r.length?'<ul>'+r.map(([n,d,v])=>'<li><a href="#'+v+'"><span><b>'+esc(n)+'</b><br><span class="faint">'+esc(d)+'</span></span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:14px">Nada encontrado.</p>');
  closePops("buscaPop");pop.hidden=false});
$("buscaPop").addEventListener("click",()=>{$("buscaPop").hidden=true;$("busca").value=""});
$("sinoPop").addEventListener("click",e=>{if(e.target.closest("a"))$("sinoPop").hidden=true});

/* ---------- login ---------- */
const ME={name:"",avatarUrl:"",ok:false};
function picHtml(){return ME.avatarUrl&&/^https:\/\//.test(ME.avatarUrl)?'<img alt="" src="'+esc(ME.avatarUrl)+'">':esc(iniciais(ME.name))}
function logado(){try{return sessionStorage.getItem("bt_login")==="1"}catch(_){return false}}
const MODO=["api","demo"].includes(window.BT_MODO)?window.BT_MODO:"artifact";
function showLogin(state,erro){
  $("app").hidden=true;$("login").hidden=false;drawGrain();
  const c=$("loginCard");
  let h='<div><h1>Entrar no painel</h1><p class="muted" style="margin-top:6px">Fichas, orçamentos, desenhos, agenda dos artistas e cuidados da Brothers num lugar só.</p></div>';
  if(MODO==="demo"){
    h+='<div class="who"><div class="pic">BT</div><div><div class="faint">Prévia para aprovação</div><b>Dados de exemplo, fotos e perfil reais</b></div></div>'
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
  else h+='<div class="banner"><span>Para entrar, acesse com sua conta. O acesso é liberado por convite da Brothers Tattoo.</span></div>';
  c.innerHTML=h;const b=$("entrar");if(b){b.onclick=entrar}
}
function entrar(){try{sessionStorage.setItem("bt_login","1")}catch(_){}$("login").hidden=true;$("app").hidden=false;renderConta();render()}
async function sair(){try{sessionStorage.removeItem("bt_login")}catch(_){}closePops();if(MODO==="api"){try{await fetch("/api/logout",{method:"POST"})}catch(_){}if(apiTimer)clearInterval(apiTimer)}showLogin()}
function renderConta(){
  $("avPic").innerHTML=picHtml();$("avNome").textContent=ME.name||"Conta";
  $("avPop").innerHTML='<div class="pop-h"><span><b>'+esc(ME.name||"Usuário")+'</b><br><span class="faint">Brothers Tattoo · Tatuapé</span></span></div><ul><li><a href="#equipe">Equipe e acessos</a></li><li><a href="#conexoes">Integrações</a></li>'+(MODO==="demo"?'<li><button id="resetBtn">Voltar aos dados de exemplo</button></li>':"")+'<li><button id="sairBtn">Sair</button></li></ul>';
  if($("resetBtn"))$("resetBtn").onclick=()=>{closePops();S.db&&S.db._reset&&S.db._reset();toast("Exemplos restaurados")};
  $("sairBtn").onclick=sair;$("avPop").querySelectorAll("a").forEach(a=>a.onclick=()=>closePops());
}
/* fundo do login: traços de estêncil roxo e o monograma em ouro apagado */
function drawGrain(){
  const cv=$("grain");if(!cv||$("login").hidden)return;const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;
  const x=cv.getContext("2d");x.scale(dpr,dpr);x.clearRect(0,0,r.width,r.height);
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let k=0;k<26;k++){const y0=r.height*(k/26)+rnd()*20,amp=10+rnd()*26,f=.004+rnd()*.006,ph=rnd()*6;
    x.strokeStyle=k%7===3?"rgba(209,165,77,.30)":"rgba(139,116,232,"+(.10+rnd()*.14).toFixed(3)+")";x.lineWidth=k%7===3?1.2:1;x.setLineDash(k%3===0?[2,5]:[]);
    x.beginPath();for(let px=r.width*.35;px<=r.width+10;px+=6){const yy=y0+Math.sin(px*f+ph)*amp+Math.sin(px*f*2.3+ph)*amp*.35;px<=r.width*.35?x.moveTo(px,yy):x.lineTo(px,yy)}x.stroke()}
  x.setLineDash([]);
  const g=x.createLinearGradient(0,r.height,r.width,0);g.addColorStop(0,"rgba(7,6,5,1)");g.addColorStop(.55,"rgba(7,6,5,.72)");g.addColorStop(1,"rgba(7,6,5,.1)");x.fillStyle=g;x.fillRect(0,0,r.width,r.height);
}
window.addEventListener("resize",drawGrain);

/* ---------- dados ---------- */
try{const p=localStorage.getItem("bt_periodo");if(p)S.periodo=p}catch(_){}
const COLS=["leads","negocios","projetos","sessoes","pos","artistas","campanhas","instagram"];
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
  const KEY="bt_painel_demo_v1";let data=null;const subs={};
  try{data=JSON.parse(localStorage.getItem(KEY)||"null")}catch(_){}
  if(!data||!data.artistas)data=semente();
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
/* exemplos: clientes, artistas e números fictícios; fotos reais dos trabalhos do Instagram do estúdio; seguidores e posts reais de 04/12/2026 */
function semente(){
  const D=n=>new Date(Date.now()-n*864e5).toISOString();
  const T=(dia,h,m)=>{const d=new Date();d.setDate(d.getDate()+dia);d.setHours(h,m||0,0,0);return d.toISOString()};
  const H=h=>{const d=new Date();d.setMinutes(0,0,0);d.setHours(d.getHours()+h);if(diaKey(d.toISOString())!==diaKey(new Date().toISOString()))d.setTime(Date.now()+(h<0?-1:1)*36e5*.5);return d.toISOString()};
  const M=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n);return mesKey(d.toISOString())};
  const ex={exemplo:true};
  const I=n=>"img/port/"+n+".webp";
  const artistas=[
    {id:"a1",nome:"Diego Matos",estilos:["Realismo","Fechamento"],repasse:50,cor:"#D1A54D",instagram:"",ativo:true,folga:[1]},
    {id:"a2",nome:"Rafa Lima",estilos:["Colorido","Old School"],repasse:50,cor:"#E06B5A",instagram:"",ativo:true,folga:[2]},
    {id:"a3",nome:"Bia Santos",estilos:["Fine Line"],repasse:50,cor:"#8B74E8",instagram:"",ativo:true,folga:[1]},
    {id:"a4",nome:"Léo Kauã",estilos:["Maori","Fechamento"],repasse:45,cor:"#5FB8A6",instagram:"",ativo:true,folga:[3]}].map(a=>Object.assign(a,ex));
  let li=0;const RESP=[0,0,4,9,35,6,120,3,14,8,0,22,5,11];
  const L=(nome,tel,estilo,lugar,tam,primeira,origem,status,dias,ideia,refs,campanha,menor)=>{const r=RESP[li++%RESP.length];return Object.assign({id:"l"+nome.replace(/\W/g,"").toLowerCase(),nome,telefone:tel,estilo,lugar,tamanho:tam,primeira:!!primeira,menor:!!menor,origem,status,criadoEm:D(dias),respondidoEm:status==="Novo"?null:new Date(Date.now()-dias*864e5+r*6e4).toISOString(),ideia,refs:refs||0,campanha:campanha||""},ex)};
  const leads=[
    L("Camila Rocha","(11) 98411-2290","Fine Line","Antebraço",8,1,"Ficha do site","Novo",.12,"Ramo de oliveira com a data do nascimento da filha. Primeira tattoo, um pouco de medo da dor.",2),
    L("Vinícius Prado","(11) 97320-5518","Realismo","Braço",30,0,"Anúncio (Meta)","Novo",.6,"Quero fechar o braço com tema de leão e relógio, preto e cinza.",4,"Realismo: fechamento de braço"),
    L("Júlia Andrade","(11) 99102-7745","Fine Line","Costela",12,1,"Instagram (sem anúncio)","Novo",1.4,"Frase em letra cursiva com uma flor pequena.",1,"",1),
    L("Marcos Vieira","(11) 96655-3021","Maori","Costas",45,0,"Indicação de cliente","Em conversa",2,"Maori nas costas inteiras, ligando com o ombro que já tenho.",3),
    L("Larissa Gomes","(11) 98870-1132","Colorido","Perna",20,0,"Ficha do site","Em conversa",3,"Personagem de desenho animado colorido na panturrilha."),
    L("Pedro Henrique","(11) 95540-8873","Realismo","Antebraço",15,0,"Anúncio (Meta)","Virou orçamento",4,"Retrato do meu cachorro que faleceu.",3,"Realismo: fechamento de braço"),
    L("Beatriz Lima","(11) 97781-0045","Fine Line","Mão/dedo",4,1,"Instagram (sem anúncio)","Virou orçamento",5,"Três pequenas: lua, estrela e uma inicial."),
    L("Rodrigo Alves","(11) 99012-6670","Fechamento","Braço",60,0,"Google","Virou orçamento",9,"Fechamento de braço religioso, São Bento e rosário."),
    L("Thaís Moreira","(11) 98123-9901","Old School","Coxa",18,0,"Ficha do site","Virou orçamento",12,"Andorinha e rosa no estilo tradicional."),
    L("Gustavo Reis","(11) 97455-2210","Maori","Peito",25,0,"Anúncio (Meta)","Sem interesse",15,"Só queria saber o preço.",0,"Remarketing: viu o site"),
    L("Fernanda Costa","(11) 96321-7788","Fine Line","Braço",10,1,"Anúncio (Meta)","Virou orçamento",18,"Assinatura da avó.",1,"Fine Line: primeira tatuagem"),
    L("Lucas Ribeiro","(11) 95210-3344","Realismo","Perna",28,0,"Cliente que voltou","Virou orçamento",22,"Coruja realista na coxa, combinando com a do braço."),
    L("Aline Ferreira","(11) 98002-4567","Colorido","Antebraço",14,0,"Ficha do site","Virou orçamento",26,"Onça colorida no antebraço."),
    L("Bruno Teixeira","(11) 97654-1200","Realismo","Costas",40,0,"Google","Sem interesse",34,"Achou longe."),
    L("Natália Souza","(11) 99988-7766","Fine Line","Pescoço",6,1,"Instagram (sem anúncio)","Virou orçamento",41,"Palavra gratidão na nuca."),
    L("Rafael Torres","(11) 96600-1122","Fechamento","Perna",55,0,"Indicação de cliente","Virou orçamento",48,"Fechamento de perna com tema Estranho Mundo de Jack."),
    L("Paula Mendes","(11) 95123-4455","Fine Line","Antebraço",9,1,"Anúncio (Meta)","Virou orçamento",63,"Princesa em traço fino.",2,"Fine Line: primeira tatuagem"),
    L("Diego Ramos","(11) 98765-0099","Maori","Braço",30,0,"Ficha do site","Virou orçamento",72,"Maori no ombro descendo pro braço.")];
  const Ng=(id,cliente,tel,estilo,lugar,tam,artistaId,valor,sessoesPrev,etapa,origem,criado,atual,extra)=>Object.assign({id,cliente,telefone:tel,estilo,lugar,tamanho:tam,artistaId,valor,sessoesPrev,etapa,origem,criadoEm:D(criado),atualizadoEm:D(atual),orcou:["orcamento","sinal","fechado"].includes(etapa)},ex,extra||{});
  const negocios=[
    Ng("n1","Marcos Vieira","(11) 96655-3021","Maori","Costas",45,"a4",0,4,"conversa","Indicação de cliente",2,1,{leadId:"lmarcosvieira"}),
    Ng("n0","Júlia Andrade","(11) 99102-7745","Fine Line","Costela",12,"a3",0,1,"ficha","Instagram (sem anúncio)",1.4,1.4,{primeira:true}),
    Ng("n2","Larissa Gomes","(11) 98870-1132","Colorido","Perna",20,"a2",0,1,"conversa","Ficha do site",3,2),
    Ng("n3","Pedro Henrique","(11) 95540-8873","Realismo","Antebraço",15,"a1",1400,1,"orcamento","Anúncio (Meta)",4,4,{leadId:"lpedrohenrique"}),
    Ng("n4","Thaís Moreira","(11) 98123-9901","Old School","Coxa",18,"a2",1100,1,"orcamento","Ficha do site",12,6),
    Ng("n5","Beatriz Lima","(11) 97781-0045","Fine Line","Mão/dedo",4,"a3",650,1,"sinal","Instagram (sem anúncio)",5,3,{sinal:200}),
    Ng("n6","Rodrigo Alves","(11) 99012-6670","Fechamento","Braço",60,"a1",7800,5,"sinal","Google",9,1,{sinal:2340}),
    Ng("n7","Fernanda Costa","(11) 96321-7788","Fine Line","Braço",10,"a3",550,1,"fechado","Anúncio (Meta)",18,2,{sinal:170,fechadoEm:D(2)}),
    Ng("n8","Lucas Ribeiro","(11) 95210-3344","Realismo","Coxa",28,"a1",2900,2,"fechado","Cliente que voltou",22,17,{sinal:870,fechadoEm:D(17)}),
    Ng("n9","Aline Ferreira","(11) 98002-4567","Colorido","Antebraço",14,"a2",1300,1,"fechado","Ficha do site",26,21,{sinal:390,fechadoEm:D(21)}),
    Ng("n10","Natália Souza","(11) 99988-7766","Fine Line","Pescoço",6,"a3",450,1,"fechado","Instagram (sem anúncio)",41,38,{sinal:140,fechadoEm:D(38)}),
    Ng("n11","Rafael Torres","(11) 96600-1122","Fechamento","Perna",55,"a2",6900,4,"fechado","Indicação de cliente",48,44,{sinal:2070,fechadoEm:D(44)}),
    Ng("n12","Paula Mendes","(11) 95123-4455","Fine Line","Antebraço",9,"a3",600,1,"fechado","Anúncio (Meta)",63,60,{sinal:180,fechadoEm:D(60)}),
    Ng("n13","Diego Ramos","(11) 98765-0099","Maori","Braço",30,"a4",3200,2,"fechado","Ficha do site",72,68,{sinal:960,fechadoEm:D(68)}),
    Ng("n14","Gustavo Reis","(11) 97455-2210","Maori","Peito",25,"a4",2600,2,"perdido","Anúncio (Meta)",15,11,{motivoPerda:"Achou caro"}),
    Ng("n15","Bruno Teixeira","(11) 97654-1200","Realismo","Costas",40,"a1",4800,3,"perdido","Google",34,30,{motivoPerda:"Fez em outro estúdio"}),
    Ng("n16","Carla Nunes","(11) 96543-2109","Fine Line","Costela",11,"a3",700,1,"perdido","Anúncio (Meta)",20,13,{motivoPerda:"Não pagou o sinal"}),
    Ng("n17","Henrique Dias","(11) 95432-1098","Colorido","Braço",22,"a2",1700,1,"perdido","Ficha do site",40,33,{motivoPerda:"Não pagou o sinal"}),
    Ng("n18","Sofia Martins","(11) 94321-0987","Fine Line","Antebraço",7,"a3",500,1,"perdido","Instagram (sem anúncio)",28,25,{motivoPerda:"Menor sem responsável"})];
  /* projetos: um por sinal pago */
  const Pj=(id,negId,status,img,dias,extra)=>{const n=negocios.find(x=>x.id===negId);return Object.assign({id,negocioId:negId,cliente:n.cliente,telefone:n.telefone,artistaId:n.artistaId,estilo:n.estilo,lugar:n.lugar,tamanho:n.tamanho,valor:n.valor,sinal:n.sinal,sessoesPrev:n.sessoesPrev,status,img:I(img),ajustes:0,criadoEm:n.fechadoEm,prazoDesenho:D(dias)},ex,extra||{})};
  const projetos=[
    Pj("p1","n7","Criando o desenho","fina-assinatura",-2,{obs:"Assinatura da avó tirada de uma carta antiga. Manter o traço tremido."}),
    Pj("p2","n8","Ajustes pedidos","coruja",3,{ajustes:1,enviadoEm:D(6),ajusteEm:D(2),obs:"Quer a coruja olhando para a frente, não de lado."}),
    Pj("p3","n9","Desenho enviado","onca",8,{enviadoEm:D(4)}),
    Pj("p4","n10","Aprovado","fina-gratidao",33,{aprovadoEm:D(33)}),
    Pj("p5","n11","Aprovado","estranho-mundo",38,{aprovadoEm:D(37),ajustes:2}),
    Pj("p6","n12","Aprovado","fina-princesa",55,{aprovadoEm:D(55)}),
    Pj("p7","n13","Aprovado","maori",62,{aprovadoEm:D(61),ajustes:1})];
  /* sessões */
  let si=0;const Ss=(proj,cliente,tel,artistaId,inicio,horas,status,valor,extra)=>Object.assign({id:"s"+(++si),projetoId:proj||"",cliente,telefone:tel,artistaId,inicio,horas,status,valor,n:1,totalSessoes:1,anamnese:status==="Concluída",termo:status==="Concluída"},ex,extra||{});
  const pj=id=>projetos.find(p=>p.id===id);
  const sessoes=[
    /* projetos em andamento */
    Ss("p4","Natália Souza","(11) 99988-7766","a3",T(-30,15),1.5,"Concluída",310,{desc:"Fine Line · Pescoço · 6 cm"}),
    Ss("p5","Rafael Torres","(11) 96600-1122","a2",T(-30,11),5,"Concluída",1210,{n:1,totalSessoes:4,desc:"Fechamento · Perna · 55 cm"}),
    Ss("p5","Rafael Torres","(11) 96600-1122","a2",T(-9,11),5,"Concluída",1210,{n:2,totalSessoes:4,desc:"Fechamento · Perna · 55 cm"}),
    Ss("p5","Rafael Torres","(11) 96600-1122","a2",T(5,11),5,"Agendada",1210,{n:3,totalSessoes:4,desc:"Fechamento · Perna · 55 cm"}),
    Ss("p6","Paula Mendes","(11) 95123-4455","a3",T(-52,14),2,"Concluída",420,{desc:"Fine Line · Antebraço · 9 cm"}),
    Ss("p7","Diego Ramos","(11) 98765-0099","a4",T(-55,13),4,"Concluída",1120,{n:1,totalSessoes:2,desc:"Maori · Braço · 30 cm"}),
    Ss("p7","Diego Ramos","(11) 98765-0099","a4",T(-40,13),4,"Concluída",1120,{n:2,totalSessoes:2,desc:"Maori · Braço · 30 cm"}),
    /* hoje: uma já feita, uma agora e uma mais tarde */
    Ss("","Gabriela Freitas","(11) 98222-3344","a3",H(-4),1.5,"Concluída",480,{desc:"Fine Line · Antebraço · 7 cm",anamnese:true,termo:true,primeira:true}),
    Ss("","Matheus Carvalho","(11) 97333-4455","a1",H(1),4,"Confirmada",1600,{desc:"Realismo · Braço · 20 cm",n:2,totalSessoes:3,anamnese:true,termo:false}),
    Ss("","Renata Pires","(11) 96444-5566","a2",H(2),3,"Agendada",900,{desc:"Colorido · Perna · 15 cm",anamnese:false,termo:false,sinalOk:false}),
    /* amanhã e semana */
    Ss("","Eduardo Lopes","(11) 95555-6677","a4",T(1,10),5,"Agendada",1400,{desc:"Maori · Costas · 45 cm",n:3,totalSessoes:4}),
    Ss("","Isabela Cunha","(11) 94666-7788","a3",T(1,15),1,"Confirmada",350,{desc:"Fine Line · Mão/dedo · 3 cm",anamnese:true,termo:true,menor:true,autorizacao:false}),
    Ss("","André Barbosa","(11) 93777-8899","a1",T(1,13),5,"Agendada",1800,{desc:"Fechamento · Braço · 60 cm",n:4,totalSessoes:5}),
    Ss("","Letícia Ramos","(11) 92888-9900","a2",T(2,14),3,"Agendada",950,{desc:"Old School · Antebraço · 14 cm"}),
    Ss("","Felipe Moura","(11) 91999-0011","a1",T(3,11),4,"Agendada",1500,{desc:"Realismo · Antebraço · 18 cm"}),
    Ss("","Carolina Melo","(11) 98111-2233","a3",T(3,16),2,"Agendada",520,{desc:"Fine Line · Costela · 12 cm"}),
    Ss("","Ricardo Nunes","(11) 97222-3344","a4",T(4,12),5,"Agendada",1300,{desc:"Maori · Braço · 35 cm",n:2,totalSessoes:2}),
    Ss("","Amanda Prado","(11) 96333-4455","a1",T(6,10),6,"Agendada",2100,{desc:"Realismo · Costas · 40 cm",n:1,totalSessoes:3}),
    Ss("","Caio Martins","(11) 97555-2323","a1",T(-3,13),4,"Concluída",1500,{desc:"Realismo · Braço · 22 cm"}),
    Ss("","Raquel Antunes","(11) 96666-3434","a2",T(-8,14),3,"Concluída",1100,{desc:"Colorido · Perna · 18 cm"}),
    Ss("","Otávio Brandão","(11) 95777-4545","a4",T(-12,11),4,"Concluída",1300,{desc:"Maori · Braço · 30 cm"}),
    Ss("","Lívia Campos","(11) 94888-5656","a1",T(-34,15),3,"Concluída",1200,{desc:"Realismo · Antebraço · 16 cm"}),
    /* faltas */
    Ss("","Tiago Fonseca","(11) 95444-5566","a2",T(-12,15),3,"Faltou",0,{desc:"Colorido · Braço · 16 cm",obs:"Não respondeu a confirmação. Sinal de R$ 300 retido."}),
    Ss("","Vanessa Rocha","(11) 94555-6677","a3",T(-41,10),1,"Faltou",0,{desc:"Fine Line · Antebraço · 5 cm"})];
  /* histórico dos meses anteriores: sessões avulsas concluídas, para o gráfico de entrada */
  const nomes=["Caio","Mariana","Otávio","Lívia","Renan","Priscila","Samuel","Daniela","Igor","Tatiane","Vitor","Bruna","Hugo","Elaine","Wesley","Joana"];
  const tipos=[["a1","Realismo · Braço · 20 cm",4,1500],["a2","Colorido · Perna · 16 cm",3,1000],["a3","Fine Line · Antebraço · 8 cm",1.5,450],["a4","Maori · Braço · 30 cm",4,1300],["a1","Realismo · Antebraço · 15 cm",3,1200],["a3","Fine Line · Costela · 10 cm",2,550]];
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let dia=14;dia<175;dia+=1+Math.floor(rnd()*2)){const t=tipos[Math.floor(rnd()*tipos.length)];if(dia>=25&&dia<=60&&rnd()<.5)continue;
    sessoes.push(Ss("",nomes[Math.floor(rnd()*nomes.length)]+" "+["S.","M.","R.","C.","A."][Math.floor(rnd()*5)],"",t[0],T(-dia,10+Math.floor(rnd()*7)),t[2],"Concluída",Math.round(t[3]*(.85+rnd()*.3)/10)*10,{desc:t[1],historico:true}))}
  /* cuidados pós-sessão */
  const Ps=(id,cliente,tel,artistaId,estilo,lugar,tam,img,dias,extra)=>Object.assign({id,cliente,telefone:tel,artistaId,estilo,lugar,tamanho:tam,img:I(img),dataSessao:D(dias),retoque:"A avaliar"},ex,extra||{});
  const pos=[
    Ps("c1","Gabriela Freitas","(11) 98222-3344","a3","Fine Line","Antebraço",7,"fina-ramos",.16),
    Ps("c2","Caio Martins","(11) 97555-2323","a1","Realismo","Braço",22,"leao",3,{d1:D(3)}),
    Ps("c3","Raquel Antunes","(11) 96666-3434","a2","Colorido","Perna",18,"menino-colorido",8,{d1:D(8)}),
    Ps("c4","Otávio Brandão","(11) 95777-4545","a4","Maori","Braço",30,"mandala",12,{d1:D(12),d7:D(5)}),
    Ps("c5","Natália Souza","(11) 99988-7766","a3","Fine Line","Pescoço",6,"fina-gratidao",30,{d1:D(30),d7:D(23),projetoId:"p4"}),
    Ps("c6","Lívia Campos","(11) 94888-5656","a1","Realismo","Antebraço",16,"relogio-braco",34,{d1:D(34),d7:D(27)}),
    Ps("c7","Diego Ramos","(11) 98765-0099","a4","Maori","Braço",30,"maori",40,{d1:D(40),d7:D(33),foto:D(9),retoque:"Precisa",projetoId:"p7"}),
    Ps("c8","Paula Mendes","(11) 95123-4455","a3","Fine Line","Antebraço",9,"fina-princesa",52,{d1:D(52),d7:D(45),foto:D(20),retoque:"Precisa",avaliacao:true,projetoId:"p6"}),
    Ps("c9","Samuel Prates","(11) 93999-6767","a1","Realismo","Coxa",25,"gueixa",58,{d1:D(58),d7:D(51),foto:D(26),retoque:"Não precisa",avaliacao:true}),
    Ps("c10","Daniela Hora","(11) 92111-7878","a2","Colorido","Braço",20,"cachorro",75,{d1:D(75),d7:D(68),foto:D(43),retoque:"Feito",retoqueEm:D(30),avaliacao:true,portfolio:true,fase:"fim",fimEm:D(30)}),
    Ps("c11","Igor Batista","(11) 91222-8989","a1","Fechamento","Braço",60,"fechamento-fe",88,{d1:D(88),d7:D(81),foto:D(55),retoque:"Não precisa",avaliacao:true,portfolio:true,fase:"fim",fimEm:D(54)})];
  const C=(nome,plataforma,mes,investimento,impressoes,cliques,leads)=>Object.assign({id:"k"+Math.random().toString(36).slice(2,8),nome,plataforma,mes,investimento,impressoes,cliques,leads},ex);
  const campanhas=[
    C("Fine Line: primeira tatuagem","Meta Ads",M(0),900,78000,1900,62),C("Realismo: fechamento de braço","Meta Ads",M(0),1100,64000,1350,41),C("Remarketing: viu o site","Meta Ads",M(0),400,31000,620,18),C("Pesquisa: tatuagem no Tatuapé","Google Ads",M(0),600,9800,540,24),
    C("Fine Line: primeira tatuagem","Meta Ads",M(1),850,72000,1720,55),C("Realismo: fechamento de braço","Meta Ads",M(1),1100,61000,1210,33),C("Pesquisa: tatuagem no Tatuapé","Google Ads",M(1),600,9100,500,21),
    C("Black Friday: sinal com desconto","Meta Ads",M(2),1500,121000,2600,96),C("Pesquisa: tatuagem no Tatuapé","Google Ads",M(2),600,8700,470,17),
    C("Reel: sessão de fechamento de costas","Instagram (sem anúncio)",M(0),0,186000,0,29),C("Carrossel: fine line cicatrizada","Instagram (sem anúncio)",M(1),0,92000,0,17),C("Para elas: delicadas","Instagram (sem anúncio)",M(2),0,140000,0,22)];
  const instagram=[[5,92100,410000,21800,26],[4,92900,455000,23900,28],[3,93500,430000,22100,25],[2,94300,610000,31500,30],[1,94800,480000,24600,27],[0,95400,520000,26800,28]].map(([m,s,a,i,p])=>Object.assign({id:"i"+m,mes:M(m),seguidores:s,alcance:a,interacoes:i,posts:p},ex));
  return {leads,negocios,projetos,sessoes,pos,artistas,campanhas,instagram,config:{}};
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
