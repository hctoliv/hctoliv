(function(){
"use strict";
/* Painel Aliquantum Suzuki: mesma base do painel Rosa França, adaptada para concessionária de motos. Sem comissão. */
const LOJA={nome:"Aliquantum Suzuki",ig:"@aliquantumsuzuki",wa:"5511992698532"};
const IC={
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 estoque:'<circle cx="5.5" cy="16" r="3.2"/><circle cx="18.5" cy="16" r="3.2"/><path d="M5.5 16 9.5 9.5h4.5l4.5 6.5M14 9.5 12.6 6.5H10M9.5 9.5 12 16h2.5"/>',
 encomendas:'<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
 leads:'<path d="M5.5 18.5l1-3.4A7 7 0 1 1 9.2 18z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
 vendas:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
 testrides:'<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
 financiamentos:'<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17M7 14.5h4"/>',
 consorcio:'<circle cx="12" cy="12" r="8"/><path d="M12 4v8l6.2 4.8"/>',
 trocas:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
 entregas:'<path d="M7 4h7l4 4v12H7z"/><path d="M14 4v4h4M10 13l2 2 3-4"/>',
 oficina:'<path d="M15 4.5a4.5 4.5 0 0 0-4.3 5.8L4.5 16.5a2.1 2.1 0 0 0 3 3l6.2-6.2A4.5 4.5 0 0 0 19.5 9l-2.7 2.7-2.6-.9-.9-2.6z"/>',
 revisoes:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M9 15l2 2 4-4"/>',
 marketing:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
 instagram:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".7"/>',
 conexoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
 equipe:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const GRUPOS=[
 ["Principal",[["inicio","Visão geral"]]],
 ["Estoque",[["estoque","Motos em estoque"],["encomendas","Encomendas de fábrica"]]],
 ["Vendas",[["leads","Leads do WhatsApp"],["vendas","Funil de vendas"],["testrides","Test rides"],["financiamentos","Financiamento"],["consorcio","Consórcio Suzuki"],["trocas","Avaliação de usadas"]]],
 ["Pós-venda",[["entregas","Entregas"],["oficina","Oficina"],["revisoes","Revisões a vencer"]]],
 ["Marketing",[["marketing","Anúncios e portais"],["instagram","Instagram"]]],
 ["Conta",[["conexoes","Integrações"],["equipe","Equipe e acessos"]]]];
const VIEWS=GRUPOS.flatMap(g=>g[1].map(v=>[v[0],v[1],g[0]]));
const ETAPAS=[["contato","Primeiro contato"],["testride","Visita / test ride"],["proposta","Proposta na mesa"],["ficha","Ficha ou consórcio"],["fechado","Vendida"],["perdido","Não fechou"]];
const FASES=[["faturamento","Nota e pagamento"],["emplacamento","Emplacamento"],["revisao","Revisão de entrega"],["tecnica","Entrega técnica"],["entregue","Entregue"]];
const ORIGENS=["Anúncio (Meta)","Google","OLX","Webmotors","Mercado Livre","Site da loja","Site da Suzuki","Instagram (sem anúncio)","Indicação","Passou na loja"];
const CANAIS=[["Meta Ads","Anúncio (Meta)"],["Google Ads","Google"],["OLX","OLX"],["Webmotors","Webmotors"],["Mercado Livre","Mercado Livre"],["Site da loja","Site da loja"],["Instagram (sem anúncio)","Instagram (sem anúncio)"]];
const PAGAMENTOS=["Financiamento","À vista","Consórcio Suzuki","Troca + financiamento","Troca + à vista","Ainda não sabe"];
const CNH=["Tem CNH A","Tirando a CNH A","Sem CNH A","Não perguntado"];
const LEAD_STATUS=["Novo","Em conversa","Qualificado","Virou negócio","Sem interesse"];
const MOTO_STATUS=["Disponível","Reservada","Test ride","Vendida"];
const FIN_STATUS=["Em análise","Aprovado","Aprovado com ressalva","Recusado","Pago à loja"];
const BANCOS=["Santander","BV","Itaú","Bradesco","Pan","Safra","Omni","Outro"];
const CONS_STATUS=["Proposta","Cota vendida","Contemplada","Moto faturada","Desistiu"];
const ENC_STATUS=["Pedido à fábrica","Confirmado pela fábrica","Em trânsito","Chegou na loja","Entregue","Cancelado"];
const TROCA_STATUS=["Avaliar","Proposta feita","Aceita","Recusada"];
const TR_STATUS=["Agendado","Confirmado","Realizado","Não veio","Cancelado"];
const TR_RESULT=["","Virou proposta","Vai pensar","Não gostou da moto"];
const FROTA_TR=["Hayabusa","GSX-S1000GT","GSX-S1000GX","GSX-8S","GSX-8R","V-Strom 1050DE","V-Strom 800DE","V-Strom 650XT"];
const OS_STATUS=["Agendada","Na oficina","Aguardando peça","Em serviço","Pronta","Entregue"];
const SERVICOS=["1ª revisão","Revisão periódica","Garantia","Mecânica geral","Pneus e freios","Instalação de acessório","Diagnóstico eletrônico"];
const REV_STATUS=["A avisar","Avisado","Agendou","Fez a revisão","Não vai fazer aqui"];
const S={leads:[],negocios:[],entregas:[],campanhas:[],instagram:[],estoque:[],financiamentos:[],consorcios:[],trocas:[],encomendas:[],testrides:[],os:[],revisoes:[],config:{},loaded:false,db:null,dbState:"loading",periodo:"90",leadFiltro:"Todos",motoFiltro:"Todas",marcaFiltro:"Todas",motoOrdem:"dias",osFiltro:"abertas"};
const main=document.getElementById("main"),nav=document.getElementById("nav");

/* ---------- utilidades ---------- */
const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const N=v=>{const n=Number(v);return isFinite(n)?n:0};
const brl=v=>N(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0});
const brl2=v=>N(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL",minimumFractionDigits:2,maximumFractionDigits:2});
const brlC=v=>{v=N(v);if(Math.abs(v)>=1e6)return "R$ "+(v/1e6).toLocaleString("pt-BR",{maximumFractionDigits:2})+" mi";if(Math.abs(v)>=1e5)return "R$ "+(v/1e3).toLocaleString("pt-BR",{maximumFractionDigits:0})+" mil";return brl(v)};
const int=v=>Math.round(N(v)).toLocaleString("pt-BR");
const km=v=>N(v)?int(v)+" km":"0 km";
const pct=(v,d=1)=>(N(v)*100).toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d})+"%";
const MESES=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const SEMANA=["dom","seg","ter","qua","qui","sex","sáb"];
const dt=iso=>{if(!iso)return "—";const d=new Date(iso);if(isNaN(d))return "—";return d.getDate()+" "+MESES[d.getMonth()]};
const dtFull=iso=>{if(!iso)return "—";const d=new Date(iso);if(isNaN(d))return "—";return d.toLocaleDateString("pt-BR")};
const hora=iso=>{const d=new Date(iso);return isNaN(d)?"":String(d.getHours()).padStart(2,"0")+"h"+(d.getMinutes()?String(d.getMinutes()).padStart(2,"0"):"")};
const diaSemana=iso=>{const d=new Date(iso);if(isNaN(d))return "—";const h=new Date();h.setHours(0,0,0,0);const x=new Date(d);x.setHours(0,0,0,0);const df=Math.round((x-h)/864e5);
  if(df===0)return "Hoje";if(df===1)return "Amanhã";if(df===-1)return "Ontem";return SEMANA[d.getDay()]+", "+d.getDate()+" "+MESES[d.getMonth()]};
const daysAgo=iso=>{const d=new Date(iso);return isNaN(d)?Infinity:(Date.now()-d.getTime())/864e5};
const ago=iso=>{const x=daysAgo(iso);if(!isFinite(x))return "—";if(x<0)return "em "+Math.ceil(-x)+" dia"+(Math.ceil(-x)===1?"":"s");if(x<1/24)return "agora";if(x<1)return "há "+Math.round(x*24)+" h";if(x<2)return "ontem";return "há "+Math.floor(x)+" dias"};
const ehHoje=iso=>{const d=new Date(iso);const h=new Date();return !isNaN(d)&&d.toDateString()===h.toDateString()};
const inPeriod=iso=>S.periodo==="tudo"?true:daysAgo(iso)<=Number(S.periodo);
const mesKey=iso=>{const d=new Date(iso);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const mesNome=k=>{const [y,m]=String(k).split("-");return (MESES[Number(m)-1]||"?")+"/"+String(y).slice(2)};
const mesInPeriod=k=>{if(S.periodo==="tudo")return true;const [y,m]=String(k).split("-").map(Number);const end=new Date(y,m,0);return daysAgo(end.toISOString())<=Number(S.periodo)};
const etapaNome=k=>(ETAPAS.find(e=>e[0]===k)||[k,k])[1];
const faseNome=k=>(FASES.find(f=>f[0]===k)||[k,k])[1];
const motoNome=c=>c?(c.marca+" "+(c.nome||c.modelo)).trim():"";
const motoAno=c=>c?motoNome(c)+" "+String(c.ano||"").split("/").pop():"";
const TAXA_MES=1; /* custo do dinheiro parado: 1% ao mês do preço (exemplo; trocar pela taxa do plano de estoque da loja) */
const custoDia=c=>N(c.custo||c.preco)*TAXA_MES/100/30;
const lucroMoto=c=>N(c.custo)?N(c.preco)-N(c.custo)-N(c.gastos):null;
const pFipe=c=>N(c.fipe)?N(c.preco)/N(c.fipe):null;
const MOTIVOS=["Parcela não coube","Ficha recusada","Comprou em outra concessionária","Avaliação da usada baixa","Cor ou versão sem prazo","Ainda sem CNH","Não respondeu mais"];
const minResp=l=>l.respondidoEm?Math.max(0,(new Date(l.respondidoEm)-new Date(l.criadoEm))/6e4):null;
const fmtMin=m=>m==null?"—":m<60?Math.round(m)+" min":m<1440?(m/60).toLocaleString("pt-BR",{maximumFractionDigits:1})+" h":Math.round(m/1440)+" dias";
const diasParado=c=>Math.max(0,Math.floor(daysAgo(c.entradaEm)));
const waLink=(tel,msg)=>{const n=String(tel||"").replace(/\D/g,"");if(!n)return "";return "https://wa.me/"+(n.length<=11?"55"+n:n)+(msg?"?text="+encodeURIComponent(msg):"")};
const pNome=n=>String(n||"").split(" ")[0];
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
  if(cpl<=25)return {nivel:"good",rot:"Deu bom",txt:"Cada contato custou "+brl2(cpl)+". Bom para concessionária de motos."};
  if(cpl<=50)return {nivel:"mid",rot:"Na média",txt:"Cada contato custou "+brl2(cpl)+". Dá para melhorar."};
  return {nivel:"bad",rot:"Caro",txt:"Cada contato custou "+brl2(cpl)+". Está caro."};
}
function nivelDias(d){return d>180?"bad":d>60?"mid":"good"}

/* ---------- navegação ---------- */
function curView(){const h=(location.hash||"").slice(1);return VIEWS.some(v=>v[0]===h)?h:"inicio"}
function renderNav(){
  const c=curView();
  const badge={leads:S.leads.filter(l=>l.status==="Novo").length,financiamentos:S.financiamentos.filter(f=>f.status==="Em análise").length,consorcio:S.consorcios.filter(x=>x.status==="Contemplada").length,testrides:S.testrides.filter(t=>["Agendado","Confirmado"].includes(t.status)&&daysAgo(t.quando)<=0&&daysAgo(t.quando)>-7).length,entregas:S.entregas.filter(p=>p.fase!=="entregue").length,oficina:S.os.filter(o=>o.status!=="Entregue").length,revisoes:S.revisoes.filter(r=>r.status==="A avisar"&&daysAgo(r.venceEm)>-30).length,encomendas:S.encomendas.filter(x=>!["Entregue","Cancelado"].includes(x.status)).length};
  nav.innerHTML=GRUPOS.map(([g,items])=>'<div class="grp">'+esc(g)+'</div>'+items.map(([k,l])=>'<a href="#'+k+'" class="'+(k===c?"on":"")+'"'+(k===c?' aria-current="page"':"")+'>'+svg(k)+'<span>'+esc(l)+'</span>'+(badge[k]?'<span class="badge">'+badge[k]+'</span>':"")+'</a>').join("")).join("");
  const v=VIEWS.find(x=>x[0]===c);document.getElementById("crumb").innerHTML=esc(v[2])+' / <b>'+esc(v[1])+'</b>';
}
window.addEventListener("hashchange",()=>{document.getElementById("app").classList.remove("open");renderNav();render();window.scrollTo(0,0)});

function head(eyebrow,title,sub,actions){
  return '<div class="top"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+esc(title)+'</h1>'+(sub?'<p class="sub">'+esc(sub)+'</p>':"")+'</div><div class="controls">'+(actions||"")+'</div></div>';
}
function alertas(){
  const al=[];
  S.leads.filter(l=>l.status==="Novo"&&daysAgo(l.criadoEm)>.5).forEach(l=>al.push(["bad",esc(l.nome)+" chamou no WhatsApp "+esc(ago(l.criadoEm))+(l.moto?" querendo "+esc(l.moto):"")+" e ainda não foi atendido.","leads"]));
  S.testrides.filter(t=>t.status==="Agendado"&&daysAgo(t.quando)<0&&daysAgo(t.quando)>-2).forEach(t=>al.push(["mid","Test ride de "+esc(t.cliente)+" na "+esc(t.moto)+" ("+esc(diaSemana(t.quando).toLowerCase())+" "+esc(hora(t.quando))+") ainda não foi confirmado.","testrides"]));
  S.testrides.filter(t=>t.status==="Realizado"&&!t.resultado).forEach(t=>al.push(["mid",esc(t.cliente)+" fez test ride na "+esc(t.moto)+" e ninguém anotou o resultado. Vale ligar hoje.","testrides"]));
  S.consorcios.filter(x=>x.status==="Contemplada"&&daysAgo(x.contempladaEm)>5).forEach(x=>al.push(["bad","Cota de "+esc(x.cliente)+" foi contemplada "+esc(ago(x.contempladaEm))+" e a moto ainda não foi faturada.","consorcio"]));
  S.financiamentos.filter(f=>f.status==="Em análise"&&daysAgo(f.enviadoEm)>2).forEach(f=>al.push(["mid","Ficha de "+esc(f.cliente)+" no "+esc(f.banco)+" está em análise "+esc(ago(f.enviadoEm))+". Vale cobrar o banco.","financiamentos"]));
  S.negocios.filter(n=>n.etapa==="proposta"&&daysAgo(n.atualizadoEm)>3).forEach(n=>al.push(["mid","Proposta de "+esc(n.cliente)+" ("+brl(n.valor)+") sem retorno "+esc(ago(n.atualizadoEm))+". Vale ligar.","vendas"]));
  S.os.filter(o=>o.status==="Pronta"&&daysAgo(o.prontaEm)>1).forEach(o=>al.push(["mid","A "+esc(o.moto)+" de "+esc(o.cliente)+" está pronta "+esc(ago(o.prontaEm))+" e não foi retirada.","oficina"]));
  S.os.filter(o=>o.status==="Aguardando peça"&&daysAgo(o.entradaEm)>5).forEach(o=>al.push(["bad","OS de "+esc(o.cliente)+" parada esperando peça ("+esc(o.peca||"peça")+") "+esc(ago(o.entradaEm))+".","oficina"]));
  const rv=S.revisoes.filter(r=>r.status==="A avisar"&&daysAgo(r.venceEm)>-30);
  if(rv.length)al.push(["mid",rv.length+(rv.length===1?" cliente tem revisão":" clientes têm revisão")+" vencendo em até 30 dias e ainda não foi avisado.","revisoes"]);
  const z=S.estoque.filter(c=>c.status==="Disponível"&&c.zero&&diasParado(c)>180);
  if(z.length)al.push(["bad",z.length+" motos 0 km estão anunciadas há mais de 180 dias ("+brl(z.reduce((a,c)=>a+N(c.preco),0))+" parados).","estoque"]);
  const semFoto=S.estoque.filter(c=>c.status!=="Vendida"&&!c.capa);
  if(semFoto.length)al.push(["mid",semFoto.length+(semFoto.length===1?" anúncio está":" anúncios estão")+" sem foto. Sem foto, quase ninguém chama.","estoque"]);
  S.encomendas.filter(x=>!["Entregue","Cancelado","Chegou na loja"].includes(x.status)&&x.previsao&&daysAgo(x.previsao)>0).forEach(x=>al.push(["bad","Encomenda de "+esc(x.cliente)+" ("+esc(x.moto)+") passou da previsão de chegada.","encomendas"]));
  S.entregas.filter(p=>p.fase!=="entregue"&&p.previsaoEntrega&&daysAgo(p.previsaoEntrega)>0).forEach(p=>al.push(["bad","Entrega de "+esc(p.cliente)+" ("+esc(p.moto)+") passou da data prevista.","entregas"]));
  return al;
}
function renderTop(){
  const al=alertas(),c=document.getElementById("sinoCnt");c.hidden=!al.length;c.textContent=al.length;
  document.getElementById("sinoPop").innerHTML='<div class="pop-h"><b>Avisos</b><span class="faint">'+al.length+' pendente'+(al.length===1?"":"s")+'</span></div>'+(al.length?'<ul>'+al.map(([n,t,v])=>'<li><a href="#'+v+'"><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+'</span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:16px">Nada pendente.</p>');
  const sel=document.getElementById("periodo");
  sel.innerHTML=[["30","Últimos 30 dias"],["90","Últimos 90 dias"],["tudo","Todo o histórico"]].map(([v,l])=>'<option value="'+v+'"'+(S.periodo===v?" selected":"")+'>'+l+'</option>').join("");
}
function exemploBanner(extra){
  const tem=[...S.leads,...S.negocios,...S.entregas,...S.campanhas,...S.financiamentos,...S.consorcios,...S.trocas,...S.encomendas,...S.testrides,...S.os,...S.revisoes].some(x=>x.exemplo);
  return tem?'<div class="banner"><b>Dados de exemplo.</b><span>'+(extra||"Clientes e números abaixo são ilustrativos. Eles serão trocados pelos dados reais quando o WhatsApp, o Meta e o sistema da oficina forem conectados.")+'</span></div>':"";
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
    s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+Math.max(h,1)+'" rx="3" fill="'+(last?"var(--bronze)":"color-mix(in srgb,var(--bronze) 30%,var(--surface-2))")+'"/>';
    s+='<text x="'+(x+w/2)+'" y="'+(y-6)+'" text-anchor="middle" style="font-weight:600;fill:var(--ink)">'+esc(fmt(it.v))+'</text>';
    s+='<text x="'+(x+w/2)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(it.l)+'</text>'});
  return '<div class="chart">'+s+'</svg></div>';
}
function kpi(l,v,h,cls){return '<div class="kpi '+(cls||"")+'"><span class="l">'+esc(l)+'</span><span class="v">'+esc(v)+'</span><span class="h">'+esc(h)+'</span></div>'}
function barras(rows,cor){const mx=Math.max(1,...rows.map(r=>r[1]));return '<div class="funnel">'+rows.map(([l,v,c])=>'<div class="row"><span>'+esc(l)+'</span><div class="bar"><span style="width:'+(v/mx*100)+'%'+(c||cor?';background:var(--'+(c||cor)+')':"")+'"></span></div><b class="num" style="text-align:right">'+int(v)+'</b></div>').join("")+'</div>'}
const iniciais=n=>String(n||"?").trim().split(/\s+/).slice(0,2).map(p=>p[0]||"").join("").toUpperCase()||"?";
const thumb=c=>{const u=c&&safeImg(c.capa);return u?'<img src="'+esc(u)+'" alt="" loading="lazy">':'<img alt="">'};

/* ---------- visões ---------- */
function agendaHoje(){
  const it=[];
  S.testrides.filter(t=>["Agendado","Confirmado"].includes(t.status)&&ehHoje(t.quando)).forEach(t=>it.push([t.quando,"Test ride",esc(t.cliente)+" · "+esc(t.moto),"testrides"]));
  S.entregas.filter(p=>p.fase==="tecnica"&&ehHoje(p.previsaoEntrega)).forEach(p=>it.push([p.previsaoEntrega,"Entrega técnica",esc(p.cliente)+" · "+esc(p.moto),"entregas"]));
  S.os.filter(o=>o.status==="Agendada"&&ehHoje(o.previsao)).forEach(o=>it.push([o.previsao,"Oficina",esc(o.cliente)+" · "+esc(o.servico)+" · "+esc(o.moto),"oficina"]));
  S.os.filter(o=>o.status==="Pronta").forEach(o=>it.push([o.prontaEm,"Retirada",esc(o.cliente)+" vem buscar a "+esc(o.moto),"oficina"]));
  return it.sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
}
function vInicio(){
  const leads=S.leads.filter(l=>inPeriod(l.criadoEm));
  const vend=S.negocios.filter(n=>n.etapa==="fechado"&&inPeriod(n.fechadoEm));
  const camp=S.campanhas.filter(c=>mesInPeriod(c.mes));
  const inv=camp.reduce((a,c)=>a+N(c.investimento),0),lAds=camp.filter(c=>c.plataforma!=="Instagram (sem anúncio)").reduce((a,c)=>a+N(c.leads),0);
  const fat=vend.reduce((a,n)=>a+N(n.valor),0);
  const disp=S.estoque.filter(c=>c.status!=="Vendida");
  const valEst=disp.reduce((a,c)=>a+N(c.preco),0);
  const negs=S.negocios.filter(n=>inPeriod(n.criadoEm));
  const visit=negs.filter(n=>["testride","proposta","ficha","fechado"].includes(n.etapa)||n.chegouVisita).length;
  const funil=[["Contatos",leads.length+negs.filter(n=>!n.leadId).length],["Viraram negócio",negs.length],["Test ride ou visita",visit],["Compraram",negs.filter(n=>n.etapa==="fechado").length]];
  const fmax=Math.max(funil[0][1],1);
  const al=alertas(),ag=agendaHoje();
  const trs=S.testrides.filter(t=>t.status==="Realizado"&&inPeriod(t.quando));
  const ofic=S.os.filter(o=>!["Entregue","Agendada"].includes(o.status));
  const porOrigem={};leads.forEach(l=>{const k=l.origem||"—";porOrigem[k]=(porOrigem[k]||0)+1});
  const vMes={};S.negocios.filter(n=>n.etapa==="fechado").forEach(n=>{const k=mesKey(n.fechadoEm);vMes[k]=(vMes[k]||0)+1});
  const parados=disp.filter(c=>c.status==="Disponível").sort((a,b)=>diasParado(b)-diasParado(a)).slice(0,5);
  return head("Visão geral","Como está a Aliquantum","O que entrou, o que foi vendido, o que tem na agenda e o que precisa de atenção hoje.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Contatos novos",int(leads.length),"pessoas que chamaram")
   +kpi("Motos vendidas",int(vend.length),brl(fat)+" em vendas")
   +kpi("Tempo de resposta",(()=>{const rs=leads.map(minResp).filter(x=>x!=null);return fmtMin(rs.length?rs.reduce((a,b)=>a+b,0)/rs.length:null)})(),"média para responder no WhatsApp")
   +kpi("Test rides feitos",int(trs.length),trs.length?pct(trs.filter(t=>t.resultado==="Virou proposta").length/trs.length,0)+" viraram proposta":"no período")
   +kpi("Na oficina agora",int(ofic.length)+" motos",int(S.os.filter(o=>o.status==="Pronta").length)+" prontas para retirar")
   +kpi("Estoque",int(disp.length)+" veículos",brlC(valEst)+" pelo preço de venda","accent")
   +'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Precisa de atenção</h2><p>'+al.length+(al.length===1?" item":" itens")+'</p></div>'
   +(al.length?'<ul class="alerts">'+al.slice(0,7).map(([n,t,v])=>'<li><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><a href="#'+v+'">'+t+'</a></li>').join("")+'</ul>':'<div class="empty">Tudo em dia.</div>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Agenda de hoje</h2><p>'+esc(diaSemana(new Date().toISOString())+", "+dt(new Date().toISOString()))+'</p></div>'
   +(ag.length?'<ul class="agenda">'+ag.map(([q,tipo,t,v])=>'<li><span class="hr num">'+(tipo==="Retirada"?"—":esc(hora(q)))+'</span><span><b>'+esc(tipo)+'</b><br>'+'<a href="#'+v+'">'+t+'</a></span></li>').join("")+'</ul>':'<div class="empty">Nada marcado para hoje.</div>')
   +'</section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Do contato à venda</h2><p>no período escolhido</p></div><div class="funnel">'
   +funil.map(([l,v])=>'<div class="row"><span>'+l+'</span><div class="bar"><span style="width:'+(v/fmax*100)+'%"></span></div><b class="num" style="text-align:right">'+int(v)+'</b></div>').join("")
   +'</div><p class="faint">'+(funil[0][1]?"De cada 100 contatos, "+Math.round(funil[3][1]/funil[0][1]*100)+" compraram. Investido em anúncios: "+brl(inv)+(lAds?" ("+brl2(inv/lAds)+" por contato).":"."):"")+'</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>De onde vêm os contatos</h2><p>no período</p></div>'+barChart(Object.entries(porOrigem).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>({l:k.replace("Anúncio (Meta)","Meta").replace("Instagram (sem anúncio)","Instagram").replace("Passou na loja","Loja").replace("Mercado Livre","M. Livre").replace("Site da loja","Site").replace("Site da Suzuki","Suzuki"),v})),int,true)+'</section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Motos vendidas por mês</h2><p>todas as origens</p></div>'+barChart(Object.keys(vMes).sort().slice(-6).map(k=>({l:mesNome(k),v:vMes[k]})),int)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Anunciadas há mais tempo</h2><a class="btn sm" href="#estoque">Ver estoque</a></div>'
   +(parados.length?'<div class="tablewrap"><table><thead><tr><th>Moto</th><th class="r">Preço</th><th class="r">No site há</th></tr></thead><tbody>'
     +parados.map(c=>{const d=diasParado(c);return '<tr><td><div class="mini">'+thumb(c)+'<div><b>'+esc(motoNome(c))+'</b><div class="faint">'+esc(c.ano)+' · '+(c.zero?"0 km":esc(km(c.km)))+'</div></div></div></td><td class="r">'+brl(c.preco)+'</td><td class="r"><span class="chip '+nivelDias(d)+'">'+d+' dias</span></td></tr>'}).join("")
     +'</tbody></table></div>':'<div class="empty">Nenhuma moto disponível.</div>')
   +'</section></div>';
}

function vEstoque(){
  const todos=S.estoque;
  const COND=[["Todas",()=>true],["0 km",c=>c.tipo==="Moto"&&c.zero],["Seminovas",c=>c.tipo==="Moto"&&!c.zero],["Carros",c=>c.tipo==="Carro"],["Vendidas",c=>c.status==="Vendida"]];
  const MARCAS=["Todas","Suzuki","Zontes","Haojue","Outras"];
  const okMarca=c=>S.marcaFiltro==="Todas"||(S.marcaFiltro==="Outras"?!["Suzuki","Zontes","Haojue"].includes(c.marca):c.marca===S.marcaFiltro);
  const fCond=(COND.find(x=>x[0]===S.motoFiltro)||COND[0])[1];
  const base=todos.filter(c=>S.motoFiltro==="Vendidas"?true:c.status!=="Vendida");
  let cs=base.filter(c=>fCond(c)&&okMarca(c));
  const ord={dias:(a,b)=>diasParado(b)-diasParado(a),preco:(a,b)=>N(a.preco)-N(b.preco),precoDesc:(a,b)=>N(b.preco)-N(a.preco),fipe:(a,b)=>(pFipe(b)||0)-(pFipe(a)||0)}[S.motoOrdem]||(()=>0);cs.sort(ord);
  const disp=todos.filter(c=>c.status!=="Vendida");
  const motos=disp.filter(c=>c.tipo==="Moto");
  const val=disp.reduce((a,c)=>a+N(c.preco),0);
  const custoMes=disp.reduce((a,c)=>a+custoDia(c)*30,0);
  const faixas=[["Até 60 dias",c=>diasParado(c)<=60,"good"],["61 a 180 dias",c=>diasParado(c)>60&&diasParado(c)<=180,"mid"],["Mais de 180 dias",c=>diasParado(c)>180,"bad"]].map(([l,f,n])=>[l,disp.filter(f).length,n]);
  const medDias=disp.length?disp.reduce((a,c)=>a+diasParado(c),0)/disp.length:0;
  const z180=disp.filter(c=>c.zero&&diasParado(c)>180);
  const semi=disp.filter(c=>!c.zero&&N(c.custo));const lucroSemi=semi.reduce((a,c)=>a+lucroMoto(c),0);
  const atual=S.config.estoqueAtualizado;
  const cnt=k=>base.filter(c=>(COND.find(x=>x[0]===k)||COND[0])[1](c)&&okMarca(c)).length;
  const ach=S.config.achados||[];
  return head("Estoque","Motos em estoque","Cada moto com preço, há quantos dias está anunciada e o preço comparado à FIPE. Mude a situação no próprio cartão.",'<select data-act="ordemMoto" aria-label="Ordenar">'+[["dias","Mais tempo anunciada"],["preco","Menor preço"],["precoDesc","Maior preço"],["fipe","Mais acima da FIPE"]].map(([v,l])=>'<option value="'+v+'"'+(S.motoOrdem===v?" selected":"")+'>'+l+'</option>').join("")+'</select><button class="btn pri" data-act="novaMoto">Cadastrar moto</button>')
   +stateMsg()
   +(atual?'<p class="faint" style="margin-top:-8px">Motos, preços, FIPE e fotos são os anúncios reais de aliquantum.com.br (sistema Autoconf), lidos em '+esc(dtFull(atual))+'. Os dias contam da data em que o anúncio foi publicado. Custo e margem são de exemplo.</p>':"")
   +'<div class="kpis">'+kpi("No estoque",int(motos.length)+" motos",int(motos.filter(c=>c.zero).length)+" 0 km · "+int(motos.filter(c=>!c.zero).length)+" seminovas · "+int(disp.length-motos.length)+" carros")+kpi("Valor em estoque",brlC(val),brl(val)+" pelo preço de venda")+kpi("Tempo médio anunciada",Math.round(medDias)+" dias","meta: girar 0 km em até 90 dias")+kpi("Custo do dinheiro parado",brl(custoMes),"por mês, a 1% ao mês sobre o valor (exemplo)")+kpi("Lucro previsto nas seminovas",semi.length?brlC(lucroSemi):"—",semi.length?"já tirando preparo (exemplo)":"cadastre custo e gastos")+kpi("0 km há +180 dias",int(z180.length),brl(z180.reduce((a,c)=>a+N(c.preco),0))+" parados","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Idade do estoque</h2><p>acima de 180 dias, faça ação ou mude o preço</p></div>'+barras(faixas)+'</section>'
   +(ach.length?'<section class="panel"><div class="panel-h"><h2>O que achamos nos anúncios</h2><p>leitura de '+esc(dtFull(atual))+'</p></div><ul class="alerts">'+ach.map(t=>'<li><i style="background:var(--mid)"></i><span>'+esc(t)+'</span></li>').join("")+'</ul></section>':"")+'</div>'
   +'<div class="filters"><div class="chips-filter">'+COND.map(([f])=>'<button data-act="filtroMoto" data-v="'+esc(f)+'" class="'+(S.motoFiltro===f?"on":"")+'">'+esc(f)+' · '+cnt(f)+'</button>').join("")+'</div>'
   +'<select data-act="marcaMoto" aria-label="Marca">'+MARCAS.map(m=>'<option'+(S.marcaFiltro===m?" selected":"")+'>'+m+'</option>').join("")+'</select></div>'
   +(cs.length?'<div class="cars">'+cs.map(c=>{const d=diasParado(c);const u=safeImg(c.capa);const st=c.status==="Disponível"?"good":c.status==="Vendida"?"neutral":"mid";
     const pf=pFipe(c);
     return '<article class="car"><div class="ph">'+(u?'<img src="'+esc(u)+'" alt="'+esc(motoNome(c))+'" loading="lazy">':'<div class="sem">Anúncio sem foto.<br>Fotografe antes de divulgar.</div>')
      +'<span class="chip '+st+'">'+esc(c.status)+'</span>'+(c.status!=="Vendida"?'<span class="dias '+nivelDias(d)+'">'+d+(d===1?" dia":" dias")+'</span>':"")+'</div>'
      +'<div class="bd"><div class="vs">'+esc(c.marca)+(c.tipo==="Carro"?" · carro da troca":"")+'</div><div class="nm">'+esc(c.nome||c.modelo)+'</div>'
      +'<div class="sp"><span class="tag">'+esc(c.ano)+'</span><span class="tag '+(c.zero?"zero":"")+'">'+(c.zero?"0 km":esc(km(c.km)))+'</span>'+(c.cor?'<span class="tag">'+esc(c.cor)+'</span>':"")+'</div>'
      +'<div class="pr"><b>'+brl(c.preco)+'</b>'+(pf?'<span class="chip '+(pf>1.05?"bad":pf<.95?"good":"neutral")+'">'+pct(pf,0)+' da FIPE</span>':'<span class="faint">sem FIPE</span>')+'</div>'
      +'<div class="ft"><select data-act="statusMoto" data-id="'+esc(c.id)+'" aria-label="Situação da moto">'+MOTO_STATUS.map(s=>'<option'+(s===c.status?" selected":"")+'>'+s+'</option>').join("")+'</select><button class="btn sm" data-act="editarMoto" data-id="'+esc(c.id)+'">Editar</button></div></div></article>'}).join("")+'</div>'
    :'<div class="empty">Nenhuma moto neste filtro.</div>');
}

function vEncomendas(){
  const ord=k=>ENC_STATUS.indexOf(k);
  const xs=S.encomendas.slice().sort((a,b)=>ord(a.status)-ord(b.status)||String(a.previsao).localeCompare(String(b.previsao)));
  const ab=S.encomendas.filter(x=>!["Entregue","Cancelado"].includes(x.status));
  return head("Encomendas","Encomendas de fábrica","Quando a cor ou a versão não está no pátio, a loja pede à Suzuki. Cada pedido fica aqui, com sinal e previsão, até a moto chegar.",'<button class="btn pri" data-act="novaEncomenda">Nova encomenda</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Em aberto",int(ab.length),"pedidos à fábrica")+kpi("Sinais recebidos",brl(ab.reduce((a,x)=>a+N(x.sinal),0)),"dos pedidos em aberto")+kpi("Atrasadas",int(ab.filter(x=>x.previsao&&daysAgo(x.previsao)>0&&x.status!=="Chegou na loja").length),"passaram da previsão")+kpi("Chegaram na loja",int(S.encomendas.filter(x=>x.status==="Chegou na loja").length),"avisar o cliente e faturar","accent")+'</div>'
   +(xs.length?'<div class="leadlist">'+xs.map(x=>{const st=x.status==="Entregue"?"good":x.status==="Cancelado"?"neutral":x.status==="Chegou na loja"?"good":(x.previsao&&daysAgo(x.previsao)>0?"bad":"mid");
     return '<article class="lead"><div><div class="who"><b>'+esc(x.cliente)+'</b><span class="chip '+st+'">'+esc(x.status)+'</span></div>'
      +'<div class="faint"><b>'+esc(x.moto)+'</b>'+(x.cor?' · '+esc(x.cor):"")+(N(x.sinal)?' · sinal '+brl(x.sinal):"")+' · pedida '+esc(dt(x.pedidoEm))+' · previsão <b>'+esc(dtFull(x.previsao))+'</b></div></div>'
      +'<div class="acts"><select data-act="statusEnc" data-id="'+esc(x.id)+'" aria-label="Situação da encomenda">'+ENC_STATUS.map(s=>'<option'+(s===x.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
      +(x.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(x.telefone,"Oi, "+pNome(x.cliente)+"! Aqui é da Aliquantum Suzuki. Novidade sobre a sua "+x.moto+": "))+'">WhatsApp</a>':"")
      +'<button class="btn sm" data-act="editarEncomenda" data-id="'+esc(x.id)+'">Editar</button></div>'
      +(x.obs?'<div class="ia"><b>Anotação:</b> '+esc(x.obs)+'</div>':"")+'</article>'}).join("")+'</div>'
    :'<div class="empty">Nenhuma encomenda ainda.</div>');
}

function vLeads(){
  const filtros=["Todos",...LEAD_STATUS];
  let ls=S.leads.slice().sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
  if(S.leadFiltro!=="Todos")ls=ls.filter(l=>l.status===S.leadFiltro);
  const cont=k=>k==="Todos"?S.leads.length:S.leads.filter(l=>l.status===k).length;
  return head("Leads do WhatsApp","Quem chamou a Aliquantum","Cada pessoa que mandou mensagem, com a moto que quer, como pretende pagar, se tem usada na troca e se já tem CNH A.",'<button class="btn pri" data-act="novoLead">Adicionar contato</button>')
   +stateMsg()+exemploBanner()
   +(()=>{const per=S.leads.filter(l=>inPeriod(l.criadoEm));const rs=per.map(minResp).filter(x=>x!=null);const med=rs.length?rs.reduce((a,b)=>a+b,0)/rs.length:null;const r5=rs.filter(x=>x<=5).length;
      return '<div class="kpis">'+kpi("Contatos no período",int(per.length),int(per.filter(l=>l.status==="Novo").length)+" esperando resposta")+kpi("Tempo médio de resposta",fmtMin(med),"do primeiro oi até a resposta")+kpi("Respondidos em até 5 min",rs.length?pct(r5/rs.length,0):"—","quem responde rápido vende mais")+kpi("Querem consórcio",int(per.filter(l=>l.pagamento==="Consórcio Suzuki").length),"dos contatos do período")+kpi("Viraram negócio",per.length?pct(per.filter(l=>l.status==="Virou negócio").length/per.length,0):"—","dos contatos do período","accent")+'</div>'})()
   +'<div class="chips-filter">'+filtros.map(f=>'<button data-act="filtroLead" data-v="'+esc(f)+'" class="'+(S.leadFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(l=>{
      const st=l.status==="Novo"?"bad":l.status==="Virou negócio"?"good":l.status==="Sem interesse"?"neutral":"mid";
      return '<article class="lead"><div><div class="who"><b>'+esc(l.nome)+'</b><span class="chip '+st+'">'+esc(l.status)+'</span>'+(l.cnh&&l.cnh!=="Não perguntado"?'<span class="tag">'+esc(l.cnh)+'</span>':"")+'</div>'
       +'<div class="faint">'+esc(l.telefone)+' · quer <b>'+esc(l.moto||"moto não informada")+'</b> · '+esc(l.pagamento||"pagamento não informado")+(l.troca?' · troca: '+esc(l.troca):"")+' · veio de <b>'+esc(l.origem||"—")+'</b>'+(l.campanha?' ('+esc(l.campanha)+')':"")+' · '+esc(ago(l.criadoEm))+(minResp(l)!=null?' · respondido em '+fmtMin(minResp(l)):"")+'</div></div>'
       +'<div class="acts"><select data-act="statusLead" data-id="'+esc(l.id)+'" aria-label="Situação do contato">'+LEAD_STATUS.map(s=>'<option'+(s===l.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
       +(l.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(l.telefone))+'">WhatsApp</a>':"")
       +(!S.testrides.some(t=>t.leadId===l.id)&&l.status!=="Sem interesse"?'<button class="btn sm" data-act="leadParaTR" data-id="'+esc(l.id)+'">Agendar test ride</button>':"")
       +(l.troca&&!S.trocas.some(t=>t.leadId===l.id)?'<button class="btn sm" data-act="leadParaTroca" data-id="'+esc(l.id)+'">Avaliar usada</button>':"")
       +(l.status!=="Virou negócio"?'<button class="btn sm" data-act="leadParaNegocio" data-id="'+esc(l.id)+'">Criar negócio</button>':"")+'</div>'
       +(l.resumoIA?'<div class="ia"><b>Resumo do atendente:</b> '+esc(l.resumoIA)+'</div>':"")+'</article>'}).join("")+'</div>'
     :'<div class="empty">Nenhum contato aqui ainda. Quando o atendente do WhatsApp estiver ligado, cada conversa nova aparece nesta lista sozinha.</div>');
}

function vVendas(){
  const cols=ETAPAS.map(([k,l])=>{const it=S.negocios.filter(n=>n.etapa===k).sort((a,b)=>String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)));return {k,l,it,tot:it.reduce((a,n)=>a+N(n.valor),0)}});
  const aberto=S.negocios.filter(n=>!["fechado","perdido"].includes(n.etapa));
  const totAberto=aberto.reduce((a,n)=>a+N(n.valor),0);
  const vendMes=S.negocios.filter(n=>n.etapa==="fechado"&&mesKey(n.fechadoEm)===mesKey(new Date().toISOString()));
  return head("Funil de vendas","Negócios em andamento","Cada cliente, da primeira conversa até a moto entregue. Arraste o cartão ou mude a etapa nele.",'<button class="btn pri" data-act="novoNegocio">Novo negócio</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Em negociação",int(aberto.length),brl(totAberto)+" em motos")+kpi("Ficha ou consórcio",int(cols[3].it.length),brl(cols[3].tot))+kpi("Vendidas no mês",int(vendMes.length),brl(vendMes.reduce((a,n)=>a+N(n.valor),0)),"accent")+'</div>'
   +'<div class="board">'+cols.map(c=>'<div class="col" data-col="'+c.k+'"><div class="col-h"><b>'+esc(c.l)+' · '+c.it.length+'</b><span class="num">'+brl(c.tot)+'</span></div>'
     +(c.it.length?c.it.map(n=>{const temEnt=S.entregas.some(p=>p.negocioId===n.id);return '<div class="card" draggable="true" data-neg="'+esc(n.id)+'" title="Clique para editar"><span class="t">'+esc(n.cliente)+'</span><span class="carro">'+esc(n.moto||"moto a definir")+'</span>'
       +(n.pagamento?'<span class="faint">'+esc(n.pagamento)+(n.troca?' · troca: '+esc(n.troca):"")+'</span>':"")
       +'<div class="meta"><b class="num">'+brl(n.valor)+'</b><span class="tag">'+esc(n.origem||"—")+'</span></div>'
       +(n.etapa==="perdido"&&n.motivoPerda?'<span class="chip bad" style="align-self:flex-start">'+esc(n.motivoPerda)+'</span>':"")
       +'<div class="meta"><span class="faint">'+(n.etapa==="fechado"?"vendeu "+esc(dt(n.fechadoEm)):"mexido "+esc(ago(n.atualizadoEm)))+'</span>'
       +'<select data-act="etapaNeg" data-id="'+esc(n.id)+'" aria-label="Mudar etapa">'+ETAPAS.map(([k,l])=>'<option value="'+k+'"'+(k===n.etapa?" selected":"")+'>'+l+'</option>').join("")+'</select></div>'
       +(n.etapa==="ficha"&&!S.financiamentos.some(f=>f.negocioId===n.id)&&!S.consorcios.some(f=>f.negocioId===n.id)?(n.pagamento==="Consórcio Suzuki"?'<button class="btn sm" data-act="negParaCons" data-id="'+esc(n.id)+'">Lançar cota</button>':'<button class="btn sm" data-act="negParaFicha" data-id="'+esc(n.id)+'">Lançar ficha</button>'):"")
       +(n.etapa==="fechado"&&!temEnt?'<button class="btn sm" data-act="abrirEntrega" data-id="'+esc(n.id)+'">Abrir entrega</button>':"")+'</div>'}).join(""):'<p class="faint" style="padding:4px">Vazio</p>')
     +'</div>').join("")+'</div>'
   +(()=>{const ps=S.negocios.filter(n=>n.etapa==="perdido"&&inPeriod(n.atualizadoEm));if(!ps.length)return "";const m={};ps.forEach(n=>{const k=n.motivoPerda||"Sem motivo anotado";m[k]=(m[k]||0)+1});
      return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2><p>'+ps.length+' negócio'+(ps.length===1?"":"s")+' perdido'+(ps.length===1?"":"s")+' no período</p></div>'+barras(Object.entries(m).sort((a,b)=>b[1]-a[1]),"bad")+'</section>'})();
}

function vTestrides(){
  const ts=S.testrides.slice().sort((a,b)=>String(a.quando).localeCompare(String(b.quando)));
  const prox=ts.filter(t=>["Agendado","Confirmado"].includes(t.status)&&daysAgo(t.quando)<.2);
  const passados=ts.filter(t=>!prox.includes(t)).reverse();
  const per=S.testrides.filter(t=>inPeriod(t.quando)&&daysAgo(t.quando)>0);
  const vieram=per.filter(t=>t.status==="Realizado"),faltou=per.filter(t=>t.status==="Não veio");
  const motos={};S.testrides.filter(t=>inPeriod(t.quando)).forEach(t=>motos[t.moto]=(motos[t.moto]||0)+1);
  const linha=t=>{const st=t.status==="Realizado"?"good":t.status==="Confirmado"?"good":t.status==="Agendado"?"mid":t.status==="Não veio"?"bad":"neutral";
    const msg="Oi, "+pNome(t.cliente)+"! Aqui é da Aliquantum Suzuki. Confirmando seu test ride da "+t.moto+" "+diaSemana(t.quando).toLowerCase()+" às "+hora(t.quando)+", na Av. Anhaia Mello, 4385. Traga a CNH categoria A. Se tiver, venha de jaqueta, luva e bota. Posso confirmar?";
    return '<article class="lead tr"><div class="when"><b>'+esc(diaSemana(t.quando))+'</b><span class="num">'+esc(hora(t.quando))+'</span></div><div><div class="who"><b>'+esc(t.cliente)+'</b><span class="chip '+st+'">'+esc(t.status)+'</span>'+(t.resultado?'<span class="chip '+(t.resultado==="Virou proposta"?"good":"neutral")+'">'+esc(t.resultado)+'</span>':"")+'</div>'
     +'<div class="faint"><b>'+esc(t.moto)+'</b> · CNH A: '+(t.cnh==="Sim"?'conferida':'<b class="txt-bad">não conferida</b>')+' · termo: '+(t.termo==="Assinado"?'assinado':'<b class="txt-bad">pendente</b>')+(t.consultor?' · com '+esc(t.consultor):"")+'</div>'+(t.obs?'<div class="faint">'+esc(t.obs)+'</div>':"")+'</div>'
     +'<div class="acts"><select data-act="statusTR" data-id="'+esc(t.id)+'" aria-label="Situação do test ride">'+TR_STATUS.map(s=>'<option'+(s===t.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
     +(t.status==="Realizado"?'<select data-act="resultadoTR" data-id="'+esc(t.id)+'" aria-label="Resultado">'+TR_RESULT.map(s=>'<option value="'+esc(s)+'"'+(s===(t.resultado||"")?" selected":"")+'>'+(s||"Resultado…")+'</option>').join("")+'</select>':"")
     +(t.telefone&&["Agendado","Confirmado"].includes(t.status)?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(t.telefone,msg))+'">Confirmar</a>':"")
     +'<button class="btn sm" data-act="editarTR" data-id="'+esc(t.id)+'">Editar</button></div></article>'};
  return head("Test rides","Agenda de test ride","Quem vai andar em qual moto, com CNH A e termo de responsabilidade conferidos antes de sair. Depois, anote o resultado.",'<button class="btn pri" data-act="novoTR">Agendar test ride</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Próximos 7 dias",int(prox.filter(t=>daysAgo(t.quando)>-7).length),int(prox.filter(t=>t.status==="Agendado").length)+" sem confirmação")+kpi("Comparecimento",(vieram.length+faltou.length)?pct(vieram.length/(vieram.length+faltou.length),0):"—",int(faltou.length)+" não vieram no período")+kpi("Viraram proposta",vieram.length?pct(vieram.filter(t=>t.resultado==="Virou proposta").length/vieram.length,0):"—","dos test rides feitos")+kpi("Moto mais pedida",(Object.entries(motos).sort((a,b)=>b[1]-a[1])[0]||["—"])[0],"no período","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Próximos</h2><p>confirme na véspera pelo WhatsApp</p></div>'+(prox.length?'<div class="leadlist">'+prox.map(linha).join("")+'</div>':'<div class="empty">Nenhum test ride marcado.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Já aconteceram</h2><p>anote o resultado de cada um</p></div>'+(passados.length?'<div class="leadlist">'+passados.slice(0,12).map(linha).join("")+'</div>':'<div class="empty">Nada ainda.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Motos de test ride</h2><p>pedidos por moto no período</p></div>'+(Object.keys(motos).length?barras(Object.entries(motos).sort((a,b)=>b[1]-a[1])):'<div class="empty">Sem pedidos no período.</div>')+'</section>';
}

function vFinanciamentos(){
  const fs=S.financiamentos.slice().sort((a,b)=>String(b.enviadoEm).localeCompare(String(a.enviadoEm)));
  const per=fs.filter(f=>inPeriod(f.enviadoEm));
  const resp=per.filter(f=>f.status!=="Em análise");
  const aprov=resp.filter(f=>["Aprovado","Aprovado com ressalva","Pago à loja"].includes(f.status));
  const valAp=aprov.reduce((a,f)=>a+N(f.financiado),0);
  const porBanco={};resp.forEach(f=>{const b=porBanco[f.banco]=porBanco[f.banco]||{t:0,a:0};b.t++;if(aprov.includes(f))b.a++});
  const sim=S.sim||(S.sim={valor:67500,entrada:20000,prazo:48,taxa:1.89});
  const fin=Math.max(0,N(sim.valor)-N(sim.entrada)),p=parcela(fin,sim.taxa,sim.prazo);
  return head("Financiamento","Fichas nos bancos","Cada ficha enviada, com banco, entrada, parcela e a resposta. Use o simulador para responder rápido no WhatsApp.",'<button class="btn pri" data-act="novaFicha">Lançar ficha</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Fichas enviadas",int(per.length),"no período")+kpi("Aprovação",resp.length?pct(aprov.length/resp.length,0):"—",int(aprov.length)+" de "+int(resp.length)+" respondidas")+kpi("Valor aprovado",brl(valAp),"financiado pelos bancos")+kpi("Esperando banco",int(fs.filter(f=>f.status==="Em análise").length),"fichas em análise","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Simulador de parcela</h2><p>tabela Price, só para conversa</p></div>'
   +'<div class="sim">'+[["valor","Valor da moto (R$)"],["entrada","Entrada (R$)"],["prazo","Parcelas"],["taxa","Taxa ao mês (%)"]].map(([k,l])=>'<label>'+l+'<input data-sim="'+k+'" type="number" inputmode="decimal" step="any" min="0" value="'+esc(sim[k])+'"></label>').join("")+'</div>'
   +'<div class="sim-out" id="simOut">'+simOut(fin,p,sim)+'</div>'
   +'<p class="faint">A taxa real depende do banco e do cadastro do cliente. Confirme sempre com a aprovação da ficha. Para quem não quer juros, ofereça o consórcio.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Fichas</h2><p>mais recentes primeiro</p></div>'
   +(fs.length?'<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Banco</th><th class="r">Moto</th><th class="r">Entrada</th><th class="r">Parcela</th><th>Situação</th><th></th></tr></thead><tbody>'
    +fs.map(f=>{const st=f.status==="Em análise"?"mid":f.status==="Recusado"?"bad":"good";
      return '<tr><td><b>'+esc(f.cliente)+'</b><div class="faint">'+esc(f.moto||"")+' · enviada '+esc(dt(f.enviadoEm))+'</div></td><td>'+esc(f.banco)+'</td><td class="r">'+brl(f.valorMoto)+'</td><td class="r">'+brl(f.entrada)+'</td><td class="r">'+(N(f.parcelas)?int(f.parcelas)+'x '+brl2(f.valorParcela||parcela(f.financiado,f.taxa,f.parcelas)):"—")+'</td><td><select data-act="statusFicha" data-id="'+esc(f.id)+'" aria-label="Situação da ficha">'+FIN_STATUS.map(s=>'<option'+(s===f.status?" selected":"")+'>'+s+'</option>').join("")+'</select><div style="margin-top:4px"><span class="chip '+st+'">'+esc(f.status)+'</span></div></td><td><button class="btn sm" data-act="editarFicha" data-id="'+esc(f.id)+'">Editar</button></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhuma ficha lançada ainda.</div>')+'</section>'
   +(Object.keys(porBanco).length?'<section class="panel"><div class="panel-h"><h2>Aprovação por banco</h2><p>fichas respondidas no período</p></div><div class="funnel">'+Object.entries(porBanco).sort((a,b)=>b[1].a/b[1].t-a[1].a/a[1].t).map(([b,v])=>'<div class="row"><span>'+esc(b)+'</span><div class="bar"><span style="width:'+(v.a/v.t*100)+'%"></span></div><b class="num" style="text-align:right">'+Math.round(v.a/v.t*100)+'%</b></div>').join("")+'</div></section>':"");
}
function simOut(fin,p,sim){return '<span>Financiado <b>'+brl(fin)+'</b></span><span>Parcela <b>'+(p?int(sim.prazo)+'x '+brl2(p):"—")+'</b></span><span class="faint">Total pago no banco: '+(p?brl(p*N(sim.prazo)):"—")+'</span>'}

function vConsorcio(){
  const ord=k=>CONS_STATUS.indexOf(k);
  const xs=S.consorcios.slice().sort((a,b)=>(b.status==="Contemplada")-(a.status==="Contemplada")||ord(a.status)-ord(b.status)||String(b.vendidoEm).localeCompare(String(a.vendidoEm)));
  const per=S.consorcios.filter(x=>x.vendidoEm&&inPeriod(x.vendidoEm)&&x.status!=="Proposta");
  const contemp=S.consorcios.filter(x=>x.status==="Contemplada");
  return head("Consórcio Suzuki","Cotas de consórcio","Cada cota vendida até a moto faturada. Cota contemplada é venda certa: o cliente já tem o crédito, só falta escolher a moto e faturar.",'<button class="btn pri" data-act="novaCota">Lançar cota</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Cotas vendidas",int(per.length),"no período")+kpi("Crédito vendido",brl(per.reduce((a,x)=>a+N(x.credito),0)),"soma das cartas")+kpi("Em andamento",int(S.consorcios.filter(x=>x.status==="Cota vendida").length),"pagando, esperando sorteio ou lance")+kpi("Contempladas sem faturar",int(contemp.length),brl(contemp.reduce((a,x)=>a+N(x.credito),0))+" prontos para virar venda","accent")+'</div>'
   +'<section class="panel">'+(xs.length?'<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Grupo e cota</th><th class="r">Crédito</th><th class="r">Parcela</th><th>Situação</th><th></th></tr></thead><tbody>'
    +xs.map(x=>{const st=x.status==="Contemplada"?"good":x.status==="Moto faturada"?"neutral":x.status==="Desistiu"?"bad":"mid";
      return '<tr><td><b>'+esc(x.cliente)+'</b><div class="faint">'+esc(x.moto||"")+(x.vendidoEm?' · vendida '+esc(dt(x.vendidoEm)):"")+'</div></td><td>'+(x.grupo?'Grupo '+esc(x.grupo)+' · cota '+esc(x.cota):"—")+'<div class="faint">'+int(x.prazo)+' meses'+(x.contempladaEm?' · contemplada por '+esc((x.forma||"").toLowerCase())+' em '+esc(dt(x.contempladaEm)):"")+'</div></td><td class="r">'+brl(x.credito)+'</td><td class="r">'+brl2(x.parcela)+'</td><td><select data-act="statusCota" data-id="'+esc(x.id)+'" aria-label="Situação da cota">'+CONS_STATUS.map(s=>'<option'+(s===x.status?" selected":"")+'>'+s+'</option>').join("")+'</select><div style="margin-top:4px"><span class="chip '+st+'">'+esc(x.status)+'</span></div></td><td>'+(x.status==="Contemplada"&&x.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(x.telefone,"Oi, "+pNome(x.cliente)+"! Sua cota do Consórcio Suzuki foi contemplada. Vamos escolher a cor da sua "+(x.moto||"moto")+" e marcar a entrega?"))+'">Avisar</a> ':"")+'<button class="btn sm" data-act="editarCota" data-id="'+esc(x.id)+'">Editar</button></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhuma cota lançada ainda.</div>')+'</section>'
   +'<p class="faint">Grupos, prazos e parcelas são de exemplo. Quando a loja passar o acesso do portal do consórcio, as cotas e as contemplações das assembleias entram sozinhas.</p>';
}

const margemTroca=t=>N(t.revenda)&&N(t.oferta)?N(t.revenda)-N(t.oferta)-N(t.preparo):null;
function vTrocas(){
  const ts=S.trocas.slice().sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
  const comFipe=ts.filter(t=>N(t.fipe)&&N(t.oferta));
  const med=comFipe.length?comFipe.reduce((a,t)=>a+N(t.oferta)/N(t.fipe),0)/comFipe.length:0;
  return head("Avaliação de usadas","Motos e carros na troca","Modelo, km, FIPE, oferta e quanto sobra quando a loja revender. Sobra boa: 10% ou mais do preço de revenda.",'<button class="btn pri" data-act="novaTroca">Nova avaliação</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Avaliações",int(ts.length),"no total")+kpi("Para avaliar",int(ts.filter(t=>t.status==="Avaliar").length),"esperando vistoria")+kpi("Aceitas",int(ts.filter(t=>t.status==="Aceita").length),"entraram no negócio")+kpi("Oferta média",med?pct(med,0)+" da FIPE":"—","referência para negociar","accent")+'</div>'
   +'<section class="panel">'+(ts.length?'<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Usada na troca</th><th class="r">FIPE</th><th class="r">Oferta</th><th class="r">Sobra na revenda</th><th>Situação</th><th></th></tr></thead><tbody>'
    +ts.map(t=>{const st=t.status==="Aceita"?"good":t.status==="Recusada"?"bad":t.status==="Avaliar"?"mid":"neutral";
      return '<tr><td><b>'+esc(t.cliente)+'</b><div class="faint">'+esc(ago(t.criadoEm))+'</div></td><td><b>'+esc(t.veiculo)+'</b><div class="faint">'+esc(t.ano||"")+(N(t.km)?' · '+km(t.km):"")+(t.estado?' · '+esc(t.estado):"")+'</div></td><td class="r">'+(N(t.fipe)?brl(t.fipe):"—")+'</td><td class="r">'+(N(t.oferta)?brl(t.oferta)+(N(t.fipe)?'<div class="faint">'+pct(N(t.oferta)/N(t.fipe),0)+' da FIPE</div>':""):"—")+'</td><td class="r">'+(margemTroca(t)!=null?'<span class="chip '+(margemTroca(t)/N(t.revenda)>=.1?"good":margemTroca(t)>0?"mid":"bad")+'">'+brl(margemTroca(t))+'</span>':"—")+'</td><td><span class="chip '+st+'">'+esc(t.status)+'</span></td><td><button class="btn sm" data-act="editarTroca" data-id="'+esc(t.id)+'">Editar</button></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhuma avaliação ainda.</div>')+'</section>';
}

function vEntregas(){
  const ord=k=>FASES.findIndex(f=>f[0]===k);
  const ps=S.entregas.slice().sort((a,b)=>ord(a.fase)-ord(b.fase)||String(a.previsaoEntrega).localeCompare(String(b.previsaoEntrega)));
  const cont=k=>S.entregas.filter(p=>p.fase===k).length;
  return head("Pós-venda","Entregas","Da venda até a moto na garagem do cliente: nota, emplacamento, revisão de entrega e entrega técnica. Ao concluir, a 1ª revisão já entra na lista de revisões.",'<button class="btn pri" data-act="novaEntrega">Nova entrega</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+FASES.slice(0,4).map(([k,l])=>kpi(l,int(cont(k)),"motos nesta etapa")).join("")+kpi("Entregues",int(cont("entregue")),"no total","accent")+'</div>'
   +(ps.length?ps.map(p=>{const i=ord(p.fase);
     const datas={faturamento:p.dataFaturamento,emplacamento:p.dataEmplacamento,revisao:p.dataRevisao,tecnica:p.dataTecnica,entregue:p.dataEntrega};
     return '<article class="proj"><div class="proj-h"><div><h3>'+esc(p.cliente)+'</h3><div class="faint">'+esc(p.moto)+' · '+brl(p.valor)+(p.obs?' · '+esc(p.obs):"")+'</div></div>'
      +'<div class="controls"><span class="faint">Entrega prevista <b class="num">'+esc(dtFull(p.previsaoEntrega))+'</b></span>'
      +(p.fase!=="entregue"?'<button class="btn sm pri" data-act="avancarEnt" data-id="'+esc(p.id)+'">Concluir '+esc(FASES[i][1].toLowerCase())+'</button>':'<span class="chip good">Entregue</span>')
      +'<button class="btn sm" data-act="editarEnt" data-id="'+esc(p.id)+'">Editar</button></div></div>'
      +'<div class="steps">'+FASES.map(([k,l],j)=>'<div class="step '+(j<i||p.fase==="entregue"?"done":j===i?"now":"todo")+'"><div class="ln"></div><b class="lg">'+l+'</b><b class="sh">'+["Nota","Placa","Revisão","Técnica","Entregue"][j]+'</b><span class="faint num">'+(datas[k]?esc(dtFull(datas[k])):"—")+'</span></div>').join("")+'</div></article>'}).join("")
    :'<div class="empty">Nenhuma entrega ainda. Quando uma moto for vendida, use “Abrir entrega” no funil.</div>');
}

function vOficina(){
  const ab=S.os.filter(o=>o.status!=="Entregue");
  const mes=S.os.filter(o=>o.status==="Entregue"&&mesKey(o.entregueEm)===mesKey(new Date().toISOString()));
  const fatMes=mes.reduce((a,o)=>a+N(o.valor),0);
  const per=S.os.filter(o=>inPeriod(o.entradaEm));
  const porServ={};per.forEach(o=>porServ[o.servico]=(porServ[o.servico]||0)+1);
  const cols=OS_STATUS.filter(s=>S.osFiltro==="todas"||s!=="Entregue").map(s=>({s,it:S.os.filter(o=>o.status===s&&(s!=="Entregue"||daysAgo(o.entregueEm)<15)).sort((a,b)=>String(a.previsao).localeCompare(String(b.previsao)))}));
  return head("Oficina autorizada","Ordens de serviço","Cada moto que entra na oficina, da chegada até a retirada. Mude a situação no cartão. Quando ficar pronta, avise o cliente pelo WhatsApp.",'<button class="btn" data-act="verOS">'+(S.osFiltro==="todas"?"Esconder entregues":"Mostrar entregues")+'</button><button class="btn pri" data-act="novaOS">Abrir OS</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Na oficina",int(ab.filter(o=>o.status!=="Agendada").length)+" motos",int(ab.filter(o=>o.status==="Agendada").length)+" agendadas")+kpi("Aguardando peça",int(ab.filter(o=>o.status==="Aguardando peça").length),"pedido de peça em aberto")+kpi("Prontas para retirar",int(ab.filter(o=>o.status==="Pronta").length),"avisar o cliente")+kpi("Faturado no mês",brl(fatMes),int(mes.length)+" OS entregues")+kpi("Ticket médio",mes.length?brl(fatMes/mes.length):"—","por OS no mês","accent")+'</div>'
   +'<div class="board os">'+cols.map(c=>'<div class="col"><div class="col-h"><b>'+esc(c.s)+' · '+c.it.length+'</b></div>'
     +(c.it.length?c.it.map(o=>'<div class="card"><span class="t">'+esc(o.cliente)+'</span><span class="carro">'+esc(o.moto)+(o.placa?' · '+esc(o.placa):"")+'</span><span class="faint">'+esc(o.servico)+(N(o.km)?' · '+km(o.km):"")+(o.mecanico?' · '+esc(o.mecanico):"")+'</span>'
       +(o.status==="Aguardando peça"&&o.peca?'<span class="chip mid" style="align-self:flex-start">'+esc(o.peca)+'</span>':"")
       +'<div class="meta"><b class="num">'+(N(o.valor)?brl(o.valor):"—")+'</b><span class="faint">'+(o.status==="Entregue"?"entregue "+esc(dt(o.entregueEm)):o.status==="Agendada"?esc(diaSemana(o.previsao))+" "+esc(hora(o.previsao)):"prev. "+esc(dt(o.previsao)))+'</span></div>'
       +'<div class="meta"><select data-act="statusOS" data-id="'+esc(o.id)+'" aria-label="Situação da OS">'+OS_STATUS.map(s=>'<option'+(s===o.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
       +(o.status==="Pronta"&&o.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(o.telefone,"Oi, "+pNome(o.cliente)+"! Aqui é da oficina Aliquantum Suzuki. Sua "+o.moto+" está pronta para retirar. Atendemos de segunda a sexta, 9h às 18h, e sábado, 9h às 17h."))+'">Avisar</a>':'<button class="btn sm" data-act="editarOS" data-id="'+esc(o.id)+'">Editar</button>')+'</div></div>').join(""):'<p class="faint" style="padding:4px">Vazio</p>')
     +'</div>').join("")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Serviços mais feitos</h2><p>OS abertas no período</p></div>'+(Object.keys(porServ).length?barras(Object.entries(porServ).sort((a,b)=>b[1]-a[1])):'<div class="empty">Sem OS no período.</div>')+'</section>';
}

function vRevisoes(){
  const xs=S.revisoes.slice().sort((a,b)=>{const fa=["Fez a revisão","Não vai fazer aqui"].includes(a.status),fb=["Fez a revisão","Não vai fazer aqui"].includes(b.status);return fa-fb||String(a.venceEm).localeCompare(String(b.venceEm))});
  const ab=S.revisoes.filter(r=>["A avisar","Avisado"].includes(r.status));
  const v30=ab.filter(r=>daysAgo(r.venceEm)>-30&&daysAgo(r.venceEm)<=0),venc=ab.filter(r=>daysAgo(r.venceEm)>0);
  const fez=S.revisoes.filter(r=>r.status==="Fez a revisão").length,nao=S.revisoes.filter(r=>r.status==="Não vai fazer aqui").length;
  return head("Pós-venda","Revisões a vencer","Quem comprou aqui e tem revisão chegando. Fazer na autorizada mantém a garantia de fábrica: avise antes de vencer e já marque a oficina.")
   +stateMsg()+exemploBanner("Clientes são de exemplo. Prazo de exemplo: 1ª revisão 6 meses após a entrega e as próximas a cada 12 meses. Os intervalos de cada modelo vêm do manual Suzuki e precisam ser confirmados com a oficina.")
   +'<div class="kpis">'+kpi("Vencem em 30 dias",int(v30.length),int(v30.filter(r=>r.status==="A avisar").length)+" ainda sem aviso")+kpi("Já venceram",int(venc.length),"sem agendar")+kpi("Agendadas",int(S.revisoes.filter(r=>r.status==="Agendou").length),"já estão na oficina")+kpi("Voltam para revisar",(fez+nao)?pct(fez/(fez+nao),0):"—","de quem já tinha revisão vencida","accent")+'</div>'
   +'<section class="panel">'+(xs.length?'<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Revisão</th><th>Vence</th><th>Situação</th><th></th></tr></thead><tbody>'
    +xs.map(r=>{const d=-daysAgo(r.venceEm);const fim=["Fez a revisão","Não vai fazer aqui"].includes(r.status);const st=fim?(r.status==="Fez a revisão"?"good":"neutral"):d<0?"bad":d<=30?"mid":"neutral";
      const msg="Oi, "+pNome(r.cliente)+"! Aqui é da Aliquantum Suzuki. A "+String(r.tipo).toLowerCase()+" da sua "+r.moto+" vence em "+dtFull(r.venceEm)+". Fazendo na concessionária autorizada, a garantia de fábrica continua valendo. Quer que eu marque um horário na oficina?";
      return '<tr><td><b>'+esc(r.cliente)+'</b><div class="faint">'+esc(r.moto)+' · comprou em '+esc(dtFull(r.compradaEm))+'</div></td><td>'+esc(r.tipo)+'</td><td><span class="chip '+st+'">'+esc(dtFull(r.venceEm))+'</span><div class="faint" style="margin-top:4px">'+(fim?"":d<0?"venceu "+esc(ago(r.venceEm)):"faltam "+Math.ceil(d)+" dias")+'</div></td><td><select data-act="statusRev" data-id="'+esc(r.id)+'" aria-label="Situação da revisão">'+REV_STATUS.map(s=>'<option'+(s===r.status?" selected":"")+'>'+s+'</option>').join("")+'</select></td><td><div class="acts-in">'+(!fim&&r.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" data-act="avisouRev" data-id="'+esc(r.id)+'" href="'+esc(waLink(r.telefone,msg))+'">Avisar</a>':"")+(!fim&&r.status!=="Agendou"?'<button class="btn sm" data-act="revParaOS" data-id="'+esc(r.id)+'">Marcar na oficina</button>':"")+'</div></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhuma revisão na lista. Cada entrega concluída coloca a 1ª revisão aqui.</div>')+'</section>';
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
  return head("Anúncios e portais","Quanto cada canal trouxe","Meta, Google, OLX, Webmotors, Mercado Livre e o site da loja: quanto custou, quantos chamaram e quantas motos venderam.",'<button class="btn pri" data-act="novaCampanha">Lançar números</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Investido",brl(inv),"anúncios e planos dos portais")
   +kpi("Vezes que apareceu",int(imp),"impressões no período")
   +kpi("Contatos gerados",int(ld),ld?"cada um custou "+brl2(inv/ld):"—")
   +kpi("Motos vendidas",int(vendasPagas.length),brl(fatP)+" vindos de canal pago")
   +kpi("Custo por moto vendida",vendasPagas.length?brl(inv/vendasPagas.length):"—","quanto a mídia custou por venda","accent")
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
   +stateMsg()+exemploBanner("O número de seguidores é o real do perfil. Alcance, interações e contatos são de exemplo até o Instagram ser conectado.")
   +'<div class="kpis">'+kpi("Seguidores",int(S.config.ig?S.config.ig.seguidores:u.seguidores),S.config.ig?"número real, lido em "+dtFull(S.config.ig.lidoEm):(cresc>=0?"+":"")+int(cresc)+" no último mês")+kpi("Alcance no mês",int(u.alcance),"contas que viram algum post")+kpi("Interações",int(u.interacoes),"curtidas, comentários, salvos")+kpi("Posts no mês",int(u.posts),"meta sugerida: 3 reels por semana")+kpi("Contatos vindos do perfil",int(leadsIg),"sem anúncio, no período","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Seguidores</h2><p>ao fim de cada mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.seguidores)})),int)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Alcance</h2><p>por mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.alcance)})),int)+'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Conteúdos de destaque</h2></div>'+(org.length?'<div class="tablewrap"><table><thead><tr><th>Conteúdo</th><th>Mês</th><th class="r">Alcance</th><th class="r">Contatos</th></tr></thead><tbody>'+org.map(c=>'<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+int(c.impressoes)+'</td><td class="r">'+int(c.leads)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Sem conteúdos lançados.</div>')+'</section>';
}
function vEquipe(){
  const pessoas=[["Gerência","Gerente da loja","Administrador","Vê e edita tudo"],["Consultores de vendas","Vendas","Vendedor","Leads, funil, test rides, fichas, consórcio e estoque"],["Recepção da oficina","Pós-venda","Oficina","Ordens de serviço, revisões e entregas"],["Hector Oliveira","Marketing e tecnologia","Agência","Anúncios, portais, integrações e relatórios"]];
  return head("Equipe e acessos","Quem usa o painel","Cada pessoa entra com a própria conta e vê só o que precisa. O acesso é liberado por convite.")
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Pessoa</th><th>Função</th><th>Perfil</th><th>Pode</th></tr></thead><tbody>'
   +pessoas.map(([n,f,p,o])=>'<tr><td><div style="display:flex;align-items:center;gap:10px"><span class="avi">'+esc(iniciais(n))+'</span><b>'+esc(n)+'</b></div></td><td>'+esc(f)+'</td><td><span class="tag">'+esc(p)+'</span></td><td class="muted">'+esc(o)+'</td></tr>').join("")
   +'</tbody></table></div><p class="faint">Os nomes de cada consultor e mecânico entram quando a loja mandar a lista. Peça ao Hector para criar o acesso.</p></section>';
}
function vConexoes(){
  const c=(nome,status,nivel,oque,precisa)=>'<section class="panel"><div class="panel-h"><h2>'+nome+'</h2><span class="chip '+nivel+'">'+status+'</span></div><p class="muted">'+oque+'</p><div><b style="font-size:.84rem">O que falta:</b><ul>'+precisa.map(p=>'<li>'+p+'</li>').join("")+'</ul></div></section>';
  return head("Integrações","De onde vêm os dados","O estoque já é real. Cada conexão abaixo troca os exemplos pelos números de verdade.")
   +'<section class="panel"><div class="panel-h"><h2>Caminho de um contato</h2></div><div class="flow"><span class="n">Anúncio, portal ou Instagram</span><span class="a">→</span><span class="n">WhatsApp</span><span class="a">→</span><span class="n">Atendente com IA</span><span class="a">→</span><span class="n">Este painel</span><span class="a">→</span><span class="n">Test ride, ficha ou cota</span><span class="a">→</span><span class="n">Entrega e revisões</span></div><p class="faint">O atendente conversa, pergunta a moto, a forma de pagamento, a usada na troca e se a pessoa tem CNH A, e cadastra o contato aqui já com a origem.</p></section>'
   +'<div class="conn">'
   +c("Estoque Autoconf","Lido em "+esc(dtFull(S.config.estoqueAtualizado)),"good","As motos, preços, FIPE e fotos vêm do sistema Autoconf, o mesmo que alimenta aliquantum.com.br/estoque.",["Ligar a leitura automática duas vezes por dia","Trazer a data de entrada real de cada moto, para o contador de dias ficar exato","Custo de cada moto, para a margem deixar de ser exemplo"])
   +c("WhatsApp com atendente","Em montagem","mid","Recebe as mensagens, responde as dúvidas iniciais (preço, parcela, consórcio, test ride) e passa o contato para o painel com um resumo.",["Confirmar o número oficial: o site usa (11) 99269-8532 e a bio do Instagram leva para (11) 97853-6591","Ligar esse número pelo QR code","Ensinar ao atendente o estoque do dia, as regras de test ride e os planos de consórcio"])
   +c("Oficina e peças","Aguardando conversa","neutral","Ordens de serviço, peças e revisões vêm do sistema que a oficina usa hoje.",["Saber qual sistema emite as OS e as notas da oficina","Plano de revisões de cada modelo, para o aviso sair na data certa"])
   +c("Consórcio Suzuki","Aguardando acesso","neutral","Cotas vendidas, assembleias e contemplações, para o painel avisar quando uma cota virar moto.",["Acesso ao portal do consórcio usado pela loja"])
   +c("Meta Ads e Instagram","Aguardando acesso","neutral","Traz investimento, alcance, cliques e contatos de cada campanha, e os números do "+esc(LOJA.ig)+".",["Hector como parceiro no Gerenciador de Negócios da Aliquantum","Conta de anúncios e Instagram ligados a esse Gerenciador"])
   +c("Portais","Aguardando escolha","neutral","OLX, Webmotors e Mercado Livre mandam os contatos de cada anúncio. Com isso, o painel mostra quanto cada plano rende.",["Dizer quais portais a loja usa hoje e o valor de cada plano","Apontar o e-mail de leads de cada portal para o painel"])
   +'</div>';
}

/* ---------- render ---------- */
let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const v=curView();const fn={inicio:vInicio,estoque:vEstoque,encomendas:vEncomendas,leads:vLeads,vendas:vVendas,testrides:vTestrides,financiamentos:vFinanciamentos,consorcio:vConsorcio,trocas:vTrocas,entregas:vEntregas,oficina:vOficina,revisoes:vRevisoes,marketing:vMarketing,instagram:vInstagram,conexoes:vConexoes,equipe:vEquipe}[v];
  main.innerHTML=fn();
  main.querySelectorAll("table").forEach(t=>{const hs=[...t.querySelectorAll("thead th")].map(h=>h.textContent.trim());t.classList.add("rtable");t.querySelectorAll("tbody tr").forEach(tr=>[...tr.children].forEach((td,i)=>{if(hs[i])td.setAttribute("data-label",hs[i]);if(i>0)td.innerHTML='<div class="cv">'+td.innerHTML+'</div>'}))});
  renderNav();renderTop();})}

/* ---------- formulários ---------- */
const dlg=document.getElementById("dlg"),dlgForm=document.getElementById("dlgForm");
const dIn=iso=>iso?String(iso).slice(0,10):"";
const dtlIn=iso=>{if(!iso)return "";const d=new Date(iso);if(isNaN(d))return "";const p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+"T"+p(d.getHours())+":"+p(d.getMinutes())};
function openForm(title,fields,init,onSave){
  init=init||{};
  let h='<h2>'+esc(title)+'</h2>';
  const fld=f=>{let v=init[f.k]!=null?init[f.k]:(f.def!=null?f.def:"");if(f.t==="date")v=dIn(v);if(f.t==="datetime-local")v=dtlIn(v);const id="f_"+f.k;
    if(f.opts)return '<label for="'+id+'">'+esc(f.l)+'<select id="'+id+'" name="'+f.k+'">'+f.opts.map(o=>{const [ov,ol]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(ov)+'"'+(String(ov)===String(v)?" selected":"")+'>'+esc(ol)+'</option>'}).join("")+'</select></label>';
    if(f.area)return '<label for="'+id+'">'+esc(f.l)+'<textarea id="'+id+'" name="'+f.k+'" rows="3">'+esc(v)+'</textarea></label>';
    return '<label for="'+id+'">'+esc(f.l)+'<input id="'+id+'" name="'+f.k+'" type="'+(f.t||"text")+'"'+(f.t==="number"?' step="any" min="0" inputmode="decimal"':"")+(f.t==="tel"?' inputmode="tel"':"")+' value="'+esc(v)+'"'+(f.req?" required":"")+'></label>'};
  for(let i=0;i<fields.length;i++){const f=fields[i];if(f.half&&fields[i+1]&&fields[i+1].half){h+='<div class="row2">'+fld(f)+fld(fields[i+1])+'</div>';i++}else h+=fld(f)}
  h+='<div class="acts"><button type="button" class="btn" id="dlgCancel">Cancelar</button><button type="submit" class="btn pri">Salvar</button></div>';
  dlgForm.innerHTML=h;
  dlgForm.onsubmit=async ev=>{ev.preventDefault();const fd=new FormData(dlgForm);const out={};
    fields.forEach(f=>{let v=fd.get(f.k);if(f.t==="number")v=N(v);else if(f.t==="date"&&v)v=new Date(v+"T12:00:00").toISOString();else if(f.t==="datetime-local"&&v)v=new Date(v).toISOString();else if(f.t==="date"||f.t==="datetime-local")v=null;out[f.k]=v});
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
function needDb(){if(!S.db){toast("Entre com sua conta para salvar alterações.");return false}return true}
const now=()=>new Date().toISOString();
const emDias=(n,h)=>{const d=new Date();d.setDate(d.getDate()+n);if(h!=null)d.setHours(h,0,0,0);return d.toISOString()};
async function add(col,data){if(!needDb())return;const r=await S.db.collection(col).add(data);toast("Salvo");return r}
async function upd(col,id,data,quieto){if(!needDb())return;await S.db.collection(col).doc(id).update(data);if(!quieto)toast("Salvo")}
const motoOpts=()=>[["","Escolher do estoque…"],...S.estoque.filter(c=>c.status!=="Vendida"&&c.tipo==="Moto").sort((a,b)=>motoNome(a).localeCompare(motoNome(b))).map(c=>[String(c.id),motoAno(c)+" · "+(c.cor||"")+" · "+brl(c.preco)])];
const motoDe=id=>S.estoque.find(c=>String(c.id)===String(id));

/* ---------- ações ---------- */
const negFields=[{k:"cliente",l:"Nome do cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"origem",l:"Origem",opts:["",...ORIGENS],half:1},{k:"motoId",l:"Moto do estoque",opts:[]},{k:"moto",l:"Ou descreva a moto"},{k:"valor",l:"Valor (R$)",t:"number",half:1},{k:"pagamento",l:"Pagamento",opts:PAGAMENTOS,half:1},{k:"troca",l:"Usada na troca (se tiver)"},{k:"etapa",l:"Etapa",opts:ETAPAS},{k:"motivoPerda",l:"Se não fechou, por quê?",opts:["",...MOTIVOS]},{k:"obs",l:"Observações",area:1}];
const negF=()=>negFields.map(f=>f.k==="motoId"?Object.assign({},f,{opts:motoOpts()}):f);
function completaMoto(d){const c=motoDe(d.motoId);if(c){if(!d.moto)d.moto=motoAno(c);if(!N(d.valor))d.valor=N(c.preco)}return d}
async function aoVender(n){const c=motoDe(n.motoId);if(c&&c.status!=="Vendida"){try{await S.db.collection("estoque").doc(c.id).update({status:"Vendida",vendidoEm:now()})}catch(_){}}}
function editarNeg(id){const n=S.negocios.find(x=>x.id===id);if(!n)return;
  const fs=negF();
  openForm("Editar negócio",fs,n,async d=>{
    completaMoto(d);const mud={};fs.forEach(f=>{const a=d[f.k],b=n[f.k];if(String(a??"")!==String(b??""))mud[f.k]=a});
    if(!Object.keys(mud).length)return;
    mud.atualizadoEm=now();if(mud.etapa==="fechado")mud.fechadoEm=now();if(["testride","proposta","ficha"].includes(mud.etapa))mud.chegouVisita=true;
    await upd("negocios",id,mud);if(mud.etapa==="fechado")await aoVender(Object.assign({},n,mud))});
  botaoExcluir("negocios",id)}
async function moverNeg(id,etapa){const n=S.negocios.find(x=>x.id===id);if(!n||n.etapa===etapa)return;
  if(etapa==="perdido"&&!n.motivoPerda){perguntaMotivo(n);return}
  const d={etapa,atualizadoEm:now()};if(etapa==="fechado")d.fechadoEm=now();if(["testride","proposta","ficha"].includes(etapa))d.chegouVisita=true;
  const antes=n.etapa;n.etapa=etapa;render();
  try{await upd("negocios",id,d);if(etapa==="fechado")await aoVender(n)}catch(e){n.etapa=antes;throw e}}
function perguntaMotivo(n){openForm("Por que "+n.cliente+" não fechou?",[{k:"motivoPerda",l:"Motivo",opts:MOTIVOS},{k:"obs",l:"Detalhe (opcional)",area:1}],{obs:n.obs},async d=>{await upd("negocios",n.id,{etapa:"perdido",motivoPerda:d.motivoPerda,obs:d.obs,atualizadoEm:now()})});document.getElementById("dlgCancel").onclick=()=>{dlg.close();render()}}
let arrastando=null;
main.addEventListener("dragstart",e=>{const c=e.target.closest&&e.target.closest(".card[data-neg]");if(!c)return;arrastando=c.dataset.neg;c.classList.add("drag");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",arrastando)}catch(_){}});
main.addEventListener("dragend",()=>{arrastando=null;main.querySelectorAll(".drag,.alvo").forEach(x=>x.classList.remove("drag","alvo"))});
main.addEventListener("dragover",e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();main.querySelectorAll(".alvo").forEach(x=>x!==col&&x.classList.remove("alvo"));col.classList.add("alvo")});
main.addEventListener("drop",async e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();const id=arrastando;arrastando=null;
  try{await moverNeg(id,col.dataset.col)}catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para mover.");render()}});

const motoFields=[{k:"marca",l:"Marca",req:1,half:1},{k:"nome",l:"Modelo",req:1,half:1},{k:"ano",l:"Ano (fab/mod)",half:1},{k:"km",l:"Km",t:"number",half:1},{k:"cor",l:"Cor",half:1},{k:"tipo",l:"Tipo",opts:["Moto","Carro"],half:1},{k:"preco",l:"Preço de venda (R$)",t:"number",half:1},{k:"fipe",l:"FIPE (R$)",t:"number",half:1},{k:"custo",l:"Custo (R$)",t:"number",half:1},{k:"gastos",l:"Preparo e documentos (R$)",t:"number",half:1},{k:"entradaEm",l:"Entrou no estoque",t:"date",half:1},{k:"status",l:"Situação",opts:MOTO_STATUS,half:1},{k:"obs",l:"Observação",area:1}];
const fichaFields=[{k:"cliente",l:"Cliente",req:1},{k:"moto",l:"Moto"},{k:"banco",l:"Banco",opts:BANCOS,half:1},{k:"enviadoEm",l:"Enviada em",t:"date",half:1},{k:"valorMoto",l:"Valor da moto (R$)",t:"number",half:1},{k:"entrada",l:"Entrada (R$)",t:"number",half:1},{k:"parcelas",l:"Parcelas",t:"number",half:1},{k:"taxa",l:"Taxa ao mês (%)",t:"number",half:1},{k:"status",l:"Situação",opts:FIN_STATUS},{k:"obs",l:"Retorno do banco",area:1}];
const fichaCalc=d=>{d.financiado=Math.max(0,N(d.valorMoto)-N(d.entrada));d.valorParcela=parcela(d.financiado,d.taxa,d.parcelas);return d};
const cotaFields=[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"moto",l:"Moto pretendida",half:1},{k:"credito",l:"Crédito (R$)",t:"number",half:1},{k:"prazo",l:"Prazo (meses)",t:"number",half:1},{k:"parcela",l:"Parcela (R$)",t:"number",half:1},{k:"vendidoEm",l:"Vendida em",t:"date",half:1},{k:"grupo",l:"Grupo",half:1},{k:"cota",l:"Cota",half:1},{k:"status",l:"Situação",opts:CONS_STATUS,half:1},{k:"forma",l:"Contemplada por",opts:["","Sorteio","Lance"],half:1},{k:"contempladaEm",l:"Contemplada em",t:"date"},{k:"obs",l:"Observação",area:1}];
const trocaFields=[{k:"cliente",l:"Cliente",req:1},{k:"veiculo",l:"Moto ou carro da troca",req:1},{k:"ano",l:"Ano",half:1},{k:"km",l:"Km",t:"number",half:1},{k:"estado",l:"Estado (pneus, relação, revisões, quedas)"},{k:"fipe",l:"FIPE (R$)",t:"number",half:1},{k:"oferta",l:"Oferta da loja (R$)",t:"number",half:1},{k:"preparo",l:"Gasto para revender (R$)",t:"number",half:1},{k:"revenda",l:"Preço de revenda (R$)",t:"number",half:1},{k:"status",l:"Situação",opts:TROCA_STATUS}];
const encFields=[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"moto",l:"Moto",req:1,half:1},{k:"cor",l:"Cor e versão",half:1},{k:"sinal",l:"Sinal pago (R$)",t:"number",half:1},{k:"pedidoEm",l:"Pedida em",t:"date",half:1},{k:"previsao",l:"Previsão de chegada",t:"date",half:1},{k:"status",l:"Situação",opts:ENC_STATUS},{k:"obs",l:"Anotações",area:1}];
const trFields=[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"moto",l:"Moto",opts:FROTA_TR,half:1},{k:"quando",l:"Dia e hora",t:"datetime-local",req:1},{k:"cnh",l:"CNH A conferida",opts:["Ainda não","Sim"],half:1},{k:"termo",l:"Termo de responsabilidade",opts:["Pendente","Assinado"],half:1},{k:"consultor",l:"Consultor",half:1},{k:"status",l:"Situação",opts:TR_STATUS,half:1},{k:"resultado",l:"Resultado",opts:TR_RESULT},{k:"obs",l:"Observação",area:1}];
const osFields=[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"moto",l:"Moto",req:1,half:1},{k:"placa",l:"Placa",half:1},{k:"km",l:"Km",t:"number",half:1},{k:"servico",l:"Serviço",opts:SERVICOS,half:1},{k:"mecanico",l:"Mecânico",half:1},{k:"previsao",l:"Agendada / previsão",t:"datetime-local",half:1},{k:"valor",l:"Valor da OS (R$)",t:"number",half:1},{k:"status",l:"Situação",opts:OS_STATUS,half:1},{k:"peca",l:"Peça aguardada",half:1},{k:"obs",l:"Relato do cliente",area:1}];
const entFields=[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"moto",l:"Moto",half:1},{k:"valor",l:"Valor (R$)",t:"number",half:1},{k:"fase",l:"Etapa atual",opts:FASES,half:1},{k:"dataFaturamento",l:"Nota e pagamento ok",t:"date",half:1},{k:"dataEmplacamento",l:"Emplacada",t:"date",half:1},{k:"dataRevisao",l:"Revisão de entrega ok",t:"date",half:1},{k:"dataTecnica",l:"Entrega técnica",t:"date",half:1},{k:"previsaoEntrega",l:"Entrega prevista",t:"date",half:1},{k:"dataEntrega",l:"Entregue em",t:"date",half:1},{k:"obs",l:"Observação"}];
async function revisaoDaEntrega(p){if(S.revisoes.some(r=>r.entregaId===p.id))return;
  try{await S.db.collection("revisoes").add({cliente:p.cliente,telefone:p.telefone||"",moto:p.moto,compradaEm:now(),tipo:"1ª revisão",venceEm:emDias(180),status:"A avisar",entregaId:p.id})}catch(_){}}

main.addEventListener("change",async e=>{
  const t=e.target;
  const a=t.dataset.act,id=t.dataset.id;
  try{
    if(a==="statusLead"){const l=S.leads.find(x=>x.id===id);await upd("leads",id,Object.assign({status:t.value},l&&!l.respondidoEm&&t.value!=="Novo"?{respondidoEm:now()}:{}))}
    if(a==="etapaNeg")await moverNeg(id,t.value);
    if(a==="statusMoto")await upd("estoque",id,Object.assign({status:t.value},t.value==="Vendida"?{vendidoEm:now()}:{}));
    if(a==="statusFicha")await upd("financiamentos",id,{status:t.value,respostaEm:t.value==="Em análise"?null:now()});
    if(a==="statusCota"){const x=S.consorcios.find(y=>y.id===id);await upd("consorcios",id,Object.assign({status:t.value},t.value==="Contemplada"&&x&&!x.contempladaEm?{contempladaEm:now()}:{},t.value==="Cota vendida"&&x&&!x.vendidoEm?{vendidoEm:now()}:{}))}
    if(a==="statusEnc")await upd("encomendas",id,{status:t.value});
    if(a==="statusTR")await upd("testrides",id,{status:t.value});
    if(a==="resultadoTR")await upd("testrides",id,{resultado:t.value});
    if(a==="statusOS"){const d={status:t.value};if(t.value==="Pronta")d.prontaEm=now();if(t.value==="Entregue")d.entregueEm=now();if(t.value==="Na oficina")d.entradaEm=now();await upd("os",id,d)}
    if(a==="statusRev")await upd("revisoes",id,{status:t.value});
    if(a==="ordemMoto"){S.motoOrdem=t.value;render()}
    if(a==="marcaMoto"){S.marcaFiltro=t.value;render()}
  }catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para salvar. Confira se você tem permissão para editar.");render()}
});
main.addEventListener("input",e=>{const k=e.target.dataset.sim;if(!k)return;S.sim[k]=N(e.target.value);const fin=Math.max(0,N(S.sim.valor)-N(S.sim.entrada));const o=document.getElementById("simOut");if(o)o.innerHTML=simOut(fin,parcela(fin,S.sim.taxa,S.sim.prazo),S.sim)});
main.addEventListener("click",e=>{
  const card=e.target.closest(".card[data-neg]");
  if(card&&!e.target.closest("select,button,a")){editarNeg(card.dataset.neg);return}
  const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;
  const a=b.dataset.act,id=b.dataset.id;
  if(a==="filtroLead"){S.leadFiltro=b.dataset.v;render();return}
  if(a==="filtroMoto"){S.motoFiltro=b.dataset.v;render();return}
  if(a==="verOS"){S.osFiltro=S.osFiltro==="todas"?"abertas":"todas";render();return}
  if(a==="avisouRev"){const r=S.revisoes.find(x=>x.id===id);if(r&&r.status==="A avisar")upd("revisoes",id,{status:"Avisado",avisadoEm:now()},1).catch(()=>{});return}
  if(a==="novoLead")openForm("Adicionar contato",[{k:"nome",l:"Nome",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"origem",l:"De onde veio",opts:ORIGENS,half:1},{k:"moto",l:"Moto de interesse"},{k:"pagamento",l:"Pagamento",opts:PAGAMENTOS,half:1},{k:"cnh",l:"CNH",opts:CNH,half:1},{k:"troca",l:"Usada na troca (se tiver)"},{k:"campanha",l:"Campanha ou anúncio (se souber)"},{k:"resumoIA",l:"Resumo da conversa",area:1}],null,
    d=>add("leads",Object.assign(d,{status:"Novo",criadoEm:now(),canal:"WhatsApp"})));
  if(a==="leadParaNegocio"){const l=S.leads.find(x=>x.id===id);if(!l)return;
    const q=String(l.moto||"").toLowerCase().replace(/[^a-z0-9]/g,"");
    const c=q?S.estoque.find(x=>x.status==="Disponível"&&x.tipo==="Moto"&&String(x.nome||x.modelo).toLowerCase().replace(/[^a-z0-9]/g,"").includes(q.slice(0,8))):null;
    openForm("Criar negócio para "+l.nome,negF().filter(f=>f.k!=="etapa"&&f.k!=="obs"),{cliente:l.nome,telefone:l.telefone,origem:l.origem,motoId:c?String(c.id):"",moto:l.moto,valor:c?c.preco:"",pagamento:l.pagamento,troca:l.troca},
    async d=>{completaMoto(d);await add("negocios",Object.assign(d,{etapa:"contato",leadId:id,utm:l.campanha||"",criadoEm:now(),atualizadoEm:now()}));await upd("leads",id,{status:"Virou negócio"},1)})}
  if(a==="leadParaTR"){const l=S.leads.find(x=>x.id===id);if(!l)return;
    const m=FROTA_TR.find(f=>String(l.moto||"").toLowerCase().replace(/\s/g,"").includes(f.toLowerCase().replace(/\s/g,"").slice(0,7)))||FROTA_TR[0];
    openForm("Test ride de "+l.nome,trFields.filter(f=>!["status","resultado"].includes(f.k)),{cliente:l.nome,telefone:l.telefone,moto:m,quando:emDias(1,10),cnh:l.cnh==="Tem CNH A"?"Sim":"Ainda não",termo:"Pendente"},
    d=>add("testrides",Object.assign(d,{status:"Agendado",leadId:id,criadoEm:now()})))}
  if(a==="leadParaTroca"){const l=S.leads.find(x=>x.id===id);if(!l)return;
    openForm("Avaliar usada de "+l.nome,trocaFields,{cliente:l.nome,veiculo:l.troca,status:"Avaliar"},d=>add("trocas",Object.assign(d,{leadId:id,criadoEm:now()})))}
  if(a==="novoNegocio")openForm("Novo negócio",negF(),{etapa:"contato"},
    d=>{completaMoto(d);return add("negocios",Object.assign(d,{criadoEm:now(),atualizadoEm:now()},d.etapa==="fechado"?{fechadoEm:now()}:{}))});
  if(a==="negParaFicha"){const n=S.negocios.find(x=>x.id===id);if(!n)return;
    openForm("Lançar ficha de "+n.cliente,fichaFields,{cliente:n.cliente,moto:n.moto,valorMoto:n.valor,enviadoEm:now(),parcelas:48,taxa:1.89,status:"Em análise"},d=>add("financiamentos",Object.assign(fichaCalc(d),{negocioId:id,enviadoEm:d.enviadoEm||now()})))}
  if(a==="negParaCons"){const n=S.negocios.find(x=>x.id===id);if(!n)return;
    openForm("Lançar cota de "+n.cliente,cotaFields,{cliente:n.cliente,telefone:n.telefone,moto:n.moto,credito:n.valor,prazo:60,parcela:Math.round(N(n.valor)*1.16/60),vendidoEm:now(),status:"Cota vendida"},d=>add("consorcios",Object.assign(d,{negocioId:id})))}
  if(a==="novaFicha")openForm("Lançar ficha",fichaFields,{enviadoEm:now(),parcelas:48,taxa:1.89,status:"Em análise"},d=>add("financiamentos",Object.assign(fichaCalc(d),{enviadoEm:d.enviadoEm||now()})));
  if(a==="editarFicha"){const x=S.financiamentos.find(y=>y.id===id);if(!x)return;openForm("Editar ficha",fichaFields,x,d=>upd("financiamentos",id,fichaCalc(d)));botaoExcluir("financiamentos",id)}
  if(a==="novaCota")openForm("Lançar cota",cotaFields,{prazo:60,vendidoEm:now(),status:"Cota vendida"},d=>add("consorcios",d));
  if(a==="editarCota"){const x=S.consorcios.find(y=>y.id===id);if(!x)return;openForm("Editar cota",cotaFields,x,d=>upd("consorcios",id,d));botaoExcluir("consorcios",id)}
  if(a==="novaTroca")openForm("Nova avaliação",trocaFields,{status:"Avaliar"},d=>add("trocas",Object.assign(d,{criadoEm:now()})));
  if(a==="editarTroca"){const x=S.trocas.find(y=>y.id===id);if(!x)return;openForm("Editar avaliação",trocaFields,x,d=>upd("trocas",id,d));botaoExcluir("trocas",id)}
  if(a==="novaEncomenda")openForm("Nova encomenda",encFields,{status:"Pedido à fábrica",pedidoEm:now()},d=>add("encomendas",Object.assign(d,{criadoEm:now()})));
  if(a==="editarEncomenda"){const x=S.encomendas.find(y=>y.id===id);if(!x)return;openForm("Editar encomenda",encFields,x,d=>upd("encomendas",id,d));botaoExcluir("encomendas",id)}
  if(a==="novoTR")openForm("Agendar test ride",trFields,{quando:emDias(1,10),cnh:"Ainda não",termo:"Pendente",status:"Agendado"},d=>add("testrides",Object.assign(d,{criadoEm:now()})));
  if(a==="editarTR"){const x=S.testrides.find(y=>y.id===id);if(!x)return;openForm("Editar test ride",trFields,x,d=>upd("testrides",id,d));botaoExcluir("testrides",id)}
  if(a==="novaOS")openForm("Abrir ordem de serviço",osFields,{status:"Na oficina",servico:SERVICOS[1],previsao:emDias(1,17)},d=>add("os",Object.assign(d,{entradaEm:now()},d.status==="Pronta"?{prontaEm:now()}:{})));
  if(a==="editarOS"){const x=S.os.find(y=>y.id===id);if(!x)return;openForm("Editar OS",osFields,x,d=>upd("os",id,d));botaoExcluir("os",id)}
  if(a==="revParaOS"){const r=S.revisoes.find(x=>x.id===id);if(!r)return;
    openForm("Marcar "+String(r.tipo).toLowerCase()+" de "+r.cliente,osFields.filter(f=>!["status","peca","valor"].includes(f.k)),{cliente:r.cliente,telefone:r.telefone,moto:r.moto,servico:r.tipo==="1ª revisão"?"1ª revisão":"Revisão periódica",previsao:emDias(2,9)},
    async d=>{await add("os",Object.assign(d,{status:"Agendada",entradaEm:now(),revisaoId:id}));await upd("revisoes",id,{status:"Agendou"},1)})}
  if(a==="novaMoto")openForm("Cadastrar moto",motoFields,{tipo:"Moto",status:"Disponível",entradaEm:now()},d=>add("estoque",Object.assign(d,{entradaEm:d.entradaEm||now(),zero:!N(d.km)})));
  if(a==="editarMoto"){const c=S.estoque.find(y=>String(y.id)===String(id));if(!c)return;openForm("Editar "+motoNome(c),motoFields,c,d=>upd("estoque",c.id,Object.assign(d,{zero:!N(d.km)})));botaoExcluir("estoque",c.id,"Moto removida do painel")}
  if(a==="abrirEntrega"){const n=S.negocios.find(x=>x.id===id);if(!n)return;
    openForm("Abrir entrega de "+n.cliente,[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel"},{k:"moto",l:"Moto"},{k:"previsaoEntrega",l:"Entrega prevista",t:"date"},{k:"obs",l:"Observação"}],{cliente:n.cliente,telefone:n.telefone,moto:n.moto,previsaoEntrega:emDias(7)},
    d=>add("entregas",Object.assign(d,{fase:"faturamento",valor:N(n.valor),negocioId:id,criadoEm:now()})))}
  if(a==="novaEntrega")openForm("Nova entrega",entFields,{fase:"faturamento"},d=>add("entregas",Object.assign(d,{criadoEm:now()})));
  if(a==="editarEnt"){const p=S.entregas.find(x=>x.id===id);if(!p)return;
    openForm("Editar entrega",entFields,p,async d=>{await upd("entregas",id,d);if(d.fase==="entregue")await revisaoDaEntrega(Object.assign({},p,d))});botaoExcluir("entregas",id)}
  if(a==="avancarEnt"){const p=S.entregas.find(x=>x.id===id);if(!p)return;const i=FASES.findIndex(f=>f[0]===p.fase);const prox=FASES[i+1];if(!prox)return;
    const campo={faturamento:"dataFaturamento",emplacamento:"dataEmplacamento",revisao:"dataRevisao",tecnica:"dataTecnica"}[p.fase];const d={fase:prox[0]};if(campo&&!p[campo])d[campo]=now();if(prox[0]==="entregue")d.dataEntrega=now();
    upd("entregas",id,d).then(()=>{if(prox[0]==="entregue"){revisaoDaEntrega(p);toast("Entregue. A 1ª revisão entrou na lista.")}}).catch(()=>toast("Não deu para salvar."))}
  if(a==="novaCampanha")openForm("Lançar números de campanha",[{k:"nome",l:"Nome da campanha ou plano",req:1},{k:"plataforma",l:"Onde",opts:CANAIS.map(c=>c[0]),half:1},{k:"mes",l:"Mês (AAAA-MM)",def:mesKey(now()),half:1},{k:"investimento",l:"Investido (R$)",t:"number",half:1},{k:"impressoes",l:"Impressões",t:"number",half:1},{k:"cliques",l:"Cliques",t:"number",half:1},{k:"leads",l:"Contatos gerados",t:"number",half:1}],null,d=>add("campanhas",d));
});

/* ---------- topo: período, busca, avisos, conta ---------- */
const $=id=>document.getElementById(id);
const pops=["sinoPop","avPop","buscaPop"];
function closePops(except){pops.forEach(p=>{if(p!==except)$(p).hidden=true})}
$("periodo").addEventListener("change",e=>{S.periodo=e.target.value;try{localStorage.setItem("as_periodo",S.periodo)}catch(_){}render()});
$("sino").addEventListener("click",e=>{e.stopPropagation();closePops("sinoPop");$("sinoPop").hidden=!$("sinoPop").hidden});
$("avatarBtn").addEventListener("click",e=>{e.stopPropagation();closePops("avPop");$("avPop").hidden=!$("avPop").hidden});
document.addEventListener("click",e=>{if(!e.target.closest(".menuwrap,.search"))closePops()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closePops();$("app").classList.remove("open")}});
$("burger").addEventListener("click",()=>$("app").classList.add("open"));
$("scrim").addEventListener("click",()=>$("app").classList.remove("open"));
$("busca").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase(),pop=$("buscaPop");if(q.length<2){pop.hidden=true;return}
  const r=[...S.leads.map(l=>[l.nome,"Lead · "+(l.status||"")+(l.moto?" · "+l.moto:""),"leads"]),...S.negocios.map(n=>[n.cliente,"Negócio · "+etapaNome(n.etapa)+" · "+brl(n.valor),"vendas"]),...S.estoque.map(c=>[motoAno(c),"Estoque · "+c.status+" · "+(c.cor||"")+" · "+brl(c.preco),"estoque"]),...S.testrides.map(t=>[t.cliente,"Test ride · "+t.moto+" · "+diaSemana(t.quando),"testrides"]),...S.financiamentos.map(f=>[f.cliente,"Ficha · "+f.banco+" · "+f.status,"financiamentos"]),...S.consorcios.map(x=>[x.cliente,"Consórcio · "+x.status,"consorcio"]),...S.encomendas.map(x=>[x.cliente,"Encomenda · "+x.moto,"encomendas"]),...S.entregas.map(p=>[p.cliente,"Entrega · "+faseNome(p.fase),"entregas"]),...S.os.map(o=>[o.cliente,"Oficina · "+o.servico+" · "+o.status+(o.placa?" · "+o.placa:""),"oficina"]),...S.revisoes.map(r=>[r.cliente,"Revisão · "+r.tipo+" · "+dtFull(r.venceEm),"revisoes"])].filter(x=>String(x[0]+" "+x[1]).toLowerCase().includes(q)).slice(0,8);
  pop.innerHTML='<div class="pop-h"><b>Resultados</b><span class="faint">'+r.length+'</span></div>'+(r.length?'<ul>'+r.map(([n,d,v])=>'<li><a href="#'+v+'"><span><b>'+esc(n)+'</b><br><span class="faint">'+esc(d)+'</span></span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:14px">Nada encontrado.</p>');
  closePops("buscaPop");pop.hidden=false});
$("buscaPop").addEventListener("click",()=>{$("buscaPop").hidden=true;$("busca").value=""});
$("sinoPop").addEventListener("click",e=>{if(e.target.closest("a"))$("sinoPop").hidden=true});

/* ---------- login ---------- */
const ME={name:"",avatarUrl:"",ok:false};
function picHtml(){return ME.avatarUrl&&/^https:\/\//.test(ME.avatarUrl)?'<img alt="" src="'+esc(ME.avatarUrl)+'">':esc(iniciais(ME.name))}
function logado(){try{return sessionStorage.getItem("as_login")==="1"}catch(_){return false}}
const MODO=["api","demo"].includes(window.BB_MODO)?window.BB_MODO:"artifact";
function showLogin(state,erro){
  $("app").hidden=true;$("login").hidden=false;drawArte();
  const c=$("loginCard");
  let h='<div><h1>Entrar no painel</h1><p class="muted" style="margin-top:6px">Estoque, vendas, oficina e marketing da Aliquantum Suzuki num lugar só.</p></div>';
  if(MODO==="demo"){
    h+='<div class="who"><div class="pic">AS</div><div><div class="faint">Prévia para aprovação</div><b>Dados de exemplo, estoque real</b></div></div>'
     +'<button class="btn pri" id="entrar">Entrar na prévia</button>'
     +'<p class="fine">Nesta prévia nada sai do seu aparelho. O que você editar fica salvo só neste navegador.</p>';
    c.innerHTML=h;$("entrar").onclick=()=>{ME.name="Gerência";ME.ok=true;entrar()};return;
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
  else h+='<div class="banner"><span>Para entrar, acesse com sua conta. O acesso é liberado por convite da Aliquantum.</span></div>';
  c.innerHTML=h;const b=$("entrar");if(b){b.onclick=entrar}
}
function entrar(){try{sessionStorage.setItem("as_login","1")}catch(_){}$("login").hidden=true;$("app").hidden=false;renderConta();render()}
async function sair(){try{sessionStorage.removeItem("as_login")}catch(_){}closePops();if(MODO==="api"){try{await fetch("/api/logout",{method:"POST"})}catch(_){}if(apiTimer)clearInterval(apiTimer)}showLogin()}
function renderConta(){
  $("avPic").innerHTML=picHtml();$("avNome").textContent=ME.name||"Conta";
  $("avPop").innerHTML='<div class="pop-h"><span><b>'+esc(ME.name||"Usuário")+'</b><br><span class="faint">Aliquantum Suzuki · Vila Graciosa</span></span></div><ul><li><a href="#equipe">Equipe e acessos</a></li><li><a href="#conexoes">Integrações</a></li>'+(MODO==="demo"?'<li><button id="resetBtn">Voltar aos dados de exemplo</button></li>':"")+'<li><button id="sairBtn">Sair</button></li></ul>';
  if($("resetBtn"))$("resetBtn").onclick=()=>{closePops();S.db&&S.db._reset&&S.db._reset();toast("Exemplos restaurados")};
  $("sairBtn").onclick=sair;$("avPop").querySelectorAll("a").forEach(a=>a.onclick=()=>closePops());
}
/* fundo do login: riscos de velocidade em azul e limão, como a pista do site */
function drawArte(){
  const cv=$("arte");if(!cv||$("login").hidden)return;const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;
  const x=cv.getContext("2d");x.scale(dpr,dpr);x.clearRect(0,0,r.width,r.height);
  let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const ang=-.32;
  for(let i=0;i<46;i++){
    const y=rnd()*r.height*1.3-r.height*.15,len=60+rnd()*r.width*.55,x0=r.width*(.25+rnd()*.85)-len,lima=rnd()<.16;
    const g=x.createLinearGradient(x0,0,x0+len,0);const cor=lima?"200,217,53":"133,147,255";
    g.addColorStop(0,"rgba("+cor+",0)");g.addColorStop(1,"rgba("+cor+","+(lima?.55:.18+rnd()*.25)+")");
    x.save();x.translate(0,y);x.rotate(ang);x.strokeStyle=g;x.lineWidth=lima?2:1+rnd()*1.4;x.beginPath();x.moveTo(x0,0);x.lineTo(x0+len,0);x.stroke();x.restore()}
}
window.addEventListener("resize",drawArte);

/* ---------- dados ---------- */
try{const p=localStorage.getItem("as_periodo");if(p)S.periodo=p}catch(_){}
const COLS=["leads","negocios","entregas","campanhas","instagram","estoque","financiamentos","consorcios","trocas","encomendas","testrides","os","revisoes"];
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
  const KEY="as_painel_demo_v1";let data=null;const subs={};
  try{data=JSON.parse(localStorage.getItem(KEY)||"null")}catch(_){}
  if(!data||!data.estoque||data._v!==SEMENTE_V)data=semente();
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

/* exemplos: clientes fictícios; estoque real de aliquantum.com.br (Autoconf) lido em 05/12/2026 */
const SEMENTE_V=2;
const ESTOQUE_REAL=[{"id":"1188401","tipo":"Moto","zero":false,"marca":"Suzuki","modelo":"BOULEVARD M1800R","ano":"2015/2016","km":25300,"cor":"Preto","estilo":"Custom","preco":53900.0,"fipe":53072.0,"entradaEm":"2026-11-25T14:18:38","capa":"img/estoque/1188401.webp","nfotos":21,"nome":"Boulevard M1800R","anuncio":"BOULEVARD M1800R"},{"id":"494192","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"GK 350","ano":"2025/2026","km":0,"cor":"Preto","estilo":"Custom","preco":27720.0,"fipe":33604.0,"entradaEm":"2026-08-01T15:21:39","capa":"img/estoque/494192.webp","nfotos":13,"nome":"GK 350","anuncio":"GK 350"},{"id":"506306","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"GK 350","ano":"2024/2025","km":0,"cor":"Prata","estilo":"Custom","preco":27720.0,"fipe":33604.0,"entradaEm":"2026-08-01T15:21:01","capa":"img/estoque/506306.webp","nfotos":14,"nome":"GK 350","anuncio":"GK 350"},{"id":"543164","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"S 350","ano":"2026/2026","km":0,"cor":"Preto","estilo":"Custom","preco":33720.0,"fipe":34167.0,"entradaEm":"2026-05-18T09:34:15","capa":"img/estoque/543164.webp","nfotos":10,"nome":"S 350","anuncio":"S 350"},{"id":"777369","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"R 350","ano":"2026/2027","km":0,"cor":"Prata","estilo":"Naked","preco":30880.0,"fipe":31696.0,"entradaEm":"2026-05-18T09:33:23","capa":"img/estoque/777369.webp","nfotos":17,"nome":"R 350","anuncio":"R 350"},{"id":"623315","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"E 350","ano":"2025/2026","km":0,"cor":"Vermelho","estilo":"Scooter","preco":38650.0,"fipe":38868.0,"entradaEm":"2025-12-12T13:38:04","capa":"img/estoque/623315.webp","nfotos":15,"nome":"E 350","anuncio":"E 350"},{"id":"446537","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"V 350","ano":"2025/2026","km":0,"cor":"Preto","estilo":"Custom","preco":32970.0,"fipe":33480.0,"entradaEm":"2025-07-03T15:43:24","capa":"img/estoque/446537.webp","nfotos":12,"nome":"V 350","anuncio":"V 350"},{"id":"592155","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"DL 650 XT V-STROM","ano":"2024/2025","km":0,"cor":"Amarelo","estilo":"Trail","preco":57900.0,"fipe":58891.0,"entradaEm":"2024-12-11T16:01:39","capa":"img/estoque/592155.webp","nfotos":14,"nome":"V-Strom 650XT","anuncio":"DL 650 XT V-STROM"},{"id":"559495","tipo":"Carro","zero":false,"marca":"BMW","modelo":"X1 SDRIVE 18i 2.0 16V 4x2 Aut.","ano":"2012/2013","km":110000,"cor":"Branco","estilo":"SUV / Utilitário Esportivo","preco":71890.0,"fipe":66112.0,"entradaEm":"2024-10-25T11:00:45","capa":"img/estoque/559495.webp","nfotos":15,"nome":"X1 SDRIVE 18i 2.0 16V 4x2 Aut.","anuncio":"X1 SDRIVE 18i 2.0 16V 4x2 Aut."},{"id":"476272","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"DL 800 DE V-STROM","ano":"2025/2025","km":0,"cor":"Preto","estilo":"Trail","preco":67500.0,"fipe":68401.0,"entradaEm":"2024-06-19T16:23:27","capa":"img/estoque/476272.webp","nfotos":14,"nome":"V-Strom 800DE","anuncio":"DL 800 DE V-STROM"},{"id":"476149","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"DL 800 DE V-STROM","ano":"2025/2025","km":0,"cor":"Cinza","estilo":"Trail","preco":67500.0,"fipe":68401.0,"entradaEm":"2024-06-19T16:16:46","capa":"img/estoque/476149.webp","nfotos":11,"nome":"V-Strom 800DE","anuncio":"DL 800 DE V-STROM"},{"id":"1201311","tipo":"Moto","zero":false,"marca":"Honda","modelo":"CG 160 CARGO Flex","ano":"2026/2026","km":17000,"cor":"Branco","estilo":"Street","preco":19450.0,"fipe":19407.0,"entradaEm":"2026-12-05T15:16:46","capa":"img/estoque/1201311.webp","nfotos":19,"nome":"CG 160 CARGO Flex","anuncio":"CG 160 CARGO Flex"},{"id":"1191862","tipo":"Moto","zero":false,"marca":"Haojue","modelo":"MASTER RIDE 150","ano":"2023/2024","km":20100,"cor":"Azul","estilo":"Custom","preco":14490.0,"fipe":14496.0,"entradaEm":"2026-11-27T15:58:20","capa":"img/estoque/1191862.webp","nfotos":14,"nome":"MASTER RIDE 150","anuncio":"MASTER RIDE 150"},{"id":"1191725","tipo":"Moto","zero":false,"marca":"Haojue","modelo":"NK 150","ano":"2022/2023","km":50400,"cor":"Vermelho","estilo":"Trail","preco":13690.0,"fipe":15266.0,"entradaEm":"2026-11-27T14:56:32","capa":"img/estoque/1191725.webp","nfotos":14,"nome":"NK 150","anuncio":"NK 150"},{"id":"1191684","tipo":"Moto","zero":false,"marca":"Haojue","modelo":"CHOPPER ROAD 150","ano":"2023/2024","km":22800,"cor":"Preto","estilo":"Custom","preco":12980.0,"fipe":13139.0,"entradaEm":"2026-11-27T14:35:42","capa":"img/estoque/1191684.webp","nfotos":15,"nome":"CHOPPER ROAD 150","anuncio":"CHOPPER ROAD 150"},{"id":"743683","tipo":"Moto","zero":false,"marca":"Kymco","modelo":"DOWNTOWN 350i","ano":"2024/2025","km":575,"cor":"Cinza","estilo":"Scooter","preco":32890.0,"fipe":31202.0,"entradaEm":"2026-11-25T17:17:48","capa":"img/estoque/743683.webp","nfotos":13,"nome":"DOWNTOWN 350i","anuncio":"DOWNTOWN 350i"},{"id":"1188795","tipo":"Carro","zero":false,"marca":"Chevrolet","modelo":"PRISMA Sed. LT 1.4 8V FlexPower 4p","ano":"2015/2015","km":74000,"cor":"Preto","estilo":"Sedã","preco":49890.0,"fipe":49404.0,"entradaEm":"2026-11-25T13:40:13","capa":"img/estoque/1188795.webp","nfotos":18,"nome":"PRISMA Sed. LT 1.4 8V FlexPower 4p","anuncio":"PRISMA Sed. LT 1.4 8V FlexPower 4p"},{"id":"1182378","tipo":"Moto","zero":false,"marca":"Haojue","modelo":"DL 160","ano":"2026/2027","km":2500,"cor":"Vermelho","estilo":"Trail","preco":20490.0,"fipe":20516.0,"entradaEm":"2026-11-18T17:28:17","capa":"img/estoque/1182378.webp","nfotos":19,"nome":"DL 160","anuncio":"DL 160"},{"id":"1180036","tipo":"Moto","zero":false,"marca":"Haojue","modelo":"DR 160 S","ano":"2025/2026","km":893,"cor":"Azul","estilo":"Street","preco":19390.0,"fipe":19333.0,"entradaEm":"2026-11-17T11:29:17","capa":"img/estoque/1180036.webp","nfotos":17,"nome":"DR 160 S","anuncio":"DR 160 S"},{"id":"1164576","tipo":"Moto","zero":false,"marca":"Honda","modelo":"CG 150 TITAN-EX MIX/FLEX","ano":"2015/2015","km":95700,"cor":"Branco","estilo":"Street","preco":13890.0,"fipe":12179.0,"entradaEm":"2026-10-31T14:16:13","capa":"img/estoque/1164576.webp","nfotos":14,"nome":"CG 150 TITAN-EX MIX/FLEX","anuncio":"CG 150 TITAN-EX MIX/FLEX"},{"id":"1164392","tipo":"Moto","zero":false,"marca":"Yamaha","modelo":"XTZ 150 CROSSER S FLEX","ano":"2022/2023","km":30500,"cor":"Preto","estilo":"Trail","preco":17490.0,"fipe":17794.0,"entradaEm":"2026-10-31T12:26:20","capa":"img/estoque/1164392.webp","nfotos":15,"nome":"XTZ 150 CROSSER S FLEX","anuncio":"XTZ 150 CROSSER S FLEX"},{"id":"1116935","tipo":"Moto","zero":false,"marca":"Honda","modelo":"CB 300F Twister Flex","ano":"2025/2025","km":8300,"cor":"Vermelho","estilo":"Naked","preco":25480.0,"fipe":25678.0,"entradaEm":"2026-09-14T17:43:03","capa":"img/estoque/1116935.webp","nfotos":17,"nome":"CB 300F Twister Flex","anuncio":"CB 300F Twister Flex"},{"id":"1100872","tipo":"Moto","zero":false,"marca":"Royal Enfield","modelo":"Meteor 350 Fireball","ano":"2021/2022","km":46000,"cor":"Vermelho","estilo":"Custom","preco":18990.0,"fipe":19732.0,"entradaEm":"2026-08-27T14:36:25","capa":"img/estoque/1100872.webp","nfotos":17,"nome":"Meteor 350 Fireball","anuncio":"Meteor 350 Fireball"},{"id":"258150","tipo":"Carro","zero":false,"marca":"Volkswagen","modelo":"TIGUAN 2.0 TSI 16V 200cv Tiptronic 5p","ano":"2014/2015","km":94000,"cor":"Branco","estilo":"Hatch","preco":72000.0,"fipe":67965.0,"entradaEm":"2026-08-25T13:34:41","capa":"img/estoque/258150.webp","nfotos":15,"nome":"TIGUAN 2.0 TSI 16V 200cv Tiptronic 5p","anuncio":"TIGUAN 2.0 TSI 16V 200cv Tiptronic 5p"},{"id":"1083802","tipo":"Moto","zero":false,"marca":"Yamaha","modelo":"YBR 125i FACTOR ED/FLEX","ano":"2023/2024","km":29000,"cor":"Vermelho","estilo":"Street","preco":16290.0,"fipe":14986.0,"entradaEm":"2026-08-11T11:24:45","capa":"img/estoque/1083802.webp","nfotos":16,"nome":"YBR 125i FACTOR ED/FLEX","anuncio":"YBR 125i FACTOR ED/FLEX"},{"id":"1082308","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"NK 160","ano":"2026/2027","km":0,"cor":"Preto","estilo":"Trail","preco":19510.0,"fipe":20328.0,"entradaEm":"2026-08-10T09:43:41","capa":"img/estoque/1082308.webp","nfotos":17,"nome":"NK 160","anuncio":"NK 160"},{"id":"1081608","tipo":"Moto","zero":false,"marca":"Haojue","modelo":"DK 150","ano":"2022/2023","km":53000,"cor":"Azul","estilo":"Street","preco":12890.0,"fipe":12358.0,"entradaEm":"2026-08-08T10:17:02","capa":"img/estoque/1081608.webp","nfotos":12,"nome":"DK 150","anuncio":"DK 150"},{"id":"1078907","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"GSX-S 1000 GT","ano":"2026/2026","km":0,"cor":"Vermelho","estilo":"Touring","preco":87600.0,"fipe":91420.0,"entradaEm":"2026-08-05T16:56:44","capa":"img/estoque/1078907.webp","nfotos":21,"nome":"GSX-S1000GT","anuncio":"GSX-S 1000 GT"},{"id":"1078826","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"GK 350","ano":"2025/2026","km":0,"cor":"Preto","estilo":"Naked","preco":27720.0,"fipe":33604.0,"entradaEm":"2026-08-05T16:31:18","capa":"img/estoque/1078826.webp","nfotos":13,"nome":"GK 350","anuncio":"GK 350"},{"id":"1075286","tipo":"Moto","zero":false,"marca":"Honda","modelo":"PCX 160 DLX","ano":"2025/2025","km":7200,"cor":"Azul","estilo":"Scooter","preco":21200.0,"fipe":20881.0,"entradaEm":"2026-08-01T16:57:58","capa":"img/estoque/1075286.webp","nfotos":17,"nome":"PCX 160 DLX","anuncio":"PCX 160 DLX"},{"id":"1075229","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"E 350","ano":"2026/2027","km":0,"cor":"Branco","estilo":"Scooter","preco":38650.0,"fipe":38868.0,"entradaEm":"2026-08-01T15:25:44","capa":"img/estoque/1075229.webp","nfotos":17,"nome":"E 350","anuncio":"E 350"},{"id":"862869","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"DL 650 XT V-STROM","ano":"2026/2027","km":0,"cor":"Branco","estilo":"Trail","preco":57900.0,"fipe":58891.0,"entradaEm":"2026-08-01T12:38:06","capa":"img/estoque/862869.webp","nfotos":17,"nome":"V-Strom 650XT","anuncio":"DL 650 XT V-STROM"},{"id":"1075004","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"DL 800 V-STROM","ano":"2026/2027","km":0,"cor":"Vermelho","estilo":"Trail","preco":64900.0,"fipe":66557.0,"entradaEm":"2026-08-01T12:29:16","capa":"img/estoque/1075004.webp","nfotos":18,"nome":"V-Strom 800","anuncio":"DL 800 V-STROM"},{"id":"1074847","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"BURGMAN","ano":"2026/2027","km":0,"cor":"Branco","estilo":"Scooter","preco":16950.0,"fipe":0,"entradaEm":"2026-08-01T11:27:43","capa":"img/estoque/1074847.webp","nfotos":18,"nome":"BURGMAN","anuncio":"BURGMAN"},{"id":"1074748","tipo":"Moto","zero":false,"marca":"Zontes","modelo":"E 350","ano":"2025/2026","km":8400,"cor":"Vermelho","estilo":"Scooter","preco":34890.0,"fipe":33620.0,"entradaEm":"2026-08-01T10:53:26","capa":"img/estoque/1074748.webp","nfotos":17,"nome":"E 350","anuncio":"E 350"},{"id":"1073805","tipo":"Moto","zero":false,"marca":"Dafra","modelo":"CRUISYM 300","ano":"2025/2025","km":10700,"cor":"Azul","estilo":"Scooter","preco":28890.0,"fipe":29730.0,"entradaEm":"2026-07-31T14:12:17","capa":"img/estoque/1073805.webp","nfotos":16,"nome":"CRUISYM 300","anuncio":"CRUISYM 300"},{"id":"1072966","tipo":"Moto","zero":false,"marca":"Dafra","modelo":"JOYRIDE 300","ano":"2025/2025","km":10400,"cor":"Cinza","estilo":"Scooter","preco":25890.0,"fipe":25699.0,"entradaEm":"2026-07-30T17:42:44","capa":"img/estoque/1072966.webp","nfotos":18,"nome":"JOYRIDE 300","anuncio":"JOYRIDE 300"},{"id":"1071802","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"BURGMAN","ano":"2026/2027","km":0,"cor":"Cinza","estilo":"Scooter","preco":16950.0,"fipe":0,"entradaEm":"2026-07-30T08:51:38","capa":"img/estoque/1071802.webp","nfotos":20,"nome":"BURGMAN","anuncio":"BURGMAN"},{"id":"1071537","tipo":"Moto","zero":false,"marca":"Triumph","modelo":"BONNEVILLE T100","ano":"2023/2024","km":12500,"cor":"Verde","estilo":"Custom","preco":46980.0,"fipe":45902.0,"entradaEm":"2026-07-29T17:10:57","capa":"img/estoque/1071537.webp","nfotos":19,"nome":"BONNEVILLE T100","anuncio":"BONNEVILLE T100"},{"id":"1059003","tipo":"Moto","zero":false,"marca":"Zontes","modelo":"E 350","ano":"2025/2026","km":10300,"cor":"Preto","estilo":"Scooter","preco":32900.0,"fipe":33304.0,"entradaEm":"2026-07-16T16:50:03","capa":"img/estoque/1059003.webp","nfotos":14,"nome":"E 350","anuncio":"E 350"},{"id":"1051061","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"ABS","ano":"2026/2027","km":0,"cor":"Verde","estilo":"Scooter","preco":45800.0,"fipe":0,"entradaEm":"2026-07-08T14:22:31","capa":"img/estoque/1051061.webp","nfotos":18,"nome":"368G ABS","anuncio":"ABS"},{"id":"1032165","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"DL 650 XT V-STROM","ano":"2026/2027","km":0,"cor":"Preto","estilo":"Trail","preco":57900.0,"fipe":58891.0,"entradaEm":"2026-06-17T16:57:59","capa":"img/estoque/1032165.webp","nfotos":15,"nome":"V-Strom 650XT","anuncio":"DL 650 XT V-STROM"},{"id":"849877","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"DR 160 S","ano":"2025/2026","km":0,"cor":"Branco","estilo":"Naked","preco":20490.0,"fipe":21694.0,"entradaEm":"2026-06-15T11:41:51","capa":"img/estoque/849877.webp","nfotos":16,"nome":"DR 160 S","anuncio":"DR 160 S"},{"id":"852859","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"DR 160 S","ano":"2025/2026","km":0,"cor":"Azul","estilo":"Naked","preco":20479.0,"fipe":21694.0,"entradaEm":"2026-06-15T11:41:27","capa":"img/estoque/852859.webp","nfotos":16,"nome":"DR 160 S","anuncio":"DR 160 S"},{"id":"1027959","tipo":"Moto","zero":false,"marca":"Kymco","modelo":"DOWNTOWN 300i","ano":"2019/2020","km":49000,"cor":"Prata","estilo":"Scooter","preco":18890.0,"fipe":18225.0,"entradaEm":"2026-06-12T17:48:11","capa":"img/estoque/1027959.webp","nfotos":15,"nome":"DOWNTOWN 300i","anuncio":"DOWNTOWN 300i"},{"id":"1027526","tipo":"Moto","zero":false,"marca":"Harley-Davidson","modelo":"XL 883N IRON","ano":"2016/2016","km":48800,"cor":"Cinza","estilo":"Custom","preco":44490.0,"fipe":45300.0,"entradaEm":"2026-06-12T14:02:18","capa":"img/estoque/1027526.webp","nfotos":17,"nome":"XL 883N IRON","anuncio":"XL 883N IRON"},{"id":"1026917","tipo":"Moto","zero":false,"marca":"Dafra","modelo":"NH 300","ano":"2025/2025","km":10000,"cor":"Preto","estilo":"Trail","preco":22480.0,"fipe":22237.0,"entradaEm":"2026-06-11T17:16:03","capa":"img/estoque/1026917.webp","nfotos":16,"nome":"NH 300","anuncio":"NH 300"},{"id":"998854","tipo":"Moto","zero":false,"marca":"Haojue","modelo":"DK 160 S","ano":"2025/2026","km":6121,"cor":"Vermelho","estilo":"Street","preco":16000.0,"fipe":15075.0,"entradaEm":"2026-06-10T15:13:26","capa":"img/estoque/998854.webp","nfotos":15,"nome":"DK 160 S","anuncio":"DK 160 S"},{"id":"840110","tipo":"Moto","zero":false,"marca":"Kawasaki","modelo":"Z 650 SE ABS","ano":"2022/2022","km":8224,"cor":"Verde","estilo":"Naked","preco":40890.0,"fipe":40152.0,"entradaEm":"2026-06-06T15:14:51","capa":"img/estoque/840110.webp","nfotos":16,"nome":"Z 650 SE ABS","anuncio":"Z 650 SE ABS"},{"id":"775377","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"CBS","ano":"2025/2026","km":0,"cor":"Preto","estilo":"Custom","preco":16928.0,"fipe":0,"entradaEm":"2026-06-03T15:55:16","capa":"img/estoque/775377.webp","nfotos":12,"nome":"MASTER RIDE CBS","anuncio":"CBS"},{"id":"1019789","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"E 350","ano":"2026/2027","km":0,"cor":"Prata","estilo":"Scooter","preco":45800.0,"fipe":38868.0,"entradaEm":"2026-06-03T14:59:09","capa":"img/estoque/1019789.webp","nfotos":4,"nome":"E 350","anuncio":"E 350"},{"id":"1010934","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"DL 800 V-STROM","ano":"2026/2027","km":0,"cor":"Preto","estilo":"Trail","preco":64900.0,"fipe":66557.0,"entradaEm":"2026-05-25T13:38:30","capa":"img/estoque/1010934.webp","nfotos":18,"nome":"V-Strom 800","anuncio":"DL 800 V-STROM"},{"id":"697594","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"S 350","ano":"2026/2026","km":0,"cor":"Verde","estilo":"Custom","preco":33720.0,"fipe":34167.0,"entradaEm":"2026-05-18T09:33:55","capa":"img/estoque/697594.webp","nfotos":11,"nome":"S 350","anuncio":"S 350"},{"id":"759215","tipo":"Moto","zero":false,"marca":"Triumph","modelo":"SCRAMBLER 900cc","ano":"2024/2024","km":6045,"cor":"Amarelo","estilo":"Custom","preco":48890.0,"fipe":47598.0,"entradaEm":"2026-04-23T17:01:56","capa":"img/estoque/759215.webp","nfotos":20,"nome":"SCRAMBLER 900cc","anuncio":"SCRAMBLER 900cc"},{"id":"981957","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"E 350","ano":"2026/2027","km":0,"cor":"Verde","estilo":"Scooter","preco":38650.0,"fipe":38868.0,"entradaEm":"2026-04-22T17:58:13","capa":"img/estoque/981957.webp","nfotos":16,"nome":"E 350","anuncio":"E 350"},{"id":"981942","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"NK 150","ano":"2026/2027","km":0,"cor":"Preto","estilo":"Street","preco":18580.0,"fipe":18990.0,"entradaEm":"2026-04-22T17:49:24","capa":"img/estoque/981942.webp","nfotos":16,"nome":"NK 150","anuncio":"NK 150"},{"id":"981923","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"DK 160 S","ano":"2026/2027","km":0,"cor":"Preto","estilo":"Street","preco":16950.0,"fipe":17433.0,"entradaEm":"2026-04-22T17:39:37","capa":"img/estoque/981923.webp","nfotos":14,"nome":"DK 160 S","anuncio":"DK 160 S"},{"id":"981909","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"DK 160 S","ano":"2026/2027","km":0,"cor":"Azul","estilo":"Street","preco":16950.0,"fipe":17433.0,"entradaEm":"2026-04-22T17:33:48","capa":"img/estoque/981909.webp","nfotos":14,"nome":"DK 160 S","anuncio":"DK 160 S"},{"id":"850087","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"DR 160 S","ano":"2025/2026","km":0,"cor":"Vermelho","estilo":"Naked","preco":20900.0,"fipe":21694.0,"entradaEm":"2026-04-22T11:44:00","capa":"img/estoque/850087.webp","nfotos":15,"nome":"DR 160 S","anuncio":"DR 160 S"},{"id":"845822","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"T 350","ano":"2025/2026","km":0,"cor":"Laranja","estilo":"Trail","preco":32750.0,"fipe":35370.0,"entradaEm":"2026-04-22T10:16:56","capa":"img/estoque/845822.webp","nfotos":16,"nome":"T 350","anuncio":"T 350"},{"id":"971270","tipo":"Moto","zero":false,"marca":"Dafra","modelo":"CRUISYM 300","ano":"2025/2026","km":3250,"cor":"Azul","estilo":"Scooter","preco":31890.0,"fipe":31127.0,"entradaEm":"2026-04-10T11:09:10","capa":"img/estoque/971270.webp","nfotos":17,"nome":"CRUISYM 300","anuncio":"CRUISYM 300"},{"id":"965921","tipo":"Moto","zero":false,"marca":"Dafra","modelo":"CITYCOM HD 300i","ano":"2023/2024","km":47000,"cor":"Preto","estilo":"Scooter","preco":20890.0,"fipe":22337.0,"entradaEm":"2026-04-02T19:37:31","capa":"img/estoque/965921.webp","nfotos":14,"nome":"CITYCOM HD 300i","anuncio":"CITYCOM HD 300i"},{"id":"792782","tipo":"Moto","zero":false,"marca":"Zontes","modelo":"V 310","ano":"2023/2024","km":8763,"cor":"Branco","estilo":"Naked","preco":23890.0,"fipe":23327.0,"entradaEm":"2026-03-28T13:16:29","capa":"img/estoque/792782.webp","nfotos":16,"nome":"V 310","anuncio":"V 310"},{"id":"721777","tipo":"Moto","zero":false,"marca":"Dafra","modelo":"MAXSYM 400i","ano":"2022/2023","km":46837,"cor":"Branco","estilo":"Scooter","preco":29480.0,"fipe":27956.0,"entradaEm":"2026-03-28T12:52:27","capa":"img/estoque/721777.webp","nfotos":18,"nome":"MAXSYM 400i","anuncio":"MAXSYM 400i"},{"id":"727639","tipo":"Moto","zero":false,"marca":"Suzuki","modelo":"BURGMAN 650 EXECUTIVE/ 650","ano":"2016/2017","km":51133,"cor":"Branco","estilo":"Scooter","preco":38590.0,"fipe":37959.0,"entradaEm":"2026-03-28T12:28:31","capa":"img/estoque/727639.webp","nfotos":15,"nome":"Burgman 650 Executive","anuncio":"BURGMAN 650 EXECUTIVE/ 650"},{"id":"704460","tipo":"Moto","zero":false,"marca":"Kymco","modelo":"AK 550i ABS","ano":"2023/2024","km":17949,"cor":"Preto","estilo":"Scooter","preco":61890.0,"fipe":60896.0,"entradaEm":"2026-03-28T12:23:40","capa":"img/estoque/704460.webp","nfotos":19,"nome":"AK 550i ABS","anuncio":"AK 550i ABS"},{"id":"960159","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"DL 1050 V-STROM","ano":"2026/2027","km":0,"cor":"Verde","estilo":"Trail","preco":77600.0,"fipe":78887.0,"entradaEm":"2026-03-27T18:26:54","capa":"img/estoque/960159.webp","nfotos":16,"nome":"V-Strom 1050","anuncio":"DL 1050 V-STROM"},{"id":"947696","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"8S","ano":"2026/2026","km":0,"cor":"Prata","estilo":"Naked","preco":51500.0,"fipe":0,"entradaEm":"2026-03-14T16:21:17","capa":"img/estoque/947696.webp","nfotos":14,"nome":"GSX-8S","anuncio":"8S"},{"id":"947695","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"ABS","ano":"2026/2026","km":0,"cor":"Azul","estilo":"Naked","preco":51500.0,"fipe":0,"entradaEm":"2026-03-14T16:15:43","capa":"img/estoque/947695.webp","nfotos":15,"nome":"GSX-8S ABS","anuncio":"ABS"},{"id":"940242","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"GSX-8R","ano":"2026/2026","km":0,"cor":"Preto","estilo":"Naked","preco":56900.0,"fipe":60219.0,"entradaEm":"2026-03-06T13:31:37","capa":"img/estoque/940242.webp","nfotos":16,"nome":"GSX-8R","anuncio":"GSX-8R"},{"id":"760963","tipo":"Moto","zero":false,"marca":"Haojue","modelo":"DK 150 S","ano":"2022/2023","km":60141,"cor":"Vermelho","estilo":"Street","preco":13690.0,"fipe":13056.0,"entradaEm":"2026-02-02T08:29:28","capa":"img/estoque/760963.webp","nfotos":15,"nome":"DK 150 S","anuncio":"DK 150 S"},{"id":"908401","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"GSX-8R","ano":"2025/2026","km":0,"cor":"Amarelo","estilo":"Esportiva","preco":56900.0,"fipe":60219.0,"entradaEm":"2026-01-29T13:15:12","capa":"img/estoque/908401.webp","nfotos":15,"nome":"GSX-8R","anuncio":"GSX-8R"},{"id":"890973","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"DL 1050 V-STROM","ano":"2025/2026","km":0,"cor":"Cinza","estilo":"Trail","preco":77600.0,"fipe":78887.0,"entradaEm":"2026-01-10T12:42:59","capa":"img/estoque/890973.webp","nfotos":17,"nome":"V-Strom 1050","anuncio":"DL 1050 V-STROM"},{"id":"877054","tipo":"Carro","zero":false,"marca":"Chevrolet","modelo":"TRACKER Premier 1.2 Turbo 12V Flex Aut.","ano":"2022/2023","km":42900,"cor":"Preto","estilo":"SUV / Utilitário Esportivo","preco":105900.0,"fipe":104475.0,"entradaEm":"2025-12-18T17:09:27","capa":"img/estoque/877054.webp","nfotos":19,"nome":"TRACKER Premier 1.2 Turbo 12V Flex Aut.","anuncio":"TRACKER Premier 1.2 Turbo 12V Flex Aut."},{"id":"871098","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"DL 1050 V-STROM","ano":"2025/2026","km":0,"cor":"Preto","estilo":"Trail","preco":77600.0,"fipe":78887.0,"entradaEm":"2025-12-12T14:00:14","capa":"img/estoque/871098.webp","nfotos":18,"nome":"V-Strom 1050","anuncio":"DL 1050 V-STROM"},{"id":"623359","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"E 350","ano":"2025/2026","km":0,"cor":"Preto","estilo":"Scooter","preco":38650.0,"fipe":38868.0,"entradaEm":"2025-12-12T13:36:49","capa":"img/estoque/623359.webp","nfotos":13,"nome":"E 350","anuncio":"E 350"},{"id":"685223","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"350E","ano":"2025/2026","km":0,"cor":"Branco","estilo":"Scooter","preco":38650.0,"fipe":0,"entradaEm":"2025-12-12T13:32:15","capa":"img/estoque/685223.webp","nfotos":17,"nome":"350E","anuncio":"350E"},{"id":"857954","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"GSX-8R","ano":"2025/2026","km":0,"cor":"Prata","estilo":"Esportiva","preco":56900.0,"fipe":60219.0,"entradaEm":"2025-11-28T11:48:11","capa":"img/estoque/857954.webp","nfotos":18,"nome":"GSX-8R","anuncio":"GSX-8R"},{"id":"852234","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"NK 150","ano":"2025/2026","km":0,"cor":"Branco","estilo":"Trail","preco":18580.0,"fipe":18990.0,"entradaEm":"2025-11-21T15:56:08","capa":"img/estoque/852234.webp","nfotos":17,"nome":"NK 150","anuncio":"NK 150"},{"id":"850349","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"NK 150","ano":"2025/2026","km":0,"cor":"Vermelho","estilo":"Naked","preco":18580.0,"fipe":18990.0,"entradaEm":"2025-11-19T11:05:26","capa":"img/estoque/850349.webp","nfotos":15,"nome":"NK 150","anuncio":"NK 150"},{"id":"795968","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"V 350","ano":"2025/2026","km":0,"cor":"Dourado","estilo":"Custom","preco":29970.0,"fipe":33480.0,"entradaEm":"2025-09-15T17:54:01","capa":"img/estoque/795968.webp","nfotos":14,"nome":"V 350","anuncio":"V 350"},{"id":"786131","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"GSX-S 1000 GX","ano":"2025/2026","km":0,"cor":"Preto","estilo":"Trail","preco":98800.0,"fipe":98788.0,"entradaEm":"2025-09-03T13:32:56","capa":"img/estoque/786131.webp","nfotos":14,"nome":"GSX-S1000GX","anuncio":"GSX-S 1000 GX"},{"id":"767890","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"DL 800 V-STROM","ano":"2025/2025","km":0,"cor":"Preto","estilo":"Trail","preco":63800.0,"fipe":66557.0,"entradaEm":"2025-08-12T16:52:23","capa":"img/estoque/767890.webp","nfotos":14,"nome":"V-Strom 800","anuncio":"DL 800 V-STROM"},{"id":"703285","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"DL160 ABS","ano":"2025/2026","km":0,"cor":"Preto","estilo":"Trail","preco":21470.0,"fipe":0,"entradaEm":"2025-05-22T11:04:55","capa":"img/estoque/703285.webp","nfotos":13,"nome":"DL160 ABS","anuncio":"DL160 ABS"},{"id":"703044","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"DL160 ABS","ano":"2025/2026","km":0,"cor":"Vermelho","estilo":"","preco":21470.0,"fipe":0,"entradaEm":"2025-05-21T18:26:37","capa":"img/estoque/703044.webp","nfotos":13,"nome":"DL160 ABS","anuncio":"DL160 ABS"},{"id":"684167","tipo":"Moto","zero":true,"marca":"Suzuki","modelo":"GSX-8R","ano":"2025/2026","km":0,"cor":"Azul","estilo":"Esportiva","preco":56900.0,"fipe":60219.0,"entradaEm":"2025-05-16T10:10:00","capa":"img/estoque/684167.webp","nfotos":14,"nome":"GSX-8R","anuncio":"GSX-8R"},{"id":"692459","tipo":"Moto","zero":true,"marca":"Haojue","modelo":"ABS","ano":"2025/2026","km":0,"cor":"Vermelho","estilo":"Trail","preco":21470.0,"fipe":0,"entradaEm":"2025-05-07T18:39:56","capa":"img/estoque/692459.webp","nfotos":19,"nome":"DL160 ABS","anuncio":"ABS"},{"id":"686921","tipo":"Carro","zero":false,"marca":"Chevrolet","modelo":"ONIX HATCH PREM. 1.0 12V TB Flex 5p Aut.","ano":"2022/2023","km":18641,"cor":"Preto","estilo":"Hatch","preco":87900.0,"fipe":80210.0,"entradaEm":"2025-04-29T17:23:54","capa":"img/estoque/686921.webp","nfotos":12,"nome":"ONIX HATCH PREM. 1.0 12V TB Flex 5p Aut.","anuncio":"ONIX HATCH PREM. 1.0 12V TB Flex 5p Aut."},{"id":"623800","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"T350X","ano":"2025/2026","km":0,"cor":"Branco","estilo":"Trail","preco":35750.0,"fipe":0,"entradaEm":"2025-04-01T10:10:04","capa":"img/estoque/623800.webp","nfotos":11,"nome":"T350X","anuncio":"T350X"},{"id":"623824","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"T350X","ano":"2025/2026","km":0,"cor":"Preto","estilo":"Trail","preco":35750.0,"fipe":0,"entradaEm":"2025-04-01T10:09:44","capa":"img/estoque/623824.webp","nfotos":12,"nome":"T350X","anuncio":"T350X"},{"id":"636067","tipo":"Carro","zero":false,"marca":"Mitsubishi","modelo":"Eclipse Cross GLS 1.5 16V TB 165cv Aut.","ano":"2022/2023","km":40330,"cor":"Prata","estilo":"SUV / Utilitário Esportivo","preco":126900.0,"fipe":116210.0,"entradaEm":"2025-02-17T17:32:03","capa":"img/estoque/636067.webp","nfotos":15,"nome":"Eclipse Cross GLS 1.5 16V TB 165cv Aut.","anuncio":"Eclipse Cross GLS 1.5 16V TB 165cv Aut."},{"id":"632222","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"R 350","ano":"2026/2027","km":0,"cor":"Preto","estilo":"Naked","preco":29860.0,"fipe":31696.0,"entradaEm":"2025-02-12T11:43:53","capa":"img/estoque/632222.webp","nfotos":15,"nome":"R 350","anuncio":"R 350"},{"id":"628295","tipo":"Moto","zero":true,"marca":"Zontes","modelo":"T 350 X","ano":"2025/2026","km":0,"cor":"Branco","estilo":"Trail","preco":35750.0,"fipe":36513.0,"entradaEm":"2025-02-06T16:23:52","capa":"img/estoque/628295.webp","nfotos":11,"nome":"T 350 X","anuncio":"T 350 X"},{"id":"1059009","tipo":"Moto","zero":false,"marca":"Zontes","modelo":"E 350","ano":"2024/2025","km":18600,"cor":"Preto","estilo":"Scooter","preco":31900.0,"fipe":32740.0,"entradaEm":"2026-07-16T16:47:23","capa":"img/estoque/1059009.webp","nfotos":1,"nome":"E 350","anuncio":"E 350"},{"id":"824969","tipo":"Moto","zero":false,"marca":"Yamaha","modelo":"NMAX 160","ano":"2019/2020","km":70000,"cor":"Preto","estilo":"Scooter","preco":14890.0,"fipe":14933.0,"entradaEm":"2026-02-02T08:29:07","capa":"","nfotos":0,"nome":"NMAX 160","anuncio":"NMAX 160"},{"id":"232967","tipo":"Moto","zero":false,"marca":"BMW","modelo":"K 1300 S","ano":"2009/2009","km":31000,"cor":"Laranja","estilo":"Esportiva","preco":30900.0,"fipe":37712.0,"entradaEm":"2025-06-07T10:40:04","capa":"","nfotos":0,"nome":"K 1300 S","anuncio":"K 1300 S"},{"id":"394760","tipo":"Carro","zero":false,"marca":"Renault","modelo":"Master 2.3 dCi Chassi 16V Diesel","ano":"2021/2022","km":1,"cor":"Branco","estilo":"Van/Utilitário","preco":167168.0,"fipe":156088.0,"entradaEm":"2025-06-05T16:42:34","capa":"","nfotos":0,"nome":"Master 2.3 dCi Chassi 16V Diesel","anuncio":"Master 2.3 dCi Chassi 16V Diesel"},{"id":"257228","tipo":"Moto","zero":false,"marca":"Suzuki","modelo":"BURGMAN 650 EXECUTIVE/ 650","ano":"2014/2015","km":1,"cor":"Preto","estilo":"Scooter","preco":34900.0,"fipe":33950.0,"entradaEm":"2024-11-26T18:13:17","capa":"","nfotos":0,"nome":"Burgman 650 Executive","anuncio":"BURGMAN 650 EXECUTIVE/ 650"}];
const ACHADOS=[
 "O site da loja anuncia 98 veículos: 54 motos 0 km, 37 motos seminovas e 7 carros. A bio do Instagram e o site novo falam em “+150 motos em estoque”. Vale acertar o número.",
 "40 motos 0 km estão no site há mais de 180 dias, somando R$ 1,71 milhão. As duas V-Strom 800DE 2025/2025 estão anunciadas desde junho de 2024.",
 "5 motos 0 km ainda são ano-modelo 2025 ou anterior, com as 2027 já no pátio. Elas pedem uma condição especial antes de perder mais valor.",
 "O mesmo modelo 0 km aparece com preços diferentes: Zontes E 350 a R$ 38.650 e a R$ 45.800, Zontes V 350 a R$ 29.970 e a R$ 32.970, V-Strom 800 a R$ 63.800 e a R$ 64.900, Haojue DR 160 S em três preços.",
 "6 anúncios têm nome incompleto (“ABS”, “CBS”, “8S”, “350E”), o que atrapalha quem procura no site e no Google.",
 "12 anúncios estão sem FIPE, 4 sem foto e 2 com quilometragem de 1 km."];
function semente(){
  const D=n=>new Date(Date.now()-n*864e5).toISOString();
  const F=n=>new Date(Date.now()+n*864e5).toISOString();
  const H=(dias,h,m)=>{const d=new Date();d.setDate(d.getDate()+dias);d.setHours(h,m||0,0,0);return d.toISOString()};
  const M=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n);return mesKey(d.toISOString())};
  const ST={"1078907":"Reservada","940242":"Reservada","476149":"Test ride","947696":"Test ride","1010934":"Reservada"};
  const estoque=ESTOQUE_REAL.map((c,i)=>Object.assign({},c,{status:ST[c.id]||"Disponível",custo:Math.round(N(c.preco)*(c.zero?.89:.84)/100)*100,gastos:c.zero?0:[450,800,1200,600,950][i%5],exemplo:true}));
  const ex={exemplo:true};
  let li=0;const RESP=[0,0,3,2,28,5,140,4,9,7,0,18,2];
  const L=(nome,tel,moto,pag,troca,cnh,origem,status,dias,resumo,campanha)=>{const r=RESP[li++%RESP.length];return Object.assign({id:"l"+nome.replace(/\W/g,"").toLowerCase(),nome,telefone:tel,moto,pagamento:pag,troca,cnh,origem,status,criadoEm:D(dias),respondidoEm:status==="Novo"?null:new Date(Date.now()-dias*864e5+r*6e4).toISOString(),resumoIA:resumo,campanha:campanha||"",canal:"WhatsApp"},ex)};
  const leads=[
    L("Ricardo Tavares","(11) 98841-2290","V-Strom 800DE","Troca + financiamento","Honda XRE 300 2021","Tem CNH A","Anúncio (Meta)","Novo",.8,"Quer a 800DE para viajar com a esposa. Tem XRE 300 2021 com 22 mil km para dar na troca. Pediu simulação em 36x.","Big Trail: V-Strom 800DE"),
    L("Aline Moura","(11) 97520-3381","GSX-8S","Financiamento","","Tirando a CNH A","Instagram (sem anúncio)","Novo",.15,"Viu o post do Suzuki & Haojue Day. Está terminando a autoescola e quer saber a parcela com R$ 10 mil de entrada."),
    L("Felipe Gouveia","(11) 99310-4478","Hayabusa","À vista","","Tem CNH A","Site da loja","Qualificado",2,"Quer Hayabusa 2026 preta. Pergunta prazo de entrega se não tiver no pátio. Pagamento à vista.",""),
    L("Carla Nunes","(11) 96612-0915","Moto para trabalhar até R$ 20 mil","Consórcio Suzuki","","Tem CNH A","Google","Em conversa",3,"Faz entregas. Quer parcela baixa sem juros. Gostou da Haojue DR 160 S e da NK 150.","Busca consórcio de moto"),
    L("Marcelo Prado","(11) 98003-7741","GSX-S1000GT","Troca + à vista","BMW F 800 GT 2017","Tem CNH A","Webmotors","Qualificado",4,"Quer a GT vermelha. Tem F 800 GT 2017 com 41 mil km. Pediu avaliação e test ride no sábado."),
    L("Juliano Freitas","(11) 95541-6620","V-Strom 650XT","Financiamento","","Tem CNH A","OLX","Em conversa",5,"Primeira big trail. Perguntou a diferença entre a 650XT e a 800."),
    L("Patrícia Lemos","(11) 94420-8832","Kymco Downtown 350i","Financiamento","","Tem CNH A","Mercado Livre","Sem interesse",11,"Achou a parcela alta e vai esperar o 13º."),
    L("Gustavo Brito","(11) 93318-2207","GSX-8R","Financiamento","Yamaha MT-03 2022","Tem CNH A","Anúncio (Meta)","Virou negócio",9,"Quer trocar a MT-03 pela 8R preta. Nome limpo, renda comprovada.","Emplacamento grátis na linha GSX"),
    L("Renan Duarte","(11) 92201-5546","Zontes E 350","À vista","","Tem CNH A","Passou na loja","Virou negócio",13,"Passou na loja, viu a E 350 branca e voltou no dia seguinte."),
    L("Sabrina Telles","(11) 98777-1190","Scooter para a cidade","Ainda não sabe","","Sem CNH A","Anúncio (Meta)","Em conversa",6,"Quer scooter para ir ao trabalho. Ainda não tem CNH A. Indicamos a autoescola parceira.","Scooters Haojue e Kymco"),
    L("Diego Arantes","(11) 97661-4433","V-Strom 1050DE","Troca + financiamento","Suzuki V-Strom 650 2019","Tem CNH A","Site da Suzuki","Novo",1.5,"Cliente da casa: comprou a 650 aqui em 2019. Quer subir para a 1050DE."),
    L("Leandro Paiva","(11) 96550-2218","GSX-S1000GX","Financiamento","","Tem CNH A","Webmotors","Em conversa",7,"Perguntou da suspensão eletrônica e das revisões. Quer test ride.")];
  const Ng=(id,cliente,moto,valor,etapa,origem,pag,dias,fech,extra)=>Object.assign({id,cliente,moto,valor,etapa,origem,pagamento:pag,criadoEm:D(dias),atualizadoEm:D(Math.max(0,dias-2)),fechadoEm:fech!=null?D(fech):null,chegouVisita:["testride","proposta","ficha","fechado"].includes(etapa)},ex,extra||{});
  const negocios=[
    Ng("n1","Gustavo Brito","Suzuki GSX-8R 2026",56900,"ficha","Anúncio (Meta)","Troca + financiamento",9,null,{telefone:"(11) 93318-2207",motoId:"940242",troca:"Yamaha MT-03 2022"}),
    Ng("n2","Marcelo Prado","Suzuki GSX-S1000GT 2026",87600,"proposta","Webmotors","Troca + à vista",4,null,{telefone:"(11) 98003-7741",motoId:"1078907",troca:"BMW F 800 GT 2017"}),
    Ng("n3","Felipe Gouveia","Suzuki Hayabusa 2026",124500,"proposta","Site da loja","À vista",2,null,{telefone:"(11) 99310-4478",obs:"Encomenda à fábrica, cor preta."}),
    Ng("n4","Leandro Paiva","Suzuki GSX-S1000GX 2026",98800,"testride","Webmotors","Financiamento",7,null,{telefone:"(11) 96550-2218"}),
    Ng("n5","Juliano Freitas","Suzuki V-Strom 650XT 2027",57900,"contato","OLX","Financiamento",5),
    Ng("n6","Carla Nunes","Haojue DR 160 S 2026",20490,"ficha","Google","Consórcio Suzuki",3,null,{telefone:"(11) 96612-0915"}),
    Ng("n7","Renan Duarte","Zontes E 350 2026",38650,"fechado","Passou na loja","À vista",13,11,{telefone:"(11) 92201-5546"}),
    Ng("n8","Otávio Mendes","Suzuki V-Strom 800 2027",64900,"fechado","Anúncio (Meta)","Financiamento",40,31),
    Ng("n9","Bianca Rocha","Suzuki GSX-8S 2026",51500,"fechado","Instagram (sem anúncio)","Financiamento",22,16,{telefone:"(11) 91188-4420"}),
    Ng("n10","Wesley Campos","Haojue NK 150 2026",18580,"fechado","Google","Consórcio Suzuki",70,8),
    Ng("n11","Rafael Siqueira","Suzuki V-Strom 1050 2026",77600,"fechado","Webmotors","Troca + financiamento",30,4,{telefone:"(11) 99021-3387"}),
    Ng("n12","Lucas Amaral","Suzuki GSX-8R 2026",56900,"fechado","Anúncio (Meta)","Financiamento",75,64),
    Ng("n13","Tânia Ribeiro","Kymco AK 550i 2024",61890,"fechado","OLX","À vista",58,50),
    Ng("n14","Henrique Bastos","Suzuki V-Strom 800DE 2025",67500,"fechado","Site da Suzuki","Troca + financiamento",95,85),
    Ng("n15","Patrícia Lemos","Kymco Downtown 350i 2025",32890,"perdido","Mercado Livre","Financiamento",11,null,{motivoPerda:"Parcela não coube"}),
    Ng("n16","Vinícius Lopes","Suzuki GSX-S1000 2026",76900,"perdido","Anúncio (Meta)","Financiamento",25,null,{motivoPerda:"Comprou em outra concessionária"}),
    Ng("n17","André Pacheco","Suzuki V-Strom 800DE 2026",67500,"perdido","Webmotors","Troca + financiamento",20,null,{motivoPerda:"Avaliação da usada baixa"}),
    Ng("n18","Bruna Castilho","Haojue DK 160 S 2027",16950,"perdido","Anúncio (Meta)","Financiamento",16,null,{motivoPerda:"Ainda sem CNH"})];
  const TR=(id,cliente,tel,moto,quando,status,cnh,termo,consultor,resultado,obs,leadId)=>Object.assign({id,cliente,telefone:tel,moto,quando,status,cnh,termo,consultor,resultado:resultado||"",obs:obs||"",leadId:leadId||""},ex);
  const testrides=[
    TR("tr1","Marcelo Prado","(11) 98003-7741","GSX-S1000GT",H(1,10),"Confirmado","Sim","Assinado","Felipe","","Vem de BMW F 800 GT para avaliar a troca no mesmo dia.","lmarceloprado"),
    TR("tr2","Leandro Paiva","(11) 96550-2218","GSX-S1000GX",H(0,15,30),"Agendado","Sim","Pendente","Tati","","Veio pelo Suzuki & Haojue Day.","lleandropaiva"),
    TR("tr3","Juliano Freitas","(11) 95541-6620","V-Strom 650XT",H(2,9,30),"Agendado","Ainda não","Pendente","Felipe","","Quer andar na 650XT e na 800 no mesmo dia.","ljulianofreitas"),
    TR("tr4","Ricardo Tavares","(11) 98841-2290","V-Strom 800DE",H(3,11),"Agendado","Sim","Pendente","Tati","","Vem com a esposa na garupa? Confirmar regra da loja.","lricardotavares"),
    TR("tr5","Gustavo Brito","(11) 93318-2207","GSX-8R",H(-8,11),"Realizado","Sim","Assinado","Felipe","Virou proposta","","lgustavobrito"),
    TR("tr6","Bianca Rocha","(11) 91188-4420","GSX-8S",H(-20,10),"Realizado","Sim","Assinado","Tati","Virou proposta"),
    TR("tr7","Vinícius Lopes","(11) 97700-1122","GSX-8S",H(-24,16),"Realizado","Sim","Assinado","Felipe","Vai pensar"),
    TR("tr8","André Pacheco","(11) 96600-5544","V-Strom 800DE",H(-19,9,30),"Realizado","Sim","Assinado","Tati","Virou proposta"),
    TR("tr9","Cíntia Barros","(11) 95500-7781","GSX-8S",H(-6,14),"Não veio","Sim","Pendente","Felipe",""),
    TR("tr10","Paulo Kenji","(11) 94400-3312","Hayabusa",H(-3,10),"Realizado","Sim","Assinado","Tati","","Adorou. Quer pensar na cor.")];
  const Fi=(id,cliente,moto,banco,valorMoto,entrada,parcelas,taxa,status,dias,obs,neg)=>{const f={id,cliente,moto,banco,valorMoto,entrada,parcelas,taxa,status,enviadoEm:D(dias),obs:obs||"",negocioId:neg||""};f.financiado=valorMoto-entrada;f.valorParcela=parcela(f.financiado,taxa,parcelas);return Object.assign(f,ex)};
  const financiamentos=[
    Fi("f1","Gustavo Brito","Suzuki GSX-8R 2026","Santander",56900,22000,36,1.79,"Em análise",3,"","n1"),
    Fi("f2","Gustavo Brito","Suzuki GSX-8R 2026","BV",56900,22000,36,1.92,"Aprovado com ressalva",3,"Aprovou com entrada mínima de R$ 25 mil.","n1"),
    Fi("f3","Otávio Mendes","Suzuki V-Strom 800 2027","Itaú",64900,20000,48,1.85,"Pago à loja",34),
    Fi("f4","Bianca Rocha","Suzuki GSX-8S 2026","Santander",51500,15000,48,1.79,"Pago à loja",19),
    Fi("f5","Rafael Siqueira","Suzuki V-Strom 1050 2026","Bradesco",77600,35000,36,1.74,"Aprovado",6),
    Fi("f6","Vinícius Lopes","Suzuki GSX-S1000 2026","Pan",76900,8000,60,2.39,"Recusado",22,"Comprometimento de renda acima do limite."),
    Fi("f7","Leandro Paiva","Suzuki GSX-S1000GX 2026","BV",98800,30000,48,1.95,"Em análise",1)];
  const Co=(id,cliente,tel,moto,credito,prazo,status,vend,grupo,cota,cont,forma)=>Object.assign({id,cliente,telefone:tel,moto,credito,prazo,parcela:Math.round(credito*1.16/prazo*100)/100,status,vendidoEm:vend!=null?D(vend):null,grupo,cota,contempladaEm:cont!=null?D(cont):null,forma:forma||""},ex);
  const consorcios=[
    Co("c1","Carla Nunes","(11) 96612-0915","Haojue DR 160 S",20490,60,"Proposta",null,"",""),
    Co("c2","Edson Farias","(11) 98123-4411","Suzuki V-Strom 650XT",57900,70,"Contemplada",210,"1043","118",9,"Lance"),
    Co("c3","Mirela Santos","(11) 97012-3344","Suzuki GSX-8S",51500,60,"Contemplada",150,"1051","042",2,"Sorteio"),
    Co("c4","Wesley Campos","(11) 96001-2255","Haojue NK 150",18580,50,"Moto faturada",300,"0988","207",12,"Sorteio"),
    Co("c5","Jorge Lacerda","(11) 95090-6677","Suzuki V-Strom 800DE",67500,80,"Cota vendida",40,"1060","031"),
    Co("c6","Priscila Andrade","(11) 94080-1290","Zontes E 350",38650,60,"Cota vendida",18,"1062","095"),
    Co("c7","Tiago Moraes","(11) 93070-4411","Suzuki GSX-8R",56900,70,"Cota vendida",6,"1062","133"),
    Co("c8","Lúcia Ventura","(11) 92060-8833","Haojue Master Ride 150",14490,50,"Desistiu",120,"1012","066")];
  const T=(id,cliente,veiculo,ano,kmv,fipe,oferta,status,dias,estado)=>Object.assign({id,cliente,veiculo,ano,km:kmv,fipe,oferta,status,criadoEm:D(dias),estado:estado||"",preparo:oferta?Math.round(fipe*.03/100)*100:0,revenda:oferta?Math.round(fipe*1.01/100)*100:0},ex);
  const trocas=[
    T("t1","Ricardo Tavares","Honda XRE 300 Rally","2021",22000,21800,0,"Avaliar",.7),
    T("t2","Marcelo Prado","BMW F 800 GT","2017",41000,43900,38500,"Proposta feita",4,"Revisões na BMW, pneus com 60%."),
    T("t3","Gustavo Brito","Yamaha MT-03","2022",15800,26400,23000,"Aceita",8,"Único dono, escapamento original guardado."),
    T("t4","Diego Arantes","Suzuki V-Strom 650","2019",38000,40200,36000,"Avaliar",1.4,"Comprou aqui em 2019. Revisões em dia na Aliquantum."),
    T("t5","André Pacheco","Honda NC 750X","2018",52000,39800,31000,"Recusada",20,"Relação e pneus para trocar."),
    T("t6","Rafael Siqueira","Suzuki V-Strom 650XT","2020",29000,44600,40500,"Aceita",28,"Baú lateral e protetor de motor.")];
  const En=(id,cliente,tel,moto,cor,sinal,pedido,prev,status,obs)=>Object.assign({id,cliente,telefone:tel,moto,cor,sinal,pedidoEm:D(pedido),previsao:prev,status,obs:obs||"",criadoEm:D(pedido)},ex);
  const encomendas=[
    En("en1","Felipe Gouveia","(11) 99310-4478","Suzuki Hayabusa 2026","Preta",5000,1,F(25),"Pedido à fábrica","Cliente paga à vista na chegada."),
    En("en2","Sérgio Valadares","(11) 98200-1188","Suzuki V-Strom 1050DE 2027","Amarela",3000,24,F(6),"Em trânsito"),
    En("en3","Daniela Kato","(11) 97300-9911","Suzuki GSX-8R 2027","Azul",2000,32,D(3),"Confirmado pela fábrica","Fábrica não deu nova data."),
    En("en4","Marcos Teodoro","(11) 96400-2277","Suzuki GSX-S1000GX 2026","Cinza",5000,40,D(2),"Chegou na loja","Avisar o cliente e marcar a entrega técnica.")];
  const E=(id,cliente,tel,moto,valor,fase,prev,extra)=>Object.assign({id,cliente,telefone:tel,moto,valor,fase,previsaoEntrega:prev,criadoEm:D(10)},ex,extra||{});
  const entregas=[
    E("e1","Rafael Siqueira","(11) 99021-3387","Suzuki V-Strom 1050 2026",77600,"emplacamento",F(4),{negocioId:"n11",dataFaturamento:D(3)}),
    E("e2","Renan Duarte","(11) 92201-5546","Zontes E 350 2026",38650,"tecnica",H(0,16),{negocioId:"n7",dataFaturamento:D(10),dataEmplacamento:D(5),dataRevisao:D(1)}),
    E("e3","Bianca Rocha","(11) 91188-4420","Suzuki GSX-8S 2026",51500,"entregue",D(9),{negocioId:"n9",dataFaturamento:D(15),dataEmplacamento:D(12),dataRevisao:D(10),dataTecnica:D(9),dataEntrega:D(9)}),
    E("e4","Wesley Campos","(11) 96001-2255","Haojue NK 150 2026",18580,"revisao",F(1),{negocioId:"n10",dataFaturamento:D(7),dataEmplacamento:D(2),obs:"Consórcio contemplado"})];
  const O=(id,cliente,tel,moto,placa,kmv,servico,status,mec,valor,prev,entrada,extra)=>Object.assign({id,cliente,telefone:tel,moto,placa,km:kmv,servico,status,mecanico:mec,valor,previsao:prev,entradaEm:entrada},ex,extra||{});
  const os=[
    O("o1","Henrique Bastos","(11) 98455-1020","Suzuki V-Strom 800DE","FZK-2B41",6100,"Revisão periódica","Agendada","Edu",0,H(0,9),D(2)),
    O("o2","Camila Vieira","(11) 97344-2031","Suzuki GSX-8S","GHT-7C12",1040,"1ª revisão","Agendada","Rogério",0,H(1,10),D(1)),
    O("o3","Paulo Ernesto","(11) 96233-3042","Suzuki V-Strom 650XT","EYA-4F90",31200,"Pneus e freios","Em serviço","Edu",2380,H(0,17),D(1)),
    O("o4","Marta Quintana","(11) 95122-4053","Suzuki Burgman 400","FOP-9A33",18800,"Mecânica geral","Aguardando peça","Rogério",1650,F(4),D(8),{peca:"Correia CVT"}),
    O("o5","Eduardo Lins","(11) 94011-5064","Suzuki GSX-S1000GT","GBB-1H77",12400,"Garantia","Aguardando peça","Edu",0,F(9),D(6),{peca:"Sensor do quickshifter"}),
    O("o6","Sílvio Matsuda","(11) 93900-6075","Suzuki Hayabusa","FTR-3J58",9800,"Revisão periódica","Na oficina","Rogério",1290,H(1,17),D(0)),
    O("o7","Kátia Fernandes","(11) 92899-7086","Haojue DR 160 S","GKM-6E21",7300,"Revisão periódica","Pronta","Edu",420,D(0),D(2),{prontaEm:D(2)}),
    O("o8","Bruno Esteves","(11) 91788-8097","Zontes T 350 X","GHQ-2D08",4500,"Instalação de acessório","Pronta","Rogério",1890,D(0),D(1),{prontaEm:D(.3)}),
    O("o9","Otávio Mendes","(11) 98677-9108","Suzuki V-Strom 800","GLP-5K44",1020,"1ª revisão","Entregue","Edu",0,D(4),D(5),{entregueEm:D(4)}),
    O("o10","Lucas Amaral","(11) 97566-0119","Suzuki GSX-8R","GJS-8M10",6200,"Revisão periódica","Entregue","Rogério",980,D(2),D(3),{entregueEm:D(2)}),
    O("o11","Thiago Navarro","(11) 96455-1120","Suzuki V-Strom 1050","FYU-0P31",24800,"Diagnóstico eletrônico","Entregue","Edu",560,D(1),D(2),{entregueEm:D(1)}),
    O("o12","Regina Prates","(11) 95344-2131","Kymco Downtown 300i","EXQ-7T52",33100,"Pneus e freios","Entregue","Rogério",1740,D(6),D(7),{entregueEm:D(6)})];
  const R=(id,cliente,tel,moto,comprada,tipo,vence,status)=>Object.assign({id,cliente,telefone:tel,moto,compradaEm:D(comprada),tipo,venceEm:vence,status},ex);
  const revisoes=[
    R("r1","Bianca Rocha","(11) 91188-4420","Suzuki GSX-8S",9,"1ª revisão",F(171),"A avisar"),
    R("r2","Lucas Amaral","(11) 97566-0119","Suzuki GSX-8R",64,"1ª revisão",D(2),"Fez a revisão"),
    R("r3","Henrique Bastos","(11) 98455-1020","Suzuki V-Strom 800DE",85,"Revisão de 12 meses",F(1),"Agendou"),
    R("r4","Tânia Ribeiro","(11) 92011-3300","Kymco AK 550i",50,"1ª revisão",F(12),"A avisar"),
    R("r5","Carlos Eiji","(11) 93022-4411","Suzuki V-Strom 650XT",350,"Revisão de 12 meses",F(9),"A avisar"),
    R("r6","Fabiana Moreira","(11) 94033-5522","Suzuki GSX-S1000",530,"Revisão de 24 meses",F(21),"Avisado"),
    R("r7","Roberto Sales","(11) 95044-6633","Suzuki Hayabusa",720,"Revisão de 24 meses",D(12),"Avisado"),
    R("r8","Natália Brum","(11) 96055-7744","Zontes R 350",190,"1ª revisão",D(6),"A avisar"),
    R("r9","Jefferson Cruz","(11) 97066-8855","Suzuki V-Strom 1050DE",400,"Revisão de 12 meses",D(30),"Não vai fazer aqui"),
    R("r10","Simone Okada","(11) 98077-9966","Suzuki GSX-8S",380,"Revisão de 12 meses",D(20),"Fez a revisão"),
    R("r11","Alexandre Pinho","(11) 99088-1077","Suzuki V-Strom 800",200,"1ª revisão",D(15),"Fez a revisão")];
  const C=(nome,plataforma,mes,investimento,impressoes,cliques,leads)=>Object.assign({id:"k"+plataforma.replace(/\W/g,"").slice(0,6)+mes+nome.length,nome,plataforma,mes,investimento,impressoes,cliques,leads},ex);
  const campanhas=[
    C("Suzuki & Haojue Day: café da manhã e test ride","Meta Ads",M(0),700,33000,760,29),C("Emplacamento grátis na linha GSX","Meta Ads",M(0),900,38000,820,27),C("Big Trail: V-Strom 800DE","Meta Ads",M(0),1100,52000,1150,38),C("Scooters Haojue e Kymco","Meta Ads",M(0),600,41000,690,31),
    C("Plano OLX","OLX",M(0),890,0,0,24),C("Plano Webmotors","Webmotors",M(0),990,0,0,18),C("Anúncios Mercado Livre","Mercado Livre",M(0),450,0,0,9),C("Busca \"concessionária Suzuki SP\"","Google Ads",M(0),800,12400,560,19),C("Busca consórcio de moto","Google Ads",M(0),350,6100,240,11),
    C("Feirão de seminovas","Meta Ads",M(1),1600,70000,1510,52),C("Plano OLX","OLX",M(1),890,0,0,21),C("Plano Webmotors","Webmotors",M(1),990,0,0,16),C("Busca \"concessionária Suzuki SP\"","Google Ads",M(1),800,11800,530,17),
    C("Hayabusa: test ride","Meta Ads",M(2),1200,54000,1190,33),C("Plano OLX","OLX",M(2),890,0,0,19),C("Plano Webmotors","Webmotors",M(2),990,0,0,14),
    C("Post Suzuki & Haojue Day (05/12)","Instagram (sem anúncio)",M(0),0,4100,0,6),C("Post emplacamento grátis na linha GSX","Instagram (sem anúncio)",M(0),0,3600,0,5),C("Reel da fachada da loja","Instagram (sem anúncio)",M(1),0,5200,0,4),C("Reel entrega de moto na loja","Instagram (sem anúncio)",M(2),0,2900,0,2)];
  const instagram=[[5,1052,5200,410,9],[4,1071,5900,450,10],[3,1090,6100,430,9],[2,1118,7400,520,11],[1,1149,8300,610,13],[0,1181,9600,700,14]].map(([m,s,a,i,p])=>Object.assign({id:"i"+m,mes:M(m),seguidores:s,alcance:a,interacoes:i,posts:p},ex));
  return {_v:SEMENTE_V,leads,negocios,entregas,campanhas,instagram,estoque,financiamentos,consorcios,trocas,encomendas,testrides,os,revisoes,config:{estoqueAtualizado:"2026-12-05T19:30:00",achados:ACHADOS,ig:{seguidores:1181,seguindo:671,lidoEm:"2026-12-05T22:55:00"}}};
}
const slow=setTimeout(()=>{if(!S.loaded){S.dbState="slow";render()}},10000);
if(MODO==="demo"){
  ligarDb(demoDb());
  if(logado()){ME.name="Gerência";ME.ok=true;entrar()}else showLogin();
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
