(function(){
"use strict";
/* Painel Babi Autos: mesma base do painel Rosa França, adaptada para revenda de carros. Sem comissão. */
const LOJA={nome:"Babi Autos",ig:"@babi.autos",wa:"5511942815384"};
const IC={
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 estoque:'<path d="M5 15.5l1.6-4.6A2 2 0 0 1 8.5 9.5h7a2 2 0 0 1 1.9 1.4l1.6 4.6"/><rect x="3.5" y="15" width="17" height="4" rx="1.5"/><circle cx="7.5" cy="19.5" r="1.3"/><circle cx="16.5" cy="19.5" r="1.3"/>',
 cacas:'<circle cx="11" cy="11" r="6"/><path d="m20 20-4.2-4.2M11 8v6M8 11h6"/>',
 leads:'<path d="M5.5 18.5l1-3.4A7 7 0 1 1 9.2 18z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
 vendas:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
 financiamentos:'<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17M7 14.5h4"/>',
 trocas:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
 entregas:'<path d="M7 4h7l4 4v12H7z"/><path d="M14 4v4h4M10 13l2 2 3-4"/>',
 marketing:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
 instagram:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".7"/>',
 conexoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
 equipe:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const GRUPOS=[
 ["Principal",[["inicio","Visão geral"]]],
 ["Estoque",[["estoque","Carros em estoque"],["cacas","Pedidos de caça"]]],
 ["Comercial",[["leads","Leads do WhatsApp"],["vendas","Funil de vendas"],["financiamentos","Financiamentos"],["trocas","Avaliação de troca"]]],
 ["Pós-venda",[["entregas","Entregas"]]],
 ["Marketing",[["marketing","Anúncios e portais"],["instagram","Instagram"]]],
 ["Conta",[["conexoes","Integrações"],["equipe","Equipe e acessos"]]]];
const VIEWS=GRUPOS.flatMap(g=>g[1].map(v=>[v[0],v[1],g[0]]));
const ETAPAS=[["contato","Primeiro contato"],["visita","Visita / test drive"],["proposta","Proposta na mesa"],["ficha","Ficha no banco"],["fechado","Vendido"],["perdido","Não fechou"]];
const FASES=[["documentos","Documentos"],["pagamento","Pagamento"],["preparacao","Vistoria e preparo"],["transferencia","Transferência"],["entregue","Entregue"]];
const ORIGENS=["Anúncio (Meta)","Webmotors","OLX","iCarros","Mobiauto","Instagram (sem anúncio)","Google","Indicação","Passou na loja"];
const CANAIS=[["Meta Ads","Anúncio (Meta)"],["Google Ads","Google"],["Webmotors","Webmotors"],["OLX","OLX"],["iCarros","iCarros"],["Mobiauto","Mobiauto"],["Instagram (sem anúncio)","Instagram (sem anúncio)"]];
const PAGAMENTOS=["Financiamento","À vista","Troca + financiamento","Troca + à vista","Consórcio","Ainda não sabe"];
const LEAD_STATUS=["Novo","Em conversa","Qualificado","Virou negócio","Sem interesse"];
const CAR_STATUS=["Disponível","Reservado","Em preparação","Vendido"];
const FIN_STATUS=["Em análise","Aprovado","Aprovado com ressalva","Recusado","Pago à loja"];
const BANCOS=["Santander","BV","Itaú","Bradesco","Pan","Safra","C6","Omni","Outro"];
const CACA_STATUS=["Procurando","Achei opções","Cliente aprovou","Comprado","Cancelado"];
const TROCA_STATUS=["Avaliar","Proposta feita","Aceita","Recusada"];
const S={leads:[],negocios:[],entregas:[],campanhas:[],instagram:[],estoque:[],financiamentos:[],trocas:[],cacas:[],config:{},loaded:false,db:null,dbState:"loading",periodo:"90",leadFiltro:"Todos",carFiltro:"Disponível",carOrdem:"dias"};
const main=document.getElementById("main"),nav=document.getElementById("nav");

/* ---------- utilidades ---------- */
const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const N=v=>{const n=Number(v);return isFinite(n)?n:0};
const brl=v=>N(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0});
const brl2=v=>N(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL",minimumFractionDigits:2,maximumFractionDigits:2});
const int=v=>Math.round(N(v)).toLocaleString("pt-BR");
const km=v=>N(v)?int(v)+" km":"0 km";
const pct=(v,d=1)=>(N(v)*100).toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d})+"%";
const MESES=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const dt=iso=>{if(!iso)return "—";const d=new Date(iso);if(isNaN(d))return "—";return d.getDate()+" "+MESES[d.getMonth()]};
const dtFull=iso=>{if(!iso)return "—";const d=new Date(iso);if(isNaN(d))return "—";return d.toLocaleDateString("pt-BR")};
const daysAgo=iso=>{const d=new Date(iso);return isNaN(d)?Infinity:(Date.now()-d.getTime())/864e5};
const ago=iso=>{const x=daysAgo(iso);if(!isFinite(x))return "—";if(x<1/24)return "agora";if(x<1)return "há "+Math.round(x*24)+" h";if(x<2)return "ontem";return "há "+Math.floor(x)+" dias"};
const inPeriod=iso=>S.periodo==="tudo"?true:daysAgo(iso)<=Number(S.periodo);
const mesKey=iso=>{const d=new Date(iso);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const mesNome=k=>{const [y,m]=String(k).split("-");return (MESES[Number(m)-1]||"?")+"/"+String(y).slice(2)};
const mesInPeriod=k=>{if(S.periodo==="tudo")return true;const [y,m]=String(k).split("-").map(Number);const end=new Date(y,m,0);return daysAgo(end.toISOString())<=Number(S.periodo)};
const etapaNome=k=>(ETAPAS.find(e=>e[0]===k)||[k,k])[1];
const faseNome=k=>(FASES.find(f=>f[0]===k)||[k,k])[1];
const carNome=c=>c?(c.marca+" "+c.modelo+" "+String(c.ano||"").split("/").pop()).trim():"";
const CUSTO_DIA=16; /* custo médio de um carro parado por dia (pesquisa Auto Avaliar) */
const lucroCarro=c=>N(c.custo)?N(c.preco)-N(c.custo)-N(c.gastos):null;
const pFipe=c=>N(c.fipe)?N(c.preco)/N(c.fipe):null;
const MOTIVOS=["Parcela não coube","Ficha recusada","Comprou em outra loja","Desistiu da compra","Avaliação da troca baixa","Não respondeu mais"];
const minResp=l=>l.respondidoEm?Math.max(0,(new Date(l.respondidoEm)-new Date(l.criadoEm))/6e4):null;
const fmtMin=m=>m==null?"—":m<60?Math.round(m)+" min":m<1440?(m/60).toLocaleString("pt-BR",{maximumFractionDigits:1})+" h":Math.round(m/1440)+" dias";
const diasParado=c=>Math.max(0,Math.floor(daysAgo(c.entradaEm)));
const waLink=(tel,msg)=>{const n=String(tel||"").replace(/\D/g,"");if(!n)return "";return "https://wa.me/"+(n.length<=11?"55"+n:n)+(msg?"?text="+encodeURIComponent(msg):"")};
const safeImg=u=>/^(img\/|https:\/\/)/.test(String(u||""))?u:"";
function toast(msg){const t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
/* parcela pela tabela Price */
function parcela(valor,taxaMes,n){valor=N(valor);n=N(n);const i=N(taxaMes)/100;if(!valor||!n)return 0;if(!i)return valor/n;return valor*i/(1-Math.pow(1+i,-n))}

/* ---------- regras de "deu bom ou ruim" ---------- */
function veredCanal(c){
  const leads=N(c.leads),inv=N(c.investimento);
  if(c.plataforma==="Instagram (sem anúncio)")return {nivel:"neutral",rot:"Sem custo",txt:"Post sem anúncio pago."};
  if(!leads)return {nivel:inv>0?"bad":"neutral",rot:inv>0?"Fraco":"Sem dados",txt:inv>0?"Gastou e ainda não trouxe contatos.":""};
  const cpl=inv/leads;
  if(cpl<=25)return {nivel:"good",rot:"Deu bom",txt:"Cada contato custou "+brl2(cpl)+". Bom para revenda de seminovos."};
  if(cpl<=50)return {nivel:"mid",rot:"Na média",txt:"Cada contato custou "+brl2(cpl)+". Dá para melhorar."};
  return {nivel:"bad",rot:"Caro",txt:"Cada contato custou "+brl2(cpl)+". Está caro."};
}
function nivelDias(d){return d>60?"bad":d>30?"mid":"good"}

/* ---------- navegação ---------- */
function curView(){const h=(location.hash||"").slice(1);return VIEWS.some(v=>v[0]===h)?h:"inicio"}
function renderNav(){
  const c=curView();
  const badge={leads:S.leads.filter(l=>l.status==="Novo").length,financiamentos:S.financiamentos.filter(f=>f.status==="Em análise").length,cacas:S.cacas.filter(x=>["Procurando","Achei opções"].includes(x.status)).length,entregas:S.entregas.filter(p=>p.fase!=="entregue").length};
  nav.innerHTML=GRUPOS.map(([g,items])=>'<div class="grp">'+esc(g)+'</div>'+items.map(([k,l])=>'<a href="#'+k+'" class="'+(k===c?"on":"")+'"'+(k===c?' aria-current="page"':"")+'>'+svg(k)+'<span>'+esc(l)+'</span>'+(badge[k]?'<span class="badge">'+badge[k]+'</span>':"")+'</a>').join("")).join("");
  const v=VIEWS.find(x=>x[0]===c);document.getElementById("crumb").innerHTML=esc(v[2])+' / <b>'+esc(v[1])+'</b>';
}
window.addEventListener("hashchange",()=>{document.getElementById("app").classList.remove("open");renderNav();render();window.scrollTo(0,0)});

function head(eyebrow,title,sub,actions){
  return '<div class="top"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+esc(title)+'</h1>'+(sub?'<p class="sub">'+esc(sub)+'</p>':"")+'</div><div class="controls">'+(actions||"")+'</div></div>';
}
function alertas(){
  const al=[];
  S.leads.filter(l=>l.status==="Novo"&&daysAgo(l.criadoEm)>.5).forEach(l=>al.push(["bad",esc(l.nome)+" chamou no WhatsApp "+esc(ago(l.criadoEm))+(l.carro?" querendo "+esc(l.carro):"")+" e ainda não foi atendido.","leads"]));
  S.financiamentos.filter(f=>f.status==="Em análise"&&daysAgo(f.enviadoEm)>2).forEach(f=>al.push(["mid","Ficha de "+esc(f.cliente)+" no "+esc(f.banco)+" está em análise "+esc(ago(f.enviadoEm))+". Vale cobrar o banco.","financiamentos"]));
  S.negocios.filter(n=>n.etapa==="proposta"&&daysAgo(n.atualizadoEm)>3).forEach(n=>al.push(["mid","Proposta de "+esc(n.cliente)+" ("+brl(n.valor)+") sem retorno "+esc(ago(n.atualizadoEm))+". Vale ligar.","vendas"]));
  const parados=S.estoque.filter(c=>c.status==="Disponível"&&diasParado(c)>60);
  if(parados.length)al.push(["bad",parados.length+(parados.length===1?" carro está parado":" carros estão parados")+" há mais de 60 dias. Reveja preço ou anúncio.","estoque"]);
  const semFoto=S.estoque.filter(c=>c.status!=="Vendido"&&!c.capa);
  if(semFoto.length)al.push(["mid",semFoto.length+(semFoto.length===1?" carro está":" carros estão")+" sem foto. Sem foto, o anúncio quase não recebe contato.","estoque"]);
  S.cacas.filter(x=>x.status==="Procurando"&&daysAgo(x.criadoEm)>7).forEach(x=>al.push(["mid","Caça de "+esc(x.cliente)+" ("+esc(x.procura)+") aberta "+esc(ago(x.criadoEm))+".","cacas"]));
  S.entregas.filter(p=>p.fase!=="entregue"&&p.previsaoEntrega&&daysAgo(p.previsaoEntrega)>0).forEach(p=>al.push(["bad","Entrega de "+esc(p.cliente)+" ("+esc(p.carro)+") passou da data prevista.","entregas"]));
  return al;
}
function renderTop(){
  const al=alertas(),c=document.getElementById("sinoCnt");c.hidden=!al.length;c.textContent=al.length;
  document.getElementById("sinoPop").innerHTML='<div class="pop-h"><b>Avisos</b><span class="faint">'+al.length+' pendente'+(al.length===1?"":"s")+'</span></div>'+(al.length?'<ul>'+al.map(([n,t,v])=>'<li><a href="#'+v+'"><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+'</span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:16px">Nada pendente.</p>');
  const sel=document.getElementById("periodo");
  sel.innerHTML=[["30","Últimos 30 dias"],["90","Últimos 90 dias"],["tudo","Todo o histórico"]].map(([v,l])=>'<option value="'+v+'"'+(S.periodo===v?" selected":"")+'>'+l+'</option>').join("");
}
function exemploBanner(extra){
  const tem=[...S.leads,...S.negocios,...S.entregas,...S.campanhas,...S.financiamentos,...S.trocas,...S.cacas].some(x=>x.exemplo);
  return tem?'<div class="banner"><b>Dados de exemplo.</b><span>'+(extra||"Clientes e números abaixo são ilustrativos. Eles serão trocados pelos dados reais quando o WhatsApp, o Meta e os portais forem conectados.")+'</span></div>':"";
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
    s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+Math.max(h,1)+'" rx="5" fill="'+(last?"var(--bronze)":"color-mix(in srgb,var(--sky) 45%,var(--surface-2))")+'"/>';
    s+='<text x="'+(x+w/2)+'" y="'+(y-6)+'" text-anchor="middle" style="font-weight:600;fill:var(--ink)">'+esc(fmt(it.v))+'</text>';
    s+='<text x="'+(x+w/2)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(it.l)+'</text>'});
  return '<div class="chart">'+s+'</svg></div>';
}
function kpi(l,v,h,cls){return '<div class="kpi '+(cls||"")+'"><span class="l">'+esc(l)+'</span><span class="v">'+esc(v)+'</span><span class="h">'+esc(h)+'</span></div>'}
const iniciais=n=>String(n||"?").trim().split(/\s+/).slice(0,2).map(p=>p[0]||"").join("").toUpperCase()||"?";
const thumb=c=>{const u=c&&safeImg(c.capa);return u?'<img src="'+esc(u)+'" alt="" loading="lazy">':'<img alt="">'};

/* ---------- visões ---------- */
function vInicio(){
  const leads=S.leads.filter(l=>inPeriod(l.criadoEm));
  const vend=S.negocios.filter(n=>n.etapa==="fechado"&&inPeriod(n.fechadoEm));
  const camp=S.campanhas.filter(c=>mesInPeriod(c.mes));
  const inv=camp.reduce((a,c)=>a+N(c.investimento),0),lAds=camp.filter(c=>c.plataforma!=="Instagram (sem anúncio)").reduce((a,c)=>a+N(c.leads),0);
  const fat=vend.reduce((a,n)=>a+N(n.valor),0);
  const disp=S.estoque.filter(c=>c.status!=="Vendido");
  const valEst=disp.reduce((a,c)=>a+N(c.preco),0);
  const negs=S.negocios.filter(n=>inPeriod(n.criadoEm));
  const visit=negs.filter(n=>["visita","proposta","ficha","fechado"].includes(n.etapa)||n.chegouVisita).length;
  const funil=[["Contatos",leads.length+negs.filter(n=>!n.leadId).length],["Viraram negócio",negs.length],["Vieram à loja",visit],["Compraram",negs.filter(n=>n.etapa==="fechado").length]];
  const fmax=Math.max(funil[0][1],1);
  const al=alertas();
  const porOrigem={};leads.forEach(l=>{const k=l.origem||"—";porOrigem[k]=(porOrigem[k]||0)+1});
  const vMes={};S.negocios.filter(n=>n.etapa==="fechado").forEach(n=>{const k=mesKey(n.fechadoEm);vMes[k]=(vMes[k]||0)+1});
  const parados=disp.filter(c=>c.status==="Disponível").sort((a,b)=>diasParado(b)-diasParado(a)).slice(0,5);
  return head("Visão geral","Como está a Babi Autos","O que entrou, o que foi vendido e o que precisa de atenção hoje.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Contatos novos",int(leads.length),"pessoas que chamaram")
   +kpi("Carros vendidos",int(vend.length),brl(fat)+" em vendas")
   +kpi("Tempo de resposta",(()=>{const rs=leads.map(minResp).filter(x=>x!=null);return fmtMin(rs.length?rs.reduce((a,b)=>a+b,0)/rs.length:null)})(),"média para responder no WhatsApp")
   +kpi("Investido em anúncios",brl(inv),int(lAds)+" contatos pagos")
   +kpi("Custo por contato",lAds?brl2(inv/lAds):"—","Meta, Google e portais")
   +kpi("Estoque",int(disp.length)+" carros",brl(valEst)+" em estoque","accent")
   +'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Precisa de atenção</h2><p>'+al.length+(al.length===1?" item":" itens")+'</p></div>'
   +(al.length?'<ul class="alerts">'+al.slice(0,7).map(([n,t,v])=>'<li><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+'</span></li>').join("")+'</ul>':'<div class="empty">Tudo em dia.</div>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Do contato à venda</h2><p>no período escolhido</p></div><div class="funnel">'
   +funil.map(([l,v])=>'<div class="row"><span>'+l+'</span><div class="bar"><span style="width:'+(v/fmax*100)+'%"></span></div><b class="num" style="text-align:right">'+int(v)+'</b></div>').join("")
   +'</div><p class="faint">'+(funil[0][1]?"De cada 100 contatos, "+Math.round(funil[3][1]/funil[0][1]*100)+" compraram.":"")+'</p></section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>De onde vêm os contatos</h2><p>no período</p></div>'+barChart(Object.entries(porOrigem).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>({l:k.replace("Anúncio (Meta)","Meta").replace("Instagram (sem anúncio)","Instagram").replace("Passou na loja","Loja"),v})),int,true)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Carros vendidos por mês</h2><p>todas as origens</p></div>'+barChart(Object.keys(vMes).sort().slice(-6).map(k=>({l:mesNome(k),v:vMes[k]})),int)+'</section>'
   +'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Parados há mais tempo</h2><a class="btn sm" href="#estoque">Ver estoque</a></div>'
   +(parados.length?'<div class="tablewrap"><table><thead><tr><th>Carro</th><th class="r">Preço</th><th class="r">Parado</th><th>Situação</th></tr></thead><tbody>'
     +parados.map(c=>{const d=diasParado(c);return '<tr><td><div class="mini">'+thumb(c)+'<div><b>'+esc(carNome(c))+'</b><div class="faint">'+esc(c.versao||"")+'</div></div></div></td><td class="r">'+brl(c.preco)+'</td><td class="r"><span class="chip '+nivelDias(d)+'">'+d+' dias</span></td><td><span class="tag">'+esc(c.status)+'</span></td></tr>'}).join("")
     +'</tbody></table></div>':'<div class="empty">Nenhum carro disponível no estoque.</div>')
   +'</section>';
}

function vEstoque(){
  const todos=S.estoque;
  const cont=k=>k==="Todos"?todos.length:todos.filter(c=>c.status===k).length;
  let cs=todos.slice();if(S.carFiltro!=="Todos")cs=cs.filter(c=>c.status===S.carFiltro);
  const ord={dias:(a,b)=>diasParado(b)-diasParado(a),preco:(a,b)=>N(a.preco)-N(b.preco),precoDesc:(a,b)=>N(b.preco)-N(a.preco),km:(a,b)=>N(a.km)-N(b.km)}[S.carOrdem]||(()=>0);cs.sort(ord);
  const disp=todos.filter(c=>c.status!=="Vendido");
  const val=disp.reduce((a,c)=>a+N(c.preco),0);
  const comCusto=disp.filter(c=>N(c.custo));
  const margem=comCusto.reduce((a,c)=>a+lucroCarro(c),0);
  const custoParado=disp.reduce((a,c)=>a+diasParado(c)*CUSTO_DIA,0);
  const faixas=[["Até 30 dias",c=>diasParado(c)<=30,"good"],["31 a 60 dias",c=>diasParado(c)>30&&diasParado(c)<=60,"mid"],["Mais de 60 dias",c=>diasParado(c)>60,"bad"]].map(([l,f,n])=>[l,disp.filter(f).length,n]);
  const medDias=disp.length?disp.reduce((a,c)=>a+diasParado(c),0)/disp.length:0;
  const velhos=disp.filter(c=>c.status==="Disponível"&&diasParado(c)>60).length;
  const atual=S.config.estoqueAtualizado;
  return head("Estoque","Carros em estoque","Cada carro com preço, dias parado, lucro previsto e preço comparado à FIPE. Mude a situação no próprio cartão.",'<select data-act="ordemCar" aria-label="Ordenar">'+[["dias","Mais tempo parado"],["preco","Menor preço"],["precoDesc","Maior preço"],["km","Menor km"]].map(([v,l])=>'<option value="'+v+'"'+(S.carOrdem===v?" selected":"")+'>'+l+'</option>').join("")+'</select><button class="btn pri" data-act="novoCarro">Cadastrar carro</button>')
   +stateMsg()
   +(atual?'<p class="faint" style="margin-top:-8px">Carros e fotos vêm da BNDV, lidos em '+esc(dtFull(atual))+'. Data de entrada, custo, gastos e FIPE são de exemplo até ligar a leitura diária.</p>':"")
   +'<div class="kpis">'+kpi("No estoque",int(disp.length)+" carros",int(cont("Reservado"))+" reservado"+(cont("Reservado")===1?"":"s"))+kpi("Valor em estoque",brl(val),"pelo preço de venda")+kpi("Tempo médio parado",Math.round(medDias)+" dias","meta: girar em até 45 dias")+kpi("Lucro previsto",comCusto.length?brl(margem):"—",comCusto.length?pct(margem/comCusto.reduce((a,c)=>a+N(c.preco),0),0)+" sobre o preço, já tirando os gastos":"cadastre custo e gastos")+kpi("Custo do estoque parado",brl(custoParado),"cerca de R$ "+CUSTO_DIA+" por carro por dia")+kpi("Parados há +60 dias",int(velhos),"hora de baixar o preço","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Idade do estoque</h2><p>acima de 60 dias, reprecifique</p></div><div class="funnel">'+faixas.map(([l,v,n])=>'<div class="row"><span>'+l+'</span><div class="bar"><span style="width:'+(disp.length?v/disp.length*100:0)+'%;background:var(--'+n+')"></span></div><b class="num" style="text-align:right">'+int(v)+'</b></div>').join("")+'</div></section>'
   +'<div class="chips-filter">'+["Todos",...CAR_STATUS].map(f=>'<button data-act="filtroCar" data-v="'+esc(f)+'" class="'+(S.carFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(cs.length?'<div class="cars">'+cs.map(c=>{const d=diasParado(c);const u=safeImg(c.capa);const st=c.status==="Disponível"?"good":c.status==="Reservado"?"mid":c.status==="Vendido"?"neutral":"mid";
     const mg=lucroCarro(c),pf=pFipe(c);
     return '<article class="car"><div class="ph">'+(u?'<img src="'+esc(u)+'" alt="'+esc(carNome(c))+'" loading="lazy">':'<div class="sem">Sem foto ainda.<br>Fotografe antes de anunciar.</div>')
      +'<span class="chip '+st+'">'+esc(c.status)+'</span>'+(c.status!=="Vendido"?'<span class="dias">'+d+(d===1?" dia":" dias")+'</span>':"")+'</div>'
      +'<div class="bd"><div class="nm">'+esc(c.marca+" "+c.modelo)+'</div><div class="vs" title="'+esc(c.versao)+'">'+esc(c.versao||"")+'</div>'
      +'<div class="sp"><span class="tag">'+esc(c.ano)+'</span><span class="tag">'+(c.zero?"0 km":esc(km(c.km)))+'</span><span class="tag">'+esc(c.cambio||"")+'</span></div>'
      +'<div class="pr"><b>'+brl(c.preco)+'</b>'+(mg!=null?'<span class="faint">lucro '+brl(mg)+'</span>':"")+'</div>'
      +(pf?'<div><span class="chip '+(pf>1.03?"bad":pf<.97?"good":"neutral")+'">'+pct(pf,0)+' da FIPE</span></div>':"")
      +'<div class="ft"><select data-act="statusCar" data-id="'+esc(c.id)+'" aria-label="Situação do carro">'+CAR_STATUS.map(s=>'<option'+(s===c.status?" selected":"")+'>'+s+'</option>').join("")+'</select><button class="btn sm" data-act="editarCarro" data-id="'+esc(c.id)+'">Editar</button></div></div></article>'}).join("")+'</div>'
    :'<div class="empty">Nenhum carro nesta situação.</div>');
}

function vCacas(){
  const ord=k=>CACA_STATUS.indexOf(k);
  const xs=S.cacas.slice().sort((a,b)=>ord(a.status)-ord(b.status)||String(b.criadoEm).localeCompare(String(a.criadoEm)));
  const ab=S.cacas.filter(x=>["Procurando","Achei opções","Cliente aprovou"].includes(x.status));
  return head("Car Hunter","Pedidos de caça","Quando o cliente quer um carro que não está no estoque, a Babi caça. Cada pedido fica aqui até virar compra.",'<button class="btn pri" data-act="novaCaca">Novo pedido</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Em aberto",int(ab.length),"pedidos sendo caçados")+kpi("Achei opções",int(S.cacas.filter(x=>x.status==="Achei opções").length),"esperando o cliente")+kpi("Comprados",int(S.cacas.filter(x=>x.status==="Comprado").length),"viraram venda","accent")+'</div>'
   +(xs.length?'<div class="leadlist">'+xs.map(x=>{const st=x.status==="Comprado"?"good":x.status==="Cancelado"?"neutral":x.status==="Procurando"?"mid":"good";
     return '<article class="lead"><div><div class="who"><b>'+esc(x.cliente)+'</b><span class="chip '+st+'">'+esc(x.status)+'</span></div>'
      +'<div class="faint">Procura <b>'+esc(x.procura)+'</b>'+(x.faixa?' · até '+brl(x.faixa):"")+(x.pagamento?' · '+esc(x.pagamento):"")+' · pedido '+esc(ago(x.criadoEm))+'</div></div>'
      +'<div class="acts"><select data-act="statusCaca" data-id="'+esc(x.id)+'" aria-label="Situação do pedido">'+CACA_STATUS.map(s=>'<option'+(s===x.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
      +(x.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(x.telefone,"Oi, "+String(x.cliente).split(" ")[0]+"! Aqui é a Babi. Sobre o "+x.procura+" que você pediu: "))+'">WhatsApp</a>':"")
      +'<button class="btn sm" data-act="editarCaca" data-id="'+esc(x.id)+'">Editar</button></div>'
      +(x.obs?'<div class="ia"><b>Anotação:</b> '+esc(x.obs)+'</div>':"")+'</article>'}).join("")+'</div>'
    :'<div class="empty">Nenhum pedido de caça ainda.</div>');
}

function vLeads(){
  const filtros=["Todos",...LEAD_STATUS];
  let ls=S.leads.slice().sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
  if(S.leadFiltro!=="Todos")ls=ls.filter(l=>l.status===S.leadFiltro);
  const cont=k=>k==="Todos"?S.leads.length:S.leads.filter(l=>l.status===k).length;
  return head("Leads do WhatsApp","Quem chamou a Babi Autos","Cada pessoa que mandou mensagem, com o carro que quer, como pretende pagar e se tem troca.",'<button class="btn pri" data-act="novoLead">Adicionar contato</button>')
   +stateMsg()+exemploBanner()
   +(()=>{const per=S.leads.filter(l=>inPeriod(l.criadoEm));const rs=per.map(minResp).filter(x=>x!=null);const med=rs.length?rs.reduce((a,b)=>a+b,0)/rs.length:null;const r5=rs.filter(x=>x<=5).length;
      return '<div class="kpis">'+kpi("Contatos no período",int(per.length),int(per.filter(l=>l.status==="Novo").length)+" esperando resposta")+kpi("Tempo médio de resposta",fmtMin(med),"do primeiro oi até a resposta")+kpi("Respondidos em até 5 min",rs.length?pct(r5/rs.length,0):"—","quem responde rápido vende mais")+kpi("Viraram negócio",per.length?pct(per.filter(l=>l.status==="Virou negócio").length/per.length,0):"—","dos contatos do período","accent")+'</div>'})()
   +'<div class="chips-filter">'+filtros.map(f=>'<button data-act="filtroLead" data-v="'+esc(f)+'" class="'+(S.leadFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(l=>{
      const st=l.status==="Novo"?"bad":l.status==="Virou negócio"?"good":l.status==="Sem interesse"?"neutral":"mid";
      return '<article class="lead"><div><div class="who"><b>'+esc(l.nome)+'</b><span class="chip '+st+'">'+esc(l.status)+'</span></div>'
       +'<div class="faint">'+esc(l.telefone)+' · quer <b>'+esc(l.carro||"carro não informado")+'</b> · '+esc(l.pagamento||"pagamento não informado")+(l.troca?' · troca: '+esc(l.troca):"")+' · veio de <b>'+esc(l.origem||"—")+'</b>'+(l.campanha?' ('+esc(l.campanha)+')':"")+' · '+esc(ago(l.criadoEm))+(minResp(l)!=null?' · respondido em '+fmtMin(minResp(l)):"")+'</div></div>'
       +'<div class="acts"><select data-act="statusLead" data-id="'+esc(l.id)+'" aria-label="Situação do contato">'+LEAD_STATUS.map(s=>'<option'+(s===l.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
       +(l.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(l.telefone))+'">WhatsApp</a>':"")
       +(l.troca&&!S.trocas.some(t=>t.leadId===l.id)?'<button class="btn sm" data-act="leadParaTroca" data-id="'+esc(l.id)+'">Avaliar troca</button>':"")
       +(l.status!=="Virou negócio"?'<button class="btn sm" data-act="leadParaNegocio" data-id="'+esc(l.id)+'">Criar negócio</button>':"")+'</div>'
       +(l.resumoIA?'<div class="ia"><b>Resumo do atendente:</b> '+esc(l.resumoIA)+'</div>':"")+'</article>'}).join("")+'</div>'
     :'<div class="empty">Nenhum contato aqui ainda. Quando o atendente do WhatsApp estiver ligado, cada conversa nova aparece nesta lista sozinha.</div>');
}

function vVendas(){
  const cols=ETAPAS.map(([k,l])=>{const it=S.negocios.filter(n=>n.etapa===k).sort((a,b)=>String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)));return {k,l,it,tot:it.reduce((a,n)=>a+N(n.valor),0)}});
  const aberto=S.negocios.filter(n=>!["fechado","perdido"].includes(n.etapa));
  const totAberto=aberto.reduce((a,n)=>a+N(n.valor),0);
  const vendMes=S.negocios.filter(n=>n.etapa==="fechado"&&mesKey(n.fechadoEm)===mesKey(new Date().toISOString()));
  return head("Funil de vendas","Negócios em andamento","Cada cliente, da primeira conversa até a chave na mão. Arraste o cartão ou mude a etapa nele.",'<button class="btn pri" data-act="novoNegocio">Novo negócio</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Em negociação",int(aberto.length),brl(totAberto)+" em carros")+kpi("Com ficha no banco",int(cols[3].it.length),brl(cols[3].tot))+kpi("Vendidos no mês",int(vendMes.length),brl(vendMes.reduce((a,n)=>a+N(n.valor),0)),"accent")+'</div>'
   +'<div class="board">'+cols.map(c=>'<div class="col" data-col="'+c.k+'"><div class="col-h"><b>'+esc(c.l)+' · '+c.it.length+'</b><span class="num">'+brl(c.tot)+'</span></div>'
     +(c.it.length?c.it.map(n=>{const temEnt=S.entregas.some(p=>p.negocioId===n.id);return '<div class="card" draggable="true" data-neg="'+esc(n.id)+'" title="Clique para editar"><span class="t">'+esc(n.cliente)+'</span><span class="carro">'+esc(n.carro||"carro a definir")+'</span>'
       +(n.pagamento?'<span class="faint">'+esc(n.pagamento)+(n.troca?' · troca: '+esc(n.troca):"")+'</span>':"")
       +'<div class="meta"><b class="num">'+brl(n.valor)+'</b><span class="tag">'+esc(n.origem||"—")+'</span></div>'
       +(n.etapa==="perdido"&&n.motivoPerda?'<span class="chip bad" style="align-self:flex-start">'+esc(n.motivoPerda)+'</span>':"")
       +'<div class="meta"><span class="faint">'+(n.etapa==="fechado"?"vendeu "+esc(dt(n.fechadoEm)):"mexido "+esc(ago(n.atualizadoEm)))+'</span>'
       +'<select data-act="etapaNeg" data-id="'+esc(n.id)+'" aria-label="Mudar etapa">'+ETAPAS.map(([k,l])=>'<option value="'+k+'"'+(k===n.etapa?" selected":"")+'>'+l+'</option>').join("")+'</select></div>'
       +(n.etapa==="ficha"&&!S.financiamentos.some(f=>f.negocioId===n.id)?'<button class="btn sm" data-act="negParaFicha" data-id="'+esc(n.id)+'">Lançar ficha</button>':"")
       +(n.etapa==="fechado"&&!temEnt?'<button class="btn sm" data-act="abrirEntrega" data-id="'+esc(n.id)+'">Abrir entrega</button>':"")+'</div>'}).join(""):'<p class="faint" style="padding:4px">Vazio</p>')
     +'</div>').join("")+'</div>'
   +(()=>{const ps=S.negocios.filter(n=>n.etapa==="perdido"&&inPeriod(n.atualizadoEm));if(!ps.length)return "";const m={};ps.forEach(n=>{const k=n.motivoPerda||"Sem motivo anotado";m[k]=(m[k]||0)+1});const mx=Math.max(...Object.values(m));
      return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2><p>'+ps.length+' negócio'+(ps.length===1?"":"s")+' perdido'+(ps.length===1?"":"s")+' no período</p></div><div class="funnel">'+Object.entries(m).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<div class="row"><span>'+esc(k)+'</span><div class="bar"><span style="width:'+(v/mx*100)+'%;background:var(--bad)"></span></div><b class="num" style="text-align:right">'+v+'</b></div>').join("")+'</div></section>'})();
}

function vFinanciamentos(){
  const fs=S.financiamentos.slice().sort((a,b)=>String(b.enviadoEm).localeCompare(String(a.enviadoEm)));
  const per=fs.filter(f=>inPeriod(f.enviadoEm));
  const resp=per.filter(f=>f.status!=="Em análise");
  const aprov=resp.filter(f=>["Aprovado","Aprovado com ressalva","Pago à loja"].includes(f.status));
  const valAp=aprov.reduce((a,f)=>a+N(f.financiado),0);
  const porBanco={};resp.forEach(f=>{const b=porBanco[f.banco]=porBanco[f.banco]||{t:0,a:0};b.t++;if(aprov.includes(f))b.a++});
  const sim=S.sim||(S.sim={valor:74900,entrada:20000,prazo:48,taxa:1.89});
  const fin=Math.max(0,N(sim.valor)-N(sim.entrada)),p=parcela(fin,sim.taxa,sim.prazo);
  return head("Financiamentos","Fichas nos bancos","Cada ficha enviada, com banco, entrada, parcela e a resposta. Use o simulador para responder rápido no WhatsApp.",'<button class="btn pri" data-act="novaFicha">Lançar ficha</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Fichas enviadas",int(per.length),"no período")+kpi("Aprovação",resp.length?pct(aprov.length/resp.length,0):"—",int(aprov.length)+" de "+int(resp.length)+" respondidas")+kpi("Valor aprovado",brl(valAp),"financiado pelos bancos")+kpi("Esperando banco",int(fs.filter(f=>f.status==="Em análise").length),"fichas em análise","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Simulador de parcela</h2><p>tabela Price, só para conversa</p></div>'
   +'<div class="sim">'+[["valor","Valor do carro (R$)"],["entrada","Entrada (R$)"],["prazo","Parcelas"],["taxa","Taxa ao mês (%)"]].map(([k,l])=>'<label>'+l+'<input data-sim="'+k+'" type="number" inputmode="decimal" step="any" min="0" value="'+esc(sim[k])+'"></label>').join("")+'</div>'
   +'<div class="sim-out" id="simOut">'+simOut(fin,p,sim)+'</div>'
   +'<p class="faint">A taxa real depende do banco e do cadastro do cliente. Confirme sempre com a aprovação da ficha.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Fichas</h2><p>mais recentes primeiro</p></div>'
   +(fs.length?'<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Banco</th><th class="r">Carro</th><th class="r">Entrada</th><th class="r">Parcela</th><th>Situação</th><th></th></tr></thead><tbody>'
    +fs.map(f=>{const st=f.status==="Em análise"?"mid":f.status==="Recusado"?"bad":"good";
      return '<tr><td><b>'+esc(f.cliente)+'</b><div class="faint">'+esc(f.carro||"")+' · enviada '+esc(dt(f.enviadoEm))+'</div></td><td>'+esc(f.banco)+'</td><td class="r">'+brl(f.valorCarro)+'</td><td class="r">'+brl(f.entrada)+'</td><td class="r">'+(N(f.parcelas)?int(f.parcelas)+'x '+brl2(f.valorParcela||parcela(f.financiado,f.taxa,f.parcelas)):"—")+'</td><td><select data-act="statusFicha" data-id="'+esc(f.id)+'" aria-label="Situação da ficha">'+FIN_STATUS.map(s=>'<option'+(s===f.status?" selected":"")+'>'+s+'</option>').join("")+'</select><div style="margin-top:4px"><span class="chip '+st+'">'+esc(f.status)+'</span></div></td><td><button class="btn sm" data-act="editarFicha" data-id="'+esc(f.id)+'">Editar</button></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhuma ficha lançada ainda.</div>')+'</section>'
   +(Object.keys(porBanco).length?'<section class="panel"><div class="panel-h"><h2>Aprovação por banco</h2><p>fichas respondidas no período</p></div><div class="funnel">'+Object.entries(porBanco).sort((a,b)=>b[1].a/b[1].t-a[1].a/a[1].t).map(([b,v])=>'<div class="row"><span>'+esc(b)+'</span><div class="bar"><span style="width:'+(v.a/v.t*100)+'%"></span></div><b class="num" style="text-align:right">'+Math.round(v.a/v.t*100)+'%</b></div>').join("")+'</div></section>':"");
}
function simOut(fin,p,sim){return '<span>Financiado <b>'+brl(fin)+'</b></span><span>Parcela <b>'+(p?int(sim.prazo)+'x '+brl2(p):"—")+'</b></span><span class="faint">Total pago no banco: '+(p?brl(p*N(sim.prazo)):"—")+'</span>'}

const margemTroca=t=>N(t.revenda)&&N(t.oferta)?N(t.revenda)-N(t.oferta)-N(t.preparo):null;
function vTrocas(){
  const ts=S.trocas.slice().sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
  const comFipe=ts.filter(t=>N(t.fipe)&&N(t.oferta));
  const med=comFipe.length?comFipe.reduce((a,t)=>a+N(t.oferta)/N(t.fipe),0)/comFipe.length:0;
  return head("Avaliação de troca","Carros que os clientes querem dar na troca","Modelo, km, FIPE, oferta e quanto sobra quando a loja revender. Sobra boa: 10% ou mais do preço de revenda.",'<button class="btn pri" data-act="novaTroca">Nova avaliação</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Avaliações",int(ts.length),"no total")+kpi("Para avaliar",int(ts.filter(t=>t.status==="Avaliar").length),"esperando vistoria")+kpi("Aceitas",int(ts.filter(t=>t.status==="Aceita").length),"entraram no negócio")+kpi("Oferta média",med?pct(med,0)+" da FIPE":"—","referência para negociar","accent")+'</div>'
   +'<section class="panel">'+(ts.length?'<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Carro da troca</th><th class="r">FIPE</th><th class="r">Oferta</th><th class="r">Sobra na revenda</th><th>Situação</th><th></th></tr></thead><tbody>'
    +ts.map(t=>{const st=t.status==="Aceita"?"good":t.status==="Recusada"?"bad":t.status==="Avaliar"?"mid":"neutral";
      return '<tr><td><b>'+esc(t.cliente)+'</b><div class="faint">'+esc(ago(t.criadoEm))+'</div></td><td><b>'+esc(t.carro)+'</b><div class="faint">'+esc(t.ano||"")+(N(t.km)?' · '+km(t.km):"")+(t.estado?' · '+esc(t.estado):"")+'</div></td><td class="r">'+(N(t.fipe)?brl(t.fipe):"—")+'</td><td class="r">'+(N(t.oferta)?brl(t.oferta)+(N(t.fipe)?'<div class="faint">'+pct(N(t.oferta)/N(t.fipe),0)+' da FIPE</div>':""):"—")+'</td><td class="r">'+(margemTroca(t)!=null?'<span class="chip '+(margemTroca(t)/N(t.revenda)>=.1?"good":margemTroca(t)>0?"mid":"bad")+'">'+brl(margemTroca(t))+'</span>':"—")+'</td><td><span class="chip '+st+'">'+esc(t.status)+'</span></td><td><button class="btn sm" data-act="editarTroca" data-id="'+esc(t.id)+'">Editar</button></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhuma avaliação ainda.</div>')+'</section>';
}

function vEntregas(){
  const ord=k=>FASES.findIndex(f=>f[0]===k);
  const ps=S.entregas.slice().sort((a,b)=>ord(a.fase)-ord(b.fase)||String(a.previsaoEntrega).localeCompare(String(b.previsaoEntrega)));
  const cont=k=>S.entregas.filter(p=>p.fase===k).length;
  return head("Pós-venda","Entregas e documentos","Da venda até a chave na mão: documentos, pagamento, preparo do carro e transferência.",'<button class="btn pri" data-act="novaEntrega">Nova entrega</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+FASES.slice(0,4).map(([k,l])=>kpi(l,int(cont(k)),"carros nesta etapa")).join("")+kpi("Entregues",int(cont("entregue")),"no total","accent")+'</div>'
   +(ps.length?ps.map(p=>{const i=ord(p.fase);
     const datas={documentos:p.dataDocumentos,pagamento:p.dataPagamento,preparacao:p.dataPreparacao,transferencia:p.dataTransferencia,entregue:p.dataEntrega};
     return '<article class="proj"><div class="proj-h"><div><h3>'+esc(p.cliente)+'</h3><div class="faint">'+esc(p.carro)+' · '+brl(p.valor)+(p.obs?' · '+esc(p.obs):"")+'</div></div>'
      +'<div class="controls"><span class="faint">Entrega prevista <b class="num">'+esc(dtFull(p.previsaoEntrega))+'</b></span>'
      +(p.fase!=="entregue"?'<button class="btn sm pri" data-act="avancarEnt" data-id="'+esc(p.id)+'">Concluir '+esc(FASES[i][1].toLowerCase())+'</button>':'<span class="chip good">Entregue</span>')
      +'<button class="btn sm" data-act="editarEnt" data-id="'+esc(p.id)+'">Editar</button></div></div>'
      +'<div class="steps">'+FASES.map(([k,l],j)=>'<div class="step '+(j<i||p.fase==="entregue"?"done":j===i?"now":"todo")+'"><div class="ln"></div><b>'+l+'</b><span class="faint num">'+(datas[k]?esc(dtFull(datas[k])):"—")+'</span></div>').join("")+'</div></article>'}).join("")
    :'<div class="empty">Nenhuma entrega ainda. Quando um carro for vendido, use “Abrir entrega” no funil.</div>');
}

function vMarketing(){
  const camp=S.campanhas.filter(c=>mesInPeriod(c.mes)).sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const pagas=camp.filter(c=>c.plataforma!=="Instagram (sem anúncio)");
  const inv=pagas.reduce((a,c)=>a+N(c.investimento),0),imp=camp.reduce((a,c)=>a+N(c.impressoes),0),ld=pagas.reduce((a,c)=>a+N(c.leads),0);
  const origensPagas=CANAIS.filter(c=>c[0]!=="Instagram (sem anúncio)").map(c=>c[1]);
  const vendasPagas=S.negocios.filter(n=>n.etapa==="fechado"&&origensPagas.includes(n.origem)&&inPeriod(n.fechadoEm));
  const fatP=vendasPagas.reduce((a,n)=>a+N(n.valor),0);
  const canais=CANAIS.map(([p,o])=>{const cs=camp.filter(c=>c.plataforma===p);const vs=S.negocios.filter(n=>n.etapa==="fechado"&&n.origem===o&&inPeriod(n.fechadoEm));const ls=S.leads.filter(l=>l.origem===o&&inPeriod(l.criadoEm)).length;
    return {p,inv:cs.reduce((a,c)=>a+N(c.investimento),0),leads:Math.max(cs.reduce((a,c)=>a+N(c.leads),0),ls),vendas:vs.length,fat:vs.reduce((a,n)=>a+N(n.valor),0)}}).filter(c=>c.inv||c.leads||c.vendas);
  const invMes={};pagas.forEach(c=>invMes[c.mes]=(invMes[c.mes]||0)+N(c.investimento));
  return head("Anúncios e portais","Quanto cada canal trouxe","Meta, Google e os portais (Webmotors, OLX, iCarros, Mobiauto): quanto custou, quantos chamaram e quantos carros venderam.",'<button class="btn pri" data-act="novaCampanha">Lançar números</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Investido",brl(inv),"anúncios e planos dos portais")
   +kpi("Vezes que apareceu",int(imp),"impressões no período")
   +kpi("Contatos gerados",int(ld),ld?"cada um custou "+brl2(inv/ld):"—")
   +kpi("Carros vendidos",int(vendasPagas.length),brl(fatP)+" vindos de canal pago")
   +kpi("Custo por carro vendido",vendasPagas.length?brl(inv/vendasPagas.length):"—","quanto a mídia custou por venda","accent")
   +'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Resultado por canal</h2><p>no período</p></div>'
   +(canais.length?'<div class="tablewrap"><table><thead><tr><th>Canal</th><th class="r">Investido</th><th class="r">Contatos</th><th class="r">Custo por contato</th><th class="r">Vendas</th><th class="r">Em vendas</th></tr></thead><tbody>'
    +canais.sort((a,b)=>b.vendas-a.vendas||b.leads-a.leads).map(c=>'<tr><td><b>'+esc(c.p)+'</b></td><td class="r">'+(c.inv?brl(c.inv):"—")+'</td><td class="r">'+int(c.leads)+'</td><td class="r">'+(c.inv&&c.leads?brl2(c.inv/c.leads):"—")+'</td><td class="r">'+int(c.vendas)+'</td><td class="r">'+brl(c.fat)+'</td></tr>').join("")
    +'</tbody></table></div>':'<div class="empty">Sem números neste período.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Campanhas e planos</h2><p>Bom: contato até R$ 25 · Na média: até R$ 50</p></div>'
   +(camp.length?'<div class="tablewrap"><table><thead><tr><th>Campanha</th><th>Mês</th><th class="r">Investido</th><th class="r">Impressões</th><th class="r">Cliques</th><th class="r">Contatos</th><th>Resultado</th></tr></thead><tbody>'
    +camp.map(c=>{const v=veredCanal(c);return '<tr><td><b>'+esc(c.nome)+'</b><div class="faint">'+esc(c.plataforma)+'</div></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+brl(c.investimento)+'</td><td class="r">'+int(c.impressoes)+'</td><td class="r">'+int(c.cliques)+'</td><td class="r">'+int(c.leads)+'</td><td><span class="chip '+v.nivel+'">'+esc(v.rot)+'</span><div class="faint" style="margin-top:4px;max-width:28ch">'+esc(v.txt)+'</div></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhuma campanha neste período. Use “Lançar números” até o Meta e os portais serem conectados.</div>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Investimento por mês</h2><p>todos os canais pagos</p></div>'+barChart(Object.keys(invMes).sort().slice(-6).map(k=>({l:mesNome(k),v:invMes[k]})),brl)+'</section>';
}
function vInstagram(){
  const ig=S.instagram.slice().sort((a,b)=>String(a.mes).localeCompare(String(b.mes)));
  const u=ig[ig.length-1]||{},p=ig[ig.length-2]||{};
  const cresc=p.seguidores?N(u.seguidores)-N(p.seguidores):0;
  const org=S.campanhas.filter(c=>c.plataforma==="Instagram (sem anúncio)").sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const leadsIg=S.leads.filter(l=>l.origem==="Instagram (sem anúncio)"&&inPeriod(l.criadoEm)).length;
  return head("Instagram",LOJA.ig,"Crescimento do perfil e o que os reels e posts sem anúncio trouxeram.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Seguidores",int(u.seguidores),(cresc>=0?"+":"")+int(cresc)+" no último mês")+kpi("Alcance no mês",int(u.alcance),"contas que viram algum post")+kpi("Interações",int(u.interacoes),"curtidas, comentários, salvos")+kpi("Posts no mês",int(u.posts),"meta sugerida: 4 reels por semana")+kpi("Contatos vindos do perfil",int(leadsIg),"sem anúncio, no período","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Seguidores</h2><p>ao fim de cada mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.seguidores)})),int)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Alcance</h2><p>por mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.alcance)})),int)+'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Conteúdos de destaque</h2></div>'+(org.length?'<div class="tablewrap"><table><thead><tr><th>Conteúdo</th><th>Mês</th><th class="r">Alcance</th><th class="r">Contatos</th></tr></thead><tbody>'+org.map(c=>'<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+int(c.impressoes)+'</td><td class="r">'+int(c.leads)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Sem conteúdos lançados.</div>')+'</section>';
}
function vEquipe(){
  const pessoas=[["Babi","Dona e vendedora","Administradora","Vê e edita tudo"],["Hector Oliveira","Marketing e tecnologia","Agência","Anúncios, portais, integrações e relatórios"]];
  return head("Equipe e acessos","Quem usa o painel","Cada pessoa entra com a própria conta. O acesso é liberado por convite.")
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Pessoa</th><th>Função</th><th>Perfil</th><th>Pode</th></tr></thead><tbody>'
   +pessoas.map(([n,f,p,o])=>'<tr><td><div style="display:flex;align-items:center;gap:10px"><span style="width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--bronze);color:#fff;font-weight:600;font-size:.8rem;flex:none">'+esc(iniciais(n))+'</span><b>'+esc(n)+'</b></div></td><td>'+esc(f)+'</td><td><span class="tag">'+esc(p)+'</span></td><td class="muted">'+esc(o)+'</td></tr>').join("")
   +'</tbody></table></div><p class="faint">Vendedores podem entrar com perfil próprio, vendo só leads, funil, fichas e estoque. Peça ao Hector para criar o acesso.</p></section>';
}
function vConexoes(){
  const c=(nome,status,nivel,oque,precisa)=>'<section class="panel"><div class="panel-h"><h2>'+nome+'</h2><span class="chip '+nivel+'">'+status+'</span></div><p class="muted">'+oque+'</p><div><b style="font-size:.84rem">O que falta:</b><ul>'+precisa.map(p=>'<li>'+p+'</li>').join("")+'</ul></div></section>';
  return head("Integrações","De onde vêm os dados","O estoque já é real. Cada conexão abaixo troca os exemplos pelos números de verdade.")
   +'<section class="panel"><div class="panel-h"><h2>Caminho de um contato</h2></div><div class="flow"><span class="n">Anúncio, portal ou Instagram</span><span class="a">→</span><span class="n">WhatsApp</span><span class="a">→</span><span class="n">Atendente com IA</span><span class="a">→</span><span class="n">Este painel</span><span class="a">→</span><span class="n">Ficha e entrega</span></div><p class="faint">O atendente conversa, pergunta carro, forma de pagamento e troca, e cadastra o contato aqui já com a origem.</p></section>'
   +'<div class="conn">'
   +c("Estoque BNDV","Lido em "+esc(dtFull(S.config.estoqueAtualizado)),"good","Os carros, preços e fotos vêm do sistema BNDV da loja, o mesmo que alimenta o site babiautos.com.br.",["Ligar a leitura automática duas vezes por dia também para o painel","Trazer a data de entrada de cada carro, para o contador de dias parado ficar exato"])
   +c("WhatsApp com atendente","Em montagem","mid","Recebe as mensagens, responde as dúvidas iniciais (preço, km, parcela) e passa o contato para o painel com um resumo.",["Ligar o número da loja pelo QR code","Ensinar ao atendente o estoque do dia e as regras de financiamento"])
   +c("Meta Ads e Instagram","Aguardando acesso","neutral","Traz investimento, alcance, cliques e contatos de cada campanha, e os números do "+esc(LOJA.ig)+".",["Hector como parceiro no Gerenciador de Negócios da Babi Autos","Conta de anúncios e Instagram ligados a esse Gerenciador","Um token de acesso do Meta"])
   +c("Portais de carros","Aguardando escolha","neutral","Webmotors, OLX, iCarros e Mobiauto mandam os contatos de cada anúncio. Com isso, o painel mostra quanto cada plano rende.",["Dizer quais portais a loja usa hoje e o valor de cada plano","Apontar o e-mail de leads de cada portal para o painel"])
   +'</div>';
}

/* ---------- render ---------- */
let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const v=curView();const fn={inicio:vInicio,estoque:vEstoque,cacas:vCacas,leads:vLeads,vendas:vVendas,financiamentos:vFinanciamentos,trocas:vTrocas,entregas:vEntregas,marketing:vMarketing,instagram:vInstagram,conexoes:vConexoes,equipe:vEquipe}[v];
  main.innerHTML=fn();
  main.querySelectorAll("table").forEach(t=>{const hs=[...t.querySelectorAll("thead th")].map(h=>h.textContent.trim());t.classList.add("rtable");t.querySelectorAll("tbody tr").forEach(tr=>[...tr.children].forEach((td,i)=>{if(hs[i])td.setAttribute("data-label",hs[i]);if(i>0)td.innerHTML='<div class="cv">'+td.innerHTML+'</div>'}))});
  renderNav();renderTop();})}

/* ---------- formulários ---------- */
const dlg=document.getElementById("dlg"),dlgForm=document.getElementById("dlgForm");
function openForm(title,fields,init,onSave){
  init=init||{};
  let h='<h2>'+esc(title)+'</h2>';
  const fld=f=>{const v=init[f.k]!=null?init[f.k]:(f.def!=null?f.def:"");const id="f_"+f.k;
    if(f.opts)return '<label for="'+id+'">'+esc(f.l)+'<select id="'+id+'" name="'+f.k+'">'+f.opts.map(o=>{const [ov,ol]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(ov)+'"'+(String(ov)===String(v)?" selected":"")+'>'+esc(ol)+'</option>'}).join("")+'</select></label>';
    if(f.area)return '<label for="'+id+'">'+esc(f.l)+'<textarea id="'+id+'" name="'+f.k+'" rows="3">'+esc(v)+'</textarea></label>';
    return '<label for="'+id+'">'+esc(f.l)+'<input id="'+id+'" name="'+f.k+'" type="'+(f.t||"text")+'"'+(f.t==="number"?' step="any" min="0" inputmode="decimal"':"")+(f.t==="tel"?' inputmode="tel"':"")+' value="'+esc(v)+'"'+(f.req?" required":"")+'></label>'};
  for(let i=0;i<fields.length;i++){const f=fields[i];if(f.half&&fields[i+1]&&fields[i+1].half){h+='<div class="row2">'+fld(f)+fld(fields[i+1])+'</div>';i++}else h+=fld(f)}
  h+='<div class="acts"><button type="button" class="btn" id="dlgCancel">Cancelar</button><button type="submit" class="btn pri">Salvar</button></div>';
  dlgForm.innerHTML=h;
  dlgForm.onsubmit=async ev=>{ev.preventDefault();const fd=new FormData(dlgForm);const out={};
    fields.forEach(f=>{let v=fd.get(f.k);if(f.t==="number")v=N(v);else if(f.t==="date"&&v)v=new Date(v+"T12:00:00").toISOString();else if(f.t==="date")v=null;out[f.k]=v});
    try{await onSave(out);dlg.close();}catch(e){toast("Não deu para salvar: "+(e&&e.message||"tente de novo"))}};
  document.getElementById("dlgCancel").onclick=()=>dlg.close();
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
const dIn=iso=>iso?String(iso).slice(0,10):"";
function needDb(){if(!S.db){toast("Entre com sua conta para salvar alterações.");return false}return true}
const now=()=>new Date().toISOString();
async function add(col,data){if(!needDb())return;const r=await S.db.collection(col).add(data);toast("Salvo");return r}
async function upd(col,id,data){if(!needDb())return;await S.db.collection(col).doc(id).update(data);toast("Salvo")}
const carOpts=()=>[["","Escolher do estoque…"],...S.estoque.filter(c=>c.status!=="Vendido").map(c=>[String(c.id),carNome(c)+" · "+brl(c.preco)])];
const carDe=id=>S.estoque.find(c=>String(c.id)===String(id));

/* ---------- ações ---------- */
const negFields=[{k:"cliente",l:"Nome do cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"origem",l:"Origem",opts:["",...ORIGENS],half:1},{k:"carroId",l:"Carro do estoque",opts:[]},{k:"carro",l:"Ou descreva o carro"},{k:"valor",l:"Valor (R$)",t:"number",half:1},{k:"pagamento",l:"Pagamento",opts:PAGAMENTOS,half:1},{k:"troca",l:"Carro na troca (se tiver)"},{k:"etapa",l:"Etapa",opts:ETAPAS},{k:"motivoPerda",l:"Se não fechou, por quê?",opts:["",...MOTIVOS]},{k:"obs",l:"Observações",area:1}];
const negF=()=>negFields.map(f=>f.k==="carroId"?Object.assign({},f,{opts:carOpts()}):f);
function completaCarro(d){const c=carDe(d.carroId);if(c){if(!d.carro)d.carro=carNome(c);if(!N(d.valor))d.valor=N(c.preco)}return d}
async function aoVender(n){ // marca o carro como vendido no estoque
  const c=carDe(n.carroId);if(c&&c.status!=="Vendido"){try{await S.db.collection("estoque").doc(c.id).update({status:"Vendido",vendidoEm:now()})}catch(_){}}}
function editarNeg(id){const n=S.negocios.find(x=>x.id===id);if(!n)return;
  const fs=negF();
  openForm("Editar negócio",fs,n,async d=>{
    completaCarro(d);const mud={};fs.forEach(f=>{const a=d[f.k],b=n[f.k];if(String(a??"")!==String(b??""))mud[f.k]=a});
    if(!Object.keys(mud).length)return;
    mud.atualizadoEm=now();if(mud.etapa==="fechado")mud.fechadoEm=now();if(["visita","proposta","ficha"].includes(mud.etapa))mud.chegouVisita=true;
    await upd("negocios",id,mud);if(mud.etapa==="fechado")await aoVender(Object.assign({},n,mud))});
  botaoExcluir("negocios",id)}
async function moverNeg(id,etapa){const n=S.negocios.find(x=>x.id===id);if(!n||n.etapa===etapa)return;
  if(etapa==="perdido"&&!n.motivoPerda){perguntaMotivo(n);return}
  const d={etapa,atualizadoEm:now()};if(etapa==="fechado")d.fechadoEm=now();if(["visita","proposta","ficha"].includes(etapa))d.chegouVisita=true;
  const antes=n.etapa;n.etapa=etapa;render();
  try{await upd("negocios",id,d);if(etapa==="fechado")await aoVender(n)}catch(e){n.etapa=antes;throw e}}
function perguntaMotivo(n){openForm("Por que "+n.cliente+" não fechou?",[{k:"motivoPerda",l:"Motivo",opts:MOTIVOS},{k:"obs",l:"Detalhe (opcional)",area:1}],{obs:n.obs},async d=>{await upd("negocios",n.id,{etapa:"perdido",motivoPerda:d.motivoPerda,obs:d.obs,atualizadoEm:now()})});document.getElementById("dlgCancel").onclick=()=>{dlg.close();render()}}
let arrastando=null;
main.addEventListener("dragstart",e=>{const c=e.target.closest&&e.target.closest(".card[data-neg]");if(!c)return;arrastando=c.dataset.neg;c.classList.add("drag");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",arrastando)}catch(_){}});
main.addEventListener("dragend",()=>{arrastando=null;main.querySelectorAll(".drag,.alvo").forEach(x=>x.classList.remove("drag","alvo"))});
main.addEventListener("dragover",e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();main.querySelectorAll(".alvo").forEach(x=>x!==col&&x.classList.remove("alvo"));col.classList.add("alvo")});
main.addEventListener("drop",async e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();const id=arrastando;arrastando=null;
  try{await moverNeg(id,col.dataset.col)}catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para mover.");render()}});
main.addEventListener("change",async e=>{
  const t=e.target;
  const a=t.dataset.act,id=t.dataset.id;
  try{
    if(a==="statusLead"){const l=S.leads.find(x=>x.id===id);await upd("leads",id,Object.assign({status:t.value},l&&!l.respondidoEm&&t.value!=="Novo"?{respondidoEm:now()}:{}))}
    if(a==="etapaNeg")await moverNeg(id,t.value);
    if(a==="statusCar")await upd("estoque",id,Object.assign({status:t.value},t.value==="Vendido"?{vendidoEm:now()}:{}));
    if(a==="statusFicha")await upd("financiamentos",id,{status:t.value,respostaEm:t.value==="Em análise"?null:now()});
    if(a==="statusCaca")await upd("cacas",id,{status:t.value});
    if(a==="ordemCar"){S.carOrdem=t.value;render()}
  }catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para salvar. Confira se você tem permissão para editar.");render()}
});
main.addEventListener("input",e=>{const k=e.target.dataset.sim;if(!k)return;S.sim[k]=N(e.target.value);const fin=Math.max(0,N(S.sim.valor)-N(S.sim.entrada));const o=document.getElementById("simOut");if(o)o.innerHTML=simOut(fin,parcela(fin,S.sim.taxa,S.sim.prazo),S.sim)});
const carFields=[{k:"marca",l:"Marca",req:1,half:1},{k:"modelo",l:"Modelo",req:1,half:1},{k:"versao",l:"Versão"},{k:"ano",l:"Ano (fab/mod)",half:1},{k:"km",l:"Km",t:"number",half:1},{k:"cambio",l:"Câmbio",opts:["Manual","Automático","CVT","Automatizado"],half:1},{k:"comb",l:"Combustível",opts:["Flex","Gasolina","Diesel","Híbrido","Elétrico"],half:1},{k:"preco",l:"Preço de venda (R$)",t:"number",half:1},{k:"custo",l:"Custo de compra (R$)",t:"number",half:1},{k:"gastos",l:"Gastos de preparo e documentos (R$)",t:"number",half:1},{k:"fipe",l:"FIPE (R$)",t:"number",half:1},{k:"entradaEm",l:"Entrou no estoque",t:"date",half:1},{k:"status",l:"Situação",opts:CAR_STATUS},{k:"obs",l:"Observação",area:1}];
const fichaFields=[{k:"cliente",l:"Cliente",req:1},{k:"carro",l:"Carro"},{k:"banco",l:"Banco",opts:BANCOS,half:1},{k:"enviadoEm",l:"Enviada em",t:"date",half:1},{k:"valorCarro",l:"Valor do carro (R$)",t:"number",half:1},{k:"entrada",l:"Entrada (R$)",t:"number",half:1},{k:"parcelas",l:"Parcelas",t:"number",half:1},{k:"taxa",l:"Taxa ao mês (%)",t:"number",half:1},{k:"status",l:"Situação",opts:FIN_STATUS},{k:"obs",l:"Retorno do banco",area:1}];
const fichaCalc=d=>{d.financiado=Math.max(0,N(d.valorCarro)-N(d.entrada));d.valorParcela=parcela(d.financiado,d.taxa,d.parcelas);return d};
const trocaFields=[{k:"cliente",l:"Cliente",req:1},{k:"carro",l:"Carro da troca",req:1},{k:"ano",l:"Ano",half:1},{k:"km",l:"Km",t:"number",half:1},{k:"estado",l:"Estado (pintura, pneus, revisões, avarias)"},{k:"fipe",l:"FIPE (R$)",t:"number",half:1},{k:"oferta",l:"Oferta da loja (R$)",t:"number",half:1},{k:"preparo",l:"Gasto para revender (R$)",t:"number",half:1},{k:"revenda",l:"Preço de revenda (R$)",t:"number",half:1},{k:"status",l:"Situação",opts:TROCA_STATUS}];
const cacaFields=[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"faixa",l:"Pode pagar até (R$)",t:"number",half:1},{k:"procura",l:"O que procura",req:1},{k:"pagamento",l:"Pagamento",opts:PAGAMENTOS,half:1},{k:"status",l:"Situação",opts:CACA_STATUS,half:1},{k:"obs",l:"Anotações (cor, opcionais, prazo)",area:1}];
const entFields=[{k:"cliente",l:"Cliente",req:1},{k:"carro",l:"Carro"},{k:"valor",l:"Valor (R$)",t:"number",half:1},{k:"fase",l:"Etapa atual",opts:FASES,half:1},{k:"dataDocumentos",l:"Documentos ok",t:"date",half:1},{k:"dataPagamento",l:"Pagamento ok",t:"date",half:1},{k:"dataPreparacao",l:"Carro pronto",t:"date",half:1},{k:"dataTransferencia",l:"Transferido",t:"date",half:1},{k:"previsaoEntrega",l:"Entrega prevista",t:"date",half:1},{k:"dataEntrega",l:"Entregue em",t:"date",half:1},{k:"obs",l:"Observação"}];
const ENT_DATAS=["dataDocumentos","dataPagamento","dataPreparacao","dataTransferencia","previsaoEntrega","dataEntrega"];
main.addEventListener("click",e=>{
  const card=e.target.closest(".card[data-neg]");
  if(card&&!e.target.closest("select,button,a")){editarNeg(card.dataset.neg);return}
  const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;
  const a=b.dataset.act,id=b.dataset.id;
  if(a==="filtroLead"){S.leadFiltro=b.dataset.v;render();return}
  if(a==="filtroCar"){S.carFiltro=b.dataset.v;render();return}
  if(a==="novoLead")openForm("Adicionar contato",[{k:"nome",l:"Nome",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"origem",l:"De onde veio",opts:ORIGENS,half:1},{k:"carro",l:"Carro de interesse"},{k:"pagamento",l:"Pagamento",opts:PAGAMENTOS,half:1},{k:"troca",l:"Carro na troca",half:1},{k:"campanha",l:"Campanha ou anúncio (se souber)"},{k:"resumoIA",l:"Resumo da conversa",area:1}],null,
    d=>add("leads",Object.assign(d,{status:"Novo",criadoEm:now(),canal:"WhatsApp"})));
  if(a==="leadParaNegocio"){const l=S.leads.find(x=>x.id===id);if(!l)return;
    const c=S.estoque.find(x=>x.status!=="Vendido"&&l.carro&&String(l.carro).toLowerCase().includes(String(x.modelo).toLowerCase()));
    openForm("Criar negócio para "+l.nome,negF().filter(f=>f.k!=="etapa"&&f.k!=="obs"),{cliente:l.nome,telefone:l.telefone,origem:l.origem,carroId:c?String(c.id):"",carro:l.carro,valor:c?c.preco:"",pagamento:l.pagamento,troca:l.troca},
    async d=>{completaCarro(d);await add("negocios",Object.assign(d,{etapa:"contato",leadId:id,utm:l.campanha||"",criadoEm:now(),atualizadoEm:now()}));await S.db.collection("leads").doc(id).update({status:"Virou negócio"})})}
  if(a==="leadParaTroca"){const l=S.leads.find(x=>x.id===id);if(!l)return;
    openForm("Avaliar troca de "+l.nome,trocaFields,{cliente:l.nome,carro:l.troca,status:"Avaliar"},d=>add("trocas",Object.assign(d,{leadId:id,criadoEm:now()})))}
  if(a==="novoNegocio")openForm("Novo negócio",negF(),{etapa:"contato"},
    d=>{completaCarro(d);return add("negocios",Object.assign(d,{criadoEm:now(),atualizadoEm:now()},d.etapa==="fechado"?{fechadoEm:now()}:{}))});
  if(a==="negParaFicha"){const n=S.negocios.find(x=>x.id===id);if(!n)return;
    openForm("Lançar ficha de "+n.cliente,fichaFields,{cliente:n.cliente,carro:n.carro,valorCarro:n.valor,enviadoEm:dIn(now()),parcelas:48,taxa:1.89,status:"Em análise"},d=>add("financiamentos",Object.assign(fichaCalc(d),{negocioId:id,enviadoEm:d.enviadoEm||now()})))}
  if(a==="novaFicha")openForm("Lançar ficha",fichaFields,{enviadoEm:dIn(now()),parcelas:48,taxa:1.89,status:"Em análise"},d=>add("financiamentos",Object.assign(fichaCalc(d),{enviadoEm:d.enviadoEm||now()})));
  if(a==="editarFicha"){const x=S.financiamentos.find(y=>y.id===id);if(!x)return;openForm("Editar ficha",fichaFields,Object.assign({},x,{enviadoEm:dIn(x.enviadoEm)}),d=>upd("financiamentos",id,fichaCalc(d)));botaoExcluir("financiamentos",id)}
  if(a==="novaTroca")openForm("Nova avaliação de troca",trocaFields,{status:"Avaliar"},d=>add("trocas",Object.assign(d,{criadoEm:now()})));
  if(a==="editarTroca"){const x=S.trocas.find(y=>y.id===id);if(!x)return;openForm("Editar avaliação",trocaFields,x,d=>upd("trocas",id,d));botaoExcluir("trocas",id)}
  if(a==="novaCaca")openForm("Novo pedido de caça",cacaFields,{status:"Procurando"},d=>add("cacas",Object.assign(d,{criadoEm:now()})));
  if(a==="editarCaca"){const x=S.cacas.find(y=>y.id===id);if(!x)return;openForm("Editar pedido",cacaFields,x,d=>upd("cacas",id,d));botaoExcluir("cacas",id)}
  if(a==="novoCarro")openForm("Cadastrar carro",carFields,{status:"Disponível",entradaEm:dIn(now())},d=>add("estoque",Object.assign(d,{entradaEm:d.entradaEm||now(),zero:!N(d.km)})));
  if(a==="editarCarro"){const c=S.estoque.find(y=>String(y.id)===String(id));if(!c)return;openForm("Editar "+carNome(c),carFields,Object.assign({},c,{entradaEm:dIn(c.entradaEm)}),d=>upd("estoque",c.id,d));botaoExcluir("estoque",c.id,"Carro removido do painel")}
  if(a==="abrirEntrega"){const n=S.negocios.find(x=>x.id===id);if(!n)return;
    openForm("Abrir entrega de "+n.cliente,[{k:"cliente",l:"Cliente",req:1},{k:"carro",l:"Carro"},{k:"previsaoEntrega",l:"Entrega prevista",t:"date"},{k:"obs",l:"Observação"}],{cliente:n.cliente,carro:n.carro},
    d=>add("entregas",Object.assign(d,{fase:"documentos",valor:N(n.valor),negocioId:id,criadoEm:now()})))}
  if(a==="novaEntrega")openForm("Nova entrega",entFields,{fase:"documentos"},d=>add("entregas",Object.assign(d,{criadoEm:now()})));
  if(a==="editarEnt"){const p=S.entregas.find(x=>x.id===id);if(!p)return;const init=Object.assign({},p);ENT_DATAS.forEach(k=>init[k]=dIn(p[k]));
    openForm("Editar entrega",entFields,init,d=>upd("entregas",id,d));botaoExcluir("entregas",id)}
  if(a==="avancarEnt"){const p=S.entregas.find(x=>x.id===id);if(!p)return;const i=FASES.findIndex(f=>f[0]===p.fase);const prox=FASES[i+1];if(!prox)return;
    const campo={documentos:"dataDocumentos",pagamento:"dataPagamento",preparacao:"dataPreparacao",transferencia:"dataTransferencia"}[p.fase];const d={fase:prox[0]};if(campo&&!p[campo])d[campo]=now();if(prox[0]==="entregue")d.dataEntrega=now();
    upd("entregas",id,d).catch(()=>toast("Não deu para salvar."))}
  if(a==="novaCampanha")openForm("Lançar números de campanha",[{k:"nome",l:"Nome da campanha ou plano",req:1},{k:"plataforma",l:"Onde",opts:CANAIS.map(c=>c[0]),half:1},{k:"mes",l:"Mês (AAAA-MM)",def:mesKey(now()),half:1},{k:"investimento",l:"Investido (R$)",t:"number",half:1},{k:"impressoes",l:"Impressões",t:"number",half:1},{k:"cliques",l:"Cliques",t:"number",half:1},{k:"leads",l:"Contatos gerados",t:"number",half:1}],null,d=>add("campanhas",d));
});

/* ---------- topo: período, busca, avisos, conta ---------- */
const $=id=>document.getElementById(id);
const pops=["sinoPop","avPop","buscaPop"];
function closePops(except){pops.forEach(p=>{if(p!==except)$(p).hidden=true})}
$("periodo").addEventListener("change",e=>{S.periodo=e.target.value;try{localStorage.setItem("bb_periodo",S.periodo)}catch(_){}render()});
$("sino").addEventListener("click",e=>{e.stopPropagation();closePops("sinoPop");$("sinoPop").hidden=!$("sinoPop").hidden});
$("avatarBtn").addEventListener("click",e=>{e.stopPropagation();closePops("avPop");$("avPop").hidden=!$("avPop").hidden});
document.addEventListener("click",e=>{if(!e.target.closest(".menuwrap,.search"))closePops()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closePops();$("app").classList.remove("open")}});
$("burger").addEventListener("click",()=>$("app").classList.add("open"));
$("scrim").addEventListener("click",()=>$("app").classList.remove("open"));
$("busca").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase(),pop=$("buscaPop");if(q.length<2){pop.hidden=true;return}
  const r=[...S.leads.map(l=>[l.nome,"Lead · "+(l.status||"")+(l.carro?" · "+l.carro:""),"leads"]),...S.negocios.map(n=>[n.cliente,"Negócio · "+etapaNome(n.etapa)+" · "+brl(n.valor),"vendas"]),...S.estoque.map(c=>[carNome(c),"Estoque · "+c.status+" · "+brl(c.preco),"estoque"]),...S.financiamentos.map(f=>[f.cliente,"Ficha · "+f.banco+" · "+f.status,"financiamentos"]),...S.cacas.map(x=>[x.cliente,"Caça · "+x.procura,"cacas"]),...S.entregas.map(p=>[p.cliente,"Entrega · "+faseNome(p.fase),"entregas"])].filter(x=>String(x[0]+" "+x[1]).toLowerCase().includes(q)).slice(0,8);
  pop.innerHTML='<div class="pop-h"><b>Resultados</b><span class="faint">'+r.length+'</span></div>'+(r.length?'<ul>'+r.map(([n,d,v])=>'<li><a href="#'+v+'"><span><b>'+esc(n)+'</b><br><span class="faint">'+esc(d)+'</span></span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:14px">Nada encontrado.</p>');
  closePops("buscaPop");pop.hidden=false});
$("buscaPop").addEventListener("click",()=>{$("buscaPop").hidden=true;$("busca").value=""});
$("sinoPop").addEventListener("click",e=>{if(e.target.closest("a"))$("sinoPop").hidden=true});

/* ---------- login ---------- */
const ME={name:"",avatarUrl:"",ok:false};
function picHtml(){return ME.avatarUrl&&/^https:\/\//.test(ME.avatarUrl)?'<img alt="" src="'+esc(ME.avatarUrl)+'">':esc(iniciais(ME.name))}
function logado(){try{return sessionStorage.getItem("bb_login")==="1"}catch(_){return false}}
const MODO=["api","demo"].includes(window.BB_MODO)?window.BB_MODO:"artifact";
function showLogin(state,erro){
  $("app").hidden=true;$("login").hidden=false;drawGrain();
  const c=$("loginCard");
  let h='<div><h1>Entrar no painel</h1><p class="muted" style="margin-top:6px">Estoque, leads, vendas e marketing da Babi Autos num lugar só.</p></div>';
  if(MODO==="demo"){
    h+='<div class="who"><div class="pic">BA</div><div><div class="faint">Prévia para aprovação</div><b>Dados de exemplo, estoque real</b></div></div>'
     +'<button class="btn pri" id="entrar">Entrar na prévia</button>'
     +'<p class="fine">Nesta prévia nada sai do seu aparelho. O que você editar fica salvo só neste navegador.</p>';
    c.innerHTML=h;$("entrar").onclick=()=>{ME.name="Babi";ME.ok=true;entrar()};return;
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
  else h+='<div class="banner"><span>Para entrar, acesse com sua conta. O acesso é liberado por convite da Babi Autos.</span></div>';
  c.innerHTML=h;const b=$("entrar");if(b){b.onclick=entrar}
}
function entrar(){try{sessionStorage.setItem("bb_login","1")}catch(_){}$("login").hidden=true;$("app").hidden=false;renderConta();render()}
async function sair(){try{sessionStorage.removeItem("bb_login")}catch(_){}closePops();if(MODO==="api"){try{await fetch("/api/logout",{method:"POST"})}catch(_){}if(apiTimer)clearInterval(apiTimer)}showLogin()}
function renderConta(){
  $("avPic").innerHTML=picHtml();$("avNome").textContent=ME.name||"Conta";
  $("avPop").innerHTML='<div class="pop-h"><span><b>'+esc(ME.name||"Usuário")+'</b><br><span class="faint">Babi Autos · Vila Ema</span></span></div><ul><li><a href="#equipe">Equipe e acessos</a></li><li><a href="#conexoes">Integrações</a></li>'+(MODO==="demo"?'<li><button id="resetBtn">Voltar aos dados de exemplo</button></li>':"")+'<li><button id="sairBtn">Sair</button></li></ul>';
  if($("resetBtn"))$("resetBtn").onclick=()=>{closePops();S.db&&S.db._reset&&S.db._reset();toast("Exemplos restaurados")};
  $("sairBtn").onclick=sair;$("avPop").querySelectorAll("a").forEach(a=>a.onclick=()=>closePops());
}
/* fundo do login: colmeia de LEDs, como o teto da loja */
function drawGrain(){
  const cv=$("grain");if(!cv||$("login").hidden)return;const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;
  const x=cv.getContext("2d");x.scale(dpr,dpr);x.clearRect(0,0,r.width,r.height);
  const R=26,w=Math.sqrt(3)*R,hh=1.5*R;x.lineWidth=1.4;
  for(let row=-1;row*hh<r.height+R;row++)for(let col=-1;col*w<r.width+w;col++){
    const cx=col*w+(row%2?w/2:0),cy=row*hh;const f=Math.max(0,(cx/r.width)-.35)*1.6*(1-cy/r.height*.4);if(f<=0)continue;
    x.strokeStyle="rgba(10,200,252,"+Math.min(.5,f*.42)+")";x.beginPath();
    for(let k=0;k<6;k++){const an=Math.PI/180*(60*k-30);const px=cx+(R-5)*Math.cos(an),py=cy+(R-5)*Math.sin(an);k?x.lineTo(px,py):x.moveTo(px,py)}
    x.closePath();x.stroke()}
}
window.addEventListener("resize",drawGrain);

/* ---------- dados ---------- */
try{const p=localStorage.getItem("bb_periodo");if(p)S.periodo=p}catch(_){}
const COLS=["leads","negocios","entregas","campanhas","instagram","estoque","financiamentos","trocas","cacas"];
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
  const KEY="bb_painel_demo_v1";let data=null;const subs={};
  try{data=JSON.parse(localStorage.getItem(KEY)||"null")}catch(_){}
  if(!data||!data.estoque)data=semente();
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
/* exemplos: clientes fictícios; estoque real da BNDV com entrada e custo de exemplo */
function semente(){
  const D=n=>new Date(Date.now()-n*864e5).toISOString();
  const F=n=>new Date(Date.now()+n*864e5).toISOString();
  const M=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n);return mesKey(d.toISOString())};
  const est=[{"id": 1557345, "marca": "Volkswagen", "modelo": "Polo", "versao": "TRACK 1.0 FLEX 12V 5P", "ano": "2023/2024", "km": 55612, "zero": false, "cambio": "Manual", "comb": "Flex", "preco": 68900, "capa": "img/estoque/1557345-ccbbd338.webp"}, {"id": 1567008, "marca": "Citroën", "modelo": "C4 Cactus", "versao": "FEEL 1.6 16V FLEX AUT.", "ano": "2021/2022", "km": 99500, "zero": false, "cambio": "CVT", "comb": "Flex", "preco": 69900, "capa": "img/estoque/1567008-5504c965.webp"}, {"id": 1549281, "marca": "Volkswagen", "modelo": "Saveiro", "versao": "ROBUST 1.6 TOTAL FLEX 16V", "ano": "2023/2023", "km": 76223, "zero": false, "cambio": "Manual", "comb": "Flex", "preco": 69900, "capa": "img/estoque/1549281-2e32b4a6.webp"}, {"id": 1542232, "marca": "Chevrolet", "modelo": "Onix", "versao": "HATCH 10MT LT2", "ano": "2024/2024", "km": 33200, "zero": false, "cambio": "Manual", "comb": "Flex", "preco": 72900, "capa": "img/estoque/1542232-ec75c1e3.webp"}, {"id": 1556731, "marca": "Fiat", "modelo": "Argo", "versao": "1.0 6V FLEX", "ano": "2025/2026", "km": 49176, "zero": false, "cambio": "Manual", "comb": "Flex", "preco": 73900, "capa": "img/estoque/1556731-e18c1215.webp"}, {"id": 1550185, "marca": "Hyundai", "modelo": "HB20", "versao": "COMFORT PLUS 1.0 FLEX 12V MEC.", "ano": "2025/2025", "km": 36000, "zero": false, "cambio": "Manual", "comb": "Flex", "preco": 74900, "capa": "img/estoque/1550185-4c75ebf0.webp"}, {"id": 1549310, "marca": "Hyundai", "modelo": "HB20S", "versao": "CONFOR PLUS 1.0 FLEX 12 W MEC.", "ano": "2024/2025", "km": 47886, "zero": false, "cambio": "Manual", "comb": "Flex", "preco": 76900, "capa": "img/estoque/1549310-bb32d298.webp"}, {"id": 1556725, "marca": "Hyundai", "modelo": "HB20S", "versao": "COMFORT 1.0 FLEX 12V MEC.", "ano": "2025/2026", "km": 40033, "zero": false, "cambio": "Manual", "comb": "Flex", "preco": 79900, "capa": "img/estoque/1556725-3fb05b8e.webp"}, {"id": 1374313, "marca": "Fiat", "modelo": "Fastback", "versao": "1.0 200 TURBO FLEX AUT", "ano": "2026/2026", "km": 0, "zero": true, "cambio": "Automático", "comb": "Flex", "preco": 121900, "capa": "img/estoque/1374313-9b397562.webp"}, {"id": 1521621, "marca": "Volkswagen", "modelo": "Taos", "versao": "COMFORTLINE 1.4 250 TSI FLEX AUT.", "ano": "2022/2022", "km": 49877, "zero": false, "cambio": "Automático", "comb": "Flex", "preco": 145000, "capa": ""}, {"id": 1519021, "marca": "Omoda", "modelo": "5 Luxury", "versao": "1.5 TB FWD", "ano": "2026/2027", "km": 0, "zero": true, "cambio": "CVT", "comb": "Gasolina e Elétrico", "preco": 159900, "capa": "img/estoque/1519021-a3ba853e.webp"}, {"id": 1548132, "marca": "Omoda", "modelo": "5 Luxury", "versao": "1.5 TB FWD", "ano": "2026/2027", "km": 0, "zero": true, "cambio": "Automático", "comb": "Gasolina e Elétrico", "preco": 162900, "capa": ""}, {"id": 1435383, "marca": "BYD", "modelo": "King", "versao": "GS 1.5 16V AUT. (HIBRIDO)", "ano": "2026/2027", "km": 0, "zero": true, "cambio": "Automático", "comb": "Híbrido", "preco": 169900, "capa": "img/estoque/1435383-4ee0bb50.webp"}];
  const diasEntrada=[12,74,38,9,21,5,47,16,28,66,33,3,52];
  const estoque=est.map((c,i)=>Object.assign({},c,{id:String(c.id),status:i===4||i===10?"Reservado":"Disponível",entradaEm:D(diasEntrada[i%diasEntrada.length]),custo:Math.round(N(c.preco)*(c.zero?.93:.86)/100)*100,gastos:c.zero?0:[900,1400,650,2100,1100][i%5],fipe:Math.round(N(c.preco)*[1.02,.99,1.05,.97,1.01,1.04][i%6]/100)*100,exemplo:true}));
  const ex={exemplo:true};
  let li=0;const RESP=[0,0,4,2,35,6,180,3,12,8,0,25];
  const L=(nome,tel,carro,pag,troca,origem,status,dias,resumo,campanha)=>{const r=RESP[li++%RESP.length];return Object.assign({id:"l"+nome.replace(/\W/g,"").toLowerCase(),nome,telefone:tel,carro,pagamento:pag,troca,origem,status,criadoEm:D(dias),respondidoEm:status==="Novo"?null:new Date(Date.now()-dias*864e5+r*6e4).toISOString(),resumoIA:resumo,campanha:campanha||"",canal:"WhatsApp"},ex)};
  const leads=[
    L("Rafael Menezes","(11) 98812-4410","HB20S 2025","Financiamento","Gol 2014","Anúncio (Meta)","Novo",.9,"Quer HB20S automático, tem R$ 15 mil de entrada e um Gol 2014 para dar na troca. Pediu simulação em 48x.","Reels HB20S"),
    L("Juliana Prado","(11) 97455-2031","Onix 2024","Financiamento","","Webmotors","Novo",.2,"Perguntou se o Onix ainda está disponível e se aceita entrada de R$ 10 mil."),
    L("Marcos Vieira","(11) 99120-7788","Carro para aplicativo até R$ 75 mil","Financiamento","","Instagram (sem anúncio)","Em conversa",2,"Motorista de app, quer carro econômico com câmbio manual. Gostou do Argo e do Polo."),
    L("Patrícia Gomes","(11) 98003-1290","Omoda 5","À vista","Corolla 2019","Indicação","Qualificado",3,"Indicada por cliente antigo. Quer SUV 0 km, paga à vista com a troca do Corolla."),
    L("Diego Santos","(11) 96655-8820","Saveiro 2023","Financiamento","","OLX","Em conversa",4,"Usa para trabalho. Quer saber parcela com entrada de R$ 20 mil."),
    L("Camila Rocha","(11) 95544-0911","BYD King","Troca + financiamento","Compass 2020","Anúncio (Meta)","Qualificado",5,"Quer híbrido. Tem Compass 2020 com 60 mil km para troca.","BYD King lançamento"),
    L("Thiago Lima","(11) 94433-2210","C4 Cactus","Financiamento","","iCarros","Sem interesse",9,"Achou a parcela alta e vai esperar."),
    L("Fernanda Alves","(11) 93322-1188","Polo 2024","Financiamento","","Google","Virou negócio",11,"Primeiro carro. Nome limpo, renda comprovada. Marcou visita no sábado."),
    L("Bruno Carvalho","(11) 92211-6677","Fastback 0 km","Troca + à vista","Argo 2021","Passou na loja","Virou negócio",14,"Passou na loja, viu o Fastback e voltou com a esposa."),
    L("Aline Ferreira","(11) 91100-3344","SUV até R$ 120 mil","Ainda não sabe","","Anúncio (Meta)","Em conversa",6,"Pediu para a Babi caçar um SUV automático até R$ 120 mil.","Car Hunter"),
    L("Leandro Souza","(11) 98777-5500","HB20 2025","Financiamento","Uno 2012","Mobiauto","Novo",1.6,"Quer HB20 com entrada baixa. Tem Uno 2012 para troca."),
    L("Renata Dias","(11) 97666-4411","Taos","Financiamento","","Webmotors","Em conversa",7,"Perguntou revisões e laudo cautelar do Taos.")];
  const Ng=(id,cliente,carro,valor,etapa,origem,pag,dias,fech,extra)=>Object.assign({id,cliente,carro,valor,etapa,origem,pagamento:pag,criadoEm:D(dias),atualizadoEm:D(Math.max(0,dias-2)),fechadoEm:fech!=null?D(fech):null,chegouVisita:["visita","proposta","ficha","fechado"].includes(etapa)},ex,extra||{});
  const negocios=[
    Ng("n1","Fernanda Alves","Volkswagen Polo 2024",68900,"ficha","Google","Financiamento",11,null,{telefone:"(11) 93322-1188",carroId:String(est[0].id)}),
    Ng("n2","Bruno Carvalho","Fiat Fastback 2026",121900,"proposta","Passou na loja","Troca + à vista",14,null,{troca:"Argo 2021",carroId:String(est[8].id)}),
    Ng("n3","Patrícia Gomes","Omoda 5 2027",159900,"visita","Indicação","À vista",3,null,{troca:"Corolla 2019"}),
    Ng("n4","Camila Rocha","BYD King 2027",169900,"contato","Anúncio (Meta)","Troca + financiamento",5,null,{troca:"Compass 2020"}),
    Ng("n5","Marcos Vieira","Fiat Argo 2026",73900,"contato","Instagram (sem anúncio)","Financiamento",2),
    Ng("n6","Diego Santos","Volkswagen Saveiro 2023",69900,"proposta","OLX","Financiamento",4),
    Ng("n7","Wagner Pires","Chevrolet Onix 2022",64900,"fechado","Anúncio (Meta)","Financiamento",40,33),
    Ng("n8","Larissa Monteiro","Hyundai Creta 2023",109900,"fechado","Webmotors","Troca + financiamento",55,46),
    Ng("n9","Paulo Henrique","Fiat Mobi 2022",52900,"fechado","Indicação","À vista",22,18),
    Ng("n10","Sabrina Costa","Renault Kwid 2023",56900,"fechado","Instagram (sem anúncio)","Financiamento",15,9),
    Ng("n11","Eduardo Ramos","Jeep Renegade 2021",94900,"fechado","Anúncio (Meta)","Financiamento",12,4),
    Ng("n12","Vanessa Lopes","Toyota Yaris 2022",89900,"fechado","Google","Financiamento",80,71),
    Ng("n13","Rodrigo Nunes","Nissan Kicks 2022",99900,"fechado","OLX","Troca + financiamento",70,62),
    Ng("n14","Thiago Lima","Citroën C4 Cactus 2022",69900,"perdido","iCarros","Financiamento",9,null,{motivoPerda:"Ficha recusada"}),
    Ng("n15","Gustavo Reis","Honda HR-V 2021",115900,"perdido","Webmotors","Financiamento",30,null,{motivoPerda:"Comprou em outra loja"}),
    Ng("n16","Simone Araújo","Hyundai HB20 2025",74900,"perdido","Anúncio (Meta)","Financiamento",20,null,{motivoPerda:"Parcela não coube"}),
    Ng("n17","Caio Brandão","Fiat Argo 2026",73900,"perdido","OLX","Financiamento",16,null,{motivoPerda:"Parcela não coube"})];
  const Fi=(id,cliente,carro,banco,valorCarro,entrada,parcelas,taxa,status,dias,obs,neg)=>{const f={id,cliente,carro,banco,valorCarro,entrada,parcelas,taxa,status,enviadoEm:D(dias),obs:obs||"",negocioId:neg||""};f.financiado=valorCarro-entrada;f.valorParcela=parcela(f.financiado,taxa,parcelas);return Object.assign(f,ex)};
  const financiamentos=[
    Fi("f1","Fernanda Alves","Volkswagen Polo 2024","Santander",68900,15000,48,1.79,"Em análise",3,"","n1"),
    Fi("f2","Fernanda Alves","Volkswagen Polo 2024","BV",68900,15000,48,1.95,"Aprovado com ressalva",3,"Aprovou com entrada mínima de R$ 18 mil.","n1"),
    Fi("f3","Wagner Pires","Chevrolet Onix 2022","Itaú",64900,12000,60,1.85,"Pago à loja",36),
    Fi("f4","Larissa Monteiro","Hyundai Creta 2023","Santander",109900,45000,48,1.69,"Pago à loja",50),
    Fi("f5","Sabrina Costa","Renault Kwid 2023","Pan",56900,8000,60,2.19,"Pago à loja",12),
    Fi("f6","Eduardo Ramos","Jeep Renegade 2021","Bradesco",94900,30000,48,1.82,"Aprovado",6),
    Fi("f7","Thiago Lima","Citroën C4 Cactus 2022","Omni",69900,5000,60,2.49,"Recusado",10,"Renda não comprovada."),
    Fi("f8","Diego Santos","Volkswagen Saveiro 2023","BV",69900,20000,48,1.95,"Em análise",1)];
  const T=(id,cliente,carro,ano,kmv,fipe,oferta,status,dias,estado)=>Object.assign({id,cliente,carro,ano,km:kmv,fipe,oferta,status,criadoEm:D(dias),estado:estado||"",preparo:oferta?Math.round(fipe*.025/100)*100:0,revenda:oferta?Math.round(fipe/100)*100:0},ex);
  const trocas=[
    T("t1","Rafael Menezes","Volkswagen Gol 1.0","2014",128000,31500,0,"Avaliar",.8),
    T("t2","Patrícia Gomes","Toyota Corolla XEi","2019",72000,98500,88000,"Proposta feita",3,"Revisões na concessionária, pneus novos."),
    T("t3","Camila Rocha","Jeep Compass Longitude","2020",60000,112000,98000,"Proposta feita",5,"Para-choque com arranhão."),
    T("t4","Bruno Carvalho","Fiat Argo Drive","2021",41000,64800,58500,"Aceita",13,"Único dono."),
    T("t5","Larissa Monteiro","Hyundai HB20 Comfort","2018",88000,52300,45000,"Aceita",52)];
  const Ca=(id,cliente,tel,procura,faixa,pag,status,dias,obs)=>Object.assign({id,cliente,telefone:tel,procura,faixa,pagamento:pag,status,criadoEm:D(dias),obs:obs||""},ex);
  const cacas=[
    Ca("c1","Aline Ferreira","(11) 91100-3344","SUV automático até 2022",120000,"Financiamento","Procurando",9,"Prefere branco ou prata. Não quer Renegade."),
    Ca("c2","Otávio Martins","(11) 90011-2233","Toyota Corolla Cross híbrido",165000,"Troca + financiamento","Achei opções",6,"Mandei 2 opções de Corolla Cross 2023 por WhatsApp."),
    Ca("c3","Priscila Teles","(11) 98888-1212","Hatch automático para a filha",70000,"À vista","Cliente aprovou",4,"Aprovou o HB20 2022 branco. Buscar no fornecedor na segunda."),
    Ca("c4","Rogério Alves","(11) 97777-3434","Picape média diesel",180000,"Financiamento","Procurando",2),
    Ca("c5","Larissa Monteiro","(11) 96666-5656","Creta 2023 com teto",110000,"Troca + financiamento","Comprado",58,"Virou venda.")];
  const E=(id,cliente,carro,valor,fase,prev,extra)=>Object.assign({id,cliente,carro,valor,fase,previsaoEntrega:prev,criadoEm:D(10)},ex,extra||{});
  const entregas=[
    E("e1","Eduardo Ramos","Jeep Renegade 2021",94900,"transferencia",F(2),{negocioId:"n11",dataDocumentos:D(4),dataPagamento:D(3),dataPreparacao:D(1)}),
    E("e2","Sabrina Costa","Renault Kwid 2023",56900,"entregue",D(5),{negocioId:"n10",dataDocumentos:D(9),dataPagamento:D(8),dataPreparacao:D(7),dataTransferencia:D(6),dataEntrega:D(5)}),
    E("e3","Paulo Henrique","Fiat Mobi 2022",52900,"preparacao",D(1),{negocioId:"n9",dataDocumentos:D(17),dataPagamento:D(16),obs:"Aguardando polimento"}),
    E("e4","Wagner Pires","Chevrolet Onix 2022",64900,"entregue",D(28),{negocioId:"n7",dataDocumentos:D(33),dataPagamento:D(31),dataPreparacao:D(30),dataTransferencia:D(29),dataEntrega:D(28)})];
  const C=(nome,plataforma,mes,investimento,impressoes,cliques,leads)=>Object.assign({id:"k"+Math.random().toString(36).slice(2,8),nome,plataforma,mes,investimento,impressoes,cliques,leads},ex);
  const campanhas=[
    C("Reels HB20S e Onix","Meta Ads",M(0),1200,58000,1310,48),C("BYD King lançamento","Meta Ads",M(0),800,31000,640,19),C("Car Hunter: a Babi caça seu carro","Meta Ads",M(0),450,22000,520,21),
    C("Plano Webmotors","Webmotors",M(0),1490,0,0,31),C("Plano OLX","OLX",M(0),690,0,0,22),C("Plano iCarros","iCarros",M(0),590,0,0,7),C("Busca \"seminovos Vila Ema\"","Google Ads",M(0),600,9800,410,14),
    C("Reels Onix e Argo","Meta Ads",M(1),1500,64000,1420,52),C("Plano Webmotors","Webmotors",M(1),1490,0,0,28),C("Plano OLX","OLX",M(1),690,0,0,25),C("Plano iCarros","iCarros",M(1),590,0,0,6),C("Busca \"seminovos Vila Ema\"","Google Ads",M(1),600,10200,388,12),
    C("Feirão de fim de mês","Meta Ads",M(2),1800,71000,1590,57),C("Plano Webmotors","Webmotors",M(2),1490,0,0,26),C("Plano OLX","OLX",M(2),690,0,0,19),
    C("Reel \"De frente com a Babi\"","Instagram (sem anúncio)",M(0),0,41000,0,9),C("Reel entrega do Kwid","Instagram (sem anúncio)",M(1),0,26000,0,5),C("Reel carro para aplicativo","Instagram (sem anúncio)",M(2),0,35000,0,7)];
  const instagram=[[5,10850,52000,3100,14],[4,11240,61000,3500,16],[3,11620,58000,3300,15],[2,12180,74000,4200,18],[1,12930,82000,4700,19],[0,13410,88000,5100,17]].map(([m,s,a,i,p])=>Object.assign({id:"i"+m,mes:M(m),seguidores:s,alcance:a,interacoes:i,posts:p},ex));
  return {leads,negocios,entregas,campanhas,instagram,estoque,financiamentos,trocas,cacas,config:{estoqueAtualizado:"2026-11-09T12:00:00"}};
}
const slow=setTimeout(()=>{if(!S.loaded){S.dbState="slow";render()}},10000);
if(MODO==="demo"){
  ligarDb(demoDb());
  if(logado()){ME.name="Babi";ME.ok=true;entrar()}else showLogin();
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
