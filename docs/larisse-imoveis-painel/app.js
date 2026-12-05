(function(){
"use strict";
/* Painel Larisse Imóveis: mesma base do painel Rosa França, adaptada para corretora Minha Casa Minha Vida. Sem comissão do Hector. */
const LOJA={nome:"Larisse Imóveis",pessoa:"Larisse Silva",ig:"@larisseimoveis",wa:"5511992377098",creci:"335509"};
const IC={
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 empreendimentos:'<path d="M4 20V9l6-4v15M10 20V5l10 4v11M3 20h18"/><path d="M14 11h2M14 14h2M14 17h2M6.5 12h1M6.5 15h1"/>',
 visitas:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M9 14l2 2 4-4"/>',
 leads:'<path d="M5.5 18.5l1-3.4A7 7 0 1 1 9.2 18z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
 vendas:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
 credito:'<path d="M4 10l8-5 8 5M5 10v8M19 10v8M9 10v8M15 10v8M3 20h18"/>',
 posvenda:'<circle cx="8" cy="15" r="3.5"/><path d="M10.5 12.5 19 4M16 7l2.5 2.5M14 9l2 2"/>',
 comissoes:'<rect x="3.5" y="6" width="17" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M7 9.5h.01M17 14.5h.01"/>',
 marketing:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
 instagram:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".7"/>',
 conexoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
 equipe:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const GRUPOS=[
 ["Principal",[["inicio","Visão geral"]]],
 ["Atendimento",[["leads","Leads do WhatsApp"],["visitas","Visitas ao decorado"],["vendas","Funil de vendas"]]],
 ["Crédito",[["credito","Análise de crédito"]]],
 ["Imóveis",[["empreendimentos","Empreendimentos"]]],
 ["Pós-venda",[["posvenda","Até as chaves"],["comissoes","Minhas comissões"]]],
 ["Marketing",[["marketing","Anúncios e canais"],["instagram","Instagram"]]],
 ["Conta",[["conexoes","Integrações"],["equipe","Equipe e acessos"]]]];
const VIEWS=GRUPOS.flatMap(g=>g[1].map(v=>[v[0],v[1],g[0]]));
/* funil de venda: do primeiro oi ao contrato com a construtora */
const ETAPAS=[["contato","Primeiro contato"],["credito","Análise de crédito"],["visita","Visita ao decorado"],["proposta","Proposta e reserva"],["fechado","Contrato assinado"],["perdido","Não fechou"]];
/* pós-venda: do contrato às chaves */
const FASES=[["caixa","Assinatura na Caixa"],["registro","Registro em cartório"],["obra","Obra"],["vistoria","Vistoria da unidade"],["chaves","Chaves entregues"]];
const FASE_DATA={caixa:"dataCaixa",registro:"dataRegistro",obra:"dataObra",vistoria:"dataVistoria",chaves:"dataChaves"};
const ORIGENS=["Anúncio (Meta)","Instagram (sem anúncio)","Site","Google","Indicação de cliente","Plantão no estande","Zap / Viva Real","TikTok"];
const CANAIS=[["Meta Ads","Anúncio (Meta)"],["Google Ads","Google"],["Zap / Viva Real","Zap / Viva Real"],["Site","Site"],["Instagram (sem anúncio)","Instagram (sem anúncio)"],["TikTok (sem anúncio)","TikTok"]];
const SEM_CUSTO=["Instagram (sem anúncio)","TikTok (sem anúncio)","Site"];
const RENDA_TIPO=["CLT","Autônomo / informal","MEI","CLT + informal","Aposentado"];
const REGIOES=["Zona Leste","Zona Norte","Zona Sul","Zona Oeste","Centro","Grande SP","Ainda não sabe"];
const LEAD_STATUS=["Novo","Em conversa","Qualificado","Virou negócio","Sem interesse"];
const EMP_STATUS=["Lançamento","Em obras","Pronto para morar","Esgotado"];
const CRED_STATUS=["Juntando documentos","Em análise na Caixa","Aprovado","Aprovado com condição","Reprovado"];
const DOCS=["RG e CPF","Comprovante de renda","Comprovante de residência","Certidão de estado civil","Carteira de trabalho","Extrato do FGTS","Imposto de Renda"];
const VIS_STATUS=["Agendada","Confirmada","Realizada","Não compareceu","Remarcar"];
const MOTIVOS=["Crédito reprovado","Renda fora do programa","Entrada não coube","Nome com restrição","Comprou com outro corretor","Adiou a compra","Não respondeu mais"];
/* faixas urbanas do MCMV (Portaria MCID 333/2026). Taxas são referência: confirme sempre na Caixa. */
const FAIXAS=[{f:1,ate:3200,taxa:4.25,sub:true},{f:2,ate:5000,taxa:6.5,sub:true},{f:3,ate:9600,taxa:7.66,sub:false},{f:4,ate:13000,taxa:10,sub:false}];
const faixaDe=r=>{r=N(r);if(!r)return null;return FAIXAS.find(x=>r<=x.ate)||{f:0}};
const faixaTxt=r=>{const x=faixaDe(r);if(!x)return "renda não informada";return x.f?"Faixa "+x.f:"acima do programa"};
const S={leads:[],negocios:[],posvenda:[],campanhas:[],instagram:[],empreendimentos:[],creditos:[],visitas:[],config:{},loaded:false,db:null,dbState:"loading",periodo:"90",leadFiltro:"Todos",empFiltro:"Todos",empOrdem:"vendas",visFiltro:"Próximas"};
const main=document.getElementById("main"),nav=document.getElementById("nav");

/* ---------- utilidades ---------- */
const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const N=v=>{const n=Number(v);return isFinite(n)?n:0};
const brl=v=>N(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0});
const brl2=v=>N(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL",minimumFractionDigits:2,maximumFractionDigits:2});
const brlK=v=>N(v)>=1e6?"R$ "+(N(v)/1e6).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mi":N(v)>=1e3?"R$ "+Math.round(N(v)/1e3)+" mil":brl(v);
const int=v=>Math.round(N(v)).toLocaleString("pt-BR");
const pct=(v,d=1)=>(N(v)*100).toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d})+"%";
const MESES=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const SEMANA=["domingo","segunda","terça","quarta","quinta","sexta","sábado"];
const dt=iso=>{if(!iso)return "—";const d=new Date(iso);if(isNaN(d))return "—";return d.getDate()+" "+MESES[d.getMonth()]};
const dtFull=iso=>{if(!iso)return "—";const d=new Date(iso);if(isNaN(d))return "—";return d.toLocaleDateString("pt-BR")};
const hora=iso=>{const d=new Date(iso);return isNaN(d)?"—":String(d.getHours()).padStart(2,"0")+"h"+(d.getMinutes()?String(d.getMinutes()).padStart(2,"0"):"")};
const daysAgo=iso=>{const d=new Date(iso);return isNaN(d)?Infinity:(Date.now()-d.getTime())/864e5};
const ago=iso=>{const x=daysAgo(iso);if(!isFinite(x))return "—";if(x<1/24)return "agora";if(x<1)return "há "+Math.round(x*24)+" h";if(x<2)return "ontem";return "há "+Math.floor(x)+" dias"};
const inPeriod=iso=>S.periodo==="tudo"?true:daysAgo(iso)<=Number(S.periodo);
const mesKey=iso=>{const d=new Date(iso);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const mesNome=k=>{const [y,m]=String(k).split("-");return (MESES[Number(m)-1]||"?")+"/"+String(y).slice(2)};
const mesInPeriod=k=>{if(S.periodo==="tudo")return true;const [y,m]=String(k).split("-").map(Number);const end=new Date(y,m,0);return daysAgo(end.toISOString())<=Number(S.periodo)};
const etapaNome=k=>(ETAPAS.find(e=>e[0]===k)||[k,k])[1];
const faseNome=k=>(FASES.find(f=>f[0]===k)||[k,k])[1];
const minResp=l=>l.respondidoEm?Math.max(0,(new Date(l.respondidoEm)-new Date(l.criadoEm))/6e4):null;
const fmtMin=m=>m==null?"—":m<60?Math.round(m)+" min":m<1440?(m/60).toLocaleString("pt-BR",{maximumFractionDigits:1})+" h":Math.round(m/1440)+" dias";
const waLink=(tel,msg)=>{const n=String(tel||"").replace(/\D/g,"");if(!n)return "";return "https://wa.me/"+(n.length<=11?"55"+n:n)+(msg?"?text="+encodeURIComponent(msg):"")};
const primeiro=n=>String(n||"").trim().split(/\s+/)[0]||"";
const empDe=id=>S.empreendimentos.find(e=>String(e.id)===String(id));
const empNome=id=>{const e=empDe(id);return e?e.nome:""};
const comissaoDe=n=>N(n.comissao)||(()=>{const e=empDe(n.empId);return e?Math.round(N(n.valor)*N(e.comissaoPct)/100):0})();
const docsOk=c=>DOCS.filter(d=>(c.docs||[]).includes(d)).length;
function toast(msg){const t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
/* parcela pela tabela Price, taxa ao ano convertida para o mês */
function parcelaAno(valor,taxaAno,n){valor=N(valor);n=N(n);if(!valor||!n)return 0;const i=Math.pow(1+N(taxaAno)/100,1/12)-1;if(!i)return valor/n;return valor*i/(1-Math.pow(1+i,-n))}
function valorPorParcela(p,taxaAno,n){p=N(p);n=N(n);const i=Math.pow(1+N(taxaAno)/100,1/12)-1;if(!p||!n)return 0;if(!i)return p*n;return p*(1-Math.pow(1+i,-n))/i}

/* ---------- regras de "deu bom ou ruim" ---------- */
function veredCanal(c){
  const leads=N(c.leads),inv=N(c.investimento);
  if(SEM_CUSTO.includes(c.plataforma))return {nivel:"neutral",rot:"Sem custo",txt:"Conteúdo ou canal sem mídia paga."};
  if(!leads)return {nivel:inv>0?"bad":"neutral",rot:inv>0?"Fraco":"Sem dados",txt:inv>0?"Gastou e ainda não trouxe contatos.":""};
  const cpl=inv/leads;
  if(cpl<=12)return {nivel:"good",rot:"Deu bom",txt:"Cada contato custou "+brl2(cpl)+". Bom para Minha Casa Minha Vida."};
  if(cpl<=25)return {nivel:"mid",rot:"Na média",txt:"Cada contato custou "+brl2(cpl)+". Dá para melhorar."};
  return {nivel:"bad",rot:"Caro",txt:"Cada contato custou "+brl2(cpl)+". Está caro para o nicho."};
}

/* ---------- navegação ---------- */
function curView(){const h=(location.hash||"").slice(1);return VIEWS.some(v=>v[0]===h)?h:"inicio"}
function renderNav(){
  const c=curView();
  const badge={leads:S.leads.filter(l=>l.status==="Novo").length,credito:S.creditos.filter(f=>["Juntando documentos","Em análise na Caixa"].includes(f.status)).length,visitas:S.visitas.filter(v=>["Agendada","Confirmada"].includes(v.status)&&daysAgo(v.quando)<=0).length,posvenda:S.posvenda.filter(p=>p.fase!=="chaves").length};
  nav.innerHTML=GRUPOS.map(([g,items])=>'<div class="grp">'+esc(g)+'</div>'+items.map(([k,l])=>'<a href="#'+k+'" class="'+(k===c?"on":"")+'"'+(k===c?' aria-current="page"':"")+'>'+svg(k)+'<span>'+esc(l)+'</span>'+(badge[k]?'<span class="badge">'+badge[k]+'</span>':"")+'</a>').join("")).join("");
  const v=VIEWS.find(x=>x[0]===c);document.getElementById("crumb").innerHTML=esc(v[2])+' / <b>'+esc(v[1])+'</b>';
}
window.addEventListener("hashchange",()=>{document.getElementById("app").classList.remove("open");renderNav();render();window.scrollTo(0,0)});

function head(eyebrow,title,sub,actions){
  return '<div class="top"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+esc(title)+'</h1>'+(sub?'<p class="sub">'+esc(sub)+'</p>':"")+'</div><div class="controls">'+(actions||"")+'</div></div>';
}
function alertas(){
  const al=[];
  S.leads.filter(l=>l.status==="Novo"&&daysAgo(l.criadoEm)>.25).forEach(l=>al.push(["bad",esc(l.nome)+" chamou no WhatsApp "+esc(ago(l.criadoEm))+" e ainda não foi atendido.","leads"]));
  S.visitas.filter(v=>v.status==="Agendada"&&daysAgo(v.quando)>-1.5&&daysAgo(v.quando)<0).forEach(v=>al.push(["mid","Visita de "+esc(v.cliente)+" ao "+esc(empNome(v.empId)||"decorado")+" "+esc(SEMANA[new Date(v.quando).getDay()])+" às "+esc(hora(v.quando))+" ainda não foi confirmada.","visitas"]));
  S.visitas.filter(v=>["Agendada","Confirmada"].includes(v.status)&&daysAgo(v.quando)>.1).forEach(v=>al.push(["mid","Visita de "+esc(v.cliente)+" em "+esc(dt(v.quando))+" ficou sem resultado. Marque se aconteceu.","visitas"]));
  S.creditos.filter(c=>c.status==="Juntando documentos"&&daysAgo(c.criadoEm)>3).forEach(c=>al.push(["mid",esc(c.cliente)+" ainda deve "+(DOCS.length-docsOk(c))+" documento"+(DOCS.length-docsOk(c)===1?"":"s")+" para a análise de crédito.","credito"]));
  S.creditos.filter(c=>c.status==="Em análise na Caixa"&&daysAgo(c.enviadoEm)>5).forEach(c=>al.push(["mid","Crédito de "+esc(c.cliente)+" está na Caixa "+esc(ago(c.enviadoEm))+". Vale cobrar o correspondente.","credito"]));
  S.negocios.filter(n=>n.etapa==="proposta"&&daysAgo(n.atualizadoEm)>3).forEach(n=>al.push(["mid","Reserva de "+esc(n.cliente)+" ("+esc(empNome(n.empId)||n.imovel||"")+") parada "+esc(ago(n.atualizadoEm))+". A reserva pode cair.","vendas"]));
  S.posvenda.filter(p=>p.fase==="caixa"&&daysAgo(p.criadoEm)>20).forEach(p=>al.push(["bad",esc(p.cliente)+" ainda não assinou na Caixa "+esc(ago(p.criadoEm))+" depois do contrato.","posvenda"]));
  const poucas=S.empreendimentos.filter(e=>e.status!=="Esgotado"&&N(e.unidades)>0&&N(e.unidades)<=5);
  if(poucas.length)al.push(["mid",poucas.map(e=>esc(e.nome)).join(", ")+(poucas.length===1?" tem":" têm")+" 5 unidades ou menos. Bom gatilho para quem está decidindo.","empreendimentos"]);
  return al;
}
function renderTop(){
  const al=alertas(),c=document.getElementById("sinoCnt");c.hidden=!al.length;c.textContent=al.length;
  document.getElementById("sinoPop").innerHTML='<div class="pop-h"><b>Avisos</b><span class="faint">'+al.length+' pendente'+(al.length===1?"":"s")+'</span></div>'+(al.length?'<ul>'+al.map(([n,t,v])=>'<li><a href="#'+v+'"><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+'</span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:16px">Nada pendente.</p>');
  const sel=document.getElementById("periodo");
  sel.innerHTML=[["30","Últimos 30 dias"],["90","Últimos 90 dias"],["tudo","Todo o histórico"]].map(([v,l])=>'<option value="'+v+'"'+(S.periodo===v?" selected":"")+'>'+l+'</option>').join("");
}
function exemploBanner(extra){
  const tem=[...S.leads,...S.negocios,...S.posvenda,...S.campanhas,...S.creditos,...S.visitas,...S.empreendimentos].some(x=>x.exemplo);
  return tem?'<div class="banner"><b>Dados de exemplo.</b><span>'+(extra||"Clientes, empreendimentos e números abaixo são ilustrativos. Eles serão trocados pelos dados reais quando o WhatsApp, o Meta e o formulário do site forem conectados.")+'</span></div>':"";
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
    s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+Math.max(h,1)+'" rx="5" fill="'+(last?"var(--bronze)":"color-mix(in srgb,var(--bronze) 32%,var(--surface-2))")+'"/>';
    s+='<text x="'+(x+w/2)+'" y="'+(y-6)+'" text-anchor="middle" style="font-weight:600;fill:var(--ink)">'+esc(fmt(it.v))+'</text>';
    s+='<text x="'+(x+w/2)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(it.l)+'</text>'});
  return '<div class="chart">'+s+'</svg></div>';
}
function kpi(l,v,h,cls){return '<div class="kpi '+(cls||"")+'"><span class="l">'+esc(l)+'</span><span class="v">'+esc(v)+'</span><span class="h">'+esc(h)+'</span></div>'}
function linhas(items,cor){const mx=Math.max(1,...items.map(i=>i[1]));return '<div class="funnel">'+items.map(([l,v,n])=>'<div class="row"><span>'+esc(l)+'</span><div class="bar"><span style="width:'+(v/mx*100)+'%'+(n||cor?';background:var(--'+(n||cor)+')':"")+'"></span></div><b class="num" style="text-align:right">'+int(v)+'</b></div>').join("")+'</div>'}
const iniciais=n=>String(n||"?").trim().split(/\s+/).slice(0,2).map(p=>p[0]||"").join("").toUpperCase()||"?";
const faixaChip=r=>{const x=faixaDe(r);if(!x)return "";return '<span class="tag">'+(x.f?"Faixa "+x.f:"Fora do MCMV")+'</span>'};

/* ---------- visões ---------- */
function vInicio(){
  const leads=S.leads.filter(l=>inPeriod(l.criadoEm));
  const vend=S.negocios.filter(n=>n.etapa==="fechado"&&inPeriod(n.fechadoEm));
  const camp=S.campanhas.filter(c=>mesInPeriod(c.mes));
  const pagas=camp.filter(c=>!SEM_CUSTO.includes(c.plataforma));
  const inv=pagas.reduce((a,c)=>a+N(c.investimento),0),lAds=pagas.reduce((a,c)=>a+N(c.leads),0);
  const vgv=vend.reduce((a,n)=>a+N(n.valor),0),com=vend.reduce((a,n)=>a+comissaoDe(n),0);
  const negs=S.negocios.filter(n=>inPeriod(n.criadoEm));
  const passou=k=>negs.filter(n=>ETAPAS.findIndex(e=>e[0]===n.etapa)>=ETAPAS.findIndex(e=>e[0]===k)&&n.etapa!=="perdido"||(n.etapa==="perdido"&&(n.chegou||[]).includes(k))).length;
  const funil=[["Contatos",leads.length],["Crédito aprovado",S.creditos.filter(c=>inPeriod(c.criadoEm)&&["Aprovado","Aprovado com condição"].includes(c.status)).length],["Visitaram o decorado",S.visitas.filter(v=>v.status==="Realizada"&&inPeriod(v.quando)).length],["Reservaram",passou("proposta")],["Assinaram contrato",negs.filter(n=>n.etapa==="fechado").length]];
  const al=alertas();
  const porOrigem={};leads.forEach(l=>{const k=l.origem||"—";porOrigem[k]=(porOrigem[k]||0)+1});
  const vMes={};S.negocios.filter(n=>n.etapa==="fechado").forEach(n=>{const k=mesKey(n.fechadoEm);vMes[k]=(vMes[k]||0)+1});
  const prox=S.visitas.filter(v=>["Agendada","Confirmada"].includes(v.status)&&daysAgo(v.quando)<=.1).sort((a,b)=>String(a.quando).localeCompare(String(b.quando))).slice(0,5);
  const porFaixa={};leads.forEach(l=>{const k=faixaTxt(l.renda);porFaixa[k]=(porFaixa[k]||0)+1});
  return head("Visão geral","Olá, "+primeiro(LOJA.pessoa),"Quem chamou, quem está com crédito na Caixa, quem visita o decorado e o que precisa de você hoje.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Contatos novos",int(leads.length),"pessoas que chamaram")
   +kpi("Tempo de resposta",(()=>{const rs=leads.map(minResp).filter(x=>x!=null);return fmtMin(rs.length?rs.reduce((a,b)=>a+b,0)/rs.length:null)})(),"média para responder no WhatsApp")
   +kpi("Visitas agendadas",int(S.visitas.filter(v=>["Agendada","Confirmada"].includes(v.status)&&daysAgo(v.quando)<=0).length),"nos próximos dias")
   +kpi("Contratos assinados",int(vend.length),brlK(vgv)+" em vendas (VGV)")
   +kpi("Custo por contato",lAds?brl2(inv/lAds):"—",brl(inv)+" em anúncios")
   +kpi("Comissões do período",brl(com),int(vend.length)+" venda"+(vend.length===1?"":"s"),"accent")
   +'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Precisa de atenção</h2><p>'+al.length+(al.length===1?" item":" itens")+'</p></div>'
   +(al.length?'<ul class="alerts">'+al.slice(0,7).map(([n,t,v])=>'<li><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+' <a href="#'+v+'" class="faint">Abrir</a></span></li>').join("")+'</ul>':'<div class="empty">Tudo em dia.</div>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Do primeiro oi ao contrato</h2><p>no período escolhido</p></div>'+linhas(funil)
   +'<p class="faint">'+(funil[0][1]?"De cada 100 contatos, "+Math.round(funil[4][1]/funil[0][1]*100)+" assinaram contrato.":"")+'</p></section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Próximas visitas</h2><a class="btn sm" href="#visitas">Agenda</a></div>'
   +(prox.length?'<ul class="alerts">'+prox.map(v=>'<li><i style="background:var(--'+(v.status==="Confirmada"?"good":"mid")+')"></i><span><b>'+esc(SEMANA[new Date(v.quando).getDay()])+' '+esc(dt(v.quando))+', '+esc(hora(v.quando))+'</b> · '+esc(v.cliente)+' no '+esc(empNome(v.empId)||"decorado")+' <span class="faint">('+esc(v.status.toLowerCase())+')</span></span></li>').join("")+'</ul>':'<div class="empty">Nenhuma visita marcada.</div>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Renda de quem chama</h2><p>faixa do Minha Casa Minha Vida</p></div>'+linhas(["Faixa 1","Faixa 2","Faixa 3","Faixa 4","acima do programa","renda não informada"].filter(k=>porFaixa[k]).map(k=>[k.charAt(0).toUpperCase()+k.slice(1),porFaixa[k]]))+'<p class="faint">Faixas 1 e 2 podem ter subsídio de até R$ 55 mil na entrada.</p></section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>De onde vêm os contatos</h2><p>no período</p></div>'+barChart(Object.entries(porOrigem).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>({l:k.replace("Anúncio (Meta)","Meta").replace("Instagram (sem anúncio)","Instagram").replace("Indicação de cliente","Indicação").replace("Plantão no estande","Plantão").replace("Zap / Viva Real","Portais"),v})),int,true)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Contratos por mês</h2><p>todas as origens</p></div>'+barChart(Object.keys(vMes).sort().slice(-6).map(k=>({l:mesNome(k),v:vMes[k]})),int)+'</section>'
   +'</div>';
}

function vLeads(){
  const filtros=["Todos",...LEAD_STATUS];
  let ls=S.leads.slice().sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
  if(S.leadFiltro!=="Todos")ls=ls.filter(l=>l.status===S.leadFiltro);
  const cont=k=>k==="Todos"?S.leads.length:S.leads.filter(l=>l.status===k).length;
  const per=S.leads.filter(l=>inPeriod(l.criadoEm));const rs=per.map(minResp).filter(x=>x!=null);const med=rs.length?rs.reduce((a,b)=>a+b,0)/rs.length:null;const r5=rs.filter(x=>x<=5).length;
  const enq=per.filter(l=>{const f=faixaDe(l.renda);return f&&f.f}).length;
  return head("Leads do WhatsApp","Quem chamou a Larisse","Cada pessoa com renda, faixa do programa, região, FGTS e de onde veio. Responder rápido é o que mais vende no Minha Casa Minha Vida.",'<button class="btn pri" data-act="novoLead">Adicionar contato</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Contatos no período",int(per.length),int(per.filter(l=>l.status==="Novo").length)+" esperando resposta")+kpi("Tempo médio de resposta",fmtMin(med),"do primeiro oi até a resposta")+kpi("Respondidos em até 5 min",rs.length?pct(r5/rs.length,0):"—","quem responde rápido vende mais")+kpi("Renda dentro do programa",per.length?pct(enq/per.length,0):"—","faixas 1 a 4")+kpi("Viraram negócio",per.length?pct(per.filter(l=>l.status==="Virou negócio").length/per.length,0):"—","dos contatos do período","accent")+'</div>'
   +'<div class="chips-filter">'+filtros.map(f=>'<button data-act="filtroLead" data-v="'+esc(f)+'" class="'+(S.leadFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(l=>{
      const st=l.status==="Novo"?"bad":l.status==="Virou negócio"?"good":l.status==="Sem interesse"?"neutral":"mid";
      return '<article class="lead"><div><div class="who"><b>'+esc(l.nome)+'</b><span class="chip '+st+'">'+esc(l.status)+'</span>'+faixaChip(l.renda)+'</div>'
       +'<div class="faint">'+esc(l.telefone)+' · renda <b>'+(N(l.renda)?brl(l.renda):"não informada")+'</b>'+(l.tipoRenda?' ('+esc(l.tipoRenda)+')':"")+' · '+esc(l.regiao||"região não informada")+(l.fgts?' · FGTS: '+esc(l.fgts):"")+(l.interesse?' · quer <b>'+esc(l.interesse)+'</b>':"")+' · veio de <b>'+esc(l.origem||"—")+'</b>'+(l.campanha?' ('+esc(l.campanha)+')':"")+' · '+esc(ago(l.criadoEm))+(minResp(l)!=null?' · respondido em '+fmtMin(minResp(l)):"")+'</div></div>'
       +'<div class="acts"><select data-act="statusLead" data-id="'+esc(l.id)+'" aria-label="Situação do contato">'+LEAD_STATUS.map(s=>'<option'+(s===l.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
       +(l.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(l.telefone,"Oi, "+primeiro(l.nome)+"! Aqui é a Larisse. "))+'">WhatsApp</a>':"")
       +'<button class="btn sm" data-act="leadParaVisita" data-id="'+esc(l.id)+'">Agendar visita</button>'
       +(l.status!=="Virou negócio"?'<button class="btn sm" data-act="leadParaNegocio" data-id="'+esc(l.id)+'">Criar negócio</button>':"")+'</div>'
       +(l.resumoIA?'<div class="ia"><b>Resumo do atendente:</b> '+esc(l.resumoIA)+'</div>':"")+'</article>'}).join("")+'</div>'
     :'<div class="empty">Nenhum contato aqui ainda. Quando o atendente do WhatsApp estiver ligado, cada conversa nova aparece nesta lista sozinha.</div>');
}

function vVisitas(){
  const hoje=new Date();hoje.setHours(0,0,0,0);
  const todas=S.visitas.slice().sort((a,b)=>String(a.quando).localeCompare(String(b.quando)));
  const filtros=["Próximas","Realizadas","Não compareceu","Todas"];
  let vs=todas;
  if(S.visFiltro==="Próximas")vs=todas.filter(v=>["Agendada","Confirmada","Remarcar"].includes(v.status));
  if(S.visFiltro==="Realizadas")vs=todas.filter(v=>v.status==="Realizada").reverse();
  if(S.visFiltro==="Não compareceu")vs=todas.filter(v=>v.status==="Não compareceu").reverse();
  const per=S.visitas.filter(v=>inPeriod(v.quando)&&daysAgo(v.quando)>0&&["Realizada","Não compareceu"].includes(v.status));
  const real=per.filter(v=>v.status==="Realizada");
  const virou=real.filter(v=>S.negocios.some(n=>n.cliente===v.cliente&&["proposta","fechado"].includes(n.etapa))).length;
  let ultDia="";
  return head("Agenda","Visitas ao decorado","Cada visita com cliente, empreendimento e horário. Confirme na véspera pelo WhatsApp: quem confirma comparece muito mais.",'<button class="btn pri" data-act="novaVisita">Agendar visita</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Agendadas",int(S.visitas.filter(v=>["Agendada","Confirmada"].includes(v.status)&&daysAgo(v.quando)<=0).length),int(S.visitas.filter(v=>v.status==="Confirmada"&&daysAgo(v.quando)<=0).length)+" já confirmadas")+kpi("Comparecimento",per.length?pct(real.length/per.length,0):"—",int(real.length)+" de "+int(per.length)+" no período")+kpi("Visita que virou reserva",real.length?pct(virou/real.length,0):"—","de quem foi ao decorado","accent")+'</div>'
   +'<div class="chips-filter">'+filtros.map(f=>'<button data-act="filtroVis" data-v="'+esc(f)+'" class="'+(S.visFiltro===f?"on":"")+'">'+esc(f)+'</button>').join("")+'</div>'
   +(vs.length?'<div class="leadlist">'+vs.map(v=>{const d=new Date(v.quando);const dk=d.toDateString();let lab="";
      if(dk!==ultDia){ultDia=dk;const dif=Math.round((new Date(d).setHours(0,0,0,0)-hoje)/864e5);lab='<div class="dia">'+(dif===0?"Hoje":dif===1?"Amanhã":dif===-1?"Ontem":SEMANA[d.getDay()])+', '+esc(dt(v.quando))+'</div>'}
      const st=v.status==="Confirmada"||v.status==="Realizada"?"good":v.status==="Não compareceu"?"bad":"mid";const e=empDe(v.empId);
      return lab+'<article class="lead"><div><div class="who"><span class="hora">'+esc(hora(v.quando))+'</span><b>'+esc(v.cliente)+'</b><span class="chip '+st+'">'+esc(v.status)+'</span></div>'
       +'<div class="faint">'+(e?'<b>'+esc(e.nome)+'</b> · '+esc(e.bairro)+' · decorado: '+esc(e.decorado||"a combinar"):"empreendimento a definir")+(v.telefone?' · '+esc(v.telefone):"")+'</div></div>'
       +'<div class="acts"><select data-act="statusVis" data-id="'+esc(v.id)+'" aria-label="Situação da visita">'+VIS_STATUS.map(s=>'<option'+(s===v.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
       +(v.telefone&&["Agendada","Remarcar"].includes(v.status)?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(v.telefone,"Oi, "+primeiro(v.cliente)+"! Aqui é a Larisse. Passando para confirmar nossa visita ao decorado"+(e?" do "+e.nome:"")+" "+SEMANA[d.getDay()]+" às "+hora(v.quando)+". Posso confirmar?"))+'">Confirmar</a>':"")
       +'<button class="btn sm" data-act="editarVisita" data-id="'+esc(v.id)+'">Editar</button></div>'
       +(v.obs?'<div class="ia"><b>Anotação:</b> '+esc(v.obs)+'</div>':"")+'</article>'}).join("")+'</div>'
    :'<div class="empty">Nenhuma visita aqui.</div>');
}

function vVendas(){
  const cols=ETAPAS.map(([k,l])=>{const it=S.negocios.filter(n=>n.etapa===k).sort((a,b)=>String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)));return {k,l,it,tot:it.reduce((a,n)=>a+N(n.valor),0)}});
  const aberto=S.negocios.filter(n=>!["fechado","perdido"].includes(n.etapa));
  const totAberto=aberto.reduce((a,n)=>a+N(n.valor),0);
  const vendMes=S.negocios.filter(n=>n.etapa==="fechado"&&mesKey(n.fechadoEm)===mesKey(new Date().toISOString()));
  const fech=S.negocios.filter(n=>n.etapa==="fechado"&&inPeriod(n.fechadoEm)&&n.criadoEm);
  const ciclo=fech.length?fech.reduce((a,n)=>a+Math.max(0,(new Date(n.fechadoEm)-new Date(n.criadoEm))/864e5),0)/fech.length:null;
  return head("Funil de vendas","Negócios em andamento","Do primeiro contato ao contrato com a construtora. Arraste o cartão ou mude a etapa nele.",'<button class="btn pri" data-act="novoNegocio">Novo negócio</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Em negociação",int(aberto.length),brlK(totAberto)+" em imóveis")+kpi("Com reserva",int(cols[3].it.length),brlK(cols[3].tot))+kpi("Tempo até o contrato",ciclo!=null?Math.round(ciclo)+" dias":"—","média do primeiro contato à assinatura")+kpi("Contratos no mês",int(vendMes.length),brlK(vendMes.reduce((a,n)=>a+N(n.valor),0))+" em vendas","accent")+'</div>'
   +'<div class="board">'+cols.map(c=>'<div class="col" data-col="'+c.k+'"><div class="col-h"><b>'+esc(c.l)+' · '+c.it.length+'</b><span class="num">'+brlK(c.tot)+'</span></div>'
     +(c.it.length?c.it.map(n=>{const temPv=S.posvenda.some(p=>p.negocioId===n.id);const cr=S.creditos.find(x=>x.negocioId===n.id);return '<div class="card" draggable="true" data-neg="'+esc(n.id)+'" title="Clique para editar"><span class="t">'+esc(n.cliente)+'</span><span class="carro">'+esc(empNome(n.empId)||n.imovel||"imóvel a definir")+(n.unidade?' · '+esc(n.unidade):"")+'</span>'
       +'<span class="faint">'+(N(n.renda)?faixaTxt(n.renda)+' · renda '+brl(n.renda):"renda não informada")+'</span>'
       +(cr?'<span class="chip '+(cr.status==="Reprovado"?"bad":["Aprovado","Aprovado com condição"].includes(cr.status)?"good":"mid")+'" style="align-self:flex-start">Crédito: '+esc(cr.status.toLowerCase())+'</span>':"")
       +'<div class="meta"><b class="num">'+brl(n.valor)+'</b><span class="tag">'+esc(n.origem||"—")+'</span></div>'
       +(n.etapa==="perdido"&&n.motivoPerda?'<span class="chip bad" style="align-self:flex-start">'+esc(n.motivoPerda)+'</span>':"")
       +'<div class="meta"><span class="faint">'+(n.etapa==="fechado"?"assinou "+esc(dt(n.fechadoEm)):"mexido "+esc(ago(n.atualizadoEm)))+'</span>'
       +'<select data-act="etapaNeg" data-id="'+esc(n.id)+'" aria-label="Mudar etapa">'+ETAPAS.map(([k,l])=>'<option value="'+k+'"'+(k===n.etapa?" selected":"")+'>'+l+'</option>').join("")+'</select></div>'
       +(["contato","credito"].includes(n.etapa)&&!cr?'<button class="btn sm" data-act="negParaCredito" data-id="'+esc(n.id)+'">Abrir análise de crédito</button>':"")
       +(n.etapa==="fechado"&&!temPv?'<button class="btn sm" data-act="abrirPosvenda" data-id="'+esc(n.id)+'">Acompanhar até as chaves</button>':"")+'</div>'}).join(""):'<p class="faint" style="padding:4px">Vazio</p>')
     +'</div>').join("")+'</div>'
   +(()=>{const ps=S.negocios.filter(n=>n.etapa==="perdido"&&inPeriod(n.atualizadoEm));if(!ps.length)return "";const m={};ps.forEach(n=>{const k=n.motivoPerda||"Sem motivo anotado";m[k]=(m[k]||0)+1});
      return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2><p>'+ps.length+' negócio'+(ps.length===1?"":"s")+' perdido'+(ps.length===1?"":"s")+' no período</p></div>'+linhas(Object.entries(m).sort((a,b)=>b[1]-a[1]),"bad")+'</section>'})();
}

function vCredito(){
  const cs=S.creditos.slice().sort((a,b)=>CRED_STATUS.indexOf(a.status)-CRED_STATUS.indexOf(b.status)||String(b.criadoEm).localeCompare(String(a.criadoEm)));
  const per=S.creditos.filter(c=>inPeriod(c.criadoEm));
  const resp=per.filter(c=>["Aprovado","Aprovado com condição","Reprovado"].includes(c.status));
  const aprov=resp.filter(c=>c.status!=="Reprovado");
  const sim=S.sim||(S.sim={renda:3800,valor:245000,fgts:12000,entrada:0,subsidio:"",prazo:420});
  return head("Crédito","Análise de crédito","Documentos, faixa, subsídio e resposta da Caixa de cada cliente. Use o simulador para responder rápido no WhatsApp.",'<button class="btn pri" data-act="novoCredito">Nova análise</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Juntando documentos",int(S.creditos.filter(c=>c.status==="Juntando documentos").length),"clientes com pendência")+kpi("Na Caixa",int(S.creditos.filter(c=>c.status==="Em análise na Caixa").length),"esperando resposta")+kpi("Aprovação",resp.length?pct(aprov.length/resp.length,0):"—",int(aprov.length)+" de "+int(resp.length)+" respondidas")+kpi("Crédito aprovado",brlK(aprov.reduce((a,c)=>a+N(c.financiado),0)),"financiado pela Caixa","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Simulador Minha Casa Minha Vida</h2><p>estimativa para conversa, confirme na Caixa</p></div>'
   +'<div class="sim">'+[["renda","Renda da família"],["valor","Valor do imóvel"],["fgts","FGTS a usar"],["subsidio","Subsídio"],["entrada","Entrada em dinheiro"],["prazo","Prazo em meses"]].map(([k,l])=>'<label>'+l+'<input data-sim="'+k+'" type="number" inputmode="decimal" step="any" min="0"'+(k==="subsidio"?' placeholder="vazio = estimar"':"")+' value="'+esc(sim[k])+'"></label>').join("")+'</div>'
   +'<div class="simres" id="simOut">'+simOut()+'</div>'
   +'<p class="faint">Parcela máxima de 30% da renda, tabela Price, taxas de referência por faixa (Portaria MCID 333/2026). O subsídio real depende da renda, da cidade e do grupo familiar e só sai na análise da Caixa.</p></section>'
   +(cs.length?'<div class="leadlist">'+cs.map(c=>{const st=c.status==="Reprovado"?"bad":["Aprovado","Aprovado com condição"].includes(c.status)?"good":c.status==="Em análise na Caixa"?"mid":"neutral";const ok=docsOk(c);
     return '<article class="lead"><div><div class="who"><b>'+esc(c.cliente)+'</b><span class="chip '+st+'">'+esc(c.status)+'</span>'+faixaChip(c.renda)+'</div>'
      +'<div class="faint">Renda '+brl(c.renda)+(c.tipoRenda?' ('+esc(c.tipoRenda)+')':"")+(c.empId?' · '+esc(empNome(c.empId)):"")+(N(c.financiado)?' · financiamento <b>'+brl(c.financiado)+'</b>':"")+(N(c.subsidio)?' · subsídio '+brl(c.subsidio):"")+(N(c.parcela)?' · parcela '+brl2(c.parcela):"")+(c.correspondente?' · '+esc(c.correspondente):"")+(c.enviadoEm?' · enviado à Caixa '+esc(dt(c.enviadoEm)):"")+'</div>'
      +'<div class="docs" style="margin-top:8px" aria-label="Documentos">'+DOCS.map(d=>'<button type="button" data-act="doc" data-id="'+esc(c.id)+'" data-doc="'+esc(d)+'" class="'+((c.docs||[]).includes(d)?"ok":"")+'" aria-pressed="'+((c.docs||[]).includes(d)?"true":"false")+'">'+esc(d)+'</button>').join("")+'</div></div>'
      +'<div class="acts"><span class="faint" style="align-self:center">'+ok+'/'+DOCS.length+' docs</span><select data-act="statusCred" data-id="'+esc(c.id)+'" aria-label="Situação do crédito">'+CRED_STATUS.map(s=>'<option'+(s===c.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
      +(c.telefone&&ok<DOCS.length?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(c.telefone,"Oi, "+primeiro(c.cliente)+"! Para seguir com sua análise na Caixa, ainda preciso de: "+DOCS.filter(d=>!(c.docs||[]).includes(d)).join(", ")+". Pode me mandar por aqui?"))+'">Pedir docs</a>':"")
      +'<button class="btn sm" data-act="editarCredito" data-id="'+esc(c.id)+'">Editar</button></div>'
      +(c.obs?'<div class="ia"><b>Retorno:</b> '+esc(c.obs)+'</div>':"")+'</article>'}).join("")+'</div>'
    :'<div class="empty">Nenhuma análise aberta.</div>');
}
function simCalc(s){
  const fx=faixaDe(s.renda)||{f:0,taxa:10};const taxa=fx.f?fx.taxa:11.5;
  const sub=s.subsidio===""||s.subsidio==null?(fx.f===1?Math.min(55000,N(s.valor)*.2):fx.f===2?Math.max(0,Math.round((5000-N(s.renda))/1800*27500/500)*500):0):N(s.subsidio);
  const pMax=N(s.renda)*.3;const fMax=valorPorParcela(pMax,taxa,s.prazo);
  const precisa=Math.max(0,N(s.valor)-sub-N(s.fgts)-N(s.entrada));
  const fin=Math.min(precisa,fMax);const falta=Math.max(0,precisa-fMax);
  return {fx,taxa,sub,pMax,fin,falta,parcela:parcelaAno(fin,taxa,s.prazo)};
}
function simOut(){const s=S.sim,r=simCalc(s);
  return '<div><span>Enquadramento</span><b>'+(r.fx.f?"Faixa "+r.fx.f:"Fora do programa")+'</b><span>juros de referência '+r.taxa.toLocaleString("pt-BR")+'% ao ano</span></div>'
   +'<div><span>Subsídio '+(S.sim.subsidio===""?"estimado":"informado")+'</span><b>'+brl(r.sub)+'</b><span>'+(r.fx.sub?"faixas 1 e 2: até R$ 55 mil":"faixas 3 e 4 não têm subsídio")+'</span></div>'
   +'<div><span>Financiamento na Caixa</span><b>'+brl(r.fin)+'</b><span>limite pela renda: '+brl(valorPorParcela(r.pMax,r.taxa,s.prazo))+'</span></div>'
   +'<div class="hl"><span>Parcela da Caixa</span><b>'+(r.parcela?brl2(r.parcela):"—")+'</b><span>'+(N(s.renda)?pct(r.parcela/N(s.renda),0)+" da renda":"")+'</span></div>'
   +'<div'+(r.falta?' style="background:var(--mid-bg)"':"")+'><span>Falta para fechar</span><b>'+brl(r.falta)+'</b><span>'+(r.falta?"parcelar com a construtora (pró-soluto) ou mais entrada":"o financiamento cobre tudo")+'</span></div>'}

function vEmpreendimentos(){
  const todos=S.empreendimentos;
  const cont=k=>k==="Todos"?todos.length:todos.filter(c=>c.status===k).length;
  const vendas=e=>S.negocios.filter(n=>String(n.empId)===String(e.id)&&n.etapa==="fechado").length;
  const visitas=e=>S.visitas.filter(v=>String(v.empId)===String(e.id)).length;
  let es=todos.slice();if(S.empFiltro!=="Todos")es=es.filter(c=>c.status===S.empFiltro);
  const ord={vendas:(a,b)=>vendas(b)-vendas(a),preco:(a,b)=>N(a.precoDe)-N(b.precoDe),unid:(a,b)=>N(a.unidades)-N(b.unidades)}[S.empOrdem]||(()=>0);es.sort(ord);
  const ativos=todos.filter(e=>e.status!=="Esgotado");
  return head("Imóveis","Empreendimentos que a Larisse vende","Lançamentos e prontos do Minha Casa Minha Vida, com faixa, preço, unidades livres, decorado e comissão. Mude a situação no próprio cartão.",'<select data-act="ordemEmp" aria-label="Ordenar">'+[["vendas","Mais vendidos"],["preco","Menor preço"],["unid","Menos unidades"]].map(([v,l])=>'<option value="'+v+'"'+(S.empOrdem===v?" selected":"")+'>'+l+'</option>').join("")+'</select><button class="btn pri" data-act="novoEmp">Cadastrar empreendimento</button>')
   +stateMsg()+exemploBanner("Os empreendimentos abaixo são exemplos. Cadastre os que você vende hoje, com a tabela da construtora.")
   +'<div class="kpis">'+kpi("Empreendimentos à venda",int(ativos.length),int(ativos.reduce((a,e)=>a+N(e.unidades),0))+" unidades livres")+kpi("A partir de",ativos.length?brl(Math.min(...ativos.map(e=>N(e.precoDe)||Infinity))):"—","imóvel mais barato da carteira")+kpi("Regiões",int(new Set(ativos.map(e=>e.regiao)).size),[...new Set(ativos.map(e=>e.regiao))].join(", "))+kpi("Comissão média",ativos.length?(ativos.reduce((a,e)=>a+N(e.comissaoPct),0)/ativos.length).toLocaleString("pt-BR",{maximumFractionDigits:1})+"%":"—","sobre o valor do imóvel","accent")+'</div>'
   +'<div class="chips-filter">'+["Todos",...EMP_STATUS].map(f=>'<button data-act="filtroEmp" data-v="'+esc(f)+'" class="'+(S.empFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(es.length?'<div class="cars">'+es.map(e=>{const st=e.status==="Esgotado"?"neutral":e.status==="Pronto para morar"?"good":e.status==="Lançamento"?"bad":"mid";const tot=N(e.totalUnidades)||N(e.unidades);const vend=tot?1-N(e.unidades)/tot:0;
     return '<article class="car"><div class="ph"><svg class="pr-ic" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.2">'+IC.empreendimentos+'</svg><span class="chip '+st+'">'+esc(e.status)+'</span>'+(e.entrega?'<span class="dias">entrega '+esc(e.entrega)+'</span>':"")
      +'<span class="rg">'+esc(e.regiao||"")+' · '+esc(e.bairro||"")+'</span><span class="nm">'+esc(e.nome)+'</span></div>'
      +'<div class="bd"><div class="vs">'+esc(e.construtora||"")+(e.tipologia?' · '+esc(e.tipologia):"")+'</div>'
      +'<div class="sp">'+(e.faixas?'<span class="tag">'+esc(e.faixas)+'</span>':"")+(e.metragem?'<span class="tag">'+esc(e.metragem)+'</span>':"")+'<span class="tag">comissão '+esc(String(N(e.comissaoPct)).replace(".",","))+'%</span></div>'
      +(tot?'<div class="estq"><span>'+int(e.unidades)+' livres</span><div class="bar"><span style="width:'+(vend*100)+'%"></span></div><span>'+pct(vend,0)+' vendido</span></div>':"")
      +'<div class="faint">'+int(visitas(e))+' visita'+(visitas(e)===1?"":"s")+' · '+int(vendas(e))+' venda'+(vendas(e)===1?"":"s")+' suas'+(e.decorado?' · decorado: '+esc(e.decorado):"")+'</div>'
      +'<div class="pr"><b>'+(N(e.precoDe)?"a partir de "+brl(e.precoDe):"preço a definir")+'</b></div>'
      +'<div class="ft"><select data-act="statusEmp" data-id="'+esc(e.id)+'" aria-label="Situação do empreendimento">'+EMP_STATUS.map(s=>'<option'+(s===e.status?" selected":"")+'>'+s+'</option>').join("")+'</select><button class="btn sm" data-act="editarEmp" data-id="'+esc(e.id)+'">Editar</button></div></div></article>'}).join("")+'</div>'
    :'<div class="empty">Nenhum empreendimento nesta situação.</div>');
}

function vPosvenda(){
  const ord=k=>FASES.findIndex(f=>f[0]===k);
  const ps=S.posvenda.slice().sort((a,b)=>ord(a.fase)-ord(b.fase)||String(a.previsaoChaves).localeCompare(String(b.previsaoChaves)));
  const cont=k=>S.posvenda.filter(p=>p.fase===k).length;
  return head("Pós-venda","Até as chaves","Depois do contrato com a construtora: assinatura na Caixa, registro, obra, vistoria e a entrega das chaves. O cliente que se sente acompanhado indica.",'<button class="btn pri" data-act="novoPv">Novo acompanhamento</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+FASES.slice(0,4).map(([k,l])=>kpi(l,int(cont(k)),"clientes nesta etapa")).join("")+kpi("Chaves entregues",int(cont("chaves")),"famílias no primeiro lar","accent")+'</div>'
   +(ps.length?ps.map(p=>{const i=ord(p.fase);
     return '<article class="proj"><div class="proj-h"><div><h3>'+esc(p.cliente)+'</h3><div class="faint">'+esc(empNome(p.empId)||p.imovel||"")+(p.unidade?' · '+esc(p.unidade):"")+' · '+brl(p.valor)+(p.obs?' · '+esc(p.obs):"")+'</div></div>'
      +'<div class="controls"><span class="faint">Chaves previstas <b class="num">'+esc(p.previsaoChaves||"—")+'</b></span>'
      +(p.fase!=="chaves"?'<button class="btn sm pri" data-act="avancarPv" data-id="'+esc(p.id)+'">Concluir '+esc(FASES[i][1].toLowerCase())+'</button>':'<span class="chip good">Chaves na mão</span>')
      +(p.fase==="chaves"&&p.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(p.telefone,"Oi, "+primeiro(p.cliente)+"! Que alegria ver você no seu apê. Se tiver alguém da família ou amigo querendo sair do aluguel, me indica? Vou cuidar com o mesmo carinho."))+'">Pedir indicação</a>':"")
      +'<button class="btn sm" data-act="editarPv" data-id="'+esc(p.id)+'">Editar</button></div></div>'
      +'<div class="steps">'+FASES.map(([k,l],j)=>'<div class="step '+(j<i||p.fase==="chaves"?"done":j===i?"now":"todo")+'"><div class="ln"></div><b>'+l+'</b><span class="faint num">'+(p[FASE_DATA[k]]?esc(dtFull(p[FASE_DATA[k]])):"—")+'</span></div>').join("")+'</div></article>'}).join("")
    :'<div class="empty">Ninguém em pós-venda ainda. Quando um contrato for assinado, use “Acompanhar até as chaves” no funil.</div>');
}

function vComissoes(){
  const vs=S.negocios.filter(n=>n.etapa==="fechado").sort((a,b)=>String(b.fechadoEm).localeCompare(String(a.fechadoEm)));
  const per=vs.filter(n=>inPeriod(n.fechadoEm));
  const aRec=vs.filter(n=>n.comissaoStatus!=="Recebida");
  const ano=vs.filter(n=>new Date(n.fechadoEm).getFullYear()===new Date().getFullYear());
  const cMes={};vs.forEach(n=>{const k=mesKey(n.fechadoEm);cMes[k]=(cMes[k]||0)+comissaoDe(n)});
  return head("Pós-venda","Minhas comissões","Quanto cada venda rende para você e o que a construtora ou a imobiliária ainda tem que pagar.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("No período",brl(per.reduce((a,n)=>a+comissaoDe(n),0)),int(per.length)+" contrato"+(per.length===1?"":"s"))+kpi("A receber",brl(aRec.reduce((a,n)=>a+comissaoDe(n),0)),int(aRec.length)+" venda"+(aRec.length===1?"":"s")+" em aberto")+kpi("Ticket médio",per.length?brl(per.reduce((a,n)=>a+N(n.valor),0)/per.length):"—","valor médio do imóvel")+kpi("No ano",brl(ano.reduce((a,n)=>a+comissaoDe(n),0)),int(ano.length)+" vendas em "+new Date().getFullYear(),"accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Comissão por mês</h2><p>pela data do contrato</p></div>'+barChart(Object.keys(cMes).sort().slice(-6).map(k=>({l:mesNome(k),v:cMes[k]})),v=>brlK(v))+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Vendas</h2><p>mais recentes primeiro</p></div>'
   +(vs.length?'<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Empreendimento</th><th class="r">Imóvel</th><th class="r">Comissão</th><th>Situação</th></tr></thead><tbody>'
    +vs.map(n=>{const e=empDe(n.empId);return '<tr><td><b>'+esc(n.cliente)+'</b><div class="faint">contrato '+esc(dt(n.fechadoEm))+'</div></td><td>'+esc(e?e.nome:n.imovel||"—")+'<div class="faint">'+esc(e?e.construtora:"")+'</div></td><td class="r">'+brl(n.valor)+'</td><td class="r"><b>'+brl(comissaoDe(n))+'</b><div class="faint">'+(e?String(N(e.comissaoPct)).replace(".",",")+"%":"")+'</div></td><td><select data-act="statusCom" data-id="'+esc(n.id)+'" aria-label="Situação da comissão">'+["A receber","Recebida"].map(s=>'<option'+(s===(n.comissaoStatus||"A receber")?" selected":"")+'>'+s+'</option>').join("")+'</select></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhum contrato assinado ainda.</div>')+'</section>';
}

function vMarketing(){
  const camp=S.campanhas.filter(c=>mesInPeriod(c.mes)).sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const pagas=camp.filter(c=>!SEM_CUSTO.includes(c.plataforma));
  const inv=pagas.reduce((a,c)=>a+N(c.investimento),0),imp=camp.reduce((a,c)=>a+N(c.impressoes),0),ld=pagas.reduce((a,c)=>a+N(c.leads),0);
  const origensPagas=CANAIS.filter(c=>!SEM_CUSTO.includes(c[0])).map(c=>c[1]);
  const vendasPagas=S.negocios.filter(n=>n.etapa==="fechado"&&origensPagas.includes(n.origem)&&inPeriod(n.fechadoEm));
  const canais=CANAIS.map(([p,o])=>{const cs=camp.filter(c=>c.plataforma===p);const vs=S.negocios.filter(n=>n.etapa==="fechado"&&n.origem===o&&inPeriod(n.fechadoEm));const ls=S.leads.filter(l=>l.origem===o&&inPeriod(l.criadoEm)).length;const vis=S.visitas.filter(v=>v.status==="Realizada"&&inPeriod(v.quando)&&S.leads.some(l=>l.nome===v.cliente&&l.origem===o)).length;
    return {p,inv:cs.reduce((a,c)=>a+N(c.investimento),0),leads:Math.max(cs.reduce((a,c)=>a+N(c.leads),0),ls),vis,vendas:vs.length,com:vs.reduce((a,n)=>a+comissaoDe(n),0)}}).filter(c=>c.inv||c.leads||c.vendas);
  const invMes={};pagas.forEach(c=>invMes[c.mes]=(invMes[c.mes]||0)+N(c.investimento));
  const comPaga=vendasPagas.reduce((a,n)=>a+comissaoDe(n),0);
  return head("Anúncios e canais","Quanto cada canal trouxe","Meta, Google, portais, site e Instagram: quanto custou, quantos chamaram, quantos visitaram e quantos assinaram.",'<button class="btn pri" data-act="novaCampanha">Lançar números</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Investido",brl(inv),"anúncios e planos de portal")
   +kpi("Vezes que apareceu",int(imp),"impressões no período")
   +kpi("Contatos gerados",int(ld),ld?"cada um custou "+brl2(inv/ld):"—")
   +kpi("Contratos de canal pago",int(vendasPagas.length),brl(comPaga)+" em comissão")
   +kpi("Retorno da mídia",inv?(comPaga/inv).toLocaleString("pt-BR",{maximumFractionDigits:1})+"x":"—","comissão dividida pelo investido","accent")
   +'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Resultado por canal</h2><p>no período</p></div>'
   +(canais.length?'<div class="tablewrap"><table><thead><tr><th>Canal</th><th class="r">Investido</th><th class="r">Contatos</th><th class="r">Custo por contato</th><th class="r">Visitas</th><th class="r">Contratos</th><th class="r">Comissão</th></tr></thead><tbody>'
    +canais.sort((a,b)=>b.vendas-a.vendas||b.leads-a.leads).map(c=>'<tr><td><b>'+esc(c.p)+'</b></td><td class="r">'+(c.inv?brl(c.inv):"—")+'</td><td class="r">'+int(c.leads)+'</td><td class="r">'+(c.inv&&c.leads?brl2(c.inv/c.leads):"—")+'</td><td class="r">'+int(c.vis)+'</td><td class="r">'+int(c.vendas)+'</td><td class="r">'+brl(c.com)+'</td></tr>').join("")
    +'</tbody></table></div>':'<div class="empty">Sem números neste período.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Campanhas</h2><p>Bom: contato até R$ 12 · Na média: até R$ 25</p></div>'
   +(camp.length?'<div class="tablewrap"><table><thead><tr><th>Campanha</th><th>Mês</th><th class="r">Investido</th><th class="r">Impressões</th><th class="r">Cliques</th><th class="r">Contatos</th><th>Resultado</th></tr></thead><tbody>'
    +camp.map(c=>{const v=veredCanal(c);return '<tr><td><b>'+esc(c.nome)+'</b><div class="faint">'+esc(c.plataforma)+'</div></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+brl(c.investimento)+'</td><td class="r">'+int(c.impressoes)+'</td><td class="r">'+int(c.cliques)+'</td><td class="r">'+int(c.leads)+'</td><td><span class="chip '+v.nivel+'">'+esc(v.rot)+'</span><div class="faint" style="margin-top:4px;max-width:28ch">'+esc(v.txt)+'</div></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhuma campanha neste período. Use “Lançar números” até o Meta ser conectado.</div>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Investimento por mês</h2><p>canais pagos</p></div>'+barChart(Object.keys(invMes).sort().slice(-6).map(k=>({l:mesNome(k),v:invMes[k]})),brl)+'</section>';
}
function vInstagram(){
  const ig=S.instagram.slice().sort((a,b)=>String(a.mes).localeCompare(String(b.mes)));
  const u=ig[ig.length-1]||{},p=ig[ig.length-2]||{};
  const cresc=p.seguidores?N(u.seguidores)-N(p.seguidores):0;
  const org=S.campanhas.filter(c=>c.plataforma==="Instagram (sem anúncio)").sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const leadsIg=S.leads.filter(l=>l.origem==="Instagram (sem anúncio)"&&inPeriod(l.criadoEm)).length;
  return head("Instagram",LOJA.ig,"Crescimento do perfil e quais carrosséis e reels sem anúncio trouxeram gente para o WhatsApp.",'<a class="btn" target="_blank" rel="noopener" href="https://www.instagram.com/larisseimoveis/">Abrir perfil</a>')
   +stateMsg()+exemploBanner("Números do perfil são de exemplo até ligar o Instagram pelo Meta.")
   +'<div class="kpis">'+kpi("Seguidores",int(u.seguidores),(cresc>=0?"+":"")+int(cresc)+" no último mês")+kpi("Alcance do mês",int(u.alcance),"contas alcançadas")+kpi("Interações",int(u.interacoes),"curtidas, salvos, compartilhamentos")+kpi("Contatos do Instagram",int(leadsIg),"chamaram depois de ver o perfil","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Seguidores por mês</h2></div>'+barChart(ig.slice(-6).map(x=>({l:mesNome(x.mes),v:N(x.seguidores)})),v=>(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil")+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Alcance por mês</h2></div>'+barChart(ig.slice(-6).map(x=>({l:mesNome(x.mes),v:N(x.alcance)})),v=>(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:0})+" mil")+'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Conteúdos de destaque</h2></div>'+(org.length?'<div class="tablewrap"><table><thead><tr><th>Conteúdo</th><th>Mês</th><th class="r">Alcance</th><th class="r">Contatos</th></tr></thead><tbody>'+org.map(c=>'<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+int(c.impressoes)+'</td><td class="r">'+int(c.leads)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Sem conteúdos lançados.</div>')+'</section>';
}
function vEquipe(){
  const pessoas=[["Larisse Silva","Corretora, CRECI 335509","Administradora","Vê e edita tudo, inclusive comissões"],["Hector Oliveira","Marketing e tecnologia","Agência","Anúncios, Instagram, integrações e relatórios"]];
  return head("Equipe e acessos","Quem usa o painel","Cada pessoa entra com a própria conta. O acesso é liberado por convite.")
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Pessoa</th><th>Função</th><th>Perfil</th><th>Pode</th></tr></thead><tbody>'
   +pessoas.map(([n,f,p,o])=>'<tr><td><div style="display:flex;align-items:center;gap:10px"><span style="width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--graphite);color:#FFC2A8;font-weight:600;font-size:.8rem;flex:none">'+esc(iniciais(n))+'</span><b>'+esc(n)+'</b></div></td><td>'+esc(f)+'</td><td><span class="tag">'+esc(p)+'</span></td><td class="muted">'+esc(o)+'</td></tr>').join("")
   +'</tbody></table></div><p class="faint">Quem ajuda no atendimento pode entrar com perfil de assistente: vê leads, visitas e documentos, sem ver comissões. Peça ao Hector para criar o acesso.</p></section>';
}
function vConexoes(){
  const c=(nome,status,nivel,oque,precisa)=>'<section class="panel"><div class="panel-h"><h2>'+nome+'</h2><span class="chip '+nivel+'">'+status+'</span></div><p class="muted">'+oque+'</p><div><b style="font-size:.84rem">O que falta:</b><ul>'+precisa.map(p=>'<li>'+p+'</li>').join("")+'</ul></div></section>';
  return head("Integrações","De onde vêm os dados","Cada conexão abaixo troca os exemplos pelos números de verdade.")
   +'<section class="panel"><div class="panel-h"><h2>Caminho de um contato</h2></div><div class="flow"><span class="n">Anúncio, Instagram ou site</span><span class="a">→</span><span class="n">WhatsApp</span><span class="a">→</span><span class="n">Atendente com IA</span><span class="a">→</span><span class="n">Este painel</span><span class="a">→</span><span class="n">Crédito, visita e chaves</span></div><p class="faint">O atendente pergunta renda, tipo de renda, FGTS e região, já diz a faixa do programa e cadastra o contato aqui com a origem.</p></section>'
   +'<div class="conn">'
   +c("Formulário do site","Pronto para ligar","mid","O formulário de simulação do larisseimoveis.com.br já pede nome, WhatsApp, renda e região. Ligado ao painel, cada envio vira um lead com a origem “Site”.",["Apontar o envio do formulário para o painel, além do WhatsApp"])
   +c("WhatsApp com atendente","Em montagem","mid","Recebe as mensagens, responde as dúvidas iniciais (faixa, subsídio, FGTS, documentos) e passa o contato para o painel com um resumo.",["Ligar o número da Larisse pelo QR code","Ensinar ao atendente os empreendimentos e as tabelas do mês"])
   +c("Meta Ads e Instagram","Pixel já no site","good","A conta de anúncios e o pixel do site já existem. Ligados ao painel, trazem investimento, alcance, cliques e contatos de cada campanha, e os números do "+esc(LOJA.ig)+".",["Um token de acesso do Meta para a leitura diária"])
   +c("Construtoras e correspondente","Manual por enquanto","neutral","Tabelas de preço, unidades livres e retorno da análise na Caixa entram à mão. Quando a construtora tiver portal de corretor com exportação, dá para ler sozinho.",["Dizer com quais construtoras e correspondentes a Larisse trabalha hoje"])
   +'</div>';
}

/* ---------- render ---------- */
let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const v=curView();const fn={inicio:vInicio,leads:vLeads,visitas:vVisitas,vendas:vVendas,credito:vCredito,empreendimentos:vEmpreendimentos,posvenda:vPosvenda,comissoes:vComissoes,marketing:vMarketing,instagram:vInstagram,conexoes:vConexoes,equipe:vEquipe}[v];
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
    fields.forEach(f=>{let v=fd.get(f.k);if(f.t==="number")v=N(v);else if(f.t==="date"&&v)v=new Date(v+"T12:00:00").toISOString();else if(f.t==="datetime-local"&&v)v=new Date(v).toISOString();else if((f.t==="date"||f.t==="datetime-local"))v=null;out[f.k]=v});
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
const dtIn=iso=>{if(!iso)return "";const d=new Date(iso);if(isNaN(d))return "";const p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+"T"+p(d.getHours())+":"+p(d.getMinutes())};
function needDb(){if(!S.db){toast("Entre com sua conta para salvar alterações.");return false}return true}
const now=()=>new Date().toISOString();
async function add(col,data){if(!needDb())return;const r=await S.db.collection(col).add(data);toast("Salvo");return r}
async function upd(col,id,data){if(!needDb())return;await S.db.collection(col).doc(id).update(data);toast("Salvo")}
const empOpts=()=>[["","Escolher empreendimento…"],...S.empreendimentos.filter(e=>e.status!=="Esgotado").map(e=>[String(e.id),e.nome+" · "+(e.bairro||"")+(N(e.precoDe)?" · desde "+brlK(e.precoDe):"")])];

/* ---------- ações ---------- */
const negFields=[{k:"cliente",l:"Nome do cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"origem",l:"Origem",opts:["",...ORIGENS],half:1},{k:"renda",l:"Renda da família (R$)",t:"number",half:1},{k:"tipoRenda",l:"Tipo de renda",opts:["",...RENDA_TIPO],half:1},{k:"empId",l:"Empreendimento",opts:[]},{k:"unidade",l:"Unidade (torre, apto)",half:1},{k:"valor",l:"Valor do imóvel (R$)",t:"number",half:1},{k:"etapa",l:"Etapa",opts:ETAPAS},{k:"motivoPerda",l:"Se não fechou, por quê?",opts:["",...MOTIVOS]},{k:"obs",l:"Observações",area:1}];
const negF=()=>negFields.map(f=>f.k==="empId"?Object.assign({},f,{opts:empOpts()}):f);
function completaEmp(d){const e=empDe(d.empId);if(e&&!N(d.valor))d.valor=N(e.precoDe);return d}
async function aoFechar(n){const e=empDe(n.empId);if(e&&N(e.unidades)>0){try{await S.db.collection("empreendimentos").doc(e.id).update({unidades:N(e.unidades)-1})}catch(_){}}}
const marcaEtapa=(n,d)=>{const ch=(n.chegou||[]).slice();if(d.etapa&&d.etapa!=="perdido"&&!ch.includes(d.etapa))ch.push(d.etapa);if(n.etapa&&n.etapa!=="perdido"&&!ch.includes(n.etapa))ch.push(n.etapa);d.chegou=ch;return d};
function editarNeg(id){const n=S.negocios.find(x=>x.id===id);if(!n)return;
  const fs=negF();
  openForm("Editar negócio",fs,n,async d=>{
    completaEmp(d);const mud={};fs.forEach(f=>{const a=d[f.k],b=n[f.k];if(String(a??"")!==String(b??""))mud[f.k]=a});
    if(!Object.keys(mud).length)return;
    mud.atualizadoEm=now();if(mud.etapa==="fechado")mud.fechadoEm=now();if(mud.etapa)marcaEtapa(n,mud);
    await upd("negocios",id,mud);if(mud.etapa==="fechado")await aoFechar(Object.assign({},n,mud))});
  botaoExcluir("negocios",id)}
async function moverNeg(id,etapa){const n=S.negocios.find(x=>x.id===id);if(!n||n.etapa===etapa)return;
  if(etapa==="perdido"&&!n.motivoPerda){perguntaMotivo(n);return}
  const d=marcaEtapa(n,{etapa,atualizadoEm:now()});if(etapa==="fechado")d.fechadoEm=now();
  const antes=n.etapa;n.etapa=etapa;render();
  try{await upd("negocios",id,d);if(etapa==="fechado")await aoFechar(n)}catch(e){n.etapa=antes;throw e}}
function perguntaMotivo(n){openForm("Por que "+n.cliente+" não fechou?",[{k:"motivoPerda",l:"Motivo",opts:MOTIVOS},{k:"obs",l:"Detalhe (opcional)",area:1}],{obs:n.obs},async d=>{await upd("negocios",n.id,marcaEtapa(n,{etapa:"perdido",motivoPerda:d.motivoPerda,obs:d.obs,atualizadoEm:now()}))});document.getElementById("dlgCancel").onclick=()=>{dlg.close();render()}}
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
    if(a==="statusEmp")await upd("empreendimentos",id,{status:t.value});
    if(a==="statusCred")await upd("creditos",id,Object.assign({status:t.value},t.value==="Em análise na Caixa"?{enviadoEm:now()}:["Aprovado","Aprovado com condição","Reprovado"].includes(t.value)?{respostaEm:now()}:{}));
    if(a==="statusVis")await upd("visitas",id,{status:t.value});
    if(a==="statusCom")await upd("negocios",id,{comissaoStatus:t.value});
    if(a==="ordemEmp"){S.empOrdem=t.value;render()}
  }catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para salvar. Confira se você tem permissão para editar.");render()}
});
main.addEventListener("input",e=>{const k=e.target.dataset.sim;if(!k)return;S.sim[k]=k==="subsidio"&&e.target.value===""?"":N(e.target.value);const o=document.getElementById("simOut");if(o)o.innerHTML=simOut()});
const empFields=[{k:"nome",l:"Nome do empreendimento",req:1},{k:"construtora",l:"Construtora",half:1},{k:"status",l:"Situação",opts:EMP_STATUS,half:1},{k:"regiao",l:"Região",opts:REGIOES.filter(r=>r!=="Ainda não sabe"),half:1},{k:"bairro",l:"Bairro",half:1},{k:"tipologia",l:"Tipologia (ex.: 2 dorms, sem vaga)"},{k:"metragem",l:"Metragem (ex.: 38 a 42 m²)",half:1},{k:"faixas",l:"Faixas atendidas",opts:["Faixas 1 e 2","Faixas 1, 2 e 3","Faixas 2 e 3","Faixas 3 e 4","Faixa 4"],half:1},{k:"precoDe",l:"Preço a partir de (R$)",t:"number",half:1},{k:"comissaoPct",l:"Sua comissão (%)",t:"number",half:1},{k:"unidades",l:"Unidades livres",t:"number",half:1},{k:"totalUnidades",l:"Total de unidades",t:"number",half:1},{k:"entrega",l:"Entrega (ex.: dez/27)",half:1},{k:"decorado",l:"Decorado (endereço)",half:1},{k:"obs",l:"Observação",area:1}];
const credFields=[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"renda",l:"Renda da família (R$)",t:"number",half:1},{k:"tipoRenda",l:"Tipo de renda",opts:RENDA_TIPO,half:1},{k:"empId",l:"Empreendimento",opts:[],half:1},{k:"correspondente",l:"Correspondente / agência",half:1},{k:"status",l:"Situação",opts:CRED_STATUS,half:1},{k:"financiado",l:"Financiamento aprovado (R$)",t:"number",half:1},{k:"subsidio",l:"Subsídio (R$)",t:"number",half:1},{k:"parcela",l:"Parcela da Caixa (R$)",t:"number",half:1},{k:"fgts",l:"FGTS usado (R$)",t:"number",half:1},{k:"obs",l:"Retorno da Caixa",area:1}];
const credF=()=>credFields.map(f=>f.k==="empId"?Object.assign({},f,{opts:empOpts()}):f);
const visFields=[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"quando",l:"Dia e hora",t:"datetime-local",half:1,req:1},{k:"empId",l:"Empreendimento",opts:[]},{k:"status",l:"Situação",opts:VIS_STATUS},{k:"obs",l:"Anotação (quem vem junto, o que quer ver)",area:1}];
const visF=()=>visFields.map(f=>f.k==="empId"?Object.assign({},f,{opts:empOpts()}):f);
const pvFields=[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"unidade",l:"Unidade",half:1},{k:"valor",l:"Valor (R$)",t:"number",half:1},{k:"fase",l:"Etapa atual",opts:FASES,half:1},{k:"dataCaixa",l:"Assinou na Caixa",t:"date",half:1},{k:"dataRegistro",l:"Registrado em",t:"date",half:1},{k:"dataObra",l:"Obra concluída",t:"date",half:1},{k:"dataVistoria",l:"Vistoria feita",t:"date",half:1},{k:"dataChaves",l:"Chaves entregues",t:"date",half:1},{k:"previsaoChaves",l:"Chaves previstas (ex.: mar/27)",half:1},{k:"obs",l:"Observação"}];
const PV_DATAS=Object.values(FASE_DATA);
main.addEventListener("click",e=>{
  const card=e.target.closest(".card[data-neg]");
  if(card&&!e.target.closest("select,button,a")){editarNeg(card.dataset.neg);return}
  const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;
  const a=b.dataset.act,id=b.dataset.id;
  if(a==="filtroLead"){S.leadFiltro=b.dataset.v;render();return}
  if(a==="filtroEmp"){S.empFiltro=b.dataset.v;render();return}
  if(a==="filtroVis"){S.visFiltro=b.dataset.v;render();return}
  if(a==="doc"){const c=S.creditos.find(x=>x.id===id);if(!c)return;const ds=(c.docs||[]).slice();const d=b.dataset.doc;const i=ds.indexOf(d);if(i>=0)ds.splice(i,1);else ds.push(d);c.docs=ds;render();upd("creditos",id,{docs:ds}).catch(()=>toast("Não deu para salvar."));return}
  if(a==="novoLead")openForm("Adicionar contato",[{k:"nome",l:"Nome",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"origem",l:"De onde veio",opts:ORIGENS,half:1},{k:"renda",l:"Renda da família (R$)",t:"number",half:1},{k:"tipoRenda",l:"Tipo de renda",opts:["",...RENDA_TIPO],half:1},{k:"regiao",l:"Região",opts:REGIOES,half:1},{k:"fgts",l:"Tem FGTS?",opts:["","Sim, 3 anos ou mais","Sim, menos de 3 anos","Não tem"],half:1},{k:"interesse",l:"Interesse (empreendimento ou bairro)"},{k:"campanha",l:"Campanha ou anúncio (se souber)"},{k:"resumoIA",l:"Resumo da conversa",area:1}],null,
    d=>add("leads",Object.assign(d,{status:"Novo",criadoEm:now(),canal:"WhatsApp"})));
  if(a==="leadParaNegocio"){const l=S.leads.find(x=>x.id===id);if(!l)return;
    const em=S.empreendimentos.find(x=>x.status!=="Esgotado"&&l.interesse&&String(l.interesse).toLowerCase().includes(String(x.nome).toLowerCase().split(" ").slice(-1)[0]));
    openForm("Criar negócio para "+l.nome,negF().filter(f=>f.k!=="etapa"&&f.k!=="obs"&&f.k!=="motivoPerda"),{cliente:l.nome,telefone:l.telefone,origem:l.origem,renda:l.renda,tipoRenda:l.tipoRenda,empId:em?String(em.id):"",valor:em?em.precoDe:""},
    async d=>{completaEmp(d);await add("negocios",Object.assign(d,{etapa:"contato",chegou:["contato"],leadId:id,utm:l.campanha||"",criadoEm:now(),atualizadoEm:now()}));await S.db.collection("leads").doc(id).update({status:"Virou negócio"})})}
  if(a==="leadParaVisita"){const l=S.leads.find(x=>x.id===id);if(!l)return;
    openForm("Agendar visita de "+l.nome,visF(),{cliente:l.nome,telefone:l.telefone,status:"Agendada"},d=>add("visitas",Object.assign(d,{leadId:id,criadoEm:now()})))}
  if(a==="novaVisita")openForm("Agendar visita",visF(),{status:"Agendada"},d=>add("visitas",Object.assign(d,{criadoEm:now()})));
  if(a==="editarVisita"){const x=S.visitas.find(y=>y.id===id);if(!x)return;openForm("Editar visita",visF(),Object.assign({},x,{quando:dtIn(x.quando)}),d=>upd("visitas",id,d));botaoExcluir("visitas",id)}
  if(a==="novoNegocio")openForm("Novo negócio",negF(),{etapa:"contato"},
    d=>{completaEmp(d);return add("negocios",Object.assign(d,{chegou:[d.etapa],criadoEm:now(),atualizadoEm:now()},d.etapa==="fechado"?{fechadoEm:now()}:{}))});
  if(a==="negParaCredito"){const n=S.negocios.find(x=>x.id===id);if(!n)return;
    openForm("Análise de crédito de "+n.cliente,credF(),{cliente:n.cliente,telefone:n.telefone,renda:n.renda,tipoRenda:n.tipoRenda,empId:n.empId,status:"Juntando documentos"},
      async d=>{await add("creditos",Object.assign(d,{negocioId:id,docs:[],criadoEm:now()}));if(n.etapa==="contato")await moverNeg(id,"credito")})}
  if(a==="novoCredito")openForm("Nova análise de crédito",credF(),{status:"Juntando documentos"},d=>add("creditos",Object.assign(d,{docs:[],criadoEm:now()},d.status==="Em análise na Caixa"?{enviadoEm:now()}:{})));
  if(a==="editarCredito"){const x=S.creditos.find(y=>y.id===id);if(!x)return;openForm("Editar análise",credF(),x,d=>upd("creditos",id,Object.assign(d,d.status==="Em análise na Caixa"&&!x.enviadoEm?{enviadoEm:now()}:{})));botaoExcluir("creditos",id)}
  if(a==="novoEmp")openForm("Cadastrar empreendimento",empFields,{status:"Lançamento",faixas:"Faixas 1 e 2",comissaoPct:4},d=>add("empreendimentos",Object.assign(d,{criadoEm:now()})));
  if(a==="editarEmp"){const x=S.empreendimentos.find(y=>String(y.id)===String(id));if(!x)return;openForm("Editar "+x.nome,empFields,x,d=>upd("empreendimentos",x.id,d));botaoExcluir("empreendimentos",x.id,"Empreendimento removido do painel")}
  if(a==="abrirPosvenda"){const n=S.negocios.find(x=>x.id===id);if(!n)return;const e=empDe(n.empId);
    openForm("Acompanhar "+n.cliente+" até as chaves",[{k:"cliente",l:"Cliente",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"unidade",l:"Unidade",half:1},{k:"previsaoChaves",l:"Chaves previstas (ex.: mar/27)"},{k:"obs",l:"Observação"}],{cliente:n.cliente,telefone:n.telefone,unidade:n.unidade,previsaoChaves:e?e.entrega:""},
    d=>add("posvenda",Object.assign(d,{fase:"caixa",valor:N(n.valor),empId:n.empId||"",negocioId:id,criadoEm:now()})))}
  if(a==="novoPv")openForm("Novo acompanhamento",pvFields,{fase:"caixa"},d=>add("posvenda",Object.assign(d,{criadoEm:now()})));
  if(a==="editarPv"){const p=S.posvenda.find(x=>x.id===id);if(!p)return;const init=Object.assign({},p);PV_DATAS.forEach(k=>init[k]=dIn(p[k]));
    openForm("Editar acompanhamento",pvFields,init,d=>upd("posvenda",id,d));botaoExcluir("posvenda",id)}
  if(a==="avancarPv"){const p=S.posvenda.find(x=>x.id===id);if(!p)return;const i=FASES.findIndex(f=>f[0]===p.fase);const prox=FASES[i+1];if(!prox)return;
    const d={fase:prox[0]};const campo=FASE_DATA[p.fase];if(campo&&!p[campo])d[campo]=now();if(prox[0]==="chaves")d.dataChaves=now();
    upd("posvenda",id,d).catch(()=>toast("Não deu para salvar."))}
  if(a==="novaCampanha")openForm("Lançar números de campanha",[{k:"nome",l:"Nome da campanha ou conteúdo",req:1},{k:"plataforma",l:"Onde",opts:CANAIS.map(c=>c[0]),half:1},{k:"mes",l:"Mês (AAAA-MM)",def:mesKey(now()),half:1},{k:"investimento",l:"Investido (R$)",t:"number",half:1},{k:"impressoes",l:"Impressões",t:"number",half:1},{k:"cliques",l:"Cliques",t:"number",half:1},{k:"leads",l:"Contatos gerados",t:"number",half:1}],null,d=>add("campanhas",d));
});
/* ---------- topo: período, busca, avisos, conta ---------- */
const $=id=>document.getElementById(id);
const pops=["sinoPop","avPop","buscaPop"];
function closePops(except){pops.forEach(p=>{if(p!==except)$(p).hidden=true})}
$("periodo").addEventListener("change",e=>{S.periodo=e.target.value;try{localStorage.setItem("ls_periodo",S.periodo)}catch(_){}render()});
$("sino").addEventListener("click",e=>{e.stopPropagation();closePops("sinoPop");$("sinoPop").hidden=!$("sinoPop").hidden});
$("avatarBtn").addEventListener("click",e=>{e.stopPropagation();closePops("avPop");$("avPop").hidden=!$("avPop").hidden});
document.addEventListener("click",e=>{if(!e.target.closest(".menuwrap,.search"))closePops()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closePops();$("app").classList.remove("open")}});
$("burger").addEventListener("click",()=>$("app").classList.add("open"));
$("scrim").addEventListener("click",()=>$("app").classList.remove("open"));
$("busca").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase(),pop=$("buscaPop");if(q.length<2){pop.hidden=true;return}
  const r=[...S.leads.map(l=>[l.nome,"Lead · "+(l.status||"")+" · "+faixaTxt(l.renda),"leads"]),...S.negocios.map(n=>[n.cliente,"Negócio · "+etapaNome(n.etapa)+" · "+brl(n.valor),"vendas"]),...S.empreendimentos.map(e=>[e.nome,"Empreendimento · "+(e.bairro||"")+" · "+e.status,"empreendimentos"]),...S.creditos.map(c=>[c.cliente,"Crédito · "+c.status,"credito"]),...S.visitas.map(v=>[v.cliente,"Visita · "+dt(v.quando)+" · "+v.status,"visitas"]),...S.posvenda.map(p=>[p.cliente,"Pós-venda · "+faseNome(p.fase),"posvenda"])].filter(x=>String(x[0]+" "+x[1]).toLowerCase().includes(q)).slice(0,8);
  pop.innerHTML='<div class="pop-h"><b>Resultados</b><span class="faint">'+r.length+'</span></div>'+(r.length?'<ul>'+r.map(([n,d,v])=>'<li><a href="#'+v+'"><span><b>'+esc(n)+'</b><br><span class="faint">'+esc(d)+'</span></span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:14px">Nada encontrado.</p>');
  closePops("buscaPop");pop.hidden=false});
$("buscaPop").addEventListener("click",()=>{$("buscaPop").hidden=true;$("busca").value=""});
$("sinoPop").addEventListener("click",e=>{if(e.target.closest("a"))$("sinoPop").hidden=true});

/* ---------- login ---------- */
const ME={name:"",avatarUrl:window.LS_MODO==="demo"?"img/larisse-avatar.webp":"",ok:false};
function picHtml(){return ME.avatarUrl&&/^(https:\/\/|img\/)/.test(ME.avatarUrl)?'<img alt="" src="'+esc(ME.avatarUrl)+'">':esc(iniciais(ME.name))}
function logado(){try{return sessionStorage.getItem("ls_login")==="1"}catch(_){return false}}
const MODO=["api","demo"].includes(window.LS_MODO)?window.LS_MODO:"artifact";
function showLogin(state,erro){
  $("app").hidden=true;$("login").hidden=false;drawGrain();
  const c=$("loginCard");
  let h='<div><h1>Entrar no painel</h1><p class="muted" style="margin-top:6px">Leads, crédito, visitas, vendas e comissões da Larisse num lugar só.</p></div>';
  if(MODO==="demo"){
    h+='<div class="who"><div class="pic"><img alt="" src="img/larisse-avatar.webp"></div><div><div class="faint">Prévia para aprovação</div><b>Larisse Silva · dados de exemplo</b></div></div>'
     +'<button class="btn pri" id="entrar">Entrar na prévia</button>'
     +'<p class="fine">Nesta prévia nada sai do seu aparelho. O que você editar fica salvo só neste navegador.</p>';
    c.innerHTML=h;$("entrar").onclick=()=>{ME.name="Larisse Silva";ME.ok=true;entrar()};return;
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
  else h+='<div class="banner"><span>Para entrar, acesse com sua conta. O acesso é liberado por convite da Larisse Imóveis.</span></div>';
  c.innerHTML=h;const b=$("entrar");if(b){b.onclick=entrar}
}
function entrar(){try{sessionStorage.setItem("ls_login","1")}catch(_){}$("login").hidden=true;$("app").hidden=false;renderConta();render()}
async function sair(){try{sessionStorage.removeItem("ls_login")}catch(_){}closePops();if(MODO==="api"){try{await fetch("/api/logout",{method:"POST"})}catch(_){}if(apiTimer)clearInterval(apiTimer)}showLogin()}
function renderConta(){
  $("avPic").innerHTML=picHtml();$("avNome").textContent=ME.name||"Conta";
  $("avPop").innerHTML='<div class="pop-h"><span><b>'+esc(ME.name||"Usuário")+'</b><br><span class="faint">Larisse Imóveis · CRECI 335509</span></span></div><ul><li><a href="#equipe">Equipe e acessos</a></li><li><a href="#conexoes">Integrações</a></li>'+(MODO==="demo"?'<li><button id="resetBtn">Voltar aos dados de exemplo</button></li>':"")+'<li><button id="sairBtn">Sair</button></li></ul>';
  if($("resetBtn"))$("resetBtn").onclick=()=>{closePops();S.db&&S.db._reset&&S.db._reset();toast("Exemplos restaurados")};
  $("sairBtn").onclick=sair;$("avPop").querySelectorAll("a").forEach(a=>a.onclick=()=>closePops());
}
function drawGrain(){}

/* ---------- dados ---------- */
try{const p=localStorage.getItem("ls_periodo");if(p)S.periodo=p}catch(_){}
const COLS=["leads","negocios","posvenda","campanhas","instagram","empreendimentos","creditos","visitas"];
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
  const KEY="ls_painel_demo_v1";let data=null;const subs={};
  try{data=JSON.parse(localStorage.getItem(KEY)||"null")}catch(_){}
  if(!data||!data.empreendimentos)data=semente();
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
}/* exemplos: clientes, empreendimentos e números fictícios para a prévia */
function semente(){
  const D=n=>new Date(Date.now()-n*864e5).toISOString();
  const H=(dias,h,m)=>{const d=new Date();d.setDate(d.getDate()+dias);d.setHours(h,m||0,0,0);return d.toISOString()};
  const M=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n);return mesKey(d.toISOString())};
  const ex={exemplo:true};
  const Em=(id,nome,construtora,regiao,bairro,tipologia,metragem,faixas,precoDe,comissaoPct,unidades,totalUnidades,status,entrega,decorado)=>Object.assign({id,nome,construtora,regiao,bairro,tipologia,metragem,faixas,precoDe,comissaoPct,unidades,totalUnidades,status,entrega,decorado},ex);
  const empreendimentos=[
    Em("e1","Reserva Parque do Carmo","Construtora Horizonte","Zona Leste","Itaquera","2 dorms, sem vaga","38 a 41 m²","Faixas 1 e 2",219900,4,14,180,"Em obras","dez/27","plantão na Av. Jacu-Pêssego"),
    Em("e2","Vila Aricanduva Clube","Viva Mais Incorporadora","Zona Leste","Aricanduva","2 dorms com varanda","40 m²","Faixas 1, 2 e 3",249900,3.5,4,220,"Pronto para morar","pronto","no próprio prédio"),
    Em("e3","Jardim Tremembé Life","Construtora Alto Verde","Zona Norte","Tremembé","2 dorms","36 a 43 m²","Faixas 1 e 2",209000,4,62,240,"Lançamento","jun/29","stand na Av. Nova Cantareira"),
    Em("e4","Up Santo Amaro","Urbano Engenharia","Zona Sul","Santo Amaro","studio e 2 dorms","28 a 42 m²","Faixas 2 e 3",264900,4,35,300,"Em obras","mar/28","Largo Treze, stand"),
    Em("e5","Estação Lapa Residencial","Viva Mais Incorporadora","Zona Oeste","Lapa","2 dorms, 1 vaga","41 m²","Faixas 3 e 4",349900,3.5,22,160,"Em obras","set/27","R. Guaicurus, stand"),
    Em("e6","Mooca Verde","Construtora Horizonte","Zona Leste","Mooca","2 dorms, 1 vaga","45 m²","Faixa 4",398000,3,5,120,"Pronto para morar","pronto","no próprio prédio"),
    Em("e7","Brás Central","Urbano Engenharia","Centro","Brás","studio, 1 e 2 dorms","26 a 40 m²","Faixas 2 e 3",239000,4,48,280,"Lançamento","dez/28","R. do Gasômetro, stand"),
    Em("e8","Cangaíba Jardins","Construtora Alto Verde","Zona Leste","Cangaíba","2 dorms","39 m²","Faixas 1 e 2",229900,4,0,200,"Esgotado","jan/27","")];
  let li=0;const RESP=[0,1,3,2,40,6,150,2,9,4,0,18,5,1];
  const L=(nome,tel,renda,tipoRenda,regiao,fgts,interesse,origem,status,dias,resumo,campanha)=>{const r=RESP[li++%RESP.length];return Object.assign({id:"l"+nome.replace(/\W/g,"").toLowerCase(),nome,telefone:tel,renda,tipoRenda,regiao,fgts,interesse,origem,status,criadoEm:D(dias),respondidoEm:status==="Novo"?null:new Date(Date.now()-dias*864e5+r*6e4).toISOString(),resumoIA:resumo,campanha:campanha||"",canal:"WhatsApp"},ex)};
  const leads=[
    L("Jéssica Moraes","(11) 98812-4410",3400,"CLT","Zona Leste","Sim, 3 anos ou mais","Reserva Parque do Carmo","Anúncio (Meta)","Novo",.4,"Mora de aluguel em Itaquera, paga R$ 1.300. Casada, um filho. Quer saber se a parcela fica parecida com o aluguel.","Larisse · Perfil"),
    L("Wellington Souza","(11) 97455-2031",2600,"Autônomo / informal","Zona Norte","Não tem","2 dorms perto do metrô","Instagram (sem anúncio)","Novo",.15,"Viu o carrossel sobre autônomo financiar. Trabalha como motoboy, sem registro."),
    L("Amanda Ribeiro","(11) 99120-7788",4600,"CLT","Zona Leste","Sim, menos de 3 anos","Vila Aricanduva Clube","Site","Em conversa",1,"Preencheu a simulação no site. Noiva, vão somar a renda do parceiro."),
    L("Carlos e Daniela Lima","(11) 98003-1290",7200,"CLT","Zona Oeste","Sim, 3 anos ou mais","Estação Lapa Residencial","Indicação de cliente","Qualificado",3,"Indicados pela Roseli. Querem 2 dorms com vaga perto do trem."),
    L("Gabriel Nunes","(11) 96655-8820",3900,"MEI","Centro","Não tem","Brás Central","Anúncio (Meta)","Em conversa",2,"MEI há 2 anos. Perguntou se dá para comprovar renda com extrato.","Larisse · Perfil"),
    L("Priscila Andrade","(11) 95544-0911",2900,"CLT","Zona Leste","Sim, 3 anos ou mais","Parque do Carmo","Anúncio (Meta)","Qualificado",4,"Mãe solo, dois filhos. Encaixa na faixa 1, pode ter subsídio alto.","Larisse · RMKT"),
    L("Rodrigo Teles","(11) 94433-2210",15500,"CLT","Zona Sul","Sim, 3 anos ou mais","Santo Amaro","Google","Sem interesse",8,"Renda acima do programa. Passei contato de um parceiro de médio padrão."),
    L("Beatriz Costa","(11) 93322-1188",5400,"CLT + informal","Zona Sul","Sim, 3 anos ou mais","Up Santo Amaro","Instagram (sem anúncio)","Virou negócio",12,"Primeiro imóvel. Já visitou o decorado e gostou do 2 dorms."),
    L("Marcelo Pires","(11) 92211-6677",4200,"CLT","Zona Leste","Sim, menos de 3 anos","Aricanduva","Plantão no estande","Virou negócio",15,"Passou no plantão no sábado com a esposa."),
    L("Tatiane Freitas","(11) 91100-3344",3100,"Autônomo / informal","Zona Norte","Não tem","Jardim Tremembé Life","TikTok","Em conversa",5,"Cabeleireira. Quer saber o que precisa para provar renda."),
    L("Felipe Araújo","(11) 98777-5500",8900,"CLT","Zona Oeste","Sim, 3 anos ou mais","Lapa","Zap / Viva Real","Novo",1.2,"Viu o anúncio no portal. Quer visitar no fim de semana."),
    L("Natália Gomes","(11) 97666-4411",3600,"CLT","Grande SP","Sim, 3 anos ou mais","","Anúncio (Meta)","Em conversa",6,"Mora em Guarulhos, aceita Zona Leste.","Larisse · Perfil"),
    L("Diego Martins","(11) 96123-9090",0,"","Ainda não sabe","","","Anúncio (Meta)","Sem interesse",10,"Só curioso, não quis passar renda.","Larisse · Perfil"),
    L("Kelly Santana","(11) 95012-3344",4900,"CLT","Zona Leste","Sim, 3 anos ou mais","Mooca ou Aricanduva","Indicação de cliente","Qualificado",2,"Indicada pela Emilly. Quer pronto para morar.")];
  const Ng=(id,cliente,empId,valor,etapa,origem,renda,dias,fech,extra)=>{const ord=["contato","credito","visita","proposta","fechado"];const idx=ord.indexOf(etapa);return Object.assign({id,cliente,empId,valor,etapa,origem,renda,criadoEm:D(dias),atualizadoEm:D(Math.max(0,(fech!=null?fech:dias-2))),fechadoEm:fech!=null?D(fech):null,chegou:idx>=0?ord.slice(0,idx+1):["contato","credito"],comissaoStatus:fech!=null&&fech>40?"Recebida":"A receber"},ex,extra||{})};
  const negocios=[
    Ng("n1","Beatriz Costa","e4",268900,"proposta","Instagram (sem anúncio)",5400,12,null,{telefone:"(11) 93322-1188",unidade:"Torre B, 1204",tipoRenda:"CLT + informal"}),
    Ng("n2","Marcelo Pires","e2",254900,"visita","Plantão no estande",4200,15,null,{tipoRenda:"CLT"}),
    Ng("n3","Carlos e Daniela Lima","e5",352000,"credito","Indicação de cliente",7200,3,null,{telefone:"(11) 98003-1290"}),
    Ng("n4","Priscila Andrade","e1",221900,"credito","Anúncio (Meta)",2900,4,null,{telefone:"(11) 95544-0911"}),
    Ng("n5","Kelly Santana","e6",398000,"contato","Indicação de cliente",4900,2),
    Ng("n6","Gabriel Nunes","e7",239000,"contato","Anúncio (Meta)",3900,2),
    Ng("n7","Renan Oliveira","e1",224900,"proposta","Anúncio (Meta)",3300,20,null,{unidade:"Bloco 3, 52"}),
    Ng("n8","Emilly Rocha","e8",229900,"fechado","Instagram (sem anúncio)",3000,190,160,{telefone:"(11) 94400-1212",unidade:"Bloco 2, 31"}),
    Ng("n9","Roseli e Valmir","e2",249900,"fechado","Indicação de cliente",4400,120,98,{telefone:"(11) 93300-4545",unidade:"Apto 803"}),
    Ng("n10","Kaliton Ferreira","e1",219900,"fechado","Anúncio (Meta)",3100,95,72,{telefone:"(11) 92200-7878",unidade:"Bloco 1, 14"}),
    Ng("n11","Carolina Mendes","e3",212000,"fechado","Site",2800,70,51,{unidade:"Torre A, 207"}),
    Ng("n12","Beatriz e Nikyson","e4",271500,"fechado","Anúncio (Meta)",5600,48,33,{telefone:"(11) 91188-2323",unidade:"Torre A, 905"}),
    Ng("n13","Juliana Prado","e7",241000,"fechado","Instagram (sem anúncio)",3700,40,22,{unidade:"Apto 1410"}),
    Ng("n14","André Cardoso","e5",356000,"fechado","Google",8100,30,9,{telefone:"(11) 99881-0101",unidade:"Apto 602"}),
    Ng("n15","Luana Batista","e1",222900,"fechado","Anúncio (Meta)",3000,21,4,{telefone:"(11) 98551-3030",unidade:"Bloco 4, 23"}),
    Ng("n16","Sérgio Matos","e3",209000,"perdido","TikTok",2400,25,null,{motivoPerda:"Crédito reprovado"}),
    Ng("n17","Paula Reis","e4",266000,"perdido","Anúncio (Meta)",4100,30,null,{motivoPerda:"Entrada não coube",chegou:["contato","credito","visita"]}),
    Ng("n18","Vinícius Lopes","e2",252000,"perdido","Zap / Viva Real",4700,18,null,{motivoPerda:"Comprou com outro corretor",chegou:["contato","credito","visita","proposta"]}),
    Ng("n19","Rodrigo Teles","",0,"perdido","Google",15500,8,null,{motivoPerda:"Renda fora do programa",chegou:["contato"]})];
  const ALL=DOCS.slice();
  const Cr=(id,cliente,tel,renda,tipoRenda,empId,status,dias,docs,extra)=>Object.assign({id,cliente,telefone:tel,renda,tipoRenda,empId,status,criadoEm:D(dias),docs,correspondente:"Correspondente Caixa da construtora"},ex,extra||{});
  const creditos=[
    Cr("c1","Priscila Andrade","(11) 95544-0911",2900,"CLT","e1","Juntando documentos",5,["RG e CPF","Comprovante de renda","Carteira de trabalho"],{negocioId:"n4"}),
    Cr("c2","Carlos e Daniela Lima","(11) 98003-1290",7200,"CLT","e5","Em análise na Caixa",3,ALL,{negocioId:"n3",enviadoEm:D(2)}),
    Cr("c3","Marcelo Pires","(11) 92211-6677",4200,"CLT","e2","Aprovado",14,ALL,{negocioId:"n2",enviadoEm:D(11),respostaEm:D(6),financiado:176000,subsidio:16500,parcela:1186,fgts:21000}),
    Cr("c4","Beatriz Costa","(11) 93322-1188",5400,"CLT + informal","e4","Aprovado com condição",11,ALL,{negocioId:"n1",enviadoEm:D(9),respostaEm:D(4),financiado:198000,subsidio:0,parcela:1498,fgts:14000,obs:"Aprovado com entrada maior: R$ 12 mil parcelados com a construtora."}),
    Cr("c5","Renan Oliveira","(11) 90011-2233",3300,"CLT","e1","Aprovado",19,ALL,{negocioId:"n7",enviadoEm:D(16),respostaEm:D(12),financiado:158000,subsidio:38000,parcela:842,fgts:9000}),
    Cr("c6","Sérgio Matos","",2400,"Autônomo / informal","e3","Reprovado",24,ALL.slice(0,5),{negocioId:"n16",enviadoEm:D(20),respostaEm:D(15),obs:"Restrição no CPF. Pode tentar de novo depois de limpar o nome."}),
    Cr("c7","Tatiane Freitas","(11) 91100-3344",3100,"Autônomo / informal","e3","Juntando documentos",2,["RG e CPF"]),
    Cr("c8","Paula Reis","",4100,"CLT","e4","Aprovado",28,ALL,{negocioId:"n17",enviadoEm:D(26),respostaEm:D(22),financiado:181000,subsidio:4000,parcela:1302,fgts:6000})];
  const Vi=(id,cliente,tel,empId,quando,status,obs)=>Object.assign({id,cliente,telefone:tel,empId,quando,status,obs:obs||""},ex);
  const visitas=[
    Vi("v1","Felipe Araújo","(11) 98777-5500","e5",H(1,10),"Agendada","Vem com a esposa."),
    Vi("v2","Kelly Santana","(11) 95012-3344","e6",H(1,14,30),"Confirmada",""),
    Vi("v3","Priscila Andrade","(11) 95544-0911","e1",H(2,11),"Agendada","Trazer os filhos, perguntou se tem área de lazer pronta."),
    Vi("v4","Carlos e Daniela Lima","(11) 98003-1290","e5",H(4,9,30),"Confirmada",""),
    Vi("v5","Gabriel Nunes","(11) 96655-8820","e7",H(0,17),"Confirmada",""),
    Vi("v6","Marcelo Pires","(11) 92211-6677","e2",H(-5,10),"Realizada","Gostou do 8º andar, sol da manhã."),
    Vi("v7","Beatriz Costa","(11) 93322-1188","e4",H(-9,15),"Realizada",""),
    Vi("v8","Renan Oliveira","(11) 90011-2233","e1",H(-16,11),"Realizada",""),
    Vi("v9","Natália Gomes","(11) 97666-4411","e1",H(-3,16),"Não compareceu","Remarcar pelo WhatsApp."),
    Vi("v10","Paula Reis","","e4",H(-24,10),"Realizada",""),
    Vi("v11","Vinícius Lopes","","e2",H(-14,14),"Realizada",""),
    Vi("v12","Amanda Ribeiro","(11) 99120-7788","e2",H(-1,18),"Agendada","")];
  const Pv=(id,cliente,tel,empId,unidade,valor,fase,prev,negocioId,datas)=>Object.assign({id,cliente,telefone:tel,empId,unidade,valor,fase,previsaoChaves:prev,negocioId,criadoEm:D(datas.c||10)},ex,datas.d||{});
  const posvenda=[
    Pv("p1","Luana Batista","(11) 98551-3030","e1","Bloco 4, 23",222900,"caixa","dez/27","n15",{c:4}),
    Pv("p2","André Cardoso","(11) 99881-0101","e5","Apto 602",356000,"registro","set/27","n14",{c:9,d:{dataCaixa:D(3)}}),
    Pv("p3","Juliana Prado","","e7","Apto 1410",241000,"obra","dez/28","n13",{c:22,d:{dataCaixa:D(16),dataRegistro:D(6)}}),
    Pv("p4","Beatriz e Nikyson","(11) 91188-2323","e4","Torre A, 905",271500,"obra","mar/28","n12",{c:33,d:{dataCaixa:D(27),dataRegistro:D(18)}}),
    Pv("p5","Roseli e Valmir","(11) 93300-4545","e2","Apto 803",249900,"vistoria","agora","n9",{c:98,d:{dataCaixa:D(90),dataRegistro:D(70),dataObra:D(20)}}),
    Pv("p6","Emilly Rocha","(11) 94400-1212","e8","Bloco 2, 31",229900,"chaves","entregue","n8",{c:160,d:{dataCaixa:D(150),dataRegistro:D(130),dataObra:D(40),dataVistoria:D(25),dataChaves:D(18)}})];
  const C=(nome,plataforma,mes,investimento,impressoes,cliques,leads)=>Object.assign({id:"k"+Math.random().toString(36).slice(2,8),nome,plataforma,mes,investimento,impressoes,cliques,leads},ex);
  const campanhas=[
    C("Larisse · Perfil","Meta Ads",M(0),360,41000,1180,38),C("Larisse · RMKT","Meta Ads",M(0),120,9800,310,17),C("Busca \"minha casa minha vida zona leste\"","Google Ads",M(0),300,5200,240,14),C("Anúncios no portal","Zap / Viva Real",M(0),390,0,0,11),C("Formulário de simulação","Site",M(0),0,2300,0,19),
    C("Larisse · Perfil","Meta Ads",M(1),480,52000,1410,44),C("Busca \"minha casa minha vida zona leste\"","Google Ads",M(1),300,4900,210,12),C("Anúncios no portal","Zap / Viva Real",M(1),390,0,0,9),C("Formulário de simulação","Site",M(1),0,2100,0,16),
    C("Larisse · Perfil","Meta Ads",M(2),480,47000,1290,36),C("Anúncios no portal","Zap / Viva Real",M(2),390,0,0,8),
    C("Carrossel \"Autônomo consegue financiar?\"","Instagram (sem anúncio)",M(0),0,28000,0,9),C("Reel entrega de chaves da Emilly","Instagram (sem anúncio)",M(1),0,46000,0,12),C("Carrossel \"Aluguel ou parcela?\"","Instagram (sem anúncio)",M(2),0,31000,0,7),C("Vídeo \"Quanto ganho, quanto pago\"","TikTok (sem anúncio)",M(0),0,19000,0,4)];
  const instagram=[[5,6200,21000,1400,12],[4,6900,30000,1900,14],[3,7400,26000,1700,13],[2,8100,38000,2500,16],[1,9300,52000,3600,18],[0,10200,57000,3900,17]].map(([m,s,a,i,p])=>Object.assign({id:"i"+m,mes:M(m),seguidores:s,alcance:a,interacoes:i,posts:p},ex));
  return {leads,negocios,posvenda,campanhas,instagram,empreendimentos,creditos,visitas,config:{}};
}
const slow=setTimeout(()=>{if(!S.loaded){S.dbState="slow";render()}},10000);
if(MODO==="demo"){
  ligarDb(demoDb());
  if(logado()){ME.name="Larisse Silva";ME.ok=true;entrar()}else showLogin();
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
