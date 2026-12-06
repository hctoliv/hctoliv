(function(){
"use strict";
/* Painel Hovinski: mesma base do painel Rosa França, adaptada para marca de streetwear autoral com loja Nuvemshop e drops numerados. Sem comissão. */
const LOJA={nome:"Hovinski",ig:"@hovinski",wa:"5544998563652",site:"hovinski.com.br"};
const FRETE_GRATIS=399; /* frete grátis para todo o Brasil acima disso (regra da loja) */
const DESC_PIX=.05; /* 5% no Pix (regra da loja) */
const IC={
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 pedidos:'<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
 grade:'<path d="M9 4l-5 3 2 4 2-1v10h8V10l2 1 2-4-5-3a3 3 0 0 1-6 0z"/>',
 trocas:'<path d="M4 9h13l-3-3M20 15H7l3 3"/>',
 carrinhos:'<path d="M3.5 5h2l2 10h10l2-7H7"/><circle cx="9.5" cy="19" r="1.3"/><circle cx="16.5" cy="19" r="1.3"/>',
 leads:'<path d="M5.5 18.5l1-3.4A7 7 0 1 1 9.2 18z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
 revenda:'<path d="M4 9.5L5.5 4h13L20 9.5M4 9.5h16M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12v8h13v-8"/><path d="M10 20v-4.5h4V20"/>',
 creators:'<circle cx="12" cy="10" r="3.2"/><path d="M6 19c1-2.8 3.3-4.2 6-4.2s5 1.4 6 4.2"/><path d="M18.5 4.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>',
 lancamentos:'<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h5"/><path d="M14.5 15.5l1.5 1.5 3-3"/>',
 espera:'<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.3 1.6M9.5 3h5"/>',
 marketing:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
 instagram:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".7"/>',
 conexoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
 equipe:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const GRUPOS=[
 ["Principal",[["inicio","Visão geral"]]],
 ["Loja online",[["pedidos","Pedidos e envios"],["grade","Estoque por tamanho"],["trocas","Trocas e devoluções"],["carrinhos","Carrinhos abandonados"]]],
 ["Drops",[["lancamentos","Drops e episódios"],["espera","Lista de espera"]]],
 ["Atendimento",[["leads","WhatsApp e Direct"],["revenda","Lojas parceiras"]]],
 ["Marketing",[["marketing","Anúncios e funil"],["creators","Creators e cupons"],["instagram","Instagram"]]],
 ["Conta",[["conexoes","Integrações"],["equipe","Equipe e acessos"]]]];
const VIEWS=GRUPOS.flatMap(g=>g[1].map(v=>[v[0],v[1],g[0]]));

/* Cada fluxo tem um trabalho só:
   pedido (do pago ao entregue) → troca (logística reversa) · drop (da ideia à peça no ar) → lista de espera (quem quer a peça ou o tamanho que acabou) · loja parceira (B2B, do contato à loja que repõe) */
const FASES=[["pago","Pago"],["separacao","Separando"],["embalado","Embalado"],["postado","Postado"],["entregue","Entregue"]];
const FASE_DATA={separacao:"dataSeparacao",embalado:"dataEmbalado",postado:"dataPostado",entregue:"dataEntrega"};
const SLA_ENVIO=2; /* dias úteis para postar depois do pagamento */
const TR_FASES=[["aberto","Pedido aberto"],["postagem","Esperando postagem"],["transito","Voltando"],["conferencia","Conferência"],["resolvido","Resolvido"]];
const TR_TIPOS=["Troca de tamanho","Troca por outra peça","Devolução (arrependimento)","Defeito"];
const TR_MOTIVOS=["Ficou pequeno","Ficou grande","Não gostou do caimento","Cor diferente da foto","Defeito no bordado ou na costura","Chegou peça errada"];
const RESOLUCOES=["Nova peça enviada","Vale-troca com bônus","Estorno"];
const BONUS_VALE=.10; /* bônus para quem troca o estorno por vale-compra */
const PRAZO_ARREP=7,PRAZO_TROCA=30;
const RV_ETAPAS=[["contato","Primeiro contato"],["amostra","Peças de amostra"],["condicao","Condição e margem"],["pedido","Primeiro pedido"],["ativo","Loja ativa"],["perdido","Não fechou"]];
const RV_TIPOS=["Multimarca streetwear","Skate shop","Concept store","Loja colaborativa"];
const RV_MOTIVOS=["Só trabalha com consignado","Achou a margem baixa","Pedido mínimo alto","Já tem marca parecida","Não respondeu mais"];
const LC_FASES=[["planejado","Ideia e conceito"],["producao","Produção"],["fotos","Fotos e conteúdo"],["teaser","Teaser e lista de espera"],["noar","No ar"]];
const ESP_STATUS=["Esperando","Avisado","Comprou","Desistiu"];
const ESP_ORIGENS=["Direct do Instagram","WhatsApp","Botão “avise-me” da loja","Comentário em post"];
const LEAD_TIPOS=["Dúvida de tamanho","Onde está meu pedido","Troca ou devolução","Quer comprar","Quando volta o tamanho","Próximo drop","Parceria com creator","Loja quer revender"];
const LEAD_STATUS=["Novo","Em conversa","Resolvido","Virou venda","Sem resposta"];
const LEAD_CANAIS=["WhatsApp","Direct"];
const ORIGENS=["Loja (orgânico)","Instagram (link da bio)","Meta Ads","Cupom de creator","Lista de espera","WhatsApp"];
const CANAIS=[["Meta Ads","Meta Ads"],["Impulsionar post","Instagram (link da bio)"],["Google Pesquisa","Loja (orgânico)"]];
const LINHAS=["Calças","Moletons","Croppeds"];
const TRANSP=["Correios PAC","Correios Sedex","Jadlog","Loggi"];
const NICHOS=["Skate","Rap e música","Moda de rua","Fotografia","Lifestyle"];
const ORD_TAM=["PP","P","M","G","GG","G1","G2","G3"];
const S={pedidos:[],trocas:[],leads:[],carrinhos:[],revenda:[],creators:[],lancamentos:[],espera:[],campanhas:[],instagram:[],catalogo:[],config:{},loaded:false,db:null,dbState:"loading",periodo:"30",leadFiltro:"Todos",linhaFiltro:"Todos",pedFiltro:"abertos",gradeFiltro:"Todos",trFiltro:"Em aberto",espFiltro:"Esperando"};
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
const minResp=l=>l.respondidoEm?Math.max(0,(new Date(l.respondidoEm)-new Date(l.criadoEm))/6e4):null;
const fmtMin=m=>m==null?"—":m<60?Math.round(m)+" min":m<1440?(m/60).toLocaleString("pt-BR",{maximumFractionDigits:1})+" h":Math.round(m/1440)+" dias";
const waLink=(tel,msg)=>{const n=String(tel||"").replace(/\D/g,"");if(!n)return "";return "https://wa.me/"+(n.length<=11?"55"+n:n)+(msg?"?text="+encodeURIComponent(msg):"")};
const safeImg=u=>/^(img\/|https:\/\/)/.test(String(u||""))?u:"";
const primeiro=n=>String(n||"").split(" ")[0];
function toast(msg){const t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
const prodDe=id=>S.catalogo.find(p=>String(p.id)===String(id));
const prodImg=id=>{const p=prodDe(id);return p&&safeImg(p.img)};
const thumbP=id=>{const u=prodImg(id);return u?'<img src="'+esc(u)+'" alt="" loading="lazy">':'<img alt="">'};
const pedidoDe=num=>S.pedidos.find(p=>String(p.num)===String(num));
const pecas=p=>(p.itens||[]).reduce((a,i)=>a+N(i.qtd||1),0);
const itensTxt=p=>(p.itens||[]).map(i=>{const pr=prodDe(i.prodId);return (N(i.qtd)>1?i.qtd+"× ":"")+(pr?curto(pr):i.nome||"Produto")+(i.tam?" ("+i.tam+")":"")}).join(", ");
/* dias úteis entre duas datas (sem feriados) */
function diasUteis(a,b){if(!a)return null;let d=new Date(a),e=b?new Date(b):new Date(),n=0;d.setHours(12,0,0,0);e.setHours(12,0,0,0);while(d<e){d.setDate(d.getDate()+1);const w=d.getDay();if(w&&w<6)n++}return n}
const atrasoEnvio=p=>["pago","separacao","embalado"].includes(p.fase)&&diasUteis(p.pagoEm)>SLA_ENVIO;
const postouNoPrazo=p=>p.dataPostado?diasUteis(p.pagoEm,p.dataPostado)<=SLA_ENVIO:null;
const parado=p=>p.fase==="postado"&&daysAgo(p.dataPostado)>(p.transportadora==="Correios Sedex"?6:12);
/* grade com a quantidade real em peças por tamanho: [["P",3],["M",0],...] */
const ESTOQUE_BAIXO=2;
const gradeInfo=p=>{const g=p.grade||[];const ok=g.filter(x=>N(x[1])>0).length;return {tot:g.length,ok,quebrada:ok<g.length&&ok>0,esgotado:g.length>0&&ok===0,falta:g.filter(x=>!(N(x[1])>0)).map(x=>x[0]),baixo:g.filter(x=>N(x[1])>0&&N(x[1])<=ESTOQUE_BAIXO).map(x=>x[0]),pecas:g.reduce((a,x)=>a+N(x[1]),0)}};
const temTam=(p,t)=>!!p&&(p.grade||[]).some(g=>g[0]===t&&N(g[1])>0);
/* "Calça Visão Tactel 002 Instinto" → "002 Instinto · calça tactel" */
const curto=p=>{const m=String(p.nome).match(/^(.*?)\s*Visão\s*(?:Tactel\s*)?(\d{3})\s+(.*)$/i);if(!m)return p.nome;const tipo=/tactel/i.test(p.nome)?"Calça tactel":m[1].trim();return m[2]+" "+m[3]+" · "+tipo.toLowerCase()};
/* prazo de troca: 7 dias de arrependimento (CDC) e 30 dias para troca, contados da entrega */
const prazoTroca=(tipo,entrega)=>{if(!entrega)return null;const lim=tipo==="Devolução (arrependimento)"?PRAZO_ARREP:tipo==="Defeito"?90:PRAZO_TROCA;return lim-daysAgo(entrega)};
/* lista de espera: quem pediu um tamanho que hoje está disponível */
const esperaProntos=()=>S.espera.filter(e=>e.status==="Esperando"&&e.prodId&&temTam(prodDe(e.prodId),e.tam));
const pagos=()=>S.pedidos.filter(p=>p.pagoEm&&p.fase!=="cancelado");
const atlDe=cupom=>S.creators.find(a=>String(a.cupom).toUpperCase()===String(cupom||"").toUpperCase());

/* ---------- regras de "deu bom ou ruim" (loja: retorno sobre o anúncio) ---------- */
function veredCanal(c){
  const inv=N(c.investimento),rec=N(c.receita);
  if(!inv)return {nivel:"neutral",rot:"Sem custo",txt:""};
  if(!rec)return {nivel:"bad",rot:"Fraco",txt:"Gastou e ainda não trouxe venda."};
  const r=rec/inv;
  if(r>=5)return {nivel:"good",rot:"Deu bom",txt:"Cada R$ 1 virou "+brl2(r).replace("R$","R$ ")+" em venda."};
  if(r>=3)return {nivel:"mid",rot:"Na média",txt:"Retorno de "+r.toLocaleString("pt-BR",{maximumFractionDigits:1})+"x. Dá para melhorar."};
  return {nivel:"bad",rot:"Caro",txt:"Retorno de "+r.toLocaleString("pt-BR",{maximumFractionDigits:1})+"x. Com ticket perto de R$ 200 e peça de produção pequena, abaixo de 3x dá prejuízo."};
}

/* ---------- navegação ---------- */
function curView(){const h=(location.hash||"").slice(1);return VIEWS.some(v=>v[0]===h)?h:"inicio"}
function renderNav(){
  const c=curView();
  const badge={pedidos:S.pedidos.filter(atrasoEnvio).length,trocas:S.trocas.filter(t=>t.fase==="conferencia"||t.fase==="aberto").length,leads:S.leads.filter(l=>l.status==="Novo").length,carrinhos:S.carrinhos.filter(c=>c.status==="Aberto").length,espera:esperaProntos().length};
  nav.innerHTML=GRUPOS.map(([g,items])=>'<div class="grp">'+esc(g)+'</div>'+items.map(([k,l])=>'<a href="#'+k+'" class="'+(k===c?"on":"")+'"'+(k===c?' aria-current="page"':"")+'>'+svg(k)+'<span>'+esc(l)+'</span>'+(badge[k]?'<span class="badge">'+badge[k]+'</span>':"")+'</a>').join("")).join("");
  const v=VIEWS.find(x=>x[0]===c);document.getElementById("crumb").innerHTML=esc(v[2])+' / <b>'+esc(v[1])+'</b>';
}
window.addEventListener("hashchange",()=>{document.getElementById("app").classList.remove("open");renderNav();render();window.scrollTo(0,0)});
function head(eyebrow,title,sub,actions){
  return '<div class="top"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+esc(title)+'</h1>'+(sub?'<p class="sub">'+esc(sub)+'</p>':"")+'</div><div class="controls">'+(actions||"")+'</div></div>';
}
function alertas(){
  const al=[];
  S.leads.filter(l=>l.status==="Novo"&&daysAgo(l.criadoEm)>1/12).forEach(l=>al.push(["bad",esc(l.nome)+" chamou no "+esc(l.canal||"WhatsApp")+" "+esc(ago(l.criadoEm))+" ("+esc(String(l.tipo||"").toLowerCase())+") e ainda não foi atendido.","leads"]));
  const atr=S.pedidos.filter(atrasoEnvio);
  if(atr.length)al.push(["bad",atr.length+(atr.length===1?" pedido pago passou":" pedidos pagos passaram")+" de "+SLA_ENVIO+" dias úteis sem postar. O mais antigo é o #"+esc(atr.sort((a,b)=>String(a.pagoEm).localeCompare(String(b.pagoEm)))[0].num)+".","pedidos"]);
  S.pedidos.filter(parado).forEach(p=>al.push(["mid","Pedido #"+esc(p.num)+" de "+esc(p.cliente)+" foi postado "+esc(ago(p.dataPostado))+" e não chegou. Vale abrir chamado na "+esc(p.transportadora||"transportadora")+".","pedidos"]));
  S.trocas.filter(t=>t.fase==="conferencia").forEach(t=>al.push(["mid","A peça de "+esc(t.cliente)+" chegou no ateliê e espera conferência para liberar "+esc(t.tipo==="Devolução (arrependimento)"?"o estorno":"a troca")+".","trocas"]));
  S.trocas.filter(t=>t.fase==="postagem"&&daysAgo(t.criadoEm)>7).forEach(t=>al.push(["mid",esc(t.cliente)+" pediu "+esc(String(t.tipo).toLowerCase())+" "+esc(ago(t.criadoEm))+" e ainda não postou a peça.","trocas"]));
  const cars=S.carrinhos.filter(c=>c.status==="Aberto"&&daysAgo(c.criadoEm)<3);
  if(cars.length)al.push(["mid",cars.length+" carrinhos abandonados nos últimos 3 dias somam "+esc(brl(cars.reduce((a,c)=>a+N(c.valor),0)))+". Ainda dá para recuperar.","carrinhos"]);
  S.revenda.filter(r=>r.etapa==="ativo"&&daysAgo(r.ultimoPedido)>60).forEach(r=>al.push(["mid",esc(r.loja)+" não faz pedido "+esc(ago(r.ultimoPedido))+". Loja parceira parada: vale mandar o drop novo.","revenda"]));
  S.lancamentos.filter(l=>l.fase==="noar"&&daysAgo(l.data)<=14).forEach(l=>{const ps=(l.prodIds||[]).map(prodDe).filter(Boolean);const q=ps.filter(p=>gradeInfo(p).quebrada||gradeInfo(p).esgotado);if(q.length)al.push(["bad","O drop “"+esc(l.nome)+"” está no ar há "+Math.floor(daysAgo(l.data))+" dias com tamanho esgotado em "+q.length+" de "+ps.length+" peças.","lancamentos"])});
  S.creators.filter(a=>a.parceriaAte&&daysAgo(a.parceriaAte)>-30&&daysAgo(a.parceriaAte)<0).forEach(a=>al.push(["mid","A parceria com "+esc(a.nome)+" acaba em "+esc(dtFull(a.parceriaAte))+". Veja o que o cupom vendeu antes de renovar.","creators"]));
  const pr=esperaProntos();if(pr.length)al.push(["bad",pr.length+(pr.length===1?" pessoa espera":" pessoas esperam")+" uma peça que já tem o tamanho na loja. Avise antes que acabe de novo.","espera"]);
  const ult=S.catalogo.filter(p=>gradeInfo(p).baixo.length);if(ult.length)al.push(["mid",ult.length+" peças com tamanho no fim (até "+ESTOQUE_BAIXO+" unidades). Bom momento para o post de “últimas peças”.","grade"]);
  const av=(S.config.lojaAvisos||[]).length;if(av)al.push(["mid",av+" ajustes pendentes na loja online (nome de foto, título e tabela de medidas).","grade"]);
  return al;
}
function renderTop(){
  const al=alertas(),c=document.getElementById("sinoCnt");c.hidden=!al.length;c.textContent=al.length;
  document.getElementById("sinoPop").innerHTML='<div class="pop-h"><b>Avisos</b><span class="faint">'+al.length+' pendente'+(al.length===1?"":"s")+'</span></div>'+(al.length?'<ul>'+al.map(([n,t,v])=>'<li><a href="#'+v+'"><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+'</span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:16px">Nada pendente.</p>');
  const sel=document.getElementById("periodo");
  sel.innerHTML=[["7","Últimos 7 dias"],["30","Últimos 30 dias"],["90","Últimos 90 dias"],["tudo","Todo o histórico"]].map(([v,l])=>'<option value="'+v+'"'+(S.periodo===v?" selected":"")+'>'+l+'</option>').join("");
}
function exemploBanner(extra){
  const tem=[...S.pedidos,...S.trocas,...S.leads,...S.carrinhos,...S.revenda,...S.creators,...S.espera,...S.campanhas].some(x=>x.exemplo);
  return tem?'<div class="banner"><b>Dados de exemplo.</b><span>'+(extra||"Clientes, pedidos, creators e números são ilustrativos. Peças, preços, fotos e o estoque por tamanho são os da loja (lidos em 06/12/2026). Os exemplos saem quando a Nuvemshop, o WhatsApp e o Meta forem conectados.")+'</span></div>':"";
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
  const ps=pagos().filter(p=>inPeriod(p.pagoEm));
  const fat=ps.reduce((a,p)=>a+N(p.valor),0);
  const post=ps.filter(p=>p.dataPostado);const noPrazo=post.filter(postouNoPrazo).length;
  const trs=S.trocas.filter(t=>inPeriod(t.criadoEm));
  const al=alertas();
  const porOrig={};ps.forEach(p=>{const k=p.origem||"—";porOrig[k]=(porOrig[k]||0)+N(p.valor)});
  const vMes={};pagos().forEach(p=>{const k=mesKey(p.pagoEm);vMes[k]=(vMes[k]||0)+N(p.valor)});
  const porProd={},porTam={};ps.forEach(p=>(p.itens||[]).forEach(i=>{const pr=prodDe(i.prodId);const k=pr?curto(pr):"—";porProd[k]=(porProd[k]||0)+N(i.qtd||1);if(i.tam&&!/^A\d/.test(i.tam))porTam[i.tam]=(porTam[i.tam]||0)+N(i.qtd||1)}));
  const ordT=ORD_TAM;const pix=ps.filter(p=>p.pagamento==="Pix").length,fg=ps.filter(p=>p.freteGratis).length;
  const abertos=S.pedidos.filter(p=>["pago","separacao","embalado"].includes(p.fase));
  return head("Visão geral","Como está a Hovinski","O que vendeu, o que falta postar, quem está esperando peça e o que precisa de atenção hoje.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Vendas na loja",brl(fat),int(ps.length)+" pedidos pagos","accent")
   +kpi("Ticket médio",ps.length?brl(fat/ps.length):"—",ps.length?(ps.reduce((a,p)=>a+pecas(p),0)/ps.length).toLocaleString("pt-BR",{maximumFractionDigits:1})+" peças por pedido":"")
   +kpi("Postados no prazo",post.length?pct(noPrazo/post.length,0):"—","em até "+SLA_ENVIO+" dias úteis do pagamento")
   +kpi("Para postar agora",int(abertos.length),abertos.filter(atrasoEnvio).length?abertos.filter(atrasoEnvio).length+" fora do prazo":"todos no prazo")
   +kpi("Lista de espera",int(S.espera.filter(e=>e.status==="Esperando").length),esperaProntos().length?esperaProntos().length+" já podem ser avisados":"pessoas esperando peça ou drop")
   +kpi("Pagos no Pix",ps.length?pct(pix/ps.length,0):"—",fg?int(fg)+" pedidos passaram de "+brl(FRETE_GRATIS)+" (frete grátis)":"5% de desconto no Pix")
   +kpi("Carrinhos recuperados",brl(S.carrinhos.filter(c=>c.status==="Recuperado"&&inPeriod(c.criadoEm)).reduce((a,c)=>a+N(c.valor),0)),"pelo WhatsApp no período")
   +'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Precisa de atenção</h2><p>'+al.length+(al.length===1?" item":" itens")+'</p></div>'
   +(al.length?'<ul class="alerts">'+al.slice(0,7).map(([n,t,v])=>'<li><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span><a href="#'+v+'" style="color:inherit;text-decoration:none">'+t+'</a></span></li>').join("")+'</ul>':'<div class="empty">Tudo em dia.</div>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Vendas por mês</h2><p>loja online, todos os canais</p></div>'+barChart(Object.keys(vMes).sort().slice(-6).map(k=>({l:mesNome(k),v:vMes[k]})),v=>v>=1000?"R$ "+Math.round(v/1000)+" mil":brl(v))+'</section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>De onde veio a venda</h2><p>em reais, no período</p></div>'+barras(Object.entries(porOrig).sort((a,b)=>b[1]-a[1]),v=>v>=1000?"R$ "+(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil":brl(v))+'<p class="faint">“Cupom de creator” é a venda que entrou com o cupom de um parceiro. “Lista de espera” é quem comprou depois do aviso do drop ou do tamanho. Detalhe em Creators e Lista de espera.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Mais vendidas</h2><p>peças no período</p></div>'+barras(Object.entries(porProd).sort((a,b)=>b[1]-a[1]).slice(0,6))+'</section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Tamanhos que mais saem</h2><p>roupas, no período</p></div>'+barChart(ordT.filter(t=>porTam[t]).map(t=>({l:t,v:porTam[t]})),int,true)+'<p class="faint">Com tiragem pequena, é essa curva que define quantas peças de cada tamanho cortar no próximo drop.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Fila da expedição</h2><a class="btn sm" href="#pedidos">Ver pedidos</a></div>'+barras(FASES.slice(0,4).map(([k,l])=>[l,S.pedidos.filter(p=>p.fase===k).length,null]))+'<p class="faint">Pedidos pagos até a postagem.</p></section>'
   +'</div>';
}

function vPedidos(){
  const ordF=k=>FASES.findIndex(f=>f[0]===k);
  let ps=S.pedidos.slice();
  if(S.pedFiltro==="abertos")ps=ps.filter(p=>p.fase!=="entregue");else if(S.pedFiltro==="atrasados")ps=ps.filter(p=>atrasoEnvio(p)||parado(p));else ps=ps.filter(p=>inPeriod(p.pagoEm));
  ps.sort((a,b)=>((atrasoEnvio(b)||parado(b))-(atrasoEnvio(a)||parado(a)))||ordF(a.fase)-ordF(b.fase)||String(a.pagoEm).localeCompare(String(b.pagoEm)));
  const mostra=ps.slice(0,40);
  const per=pagos().filter(p=>inPeriod(p.pagoEm));const post=per.filter(p=>p.dataPostado);
  const tPost=media(post.map(p=>diasUteis(p.pagoEm,p.dataPostado)));
  const ent=per.filter(p=>p.dataEntrega&&p.dataPostado);const tEnt=media(ent.map(p=>diasEntre(p.dataPostado,p.dataEntrega)));
  const cont=k=>k==="abertos"?S.pedidos.filter(p=>p.fase!=="entregue").length:k==="atrasados"?S.pedidos.filter(p=>atrasoEnvio(p)||parado(p)).length:per.length;
  return head("Pedidos e envios","Do pagamento à porta do cliente","Cada pedido pago na loja, com a etapa na expedição. A meta é postar em até "+SLA_ENVIO+" dias úteis. “Avisar cliente” manda a etapa e o rastreio pelo WhatsApp, e evita o “cadê meu pedido?” no Direct.",'<button class="btn pri" data-act="novoPedido">Lançar pedido</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+FASES.slice(0,3).map(([k,l])=>kpi(l,int(S.pedidos.filter(p=>p.fase===k).length),k==="pago"?"esperando separação":k==="separacao"?"no ateliê":"esperando ir para a agência")).join("")
   +kpi("Tempo até postar",tPost!=null?tPost.toLocaleString("pt-BR",{maximumFractionDigits:1})+" dias úteis":"—","média no período")
   +kpi("Tempo de entrega",tEnt!=null?Math.round(tEnt)+" dias":"—","da postagem à entrega")
   +kpi("Postados no prazo",post.length?pct(post.filter(postouNoPrazo).length/post.length,0):"—",int(post.length)+" pedidos postados","accent")+'</div>'
   +'<div class="chips-filter">'+[["abertos","Em andamento"],["atrasados","Atrasados"],["todos","Todos do período"]].map(([k,l])=>'<button data-act="filtroPed" data-v="'+k+'" class="'+(S.pedFiltro===k?"on":"")+'">'+l+' · '+cont(k)+'</button>').join("")+'</div>'
   +(mostra.length?'<div class="leadlist">'+mostra.map(p=>{
     const late=atrasoEnvio(p),stuck=parado(p);const datas={pago:p.pagoEm};FASES.slice(1).forEach(([k])=>datas[k]=p[FASE_DATA[k]]);
     const msg="Oi, "+primeiro(p.cliente)+"! Aqui é da Hovinski. Seu pedido #"+p.num+(p.fase==="postado"||p.fase==="entregue"?" foi postado"+(p.transportadora?" pela "+p.transportadora:"")+(p.rastreio?". Código de rastreio: "+p.rastreio:""):" está na etapa "+faseNome(p.fase).toLowerCase()+" e sai em breve")+". Qualquer coisa, é só chamar por aqui.";
     return '<article class="proj"><div class="proj-h"><div class="mini">'+thumbP((p.itens||[])[0]&&p.itens[0].prodId)+'<div><h3>#'+esc(p.num)+' · '+esc(p.cliente)+'</h3><div class="faint">'+esc(itensTxt(p))+'</div><div class="faint">'+brl(p.valor)+(p.pagamento?' · '+esc(p.pagamento):"")+(p.freteGratis?' · frete grátis':"")+' · '+esc(p.cidade||"")+(p.uf?"/"+esc(p.uf):"")+' · '+esc(p.origem||"")+(p.cupom?' · cupom <b>'+esc(p.cupom)+'</b>':"")+'</div></div></div>'
      +'<div class="controls">'+(p.fase==="entregue"?'<span class="chip good">Entregue '+esc(dt(p.dataEntrega))+'</span>':late?'<span class="chip bad">'+diasUteis(p.pagoEm)+' dias úteis sem postar</span>':stuck?'<span class="chip bad">parado na transportadora</span>':p.fase==="postado"?'<span class="chip mid">em trânsito · '+esc(p.transportadora||"")+'</span>':'<span class="chip neutral">pago '+esc(ago(p.pagoEm))+'</span>')
      +(p.fase!=="entregue"?'<button class="btn sm pri" data-act="avancarPed" data-id="'+esc(p.id)+'">'+({pago:"Separar",separacao:"Embalado",embalado:"Postar",postado:"Marcar entregue"}[p.fase]||"Avançar")+'</button>':"")
      +(p.telefone&&p.fase!=="entregue"?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(p.telefone,msg))+'">Avisar cliente</a>':"")
      +'<button class="btn sm" data-act="editarPed" data-id="'+esc(p.id)+'">Editar</button></div></div>'
      +steps(FASES,p.fase,datas,p.fase==="entregue")+'</article>'}).join("")+'</div>'+(ps.length>mostra.length?'<p class="faint">Mostrando 40 de '+ps.length+'. Use o filtro ou a busca no topo.</p>':"")
    :'<div class="empty">Nenhum pedido aqui.</div>');
}
const faseNome=k=>(FASES.find(f=>f[0]===k)||[k,k])[1];

function gradePills(p){return '<div class="sizes">'+(p.grade||[]).map(([t,q])=>{q=N(q);return '<span class="'+(q>0?(q<=ESTOQUE_BAIXO?"low":""):"off")+'" title="'+(q>0?q+(q===1?" peça":" peças"):"Esgotado")+'">'+esc(t)+'<i>'+(q>0?q:"0")+'</i></span>'}).join("")+'</div>'}
function vGrade(){
  const todos=S.catalogo;const cfg=S.config;
  const vend={};pagos().filter(p=>inPeriod(p.pagoEm)).forEach(p=>(p.itens||[]).forEach(i=>vend[i.prodId]=(vend[i.prodId]||0)+N(i.qtd||1)));
  const esp={};S.espera.filter(e=>e.status==="Esperando"&&e.prodId).forEach(e=>{const k=e.prodId+"|"+e.tam;esp[k]=(esp[k]||0)+1});
  const espP=id=>Object.keys(esp).filter(k=>k.startsWith(id+"|")).reduce((a,k)=>a+esp[k],0);
  const filtros=[["Todos",()=>true],["Tamanho esgotado",p=>gradeInfo(p).quebrada||gradeInfo(p).esgotado],["Últimas peças",p=>gradeInfo(p).baixo.length>0],...LINHAS.map(l=>[l,p=>p.linha===l])];
  const f=(filtros.find(x=>x[0]===S.gradeFiltro)||filtros[0])[1];
  const ps=todos.filter(f).sort((a,b)=>String(a.num).localeCompare(String(b.num)));
  const quebr=todos.filter(p=>gradeInfo(p).quebrada||gradeInfo(p).esgotado);
  const totPecas=todos.reduce((a,p)=>a+gradeInfo(p).pecas,0),valEst=todos.reduce((a,p)=>a+gradeInfo(p).pecas*N(p.preco),0);
  const tamOff=todos.reduce((a,p)=>a+gradeInfo(p).falta.length,0),tamTot=todos.reduce((a,p)=>a+(p.grade||[]).length,0);
  /* o que cortar de novo: tamanho esgotado com gente esperando */
  const repor=[];todos.forEach(p=>(p.grade||[]).forEach(([t,q])=>{if(N(q)>0)return;const n=esp[p.id+"|"+t]||0;repor.push([p,t,n])}));repor.sort((a,b)=>b[2]-a[2]);
  const avisos=cfg.lojaAvisos||[];
  return head("Estoque por tamanho","Cada peça é numerada. Cada tamanho conta.","Peças, preços e a quantidade real de cada tamanho, lidos da loja em "+dtFull(cfg.catalogoLido)+". Em vermelho, esgotado; em âmbar, as últimas "+ESTOQUE_BAIXO+". Ao lado de cada tamanho esgotado, quantas pessoas estão na lista de espera.")
   +stateMsg()
   +'<div class="kpis">'+kpi("Peças no ar",int(cfg.lojaTotal||todos.length),"coleção Visão, 001 a 010")+kpi("Peças em estoque",int(totPecas),"somando todos os tamanhos")+kpi("Estoque a preço de venda",brl(valEst),"se tudo vender pelo preço cheio")+kpi("Tamanhos esgotados",int(tamOff)+" de "+int(tamTot),int(quebr.length)+" peças com a grade quebrada")+kpi("Esperando tamanho",int(Object.values(esp).reduce((a,b)=>a+b,0)),"pessoas na lista de espera","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>O que cortar de novo</h2><p>tamanhos esgotados, por quem está esperando</p></div>'
   +(repor.length?'<ul class="wlist">'+repor.slice(0,7).map(([p,t,n])=>'<li><span class="mini">'+thumbP(p.id)+'<span><b>'+esc(curto(p))+' · '+esc(t)+'</b><br><span class="faint">'+(n?n+(n===1?" pessoa esperando":" pessoas esperando"):"ninguém na lista ainda")+(vend[p.id]?" · "+vend[p.id]+" vendidas no período":"")+'</span></span></span>'+(p.reposicao?'<span class="chip good">reposição pedida</span>':'<button class="btn sm" data-act="repor" data-id="'+esc(p.id)+'">Pedir reposição</button>')+'</li>').join("")+'</ul>':'<div class="empty">Nenhum tamanho esgotado.</div>')
   +'<p class="faint">Em drop de tiragem curta, repor não é obrigatório: às vezes o esgotado vale mais como “acabou”. A lista mostra onde tem venda certa esperando.</p></section>'
   +(avisos.length?'<section class="panel"><div class="panel-h"><h2>Arrumar na loja online</h2><span class="chip mid">'+avisos.length+' itens</span></div><p class="muted">Achados na leitura de '+esc(LOJA.site)+'.</p><ul class="wlist">'+avisos.map(a=>'<li><span><b>'+esc(a.titulo)+'</b><br><span class="faint">'+esc(a.porque)+'</span></span></li>').join("")+'</ul></section>':"")+'</div>'
   +'<div class="chips-filter">'+filtros.map(([k,fn])=>'<button data-act="filtroGrade" data-v="'+esc(k)+'" class="'+(S.gradeFiltro===k?"on":"")+'">'+esc(k)+' · '+todos.filter(fn).length+'</button>').join("")+'</div>'
   +(ps.length?'<div class="prods">'+ps.map(p=>{const u=safeImg(p.img),u2=safeImg(p.img2);const g=gradeInfo(p);const v=vend[p.id]||0;const e=espP(p.id);
     return '<article class="prod"><div class="ph">'+(u?'<img src="'+esc(u)+'" alt="'+esc(p.nome)+'" loading="lazy">':"")+(u2?'<img class="alt" src="'+esc(u2)+'" alt="" loading="lazy">':"")+'<span class="numero">'+esc(p.num)+'</span>'
      +(g.esgotado?'<span class="chip bad">Esgotado</span>':g.quebrada?'<span class="chip mid">Falta '+esc(g.falta.join(", "))+'</span>':g.baixo.length?'<span class="chip mid">Últimas</span>':"")+(v?'<span class="vend">'+v+(v===1?" vendida":" vendidas")+'</span>':"")+'</div>'
      +'<div class="bd"><div class="ln2">'+esc(p.tipo)+' · '+esc(p.colecao)+'</div><div class="nm">'+esc(p.nome)+'</div>'+gradePills(p)
      +'<div class="pr"><b>'+brl(p.preco)+'</b><span class="faint">'+int(g.pecas)+' em estoque'+(e?' · '+e+' na espera':"")+'</span></div></div></article>'}).join("")+'</div>'
    :'<div class="empty">Nenhuma peça neste filtro.</div>');
}
const trNome=k=>(TR_FASES.find(f=>f[0]===k)||[k,k])[1];
function vTrocas(){
  const per=S.trocas.filter(t=>inPeriod(t.criadoEm));const pp=pagos().filter(p=>inPeriod(p.pagoEm));
  const res=per.filter(t=>t.fase==="resolvido");
  const retido=res.filter(t=>t.resolucao!=="Estorno").length;
  const tRes=media(res.filter(t=>t.dataResolvido).map(t=>diasEntre(t.criadoEm,t.dataResolvido)));
  const mot={};per.forEach(t=>{const k=t.motivo||"—";mot[k]=(mot[k]||0)+1});
  const porProd={};per.forEach(t=>{const k=t.prodId;if(!k)return;porProd[k]=porProd[k]||{n:0,peq:0,gr:0};porProd[k].n++;if(t.motivo==="Ficou pequeno")porProd[k].peq++;if(t.motivo==="Ficou grande")porProd[k].gr++});
  const top=Object.entries(porProd).sort((a,b)=>b[1].n-a[1].n).slice(0,5);
  let ls=S.trocas.slice();if(S.trFiltro==="Em aberto")ls=ls.filter(t=>t.fase!=="resolvido");else ls=ls.filter(t=>inPeriod(t.criadoEm));
  const ordT=k=>TR_FASES.findIndex(f=>f[0]===k);
  ls.sort((a,b)=>(b.fase==="conferencia")-(a.fase==="conferencia")||ordT(a.fase)-ordT(b.fase)||String(a.criadoEm).localeCompare(String(b.criadoEm)));
  return head("Trocas e devoluções","Cada peça que volta","Do pedido de troca até a peça nova (ou o estorno). A primeira troca é grátis para o cliente. O painel confere o prazo sozinho: "+PRAZO_ARREP+" dias de arrependimento e "+PRAZO_TROCA+" para troca, contados da entrega. Quem troca o estorno por vale-compra ganha "+Math.round(BONUS_VALE*100)+"% de bônus, e o dinheiro fica na loja.",'<button class="btn pri" data-act="novaTroca">Abrir troca</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Trocas no período",int(per.length),pp.length?pct(per.length/pp.length,1)+" dos pedidos":"")+kpi("Esperando conferência",int(S.trocas.filter(t=>t.fase==="conferencia").length),"peças que já chegaram no ateliê")+kpi("Tempo para resolver",tRes!=null?Math.round(tRes)+" dias":"—","do pedido de troca à solução")+kpi("Dinheiro que ficou na loja",res.length?pct(retido/res.length,0):"—","nova peça ou vale-troca em vez de estorno","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Por que voltou</h2><p>no período</p></div>'+barras(Object.entries(mot).sort((a,b)=>b[1]-a[1]),null,"sig")+'<p class="faint">Quando “ficou pequeno” lidera, a tabela de medidas da página da peça está ajudando pouco. Nos croppeds, vale dizer na página se a modelagem é justa.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Produtos que mais voltam</h2><p>no período</p></div>'+(top.length?'<ul class="wlist">'+top.map(([id,x])=>{const p=prodDe(id);return '<li><span class="mini">'+thumbP(id)+'<span><b>'+esc(p?curto(p):"Peça")+'</b><br><span class="faint">'+(x.peq>x.n/2?"Veste pequeno: "+x.peq+" de "+x.n+" voltaram por isso. Avisar na página “se estiver na dúvida, vá no número acima”.":x.gr>x.n/2?"Veste grande: vale avisar na página.":"Motivos variados.")+'</span></span></span><b class="num">'+x.n+'</b></li>'}).join("")+'</ul>':'<div class="empty">Sem trocas no período.</div>')+'</section></div>'
   +'<div class="chips-filter">'+["Em aberto","Todas do período"].map(f=>'<button data-act="filtroTroca" data-v="'+f+'" class="'+(S.trFiltro===f?"on":"")+'">'+f+' · '+(f==="Em aberto"?S.trocas.filter(t=>t.fase!=="resolvido").length:per.length)+'</button>').join("")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(t=>{const p=prodDe(t.prodId);const ped=pedidoDe(t.pedidoNum);const pz=prazoTroca(t.tipo,ped?ped.dataEntrega:t.entregueEm);
     const datas={aberto:t.criadoEm,postagem:t.dataAutorizado,transito:t.dataPostado,conferencia:t.dataChegou,resolvido:t.dataResolvido};
     const msg="Oi, "+primeiro(t.cliente)+"! Aqui é da Hovinski. "+(t.fase==="postagem"?"Sua troca foi autorizada. Use o código "+(t.codigoReversa||"da logística reversa")+" na agência dos Correios. A primeira troca é por nossa conta.":t.fase==="conferencia"?"Sua peça chegou no ateliê e já está sendo conferida.":t.fase==="resolvido"?"Sua troca foi concluída.":"Recebemos seu pedido de troca.")+" Qualquer dúvida, é só chamar.";
     return '<article class="proj"><div class="proj-h"><div class="mini">'+thumbP(t.prodId)+'<div><h3>'+esc(t.cliente)+' · '+esc(t.tipo)+'</h3><div class="faint">'+esc(p?curto(p):"")+(t.tamDe?' · '+esc(t.tamDe)+(t.tamPara?' → '+esc(t.tamPara):""):"")+' · pedido #'+esc(t.pedidoNum||"—")+' · '+esc(t.motivo||"")+'</div></div></div>'
      +'<div class="controls">'+(t.fase==="resolvido"?'<span class="chip good">'+esc(t.resolucao||"Resolvido")+'</span>':pz!=null&&t.fase==="aberto"?'<span class="chip '+(pz<0?"bad":"good")+'">'+(pz<0?"fora do prazo":"no prazo · "+Math.floor(pz)+" dias")+'</span>':'<span class="chip neutral">'+esc(ago(t.criadoEm))+'</span>')
      +(t.fase!=="resolvido"?'<button class="btn sm pri" data-act="avancarTroca" data-id="'+esc(t.id)+'">'+({aberto:"Autorizar",postagem:"Cliente postou",transito:"Chegou no ateliê",conferencia:"Resolver"}[t.fase])+'</button>':"")
      +(t.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(t.telefone,msg))+'">Avisar cliente</a>':"")
      +'<button class="btn sm" data-act="editarTroca" data-id="'+esc(t.id)+'">Editar</button></div></div>'+steps(TR_FASES,t.fase,datas,t.fase==="resolvido")
      +(t.tamPara&&p&&t.fase!=="resolvido"&&!temTam(p,t.tamPara)?'<div class="banner sig"><b>Atenção:</b><span>o tamanho '+esc(t.tamPara)+' está esgotado na loja. Ofereça o vale-troca com bônus ou coloque na lista de espera.</span></div>':"")+'</article>'}).join("")+'</div>'
    :'<div class="empty">Nenhuma troca em aberto.</div>');
}

function vCarrinhos(){
  const per=S.carrinhos.filter(c=>inPeriod(c.criadoEm));
  const rec=per.filter(c=>c.status==="Recuperado");const env=per.filter(c=>c.status!=="Aberto");
  let ls=S.carrinhos.slice().sort((a,b)=>(a.status==="Aberto"?0:1)-(b.status==="Aberto"?0:1)||String(b.criadoEm).localeCompare(String(a.criadoEm))).filter(c=>c.status==="Aberto"||inPeriod(c.criadoEm)).slice(0,30);
  return head("Carrinhos abandonados","Quem quase comprou","Gente que colocou peça no carrinho, deixou o WhatsApp no checkout e não pagou. Uma mensagem nas primeiras 24 horas recupera parte dessas vendas. O painel confere se o tamanho ainda está na loja e quanto falta para o frete grátis ("+brl(FRETE_GRATIS)+") antes de você mandar.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Abandonados",int(per.length),brl(per.reduce((a,c)=>a+N(c.valor),0))+" em carrinho")+kpi("Mensagem enviada",per.length?pct(env.length/per.length,0):"—","dos carrinhos do período")+kpi("Recuperados",int(rec.length),env.length?pct(rec.length/env.length,0)+" de quem recebeu mensagem":"")+kpi("Venda recuperada",brl(rec.reduce((a,c)=>a+N(c.valor),0)),"no período","accent")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(c=>{const it=(c.itens||[])[0]||{};const p=prodDe(it.prodId);const temT=temTam(p,it.tam);const falta=FRETE_GRATIS-N(c.valor);
     const msg="Oi, "+primeiro(c.nome)+"! Aqui é da Hovinski. Vi que ficou "+(p?"a "+p.nome:"uma peça")+(it.tam?" no "+it.tam:"")+" no seu carrinho. "+(temT?"Ainda tem o seu tamanho, mas a tiragem é pequena. No Pix sai com 5% de desconto"+(falta>0&&falta<=200?", e com mais "+brl(falta)+" o frete fica grátis":"")+". Quer o link para finalizar?":"Esse tamanho acabou. Quer que eu te coloque na lista de espera?");
     const st=c.status==="Recuperado"?"good":c.status==="Aberto"?"bad":c.status==="Perdido"?"neutral":"mid";
     return '<article class="lead"><div><div class="who"><b>'+esc(c.nome)+'</b><span class="chip '+st+'">'+esc(c.status)+'</span><span class="tag">'+esc(ago(c.criadoEm))+'</span></div>'
      +'<div class="mini" style="margin-top:6px">'+thumbP(it.prodId)+'<div class="faint">'+esc((c.itens||[]).map(i=>{const pr=prodDe(i.prodId);return (pr?curto(pr):"Peça")+(i.tam?" ("+i.tam+")":"")}).join(", "))+' · <b>'+brl(c.valor)+'</b>'+(p&&it.tam?' · '+(temT?'<span style="color:var(--good)">tamanho '+esc(it.tam)+' disponível</span>':'<span style="color:var(--bad)">tamanho '+esc(it.tam)+' esgotou</span>'):"")+(N(c.valor)>=FRETE_GRATIS?' · <span class="tag">frete grátis</span>':"")+'</div></div></div>'
      +'<div class="acts">'+(c.status==="Aberto"&&c.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" data-act="msgCarrinho" data-id="'+esc(c.id)+'" href="'+esc(waLink(c.telefone,msg))+'">Mandar mensagem</a>':"")
      +'<select data-act="statusCarrinho" data-id="'+esc(c.id)+'" aria-label="Situação">'+["Aberto","Mensagem enviada","Recuperado","Perdido"].map(s=>'<option'+(s===c.status?" selected":"")+'>'+s+'</option>').join("")+'</select></div></article>'}).join("")+'</div>'
    :'<div class="empty">Nenhum carrinho abandonado no período.</div>');
}

function vLeads(){
  const filtros=["Todos",...LEAD_STATUS];
  let ls=S.leads.slice().sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
  if(S.leadFiltro!=="Todos")ls=ls.filter(l=>l.status===S.leadFiltro);
  const cont=k=>k==="Todos"?S.leads.length:S.leads.filter(l=>l.status===k).length;
  const per=S.leads.filter(l=>inPeriod(l.criadoEm));const rs=per.map(minResp).filter(x=>x!=null);const med=media(rs);const r5=rs.filter(x=>x<=5).length;
  const tip={};per.forEach(l=>{const k=l.tipo||"—";tip[k]=(tip[k]||0)+1});
  return head("WhatsApp e Direct","Quem chamou a Hovinski","Cada conversa do WhatsApp e do Direct do Instagram, separada pelo assunto. Dúvida de tamanho, “cadê meu pedido” e “quando volta” são as que mais aparecem. “Quando volta” vai para a lista de espera; loja querendo revender vai para Lojas parceiras.",'<button class="btn pri" data-act="novoLead">Adicionar conversa</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Conversas no período",int(per.length),int(per.filter(l=>l.status==="Novo").length)+" esperando resposta")+kpi("Tempo médio de resposta",fmtMin(med),"do primeiro oi até a resposta")+kpi("Respondidas em até 5 min",rs.length?pct(r5/rs.length,0):"—","quem responde rápido vende mais")+kpi("Viraram venda",per.length?pct(per.filter(l=>l.status==="Virou venda").length/per.length,0):"—","das conversas do período","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Sobre o que chamam</h2><p>no período</p></div>'+barras(Object.entries(tip).sort((a,b)=>b[1]-a[1]))+'</section>'
   +'<div class="chips-filter">'+filtros.map(f=>'<button data-act="filtroLead" data-v="'+esc(f)+'" class="'+(S.leadFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(l=>{
      const st=l.status==="Novo"?"bad":l.status==="Virou venda"||l.status==="Resolvido"?"good":l.status==="Sem resposta"?"neutral":"mid";
      const ped=l.pedidoNum&&pedidoDe(l.pedidoNum);
      return '<article class="lead"><div><div class="who"><b>'+esc(l.nome)+'</b><span class="chip '+st+'">'+esc(l.status)+'</span>'+'<span class="tag">'+esc(l.canal||"WhatsApp")+'</span>'+(l.tipo?'<span class="tag">'+esc(l.tipo)+'</span>':"")+'</div>'
       +'<div class="faint">'+esc(l.telefone)+(l.cidade?' · '+esc(l.cidade):"")+' · '+esc(ago(l.criadoEm))+(minResp(l)!=null?' · respondido em '+fmtMin(minResp(l)):"")+(ped?' · pedido <a href="#pedidos">#'+esc(ped.num)+'</a> está em <b>'+esc(faseNome(ped.fase).toLowerCase())+'</b>':"")+'</div></div>'
       +'<div class="acts"><select data-act="statusLead" data-id="'+esc(l.id)+'" aria-label="Situação da conversa">'+LEAD_STATUS.map(s=>'<option'+(s===l.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
       +(l.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(l.telefone))+'">WhatsApp</a>':"")
       +(l.tipo==="Loja quer revender"&&!S.revenda.some(r=>r.leadId===l.id)?'<button class="btn sm" data-act="leadParaRevenda" data-id="'+esc(l.id)+'">Levar para lojas parceiras</button>':"")+(l.tipo==="Quando volta o tamanho"||l.tipo==="Próximo drop"?'<a class="btn sm" href="#espera">Lista de espera</a>':"")+'</div>'
       +(l.resumoIA?'<div class="ia"><b>Resumo do atendente:</b> '+esc(l.resumoIA)+'</div>':"")+'</article>'}).join("")+'</div>'
     :'<div class="empty">Nenhuma conversa aqui.</div>');
}

function vRevenda(){
  const cols=RV_ETAPAS.map(([k,l])=>{const it=S.revenda.filter(n=>n.etapa===k).sort((a,b)=>String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)));return {k,l,it,tot:it.reduce((a,n)=>a+N(n.valor),0)}});
  const ativos=S.revenda.filter(r=>r.etapa==="ativo");const parados=ativos.filter(r=>daysAgo(r.ultimoPedido)>60);
  const fatPer=S.revenda.reduce((a,r)=>a+(r.pedidos||[]).filter(p=>inPeriod(p.data)).reduce((x,p)=>x+N(p.valor),0),0);
  const aberto=S.revenda.filter(r=>!["ativo","perdido"].includes(r.etapa));
  return head("Lojas parceiras","Onde mais dá para achar Hovinski","Multimarcas, skate shops e concept stores que querem vender as peças. Do primeiro contato e das amostras até a loja que repõe a cada drop. Loja que passa 60 dias sem pedir aparece em vermelho. Arraste o cartão ou mude a etapa nele.",'<button class="btn pri" data-act="novaRevenda">Nova loja</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Lojas ativas",int(ativos.length),parados.length?parados.length+" paradas há mais de 60 dias":"todas repondo")+kpi("Em negociação",int(aberto.length),"lojas no funil")+kpi("Pedido médio",ativos.length?brl(media(ativos.map(r=>N(r.valor)))):"—","último pedido de cada ativo")+kpi("Vendido para lojas",brl(fatPer),"no período","accent")+'</div>'
   +'<div class="board">'+cols.map(c=>'<div class="col" data-col="'+c.k+'"><div class="col-h"><b>'+esc(c.l)+' · '+c.it.length+'</b><span class="num">'+(c.tot?brl(c.tot):"")+'</span></div>'
     +(c.it.length?c.it.map(n=>{const par=n.etapa==="ativo"&&daysAgo(n.ultimoPedido)>60;return '<div class="card" draggable="true" data-rev="'+esc(n.id)+'" title="Clique para editar"><span class="t">'+esc(n.loja)+'</span><span class="carro">'+esc(n.tipo||"")+'</span><span class="faint">'+esc([n.contato,(n.cidade||"")+(n.uf?"/"+n.uf:"")].filter(Boolean).join(" · "))+'</span>'
       +'<div class="meta">'+(N(n.valor)?'<b class="num">'+brl(n.valor)+'</b>':'<span></span>')+(n.etapa==="ativo"?'<span class="chip '+(par?"bad":"good")+'">'+(par?"parado ":"pediu ")+esc(ago(n.ultimoPedido))+'</span>':"")+'</div>'
       +(n.etapa==="perdido"&&n.motivoPerda?'<span class="chip bad" style="align-self:flex-start">'+esc(n.motivoPerda)+'</span>':"")
       +'<div class="meta"><span class="faint">mexido '+esc(ago(n.atualizadoEm))+'</span><select data-act="etapaRev" data-id="'+esc(n.id)+'" aria-label="Mudar etapa">'+RV_ETAPAS.map(([k,l])=>'<option value="'+k+'"'+(k===n.etapa?" selected":"")+'>'+l+'</option>').join("")+'</select></div>'
       +(par&&n.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(n.telefone,"Oi, "+primeiro(n.contato||n.loja)+"! Aqui é da Hovinski. Tem drop novo chegando e reposição de tamanhos. Quer que eu separe as peças da sua loja antes de abrir no site?"))+'">Chamar para o drop</a>':"")+'</div>'}).join(""):'<p class="faint" style="padding:4px">Vazio</p>')
     +'</div>').join("")+'</div>'
   +(()=>{const ps=S.revenda.filter(n=>n.etapa==="perdido");if(!ps.length)return "";const m={};ps.forEach(n=>{const k=n.motivoPerda||"Sem motivo anotado";m[k]=(m[k]||0)+1});
      return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2><p>'+ps.length+' contato'+(ps.length===1?"":"s")+'</p></div>'+barras(Object.entries(m).sort((a,b)=>b[1]-a[1]),null,"bad")+'</section>'})();
}
function vCreators(){
  const meses=S.periodo==="tudo"?4:Number(S.periodo)/30;
  const ps=pagos().filter(p=>inPeriod(p.pagoEm)&&p.cupom);
  const rows=S.creators.map(a=>{const vs=ps.filter(p=>String(p.cupom).toUpperCase()===String(a.cupom).toUpperCase());const rec=vs.reduce((x,p)=>x+N(p.valor),0);const custo=N(a.custoMes)*meses;return {a,n:vs.length,rec,custo,ret:custo?rec/custo:null}}).sort((x,y)=>y.rec-x.rec);
  const recT=rows.reduce((x,r)=>x+r.rec,0),custoT=rows.reduce((x,r)=>x+r.custo,0);
  const prox=S.creators.filter(a=>a.proximoPost&&daysAgo(a.proximoPost)<=0).sort((a,b)=>String(a.proximoPost).localeCompare(String(b.proximoPost)));
  const tot=pagos().filter(p=>inPeriod(p.pagoEm)).reduce((x,p)=>x+N(p.valor),0);
  return head("Creators e cupons","Quem veste Hovinski e o que isso vende","Skatistas, MCs, fotógrafos e gente de moda de rua que usa as peças. Cada um tem um cupom próprio; toda venda que entra com ele conta aqui e é comparada com o que a marca investe (peças de permuta e cachê). Post combinado na semana do drop é o que mais vende.",'<button class="btn pri" data-act="novoAtleta">Cadastrar creator</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Vendas com cupom",brl(recT),int(ps.length)+" pedidos no período")+kpi("Parte das vendas",tot?pct(recT/tot,0):"—","da loja veio de cupom de creator")+kpi("Investido",brl(custoT),"peças e cachê no período")+kpi("Retorno",custoT?(recT/custoT).toLocaleString("pt-BR",{maximumFractionDigits:1})+"x":"—","cada R$ 1 no creator virou isso em venda","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Retorno por creator</h2><p>no período · abaixo de 1x a parceria é só imagem (o que pode valer, se for o público certo)</p></div>'
   +(rows.length?'<div class="tablewrap"><table><thead><tr><th>Creator</th><th>Cupom</th><th class="r">Pedidos</th><th class="r">Em vendas</th><th class="r">Investido</th><th class="r">Retorno</th></tr></thead><tbody>'
    +rows.map(r=>'<tr><td><b>'+esc(r.a.nome)+'</b><div class="faint">'+esc(r.a.nicho||"")+(r.a.ig?' · '+esc(r.a.ig):"")+(r.a.seguidores?' · '+int(r.a.seguidores)+' seguidores':"")+'</div></td><td><span class="tag">'+esc(r.a.cupom)+'</span> <span class="faint">'+esc(r.a.desconto||"")+'%</span></td><td class="r">'+int(r.n)+'</td><td class="r">'+brl(r.rec)+'</td><td class="r">'+brl(r.custo)+'</td><td class="r">'+(r.ret!=null?'<span class="chip '+(r.ret>=3?"good":r.ret>=1?"mid":"bad")+'">'+r.ret.toLocaleString("pt-BR",{maximumFractionDigits:1})+'x</span>':"—")+'</td></tr>').join("")
    +'</tbody></table></div>':'<div class="empty">Nenhum creator cadastrado.</div>')
   +'<div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap">'+S.creators.map(a=>'<button class="btn sm" data-act="editarAtleta" data-id="'+esc(a.id)+'">Editar '+esc(primeiro(a.nome))+'</button>').join("")+'</div></section>'
   +'<section class="panel"><div class="panel-h"><h2>Próximos posts combinados</h2><p>lembrar o creator de marcar a '+esc(LOJA.ig)+' e o cupom</p></div>'
   +(prox.length?'<ul class="wlist">'+prox.map(a=>'<li><span><b>'+esc(a.nome)+'</b> · '+esc(a.combinado||"post")+'<br><span class="faint">'+esc(dtFull(a.proximoPost))+' · faltam '+Math.ceil(-daysAgo(a.proximoPost))+' dias · cupom '+esc(a.cupom)+'</span></span>'+(a.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(a.telefone,"Fala, "+primeiro(a.nome)+"! Aqui é da Hovinski. Bora alinhar o post de "+dt(a.proximoPost)+"? Lembra de marcar a "+LOJA.ig+" e o cupom "+a.cupom+"."))+'">Alinhar post</a>':"")+'</li>').join("")+'</ul>':'<div class="empty">Nenhum post marcado.</div>')+'</section>';
}

function vLancamentos(){
  const ls=S.lancamentos.slice().sort((a,b)=>(a.fase==="noar")-(b.fase==="noar")||(a.fase==="noar"?String(b.data).localeCompare(String(a.data)):String(a.data).localeCompare(String(b.data))));
  const vendJan=(l,dias)=>{const ini=new Date(l.data),fim=new Date(addDias(l.data,dias));let n=0,v=0;pagos().forEach(p=>{const d=new Date(p.pagoEm);if(d<ini||d>fim)return;(p.itens||[]).forEach(i=>{if((l.prodIds||[]).includes(i.prodId)){n+=N(i.qtd||1);v+=N(i.qtd||1)*N(i.preco)}})});return {n,v}};
  const noar=ls.filter(l=>l.fase==="noar"),vindo=ls.filter(l=>l.fase!=="noar");
  const espDrop=id=>S.espera.filter(e=>e.dropId===id&&e.status==="Esperando").length;
  return head("Drops e episódios","Cada drop, da ideia ao esgotado","A Hovinski lança em drops numerados. Aqui cada drop passa por conceito, produção, fotos e teaser com lista de espera, até entrar no ar. Depois, o painel mostra o que vendeu nas primeiras 72 horas e nos primeiros 14 dias, e quais tamanhos acabaram.",'<button class="btn pri" data-act="novoLanc">Planejar drop</button>')
   +stateMsg()
   +'<div class="kpis">'+kpi("No ar",int(noar.length),noar.length?"desde "+dtFull(noar[0].data):"")+kpi("Em preparação",int(vindo.length),"do conceito ao teaser")+kpi("Na lista do próximo drop",int(vindo.reduce((a,l)=>a+espDrop(l.id),0)),"pessoas para avisar no dia")+kpi("Tamanhos esgotados",int(S.catalogo.reduce((a,p)=>a+gradeInfo(p).falta.length,0)),"nas peças que estão no ar","accent")+'</div>'
   +(vindo.length?'<h2 style="margin-top:4px">Vem aí</h2><div class="leadlist">'+vindo.map(l=>{const datas={};LC_FASES.forEach(([k])=>datas[k]=(l.datas||{})[k]);const e=espDrop(l.id);
     return '<article class="proj"><div class="proj-h"><div><h3>'+esc(l.nome)+'</h3><div class="faint">'+esc(l.colecao||"")+(l.pecas?' · '+esc(l.pecas):"")+(N(l.tiragem)?' · tiragem de '+int(l.tiragem)+' peças':"")+' · drop em '+esc(dtFull(l.data))+(l.exemplo?' · <i>exemplo</i>':"")+'</div></div><div class="controls">'+(e?'<span class="chip good">'+e+' na lista</span>':"")+'<span class="chip '+(daysAgo(l.data)>-10?"mid":"neutral")+'">faltam '+Math.max(0,Math.ceil(-daysAgo(l.data)))+' dias</span><button class="btn sm pri" data-act="avancarLanc" data-id="'+esc(l.id)+'">Próxima etapa</button><button class="btn sm" data-act="editarLanc" data-id="'+esc(l.id)+'">Editar</button></div></div>'+steps(LC_FASES,l.fase,datas,false)+'</article>'}).join("")+'</div>':"")
   +'<h2 style="margin-top:4px">No ar</h2>'
   +(noar.length?'<div class="leadlist">'+noar.map(l=>{const ps=(l.prodIds||[]).map(prodDe).filter(Boolean);const v3=vendJan(l,3),v14=vendJan(l,14);const furo=ps.filter(p=>gradeInfo(p).quebrada||gradeInfo(p).esgotado);
     return '<article class="proj"><div class="proj-h"><div><h3>'+esc(l.nome)+'</h3><div class="faint">'+esc(l.colecao||"")+' · no ar desde '+esc(dtFull(l.data))+' · '+ps.length+(ps.length===1?" peça":" peças")+'</div></div>'
      +'<div class="controls">'+(furo.length?'<span class="chip mid">'+furo.length+' com tamanho esgotado</span>':'<span class="chip good">grade completa</span>')+'</div></div>'
      +'<div class="kpis mini3">'+kpi("Primeiras 72 horas",int(v3.n)+" peças",brl(v3.v))+kpi("Primeiros 14 dias",int(v14.n)+" peças",brl(v14.v))+kpi("Estoque que sobrou",int(ps.reduce((a,p)=>a+gradeInfo(p).pecas,0))+" peças","hoje, na loja")+'</div>'
      +'<div class="lcprods">'+ps.map(p=>'<div class="lcp">'+thumbP(p.id)+'<div><b>'+esc(curto(p))+'</b>'+gradePills(p)+'</div></div>').join("")+'</div>'
      +'<p class="faint">Data do drop pelo cadastro das fotos na loja (09/08/2026). As vendas por dia são exemplo até a Nuvemshop ser conectada.</p></article>'}).join("")+'</div>':'<div class="empty">Nenhum drop no ar.</div>');
}

function vEspera(){
  const filtros=["Esperando","Prontos para avisar",...ESP_STATUS.slice(1),"Todos"];
  const prontos=esperaProntos();
  let ls=S.espera.slice().sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
  const fl=k=>k==="Todos"?ls:k==="Prontos para avisar"?prontos:ls.filter(e=>e.status===k);
  const mostra=fl(S.espFiltro).slice(0,60);
  const per=S.espera.filter(e=>inPeriod(e.criadoEm));const av=S.espera.filter(e=>e.status==="Avisado"||e.status==="Comprou");const comp=S.espera.filter(e=>e.status==="Comprou");
  const porPeca={};S.espera.filter(e=>e.status==="Esperando").forEach(e=>{const p=e.prodId?prodDe(e.prodId):null;const l=e.dropId?S.lancamentos.find(x=>x.id===e.dropId):null;const k=p?curto(p)+" · "+e.tam:l?"Drop: "+l.nome:"Sem peça";porPeca[k]=(porPeca[k]||0)+1});
  const alvo=e=>{const p=e.prodId?prodDe(e.prodId):null;const l=e.dropId?S.lancamentos.find(x=>x.id===e.dropId):null;return {p,l,txt:p?p.nome+(e.tam?" no "+e.tam:""):l?"o "+l.nome:"o próximo drop"}};
  return head("Lista de espera","Quem quer a peça antes de todo mundo","Quem pediu um tamanho esgotado ou quer entrar no próximo drop, pelo Direct, pelo WhatsApp, pelo botão “avise-me” da loja ou nos comentários. Quando o tamanho volta, o painel mostra quem avisar primeiro. No dia do drop, é a lista que vende as primeiras peças.",'<button class="btn pri" data-act="novaEspera">Adicionar à lista</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Esperando",int(S.espera.filter(e=>e.status==="Esperando").length),"pessoas na lista hoje")+kpi("Prontos para avisar",int(prontos.length),"o tamanho já está na loja")+kpi("Entraram no período",int(per.length),"novos pedidos de aviso")+kpi("Avisados que compraram",av.length?pct(comp.length/av.length,0):"—",int(comp.length)+" compras vindas da lista","accent")+'</div>'
   +(prontos.length?'<div class="banner sig"><b>Tem tamanho de volta.</b><span>'+prontos.length+(prontos.length===1?" pessoa espera uma peça que já tem":" pessoas esperam peças que já têm")+' o tamanho na loja. Avise primeiro quem pediu antes. <button class="btn sm" data-act="avisarTodos" style="margin-left:6px">Marcar todos como avisados</button></span></div>':"")
   +'<section class="panel"><div class="panel-h"><h2>O que mais pedem</h2><p>peça e tamanho, ou drop</p></div>'+barras(Object.entries(porPeca).sort((a,b)=>b[1]-a[1]).slice(0,8),null,"sig")+'<p class="faint">Tamanho com fila grande é o primeiro a cortar de novo. Drop com fila grande pode ter tiragem maior.</p></section>'
   +'<div class="chips-filter">'+filtros.map(f=>'<button data-act="filtroEsp" data-v="'+esc(f)+'" class="'+(S.espFiltro===f?"on":"")+'">'+esc(f)+' · '+fl(f).length+'</button>').join("")+'</div>'
   +(mostra.length?'<div class="leadlist">'+mostra.map(e=>{const a=alvo(e);const pronto=e.status==="Esperando"&&a.p&&temTam(a.p,e.tam);
     const msg="Oi, "+primeiro(e.nome)+"! Aqui é da Hovinski. "+(a.p?(pronto?"Voltou "+a.txt+", como você pediu. A tiragem é pequena, então separei o aviso pra você antes de postar: "+"https://"+LOJA.site:"Ainda não voltou "+a.txt+", mas você está na lista e vai ser avisado primeiro."):"Você está na lista d"+(a.l?"o "+a.l.nome:"o próximo drop")+(a.l?", que sai em "+dt(a.l.data):"")+". No dia, te mando o link antes de abrir para todo mundo.");
     const st=e.status==="Comprou"?"good":e.status==="Esperando"?(pronto?"bad":"mid"):"neutral";
     return '<article class="lead"><div><div class="who"><b>'+esc(e.nome)+'</b><span class="chip '+st+'">'+esc(pronto?"Tamanho voltou":e.status)+'</span><span class="tag">'+esc(e.origem||"")+'</span></div>'
      +'<div class="mini" style="margin-top:6px">'+(a.p?thumbP(a.p.id):"")+'<div class="faint">'+(a.p?'<b>'+esc(curto(a.p))+'</b> · tamanho <b>'+esc(e.tam||"—")+'</b> · '+(temTam(a.p,e.tam)?'<span style="color:var(--good)">disponível</span>':'<span style="color:var(--bad)">esgotado</span>'):'<b>'+esc(a.l?a.l.nome:"Próximo drop")+'</b>'+(a.l?' · sai em '+esc(dtFull(a.l.data)):""))+' · pediu '+esc(ago(e.criadoEm))+(e.cidade?' · '+esc(e.cidade):"")+'</div></div></div>'
      +'<div class="acts">'+(e.telefone&&e.status==="Esperando"?'<a class="btn sm wa" target="_blank" rel="noopener" data-act="'+(pronto?"avisarEsp":"")+'" data-id="'+esc(e.id)+'" href="'+esc(waLink(e.telefone,msg))+'">'+(pronto?"Avisar agora":"Mandar mensagem")+'</a>':"")
      +'<select data-act="statusEsp" data-id="'+esc(e.id)+'" aria-label="Situação">'+ESP_STATUS.map(s=>'<option'+(s===e.status?" selected":"")+'>'+s+'</option>').join("")+'</select></div></article>'}).join("")+'</div>'
    :'<div class="empty">Ninguém nesta lista.</div>');
}

function vMarketing(){
  const camp=S.campanhas.filter(c=>mesInPeriod(c.mes)).sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const inv=camp.reduce((a,c)=>a+N(c.investimento),0),imp=camp.reduce((a,c)=>a+N(c.impressoes),0),comp=camp.reduce((a,c)=>a+N(c.compras),0),rec=camp.reduce((a,c)=>a+N(c.receita),0);
  const ps=pagos().filter(p=>inPeriod(p.pagoEm));const tot=ps.reduce((a,p)=>a+N(p.valor),0);
  const custoCre=S.creators.reduce((a,x)=>a+N(x.custoMes),0)*(S.periodo==="tudo"?4:Number(S.periodo)/30);
  const canais=ORIGENS.map(o=>{const cs=camp.filter(c=>(CANAIS.find(k=>k[0]===c.plataforma)||[])[1]===o||c.plataforma===o);const vs=ps.filter(p=>p.origem===o);
    return {o,inv:o==="Cupom de creator"?custoCre:cs.reduce((a,c)=>a+N(c.investimento),0),n:vs.length,fat:vs.reduce((a,p)=>a+N(p.valor),0)}}).filter(c=>c.inv||c.n);
  const invMes={};S.campanhas.forEach(c=>invMes[c.mes]=(invMes[c.mes]||0)+N(c.investimento));
  /* funil da loja: últimos 30 dias (visitas e carrinho vêm da Nuvemshop; compras são os pedidos pagos) */
  const fu=S.config.funil||{};const c30=pagos().filter(p=>daysAgo(p.pagoEm)<=30).length;
  const etapas=[["Visitas na loja",N(fu.visitas)],["Viram uma peça",N(fu.produto)],["Puseram no carrinho",N(fu.carrinho)],["Foram ao checkout",N(fu.checkout)],["Compraram",c30]];
  const conv=fu.visitas?c30/fu.visitas:0;
  const piorI=etapas.slice(1).map((e,i)=>[i+1,etapas[i][1]?e[1]/etapas[i][1]:1]).sort((a,b)=>a[1]-b[1])[0];
  return head("Anúncios e funil","Do story ao pedido pago","O caminho de quem chega pelo Instagram e pelos anúncios até a compra, e quanto cada real em anúncio voltou em venda. Com verba pequena, o número que importa é o retorno (venda dividida pelo investido), não a curtida.",'<button class="btn pri" data-act="novaCampanha">Lançar números</button>')
   +stateMsg()+exemploBanner()
   +'<section class="panel"><div class="panel-h"><h2>Funil da loja</h2><p>últimos 30 dias · '+(conv?pct(conv,1)+" das visitas viram pedido":"—")+'</p></div>'
   +'<div class="funil">'+etapas.map(([l,v],i)=>{const w=etapas[0][1]?Math.max(6,v/etapas[0][1]*100):0;const tx=i&&etapas[i-1][1]?v/etapas[i-1][1]:null;return '<div class="fs'+(piorI&&piorI[0]===i?" pior":"")+'"><span class="fl">'+esc(l)+'</span><div class="fb"><span style="width:'+w+'%"></span></div><b class="num">'+int(v)+'</b><span class="ft">'+(tx!=null?pct(tx,0)+" da etapa anterior":"")+'</span></div>'}).join("")+'</div>'
   +(piorI?'<p class="faint">O maior vazamento está em <b>'+esc(etapas[piorI[0]][0].toLowerCase())+'</b>. '+(piorI[0]===2?"Quem vê a peça e não põe no carrinho costuma travar no tamanho: tabela de medidas com foto e “o modelo veste M” ajudam.":piorI[0]===3?"Quem põe no carrinho e não vai ao checkout costuma se assustar com o frete: deixar visível o frete grátis acima de "+brl(FRETE_GRATIS)+" ajuda.":piorI[0]===4?"Quem chega ao checkout e não paga é o carrinho abandonado: a mensagem nas primeiras 24 horas recupera parte.":"Mais gente precisa chegar até a peça: link da bio direto na coleção e não na home.")+'</p>':"")+'</section>'
   +'<div class="kpis">'+kpi("Investido",brl(inv),"anúncios no período")+kpi("Vezes que apareceu",int(imp),"impressões")+kpi("Compras dos anúncios",int(comp),comp?"cada uma custou "+brl2(inv/comp):"—")+kpi("Venda dos anúncios",brl(rec),"atribuída pelo Meta")+kpi("Retorno",inv?(rec/inv).toLocaleString("pt-BR",{maximumFractionDigits:1})+"x":"—","cada R$ 1 virou isso em venda","accent")+kpi("Peso do anúncio",tot?pct(inv/tot,0):"—","do faturamento foi para anúncio")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Venda por canal</h2><p>pedidos pagos na loja, no período</p></div>'
   +(canais.length?'<div class="tablewrap"><table><thead><tr><th>Canal</th><th class="r">Investido</th><th class="r">Pedidos</th><th class="r">Em vendas</th><th class="r">Retorno</th></tr></thead><tbody>'
    +canais.sort((a,b)=>b.fat-a.fat).map(c=>'<tr><td><b>'+esc(c.o)+'</b></td><td class="r">'+(c.inv?brl(c.inv):"—")+'</td><td class="r">'+int(c.n)+'</td><td class="r">'+brl(c.fat)+'</td><td class="r">'+(c.inv?(c.fat/c.inv).toLocaleString("pt-BR",{maximumFractionDigits:1})+"x":"—")+'</td></tr>').join("")
    +'</tbody></table></div>':'<div class="empty">Sem pedidos neste período.</div>')+'<p class="faint">“Cupom de creator” usa as peças e o cachê dos parceiros como investimento.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Campanhas</h2><p>Bom: retorno de 5x ou mais · Na média: 3x a 5x</p></div>'
   +(camp.length?'<div class="tablewrap"><table><thead><tr><th>Campanha</th><th>Mês</th><th class="r">Investido</th><th class="r">Cliques</th><th class="r">Compras</th><th class="r">Venda</th><th>Resultado</th></tr></thead><tbody>'
    +camp.map(c=>{const v=veredCanal(c);return '<tr><td><b>'+esc(c.nome)+'</b><div class="faint">'+esc(c.plataforma)+'</div></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+brl(c.investimento)+'</td><td class="r">'+int(c.cliques)+'</td><td class="r">'+int(c.compras)+'</td><td class="r">'+brl(c.receita)+'</td><td><span class="chip '+v.nivel+'">'+esc(v.rot)+'</span><div class="faint" style="margin-top:4px;max-width:28ch">'+esc(v.txt)+'</div></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhuma campanha neste período.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Investimento por mês</h2><p>anúncios e posts impulsionados</p></div>'+barChart(Object.keys(invMes).sort().slice(-6).map(k=>({l:mesNome(k),v:invMes[k]})),brl)+'</section>';
}
function vInstagram(){
  const ig=S.instagram.slice().sort((a,b)=>String(a.mes).localeCompare(String(b.mes)));
  const u=ig[ig.length-1]||{},p=ig[ig.length-2]||{};
  const cresc=p.seguidores?N(u.seguidores)-N(p.seguidores):0;
  const posts=(S.config.igPosts||[]);
  return head("Instagram",LOJA.ig,"“EST 2021. BRAZIL.” A vitrine da marca: é por aqui que sai o teaser, entra a lista de espera e chega a maior parte das vendas. Crescimento do perfil e os conteúdos que mais puxaram pedido.")
   +stateMsg()+exemploBanner("O número de seguidores (2.542) e os destaques foram lidos no perfil em 06/12/2026. Alcance, interações e os meses anteriores são exemplo até o Instagram ser conectado.")
   +'<div class="kpis">'+kpi("Seguidores",int(u.seguidores),(cresc>=0?"+":"")+int(cresc)+" no último mês")+kpi("Alcance no mês",int(u.alcance),"contas que viram algum post")+kpi("Interações",int(u.interacoes),"curtidas, comentários, salvos")+kpi("Posts no mês",int(u.posts),"reels, carrosséis e fotos")+kpi("Pedidos vindos do perfil",int(pagos().filter(x=>x.origem==="Instagram (link da bio)"&&inPeriod(x.pagoEm)).length),"pelo link da bio, no período","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Seguidores</h2><p>ao fim de cada mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.seguidores)})),int)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Alcance</h2><p>por mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.alcance)})),v=>(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil")+'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Destaques do perfil</h2><p>o que já está fixado no '+esc(LOJA.ig)+'</p></div><div class="flow">'+["NATAL","EP04 HVNSK","PLAYLIST","ALÉM"].map(x=>'<span class="n">'+esc(x)+'</span>').join("")+'</div><p class="faint">Cada destaque pode levar direto à peça certa na loja com um link próprio. Assim o painel sabe qual destaque vendeu. O “ALÉM” combina com o Cropped Visão 009 Além.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Conteúdos que puxaram venda</h2></div>'+(posts.length?'<div class="tablewrap"><table><thead><tr><th>Conteúdo</th><th>Mês</th><th class="r">Alcance</th><th class="r">Cliques no link</th></tr></thead><tbody>'+posts.map(c=>'<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+int(c.alcance)+'</td><td class="r">'+int(c.cliques)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Sem conteúdos lançados.</div>')+'</section>';
}
function vEquipe(){
  const pessoas=[["Direção Hovinski","Criação e gestão da marca","Administrador","Vê e edita tudo"],["Atendimento","WhatsApp e Direct","Atendimento","Conversas, pedidos, trocas, carrinhos e lista de espera"],["Expedição","Separação e envio","Expedição","Pedidos e trocas (sem valores de anúncio)"],["Hector Oliveira · Conecta Aí","Marketing e tecnologia","Agência","Anúncios, Instagram, creators, integrações e relatórios"]];
  return head("Equipe e acessos","Quem usa o painel","Cada pessoa entra com a própria conta e vê só o que precisa. O acesso é liberado por convite.")
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Pessoa</th><th>Função</th><th>Perfil</th><th>Pode</th></tr></thead><tbody>'
   +pessoas.map(([n,f,p,o])=>'<tr><td><div style="display:flex;align-items:center;gap:10px"><span class="av">'+esc(iniciais(n))+'</span><b>'+esc(n)+'</b></div></td><td>'+esc(f)+'</td><td><span class="tag">'+esc(p)+'</span></td><td class="muted">'+esc(o)+'</td></tr>').join("")
   +'</tbody></table></div><p class="faint">Os nomes de quem atende e expede entram quando a Hovinski passar a lista. Peça ao Hector para criar os acessos.</p></section>';
}
function vConexoes(){
  const c=(nome,status,nivel,oque,precisa)=>'<section class="panel"><div class="panel-h"><h2>'+nome+'</h2><span class="chip '+nivel+'">'+status+'</span></div><p class="muted">'+oque+'</p><div><b style="font-size:.84rem">O que falta:</b><ul>'+precisa.map(p=>'<li>'+p+'</li>').join("")+'</ul></div></section>';
  return head("Integrações","De onde vêm os dados","Peças, preços, fotos e estoque por tamanho já são os reais da loja. Cada conexão abaixo troca os exemplos pelos números de verdade.")
   +'<section class="panel"><div class="panel-h"><h2>Caminho de uma venda</h2></div><div class="flow"><span class="n">Teaser, creator ou anúncio</span><span class="a">→</span><span class="n">Lista de espera</span><span class="a">→</span><span class="n">Drop em '+esc(LOJA.site)+'</span><span class="a">→</span><span class="n">Pix ou cartão</span><span class="a">→</span><span class="n">Envio</span><span class="a">→</span><span class="n">Troca, se precisar</span></div><p class="faint">Cada pedido pago na Nuvemshop entra aqui sozinho, com o cupom e a origem. O atendente do WhatsApp responde rastreio e tamanho, põe na lista de espera e passa para a equipe o que precisa de gente.</p></section>'
   +'<div class="conn">'
   +c("Loja Nuvemshop","Lida em "+esc(dtFull(S.config.catalogoLido)),"good","Peças, preços, fotos e a quantidade de cada tamanho vêm de "+LOJA.site+". Com a conexão completa entram pedidos, clientes, cupons, carrinhos abandonados e o “avise-me” da loja.",["Instalar o app do painel na Nuvemshop (leitura de pedidos, produtos, estoque e checkouts)","Conferir o estoque dos moletons (todos os tamanhos com 10 peças)"])
   +c("WhatsApp com atendente","Em montagem","mid","Responde “onde está meu pedido” com o rastreio, ajuda a escolher o tamanho pela tabela de medidas, coloca na lista de espera e manda a mensagem do carrinho abandonado.",["Ligar o número (44) 99856-3652 pelo QR code","Tabela de medidas de cada peça (tactel, jeans, moletom e cropped)"])
   +c("Instagram e Direct","Aguardando acesso","neutral","Traz seguidores, alcance e os posts que levaram ao link, e junta as conversas do Direct com as do WhatsApp.",["Conta profissional do "+esc(LOJA.ig)+" ligada a uma página do Facebook","Hector como parceiro no Gerenciador de Negócios"])
   +c("Meta Ads","Aguardando acesso","neutral","Investimento, compras e venda de cada campanha (pelo pixel da Nuvemshop e pela API de conversões).",["Pixel do Meta instalado na loja","Catálogo da Nuvemshop ligado ao Meta para os anúncios de peça"])
   +c("Correios e Jadlog","Planilha","neutral","Rastreio de cada pedido e de cada troca (logística reversa), para o painel avisar quando um pacote parar no caminho.",["Contrato ou conta de envio usada hoje","Código de logística reversa para as trocas"])
   +c("Cupons dos creators","Pronto para ligar","mid","Cada cupom criado na Nuvemshop vira uma linha em Creators e cupons, com venda e retorno.",["Lista dos creators, o cupom de cada um e o que a marca investe por mês"])
   +'</div>';
}

let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const v=curView();const fn={inicio:vInicio,pedidos:vPedidos,grade:vGrade,trocas:vTrocas,carrinhos:vCarrinhos,leads:vLeads,revenda:vRevenda,creators:vCreators,lancamentos:vLancamentos,espera:vEspera,marketing:vMarketing,instagram:vInstagram,conexoes:vConexoes,equipe:vEquipe}[v];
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
const prodOpts=()=>[["","Escolher produto…"],...LINHAS.flatMap(l=>S.catalogo.filter(p=>p.linha===l).map(p=>[String(p.id),p.nome+" · "+brl(p.preco)]))];
const tamOpts=["","P","M","G","GG","G1","G2"];

/* ---------- campos ---------- */
const pedFields=[{k:"num",l:"Número do pedido",req:1,half:1},{k:"cliente",l:"Cliente",req:1,half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"cidade",l:"Cidade",half:1},{k:"prodId",l:"Produto",opts:[]},{k:"tam",l:"Tamanho",opts:tamOpts,half:1},{k:"qtd",l:"Quantidade",t:"number",def:1,half:1},{k:"valor",l:"Valor total (R$)",t:"number",half:1},{k:"cupom",l:"Cupom",half:1},{k:"pagamento",l:"Pagamento",opts:["Pix","Cartão"],half:1},{k:"origem",l:"De onde veio",opts:ORIGENS,half:1},{k:"fase",l:"Etapa",opts:FASES,half:1},{k:"transportadora",l:"Transportadora",opts:["",...TRANSP],half:1},{k:"rastreio",l:"Código de rastreio",half:1}];
const pedF=()=>pedFields.map(f=>f.k==="prodId"?Object.assign({},f,{opts:prodOpts()}):f);
function montaPed(d){const p=prodDe(d.prodId);d.itens=[{prodId:d.prodId,tam:d.tam,qtd:N(d.qtd)||1,preco:p?N(p.preco):0}];if(!N(d.valor)&&p)d.valor=N(p.preco)*(N(d.qtd)||1);["prodId","tam","qtd"].forEach(k=>delete d[k]);if(d.cupom)d.cupom=String(d.cupom).toUpperCase().trim();if(d.cupom&&atlDe(d.cupom)&&d.origem==="Loja (orgânico)")d.origem="Cupom de creator";if(p)d.freteGratis=N(p.preco)*(N(d.qtd)||1)>=FRETE_GRATIS;return d}
const trFields=[{k:"pedidoNum",l:"Número do pedido",half:1},{k:"cliente",l:"Cliente",req:1,half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"tipo",l:"Tipo",opts:TR_TIPOS,half:1},{k:"prodId",l:"Produto que voltou",opts:[]},{k:"tamDe",l:"Tamanho comprado",opts:tamOpts,half:1},{k:"tamPara",l:"Quer trocar por",opts:tamOpts,half:1},{k:"motivo",l:"Motivo",opts:TR_MOTIVOS,half:1},{k:"codigoReversa",l:"Código da logística reversa",half:1},{k:"obs",l:"Anotação",area:1}];
const trF=()=>trFields.map(f=>f.k==="prodId"?Object.assign({},f,{opts:prodOpts()}):f);
const leadFields=[{k:"nome",l:"Nome ou @",req:1},{k:"canal",l:"Por onde chamou",opts:LEAD_CANAIS,half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"cidade",l:"Cidade",half:1},{k:"tipo",l:"Assunto",opts:LEAD_TIPOS,half:1},{k:"pedidoNum",l:"Pedido (se tiver)",half:1},{k:"resumoIA",l:"Resumo da conversa",area:1}];
const revFields=[{k:"loja",l:"Nome da loja",req:1},{k:"contato",l:"Contato",half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"cidade",l:"Cidade",half:1},{k:"uf",l:"UF",half:1},{k:"tipo",l:"Tipo",opts:RV_TIPOS,half:1},{k:"etapa",l:"Etapa",opts:RV_ETAPAS,half:1},{k:"valor",l:"Valor do pedido (R$)",t:"number",half:1},{k:"ultimoPedido",l:"Último pedido",t:"date",half:1},{k:"motivoPerda",l:"Se não fechou, por quê?",opts:["",...RV_MOTIVOS]},{k:"obs",l:"Anotação",area:1}];
const atlFields=[{k:"nome",l:"Nome do creator",req:1},{k:"nicho",l:"Nicho",opts:NICHOS,half:1},{k:"ig",l:"Instagram",half:1},{k:"seguidores",l:"Seguidores",t:"number",half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"cupom",l:"Cupom",req:1,half:1},{k:"desconto",l:"Desconto do cupom (%)",t:"number",half:1},{k:"custoMes",l:"Investimento por mês, peças e cachê (R$)",t:"number",half:1},{k:"parceriaAte",l:"Parceria até",t:"date",half:1},{k:"combinado",l:"O que foi combinado",half:1},{k:"proximoPost",l:"Data do próximo post",t:"date",half:1}];
const lcFields=[{k:"nome",l:"Nome do drop",req:1},{k:"colecao",l:"Episódio ou coleção",half:1},{k:"data",l:"Data do drop",t:"date",half:1},{k:"pecas",l:"Peças (ex.: 2 tactels e 1 moletom)"},{k:"tiragem",l:"Tiragem total (peças)",t:"number",half:1},{k:"fase",l:"Etapa",opts:LC_FASES,half:1}];
const espFields=[{k:"nome",l:"Nome ou @",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"origem",l:"Por onde pediu",opts:ESP_ORIGENS,half:1},{k:"prodId",l:"Peça (deixe vazio se for o próximo drop)",opts:[]},{k:"tam",l:"Tamanho",opts:tamOpts,half:1},{k:"dropId",l:"Ou o drop",opts:[],half:1}];
const espF=()=>espFields.map(f=>f.k==="prodId"?Object.assign({},f,{opts:prodOpts()}):f.k==="dropId"?Object.assign({},f,{opts:[["",""],...S.lancamentos.filter(l=>l.fase!=="noar").map(l=>[l.id,l.nome])]}):f);
const campFields=[{k:"nome",l:"Nome da campanha",req:1},{k:"plataforma",l:"Onde",opts:CANAIS.map(c=>c[0]),half:1},{k:"mes",l:"Mês (AAAA-MM)",def:mesKey(now()),half:1},{k:"investimento",l:"Investido (R$)",t:"number",half:1},{k:"impressoes",l:"Impressões",t:"number",half:1},{k:"cliques",l:"Cliques",t:"number",half:1},{k:"compras",l:"Compras",t:"number",half:1},{k:"receita",l:"Venda atribuída (R$)",t:"number"}];

/* ---------- ações ---------- */
main.addEventListener("click",e=>{
  const card=e.target.closest(".card[data-rev]");
  if(card&&!e.target.closest("select,button,a")){editarRev(card.dataset.rev);return}
  const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;
  const a=b.dataset.act,id=b.dataset.id;
  if(a==="filtroLead"){S.leadFiltro=b.dataset.v;render();return}
  if(a==="filtroPed"){S.pedFiltro=b.dataset.v;render();return}
  if(a==="filtroGrade"){S.gradeFiltro=b.dataset.v;render();return}
  if(a==="filtroTroca"){S.trFiltro=b.dataset.v;render();return}
  if(a==="filtroEsp"){S.espFiltro=b.dataset.v;render();return}
  if(a==="novaEspera")openForm("Colocar na lista de espera",espF(),{origem:ESP_ORIGENS[0]},d=>add("espera",Object.assign(d,{status:"Esperando",criadoEm:now()})));
  if(a==="avisarEsp"){const e=S.espera.find(x=>x.id===id);if(e&&e.status==="Esperando")upd("espera",id,{status:"Avisado",avisadoEm:now()}).catch(()=>{})}
  if(a==="avisarTodos"){const ls=esperaProntos();if(!ls.length)return;Promise.all(ls.map(e=>S.db.collection("espera").doc(e.id).update({status:"Avisado",avisadoEm:now()}))).then(()=>toast(ls.length+" marcados como avisados. Mande as mensagens pelos botões verdes.")).catch(()=>{})}
  if(a==="novoLead")openForm("Adicionar conversa",leadFields,null,d=>add("leads",Object.assign(d,{status:"Novo",criadoEm:now()})));
  if(a==="leadParaRevenda"){const l=S.leads.find(x=>x.id===id);if(!l)return;
    openForm("Levar "+l.nome+" para revenda",revFields.filter(f=>!["etapa","valor","ultimoPedido","motivoPerda"].includes(f.k)),{contato:l.nome,telefone:l.telefone,cidade:l.cidade,tipo:RV_TIPOS[0],obs:l.resumoIA},
    async d=>{await add("revenda",Object.assign(d,{etapa:"contato",leadId:id,criadoEm:now(),atualizadoEm:now()}));await S.db.collection("leads").doc(id).update({status:"Em conversa"})})}
  if(a==="novoPedido")openForm("Lançar pedido",pedF(),{fase:"pago",origem:"Loja (orgânico)",qtd:1},d=>add("pedidos",Object.assign(montaPed(d),{pagoEm:now()})));
  if(a==="editarPed"){const p=S.pedidos.find(x=>x.id===id);if(!p)return;const i=(p.itens||[])[0]||{};
    openForm("Editar pedido #"+p.num,pedF(),Object.assign({},p,{prodId:i.prodId,tam:i.tam,qtd:i.qtd}),d=>{const x=montaPed(d);if((p.itens||[]).length>1)delete x.itens;return upd("pedidos",id,x)});botaoExcluir("pedidos",id)}
  if(a==="avancarPed"){const p=S.pedidos.find(x=>x.id===id);if(!p)return;const i=FASES.findIndex(f=>f[0]===p.fase);const prox=FASES[i+1];if(!prox)return;
    if(prox[0]==="postado"){openForm("Postar pedido #"+p.num,[{k:"transportadora",l:"Transportadora",opts:TRANSP,half:1},{k:"rastreio",l:"Código de rastreio",half:1}],{transportadora:p.transportadora||"Correios PAC",rastreio:p.rastreio},d=>upd("pedidos",id,Object.assign(d,{fase:"postado",dataPostado:now()})));return}
    upd("pedidos",id,{fase:prox[0],[FASE_DATA[prox[0]]]:now()}).catch(()=>toast("Não deu para salvar."))}
  if(a==="novaTroca")openForm("Abrir troca ou devolução",trF(),{tipo:TR_TIPOS[0],motivo:TR_MOTIVOS[0]},d=>{const ped=pedidoDe(d.pedidoNum);const pz=prazoTroca(d.tipo,ped&&ped.dataEntrega);if(pz!=null&&pz<0)toast("Atenção: fora do prazo de "+(d.tipo==="Devolução (arrependimento)"?PRAZO_ARREP:PRAZO_TROCA)+" dias");return add("trocas",Object.assign(d,{fase:"aberto",criadoEm:now(),entregueEm:ped?ped.dataEntrega:null}))});
  if(a==="editarTroca"){const t=S.trocas.find(x=>x.id===id);if(!t)return;openForm("Editar troca de "+t.cliente,trF().concat([{k:"resolucao",l:"Como resolveu",opts:["",...RESOLUCOES]}]),t,d=>upd("trocas",id,d));botaoExcluir("trocas",id)}
  if(a==="avancarTroca"){const t=S.trocas.find(x=>x.id===id);if(!t)return;
    if(t.fase==="conferencia"){const p=prodDe(t.prodId);const val=N(t.valor)||(p?N(p.preco):0);
      openForm("Resolver: "+t.cliente,[{k:"resolucao",l:"Como resolver",opts:RESOLUCOES.map(r=>[r,r==="Vale-troca com bônus"?r+" ("+brl(val*(1+BONUS_VALE))+" em vez de "+brl(val)+")":r])},{k:"obs",l:"Anotação",area:1}],{resolucao:t.tipo==="Devolução (arrependimento)"?"Vale-troca com bônus":"Nova peça enviada",obs:t.obs},d=>upd("trocas",id,Object.assign(d,{fase:"resolvido",dataResolvido:now(),valor:val})));return}
    const prox=TR_FASES[TR_FASES.findIndex(f=>f[0]===t.fase)+1];if(!prox)return;
    const campo={postagem:"dataAutorizado",transito:"dataPostado",conferencia:"dataChegou"}[prox[0]];
    const d={fase:prox[0],[campo]:now()};if(prox[0]==="postagem"&&!t.codigoReversa)d.codigoReversa="LR"+Math.floor(1e8+Math.random()*9e8)+"BR";
    upd("trocas",id,d).catch(()=>toast("Não deu para salvar."))}
  if(a==="msgCarrinho"){const c=S.carrinhos.find(x=>x.id===id);if(c&&c.status==="Aberto")upd("carrinhos",id,{status:"Mensagem enviada",mensagemEm:now()}).catch(()=>{})}
  if(a==="repor"){const p=prodDe(id);if(!p)return;upd("catalogo",id,{reposicao:!p.reposicao,reposicaoEm:now()}).catch(()=>toast("Não deu para salvar."))}
  if(a==="novaRevenda")openForm("Novo revendedor",revFields,{etapa:"contato",tipo:RV_TIPOS[0]},d=>add("revenda",Object.assign(d,{criadoEm:now(),atualizadoEm:now()})));
  if(a==="novoAtleta")openForm("Cadastrar creator",atlFields,{nicho:NICHOS[0],desconto:10},d=>{d.cupom=String(d.cupom).toUpperCase().trim();return add("creators",d)});
  if(a==="editarAtleta"){const x=S.creators.find(y=>y.id===id);if(!x)return;openForm("Editar "+x.nome,atlFields,Object.assign({},x,{parceriaAte:dIn(x.parceriaAte),proximoPost:dIn(x.proximoPost)}),d=>{d.cupom=String(d.cupom).toUpperCase().trim();return upd("creators",id,d)});botaoExcluir("creators",id)}
  if(a==="novoLanc")openForm("Planejar drop",lcFields,{fase:"planejado",data:dIn(addDias(now(),30))},d=>add("lancamentos",Object.assign(d,{datas:{[d.fase]:now()},criadoEm:now()})));
  if(a==="editarLanc"){const l=S.lancamentos.find(x=>x.id===id);if(!l)return;openForm("Editar "+l.nome,lcFields,Object.assign({},l,{data:dIn(l.data)}),d=>upd("lancamentos",id,d));botaoExcluir("lancamentos",id)}
  if(a==="avancarLanc"){const l=S.lancamentos.find(x=>x.id===id);if(!l)return;const prox=LC_FASES[LC_FASES.findIndex(f=>f[0]===l.fase)+1];if(!prox)return;upd("lancamentos",id,{fase:prox[0],datas:Object.assign({},l.datas,{[prox[0]]:now()})}).catch(()=>toast("Não deu para salvar."))}
  if(a==="novaCampanha")openForm("Lançar números de campanha",campFields,null,d=>add("campanhas",d));
});
function editarRev(id){const n=S.revenda.find(x=>x.id===id);if(!n)return;
  openForm("Editar "+n.loja,revFields,Object.assign({},n,{ultimoPedido:dIn(n.ultimoPedido)}),async d=>{d.atualizadoEm=now();if(d.etapa==="ativo"&&!d.ultimoPedido)d.ultimoPedido=now();await upd("revenda",id,d)});
  botaoExcluir("revenda",id)}
async function moverRev(id,etapa){const n=S.revenda.find(x=>x.id===id);if(!n||n.etapa===etapa)return;
  if(etapa==="perdido"&&!n.motivoPerda){openForm("Por que "+n.loja+" não fechou?",[{k:"motivoPerda",l:"Motivo",opts:RV_MOTIVOS},{k:"obs",l:"Detalhe (opcional)",area:1}],{obs:n.obs},d=>upd("revenda",id,{etapa:"perdido",motivoPerda:d.motivoPerda,obs:d.obs,atualizadoEm:now()}));document.getElementById("dlgCancel").onclick=()=>{dlg.close();render()};return}
  const d={etapa,atualizadoEm:now()};if(etapa==="ativo"&&!n.ultimoPedido)d.ultimoPedido=now();
  const antes=n.etapa;n.etapa=etapa;render();
  try{await upd("revenda",id,d);if(etapa==="pedido")toast("Primeiro pedido! Quando a loja repor, mova para “Loja ativa”.")}catch(e){n.etapa=antes;throw e}}
let arrastando=null;
main.addEventListener("dragstart",e=>{const c=e.target.closest&&e.target.closest(".card[data-rev]");if(!c)return;arrastando=c.dataset.rev;c.classList.add("drag");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",arrastando)}catch(_){}});
main.addEventListener("dragend",()=>{arrastando=null;main.querySelectorAll(".drag,.alvo").forEach(x=>x.classList.remove("drag","alvo"))});
main.addEventListener("dragover",e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();main.querySelectorAll(".alvo").forEach(x=>x!==col&&x.classList.remove("alvo"));col.classList.add("alvo")});
main.addEventListener("drop",async e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();const id=arrastando;arrastando=null;
  try{await moverRev(id,col.dataset.col)}catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para mover.");render()}});
main.addEventListener("change",async e=>{
  const t=e.target;const a=t.dataset.act,id=t.dataset.id;
  try{
    if(a==="statusLead"){const l=S.leads.find(x=>x.id===id);await upd("leads",id,Object.assign({status:t.value},l&&!l.respondidoEm&&t.value!=="Novo"?{respondidoEm:now()}:{}))}
    if(a==="statusCarrinho")await upd("carrinhos",id,{status:t.value});
    if(a==="statusEsp")await upd("espera",id,{status:t.value});
    if(a==="etapaRev")await moverRev(id,t.value);
  }catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para salvar. Confira se você tem permissão para editar.");render()}
});
/* ---------- topo: período, busca, avisos, conta ---------- */
const $=id=>document.getElementById(id);
const pops=["sinoPop","avPop","buscaPop"];
function closePops(except){pops.forEach(p=>{if(p!==except)$(p).hidden=true})}
$("periodo").addEventListener("change",e=>{S.periodo=e.target.value;try{localStorage.setItem("hv_periodo",S.periodo)}catch(_){}render()});
$("sino").addEventListener("click",e=>{e.stopPropagation();closePops("sinoPop");$("sinoPop").hidden=!$("sinoPop").hidden});
$("avatarBtn").addEventListener("click",e=>{e.stopPropagation();closePops("avPop");$("avPop").hidden=!$("avPop").hidden});
document.addEventListener("click",e=>{if(!e.target.closest(".menuwrap,.search"))closePops()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closePops();$("app").classList.remove("open")}});
$("burger").addEventListener("click",()=>$("app").classList.add("open"));
$("scrim").addEventListener("click",()=>$("app").classList.remove("open"));
$("busca").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase(),pop=$("buscaPop");if(q.length<2){pop.hidden=true;return}
  const r=[...S.creators.map(x=>[x.nome,"Creator · cupom "+x.cupom,"creators"]),...S.espera.map(e=>[e.nome,"Lista de espera · "+(e.prodId?(prodDe(e.prodId)||{}).nome||"":"próximo drop")+(e.tam?" "+e.tam:"")+" · "+e.status,"espera"]),...S.pedidos.map(p=>["#"+p.num+" · "+p.cliente,"Pedido · "+faseNome(p.fase)+" · "+brl(p.valor)+(p.cupom?" · "+p.cupom:""),"pedidos"]),...S.trocas.map(t=>[t.cliente,"Troca · "+trNome(t.fase)+" · pedido #"+(t.pedidoNum||"—"),"trocas"]),...S.leads.map(l=>[l.nome,(l.canal||"WhatsApp")+" · "+(l.tipo||"")+" · "+l.status,"leads"]),...S.revenda.map(r=>[r.loja,"Loja parceira · "+(r.cidade||""),"revenda"]),...S.catalogo.map(p=>[p.nome,"Peça · "+brl(p.preco)+(gradeInfo(p).falta.length?" · falta "+gradeInfo(p).falta.join(", "):""),"grade"])].filter(x=>String(x[0]+" "+x[1]).toLowerCase().includes(q)).slice(0,8);
  pop.innerHTML='<div class="pop-h"><b>Resultados</b><span class="faint">'+r.length+'</span></div>'+(r.length?'<ul>'+r.map(([n,d,v])=>'<li><a href="#'+v+'"><span><b>'+esc(n)+'</b><br><span class="faint">'+esc(d)+'</span></span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:14px">Nada encontrado.</p>');
  closePops("buscaPop");pop.hidden=false});
$("buscaPop").addEventListener("click",()=>{$("buscaPop").hidden=true;$("busca").value=""});
$("sinoPop").addEventListener("click",e=>{if(e.target.closest("a"))$("sinoPop").hidden=true});

/* ---------- login ---------- */
const ME={name:"",avatarUrl:"",ok:false};
function picHtml(){return ME.avatarUrl&&/^https:\/\//.test(ME.avatarUrl)?'<img alt="" src="'+esc(ME.avatarUrl)+'">':esc(iniciais(ME.name))}
function logado(){try{return sessionStorage.getItem("hv_login")==="1"}catch(_){return false}}
const MODO=["api","demo"].includes(window.HV_MODO)?window.HV_MODO:"artifact";
function showLogin(state,erro){
  $("app").hidden=true;$("login").hidden=false;drawGrain();
  const c=$("loginCard");
  let h='<div><h1>Entrar no painel</h1><p class="muted" style="margin-top:6px">Pedidos, estoque por tamanho, drops, lista de espera e creators da Hovinski num lugar só.</p></div>';
  if(MODO==="demo"){
    h+='<div class="who"><div class="pic"><img src="img/icon.png" alt=""></div><div><div class="faint">Prévia para aprovação</div><b>Dados de exemplo, peças e estoque reais</b></div></div>'
     +'<button class="btn pri" id="entrar">Entrar na prévia</button>'
     +'<p class="fine">Nesta prévia nada sai do seu aparelho. O que você editar fica salvo só neste navegador.</p>';
    c.innerHTML=h;$("entrar").onclick=()=>{ME.name="Equipe Hovinski";ME.ok=true;entrar()};return;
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
  else h+='<div class="banner"><span>Para entrar, acesse com sua conta. O acesso é liberado por convite da Hovinski.</span></div>';
  c.innerHTML=h;const b=$("entrar");if(b){b.onclick=entrar}
}
function entrar(){try{sessionStorage.setItem("hv_login","1")}catch(_){}$("login").hidden=true;$("app").hidden=false;renderConta();render()}
async function sair(){try{sessionStorage.removeItem("hv_login")}catch(_){}closePops();if(MODO==="api"){try{await fetch("/api/logout",{method:"POST"})}catch(_){}if(apiTimer)clearInterval(apiTimer)}showLogin()}
function renderConta(){
  $("avPic").innerHTML=picHtml();$("avNome").textContent=ME.name||"Conta";
  $("avPop").innerHTML='<div class="pop-h"><span><b>'+esc(ME.name||"Usuário")+'</b><br><span class="faint">Hovinski · loja online</span></span></div><ul><li><a href="#equipe">Equipe e acessos</a></li><li><a href="#conexoes">Integrações</a></li>'+(MODO==="demo"?'<li><button id="resetBtn">Voltar aos dados de exemplo</button></li>':"")+'<li><button id="sairBtn">Sair</button></li></ul>';
  if($("resetBtn"))$("resetBtn").onclick=()=>{closePops();S.db&&S.db._reset&&S.db._reset();toast("Exemplos restaurados")};
  $("sairBtn").onclick=sair;$("avPop").querySelectorAll("a").forEach(a=>a.onclick=()=>closePops());
}
/* fundo do login: só a foto da coleção, sem desenho por cima */
function drawGrain(){}
window.addEventListener("resize",drawGrain);

/* ---------- dados ---------- */
try{const p=localStorage.getItem("hv_periodo");if(p)S.periodo=p}catch(_){}
const COLS=["pedidos","trocas","leads","carrinhos","revenda","creators","lancamentos","espera","campanhas","instagram","catalogo"];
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
  const KEY="hv_painel_demo_v1";let data=null;const subs={};
  try{data=JSON.parse(localStorage.getItem(KEY)||"null")}catch(_){}
  if(!data||!data.catalogo||data.v!==SEMENTE_V)data=semente();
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
}/* exemplos: clientes, pedidos, creators e números fictícios; peças, preços, fotos e estoque por tamanho reais da loja (lidos em 06/12/2026) */
const SEMENTE_V=1;
const DROP_VISAO="2026-08-09T19:00:00-03:00"; /* data em que as fotos da coleção Visão foram cadastradas na loja */
const CATALOGO_REAL=[{"id":"calca-jeans-visao-001-origem","num":"001","nome":"Calça Jeans Visão 001 Origem","tipo":"Calça jeans","linha":"Calças","colecao":"Visão","preco":250,"de":0,"img":"img/cat/calca-jeans-visao-001-origem.webp","img2":"img/cat/calca-jeans-visao-001-origem-2.webp","grade":[["P",16],["M",11],["G",10],["GG",6]],"criado":"2026-08-09"},{"id":"calca-visao-tactel-002-instinto","num":"002","nome":"Calça Visão Tactel 002 Instinto","tipo":"Calça tactel","linha":"Calças","colecao":"Visão","preco":160,"de":0,"img":"img/cat/calca-visao-tactel-002-instinto.webp","img2":"img/cat/calca-visao-tactel-002-instinto-2.webp","grade":[["P",1],["M",0],["G",3],["GG",1],["G1",0]],"criado":"2026-08-09"},{"id":"calca-visao-tactel-003-horizonte","num":"003","nome":"Calça Visão Tactel 003 Horizonte","tipo":"Calça tactel","linha":"Calças","colecao":"Visão","preco":160,"de":0,"img":"img/cat/calca-visao-tactel-003-horizonte.webp","img2":"img/cat/calca-visao-tactel-003-horizonte-2.webp","grade":[["P",0],["M",3],["G",0],["GG",0],["G1",1]],"criado":"2026-08-09"},{"id":"calca-visao-tactel-004-intensidade","num":"004","nome":"Calça Visão Tactel 004 Intensidade","tipo":"Calça tactel","linha":"Calças","colecao":"Visão","preco":160,"de":0,"img":"img/cat/calca-visao-tactel-004-intensidade.webp","img2":"img/cat/calca-visao-tactel-004-intensidade-2.webp","grade":[["P",3],["M",3],["G",4],["GG",0],["G1",1]],"criado":"2026-08-09"},{"id":"calca-visao-tactel-005-clareza","num":"005","nome":"Calça Visão Tactel 005 Clareza","tipo":"Calça tactel","linha":"Calças","colecao":"Visão","preco":160,"de":0,"img":"img/cat/calca-visao-tactel-005-clareza.webp","img2":"img/cat/calca-visao-tactel-005-clareza-2.webp","grade":[["P",4],["M",2],["G",3],["GG",0],["G1",0]],"criado":"2026-08-09"},{"id":"moletom-azul-visao-006-consciencia","num":"006","nome":"Moletom Azul Visão 006 Consciência","tipo":"Moletom","linha":"Moletons","colecao":"Visão","preco":220,"de":0,"img":"img/cat/moletom-azul-visao-006-consciencia.webp","img2":"img/cat/moletom-azul-visao-006-consciencia-2.webp","grade":[["M",10],["G",10],["GG",10],["G1",10],["G2",10]],"criado":"2026-08-09"},{"id":"moletom-chumbo-visao-007-conviccao","num":"007","nome":"Moletom Chumbo Visão 007 Convicção","tipo":"Moletom","linha":"Moletons","colecao":"Visão","preco":220,"de":0,"img":"img/cat/moletom-chumbo-visao-007-conviccao.webp","img2":"img/cat/moletom-chumbo-visao-007-conviccao-2.webp","grade":[["M",10],["G",10],["GG",10],["G1",10],["G2",10]],"criado":"2026-08-09"},{"id":"cropped-visao-008-coruja","num":"008","nome":"Cropped Visão 008 Coruja","tipo":"Cropped","linha":"Croppeds","colecao":"Visão","preco":150,"de":0,"img":"img/cat/cropped-visao-008-coruja.webp","img2":"img/cat/cropped-visao-008-coruja-2.webp","grade":[["P",3],["M",5],["G",4],["GG",2]],"criado":"2026-08-09"},{"id":"cropped-visao-009-alem","num":"009","nome":"Cropped Visão 009 Além","tipo":"Cropped","linha":"Croppeds","colecao":"Visão","preco":150,"de":0,"img":"img/cat/cropped-visao-009-alem.webp","img2":"img/cat/cropped-visao-009-alem-2.webp","grade":[["P",2],["M",4],["G",4],["GG",2]],"criado":"2026-08-09"},{"id":"cropped-visao-010-propria","num":"010","nome":"Cropped Visão 010 Própria","tipo":"Cropped","linha":"Croppeds","colecao":"Visão","preco":150,"de":0,"img":"img/cat/cropped-visao-010-propria.webp","img2":"img/cat/cropped-visao-010-propria-2.webp","grade":[["P",3],["M",4],["G",3],["GG",2]],"criado":"2026-08-09"}];
function semente(){
  let sd=2021;const rnd=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const wpick=ws=>{const t=ws.reduce((a,w)=>a+w[1],0);let r=rnd()*t;for(const [v,w] of ws){if((r-=w)<0)return v}return ws[0][0]};
  const D=n=>new Date(Date.now()-n*864e5).toISOString();
  const F=n=>new Date(Date.now()+n*864e5).toISOString();
  const M=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n);return mesKey(d.toISOString())};
  const ex={exemplo:true};
  const catalogo=CATALOGO_REAL.map(p=>Object.assign({},p,{grade:p.grade.map(g=>g.slice())}));
  const NOMES=["Lucas","Gabriel","Rafael","Matheus","Vinícius","Thiago","Felipe","Caio","Murilo","Leonardo","Gustavo","Enzo","Arthur","Pedro","João Vitor","Kauã","Nicolas","Igor","Henrique","Davi","Júlia","Ana Clara","Beatriz","Larissa","Isabela","Manuela","Giovanna","Letícia","Yasmin","Lara"];
  const SOBR=["Silva","Souza","Oliveira","Santos","Pereira","Lima","Costa","Rodrigues","Almeida","Nascimento","Carvalho","Ribeiro","Gomes","Martins","Rocha","Barbosa","Teixeira","Moreira","Kowalski","Mendes"];
  const CID=[["Maringá","PR",20],["Curitiba","PR",9],["Londrina","PR",8],["São Paulo","SP",12],["Cascavel","PR",3],["Ponta Grossa","PR",2],["Sarandi","PR",3],["Campinas","SP",3],["Rio de Janeiro","RJ",4],["Belo Horizonte","MG",3],["Florianópolis","SC",3],["Porto Alegre","RS",2],["Brasília","DF",2],["Goiânia","GO",2],["Campo Grande","MS",2]];
  const DDD={PR:["44","43","41","45"],SP:["11","19"],RJ:["21"],MG:["31"],SC:["48"],RS:["51"],DF:["61"],GO:["62"],MS:["67"]};
  const nome=()=>pick(NOMES)+" "+pick(SOBR);
  const tel=uf=>"("+pick(DDD[uf||"PR"]||["44"])+") 9"+Math.floor(1000+rnd()*8999)+"-"+Math.floor(1000+rnd()*8999);
  const TAMW={P:16,M:30,G:28,GG:14,G1:8,G2:4};
  const pesoProd=p=>p.linha==="Calças"?(p.tipo==="Calça tactel"?1.5:1.1):p.linha==="Moletons"?1.2:.9;
  const CRE=[
    {id:"c1",nome:"Davi Kowalski",nicho:"Skate",ig:"@davi.sk8",seguidores:18400,cupom:"DAVI10",desconto:10,custoMes:380,telefone:"(44) 99712-4410",parceriaAte:F(18),combinado:"1 reel andando com a tactel por mês",proximoPost:F(4)},
    {id:"c2",nome:"Lia Moraes",nicho:"Moda de rua",ig:"@liamoraes.fit",seguidores:41200,cupom:"LIA10",desconto:10,custoMes:650,telefone:"(43) 99654-2231",parceriaAte:F(95),combinado:"provador com os croppeds e 3 stories",proximoPost:F(9)},
    {id:"c3",nome:"MC Brenno",nicho:"Rap e música",ig:"@brenno.mc",seguidores:27300,cupom:"BRENNO",desconto:10,custoMes:500,telefone:"(41) 99120-7744",parceriaAte:F(140),combinado:"usar o moletom no clipe novo",proximoPost:F(21)},
    {id:"c4",nome:"Rafa Lente",nicho:"Fotografia",ig:"@rafalente.foto",seguidores:9800,cupom:"LENTE",desconto:10,custoMes:300,telefone:"(44) 99433-1180",parceriaAte:F(60),combinado:"ensaio de rua para o próximo drop (fotos para a loja)",proximoPost:null}].map(a=>Object.assign(a,ex));
  const ORIW=[["Instagram (link da bio)",32],["Loja (orgânico)",16],["Meta Ads",18],["Cupom de creator",12],["Lista de espera",8],["WhatsApp",10]];
  const CREW=[["DAVI10",4],["LIA10",6],["BRENNO",3],["LENTE",1]];
  const pedidos=[];let num=1311;
  const ini=Math.floor(daysAgo(DROP_VISAO));
  for(let d=ini;d>=0;d-=1){
    const dd=ini-d;/* dias desde o drop */
    let base=dd<=2?7:dd<=6?2.4:dd<=20?1:.55;
    const dia=new Date(Date.now()-d*864e5);const bf=dia.getMonth()===10&&dia.getDate()>=27?3.2:dia.getMonth()===11?1.5:1;
    const n=Math.round(base*bf*(0.4+rnd()*1.2));
    for(let k=0;k<n;k++){
      const age=Math.min(d+rnd()*0.95,ini-.05);
      const tw=catalogo.map(p=>[p,pesoProd(p)]);
      const ni=wpick([[1,64],[2,30],[3,6]]);const itens=[];
      for(let i=0;i<ni;i++){const p=wpick(tw);const tams=(p.grade||[]).map(g=>g[0]);const tam=wpick(tams.map(t=>[t,TAMW[t]||5]));itens.push({prodId:p.id,tam,qtd:1,preco:p.preco})}
      let origem=wpick(dd<=2?[["Lista de espera",40],["Instagram (link da bio)",40],["WhatsApp",10],["Meta Ads",10]]:ORIW),cupom="";
      if(origem==="Cupom de creator")cupom=wpick(CREW);
      const bruto=itens.reduce((a,i)=>a+i.preco,0);const at=CRE.find(a=>a.cupom===cupom);
      const pagamento=wpick([["Pix",56],["Cartão",44]]);
      let valor=bruto*(1-(at?at.desconto:0)/100);if(pagamento==="Pix")valor*=1-DESC_PIX;valor=Math.round(valor*100)/100;
      const c=wpick(CID.map(x=>[x,x[2]]));
      const pagoEm=D(age);
      const p=Object.assign({id:"p"+num,num:String(num++),cliente:nome(),telefone:tel(c[1]),cidade:c[0],uf:c[1],itens,valor,bruto,pagamento,freteGratis:bruto>=FRETE_GRATIS,cupom,origem,pagoEm},ex);
      const tr=c[1]==="PR"?2:c[1]==="SP"||c[1]==="SC"?4:6;
      const tP=age-(0.6+rnd()*1.3);
      if(age<0.25)p.fase="pago";
      else if(age<0.6){p.fase="separacao";p.dataSeparacao=D(age-0.2)}
      else if(age<1.1){p.fase="embalado";p.dataSeparacao=D(age-0.2);p.dataEmbalado=D(age-0.5)}
      else{p.dataSeparacao=D(age-0.2);p.dataEmbalado=D(age-0.5);p.dataPostado=D(Math.max(tP,0.05));p.transportadora=wpick([["Correios PAC",55],["Correios Sedex",25],["Jadlog",20]]);p.rastreio=(p.transportadora.startsWith("Correios")?"Q":"JD")+Math.floor(1e8+rnd()*9e8)+"BR";
        const ent=tP-tr-rnd()*3;if(ent>0){p.fase="entregue";p.dataEntrega=D(ent)}else p.fase="postado"}
      pedidos.push(p);
    }
  }
  /* casos para o painel mostrar: um atrasado e um parado */
  const late=pedidos.filter(p=>p.fase==="postado"&&daysAgo(p.pagoEm)>3&&daysAgo(p.pagoEm)<8).slice(0,1);
  late.forEach(p=>{p.fase="separacao";delete p.dataPostado;delete p.dataEmbalado;delete p.rastreio;delete p.transportadora;p.dataSeparacao=D(1)});
  const st=pedidos.find(p=>p.fase==="entregue"&&daysAgo(p.pagoEm)>15&&daysAgo(p.pagoEm)<24&&p.transportadora==="Correios PAC"&&p.uf!=="PR");if(st){st.fase="postado";delete st.dataEntrega}
  /* trocas: a loja dá a primeira troca grátis */
  const MOTW=[["Ficou pequeno",36],["Ficou grande",20],["Não gostou do caimento",16],["Cor diferente da foto",8],["Defeito no bordado ou na costura",10],["Chegou peça errada",6]];
  const trocas=[];let tn=0;
  pedidos.filter(p=>p.dataEntrega&&daysAgo(p.dataEntrega)<90).forEach(p=>{
    const it=p.itens[0];const pr=catalogo.find(x=>x.id===it.prodId);const cropped=pr&&pr.linha==="Croppeds";
    if(rnd()>(cropped?.16:.06))return;
    const tipo=wpick([["Troca de tamanho",64],["Troca por outra peça",12],["Devolução (arrependimento)",16],["Defeito",8]]);
    let motivo=tipo==="Defeito"?"Defeito no bordado ou na costura":cropped&&rnd()<.7?"Ficou pequeno":wpick(MOTW);
    const i=ORD_TAM.indexOf(it.tam);
    const tamPara=tipo==="Troca de tamanho"?(motivo==="Ficou grande"?ORD_TAM[Math.max(1,i-1)]:ORD_TAM[Math.min(6,i+1)]):"";
    const ab=daysAgo(p.dataEntrega)-1-rnd()*4;if(ab<0)return;
    const t=Object.assign({id:"t"+(tn++),pedidoNum:p.num,cliente:p.cliente,telefone:p.telefone,prodId:it.prodId,tamDe:it.tam,tamPara,tipo,motivo,criadoEm:D(ab),entregueEm:p.dataEntrega,valor:it.preco},ex);
    const dA=ab-.5,dP=ab-2-rnd()*3,dC=dP-3-rnd()*3,dR=dC-1-rnd()*2;
    if(ab<.6)t.fase="aberto";else{t.dataAutorizado=D(dA);t.codigoReversa="LR"+Math.floor(1e8+rnd()*9e8)+"BR";
      if(dP<0)t.fase="postagem";else{t.dataPostado=D(dP);if(dC<0)t.fase="transito";else{t.dataChegou=D(dC);if(dR<0)t.fase="conferencia";else{t.fase="resolvido";t.dataResolvido=D(dR);t.resolucao=tipo==="Devolução (arrependimento)"?wpick([["Estorno",55],["Vale-troca com bônus",45]]):tipo==="Troca por outra peça"?wpick([["Vale-troca com bônus",70],["Estorno",30]]):"Nova peça enviada"}}}}
    trocas.push(t)});
  if(!trocas.some(t=>t.fase==="conferencia")){const tc=trocas.find(t=>t.fase==="resolvido"&&daysAgo(t.criadoEm)<20);if(tc){tc.fase="conferencia";delete tc.dataResolvido;delete tc.resolucao}}
  /* carrinhos abandonados */
  const carrinhos=[];
  for(let i=0;i<26;i++){const age=rnd()*34;const p=wpick(catalogo.map(x=>[x,pesoProd(x)]));const tams=(p.grade||[]).map(g=>g[0]);const tam=wpick(tams.map(t=>[t,TAMW[t]||5]));
    const status=age<2.5?(rnd()<.6?"Aberto":"Mensagem enviada"):wpick([["Recuperado",28],["Mensagem enviada",30],["Perdido",30],["Aberto",12]]);
    const c=wpick(CID.map(x=>[x,x[2]]));
    carrinhos.push(Object.assign({id:"c"+i,nome:nome(),telefone:tel(c[1]),itens:[{prodId:p.id,tam,qtd:1}],valor:p.preco*(rnd()<.25?2:1),criadoEm:D(age),status},ex))}
  /* WhatsApp e Direct */
  const LT=[["Dúvida de tamanho",28],["Onde está meu pedido",16],["Troca ou devolução",10],["Quer comprar",14],["Quando volta o tamanho",14],["Próximo drop",10],["Parceria com creator",5],["Loja quer revender",3]];
  const RES={"Dúvida de tamanho":["Tem 1,78 m e 72 kg, quer a tactel larga. Ficou entre M e G.","Perguntou se o cropped Coruja é curto mesmo. Usa P em blusa.","Quer o moletom oversized, perguntou a medida do G."],"Onde está meu pedido":["Pedido postado, perguntou o prazo para Recife.","Disse que o rastreio não atualiza há 5 dias."],"Troca ou devolução":["O cropped ficou pequeno, quer o tamanho acima. É a primeira troca, sai grátis.","Quer trocar a tactel Instinto pela Horizonte."],"Quer comprar":["Quer a calça jeans Origem no M e perguntou se dá para pagar no Pix.","Pediu o link do moletom chumbo G1."],"Quando volta o tamanho":["Quer a tactel Horizonte no G. Hoje está esgotada.","Perguntou se a tactel Clareza volta no GG."],"Próximo drop":["Viu o teaser no story e quer saber o dia do próximo drop.","Pediu para entrar na lista do próximo episódio."],"Parceria com creator":["Skatista de Londrina, 12 mil seguidores, pede permuta."],"Loja quer revender":["Multimarca em Cascavel quer saber se a Hovinski trabalha com consignado."]};
  const leads=[];
  for(let i=0;i<40;i++){const age=i<2?rnd()*.12+.09:rnd()*40;const tipo=wpick(LT);const cr=D(age);const c=wpick(CID.map(x=>[x,x[2]]));
    const status=age<.25?"Novo":wpick(tipo==="Quer comprar"?[["Virou venda",52],["Em conversa",18],["Sem resposta",30]]:[["Resolvido",60],["Em conversa",15],["Virou venda",12],["Sem resposta",13]]);
    const l=Object.assign({id:"l"+i,nome:nome(),telefone:tel(c[1]),cidade:c[0],canal:wpick([["Direct",55],["WhatsApp",45]]),tipo,status,criadoEm:cr,resumoIA:pick(RES[tipo])},ex);
    if(status!=="Novo")l.respondidoEm=new Date(new Date(cr).getTime()+wpick([[4,25],[12,30],[40,20],[120,15],[480,10]])*6e4).toISOString();
    if(tipo==="Onde está meu pedido"){const pp=pick(pedidos.filter(p=>p.fase==="postado"));if(pp)l.pedidoNum=pp.num}
    leads.push(l)}
  /* lista de espera: quem pediu peça ou tamanho esgotado e quem quer o próximo drop */
  const espera=[];let en=0;
  const E=(prodId,tam,dropId,age,status,origem)=>{const c=wpick(CID.map(x=>[x,x[2]]));espera.push(Object.assign({id:"e"+(en++),nome:nome(),telefone:tel(c[1]),cidade:c[0],prodId,tam,dropId:dropId||"",origem:origem||wpick(ESP_ORIGENS.map((o,i)=>[o,[40,25,22,13][i]])),criadoEm:D(age),status},ex))};
  catalogo.forEach(p=>(p.grade||[]).forEach(([t,q])=>{if(q>0)return;const n=1+Math.floor(rnd()*4);for(let i=0;i<n;i++)E(p.id,t,"",rnd()*35,wpick([["Esperando",80],["Desistiu",20]]))}));
  const h=catalogo.find(p=>/horizonte/.test(p.id));if(h){E(h.id,"M","",12,"Esperando");E(h.id,"M","",6,"Esperando");E(h.id,"G1","",9,"Esperando")}
  const cl=catalogo.find(p=>/clareza/.test(p.id));if(cl)E(cl.id,"P","",4,"Esperando");
  for(let i=0;i<6;i++)E(pick(catalogo).id,"","",20+rnd()*60,wpick([["Comprou",70],["Avisado",30]]));
  espera.forEach(e=>{if(!e.tam&&e.prodId){const p=catalogo.find(x=>x.id===e.prodId);e.tam=p?pick(p.grade.filter(g=>g[1]>0).map(g=>g[0])):"M"}});
  for(let i=0;i<23;i++)E("","", "lc2",rnd()*9,"Esperando",wpick([["Direct do Instagram",55],["Comentário em post",25],["WhatsApp",20]]));
  /* lojas parceiras */
  const R=(id,loja,contato,cidade,uf,tipo,etapa,valor,ult,atu,extra)=>Object.assign({id,loja,contato,telefone:tel(uf),cidade,uf,tipo,etapa,valor,ultimoPedido:ult!=null?D(ult):null,atualizadoEm:D(atu),pedidos:ult!=null?[{data:D(ult),valor}].concat(etapa==="ativo"?[{data:D(ult+40),valor:valor*.9}]:[]):[]},extra||{},ex);
  const revenda=[
    R("r1","Quintal Store","Bruna","Cascavel","PR","Multimarca streetwear","contato",0,null,1,{obs:"Chamou no Direct perguntando de consignado"}),
    R("r2","Bowl Skate Shop","Diego","Londrina","PR","Skate shop","amostra",0,null,4,{obs:"Mandar 1 tactel e 1 moletom de amostra"}),
    R("r3","Galpão Colab","Marina","Curitiba","PR","Loja colaborativa","condicao",0,null,7,{obs:"Cobra aluguel do espaço + 15% da venda"}),
    R("r4","Rua Nove","Felipe","Campinas","SP","Multimarca streetwear","pedido",1840,8,8),
    R("r5","Concreto Concept","Paula","Maringá","PR","Concept store","ativo",2300,22,22),
    R("r6","Fita Skate","Juninho","Ponta Grossa","PR","Skate shop","ativo",1250,68,68),
    R("r7","Garagem 77","Rogério","Florianópolis","SC","Multimarca streetwear","perdido",0,null,25,{motivoPerda:"Só trabalha com consignado"})];
  /* drops: o no ar é real (lido da loja); os que vêm aí são exemplo */
  const L=(id,nome,colecao,data,fase,prodIds,extra)=>Object.assign({id,nome,colecao,data,fase,prodIds,datas:{noar:data}},extra||{});
  const lancamentos=[
    L("lc1","Coleção Visão","Peças 001 a 010",DROP_VISAO,"noar",catalogo.map(p=>p.id),{tiragem:catalogo.map(p=>[p.id,0])}),
    L("lc2","Drop de Natal","Episódio especial",F(9),"teaser",[],Object.assign({pecas:"2 camisetas bordadas e 1 boné",tiragem:60,datas:{planejado:D(38),producao:D(26),fotos:D(9),teaser:D(2)}},ex)),
    L("lc3","EP05","Próximo episódio",F(52),"producao",[],Object.assign({pecas:"jaqueta corta-vento, 2 tactels e 1 moletom",tiragem:120,datas:{planejado:D(30),producao:D(6)}},ex)),
    L("lc4","Visão 011","Continuação da Visão",F(95),"planejado",[],Object.assign({pecas:"1 calça cargo e 1 cropped",tiragem:50,datas:{planejado:D(3)}},ex))];
  /* anúncios: verba pequena, venda atribuída coerente com os pedidos */
  const vend=(o,m)=>pedidos.filter(p=>p.origem===o&&mesKey(p.pagoEm)===m);
  const campanhas=[];const nMeses=Math.min(5,Math.floor(ini/30)+1);
  for(let m=0;m<nMeses;m++){const mk=M(m);const meta=vend("Meta Ads",mk),ig=vend("Instagram (link da bio)",mk);
    const sum=a=>a.reduce((x,p)=>x+p.valor,0);
    const C=(nome,plataforma,frac,ps,inv,ctr,mult)=>{const rec=Math.round(sum(ps)*frac*mult);campanhas.push(Object.assign({id:"k"+m+campanhas.length,nome,plataforma,mes:mk,investimento:Math.round(inv),impressoes:Math.round(inv*(90+rnd()*40)),cliques:Math.round(inv*ctr),compras:Math.round(ps.length*frac*mult),receita:rec},ex))};
    C(m===nMeses-1?"Drop Visão: reels das peças":m===0?"Natal: moletons e tactels":"Coleção Visão: catálogo","Meta Ads",.7,meta,Math.max(180,sum(meta)*.7/4.4),1.6,1.1);
    C("Remarketing: quem viu a peça e não comprou","Meta Ads",.3,meta,Math.max(90,sum(meta)*.3/7),1.2,1.1);
    C("Post impulsionado do drop","Impulsionar post",.25,ig,Math.max(60,sum(ig)*.25/3.2),2.1,1)}
  const SEG=[[5,1980],[4,2140],[3,2260],[2,2330],[1,2420],[0,2542]];
  const instagram=SEG.map(([m,s],i)=>Object.assign({id:"i"+m,mes:M(m),seguidores:s,alcance:[9800,31000,18500,14200,16800,21400][i],interacoes:[620,2400,1310,980,1150,1620][i],posts:[9,18,12,11,12,15][i]},m?ex:{}));
  return {v:SEMENTE_V,pedidos,trocas,leads,carrinhos,revenda,creators:CRE,lancamentos,espera,campanhas,instagram,catalogo,config:{catalogoLido:"2026-12-06T17:00:00-03:00",lojaTotal:catalogo.length,
    funil:{visitas:2860,produto:1610,carrinho:214,checkout:121},
    igPosts:[{nome:"Reel: o drop Visão nas ruas de Maringá",mes:M(3),alcance:14200,cliques:610},{nome:"Carrossel: as 10 peças numeradas da Visão",mes:M(3),alcance:8900,cliques:420},{nome:"Story: restock da tactel Horizonte",mes:M(1),alcance:2100,cliques:180},{nome:"Reel: teaser do drop de Natal",mes:M(0),alcance:6400,cliques:260}],
    lojaAvisos:[
      {titulo:"Moletons com 10 unidades em todos os tamanhos",qtd:10,porque:"Os moletons Consciência e Convicção mostram exatamente 10 peças em cada tamanho (M ao G2). Parece estoque não controlado. Se for, a loja pode vender peça que não existe; vale conferir e lançar o número real."},
      {titulo:"Títulos das peças em caixa alta",qtd:10,porque:"Ex.: “CALÇA VISÃO TACTEL 002 INSTINTO”. No Google e no Instagram Shopping o título fica cortado e parece grito. Melhor: “Calça Tactel Visão 002 Instinto”."},
      {titulo:"2 fotos com nome “design-sem-nome”",qtd:2,porque:"Fotos do Cropped Além e do Moletom Convicção foram enviadas com o nome padrão do Canva. O nome do arquivo ajuda a peça a aparecer na busca de imagens; renomear para o nome da peça."}]}};
}
const slow=setTimeout(()=>{if(!S.loaded){S.dbState="slow";render()}},10000);
if(MODO==="demo"){
  ligarDb(demoDb());
  if(logado()){ME.name="Equipe Hovinski";ME.ok=true;entrar()}else showLogin();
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
