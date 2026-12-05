(function(){
"use strict";
/* Painel Xtreme Ears: mesma base do painel Rosa França, adaptada para fábrica de fones in-ear moldados. Sem comissão. */
const LOJA={nome:"Xtreme Ears",ig:"@xtremeears",wa:"5511950295494",site:"xtremeears.com.br"};
const IC={
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 leads:'<path d="M5.5 18.5l1-3.4A7 7 0 1 1 9.2 18z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
 vendas:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
 catalogo:'<path d="M9 4.5a5 5 0 0 1 6.5 4.8c0 2.4-1.6 3.4-2.4 4.4-.7.9-.8 2-.8 3.3a2.5 2.5 0 0 1-5 0"/><path d="M11.5 9.5a1.6 1.6 0 1 1 1.6 1.6"/>',
 moldes:'<path d="M8 4.5c3.6-1.2 8 .9 8 5.3 0 2.6-1.8 3.6-2.6 4.8-.6.9-.4 2.2-1.2 3.3-1 1.4-3.4 1.6-4.4.1"/><path d="M6.5 8.5c0-1.2.6-2.4 1.5-3.2M10 9.5c.8-.9 2.6-.6 2.6.9 0 1.2-1.4 1.4-1.6 2.6"/>',
 producao:'<path d="M3.5 20V10l5 3V10l5 3V7l7 3.5V20z"/><path d="M7 16.5h2M11 16.5h2M15 16.5h2"/>',
 reparos:'<path d="M14.5 5.5a4 4 0 0 0-5 5L4 16l4 4 5.5-5.5a4 4 0 0 0 5-5l-2.6 2.6-2.4-.6-.6-2.4z"/>',
 garantias:'<path d="M12 3.5l7 2.5v5.5c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
 marketing:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
 instagram:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".7"/>',
 conexoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
 equipe:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const GRUPOS=[
 ["Principal",[["inicio","Visão geral"]]],
 ["Comercial",[["leads","Leads do WhatsApp"],["vendas","Funil de vendas"],["catalogo","Modelos e preços"]]],
 ["Fábrica",[["moldes","Pré-moldes"],["producao","Produção"]]],
 ["Pós-venda",[["reparos","Ajustes e reparos"],["garantias","Garantias"]]],
 ["Marketing",[["marketing","Anúncios e canais"],["instagram","Instagram"]]],
 ["Conta",[["conexoes","Integrações"],["equipe","Equipe e acessos"]]]];
const VIEWS=GRUPOS.flatMap(g=>g[1].map(v=>[v[0],v[1],g[0]]));

/* Cada funil tem um trabalho só, e um entrega para o outro:
   venda (até o pagamento) → pré-molde (o ouvido do cliente) → produção (a fábrica) → garantia → reparos */
const ETAPAS=[["contato","Primeiro contato"],["modelo","Escolhendo o modelo"],["orcamento","Orçamento enviado"],["pagamento","Esperando pagamento"],["fechado","Vendido"],["perdido","Não fechou"]];
const MOLDE_ST=["Encaminhado à fono","Consulta marcada","Molde feito","Chegou na fábrica","Aprovado","Refazer"];
const FASES=[["molde","Pré-molde"],["concha","Concha e arte"],["montagem","Montagem"],["teste","Teste acústico"],["envio","Enviado"],["entregue","Entregue"]];
const FASE_DATA={molde:"dataMolde",concha:"dataConcha",montagem:"dataMontagem",teste:"dataTeste",envio:"dataEnvio",entregue:"dataEntrega"};
const REP_FASES=[["recebido","Recebido"],["diagnostico","Diagnóstico"],["reparo","Em reparo"],["teste","Teste final"],["devolvido","Devolvido"]];
const REP_TIPOS=["Ajuste de encaixe","Driver sem som ou chiando","Cabo ou conector","Concha trincada","Limpeza e revisão","Troca de faceplate"];
const COBERTURAS=["Ajuste grátis (60 dias)","Garantia (1 ano)","Cabo (90 dias)","Pago pelo cliente"];
const PERFIS=["Músico de palco","Baterista","Cantor(a)","Técnico de som","Audiófilo","Gamer / streamer","Piloto","Proteção auditiva"];
const ORIGENS=["Anúncio (Meta)","Google","Loja online","Instagram (sem anúncio)","Indicação de artista","Fono parceira","Indicação de cliente"];
const CANAIS=[["Meta Ads","Anúncio (Meta)"],["Google Ads","Google"],["Google Shopping","Loja online"],["Instagram (sem anúncio)","Instagram (sem anúncio)"]];
const LEAD_STATUS=["Novo","Em conversa","Qualificado","Virou negócio","Sem interesse"];
const LINHAS=["Custom PRO","Universal","Proteção auditiva","Acessórios"];
const MOTIVOS=["Achou caro","Sem fono perto","Não quis esperar 4 semanas","Comprou um universal","Comprou de outra marca","Não respondeu mais"];
const MOTIVOS_REFACAO=["Não passou da 2ª curva","Bolha ou falha no molde","Faltou hélix ou concha","Feito de boca fechada","Deformou no envio"];
const PRAZO=28; /* dias de fábrica depois do molde aprovado (cerca de 4 semanas, como a loja informa) */
const S={leads:[],negocios:[],moldes:[],ordens:[],reparos:[],campanhas:[],instagram:[],catalogo:[],parceiros:[],config:{},loaded:false,db:null,dbState:"loading",periodo:"90",leadFiltro:"Todos",linhaFiltro:"Custom PRO",ordFiltro:"ativas",moldeFiltro:"Em aberto"};
const main=document.getElementById("main"),nav=document.getElementById("nav");

/* ---------- utilidades ---------- */
const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const N=v=>{const n=Number(v);return isFinite(n)?n:0};
const brl=v=>N(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0});
const brl2=v=>N(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL",minimumFractionDigits:2,maximumFractionDigits:2});
const int=v=>Math.round(N(v)).toLocaleString("pt-BR");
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
const addDias=(iso,n)=>iso?new Date(new Date(iso).getTime()+n*864e5).toISOString():null;
const diasEntre=(a,b)=>a&&b?(new Date(b)-new Date(a))/864e5:null;
const etapaNome=k=>(ETAPAS.find(e=>e[0]===k)||[k,k])[1];
const faseNome=k=>(FASES.find(f=>f[0]===k)||[k,k])[1];
const repNome=k=>(REP_FASES.find(f=>f[0]===k)||[k,k])[1];
const minResp=l=>l.respondidoEm?Math.max(0,(new Date(l.respondidoEm)-new Date(l.criadoEm))/6e4):null;
const fmtMin=m=>m==null?"—":m<60?Math.round(m)+" min":m<1440?(m/60).toLocaleString("pt-BR",{maximumFractionDigits:1})+" h":Math.round(m/1440)+" dias";
const waLink=(tel,msg)=>{const n=String(tel||"").replace(/\D/g,"");if(!n)return "";return "https://wa.me/"+(n.length<=11?"55"+n:n)+(msg?"?text="+encodeURIComponent(msg):"")};
const safeImg=u=>/^(img\/|https:\/\/)/.test(String(u||""))?u:"";
const primeiro=n=>String(n||"").split(" ")[0];
function toast(msg){const t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
const prodDe=id=>S.catalogo.find(p=>String(p.id)===String(id));
const prodImg=id=>{const p=prodDe(id);return p&&safeImg(p.img)};
const thumbP=id=>{const u=prodImg(id);return u?'<img src="'+esc(u)+'" alt="" loading="lazy">':'<img alt="">'};
const parceiroDe=id=>S.parceiros.find(p=>String(p.id)===String(id));
const ordemDe=id=>S.ordens.find(o=>String(o.id)===String(id));
/* prazo da fábrica: conta a partir do molde aprovado */
const previsao=o=>o.previsao||(o.dataMolde?addDias(o.dataMolde,PRAZO):null);
const atrasada=o=>!["envio","entregue"].includes(o.fase)&&previsao(o)&&daysAgo(previsao(o))>0;
const diasFabrica=o=>o.dataMolde?Math.max(0,Math.floor(daysAgo(o.dataMolde)-(o.dataEnvio?daysAgo(o.dataEnvio):0))):null;
/* garantia: ajuste 60 dias, cabo 90 dias, fone 1 ano, contados da entrega */
const garantia=o=>{const e=o.dataEntrega;if(!e)return null;const d=daysAgo(e);return {ajuste:addDias(e,60),cabo:addDias(e,90),ate:addDias(e,365),restaAjuste:60-d,restaCabo:90-d,resta:365-d}};
const nivelGar=r=>r<0?"neutral":r<=30?"bad":r<=90?"mid":"good";

/* ---------- regras de "deu bom ou ruim" ---------- */
function veredCanal(c){
  const leads=N(c.leads),inv=N(c.investimento);
  if(c.plataforma==="Instagram (sem anúncio)")return {nivel:"neutral",rot:"Sem custo",txt:"Post sem anúncio pago."};
  if(!leads)return {nivel:inv>0?"bad":"neutral",rot:inv>0?"Fraco":"Sem dados",txt:inv>0?"Gastou e ainda não trouxe contatos.":""};
  const cpl=inv/leads;
  if(cpl<=40)return {nivel:"good",rot:"Deu bom",txt:"Cada contato custou "+brl2(cpl)+". Bom para fone de R$ 2 a 19 mil."};
  if(cpl<=80)return {nivel:"mid",rot:"Na média",txt:"Cada contato custou "+brl2(cpl)+". Dá para melhorar."};
  return {nivel:"bad",rot:"Caro",txt:"Cada contato custou "+brl2(cpl)+". Está caro."};
}

/* ---------- navegação ---------- */
function curView(){const h=(location.hash||"").slice(1);return VIEWS.some(v=>v[0]===h)?h:"inicio"}
function renderNav(){
  const c=curView();
  const badge={leads:S.leads.filter(l=>l.status==="Novo").length,moldes:S.moldes.filter(m=>["Chegou na fábrica","Refazer"].includes(m.status)).length,producao:S.ordens.filter(atrasada).length,reparos:S.reparos.filter(r=>r.fase!=="devolvido").length};
  nav.innerHTML=GRUPOS.map(([g,items])=>'<div class="grp">'+esc(g)+'</div>'+items.map(([k,l])=>'<a href="#'+k+'" class="'+(k===c?"on":"")+'"'+(k===c?' aria-current="page"':"")+'>'+svg(k)+'<span>'+esc(l)+'</span>'+(badge[k]?'<span class="badge">'+badge[k]+'</span>':"")+'</a>').join("")).join("");
  const v=VIEWS.find(x=>x[0]===c);document.getElementById("crumb").innerHTML=esc(v[2])+' / <b>'+esc(v[1])+'</b>';
}
window.addEventListener("hashchange",()=>{document.getElementById("app").classList.remove("open");renderNav();render();window.scrollTo(0,0)});

function head(eyebrow,title,sub,actions){
  return '<div class="top"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+esc(title)+'</h1>'+(sub?'<p class="sub">'+esc(sub)+'</p>':"")+'</div><div class="controls">'+(actions||"")+'</div></div>';
}
function alertas(){
  const al=[];
  S.leads.filter(l=>l.status==="Novo"&&daysAgo(l.criadoEm)>1/12).forEach(l=>al.push(["bad",esc(l.nome)+" chamou no WhatsApp "+esc(ago(l.criadoEm))+(l.modelo?" perguntando do "+esc(l.modelo):"")+" e ainda não foi atendido.","leads"]));
  S.negocios.filter(n=>n.etapa==="orcamento"&&daysAgo(n.atualizadoEm)>3).forEach(n=>al.push(["mid","Orçamento de "+esc(n.cliente)+" ("+esc(n.modelo||"")+", "+brl(n.valor)+") sem resposta "+esc(ago(n.atualizadoEm))+".","vendas"]));
  S.negocios.filter(n=>n.etapa==="pagamento"&&daysAgo(n.atualizadoEm)>4).forEach(n=>al.push(["mid",esc(n.cliente)+" pediu o link de pagamento "+esc(ago(n.atualizadoEm))+" e ainda não pagou.","vendas"]));
  S.moldes.filter(m=>m.status==="Encaminhado à fono"&&daysAgo(m.criadoEm)>7).forEach(m=>al.push(["mid",esc(m.cliente)+" pagou "+esc(ago(m.criadoEm))+" e ainda não marcou o pré-molde. O fone não começa sem ele.","moldes"]));
  S.moldes.filter(m=>m.status==="Molde feito"&&daysAgo(m.feitoEm)>6).forEach(m=>al.push(["mid","O molde de "+esc(m.cliente)+" foi feito "+esc(ago(m.feitoEm))+" e não chegou na fábrica.","moldes"]));
  S.moldes.filter(m=>m.status==="Chegou na fábrica").forEach(m=>al.push(["mid","Molde de "+esc(m.cliente)+" chegou e espera aprovação por foto ou vídeo.","moldes"]));
  S.moldes.filter(m=>m.status==="Refazer").forEach(m=>al.push(["bad","Molde de "+esc(m.cliente)+" precisa ser refeito ("+esc(m.motivoRefacao||"motivo não anotado")+").","moldes"]));
  S.ordens.filter(atrasada).forEach(o=>al.push(["bad",esc(o.modelo)+" de "+esc(o.cliente)+" passou do prazo ("+esc(dtFull(previsao(o)))+"), está em "+esc(faseNome(o.fase).toLowerCase())+".","producao"]));
  S.reparos.filter(r=>r.fase!=="devolvido"&&daysAgo(r.criadoEm)>10).forEach(r=>al.push(["mid","Reparo de "+esc(r.cliente)+" ("+esc(r.tipo)+") aberto "+esc(ago(r.criadoEm))+".","reparos"]));
  const venc=S.ordens.map(o=>[o,garantia(o)]).filter(([o,g])=>g&&g.resta>=0&&g.resta<=30);
  if(venc.length)al.push(["mid",venc.length+(venc.length===1?" garantia vence":" garantias vencem")+" nos próximos 30 dias. Bom momento para oferecer revisão.","garantias"]);
  const lixo=(S.config.lojaAvisos||[]).length;
  if(lixo)al.push(["mid",lixo+" produtos de teste ou cópia estão visíveis na loja online.","catalogo"]);
  return al;
}
function renderTop(){
  const al=alertas(),c=document.getElementById("sinoCnt");c.hidden=!al.length;c.textContent=al.length;
  document.getElementById("sinoPop").innerHTML='<div class="pop-h"><b>Avisos</b><span class="faint">'+al.length+' pendente'+(al.length===1?"":"s")+'</span></div>'+(al.length?'<ul>'+al.map(([n,t,v])=>'<li><a href="#'+v+'"><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+'</span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:16px">Nada pendente.</p>');
  const sel=document.getElementById("periodo");
  sel.innerHTML=[["30","Últimos 30 dias"],["90","Últimos 90 dias"],["tudo","Todo o histórico"]].map(([v,l])=>'<option value="'+v+'"'+(S.periodo===v?" selected":"")+'>'+l+'</option>').join("");
}
function exemploBanner(extra){
  const tem=[...S.leads,...S.negocios,...S.moldes,...S.ordens,...S.reparos,...S.campanhas].some(x=>x.exemplo);
  return tem?'<div class="banner"><b>Dados de exemplo.</b><span>'+(extra||"Clientes, fonos e números abaixo são ilustrativos. Modelos e preços são os da loja. Os exemplos saem quando o WhatsApp, a Shopify e o Meta forem conectados.")+'</span></div>':"";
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
    s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+Math.max(h,1)+'" rx="5" fill="'+(last?"var(--sig)":"color-mix(in srgb,var(--ink) 78%,var(--surface))")+'"/>';
    s+='<text x="'+(x+w/2)+'" y="'+(y-6)+'" text-anchor="middle" style="font-weight:700;fill:var(--ink)">'+esc(fmt(it.v))+'</text>';
    s+='<text x="'+(x+w/2)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(it.l)+'</text>'});
  return '<div class="chart">'+s+'</svg></div>';
}
function barras(rows,fmt,cor){
  if(!rows.length)return '<div class="empty">Ainda sem dados neste período.</div>';
  const mx=Math.max(...rows.map(r=>r[1]),1);
  return '<div class="funnel">'+rows.map(([l,v,c])=>'<div class="row"><span>'+esc(l)+'</span><div class="bar"><span style="width:'+(v/mx*100)+'%'+((c||cor)?';background:var(--'+(c||cor)+')':"")+'"></span></div><b class="num" style="text-align:right">'+esc((fmt||int)(v))+'</b></div>').join("")+'</div>';
}
function kpi(l,v,h,cls){return '<div class="kpi '+(cls||"")+'"><span class="l">'+esc(l)+'</span><span class="v">'+esc(v)+'</span><span class="h">'+esc(h)+'</span></div>'}
const iniciais=n=>String(n||"?").trim().split(/\s+/).slice(0,2).map(p=>p[0]||"").join("").toUpperCase()||"?";
const media=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function steps(lista,atual,datas,feito){
  const i=lista.findIndex(f=>f[0]===atual);
  return '<div class="steps" style="--n:'+lista.length+'">'+lista.map(([k,l],j)=>'<div class="step '+(feito||j<i?"done":j===i?"now":"todo")+'"><div class="ln"></div><b>'+esc(l)+'</b><span class="faint num">'+(datas[k]?esc(dt(datas[k])):"—")+'</span></div>').join("")+'</div>'+'<div class="stepcap">'+(feito?"Concluído":"Etapa "+(i+1)+" de "+lista.length+": <b>"+esc((lista[i]||["",""])[1])+"</b>")+'</div>';
}

/* ---------- visões ---------- */
function vInicio(){
  const leads=S.leads.filter(l=>inPeriod(l.criadoEm));
  const vend=S.negocios.filter(n=>n.etapa==="fechado"&&inPeriod(n.fechadoEm));
  const fat=vend.reduce((a,n)=>a+N(n.valor),0);
  const ativas=S.ordens.filter(o=>!["envio","entregue"].includes(o.fase));
  const atr=ativas.filter(atrasada).length;
  const fab=media(S.ordens.filter(o=>o.dataMolde&&o.dataEnvio&&inPeriod(o.dataEnvio)).map(o=>diasEntre(o.dataMolde,o.dataEnvio)));
  const mp=S.moldes.filter(m=>inPeriod(m.criadoEm)&&(["Aprovado","Refazer"].includes(m.status)||m.refeito));
  const ref=mp.length?mp.filter(m=>m.status==="Refazer"||m.refeito).length/mp.length:null;
  const negs=S.negocios.filter(n=>inPeriod(n.criadoEm));
  const funil=[["Contatos",leads.length+negs.filter(n=>!n.leadId).length],["Viraram negócio",negs.length],["Receberam orçamento",negs.filter(n=>["orcamento","pagamento","fechado"].includes(n.etapa)||n.orcou).length],["Compraram",negs.filter(n=>n.etapa==="fechado").length]];
  const fmax=Math.max(funil[0][1],1);
  const al=alertas();
  const porOrigem={};leads.forEach(l=>{const k=l.origem||"—";porOrigem[k]=(porOrigem[k]||0)+1});
  const vMes={};S.negocios.filter(n=>n.etapa==="fechado").forEach(n=>{const k=mesKey(n.fechadoEm);vMes[k]=(vMes[k]||0)+N(n.valor)});
  const porModelo={};vend.forEach(n=>{const k=n.modelo||"—";porModelo[k]=(porModelo[k]||0)+1});
  return head("Visão geral","Como está a Xtreme Ears","O que entrou, o que está na fábrica e o que precisa de atenção hoje.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Contatos novos",int(leads.length),"pessoas que chamaram")
   +kpi("Fones vendidos",int(vend.length),brl(fat)+" em vendas")
   +kpi("Ticket médio",vend.length?brl(fat/vend.length):"—","por venda no período")
   +kpi("Tempo de fábrica",fab!=null?Math.round(fab)+" dias":"—","do molde aprovado ao envio · meta "+PRAZO)
   +kpi("Molde refeito",ref!=null?pct(ref,0):"—","dos pré-moldes avaliados")
   +kpi("Na fábrica agora",int(ativas.length)+" fones",atr?atr+" fora do prazo":"todos no prazo","accent")
   +'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Precisa de atenção</h2><p>'+al.length+(al.length===1?" item":" itens")+'</p></div>'
   +(al.length?'<ul class="alerts">'+al.slice(0,7).map(([n,t,v])=>'<li><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span><a href="#'+v+'" style="color:inherit;text-decoration:none">'+t+'</a></span></li>').join("")+'</ul>':'<div class="empty">Tudo em dia.</div>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Do contato à venda</h2><p>no período escolhido</p></div><div class="funnel">'
   +funil.map(([l,v])=>'<div class="row"><span>'+l+'</span><div class="bar"><span style="width:'+(v/fmax*100)+'%"></span></div><b class="num" style="text-align:right">'+int(v)+'</b></div>').join("")
   +'</div><p class="faint">'+(funil[0][1]?"De cada 100 contatos, "+Math.round(funil[3][1]/funil[0][1]*100)+" compraram.":"")+'</p></section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Fila da fábrica</h2><a class="btn sm" href="#producao">Ver produção</a></div>'+barras(FASES.slice(0,4).map(([k,l])=>[l,S.ordens.filter(o=>o.fase===k).length,null]))+'<p class="faint">Fones pagos, do pré-molde até o teste final.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Modelos mais vendidos</h2><p>no período</p></div>'+barras(Object.entries(porModelo).sort((a,b)=>b[1]-a[1]).slice(0,6))+'</section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>De onde vêm os contatos</h2><p>no período</p></div>'+barChart(Object.entries(porOrigem).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>({l:k.replace("Anúncio (Meta)","Meta").replace("Instagram (sem anúncio)","Instagram").replace("Indicação de artista","Artista").replace("Indicação de cliente","Cliente").replace("Fono parceira","Fono").replace("Loja online","Loja"),v})),int,true)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Vendas por mês</h2><p>todas as origens</p></div>'+barChart(Object.keys(vMes).sort().slice(-6).map(k=>({l:mesNome(k),v:vMes[k]})),v=>v>=1000?"R$ "+Math.round(v/1000)+" mil":brl(v))+'</section>'
   +'</div>';
}

function vLeads(){
  const filtros=["Todos",...LEAD_STATUS];
  let ls=S.leads.slice().sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
  if(S.leadFiltro!=="Todos")ls=ls.filter(l=>l.status===S.leadFiltro);
  const cont=k=>k==="Todos"?S.leads.length:S.leads.filter(l=>l.status===k).length;
  const per=S.leads.filter(l=>inPeriod(l.criadoEm));const rs=per.map(minResp).filter(x=>x!=null);const med=media(rs);const r5=rs.filter(x=>x<=5).length;
  const perf={};per.forEach(l=>{const k=l.perfil||"—";perf[k]=(perf[k]||0)+1});
  return head("Leads do WhatsApp","Quem chamou a Xtreme Ears","Cada pessoa que mandou mensagem, com o que faz (palco, estúdio, game), o modelo que perguntou e a cidade, que diz qual fono parceira atende.",'<button class="btn pri" data-act="novoLead">Adicionar contato</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Contatos no período",int(per.length),int(per.filter(l=>l.status==="Novo").length)+" esperando resposta")+kpi("Tempo médio de resposta",fmtMin(med),"do primeiro oi até a resposta")+kpi("Respondidos em até 5 min",rs.length?pct(r5/rs.length,0):"—","quem responde rápido vende mais")+kpi("Viraram negócio",per.length?pct(per.filter(l=>l.status==="Virou negócio").length/per.length,0):"—","dos contatos do período","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Quem está procurando</h2><p>perfil dos contatos no período</p></div>'+barras(Object.entries(perf).sort((a,b)=>b[1]-a[1]))+'</section>'
   +'<div class="chips-filter">'+filtros.map(f=>'<button data-act="filtroLead" data-v="'+esc(f)+'" class="'+(S.leadFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(l=>{
      const st=l.status==="Novo"?"bad":l.status==="Virou negócio"?"good":l.status==="Sem interesse"?"neutral":"mid";
      return '<article class="lead"><div><div class="who"><b>'+esc(l.nome)+'</b><span class="chip '+st+'">'+esc(l.status)+'</span>'+(l.perfil?'<span class="tag">'+esc(l.perfil)+'</span>':"")+'</div>'
       +'<div class="faint">'+esc(l.telefone)+' · quer <b>'+esc(l.modelo||"modelo não informado")+'</b>'+(l.uso?' · '+esc(l.uso):"")+(l.cidade?' · '+esc(l.cidade):"")+' · veio de <b>'+esc(l.origem||"—")+'</b>'+(l.campanha?' ('+esc(l.campanha)+')':"")+' · '+esc(ago(l.criadoEm))+(minResp(l)!=null?' · respondido em '+fmtMin(minResp(l)):"")+'</div></div>'
       +'<div class="acts"><select data-act="statusLead" data-id="'+esc(l.id)+'" aria-label="Situação do contato">'+LEAD_STATUS.map(s=>'<option'+(s===l.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
       +(l.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(l.telefone))+'">WhatsApp</a>':"")
       +(l.status!=="Virou negócio"?'<button class="btn sm" data-act="leadParaNegocio" data-id="'+esc(l.id)+'">Criar negócio</button>':"")+'</div>'
       +(l.resumoIA?'<div class="ia"><b>Resumo do atendente:</b> '+esc(l.resumoIA)+'</div>':"")+'</article>'}).join("")+'</div>'
     :'<div class="empty">Nenhum contato aqui ainda. Quando o atendente do WhatsApp estiver ligado, cada conversa nova aparece nesta lista sozinha.</div>');
}

function vVendas(){
  const cols=ETAPAS.map(([k,l])=>{const it=S.negocios.filter(n=>n.etapa===k).sort((a,b)=>String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)));return {k,l,it,tot:it.reduce((a,n)=>a+N(n.valor),0)}});
  const aberto=S.negocios.filter(n=>!["fechado","perdido"].includes(n.etapa));
  const vendMes=S.negocios.filter(n=>n.etapa==="fechado"&&mesKey(n.fechadoEm)===mesKey(new Date().toISOString()));
  const ciclo=media(S.negocios.filter(n=>n.etapa==="fechado"&&inPeriod(n.fechadoEm)).map(n=>diasEntre(n.criadoEm,n.fechadoEm)).filter(x=>x!=null));
  return head("Funil de vendas","Negócios em andamento","Da primeira conversa até o pagamento. Quando vende, o pedido vai para a fábrica com um clique. Arraste o cartão ou mude a etapa nele.",'<button class="btn pri" data-act="novoNegocio">Novo negócio</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Em negociação",int(aberto.length),brl(aberto.reduce((a,n)=>a+N(n.valor),0))+" em fones")+kpi("Esperando pagamento",int(cols[3].it.length),brl(cols[3].tot))+kpi("Tempo até fechar",ciclo!=null?Math.round(ciclo)+" dias":"—","do primeiro contato ao pagamento")+kpi("Vendidos no mês",int(vendMes.length),brl(vendMes.reduce((a,n)=>a+N(n.valor),0)),"accent")+'</div>'
   +'<div class="board">'+cols.map(c=>'<div class="col" data-col="'+c.k+'"><div class="col-h"><b>'+esc(c.l)+' · '+c.it.length+'</b><span class="num">'+brl(c.tot)+'</span></div>'
     +(c.it.length?c.it.map(n=>{const temOrd=S.ordens.some(o=>o.negocioId===n.id);return '<div class="card" draggable="true" data-neg="'+esc(n.id)+'" title="Clique para editar"><span class="t">'+esc(n.cliente)+'</span><span class="carro">'+esc(n.modelo||"modelo a definir")+'</span>'
       +(n.perfil||n.personalizacao?'<span class="faint">'+esc([n.perfil,n.personalizacao].filter(Boolean).join(" · "))+'</span>':"")
       +'<div class="meta"><b class="num">'+brl(n.valor)+'</b><span class="tag">'+esc(n.origem||"—")+'</span></div>'
       +(n.etapa==="perdido"&&n.motivoPerda?'<span class="chip bad" style="align-self:flex-start">'+esc(n.motivoPerda)+'</span>':"")
       +'<div class="meta"><span class="faint">'+(n.etapa==="fechado"?"pagou "+esc(dt(n.fechadoEm)):"mexido "+esc(ago(n.atualizadoEm)))+'</span>'
       +'<select data-act="etapaNeg" data-id="'+esc(n.id)+'" aria-label="Mudar etapa">'+ETAPAS.map(([k,l])=>'<option value="'+k+'"'+(k===n.etapa?" selected":"")+'>'+l+'</option>').join("")+'</select></div>'
       +(n.etapa==="fechado"&&!temOrd?'<button class="btn sm pri" data-act="abrirOrdem" data-id="'+esc(n.id)+'">Mandar para a fábrica</button>':"")
       +(n.etapa==="fechado"&&temOrd?'<a class="btn sm" href="#producao">Ver na produção</a>':"")+'</div>'}).join(""):'<p class="faint" style="padding:4px">Vazio</p>')
     +'</div>').join("")+'</div>'
   +(()=>{const ps=S.negocios.filter(n=>n.etapa==="perdido"&&inPeriod(n.atualizadoEm));if(!ps.length)return "";const m={};ps.forEach(n=>{const k=n.motivoPerda||"Sem motivo anotado";m[k]=(m[k]||0)+1});
      return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2><p>'+ps.length+' negócio'+(ps.length===1?"":"s")+' perdido'+(ps.length===1?"":"s")+' no período</p></div>'+barras(Object.entries(m).sort((a,b)=>b[1]-a[1]),null,"bad")+'<p class="faint">“Sem fono perto” e “Não quis esperar” se resolvem com a rede de fonos e com o universal como ponte até o moldado chegar.</p></section>'})();
}

function vCatalogo(){
  const todos=S.catalogo;
  const cont=k=>k==="Todos"?todos.length:todos.filter(p=>p.linha===k).length;
  let ps=todos.slice();if(S.linhaFiltro!=="Todos")ps=ps.filter(p=>p.linha===S.linhaFiltro);
  ps.sort((a,b)=>N(a.preco)-N(b.preco));
  const vend=S.negocios.filter(n=>n.etapa==="fechado"&&inPeriod(n.fechadoEm));
  const vDe=id=>vend.filter(n=>String(n.modeloId)===String(id));
  const custom=vend.filter(n=>{const p=prodDe(n.modeloId);return p&&p.linha==="Custom PRO"});
  const avisos=S.config.lojaAvisos||[];
  return head("Modelos e preços","O que a Xtreme Ears vende","Modelos e preços lidos da loja online em "+dtFull(S.config.catalogoLido)+". Os moldados (Custom PRO) mostram o preço de partida; cor, arte e cabo mudam o valor.",'<button class="btn pri" data-act="novoProduto">Cadastrar modelo</button>')
   +stateMsg()
   +'<div class="kpis">'+kpi("Modelos na loja",int(todos.filter(p=>p.ativo!==false).length),int(cont("Custom PRO"))+" moldados sob medida")+kpi("Vendas no período",int(vend.length),brl(vend.reduce((a,n)=>a+N(n.valor),0)))+kpi("Moldados",vend.length?pct(custom.length/vend.length,0):"—","das vendas são Custom PRO")+kpi("Mais vendido",(()=>{const m={};vend.forEach(n=>m[n.modelo]=(m[n.modelo]||0)+1);const t=Object.entries(m).sort((a,b)=>b[1]-a[1])[0];return t?t[0]:"—"})(),"no período","accent")+'</div>'
   +(avisos.length?'<section class="panel"><div class="panel-h"><h2>Arrumar na loja online</h2><span class="chip mid">'+avisos.length+' itens</span></div><p class="muted">Estes produtos aparecem para quem visita a loja e para o Google, mas não são produtos de verdade. Ocultar na Shopify evita confusão de preço.</p><ul class="wlist">'+avisos.map(a=>'<li><span><b>'+esc(a.titulo)+'</b><br><span class="faint">'+esc(a.porque)+'</span></span><span class="num">'+(a.preco?brl(a.preco):"")+'</span></li>').join("")+'</ul></section>':"")
   +'<div class="chips-filter">'+["Todos",...LINHAS].map(f=>'<button data-act="filtroLinha" data-v="'+esc(f)+'" class="'+(S.linhaFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(ps.length?'<div class="prods">'+ps.map(p=>{const u=safeImg(p.img);const v=vDe(p.id).length;
     return '<article class="prod"><div class="ph">'+(u?'<img src="'+esc(u)+'" alt="'+esc(p.nome)+'" loading="lazy">':"")
      +(p.moldado?'<span class="chip neutral">Moldado</span>':"")+(v?'<span class="vend">'+v+(v===1?" venda":" vendas")+'</span>':"")+'</div>'
      +'<div class="bd"><div class="ln2">'+esc(p.linha)+'</div><div class="nm">'+esc(p.nome)+'</div>'+(p.desc?'<div class="faint">'+esc(p.desc)+'</div>':"")
      +'<div class="pr"><b>'+(p.moldado&&p.linha==="Custom PRO"?'<span class="faint" style="font-family:var(--f-body);font-weight:400;font-size:.74rem">a partir de </span>':"")+brl(p.preco)+'</b><button class="btn sm" data-act="editarProduto" data-id="'+esc(p.id)+'">Editar</button></div></div></article>'}).join("")+'</div>'
    :'<div class="empty">Nenhum modelo nesta linha.</div>');
}

function vMoldes(){
  const ord=k=>MOLDE_ST.indexOf(k);
  const abertos=S.moldes.filter(m=>m.status!=="Aprovado");
  let ms=(S.moldeFiltro==="Em aberto"?abertos:S.moldes).slice().sort((a,b)=>ord(a.status)-ord(b.status)||String(a.criadoEm).localeCompare(String(b.criadoEm)));
  const aval=S.moldes.filter(m=>m.status==="Aprovado"||m.status==="Refazer"||m.refeito);
  const refeitos=aval.filter(m=>m.status==="Refazer"||m.refeito).length;
  const ateMolde=media(S.moldes.filter(m=>m.aprovadoEm).map(m=>diasEntre(m.criadoEm,m.aprovadoEm)));
  const porParc=S.parceiros.map(p=>{const xs=S.moldes.filter(m=>String(m.parceiroId)===String(p.id));const av=xs.filter(m=>m.status==="Aprovado"||m.status==="Refazer"||m.refeito);const rf=av.filter(m=>m.status==="Refazer"||m.refeito).length;return {p,n:xs.length,av:av.length,rf,taxa:av.length?rf/av.length:null}}).filter(x=>x.n);
  return head("Pré-moldes","O ouvido de cada cliente","Depois do pagamento, o cliente faz o pré-molde com uma fono parceira. A fábrica só começa com o molde aprovado (concha completa e passando da segunda curva).",'<button class="btn pri" data-act="novoMolde">Novo pré-molde</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Sem consulta marcada",int(S.moldes.filter(m=>m.status==="Encaminhado à fono").length),"clientes para lembrar")+kpi("A caminho da fábrica",int(S.moldes.filter(m=>["Consulta marcada","Molde feito"].includes(m.status)).length),"consulta marcada ou molde feito")+kpi("Do pagamento ao molde ok",ateMolde!=null?Math.round(ateMolde)+" dias":"—","média dos aprovados")+kpi("Moldes refeitos",aval.length?pct(refeitos/aval.length,0):"—",refeitos+" de "+aval.length+" avaliados","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Fonos parceiras</h2><p>refação acima de 15% pede conversa</p></div>'
   +(porParc.length?'<div class="tablewrap"><table><thead><tr><th>Fono ou centro auditivo</th><th class="r">Moldes</th><th class="r">Refeitos</th><th class="r">Refação</th></tr></thead><tbody>'+porParc.sort((a,b)=>b.n-a.n).map(x=>'<tr><td><b>'+esc(x.p.nome)+'</b><div class="faint">'+esc(x.p.cidade||"")+(x.p.telefone?' · '+esc(x.p.telefone):"")+'</div></td><td class="r">'+int(x.n)+'</td><td class="r">'+int(x.rf)+'</td><td class="r">'+(x.taxa!=null?'<span class="chip '+(x.taxa>.15?"bad":x.taxa>.08?"mid":"good")+'">'+pct(x.taxa,0)+'</span>':"—")+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Nenhuma fono cadastrada.</div>')
   +'<div style="display:flex;justify-content:flex-end"><button class="btn sm" data-act="novoParceiro">Cadastrar fono parceira</button></div></section>'
   +'<div class="chips-filter">'+["Em aberto","Todos"].map(f=>'<button data-act="filtroMolde" data-v="'+f+'" class="'+(S.moldeFiltro===f?"on":"")+'">'+f+' · '+(f==="Todos"?S.moldes.length:abertos.length)+'</button>').join("")+'</div>'
   +(ms.length?'<div class="leadlist">'+ms.map(m=>{const p=parceiroDe(m.parceiroId);const st=m.status==="Aprovado"?"good":m.status==="Refazer"?"bad":m.status==="Chegou na fábrica"?"mid":"neutral";const o=ordemDe(m.ordemId);
     const quando=m.status==="Consulta marcada"&&m.consultaEm?"consulta "+dtFull(m.consultaEm):m.status==="Molde feito"?"feito "+ago(m.feitoEm):m.status==="Chegou na fábrica"?"chegou "+ago(m.recebidoEm):m.status==="Aprovado"?"aprovado "+dt(m.aprovadoEm):"pago "+ago(m.criadoEm);
     return '<article class="lead"><div><div class="who"><b>'+esc(m.cliente)+'</b><span class="chip '+st+'">'+esc(m.status)+'</span>'+(m.refeito?'<span class="tag">2º molde</span>':"")+'</div>'
      +'<div class="faint">'+esc(o?o.modelo:m.modelo||"")+' · '+esc(p?p.nome:"fono a definir")+(m.cidade?' · '+esc(m.cidade):"")+' · '+esc(quando)+'</div></div>'
      +'<div class="acts"><select data-act="statusMolde" data-id="'+esc(m.id)+'" aria-label="Situação do molde">'+MOLDE_ST.map(s=>'<option'+(s===m.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
      +(m.telefone&&["Encaminhado à fono","Refazer"].includes(m.status)?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(m.telefone,"Oi, "+primeiro(m.cliente)+"! Aqui é da Xtreme Ears. Para começar o seu fone, falta o pré-molde"+(p?" com "+p.nome+" ("+(p.telefone||p.cidade)+")":"")+". Conseguiu marcar?"))+'">Lembrar cliente</a>':"")
      +'<button class="btn sm" data-act="editarMolde" data-id="'+esc(m.id)+'">Editar</button></div>'
      +(m.status==="Refazer"&&m.motivoRefacao?'<div class="ia"><b>Por que refazer:</b> '+esc(m.motivoRefacao)+(m.obs?". "+esc(m.obs):"")+'</div>':m.obs?'<div class="ia"><b>Anotação:</b> '+esc(m.obs)+'</div>':"")+'</article>'}).join("")+'</div>'
    :'<div class="empty">Nenhum pré-molde em aberto.</div>');
}

function vProducao(){
  const ordF=k=>FASES.findIndex(f=>f[0]===k);
  let os=S.ordens.slice();
  if(S.ordFiltro==="ativas")os=os.filter(o=>o.fase!=="entregue");else if(S.ordFiltro==="atrasadas")os=os.filter(atrasada);
  os.sort((a,b)=>(atrasada(b)-atrasada(a))||ordF(a.fase)-ordF(b.fase)||String(previsao(a)||"9").localeCompare(String(previsao(b)||"9")));
  const ativas=S.ordens.filter(o=>!["envio","entregue"].includes(o.fase));
  const atr=S.ordens.filter(atrasada).length;
  const env=S.ordens.filter(o=>o.dataEnvio&&inPeriod(o.dataEnvio));
  const fab=media(env.filter(o=>o.dataMolde).map(o=>diasEntre(o.dataMolde,o.dataEnvio)));
  const noPrazo=env.filter(o=>o.dataMolde).length?env.filter(o=>o.dataMolde&&diasEntre(o.dataMolde,o.dataEnvio)<=PRAZO).length/env.filter(o=>o.dataMolde).length:null;
  return head("Produção","Cada fone na fábrica","Do pré-molde ao envio, com prazo de "+PRAZO+" dias a partir do molde aprovado. “Avisar cliente” manda a etapa atual pelo WhatsApp, para ninguém precisar perguntar.",'<button class="btn pri" data-act="novaOrdem">Nova ordem</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+FASES.slice(1,4).map(([k,l])=>kpi(l,int(S.ordens.filter(o=>o.fase===k).length),"fones nesta etapa")).join("")+kpi("Esperando molde",int(S.ordens.filter(o=>o.fase==="molde").length),"ainda não começaram")+kpi("Entregues no prazo",noPrazo!=null?pct(noPrazo,0):"—",fab!=null?"média de "+Math.round(fab)+" dias de fábrica":"no período")+kpi("Fora do prazo",int(atr),atr?"avise o cliente antes que ele pergunte":"nenhum atrasado","accent")+'</div>'
   +'<div class="chips-filter">'+[["ativas","Em andamento"],["atrasadas","Fora do prazo"],["todas","Todas"]].map(([v,l])=>'<button data-act="filtroOrd" data-v="'+v+'" class="'+(S.ordFiltro===v?"on":"")+'">'+l+' · '+(v==="ativas"?S.ordens.filter(o=>o.fase!=="entregue").length:v==="atrasadas"?atr:S.ordens.length)+'</button>').join("")+'</div>'
   +(os.length?os.map(o=>{const i=ordF(o.fase);const prev=previsao(o);const late=atrasada(o);
     const datas={};FASES.forEach(([k])=>datas[k]=o[FASE_DATA[k]]);
     const msg="Oi, "+primeiro(o.cliente)+"! Aqui é da Xtreme Ears. Seu "+o.modelo+" está na etapa "+faseNome(o.fase).toLowerCase()+(prev&&!["envio","entregue"].includes(o.fase)?", com previsão de envio em "+dtFull(prev):"")+(o.fase==="envio"&&o.rastreio?". Código de rastreio: "+o.rastreio:"")+".";
     return '<article class="proj"><div class="proj-h"><div class="mini">'+thumbP(o.modeloId)+'<div><h3>'+esc(o.cliente)+' · '+esc(o.modelo)+'</h3><div class="faint">'+esc([o.cor,o.arte,o.cabo].filter(Boolean).join(" · "))+(o.obs?' · '+esc(o.obs):"")+'</div></div></div>'
      +'<div class="controls">'+(o.fase==="entregue"?'<span class="chip good">Entregue '+esc(dt(o.dataEntrega))+'</span>':prev?'<span class="chip '+(late?"bad":o.fase==="envio"?"good":daysAgo(prev)>-5?"mid":"neutral")+'">'+(o.fase==="envio"?"enviado "+esc(dt(o.dataEnvio)):(late?"atrasado · era ":"envio até ")+esc(dtFull(prev)))+'</span>':'<span class="chip neutral">aguarda molde</span>')
      +(o.fase!=="entregue"?'<button class="btn sm pri" data-act="avancarOrd" data-id="'+esc(o.id)+'">'+(o.fase==="molde"?"Molde aprovado":o.fase==="envio"?"Marcar entregue":"Concluir "+esc(faseNome(o.fase).toLowerCase()))+'</button>':"")
      +(o.telefone&&o.fase!=="entregue"?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(o.telefone,msg))+'">Avisar cliente</a>':"")
      +'<button class="btn sm" data-act="editarOrd" data-id="'+esc(o.id)+'">Editar</button></div></div>'
      +steps(FASES,o.fase,datas,o.fase==="entregue")+'</article>'}).join("")
    :'<div class="empty">Nenhuma ordem aqui. Quando um negócio for vendido, use “Mandar para a fábrica” no funil.</div>');
}

function vReparos(){
  const ord=k=>REP_FASES.findIndex(f=>f[0]===k);
  const rs=S.reparos.slice().sort((a,b)=>(a.fase==="devolvido")-(b.fase==="devolvido")||ord(a.fase)-ord(b.fase)||String(a.criadoEm).localeCompare(String(b.criadoEm)));
  const per=S.reparos.filter(r=>inPeriod(r.criadoEm));
  const cob=per.filter(r=>r.cobertura!=="Pago pelo cliente").length;
  const tempo=media(S.reparos.filter(r=>r.dataDevolvido&&inPeriod(r.dataDevolvido)).map(r=>diasEntre(r.criadoEm,r.dataDevolvido)));
  const entregues12=S.ordens.filter(o=>o.dataEntrega&&daysAgo(o.dataEntrega)<=365);
  const voltaram=new Set(S.reparos.filter(r=>r.ordemId&&r.tipo==="Ajuste de encaixe").map(r=>r.ordemId)).size;
  const tipos={};per.forEach(r=>tipos[r.tipo]=(tipos[r.tipo]||0)+1);
  const receita=per.filter(r=>r.cobertura==="Pago pelo cliente").reduce((a,r)=>a+N(r.valor),0);
  return head("Ajustes e reparos","Fones que voltaram","Ajuste de encaixe nos primeiros 60 dias, garantia de 1 ano e cabo em 90 dias. Fora disso, o reparo é orçado e pago.",'<button class="btn pri" data-act="novoReparo">Receber fone</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Na bancada",int(S.reparos.filter(r=>r.fase!=="devolvido").length),"fones em reparo agora")+kpi("Tempo de reparo",tempo!=null?Math.round(tempo)+" dias":"—","de receber a devolver")+kpi("Pela garantia",per.length?pct(cob/per.length,0):"—","sem custo para o cliente")+kpi("Reparos pagos",brl(receita),"no período")+kpi("Voltaram para ajuste",entregues12.length?pct(voltaram/entregues12.length,0):"—","dos moldados entregues em 12 meses","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Motivos</h2><p>no período</p></div>'+barras(Object.entries(tipos).sort((a,b)=>b[1]-a[1]))+'<p class="faint">Muito “ajuste de encaixe” costuma vir de molde. Confira a refação por fono em Pré-moldes.</p></section>'
   +(rs.length?rs.map(r=>{const i=ord(r.fase);const datas={recebido:r.criadoEm,diagnostico:r.dataDiagnostico,reparo:r.dataReparo,teste:r.dataTeste,devolvido:r.dataDevolvido};
     return '<article class="proj"><div class="proj-h"><div class="mini">'+thumbP(r.modeloId)+'<div><h3>'+esc(r.cliente)+' · '+esc(r.modelo||"")+'</h3><div class="faint">'+esc(r.tipo)+' · <span class="tag">'+esc(r.cobertura)+'</span>'+(N(r.valor)?' · '+brl(r.valor):"")+(r.obs?' · '+esc(r.obs):"")+'</div></div></div>'
      +'<div class="controls"><span class="faint">recebido '+esc(ago(r.criadoEm))+'</span>'
      +(r.fase!=="devolvido"?'<button class="btn sm pri" data-act="avancarRep" data-id="'+esc(r.id)+'">'+(i<REP_FASES.length-2?"Concluir "+esc(REP_FASES[i][1].toLowerCase()):"Devolver ao cliente")+'</button>':'<span class="chip good">Devolvido</span>')
      +(r.telefone&&r.fase!=="devolvido"?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(r.telefone,"Oi, "+primeiro(r.cliente)+"! Aqui é da Xtreme Ears. Seu "+(r.modelo||"fone")+" está na etapa "+repNome(r.fase).toLowerCase()+"."))+'">Avisar cliente</a>':"")
      +'<button class="btn sm" data-act="editarRep" data-id="'+esc(r.id)+'">Editar</button></div></div>'
      +steps(REP_FASES,r.fase,datas,r.fase==="devolvido")+'</article>'}).join("")
    :'<div class="empty">Nenhum fone em reparo.</div>');
}

function vGarantias(){
  const kg=g=>g.resta<0?1e4-g.resta:g.resta;const gs=S.ordens.map(o=>[o,garantia(o)]).filter(x=>x[1]).sort((a,b)=>kg(a[1])-kg(b[1]));
  const ativas=gs.filter(([,g])=>g.resta>=0);
  const venc30=ativas.filter(([,g])=>g.resta<=30);
  const ajuste=gs.filter(([,g])=>g.restaAjuste>=0);
  const vencidas=gs.filter(([,g])=>g.resta<0&&g.resta>-180);
  const linha=([o,g])=>{const nv=nivelGar(g.resta);
    const msg=g.resta<0?"Oi, "+primeiro(o.cliente)+"! Aqui é da Xtreme Ears. Seu "+o.modelo+" já passou de 1 ano. Que tal uma revisão com limpeza, teste dos drivers e cabo novo?":"Oi, "+primeiro(o.cliente)+"! Aqui é da Xtreme Ears. A garantia do seu "+o.modelo+" vai até "+dtFull(g.ate)+". Se notar qualquer coisa no som ou no encaixe, manda para a gente revisar sem custo antes disso.";
    return '<tr><td><div class="mini">'+thumbP(o.modeloId)+'<div><b>'+esc(o.cliente)+'</b><div class="faint">'+esc(o.modelo)+'</div></div></div></td><td>'+esc(dtFull(o.dataEntrega))+'</td><td>'+(g.restaAjuste>=0?'<span class="chip mid">até '+esc(dt(g.ajuste))+'</span>':'<span class="faint">encerrado</span>')+'</td><td>'+(g.restaCabo>=0?esc(dt(g.cabo)):'<span class="faint">encerrado</span>')+'</td><td><span class="chip '+nv+'">'+(g.resta<0?"venceu "+esc(dt(g.ate)):esc(dtFull(g.ate)))+'</span></td><td>'+(o.telefone&&(g.resta<=30)?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(o.telefone,msg))+'">'+(g.resta<0?"Oferecer revisão":"Lembrar cliente")+'</a>':"")+'</td></tr>'};
  return head("Garantias","Fones entregues e o que cada um cobre","Contado da entrega: ajuste de encaixe grátis por 60 dias, cabo por 90 dias e o fone por 1 ano. Quem está perto de vencer recebe um lembrete; quem já venceu é cliente para revisão, cabo novo ou um segundo fone.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Na garantia",int(ativas.length),"fones cobertos hoje")+kpi("No período de ajuste",int(ajuste.length),"primeiros 60 dias de uso")+kpi("Vencem em 30 dias",int(venc30.length),"mande o lembrete agora")+kpi("Venceram há pouco",int(vencidas.length),"últimos 6 meses: oferecer revisão","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Por data de vencimento</h2><p>verde: mais de 90 dias · amarelo: até 90 · vermelho: até 30</p></div>'
   +(gs.length?'<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Entregue</th><th>Ajuste grátis</th><th>Cabo</th><th>Garantia</th><th></th></tr></thead><tbody>'+gs.map(linha).join("")+'</tbody></table></div>':'<div class="empty">Nenhum fone entregue ainda.</div>')+'</section>';
}

function vMarketing(){
  const camp=S.campanhas.filter(c=>mesInPeriod(c.mes)).sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const pagas=camp.filter(c=>c.plataforma!=="Instagram (sem anúncio)");
  const inv=pagas.reduce((a,c)=>a+N(c.investimento),0),imp=camp.reduce((a,c)=>a+N(c.impressoes),0),ld=pagas.reduce((a,c)=>a+N(c.leads),0);
  const origensPagas=CANAIS.filter(c=>c[0]!=="Instagram (sem anúncio)").map(c=>c[1]);
  const vendasPagas=S.negocios.filter(n=>n.etapa==="fechado"&&origensPagas.includes(n.origem)&&inPeriod(n.fechadoEm));
  const fatP=vendasPagas.reduce((a,n)=>a+N(n.valor),0);
  const todasOrig=[...CANAIS,["Indicação de artista","Indicação de artista"],["Fono parceira","Fono parceira"],["Indicação de cliente","Indicação de cliente"]];
  const canais=todasOrig.map(([p,o])=>{const cs=camp.filter(c=>c.plataforma===p);const vs=S.negocios.filter(n=>n.etapa==="fechado"&&n.origem===o&&inPeriod(n.fechadoEm));const ls=S.leads.filter(l=>l.origem===o&&inPeriod(l.criadoEm)).length;
    return {p,inv:cs.reduce((a,c)=>a+N(c.investimento),0),leads:Math.max(cs.reduce((a,c)=>a+N(c.leads),0),ls),vendas:vs.length,fat:vs.reduce((a,n)=>a+N(n.valor),0)}}).filter(c=>c.inv||c.leads||c.vendas);
  const invMes={};pagas.forEach(c=>invMes[c.mes]=(invMes[c.mes]||0)+N(c.investimento));
  return head("Anúncios e canais","Quanto cada canal trouxe","Meta, Google, Shopping e as indicações (artistas, fonos e clientes): quanto custou, quantos chamaram e quanto virou venda.",'<button class="btn pri" data-act="novaCampanha">Lançar números</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Investido",brl(inv),"anúncios no período")
   +kpi("Vezes que apareceu",int(imp),"impressões no período")
   +kpi("Contatos gerados",int(ld),ld?"cada um custou "+brl2(inv/ld):"—")
   +kpi("Vendas de anúncio",int(vendasPagas.length),brl(fatP)+" em fones")
   +kpi("Retorno",inv?(fatP/inv).toLocaleString("pt-BR",{maximumFractionDigits:1})+"x":"—","cada R$ 1 em anúncio virou isso em venda","accent")
   +'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Resultado por canal</h2><p>no período</p></div>'
   +(canais.length?'<div class="tablewrap"><table><thead><tr><th>Canal</th><th class="r">Investido</th><th class="r">Contatos</th><th class="r">Custo por contato</th><th class="r">Vendas</th><th class="r">Em vendas</th></tr></thead><tbody>'
    +canais.sort((a,b)=>b.fat-a.fat||b.leads-a.leads).map(c=>'<tr><td><b>'+esc(c.p)+'</b></td><td class="r">'+(c.inv?brl(c.inv):"—")+'</td><td class="r">'+int(c.leads)+'</td><td class="r">'+(c.inv&&c.leads?brl2(c.inv/c.leads):"—")+'</td><td class="r">'+int(c.vendas)+'</td><td class="r">'+brl(c.fat)+'</td></tr>').join("")
    +'</tbody></table></div>':'<div class="empty">Sem números neste período.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Campanhas</h2><p>Bom: contato até R$ 40 · Na média: até R$ 80</p></div>'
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
  const leadsIg=S.leads.filter(l=>l.origem==="Instagram (sem anúncio)"&&inPeriod(l.criadoEm)).length;
  return head("Instagram",LOJA.ig,"Crescimento do perfil e o que os reels e posts sem anúncio trouxeram. Artista marcando a Xtreme Ears no palco é o conteúdo que mais traz contato.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Seguidores",int(u.seguidores),(cresc>=0?"+":"")+int(cresc)+" no último mês")+kpi("Alcance no mês",int(u.alcance),"contas que viram algum post")+kpi("Interações",int(u.interacoes),"curtidas, comentários, salvos")+kpi("Posts no mês",int(u.posts),"meta sugerida: 3 reels por semana")+kpi("Contatos vindos do perfil",int(leadsIg),"sem anúncio, no período","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Seguidores</h2><p>ao fim de cada mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.seguidores)})),int)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Alcance</h2><p>por mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.alcance)})),int)+'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Conteúdos de destaque</h2></div>'+(org.length?'<div class="tablewrap"><table><thead><tr><th>Conteúdo</th><th>Mês</th><th class="r">Alcance</th><th class="r">Contatos</th></tr></thead><tbody>'+org.map(c=>'<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+int(c.impressoes)+'</td><td class="r">'+int(c.leads)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Sem conteúdos lançados.</div>')+'</section>';
}
function vEquipe(){
  const pessoas=[["André Goldstein","Fundador e engenheiro de acústica","Administrador","Vê e edita tudo"],["Atendimento","Vendas e WhatsApp","Comercial","Leads, funil, pré-moldes e garantias"],["Técnicos da fábrica","Produção e reparos","Fábrica","Produção, pré-moldes e reparos (sem valores de venda)"],["Hector Oliveira","Marketing e tecnologia","Agência","Anúncios, Instagram, integrações e relatórios"]];
  return head("Equipe e acessos","Quem usa o painel","Cada pessoa entra com a própria conta e vê só o que precisa. O acesso é liberado por convite.")
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Pessoa</th><th>Função</th><th>Perfil</th><th>Pode</th></tr></thead><tbody>'
   +pessoas.map(([n,f,p,o])=>'<tr><td><div style="display:flex;align-items:center;gap:10px"><span style="width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#0C0C0C;color:#fff;font-weight:700;font-size:.78rem;flex:none;font-family:var(--f-display)">'+esc(iniciais(n))+'</span><b>'+esc(n)+'</b></div></td><td>'+esc(f)+'</td><td><span class="tag">'+esc(p)+'</span></td><td class="muted">'+esc(o)+'</td></tr>').join("")
   +'</tbody></table></div><p class="faint">Os nomes da equipe de atendimento e da fábrica entram quando a Xtreme Ears passar a lista. Peça ao Hector para criar os acessos.</p></section>';
}
function vConexoes(){
  const c=(nome,status,nivel,oque,precisa)=>'<section class="panel"><div class="panel-h"><h2>'+nome+'</h2><span class="chip '+nivel+'">'+status+'</span></div><p class="muted">'+oque+'</p><div><b style="font-size:.84rem">O que falta:</b><ul>'+precisa.map(p=>'<li>'+p+'</li>').join("")+'</ul></div></section>';
  return head("Integrações","De onde vêm os dados","Modelos e preços já são os reais da loja. Cada conexão abaixo troca os exemplos pelos números de verdade.")
   +'<section class="panel"><div class="panel-h"><h2>Caminho de um fone</h2></div><div class="flow"><span class="n">Anúncio, artista ou Instagram</span><span class="a">→</span><span class="n">WhatsApp ou loja online</span><span class="a">→</span><span class="n">Pagamento</span><span class="a">→</span><span class="n">Pré-molde na fono</span><span class="a">→</span><span class="n">Fábrica</span><span class="a">→</span><span class="n">Garantia</span></div><p class="faint">O atendente do WhatsApp pergunta o uso (palco, estúdio, game), o modelo e a cidade, e cadastra o contato aqui com a origem. A venda da loja online entra sozinha no funil como “Vendido”.</p></section>'
   +'<div class="conn">'
   +c("Loja Shopify","Lida em "+esc(dtFull(S.config.catalogoLido)),"good","Modelos, preços e fotos vêm de "+LOJA.site+". Com a conexão completa, cada pedido pago na loja vira uma ordem de produção.",["Criar um app privado na Shopify com leitura de pedidos e produtos","Ocultar os produtos de teste e cópia listados em Modelos e preços"])
   +c("WhatsApp com atendente","Em montagem","mid","Recebe as mensagens, tira as dúvidas iniciais (modelo, prazo, como funciona o pré-molde) e passa o contato para o painel com um resumo.",["Ligar o número (11) 95029-5494 pelo QR code","Ensinar ao atendente a lista de fonos parceiras por cidade"])
   +c("Meta Ads e Instagram","Aguardando acesso","neutral","Traz investimento, alcance, cliques e contatos de cada campanha, e os números do "+esc(LOJA.ig)+".",["Hector como parceiro no Gerenciador de Negócios da Xtreme Ears","Conta de anúncios e Instagram ligados a esse Gerenciador"])
   +c("Google Ads e Shopping","Aguardando acesso","neutral","Pesquisa (“fone in ear moldado”) e Shopping dos universais e acessórios.",["Acesso de leitura à conta do Google Ads","Corrigir no feed do Shopping os títulos criados pelo app de personalização"])
   +c("Rede de fonos","Planilha","neutral","Cada fono parceira avisa quando fez o molde e manda o código de envio. O painel cobra quem atrasou.",["Lista das fonos parceiras com cidade e telefone","Formulário simples para a fono marcar “molde feito”"])
   +'</div>';
}

/* ---------- render ---------- */
let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const v=curView();const fn={inicio:vInicio,leads:vLeads,vendas:vVendas,catalogo:vCatalogo,moldes:vMoldes,producao:vProducao,reparos:vReparos,garantias:vGarantias,marketing:vMarketing,instagram:vInstagram,conexoes:vConexoes,equipe:vEquipe}[v];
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
const prodOpts=()=>[["","Escolher modelo…"],...LINHAS.flatMap(l=>S.catalogo.filter(p=>p.linha===l&&p.ativo!==false).map(p=>[String(p.id),p.nome+" · "+brl(p.preco)]))];
const parcOpts=()=>[["","Escolher depois"],...S.parceiros.map(p=>[String(p.id),p.nome+" · "+(p.cidade||"")])];
const entreguesOpts=()=>[["","Fone de fora (sem pedido aqui)"],...S.ordens.filter(o=>o.dataEntrega).map(o=>[String(o.id),o.cliente+" · "+o.modelo])];
function completaModelo(d){const p=prodDe(d.modeloId);if(p){d.modelo=p.nome;if(!N(d.valor))d.valor=N(p.preco)}return d}

/* ---------- ações ---------- */
const negFields=[{k:"cliente",l:"Nome do cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"cidade",l:"Cidade",half:1},{k:"perfil",l:"Perfil",opts:["",...PERFIS],half:1},{k:"origem",l:"Origem",opts:["",...ORIGENS],half:1},{k:"modeloId",l:"Modelo",opts:[]},{k:"personalizacao",l:"Personalização (cor, arte, cabo)"},{k:"valor",l:"Valor (R$)",t:"number",half:1},{k:"etapa",l:"Etapa",opts:ETAPAS,half:1},{k:"motivoPerda",l:"Se não fechou, por quê?",opts:["",...MOTIVOS]},{k:"obs",l:"Observações",area:1}];
const negF=()=>negFields.map(f=>f.k==="modeloId"?Object.assign({},f,{opts:prodOpts()}):f);
function marcas(et){const d={};if(et==="fechado")d.fechadoEm=now();if(["orcamento","pagamento","fechado"].includes(et))d.orcou=true;return d}
function editarNeg(id){const n=S.negocios.find(x=>x.id===id);if(!n)return;
  const fs=negF();
  openForm("Editar negócio",fs,n,async d=>{
    completaModelo(d);const mud={};[...fs.map(f=>f.k),"modelo"].forEach(k=>{const a=d[k],b=n[k];if(String(a??"")!==String(b??""))mud[k]=a});
    if(!Object.keys(mud).length)return;
    mud.atualizadoEm=now();if(mud.etapa)Object.assign(mud,marcas(mud.etapa));
    await upd("negocios",id,mud)});
  botaoExcluir("negocios",id)}
async function moverNeg(id,etapa){const n=S.negocios.find(x=>x.id===id);if(!n||n.etapa===etapa)return;
  if(etapa==="perdido"&&!n.motivoPerda){perguntaMotivo(n);return}
  const d=Object.assign({etapa,atualizadoEm:now()},marcas(etapa));
  const antes=n.etapa;n.etapa=etapa;render();
  try{await upd("negocios",id,d);if(etapa==="fechado")toast("Vendido. Agora é mandar para a fábrica.")}catch(e){n.etapa=antes;throw e}}
function perguntaMotivo(n){openForm("Por que "+n.cliente+" não fechou?",[{k:"motivoPerda",l:"Motivo",opts:MOTIVOS},{k:"obs",l:"Detalhe (opcional)",area:1}],{obs:n.obs},async d=>{await upd("negocios",n.id,{etapa:"perdido",motivoPerda:d.motivoPerda,obs:d.obs,atualizadoEm:now()})});document.getElementById("dlgCancel").onclick=()=>{dlg.close();render()}}
let arrastando=null;
main.addEventListener("dragstart",e=>{const c=e.target.closest&&e.target.closest(".card[data-neg]");if(!c)return;arrastando=c.dataset.neg;c.classList.add("drag");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",arrastando)}catch(_){}});
main.addEventListener("dragend",()=>{arrastando=null;main.querySelectorAll(".drag,.alvo").forEach(x=>x.classList.remove("drag","alvo"))});
main.addEventListener("dragover",e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();main.querySelectorAll(".alvo").forEach(x=>x!==col&&x.classList.remove("alvo"));col.classList.add("alvo")});
main.addEventListener("drop",async e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();const id=arrastando;arrastando=null;
  try{await moverNeg(id,col.dataset.col)}catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para mover.");render()}});

/* molde aprovado libera a fábrica: a ordem sai de "Pré-molde" e entra em "Concha e arte" */
async function aprovarMolde(m){
  const d={status:"Aprovado",aprovadoEm:m.aprovadoEm||now()};await upd("moldes",m.id,d);
  const o=ordemDe(m.ordemId);if(o&&o.fase==="molde")await S.db.collection("ordens").doc(o.id).update({fase:"concha",dataMolde:now()});
}
async function mudarMolde(m,st){
  if(st==="Aprovado")return aprovarMolde(m);
  if(st==="Refazer"){openForm("Por que refazer o molde de "+m.cliente+"?",[{k:"motivoRefacao",l:"Motivo",opts:MOTIVOS_REFACAO},{k:"obs",l:"Detalhe para a fono (opcional)",area:1}],{obs:m.obs},d=>upd("moldes",m.id,{status:"Refazer",refeito:true,motivoRefacao:d.motivoRefacao,obs:d.obs}));document.getElementById("dlgCancel").onclick=()=>{dlg.close();render()};return}
  if(st==="Consulta marcada"){openForm("Quando é a consulta de "+m.cliente+"?",[{k:"consultaEm",l:"Data da consulta",t:"date"},{k:"parceiroId",l:"Fono parceira",opts:parcOpts()}],{consultaEm:dIn(m.consultaEm||addDias(now(),3)),parceiroId:m.parceiroId},d=>upd("moldes",m.id,{status:st,consultaEm:d.consultaEm,parceiroId:d.parceiroId}));document.getElementById("dlgCancel").onclick=()=>{dlg.close();render()};return}
  const d={status:st};if(st==="Molde feito"&&!m.feitoEm)d.feitoEm=now();if(st==="Chegou na fábrica")d.recebidoEm=now();
  await upd("moldes",m.id,d);
}
main.addEventListener("change",async e=>{
  const t=e.target;
  const a=t.dataset.act,id=t.dataset.id;
  try{
    if(a==="statusLead"){const l=S.leads.find(x=>x.id===id);await upd("leads",id,Object.assign({status:t.value},l&&!l.respondidoEm&&t.value!=="Novo"?{respondidoEm:now()}:{}))}
    if(a==="etapaNeg")await moverNeg(id,t.value);
    if(a==="statusMolde"){const m=S.moldes.find(x=>x.id===id);if(m)await mudarMolde(m,t.value)}
  }catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para salvar. Confira se você tem permissão para editar.");render()}
});
const leadFields=[{k:"nome",l:"Nome",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"cidade",l:"Cidade",half:1},{k:"perfil",l:"Perfil",opts:PERFIS,half:1},{k:"origem",l:"De onde veio",opts:ORIGENS,half:1},{k:"modelo",l:"Modelo de interesse"},{k:"uso",l:"Uso (instrumento, banda, estúdio, jogo)"},{k:"campanha",l:"Campanha ou anúncio (se souber)"},{k:"resumoIA",l:"Resumo da conversa",area:1}];
const ordFields=[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"modeloId",l:"Modelo",opts:[]},{k:"cor",l:"Concha (cor)",half:1},{k:"arte",l:"Faceplate (arte)",half:1},{k:"cabo",l:"Cabo",half:1},{k:"fase",l:"Etapa",opts:FASES,half:1},{k:"dataPagamento",l:"Pago em",t:"date",half:1},{k:"dataMolde",l:"Molde aprovado",t:"date",half:1},{k:"previsao",l:"Previsão de envio (vazio = 28 dias do molde)",t:"date"},{k:"dataEnvio",l:"Enviado em",t:"date",half:1},{k:"rastreio",l:"Código de rastreio",half:1},{k:"dataEntrega",l:"Entregue em",t:"date",half:1},{k:"valor",l:"Valor (R$)",t:"number",half:1},{k:"obs",l:"Observação"}];
const ordF=()=>ordFields.map(f=>f.k==="modeloId"?Object.assign({},f,{opts:prodOpts()}):f);
const ORD_DATAS=["dataPagamento","dataMolde","previsao","dataEnvio","dataEntrega"];
const moldeFields=[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"cidade",l:"Cidade",half:1},{k:"ordemId",l:"Ordem de produção",opts:[]},{k:"parceiroId",l:"Fono parceira",opts:[]},{k:"status",l:"Situação",opts:MOLDE_ST,half:1},{k:"consultaEm",l:"Consulta",t:"date",half:1},{k:"motivoRefacao",l:"Se refazer, por quê?",opts:["",...MOTIVOS_REFACAO]},{k:"obs",l:"Anotação",area:1}];
const moldeF=cur=>moldeFields.map(f=>f.k==="ordemId"?Object.assign({},f,{opts:[["","Sem ordem"],...S.ordens.filter(o=>o.fase==="molde"||String(o.id)===String(cur||"")).map(o=>[String(o.id),o.cliente+" · "+o.modelo])]}):f.k==="parceiroId"?Object.assign({},f,{opts:parcOpts()}):f);
const repFields=[{k:"ordemId",l:"Fone entregue pela fábrica",opts:[]},{k:"cliente",l:"Cliente (se for de fora)"},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"modeloId",l:"Modelo",opts:[],half:1},{k:"tipo",l:"O que aconteceu",opts:REP_TIPOS,half:1},{k:"cobertura",l:"Quem paga",opts:[["auto","Calcular pela data de entrega"],...COBERTURAS],half:1},{k:"valor",l:"Valor do reparo (R$)",t:"number",half:1},{k:"fase",l:"Etapa",opts:REP_FASES,half:1},{k:"obs",l:"Diagnóstico ou anotação",area:1}];
const repF=()=>repFields.map(f=>f.k==="ordemId"?Object.assign({},f,{opts:entreguesOpts()}):f.k==="modeloId"?Object.assign({},f,{opts:prodOpts()}):f);
function cobrePor(o,tipo){const g=o&&garantia(o);if(!g)return "Pago pelo cliente";if(tipo==="Ajuste de encaixe"&&g.restaAjuste>=0)return COBERTURAS[0];if(tipo==="Cabo ou conector")return g.restaCabo>=0?COBERTURAS[2]:"Pago pelo cliente";if(g.resta>=0&&tipo!=="Limpeza e revisão"&&tipo!=="Troca de faceplate")return COBERTURAS[1];return "Pago pelo cliente"}
function completaRep(d){const o=ordemDe(d.ordemId);if(o){if(!d.cliente)d.cliente=o.cliente;if(!d.telefone)d.telefone=o.telefone;if(!d.modeloId)d.modeloId=o.modeloId}const p=prodDe(d.modeloId);d.modelo=p?p.nome:(o?o.modelo:d.modelo||"");if(d.cobertura==="auto")d.cobertura=cobrePor(o,d.tipo);if(d.cobertura!=="Pago pelo cliente")d.valor=0;return d}
const prodFields=[{k:"nome",l:"Nome",req:1},{k:"linha",l:"Linha",opts:LINHAS,half:1},{k:"preco",l:"Preço (R$)",t:"number",half:1},{k:"moldado",l:"Feito com pré-molde?",opts:[["1","Sim, moldado"],["","Não"]],half:1},{k:"ativo",l:"Na loja?",opts:[["1","Sim"],["","Não"]],half:1},{k:"desc",l:"Descrição curta"}];
const campFields=[{k:"nome",l:"Nome da campanha",req:1},{k:"plataforma",l:"Onde",opts:CANAIS.map(c=>c[0]),half:1},{k:"mes",l:"Mês (AAAA-MM)",def:mesKey(now()),half:1},{k:"investimento",l:"Investido (R$)",t:"number",half:1},{k:"impressoes",l:"Impressões",t:"number",half:1},{k:"cliques",l:"Cliques",t:"number",half:1},{k:"leads",l:"Contatos gerados",t:"number",half:1}];

main.addEventListener("click",e=>{
  const card=e.target.closest(".card[data-neg]");
  if(card&&!e.target.closest("select,button,a")){editarNeg(card.dataset.neg);return}
  const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;
  const a=b.dataset.act,id=b.dataset.id;
  if(a==="filtroLead"){S.leadFiltro=b.dataset.v;render();return}
  if(a==="filtroLinha"){S.linhaFiltro=b.dataset.v;render();return}
  if(a==="filtroOrd"){S.ordFiltro=b.dataset.v;render();return}
  if(a==="filtroMolde"){S.moldeFiltro=b.dataset.v;render();return}
  if(a==="novoLead")openForm("Adicionar contato",leadFields,null,d=>add("leads",Object.assign(d,{status:"Novo",criadoEm:now(),canal:"WhatsApp"})));
  if(a==="leadParaNegocio"){const l=S.leads.find(x=>x.id===id);if(!l)return;
    const p=S.catalogo.find(x=>l.modelo&&String(l.modelo).toLowerCase().replace(/\s/g,"").includes(String(x.nome).toLowerCase().replace(/^fone in ear /,"").replace(/\s/g,"")));
    openForm("Criar negócio para "+l.nome,negF().filter(f=>f.k!=="etapa"&&f.k!=="motivoPerda"&&f.k!=="obs"),{cliente:l.nome,telefone:l.telefone,cidade:l.cidade,perfil:l.perfil,origem:l.origem,modeloId:p?String(p.id):"",valor:p?p.preco:""},
    async d=>{completaModelo(d);await add("negocios",Object.assign(d,{etapa:"contato",leadId:id,utm:l.campanha||"",criadoEm:now(),atualizadoEm:now()}));await S.db.collection("leads").doc(id).update({status:"Virou negócio"})})}
  if(a==="novoNegocio")openForm("Novo negócio",negF(),{etapa:"contato"},
    d=>{completaModelo(d);return add("negocios",Object.assign(d,{criadoEm:now(),atualizadoEm:now()},marcas(d.etapa)))});
  if(a==="abrirOrdem"){const n=S.negocios.find(x=>x.id===id);if(!n)return;const p=prodDe(n.modeloId);const molda=!p||p.moldado;
    const fs=[{k:"cor",l:"Concha (cor)",half:1},{k:"arte",l:"Faceplate (arte)",half:1},{k:"cabo",l:"Cabo",half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1}].concat(molda?[{k:"parceiroId",l:"Fono parceira para o pré-molde",opts:parcOpts()},{k:"cidade",l:"Cidade do cliente"}]:[]);
    openForm("Mandar para a fábrica: "+n.modelo+" de "+n.cliente,fs,{telefone:n.telefone,cidade:n.cidade,cabo:"Cabo padrão",parceiroId:(S.parceiros.find(x=>n.cidade&&String(x.cidade).toLowerCase().includes(String(n.cidade).split(/[ ,(]/)[0].toLowerCase()))||{}).id},
    async d=>{const base={cliente:n.cliente,telefone:d.telefone,modeloId:n.modeloId,modelo:n.modelo,valor:N(n.valor),cor:d.cor,arte:d.arte,cabo:d.cabo,negocioId:id,dataPagamento:n.fechadoEm||now(),criadoEm:now()};
      if(molda){const r=await add("ordens",Object.assign(base,{fase:"molde"}));await S.db.collection("moldes").add({cliente:n.cliente,telefone:d.telefone,cidade:d.cidade,modelo:n.modelo,ordemId:r&&r.id,parceiroId:d.parceiroId,status:"Encaminhado à fono",criadoEm:now()});toast("Ordem aberta e pré-molde encaminhado")}
      else await add("ordens",Object.assign(base,{fase:"teste",previsao:addDias(now(),3)}))})}
  if(a==="novaOrdem")openForm("Nova ordem de produção",ordF(),{fase:"molde",dataPagamento:dIn(now()),cabo:"Cabo padrão"},d=>{completaModelo(d);return add("ordens",Object.assign(d,{criadoEm:now()}))});
  if(a==="editarOrd"){const o=ordemDe(id);if(!o)return;const init=Object.assign({},o);ORD_DATAS.forEach(k=>init[k]=dIn(o[k]));
    openForm("Editar ordem",ordF(),init,d=>{completaModelo(d);return upd("ordens",id,d)});botaoExcluir("ordens",id)}
  if(a==="avancarOrd"){const o=ordemDe(id);if(!o)return;const i=FASES.findIndex(f=>f[0]===o.fase);const prox=FASES[i+1];if(!prox)return;
    const d={fase:prox[0]};const campo=FASE_DATA[o.fase];if(campo&&!o[campo])d[campo]=now();if(prox[0]==="entregue")d.dataEntrega=now();if(prox[0]==="envio")d.dataEnvio=now();
    const m=S.moldes.find(x=>String(x.ordemId)===String(o.id)&&x.status!=="Aprovado");
    (async()=>{await upd("ordens",id,d);if(o.fase==="molde"&&m)await S.db.collection("moldes").doc(m.id).update({status:"Aprovado",aprovadoEm:now()})})().catch(()=>toast("Não deu para salvar."))}
  if(a==="novoMolde")openForm("Novo pré-molde",moldeF(),{status:"Encaminhado à fono"},d=>add("moldes",Object.assign(d,{criadoEm:now()})));
  if(a==="editarMolde"){const m=S.moldes.find(x=>x.id===id);if(!m)return;openForm("Editar pré-molde",moldeF(m.ordemId),Object.assign({},m,{consultaEm:dIn(m.consultaEm)}),async d=>{if(d.status==="Aprovado"&&m.status!=="Aprovado"){await upd("moldes",id,d);await aprovarMolde(Object.assign({},m,d))}else await upd("moldes",id,Object.assign(d,d.status==="Refazer"?{refeito:true}:{}))});botaoExcluir("moldes",id)}
  if(a==="novoParceiro")openForm("Cadastrar fono parceira",[{k:"nome",l:"Nome da fono ou do centro auditivo",req:1},{k:"cidade",l:"Cidade e bairro",half:1},{k:"telefone",l:"Telefone",t:"tel",half:1}],null,d=>add("parceiros",d));
  if(a==="novoReparo")openForm("Receber fone para reparo",repF(),{fase:"recebido",cobertura:"auto",tipo:REP_TIPOS[0]},d=>{completaRep(d);if(!d.cliente)throw new Error("Escolha o fone ou escreva o nome do cliente");return add("reparos",Object.assign(d,{criadoEm:now()}))});
  if(a==="editarRep"){const r=S.reparos.find(x=>x.id===id);if(!r)return;openForm("Editar reparo",repF(),r,d=>upd("reparos",id,completaRep(d)));botaoExcluir("reparos",id)}
  if(a==="avancarRep"){const r=S.reparos.find(x=>x.id===id);if(!r)return;const i=REP_FASES.findIndex(f=>f[0]===r.fase);const prox=REP_FASES[i+1];if(!prox)return;
    const campo={diagnostico:"dataDiagnostico",reparo:"dataReparo",teste:"dataTeste",devolvido:"dataDevolvido"}[prox[0]];
    upd("reparos",id,{fase:prox[0],[campo]:now()}).catch(()=>toast("Não deu para salvar."))}
  if(a==="novoProduto")openForm("Cadastrar modelo",prodFields,{linha:"Custom PRO",moldado:"1",ativo:"1"},d=>add("catalogo",Object.assign(d,{moldado:!!d.moldado,ativo:!!d.ativo})));
  if(a==="editarProduto"){const p=prodDe(id);if(!p)return;openForm("Editar "+p.nome,prodFields,Object.assign({},p,{moldado:p.moldado?"1":"",ativo:p.ativo===false?"":"1"}),d=>upd("catalogo",p.id,Object.assign(d,{moldado:!!d.moldado,ativo:!!d.ativo})));botaoExcluir("catalogo",p.id,"Modelo removido do painel")}
  if(a==="novaCampanha")openForm("Lançar números de campanha",campFields,null,d=>add("campanhas",d));
});
/* ---------- topo: período, busca, avisos, conta ---------- */
const $=id=>document.getElementById(id);
const pops=["sinoPop","avPop","buscaPop"];
function closePops(except){pops.forEach(p=>{if(p!==except)$(p).hidden=true})}
$("periodo").addEventListener("change",e=>{S.periodo=e.target.value;try{localStorage.setItem("xe_periodo",S.periodo)}catch(_){}render()});
$("sino").addEventListener("click",e=>{e.stopPropagation();closePops("sinoPop");$("sinoPop").hidden=!$("sinoPop").hidden});
$("avatarBtn").addEventListener("click",e=>{e.stopPropagation();closePops("avPop");$("avPop").hidden=!$("avPop").hidden});
document.addEventListener("click",e=>{if(!e.target.closest(".menuwrap,.search"))closePops()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closePops();$("app").classList.remove("open")}});
$("burger").addEventListener("click",()=>$("app").classList.add("open"));
$("scrim").addEventListener("click",()=>$("app").classList.remove("open"));
$("busca").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase(),pop=$("buscaPop");if(q.length<2){pop.hidden=true;return}
  const r=[...S.leads.map(l=>[l.nome,"Lead · "+(l.status||"")+(l.modelo?" · "+l.modelo:""),"leads"]),...S.negocios.map(n=>[n.cliente,"Negócio · "+etapaNome(n.etapa)+" · "+(n.modelo||"")+" · "+brl(n.valor),"vendas"]),...S.ordens.map(o=>[o.cliente,"Produção · "+o.modelo+" · "+faseNome(o.fase),"producao"]),...S.moldes.map(m=>[m.cliente,"Pré-molde · "+m.status,"moldes"]),...S.reparos.map(r=>[r.cliente,"Reparo · "+(r.modelo||"")+" · "+repNome(r.fase),"reparos"]),...S.catalogo.map(p=>[p.nome,"Modelo · "+p.linha+" · "+brl(p.preco),"catalogo"])].filter(x=>String(x[0]+" "+x[1]).toLowerCase().includes(q)).slice(0,8);
  pop.innerHTML='<div class="pop-h"><b>Resultados</b><span class="faint">'+r.length+'</span></div>'+(r.length?'<ul>'+r.map(([n,d,v])=>'<li><a href="#'+v+'"><span><b>'+esc(n)+'</b><br><span class="faint">'+esc(d)+'</span></span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:14px">Nada encontrado.</p>');
  closePops("buscaPop");pop.hidden=false});
$("buscaPop").addEventListener("click",()=>{$("buscaPop").hidden=true;$("busca").value=""});
$("sinoPop").addEventListener("click",e=>{if(e.target.closest("a"))$("sinoPop").hidden=true});

/* ---------- login ---------- */
const ME={name:"",avatarUrl:"",ok:false};
function picHtml(){return ME.avatarUrl&&/^https:\/\//.test(ME.avatarUrl)?'<img alt="" src="'+esc(ME.avatarUrl)+'">':esc(iniciais(ME.name))}
function logado(){try{return sessionStorage.getItem("xe_login")==="1"}catch(_){return false}}
const MODO=["api","demo"].includes(window.XE_MODO)?window.XE_MODO:"artifact";
function showLogin(state,erro){
  $("app").hidden=true;$("login").hidden=false;drawGrain();
  const c=$("loginCard");
  let h='<div><h1>Entrar no painel</h1><p class="muted" style="margin-top:6px">Leads, vendas, pré-moldes, fábrica e garantias da Xtreme Ears num lugar só.</p></div>';
  if(MODO==="demo"){
    h+='<div class="who"><div class="pic">XE</div><div><div class="faint">Prévia para aprovação</div><b>Dados de exemplo, modelos e preços reais</b></div></div>'
     +'<button class="btn pri" id="entrar">Entrar na prévia</button>'
     +'<p class="fine">Nesta prévia nada sai do seu aparelho. O que você editar fica salvo só neste navegador.</p>';
    c.innerHTML=h;$("entrar").onclick=()=>{ME.name="André";ME.ok=true;entrar()};return;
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
  else h+='<div class="banner"><span>Para entrar, acesse com sua conta. O acesso é liberado por convite da Xtreme Ears.</span></div>';
  c.innerHTML=h;const b=$("entrar");if(b){b.onclick=entrar}
}
function entrar(){try{sessionStorage.setItem("xe_login","1")}catch(_){}$("login").hidden=true;$("app").hidden=false;renderConta();render()}
async function sair(){try{sessionStorage.removeItem("xe_login")}catch(_){}closePops();if(MODO==="api"){try{await fetch("/api/logout",{method:"POST"})}catch(_){}if(apiTimer)clearInterval(apiTimer)}showLogin()}
function renderConta(){
  $("avPic").innerHTML=picHtml();$("avNome").textContent=ME.name||"Conta";
  $("avPop").innerHTML='<div class="pop-h"><span><b>'+esc(ME.name||"Usuário")+'</b><br><span class="faint">Xtreme Ears · Fábrica SP</span></span></div><ul><li><a href="#equipe">Equipe e acessos</a></li><li><a href="#conexoes">Integrações</a></li>'+(MODO==="demo"?'<li><button id="resetBtn">Voltar aos dados de exemplo</button></li>':"")+'<li><button id="sairBtn">Sair</button></li></ul>';
  if($("resetBtn"))$("resetBtn").onclick=()=>{closePops();S.db&&S.db._reset&&S.db._reset();toast("Exemplos restaurados")};
  $("sairBtn").onclick=sair;$("avPop").querySelectorAll("a").forEach(a=>a.onclick=()=>closePops());
}
/* fundo do login: ondas de som saindo do ponto do X do logo */
function drawGrain(){
  const cv=$("grain");if(!cv||$("login").hidden)return;const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;
  const x=cv.getContext("2d");x.scale(dpr,dpr);x.clearRect(0,0,r.width,r.height);
  const cx=r.width*1.02,cy=r.height*.62,max=Math.hypot(r.width,r.height);
  for(let k=1;k*22<max;k++){const rad=k*22;const a=Math.max(0,.34-k*.009);if(a<=0)break;
    x.strokeStyle=k%6===0?"rgba(255,79,51,"+(a*1.4).toFixed(3)+")":"rgba(244,244,242,"+(a*.55).toFixed(3)+")";x.lineWidth=k%6===0?1.6:1;
    x.beginPath();x.arc(cx,cy,rad,Math.PI*.55,Math.PI*1.45);x.stroke()}
  x.fillStyle="#FF4F33";x.beginPath();x.arc(cx-6,cy,5,0,Math.PI*2);x.fill();
}
window.addEventListener("resize",drawGrain);

/* ---------- dados ---------- */
try{const p=localStorage.getItem("xe_periodo");if(p)S.periodo=p}catch(_){}
const COLS=["leads","negocios","moldes","ordens","reparos","campanhas","instagram","catalogo","parceiros"];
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
  const KEY="xe_painel_demo_v1";let data=null;const subs={};
  try{data=JSON.parse(localStorage.getItem(KEY)||"null")}catch(_){}
  if(!data||!data.catalogo)data=semente();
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
/* exemplos: clientes, fonos e números fictícios; modelos, preços e fotos reais da loja (lidos em 05/12/2026) */
function semente(){
  const D=n=>new Date(Date.now()-n*864e5).toISOString();
  const F=n=>new Date(Date.now()+n*864e5).toISOString();
  const M=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n);return mesKey(d.toISOString())};
  const ex={exemplo:true};
  const P=(id,nome,linha,preco,img,moldado,desc)=>({id,nome,linha,preco,img:"img/cat/"+img+".webp",moldado:!!moldado,ativo:true,desc:desc||""});
  const catalogo=[
    P("c-one-plus","XE ONE+/PRO","Custom PRO",2690,"xe-one-plus",1,"A porta de entrada do moldado"),
    P("c-one-gamer","XE ONE+/PRO Gamer","Custom PRO",2740,"xe-one-gamer",1,"Moldado com cabo e microfone"),
    P("c-onemax","XE ONEMAX/PRO","Custom PRO",3990,"xe-onemax",1),
    P("c-xe3","XE3/PRO","Custom PRO",4280,"xe3",1),
    P("c-xe4","XE4/PRO","Custom PRO",4680,"xe4",1),
    P("c-xe5","XE5/PRO","Custom PRO",5290,"xe5",1),
    P("c-xe3-aq","XE3/PRO Aquiles Priester","Custom PRO",5480,"xe3-aquiles",1,"Assinatura do baterista"),
    P("c-xe6","XE6/PRO","Custom PRO",5890,"xe6",1),
    P("c-xe8","XE8/PRO","Custom PRO",7890,"xe8",1),
    P("c-xe12","XE12/PRO","Custom PRO",11890,"xe12",1),
    P("c-xe14","XE14/PRO","Custom PRO",18990,"xe14",1,"O topo da linha"),
    P("u-stage","Xtreme Stage","Universal",890,"stage",0),
    P("u-stage-gamer","Xtreme Stage Gamer/Office","Universal",990,"stage-gamer",0,"Com microfone"),
    P("u-one-plus","Xtreme One Plus","Universal",2200,"one-plus",0),
    P("u-racer","Xtreme Racer","Universal",2490,"racer",0,"Para pilotos"),
    P("u-onemax","Xtreme ONEMAX","Universal",2890,"onemax",0),
    P("p-tampao","Protetor tampão moldado","Proteção auditiva",490,"tampao",1),
    P("p-atenuador","Atenuador de som moldado","Proteção auditiva",890,"atenuador",1,"Reduz o volume sem abafar"),
    P("a-limpeza","Kit de limpeza","Acessórios",65,"kit-limpeza",0),
    P("a-hardcase","Hard case Xtreme Ears","Acessórios",290,"hard-case",0),
    P("a-casemetal","Case metálica personalizada","Acessórios",290,"case-metal",0),
    P("a-cabo8","Cabo balanceado 8 núcleos (120 cm)","Acessórios",890,"cabo-8",0)];
  const nm=id=>(catalogo.find(p=>p.id===id)||{}).nome;
  const pr=id=>(catalogo.find(p=>p.id===id)||{}).preco;
  const parceiros=[
    {id:"p1",nome:"Clínica Escuta Fono",cidade:"Pinheiros, São Paulo",telefone:"(11) 3031-0000"},
    {id:"p2",nome:"Centro Auditivo Moema",cidade:"Moema, São Paulo",telefone:"(11) 5051-0000"},
    {id:"p3",nome:"Fono Carla Menezes",cidade:"Campinas",telefone:"(19) 3232-0000"},
    {id:"p4",nome:"Audiocentro Botafogo",cidade:"Rio de Janeiro",telefone:"(21) 2266-0000"},
    {id:"p5",nome:"Fono Bianca Torres",cidade:"Belo Horizonte",telefone:"(31) 3281-0000"}].map(p=>Object.assign(p,ex));
  let li=0;const RESP=[0,0,3,2,40,6,150,4,11,9,0,22];
  const L=(nome,tel,perfil,modelo,uso,cidade,origem,status,dias,resumo,campanha)=>{const r=RESP[li++%RESP.length];return Object.assign({id:"l"+nome.replace(/\W/g,"").toLowerCase(),nome,telefone:tel,perfil,modelo,uso,cidade,origem,status,criadoEm:D(dias),respondidoEm:status==="Novo"?null:new Date(Date.now()-dias*864e5+r*6e4).toISOString(),resumoIA:resumo,campanha:campanha||"",canal:"WhatsApp"},ex)};
  const leads=[
    L("Rodrigo Teixeira","(11) 98123-4410","Baterista","XE8/PRO","Bateria em banda de rock, 3 shows por semana","São Paulo","Anúncio (Meta)","Novo",.15,"Quer ouvir bem o bumbo e o click sem aumentar o volume. Perguntou prazo e parcelamento.","Bateristas: grave na medida"),
    L("Mariana Lopes","(19) 97455-2031","Cantor(a)","XE4/PRO","Cantora em igreja e eventos","Campinas","Instagram (sem anúncio)","Novo",.4,"Viu o reel do show e quer saber como é o pré-molde. Mora em Campinas."),
    L("Aline Castro","(11) 96220-1718","Cantor(a)","XE4/PRO","Cantora de casamentos","São Paulo","Anúncio (Meta)","Novo",1.3,"Usa fone universal e sente que cai no meio do show.","Reels: fone moldado no palco"),
    L("Felipe Andrade","(11) 99120-7788","Audiófilo","XE12/PRO","Ouve em casa com DAC portátil","São Paulo","Google","Em conversa",6,"Comparou com marcas importadas. Quer saber a assinatura sonora e se o molde é feito no Brasil.","Pesquisa: fone in ear moldado"),
    L("Lucas Martins","(21) 98003-1290","Gamer / streamer","XE ONE+/PRO Gamer","Streamer de jogo de tiro","Rio de Janeiro","Instagram (sem anúncio)","Virou negócio",3,"Quer ouvir passos com precisão e usar o microfone na live."),
    L("Patrícia Nogueira","(31) 98655-8820","Técnico de som","XE6/PRO","Monitor de palco para turnê","Belo Horizonte","Indicação de artista","Virou negócio",4,"Indicada pelo baterista da banda. Precisa do fone antes da turnê de março."),
    L("Gabriel Souza","(41) 95544-0911","Músico de palco","Xtreme Stage","Guitarrista começando a tocar ao vivo","Curitiba","Loja online","Virou negócio",5,"Quer começar com universal e ir para o moldado depois."),
    L("Thiago Barros","(51) 94433-2210","Baterista","XE3/PRO Aquiles Priester","Banda cover, fã do Aquiles","Porto Alegre","Indicação de artista","Virou negócio",6,"Não há fono parceira em Porto Alegre ainda. Perguntou se pode fazer o molde em qualquer fono."),
    L("Bruno Freitas","(21) 92211-6677","Audiófilo","XE14/PRO","Coleciona fones","Rio de Janeiro","Google","Virou negócio",7,"Quer a diferença entre XE12 e XE14 e se dá para ouvir antes de comprar."),
    L("Renato Prado","(11) 91100-3344","Piloto","Xtreme Racer","Kart e track day","São Paulo","Google","Virou negócio",8,"Precisa ouvir o rádio da equipe com o capacete."),
    L("Camila Ribeiro","(11) 98777-5500","Proteção auditiva","Atenuador de som moldado","Vai a muitos shows","São Paulo","Fono parceira","Virou negócio",10,"A fono indicou o atenuador depois de um zumbido."),
    L("Eduardo Lima","(71) 97666-4411","Músico de palco","XE5/PRO","Tecladista","Salvador","Anúncio (Meta)","Sem interesse",12,"Achou caro agora. Vai juntar e voltar no ano que vem.","Reels: fone moldado no palco")];
  const Ng=(id,cliente,mod,etapa,origem,dias,fech,extra)=>Object.assign({id,cliente,modeloId:mod,modelo:nm(mod),valor:pr(mod),etapa,origem,criadoEm:D(dias),atualizadoEm:D(Math.max(0,fech!=null?fech:dias-2)),fechadoEm:fech!=null?D(fech):null,orcou:["orcamento","pagamento","fechado"].includes(etapa)},ex,extra||{});
  const negocios=[
    Ng("n1","Felipe Andrade","c-xe12","orcamento","Google",6,null,{perfil:"Audiófilo",cidade:"São Paulo",telefone:"(11) 99120-7788",personalizacao:"Concha transparente, faceplate fibra de carbono",leadId:"lfelipeandrade",atualizadoEm:D(5)}),
    Ng("n2","Lucas Martins","c-one-gamer","pagamento","Instagram (sem anúncio)",3,null,{perfil:"Gamer / streamer",cidade:"Rio de Janeiro",telefone:"(21) 98003-1290",leadId:"llucasmartins",atualizadoEm:D(1)}),
    Ng("n3","Patrícia Nogueira","c-xe6","modelo","Indicação de artista",4,null,{perfil:"Técnico de som",cidade:"Belo Horizonte",telefone:"(31) 98655-8820",leadId:"lpatricianogueira",atualizadoEm:D(1)}),
    Ng("n4","Thiago Barros","c-xe3-aq","contato","Indicação de artista",6,null,{perfil:"Baterista",cidade:"Porto Alegre",telefone:"(51) 94433-2210",leadId:"lthiagobarros",atualizadoEm:D(2)}),
    Ng("n5","Bruno Freitas","c-xe14","orcamento","Google",7,null,{perfil:"Audiófilo",cidade:"Rio de Janeiro",telefone:"(21) 92211-6677",personalizacao:"Faceplate em madeira",leadId:"lbrunofreitas",atualizadoEm:D(2)}),
    Ng("n6","Gabriel Souza","u-stage","modelo","Loja online",5,null,{perfil:"Músico de palco",cidade:"Curitiba",telefone:"(41) 95544-0911",leadId:"lgabrielsouza",atualizadoEm:D(3)}),
    Ng("n7","Sérgio Antunes","c-xe8","pagamento","Anúncio (Meta)",11,null,{perfil:"Baterista",cidade:"São Paulo",telefone:"(11) 97010-2233",atualizadoEm:D(6)}),
    Ng("n8","Renato Prado","u-racer","fechado","Google",8,6,{perfil:"Piloto",cidade:"São Paulo",telefone:"(11) 91100-3344",leadId:"lrenatoprado"}),
    Ng("n9","Camila Ribeiro","p-atenuador","fechado","Fono parceira",10,9,{perfil:"Proteção auditiva",cidade:"São Paulo",telefone:"(11) 98777-5500",leadId:"lcamilaribeiro"}),
    Ng("n10","Juliana Costa","c-xe4","fechado","Anúncio (Meta)",20,15,{perfil:"Cantor(a)",cidade:"São Paulo",telefone:"(11) 96012-4545"}),
    Ng("n11","Marcelo Dias","c-xe8","fechado","Indicação de artista",30,26,{perfil:"Baterista",cidade:"São Paulo",telefone:"(11) 95123-8080",personalizacao:"Concha preta, logo da banda"}),
    Ng("n12","Ana Beatriz Rocha","c-xe5","fechado","Instagram (sem anúncio)",35,30,{perfil:"Cantor(a)",cidade:"Campinas",telefone:"(19) 99876-1212"}),
    Ng("n13","Henrique Alves","c-xe12","fechado","Google",48,44,{perfil:"Audiófilo",cidade:"Rio de Janeiro",telefone:"(21) 99654-3030"}),
    Ng("n14","Vinícius Moreira","c-xe3","fechado","Anúncio (Meta)",55,50,{perfil:"Músico de palco",cidade:"São Paulo",telefone:"(11) 94567-2323"}),
    Ng("n15","Larissa Pinto","c-onemax","fechado","Indicação de cliente",40,38,{perfil:"Cantor(a)",cidade:"Belo Horizonte",telefone:"(31) 99321-4545"}),
    Ng("n16","Diego Ramos","c-xe6","fechado","Fono parceira",75,70,{perfil:"Músico de palco",cidade:"São Paulo",telefone:"(11) 93456-7878"}),
    Ng("n17","Otávio Reis","c-one-plus","fechado","Anúncio (Meta)",14,12,{perfil:"Músico de palco",cidade:"Campinas",telefone:"(19) 98123-0909"}),
    Ng("n18","Paula Mendes","c-xe5","fechado","Indicação de cliente",25,22,{perfil:"Cantor(a)",cidade:"Rio de Janeiro",telefone:"(21) 98765-1414"}),
    Ng("n19","Rogério Campos","c-xe4","fechado","Google",18,16,{perfil:"Técnico de som",cidade:"Belo Horizonte",telefone:"(31) 97654-2121"}),
    Ng("n30","Eduardo Lima","c-xe5","perdido","Anúncio (Meta)",12,null,{motivoPerda:"Achou caro",atualizadoEm:D(9)}),
    Ng("n31","Rafaela Gomes","c-xe4","perdido","Instagram (sem anúncio)",21,null,{motivoPerda:"Sem fono perto",cidade:"Manaus",atualizadoEm:D(15)}),
    Ng("n32","Caio Mendes","c-xe8","perdido","Anúncio (Meta)",26,null,{motivoPerda:"Não quis esperar 4 semanas",atualizadoEm:D(20)}),
    Ng("n33","Igor Santos","c-xe3","perdido","Google",33,null,{motivoPerda:"Comprou um universal",atualizadoEm:D(28)}),
    Ng("n34","Letícia Prado","c-xe4","perdido","Anúncio (Meta)",40,null,{motivoPerda:"Achou caro",atualizadoEm:D(31)}),
    Ng("n35","Mateus Ribeiro","c-xe6","perdido","Google",18,null,{motivoPerda:"Não respondeu mais",atualizadoEm:D(10)})];
  const O=(id,neg,fase,datas,extra)=>{const n=negocios.find(x=>x.id===neg);const o={id,cliente:n.cliente,telefone:n.telefone,modeloId:n.modeloId,modelo:n.modelo,valor:n.valor,negocioId:neg,fase,dataPagamento:n.fechadoEm,criadoEm:n.fechadoEm,cabo:"Cabo padrão"};Object.keys(datas).forEach(k=>o[k]=datas[k]==null?null:datas[k]<0?F(-datas[k]):D(datas[k]));return Object.assign(o,ex,extra||{})};
  const ordens=[
    O("o8","n8","envio",{dataTeste:5,dataEnvio:4},{previsao:D(3),rastreio:"QB482119305BR",cabo:"Cabo para rádio"}),
    O("o9","n9","molde",{},{cor:"Transparente",cabo:"Sem cabo"}),
    O("o10","n10","molde",{},{cor:"Vinho",arte:"Iniciais em dourado"}),
    O("o17","n17","molde",{},{cor:"Preta"}),
    O("o18","n18","molde",{},{cor:"Azul translúcido"}),
    O("o19","n19","molde",{},{cor:"Preta",arte:"Logo do estúdio"}),
    O("o11","n11","concha",{dataMolde:12},{cor:"Preta",arte:"Logo da banda"}),
    O("o12","n12","montagem",{dataMolde:20,dataConcha:9},{cor:"Transparente",arte:"Glitter prata"}),
    O("o13","n13","teste",{dataMolde:26,dataConcha:17,dataMontagem:5},{cor:"Fumê",arte:"Fibra de carbono",cabo:"Cabo balanceado 8 núcleos"}),
    O("o14","n14","montagem",{dataMolde:33,dataConcha:14},{cor:"Vermelha",obs:"Refazendo a fiação do lado direito"}),
    O("o15","n15","envio",{dataMolde:30,dataConcha:20,dataMontagem:10,dataTeste:3,dataEnvio:2},{rastreio:"QB771203448BR",cor:"Branca"}),
    O("o16","n16","entregue",{dataMolde:52,dataConcha:40,dataMontagem:31,dataTeste:27,dataEnvio:25,dataEntrega:20},{cor:"Preta"})];
  /* fones entregues antes (garantias) */
  const antigos=[["Fábio Martins","c-one-gamer",72,40,"p1",0,"(11) 98111-2020"],["Carlos Eduardo Nunes","c-xe8",95,62,"p1",0,"(11) 97222-3030"],["Beatriz Fonseca","c-xe4",110,75,"p2",0,"(11) 96333-4040"],["Marcos Paulo Silva","c-xe12",135,96,"p4",1,"(21) 95444-5050"],["Tatiane Moraes","c-one-plus",150,118,"p1",0,"(11) 94555-6060"],["Gustavo Henrique","c-xe3-aq",165,130,"p3",0,"(19) 93666-7070"],["Jéssica Almeida","c-xe5",240,205,"p2",1,"(11) 92777-8080"],["Ricardo Souza","c-xe6",370,338,"p1",0,"(11) 91888-9090"],["Natália Campos","c-xe4",385,352,"p5",0,"(31) 99999-1010"],["André Luiz Costa","c-xe8",430,395,"p4",0,"(21) 98000-1111"],["Priscila Duarte","c-onemax",480,450,"p2",0,"(11) 97111-1212"]];
  const moldes=[];
  antigos.forEach(([cl,mod,vend,ent,par,ref,tel],i)=>{const nid="h"+i,oid="oh"+i;
    const fab=[27,25,31,26,24,29,28][i%7];const molde=ent+4+fab;vend=molde+[8,12,15,10,9][i%5];
    negocios.push(Ng(nid,cl,mod,"fechado",["Anúncio (Meta)","Google","Indicação de artista","Instagram (sem anúncio)","Indicação de cliente"][i%5],vend+4,vend,{telefone:tel}));
    ordens.push(O(oid,nid,"entregue",{dataMolde:molde,dataConcha:molde-9,dataMontagem:molde-17,dataTeste:ent+7,dataEnvio:ent+4,dataEntrega:ent}));
    moldes.push(Object.assign({id:"mh"+i,cliente:cl,telefone:tel,ordemId:oid,parceiroId:par,status:"Aprovado",refeito:!!ref,criadoEm:D(vend),aprovadoEm:D(molde),motivoRefacao:ref?"Não passou da 2ª curva":""},ex))});
  const Mo=(id,oid,par,status,dias,extra)=>{const o=ordens.find(x=>x.id===oid);return Object.assign({id,cliente:o.cliente,telefone:o.telefone,modelo:o.modelo,ordemId:oid,parceiroId:par,status,criadoEm:D(dias)},ex,extra||{})};
  moldes.push(
    Mo("m9","o9","p1","Consulta marcada",9,{cidade:"São Paulo",consultaEm:F(2)}),
    Mo("m10","o10","p2","Encaminhado à fono",15,{cidade:"São Paulo"}),
    Mo("m17","o17","p3","Chegou na fábrica",12,{cidade:"Campinas",feitoEm:D(5),recebidoEm:D(1)}),
    Mo("m18","o18","p4","Refazer",22,{cidade:"Rio de Janeiro",refeito:true,feitoEm:D(12),recebidoEm:D(8),motivoRefacao:"Não passou da 2ª curva",obs:"Pedir à fono o molde com bloco de mordida aberto"}),
    Mo("m19","o19","p5","Molde feito",16,{cidade:"Belo Horizonte",feitoEm:D(8)}),
    Mo("m11","o11","p1","Aprovado",26,{aprovadoEm:D(12)}),
    Mo("m12","o12","p3","Aprovado",30,{aprovadoEm:D(20)}),
    Mo("m13","o13","p4","Aprovado",44,{aprovadoEm:D(26)}),
    Mo("m14","o14","p2","Aprovado",50,{aprovadoEm:D(33)}),
    Mo("m15","o15","p5","Aprovado",38,{aprovadoEm:D(30)}),
    Mo("m16","o16","p1","Aprovado",70,{aprovadoEm:D(52)}));
  const R=(id,cliente,oid,mod,tipo,cobertura,fase,dias,extra)=>{const o=ordens.find(x=>x.id===oid);return Object.assign({id,cliente,telefone:o?o.telefone:"(11) 90000-0000",ordemId:oid||"",modeloId:mod,modelo:nm(mod),tipo,cobertura,fase,criadoEm:D(dias),valor:0},ex,extra||{})};
  const reparos=[
    R("r1","Diego Ramos","o16","c-xe6","Ajuste de encaixe","Ajuste grátis (60 dias)","diagnostico",3,{dataDiagnostico:D(1),obs:"Aperta o lado esquerdo depois de 1 hora"}),
    R("r2","Ricardo Souza","oh7","c-xe6","Driver sem som ou chiando","Garantia (1 ano)","reparo",12,{dataDiagnostico:D(10),dataReparo:D(4),obs:"Grave falhando no lado direito"}),
    R("r3","Fábio Martins","oh0","c-one-gamer","Cabo ou conector","Cabo (90 dias)","teste",4,{dataDiagnostico:D(3),dataReparo:D(2),dataTeste:D(1)}),
    R("r4","André Luiz Costa","oh9","c-xe8","Limpeza e revisão","Pago pelo cliente","recebido",1,{valor:350}),
    R("r5","Tatiane Moraes","oh4","c-one-plus","Troca de faceplate","Pago pelo cliente","reparo",6,{valor:450,dataDiagnostico:D(5),dataReparo:D(2),obs:"Quer arte nova para a turnê"}),
    R("r6","Beatriz Fonseca","oh2","c-xe4","Ajuste de encaixe","Ajuste grátis (60 dias)","devolvido",30,{dataDiagnostico:D(29),dataReparo:D(27),dataTeste:D(25),dataDevolvido:D(24)}),
    R("r7","Rafael Torres","","c-xe5","Concha trincada","Pago pelo cliente","devolvido",40,{valor:690,telefone:"(11) 90123-4567",dataDiagnostico:D(39),dataReparo:D(35),dataTeste:D(32),dataDevolvido:D(31)})];
  const C=(nome,plataforma,mes,investimento,impressoes,cliques,leads)=>Object.assign({id:"k"+Math.random().toString(36).slice(2,8),nome,plataforma,mes,investimento,impressoes,cliques,leads},ex);
  const campanhas=[
    C("Reels: fone moldado no palco","Meta Ads",M(0),1800,92000,1650,46),C("Bateristas: grave na medida","Meta Ads",M(0),900,41000,880,21),C("Remarketing de quem visitou a loja","Meta Ads",M(0),600,38000,720,14),
    C("Pesquisa: fone in ear moldado","Google Ads",M(0),1200,14500,820,26),C("Shopping: universais e acessórios","Google Shopping",M(0),700,52000,1100,12),
    C("Reels: fone moldado no palco","Meta Ads",M(1),1600,85000,1490,39),C("Remarketing de quem visitou a loja","Meta Ads",M(1),600,35000,650,12),C("Pesquisa: fone in ear moldado","Google Ads",M(1),1200,13800,760,22),C("Shopping: universais e acessórios","Google Shopping",M(1),700,49000,980,9),
    C("Black Friday: XE4/PRO e XE8/PRO","Meta Ads",M(2),2400,118000,2100,58),C("Pesquisa: fone in ear moldado","Google Ads",M(2),1000,12100,690,19),C("Shopping: universais e acessórios","Google Shopping",M(2),700,47000,940,8),
    C("Reel: show com XE8/PRO na mixagem","Instagram (sem anúncio)",M(0),0,64000,0,11),C("Bastidores: do molde ao fone","Instagram (sem anúncio)",M(1),0,48000,0,8),C("Artista marcando a Xtreme no palco","Instagram (sem anúncio)",M(2),0,71000,0,13)];
  const instagram=[[5,21480,61000,3900,12],[4,21930,66000,4100,13],[3,22410,72000,4600,14],[2,23350,98000,6200,16],[1,23820,81000,5100,13],[0,24390,90000,5600,14]].map(([m,s,a,i,p])=>Object.assign({id:"i"+m,mes:M(m),seguidores:s,alcance:a,interacoes:i,posts:p},ex));
  return {leads,negocios,moldes,ordens,reparos,campanhas,instagram,catalogo,parceiros,config:{catalogoLido:"2026-12-05T12:00:00",lojaAvisos:[
    {titulo:"Produto de teste carta panda",preco:10,porque:"Produto de teste do checkout, publicado como se fosse à venda."},
    {titulo:"Fone In Ear XE14/PRO - Prices from 23940.00 to 25090.00",preco:23940,porque:"Cópia criada pelo app de personalização ao montar um pedido. Aparece na busca da loja e no Google Shopping."},
    {titulo:"Fone In Ear XE12/PRO - Prices from 16840.00 to 17990.00",preco:16840,porque:"Mesmo caso: cópia do app de personalização com o título em inglês."}]}};
}
const slow=setTimeout(()=>{if(!S.loaded){S.dbState="slow";render()}},10000);
if(MODO==="demo"){
  ligarDb(demoDb());
  if(logado()){ME.name="André";ME.ok=true;entrar()}else showLogin();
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
