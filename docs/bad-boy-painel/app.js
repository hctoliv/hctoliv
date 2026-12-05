(function(){
"use strict";
/* Painel Bad Boy: mesma base do painel Rosa França, adaptada para marca de roupa de luta com loja Shopify. Sem comissão. */
const LOJA={nome:"Bad Boy",ig:"@badboybrasil",wa:"554891016526",site:"badboy.com.br"};
const IC={
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 pedidos:'<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
 grade:'<path d="M9 4l-5 3 2 4 2-1v10h8V10l2 1 2-4-5-3a3 3 0 0 1-6 0z"/>',
 trocas:'<path d="M4 9h13l-3-3M20 15H7l3 3"/>',
 carrinhos:'<path d="M3.5 5h2l2 10h10l2-7H7"/><circle cx="9.5" cy="19" r="1.3"/><circle cx="16.5" cy="19" r="1.3"/>',
 leads:'<path d="M5.5 18.5l1-3.4A7 7 0 1 1 9.2 18z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
 revenda:'<path d="M4 9.5L5.5 4h13L20 9.5M4 9.5h16M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12v8h13v-8"/><path d="M10 20v-4.5h4V20"/>',
 atletas:'<path d="M7 4h8v5a4 4 0 0 1-8 0z"/><path d="M15 6h2.5a2 2 0 0 1 0 4H15M7 6H5.5a2 2 0 0 0 0 4H7M11 13v4M8 20h6l-1-3h-4z"/>',
 lancamentos:'<path d="M12 3c3 2 5 5.5 5 9.5l-2 3H9l-2-3C7 8.5 9 5 12 3z"/><circle cx="12" cy="10" r="1.6"/><path d="M9 15.5L7 19l3-1M15 15.5l2 3.5-3-1M12 17v3.5"/>',
 marketing:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
 instagram:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".7"/>',
 conexoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
 equipe:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const GRUPOS=[
 ["Principal",[["inicio","Visão geral"]]],
 ["Loja online",[["pedidos","Pedidos e envios"],["grade","Grade e estoque"],["trocas","Trocas e devoluções"],["carrinhos","Carrinhos abandonados"]]],
 ["Atendimento",[["leads","WhatsApp"],["revenda","Revenda e academias"]]],
 ["Marca",[["atletas","Atletas e cupons"],["lancamentos","Lançamentos"]]],
 ["Marketing",[["marketing","Anúncios e canais"],["instagram","Instagram"]]],
 ["Conta",[["conexoes","Integrações"],["equipe","Equipe e acessos"]]]];
const VIEWS=GRUPOS.flatMap(g=>g[1].map(v=>[v[0],v[1],g[0]]));

/* Cada fluxo tem um trabalho só:
   pedido (do pago ao entregue) → troca (logística reversa) · revenda (B2B, do contato ao revendedor ativo) · lançamento (da ideia ao produto no ar) */
const FASES=[["pago","Pago"],["separacao","Separando"],["embalado","Embalado"],["postado","Postado"],["entregue","Entregue"]];
const FASE_DATA={separacao:"dataSeparacao",embalado:"dataEmbalado",postado:"dataPostado",entregue:"dataEntrega"};
const SLA_ENVIO=2; /* dias úteis para postar depois do pagamento */
const TR_FASES=[["aberto","Pedido aberto"],["postagem","Esperando postagem"],["transito","Voltando ao CD"],["conferencia","Conferência"],["resolvido","Resolvido"]];
const TR_TIPOS=["Troca de tamanho","Troca por outro produto","Devolução (arrependimento)","Defeito"];
const TR_MOTIVOS=["Ficou pequeno","Ficou grande","Cor diferente da foto","Não gostou do caimento","Defeito na costura ou estampa","Chegou produto errado"];
const RESOLUCOES=["Nova peça enviada","Vale-troca com bônus","Estorno"];
const BONUS_VALE=.10; /* bônus para quem troca o estorno por vale-compra */
const PRAZO_ARREP=7,PRAZO_TROCA=30;
const RV_ETAPAS=[["contato","Primeiro contato"],["cadastro","Cadastro e CNPJ"],["tabela","Catálogo e tabela"],["pedido","Primeiro pedido"],["ativo","Revendedor ativo"],["perdido","Não fechou"]];
const RV_TIPOS=["Loja de artigos esportivos","Academia ou equipe","Loja de moda","Loja de suplementos"];
const RV_MOTIVOS=["Pedido mínimo alto","Achou a margem baixa","Já trabalha com outra marca","Sem CNPJ","Não respondeu mais"];
const LC_FASES=[["planejado","Planejado"],["producao","Em produção"],["fotos","Fotos e conteúdo"],["teaser","Teaser no Instagram"],["noar","No ar"]];
const LEAD_TIPOS=["Dúvida de tamanho","Onde está meu pedido","Troca ou devolução","Quer comprar","Revenda ou atacado","Uniforme de equipe","Patrocínio"];
const LEAD_STATUS=["Novo","Em conversa","Resolvido","Virou venda","Sem resposta"];
const ORIGENS=["Loja (orgânico)","Meta Ads","Google Shopping","Cupom de atleta","WhatsApp","Grupo VIP"];
const CANAIS=[["Meta Ads","Meta Ads"],["Google Shopping","Google Shopping"],["Google Pesquisa","Loja (orgânico)"]];
const LINHAS=["Camisetas e regatas","Shorts e bermudas","Kimonos e rashguards","Moletons e jaquetas","Feminino (Sexy Machine)","Cuecas e acessórios"];
const TRANSP=["Correios PAC","Correios Sedex","Jadlog","Loggi"];
const MODALIDADES=["Jiu-jitsu","MMA","Muay thai","Boxe","Grappling","Fitness"];
const S={pedidos:[],trocas:[],leads:[],carrinhos:[],revenda:[],atletas:[],lancamentos:[],campanhas:[],instagram:[],catalogo:[],config:{},loaded:false,db:null,dbState:"loading",periodo:"30",leadFiltro:"Todos",linhaFiltro:"Todos",pedFiltro:"abertos",gradeFiltro:"Quebrada",trFiltro:"Em aberto"};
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
const itensTxt=p=>(p.itens||[]).map(i=>{const pr=prodDe(i.prodId);return (N(i.qtd)>1?i.qtd+"× ":"")+(pr?pr.nome.replace(/^(Camiseta|Shorts|Bermuda|Regata|Moletom|Kimono|Rashguard) Bad Boy /,"$1 "):i.nome||"Produto")+(i.tam?" ("+i.tam+")":"")}).join(", ");
/* dias úteis entre duas datas (sem feriados) */
function diasUteis(a,b){if(!a)return null;let d=new Date(a),e=b?new Date(b):new Date(),n=0;d.setHours(12,0,0,0);e.setHours(12,0,0,0);while(d<e){d.setDate(d.getDate()+1);const w=d.getDay();if(w&&w<6)n++}return n}
const atrasoEnvio=p=>["pago","separacao","embalado"].includes(p.fase)&&diasUteis(p.pagoEm)>SLA_ENVIO;
const postouNoPrazo=p=>p.dataPostado?diasUteis(p.pagoEm,p.dataPostado)<=SLA_ENVIO:null;
const parado=p=>p.fase==="postado"&&daysAgo(p.dataPostado)>(p.transportadora==="Correios Sedex"?6:12);
const gradeInfo=p=>{const g=p.grade||[];const ok=g.filter(x=>x[1]).length;return {tot:g.length,ok,quebrada:ok<g.length&&ok>0,esgotado:g.length>0&&ok===0,falta:g.filter(x=>!x[1]).map(x=>x[0])}};
/* prazo de troca: 7 dias de arrependimento (CDC) e 30 dias para troca, contados da entrega */
const prazoTroca=(tipo,entrega)=>{if(!entrega)return null;const lim=tipo==="Devolução (arrependimento)"?PRAZO_ARREP:tipo==="Defeito"?90:PRAZO_TROCA;return lim-daysAgo(entrega)};
const pagos=()=>S.pedidos.filter(p=>p.pagoEm&&p.fase!=="cancelado");
const atlDe=cupom=>S.atletas.find(a=>String(a.cupom).toUpperCase()===String(cupom||"").toUpperCase());

/* ---------- regras de "deu bom ou ruim" (loja: retorno sobre o anúncio) ---------- */
function veredCanal(c){
  const inv=N(c.investimento),rec=N(c.receita);
  if(!inv)return {nivel:"neutral",rot:"Sem custo",txt:""};
  if(!rec)return {nivel:"bad",rot:"Fraco",txt:"Gastou e ainda não trouxe venda."};
  const r=rec/inv;
  if(r>=5)return {nivel:"good",rot:"Deu bom",txt:"Cada R$ 1 virou "+brl2(r).replace("R$","R$ ")+" em venda."};
  if(r>=3)return {nivel:"mid",rot:"Na média",txt:"Retorno de "+r.toLocaleString("pt-BR",{maximumFractionDigits:1})+"x. Dá para melhorar."};
  return {nivel:"bad",rot:"Caro",txt:"Retorno de "+r.toLocaleString("pt-BR",{maximumFractionDigits:1})+"x. Com ticket de R$ 200, abaixo de 3x dá prejuízo."};
}

/* ---------- navegação ---------- */
function curView(){const h=(location.hash||"").slice(1);return VIEWS.some(v=>v[0]===h)?h:"inicio"}
function renderNav(){
  const c=curView();
  const badge={pedidos:S.pedidos.filter(atrasoEnvio).length,trocas:S.trocas.filter(t=>t.fase==="conferencia"||t.fase==="aberto").length,leads:S.leads.filter(l=>l.status==="Novo").length,carrinhos:S.carrinhos.filter(c=>c.status==="Aberto").length};
  nav.innerHTML=GRUPOS.map(([g,items])=>'<div class="grp">'+esc(g)+'</div>'+items.map(([k,l])=>'<a href="#'+k+'" class="'+(k===c?"on":"")+'"'+(k===c?' aria-current="page"':"")+'>'+svg(k)+'<span>'+esc(l)+'</span>'+(badge[k]?'<span class="badge">'+badge[k]+'</span>':"")+'</a>').join("")).join("");
  const v=VIEWS.find(x=>x[0]===c);document.getElementById("crumb").innerHTML=esc(v[2])+' / <b>'+esc(v[1])+'</b>';
}
window.addEventListener("hashchange",()=>{document.getElementById("app").classList.remove("open");renderNav();render();window.scrollTo(0,0)});
function head(eyebrow,title,sub,actions){
  return '<div class="top"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+esc(title)+'</h1>'+(sub?'<p class="sub">'+esc(sub)+'</p>':"")+'</div><div class="controls">'+(actions||"")+'</div></div>';
}
function alertas(){
  const al=[];
  S.leads.filter(l=>l.status==="Novo"&&daysAgo(l.criadoEm)>1/12).forEach(l=>al.push(["bad",esc(l.nome)+" chamou no WhatsApp "+esc(ago(l.criadoEm))+" ("+esc(String(l.tipo||"").toLowerCase())+") e ainda não foi atendido.","leads"]));
  const atr=S.pedidos.filter(atrasoEnvio);
  if(atr.length)al.push(["bad",atr.length+(atr.length===1?" pedido pago passou":" pedidos pagos passaram")+" de "+SLA_ENVIO+" dias úteis sem postar. O mais antigo é o #"+esc(atr.sort((a,b)=>String(a.pagoEm).localeCompare(String(b.pagoEm)))[0].num)+".","pedidos"]);
  S.pedidos.filter(parado).forEach(p=>al.push(["mid","Pedido #"+esc(p.num)+" de "+esc(p.cliente)+" foi postado "+esc(ago(p.dataPostado))+" e não chegou. Vale abrir chamado na "+esc(p.transportadora||"transportadora")+".","pedidos"]));
  S.trocas.filter(t=>t.fase==="conferencia").forEach(t=>al.push(["mid","A peça de "+esc(t.cliente)+" chegou no CD e espera conferência para liberar "+esc(t.tipo==="Devolução (arrependimento)"?"o estorno":"a troca")+".","trocas"]));
  S.trocas.filter(t=>t.fase==="postagem"&&daysAgo(t.criadoEm)>7).forEach(t=>al.push(["mid",esc(t.cliente)+" pediu "+esc(String(t.tipo).toLowerCase())+" "+esc(ago(t.criadoEm))+" e ainda não postou a peça.","trocas"]));
  const cars=S.carrinhos.filter(c=>c.status==="Aberto"&&daysAgo(c.criadoEm)<3);
  if(cars.length)al.push(["mid",cars.length+" carrinhos abandonados nos últimos 3 dias somam "+esc(brl(cars.reduce((a,c)=>a+N(c.valor),0)))+". Ainda dá para recuperar.","carrinhos"]);
  S.revenda.filter(r=>r.etapa==="ativo"&&daysAgo(r.ultimoPedido)>60).forEach(r=>al.push(["mid",esc(r.loja)+" não faz pedido "+esc(ago(r.ultimoPedido))+". Revendedor parado.","revenda"]));
  S.lancamentos.filter(l=>l.fase==="noar"&&daysAgo(l.data)<=14).forEach(l=>{const ps=(l.prodIds||[]).map(prodDe).filter(Boolean);const q=ps.filter(p=>gradeInfo(p).quebrada||gradeInfo(p).esgotado);if(q.length)al.push(["bad","Lançamento “"+esc(l.nome)+"” está no ar há "+Math.floor(daysAgo(l.data))+" dias com tamanho esgotado em "+q.length+" de "+ps.length+" peças.","lancamentos"])});
  S.atletas.filter(a=>a.contratoAte&&daysAgo(a.contratoAte)>-30&&daysAgo(a.contratoAte)<0).forEach(a=>al.push(["mid","Contrato de "+esc(a.nome)+" vence em "+esc(dtFull(a.contratoAte))+". Ver o retorno do cupom antes de renovar.","atletas"]));
  const av=(S.config.lojaAvisos||[]).length;if(av)al.push(["mid",av+" ajustes de catálogo pendentes na loja (produtos “cópia” publicados e títulos repetidos).","grade"]);
  return al;
}
function renderTop(){
  const al=alertas(),c=document.getElementById("sinoCnt");c.hidden=!al.length;c.textContent=al.length;
  document.getElementById("sinoPop").innerHTML='<div class="pop-h"><b>Avisos</b><span class="faint">'+al.length+' pendente'+(al.length===1?"":"s")+'</span></div>'+(al.length?'<ul>'+al.map(([n,t,v])=>'<li><a href="#'+v+'"><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+'</span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:16px">Nada pendente.</p>');
  const sel=document.getElementById("periodo");
  sel.innerHTML=[["7","Últimos 7 dias"],["30","Últimos 30 dias"],["90","Últimos 90 dias"],["tudo","Todo o histórico"]].map(([v,l])=>'<option value="'+v+'"'+(S.periodo===v?" selected":"")+'>'+l+'</option>').join("");
}
function exemploBanner(extra){
  const tem=[...S.pedidos,...S.trocas,...S.leads,...S.carrinhos,...S.revenda,...S.atletas,...S.campanhas].some(x=>x.exemplo);
  return tem?'<div class="banner"><b>Dados de exemplo.</b><span>'+(extra||"Clientes, pedidos, atletas e números são ilustrativos. Produtos, preços, fotos e a grade de tamanhos são os da loja. Os exemplos saem quando a Shopify, o WhatsApp e o Meta forem conectados.")+'</span></div>':"";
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
  const porProd={},porTam={};ps.forEach(p=>(p.itens||[]).forEach(i=>{const pr=prodDe(i.prodId);const k=pr?pr.nome:"—";porProd[k]=(porProd[k]||0)+N(i.qtd||1);if(i.tam&&!/^A\d/.test(i.tam))porTam[i.tam]=(porTam[i.tam]||0)+N(i.qtd||1)}));
  const ordT=["PP","P","M","G","GG","G1","G2","G3"];
  const abertos=S.pedidos.filter(p=>["pago","separacao","embalado"].includes(p.fase));
  return head("Visão geral","Como está a Bad Boy","O que vendeu, o que falta postar e o que precisa de atenção hoje.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Vendas na loja",brl(fat),int(ps.length)+" pedidos pagos","accent")
   +kpi("Ticket médio",ps.length?brl(fat/ps.length):"—",ps.length?(ps.reduce((a,p)=>a+pecas(p),0)/ps.length).toLocaleString("pt-BR",{maximumFractionDigits:1})+" peças por pedido":"")
   +kpi("Postados no prazo",post.length?pct(noPrazo/post.length,0):"—","em até "+SLA_ENVIO+" dias úteis do pagamento")
   +kpi("Para postar agora",int(abertos.length),abertos.filter(atrasoEnvio).length?abertos.filter(atrasoEnvio).length+" fora do prazo":"todos no prazo")
   +kpi("Trocas e devoluções",ps.length?pct(trs.length/ps.length,0):"—",int(trs.length)+" pedidos no período")
   +kpi("Carrinhos recuperados",brl(S.carrinhos.filter(c=>c.status==="Recuperado"&&inPeriod(c.criadoEm)).reduce((a,c)=>a+N(c.valor),0)),"pelo WhatsApp no período")
   +'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Precisa de atenção</h2><p>'+al.length+(al.length===1?" item":" itens")+'</p></div>'
   +(al.length?'<ul class="alerts">'+al.slice(0,7).map(([n,t,v])=>'<li><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span><a href="#'+v+'" style="color:inherit;text-decoration:none">'+t+'</a></span></li>').join("")+'</ul>':'<div class="empty">Tudo em dia.</div>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Vendas por mês</h2><p>loja online, todos os canais</p></div>'+barChart(Object.keys(vMes).sort().slice(-6).map(k=>({l:mesNome(k),v:vMes[k]})),v=>v>=1000?"R$ "+Math.round(v/1000)+" mil":brl(v))+'</section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>De onde veio a venda</h2><p>em reais, no período</p></div>'+barras(Object.entries(porOrig).sort((a,b)=>b[1]-a[1]),v=>v>=1000?"R$ "+(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil":brl(v))+'<p class="faint">“Cupom de atleta” é a venda que entrou com o cupom de um patrocinado. Detalhe em Atletas e cupons.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Mais vendidos</h2><p>peças no período</p></div>'+barras(Object.entries(porProd).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>[k.replace(/ Bad Boy/,""),v]))+'</section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Tamanhos que mais saem</h2><p>roupas, no período</p></div>'+barChart(ordT.filter(t=>porTam[t]).map(t=>({l:t,v:porTam[t]})),int,true)+'<p class="faint">É essa curva que define quantas peças de cada tamanho pedir na próxima produção.</p></section>'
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
  return head("Pedidos e envios","Do pagamento à porta do cliente","Cada pedido pago na loja, com a etapa na expedição. A meta é postar em até "+SLA_ENVIO+" dias úteis. “Avisar cliente” manda a etapa e o rastreio pelo WhatsApp, e evita o “cadê meu pedido?”.",'<button class="btn pri" data-act="novoPedido">Lançar pedido</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+FASES.slice(0,3).map(([k,l])=>kpi(l,int(S.pedidos.filter(p=>p.fase===k).length),k==="pago"?"esperando separação":k==="separacao"?"no estoque":"esperando coleta")).join("")
   +kpi("Tempo até postar",tPost!=null?tPost.toLocaleString("pt-BR",{maximumFractionDigits:1})+" dias úteis":"—","média no período")
   +kpi("Tempo de entrega",tEnt!=null?Math.round(tEnt)+" dias":"—","da postagem à entrega")
   +kpi("Postados no prazo",post.length?pct(post.filter(postouNoPrazo).length/post.length,0):"—",int(post.length)+" pedidos postados","accent")+'</div>'
   +'<div class="chips-filter">'+[["abertos","Em andamento"],["atrasados","Atrasados"],["todos","Todos do período"]].map(([k,l])=>'<button data-act="filtroPed" data-v="'+k+'" class="'+(S.pedFiltro===k?"on":"")+'">'+l+' · '+cont(k)+'</button>').join("")+'</div>'
   +(mostra.length?'<div class="leadlist">'+mostra.map(p=>{
     const late=atrasoEnvio(p),stuck=parado(p);const datas={pago:p.pagoEm};FASES.slice(1).forEach(([k])=>datas[k]=p[FASE_DATA[k]]);
     const msg="Oi, "+primeiro(p.cliente)+"! Aqui é da Bad Boy. Seu pedido #"+p.num+(p.fase==="postado"||p.fase==="entregue"?" foi postado"+(p.transportadora?" pela "+p.transportadora:"")+(p.rastreio?". Código de rastreio: "+p.rastreio:""):" está na etapa "+faseNome(p.fase).toLowerCase()+" e sai em breve")+". Qualquer coisa, é só chamar por aqui.";
     return '<article class="proj"><div class="proj-h"><div class="mini">'+thumbP((p.itens||[])[0]&&p.itens[0].prodId)+'<div><h3>#'+esc(p.num)+' · '+esc(p.cliente)+'</h3><div class="faint">'+esc(itensTxt(p))+'</div><div class="faint">'+brl(p.valor)+' · '+esc(p.cidade||"")+(p.uf?"/"+esc(p.uf):"")+' · '+esc(p.origem||"")+(p.cupom?' · cupom <b>'+esc(p.cupom)+'</b>':"")+'</div></div></div>'
      +'<div class="controls">'+(p.fase==="entregue"?'<span class="chip good">Entregue '+esc(dt(p.dataEntrega))+'</span>':late?'<span class="chip bad">'+diasUteis(p.pagoEm)+' dias úteis sem postar</span>':stuck?'<span class="chip bad">parado na transportadora</span>':p.fase==="postado"?'<span class="chip mid">em trânsito · '+esc(p.transportadora||"")+'</span>':'<span class="chip neutral">pago '+esc(ago(p.pagoEm))+'</span>')
      +(p.fase!=="entregue"?'<button class="btn sm pri" data-act="avancarPed" data-id="'+esc(p.id)+'">'+({pago:"Separar",separacao:"Embalado",embalado:"Postar",postado:"Marcar entregue"}[p.fase]||"Avançar")+'</button>':"")
      +(p.telefone&&p.fase!=="entregue"?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(p.telefone,msg))+'">Avisar cliente</a>':"")
      +'<button class="btn sm" data-act="editarPed" data-id="'+esc(p.id)+'">Editar</button></div></div>'
      +steps(FASES,p.fase,datas,p.fase==="entregue")+'</article>'}).join("")+'</div>'+(ps.length>mostra.length?'<p class="faint">Mostrando 40 de '+ps.length+'. Use o filtro ou a busca no topo.</p>':"")
    :'<div class="empty">Nenhum pedido aqui.</div>');
}
const faseNome=k=>(FASES.find(f=>f[0]===k)||[k,k])[1];

function gradePills(p){return '<div class="sizes">'+(p.grade||[]).map(([t,ok])=>'<span class="'+(ok?"":"off")+'" title="'+(ok?"Disponível":"Esgotado")+'">'+esc(t)+'</span>').join("")+'</div>'}
function vGrade(){
  const todos=S.catalogo;const cfg=S.config;
  const vend={};pagos().filter(p=>inPeriod(p.pagoEm)).forEach(p=>(p.itens||[]).forEach(i=>vend[i.prodId]=(vend[i.prodId]||0)+N(i.qtd||1)));
  const filtros=[["Quebrada",p=>gradeInfo(p).quebrada||gradeInfo(p).esgotado],["Lançamentos",p=>p.lanc],["Em promoção",p=>N(p.de)>N(p.preco)],["Todos",()=>true]];
  const f=(filtros.find(x=>x[0]===S.gradeFiltro)||filtros[3])[1];
  const ps=todos.filter(f).sort((a,b)=>(vend[b.id]||0)-(vend[a.id]||0)||String(b.criado).localeCompare(String(a.criado)));
  const quebr=todos.filter(p=>gradeInfo(p).quebrada||gradeInfo(p).esgotado);
  const lancFuro=todos.filter(p=>p.lanc&&daysAgo(p.criado)<=30&&gradeInfo(p).quebrada);
  const avisos=cfg.lojaAvisos||[];
  return head("Grade e estoque","Tamanho que falta é venda perdida","Produtos, preços e tamanhos lidos da loja em "+dtFull(cfg.catalogoLido)+". Tamanho riscado está esgotado no site. A Shopify mostra se tem ou não tem; a quantidade em peças entra quando o estoque for conectado.")
   +stateMsg()
   +'<div class="kpis">'+kpi("Produtos na loja",int(cfg.lojaTotal||todos.length),"publicados em "+LOJA.site)+kpi("Com tamanho esgotado",cfg.lojaQuebrada?pct(cfg.lojaQuebrada/cfg.lojaTotal,0):"—",int(cfg.lojaQuebrada)+" produtos com a grade quebrada")+kpi("Lançamentos com furo",int(lancFuro.length),"novos há menos de 30 dias")+kpi("Pedidos de reposição",int(todos.filter(p=>p.reposicao).length),"marcados neste painel","accent")+'</div>'
   +(avisos.length?'<section class="panel"><div class="panel-h"><h2>Arrumar na loja online</h2><span class="chip mid">'+avisos.length+' itens</span></div><p class="muted">Achados na leitura da loja. Aparecem para o cliente e para o Google, dividem as avaliações e confundem o estoque.</p><ul class="wlist">'+avisos.map(a=>'<li><span><b>'+esc(a.titulo)+'</b><br><span class="faint">'+esc(a.porque)+'</span></span><span class="num">'+(a.qtd?int(a.qtd):"")+'</span></li>').join("")+'</ul></section>':"")
   +'<section class="panel"><div class="panel-h"><h2>Regra das duas semanas</h2></div><p class="muted">Lançamento precisa de todos os tamanhos no ar pelo menos nos primeiros 14 dias. Quem procura o G e não acha não volta para comprar o M. Hoje, '+int(lancFuro.length)+(lancFuro.length===1?" lançamento recente está":" lançamentos recentes estão")+' com furo na grade'+(lancFuro.length?": "+esc(lancFuro.slice(0,3).map(p=>p.nome.replace(/ Bad Boy/,"")+" (falta "+gradeInfo(p).falta.join(", ")+")").join("; ")):"")+'.</p></section>'
   +'<div class="chips-filter">'+filtros.map(([k,fn])=>'<button data-act="filtroGrade" data-v="'+esc(k)+'" class="'+(S.gradeFiltro===k?"on":"")+'">'+esc(k)+' · '+todos.filter(fn).length+'</button>').join("")+'</div>'
   +(ps.length?'<div class="prods">'+ps.map(p=>{const u=safeImg(p.img);const g=gradeInfo(p);const v=vend[p.id]||0;
     return '<article class="prod"><div class="ph">'+(u?'<img src="'+esc(u)+'" alt="'+esc(p.nome)+'" loading="lazy">':"")
      +(g.esgotado?'<span class="chip bad">Esgotado</span>':g.quebrada?'<span class="chip mid">Falta '+esc(g.falta.length)+' tam.</span>':p.lanc?'<span class="chip neutral">Lançamento</span>':"")+(v?'<span class="vend">'+v+(v===1?" vendida":" vendidas")+'</span>':"")+'</div>'
      +'<div class="bd"><div class="ln2">'+esc(p.linha)+(p.colecao?" · "+esc(p.colecao):"")+'</div><div class="nm">'+esc(p.nome)+'</div>'+gradePills(p)
      +'<div class="pr"><b>'+brl(p.preco)+(N(p.de)>N(p.preco)?' <s class="faint" style="font-weight:400;font-size:.78rem">'+brl(p.de)+'</s>':"")+'</b>'
      +(g.quebrada||g.esgotado?'<button class="btn sm'+(p.reposicao?" on":"")+'" data-act="repor" data-id="'+esc(p.id)+'">'+(p.reposicao?"Reposição pedida":"Pedir reposição")+'</button>':'<span class="faint">grade completa</span>')+'</div></div></article>'}).join("")+'</div>'
    :'<div class="empty">Nenhum produto neste filtro.</div>');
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
  return head("Trocas e devoluções","Cada peça que volta","Do pedido de troca até a peça nova (ou o estorno). O painel confere o prazo sozinho: "+PRAZO_ARREP+" dias de arrependimento e "+PRAZO_TROCA+" para troca, contados da entrega. Quem troca o estorno por vale-compra ganha "+Math.round(BONUS_VALE*100)+"% de bônus, e o dinheiro fica na loja.",'<button class="btn pri" data-act="novaTroca">Abrir troca</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Trocas no período",int(per.length),pp.length?pct(per.length/pp.length,1)+" dos pedidos":"")+kpi("Esperando conferência",int(S.trocas.filter(t=>t.fase==="conferencia").length),"peças que já chegaram no CD")+kpi("Tempo para resolver",tRes!=null?Math.round(tRes)+" dias":"—","do pedido de troca à solução")+kpi("Dinheiro que ficou na loja",res.length?pct(retido/res.length,0):"—","nova peça ou vale-troca em vez de estorno","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Por que voltou</h2><p>no período</p></div>'+barras(Object.entries(mot).sort((a,b)=>b[1]-a[1]),null,"sig")+'<p class="faint">Quando “ficou pequeno” lidera, a tabela de medidas da página do produto está ajudando pouco.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Produtos que mais voltam</h2><p>no período</p></div>'+(top.length?'<ul class="wlist">'+top.map(([id,x])=>{const p=prodDe(id);return '<li><span class="mini">'+thumbP(id)+'<span><b>'+esc(p?p.nome:"Produto")+'</b><br><span class="faint">'+(x.peq>x.n/2?"Veste pequeno: "+x.peq+" de "+x.n+" voltaram por isso. Avisar na página “compre um número acima”.":x.gr>x.n/2?"Veste grande: vale avisar na página.":"Motivos variados.")+'</span></span></span><b class="num">'+x.n+'</b></li>'}).join("")+'</ul>':'<div class="empty">Sem trocas no período.</div>')+'</section></div>'
   +'<div class="chips-filter">'+["Em aberto","Todas do período"].map(f=>'<button data-act="filtroTroca" data-v="'+f+'" class="'+(S.trFiltro===f?"on":"")+'">'+f+' · '+(f==="Em aberto"?S.trocas.filter(t=>t.fase!=="resolvido").length:per.length)+'</button>').join("")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(t=>{const p=prodDe(t.prodId);const ped=pedidoDe(t.pedidoNum);const pz=prazoTroca(t.tipo,ped?ped.dataEntrega:t.entregueEm);
     const datas={aberto:t.criadoEm,postagem:t.dataAutorizado,transito:t.dataPostado,conferencia:t.dataChegou,resolvido:t.dataResolvido};
     const msg="Oi, "+primeiro(t.cliente)+"! Aqui é da Bad Boy. "+(t.fase==="postagem"?"Sua troca foi autorizada. Use o código "+(t.codigoReversa||"da logística reversa")+" na agência dos Correios, sem custo.":t.fase==="conferencia"?"Sua peça chegou aqui e já está sendo conferida.":t.fase==="resolvido"?"Sua troca foi concluída.":"Recebemos seu pedido de troca.")+" Qualquer dúvida, é só chamar.";
     return '<article class="proj"><div class="proj-h"><div class="mini">'+thumbP(t.prodId)+'<div><h3>'+esc(t.cliente)+' · '+esc(t.tipo)+'</h3><div class="faint">'+esc(p?p.nome:"")+(t.tamDe?' · '+esc(t.tamDe)+(t.tamPara?' → '+esc(t.tamPara):""):"")+' · pedido #'+esc(t.pedidoNum||"—")+' · '+esc(t.motivo||"")+'</div></div></div>'
      +'<div class="controls">'+(t.fase==="resolvido"?'<span class="chip good">'+esc(t.resolucao||"Resolvido")+'</span>':pz!=null&&t.fase==="aberto"?'<span class="chip '+(pz<0?"bad":"good")+'">'+(pz<0?"fora do prazo":"no prazo · "+Math.floor(pz)+" dias")+'</span>':'<span class="chip neutral">'+esc(ago(t.criadoEm))+'</span>')
      +(t.fase!=="resolvido"?'<button class="btn sm pri" data-act="avancarTroca" data-id="'+esc(t.id)+'">'+({aberto:"Autorizar",postagem:"Cliente postou",transito:"Chegou no CD",conferencia:"Resolver"}[t.fase])+'</button>':"")
      +(t.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(t.telefone,msg))+'">Avisar cliente</a>':"")
      +'<button class="btn sm" data-act="editarTroca" data-id="'+esc(t.id)+'">Editar</button></div></div>'+steps(TR_FASES,t.fase,datas,t.fase==="resolvido")
      +(t.tamPara&&p&&t.fase!=="resolvido"&&!(p.grade||[]).some(g=>g[0]===t.tamPara&&g[1])?'<div class="banner sig"><b>Atenção:</b><span>o tamanho '+esc(t.tamPara)+' está esgotado no site. Ofereça o vale-troca com bônus.</span></div>':"")+'</article>'}).join("")+'</div>'
    :'<div class="empty">Nenhuma troca em aberto.</div>');
}

function vCarrinhos(){
  const per=S.carrinhos.filter(c=>inPeriod(c.criadoEm));
  const rec=per.filter(c=>c.status==="Recuperado");const env=per.filter(c=>c.status!=="Aberto");
  let ls=S.carrinhos.slice().sort((a,b)=>(a.status==="Aberto"?0:1)-(b.status==="Aberto"?0:1)||String(b.criadoEm).localeCompare(String(a.criadoEm))).filter(c=>c.status==="Aberto"||inPeriod(c.criadoEm)).slice(0,30);
  return head("Carrinhos abandonados","Quem quase comprou","Gente que colocou peça no carrinho, deixou o WhatsApp no checkout e não pagou. Uma mensagem nas primeiras 24 horas recupera parte dessas vendas. O painel confere se o tamanho ainda está no site antes de você mandar.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Abandonados",int(per.length),brl(per.reduce((a,c)=>a+N(c.valor),0))+" em carrinho")+kpi("Mensagem enviada",per.length?pct(env.length/per.length,0):"—","dos carrinhos do período")+kpi("Recuperados",int(rec.length),env.length?pct(rec.length/env.length,0)+" de quem recebeu mensagem":"")+kpi("Venda recuperada",brl(rec.reduce((a,c)=>a+N(c.valor),0)),"no período","accent")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(c=>{const it=(c.itens||[])[0]||{};const p=prodDe(it.prodId);const temTam=p&&(p.grade||[]).some(g=>g[0]===it.tam&&g[1]);
     const msg="Oi, "+primeiro(c.nome)+"! Aqui é da Bad Boy. Vi que ficou "+(p?"a "+p.nome:"uma peça")+(it.tam?" tamanho "+it.tam:"")+" no seu carrinho. "+(temTam?"Ainda tem o seu tamanho. Quer o link para finalizar?":"Posso te ajudar a escolher o tamanho?");
     const st=c.status==="Recuperado"?"good":c.status==="Aberto"?"bad":c.status==="Perdido"?"neutral":"mid";
     return '<article class="lead"><div><div class="who"><b>'+esc(c.nome)+'</b><span class="chip '+st+'">'+esc(c.status)+'</span><span class="tag">'+esc(ago(c.criadoEm))+'</span></div>'
      +'<div class="mini" style="margin-top:6px">'+thumbP(it.prodId)+'<div class="faint">'+esc((c.itens||[]).map(i=>{const pr=prodDe(i.prodId);return (pr?pr.nome:"Peça")+(i.tam?" ("+i.tam+")":"")}).join(", "))+' · <b>'+brl(c.valor)+'</b>'+(p&&it.tam?' · '+(temTam?'<span style="color:var(--good)">tamanho '+esc(it.tam)+' disponível</span>':'<span style="color:var(--bad)">tamanho '+esc(it.tam)+' esgotou</span>'):"")+'</div></div></div>'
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
  return head("WhatsApp","Quem chamou a Bad Boy","Cada conversa do WhatsApp da loja, separada pelo assunto. Dúvida de tamanho e “cadê meu pedido” são as que mais aparecem e as que mais dá para automatizar. Revenda e uniforme de equipe vão para o funil de revenda.",'<button class="btn pri" data-act="novoLead">Adicionar conversa</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Conversas no período",int(per.length),int(per.filter(l=>l.status==="Novo").length)+" esperando resposta")+kpi("Tempo médio de resposta",fmtMin(med),"do primeiro oi até a resposta")+kpi("Respondidas em até 5 min",rs.length?pct(r5/rs.length,0):"—","quem responde rápido vende mais")+kpi("Viraram venda",per.length?pct(per.filter(l=>l.status==="Virou venda").length/per.length,0):"—","das conversas do período","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Sobre o que chamam</h2><p>no período</p></div>'+barras(Object.entries(tip).sort((a,b)=>b[1]-a[1]))+'</section>'
   +'<div class="chips-filter">'+filtros.map(f=>'<button data-act="filtroLead" data-v="'+esc(f)+'" class="'+(S.leadFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(l=>{
      const st=l.status==="Novo"?"bad":l.status==="Virou venda"||l.status==="Resolvido"?"good":l.status==="Sem resposta"?"neutral":"mid";
      const ped=l.pedidoNum&&pedidoDe(l.pedidoNum);
      return '<article class="lead"><div><div class="who"><b>'+esc(l.nome)+'</b><span class="chip '+st+'">'+esc(l.status)+'</span>'+(l.tipo?'<span class="tag">'+esc(l.tipo)+'</span>':"")+'</div>'
       +'<div class="faint">'+esc(l.telefone)+(l.cidade?' · '+esc(l.cidade):"")+' · '+esc(ago(l.criadoEm))+(minResp(l)!=null?' · respondido em '+fmtMin(minResp(l)):"")+(ped?' · pedido <a href="#pedidos">#'+esc(ped.num)+'</a> está em <b>'+esc(faseNome(ped.fase).toLowerCase())+'</b>':"")+'</div></div>'
       +'<div class="acts"><select data-act="statusLead" data-id="'+esc(l.id)+'" aria-label="Situação da conversa">'+LEAD_STATUS.map(s=>'<option'+(s===l.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
       +(l.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(l.telefone))+'">WhatsApp</a>':"")
       +(["Revenda ou atacado","Uniforme de equipe"].includes(l.tipo)&&!S.revenda.some(r=>r.leadId===l.id)?'<button class="btn sm" data-act="leadParaRevenda" data-id="'+esc(l.id)+'">Levar para revenda</button>':"")+'</div>'
       +(l.resumoIA?'<div class="ia"><b>Resumo do atendente:</b> '+esc(l.resumoIA)+'</div>':"")+'</article>'}).join("")+'</div>'
     :'<div class="empty">Nenhuma conversa aqui.</div>');
}

function vRevenda(){
  const cols=RV_ETAPAS.map(([k,l])=>{const it=S.revenda.filter(n=>n.etapa===k).sort((a,b)=>String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)));return {k,l,it,tot:it.reduce((a,n)=>a+N(n.valor),0)}});
  const ativos=S.revenda.filter(r=>r.etapa==="ativo");const parados=ativos.filter(r=>daysAgo(r.ultimoPedido)>60);
  const fatPer=S.revenda.reduce((a,r)=>a+(r.pedidos||[]).filter(p=>inPeriod(p.data)).reduce((x,p)=>x+N(p.valor),0),0);
  const aberto=S.revenda.filter(r=>!["ativo","perdido"].includes(r.etapa));
  return head("Revenda e academias","Lojas e equipes que vendem Bad Boy","Do primeiro contato ao revendedor ativo, para lojas de luta, academias e equipes que querem uniforme. Revendedor que passa 60 dias sem pedir aparece em vermelho. Arraste o cartão ou mude a etapa nele.",'<button class="btn pri" data-act="novaRevenda">Novo revendedor</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Revendedores ativos",int(ativos.length),parados.length?parados.length+" parados há mais de 60 dias":"todos comprando")+kpi("Em negociação",int(aberto.length),"lojas e equipes no funil")+kpi("Pedido médio",ativos.length?brl(media(ativos.map(r=>N(r.valor)))):"—","último pedido de cada ativo")+kpi("Vendido para revenda",brl(fatPer),"no período","accent")+'</div>'
   +'<div class="board">'+cols.map(c=>'<div class="col" data-col="'+c.k+'"><div class="col-h"><b>'+esc(c.l)+' · '+c.it.length+'</b><span class="num">'+(c.tot?brl(c.tot):"")+'</span></div>'
     +(c.it.length?c.it.map(n=>{const par=n.etapa==="ativo"&&daysAgo(n.ultimoPedido)>60;return '<div class="card" draggable="true" data-rev="'+esc(n.id)+'" title="Clique para editar"><span class="t">'+esc(n.loja)+'</span><span class="carro">'+esc(n.tipo||"")+'</span><span class="faint">'+esc([n.contato,(n.cidade||"")+(n.uf?"/"+n.uf:"")].filter(Boolean).join(" · "))+'</span>'
       +'<div class="meta">'+(N(n.valor)?'<b class="num">'+brl(n.valor)+'</b>':'<span></span>')+(n.etapa==="ativo"?'<span class="chip '+(par?"bad":"good")+'">'+(par?"parado ":"pediu ")+esc(ago(n.ultimoPedido))+'</span>':"")+'</div>'
       +(n.etapa==="perdido"&&n.motivoPerda?'<span class="chip bad" style="align-self:flex-start">'+esc(n.motivoPerda)+'</span>':"")
       +'<div class="meta"><span class="faint">mexido '+esc(ago(n.atualizadoEm))+'</span><select data-act="etapaRev" data-id="'+esc(n.id)+'" aria-label="Mudar etapa">'+RV_ETAPAS.map(([k,l])=>'<option value="'+k+'"'+(k===n.etapa?" selected":"")+'>'+l+'</option>').join("")+'</select></div>'
       +(par&&n.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(n.telefone,"Oi, "+primeiro(n.contato||n.loja)+"! Aqui é da Bad Boy. Chegaram lançamentos novos e reposição de tamanhos. Quer que eu mande a tabela atualizada?"))+'">Chamar para repor</a>':"")+'</div>'}).join(""):'<p class="faint" style="padding:4px">Vazio</p>')
     +'</div>').join("")+'</div>'
   +(()=>{const ps=S.revenda.filter(n=>n.etapa==="perdido");if(!ps.length)return "";const m={};ps.forEach(n=>{const k=n.motivoPerda||"Sem motivo anotado";m[k]=(m[k]||0)+1});
      return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2><p>'+ps.length+' contato'+(ps.length===1?"":"s")+'</p></div>'+barras(Object.entries(m).sort((a,b)=>b[1]-a[1]),null,"bad")+'</section>'})();
}
function vAtletas(){
  const meses=S.periodo==="tudo"?6:Number(S.periodo)/30;
  const ps=pagos().filter(p=>inPeriod(p.pagoEm)&&p.cupom);
  const rows=S.atletas.map(a=>{const vs=ps.filter(p=>String(p.cupom).toUpperCase()===String(a.cupom).toUpperCase());const rec=vs.reduce((x,p)=>x+N(p.valor),0);const custo=N(a.custoMes)*meses;return {a,n:vs.length,rec,custo,ret:custo?rec/custo:null}}).sort((x,y)=>y.rec-x.rec);
  const recT=rows.reduce((x,r)=>x+r.rec,0),custoT=rows.reduce((x,r)=>x+r.custo,0);
  const prox=S.atletas.filter(a=>a.proximaLuta&&daysAgo(a.proximaLuta)<=0).sort((a,b)=>String(a.proximaLuta).localeCompare(String(b.proximaLuta)));
  const tot=pagos().filter(p=>inPeriod(p.pagoEm)).reduce((x,p)=>x+N(p.valor),0);
  return head("Atletas e cupons","O que cada patrocinado vende","Cada atleta tem um cupom próprio. Toda venda que entra com ele conta aqui, e o painel compara com o que a Bad Boy investe no atleta (cachê e peças). Semana de luta é quando o cupom mais vende: combine o post antes.",'<button class="btn pri" data-act="novoAtleta">Cadastrar atleta</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Vendas com cupom",brl(recT),int(ps.length)+" pedidos no período")+kpi("Parte das vendas",tot?pct(recT/tot,0):"—","da loja veio de cupom de atleta")+kpi("Investido nos atletas",brl(custoT),"cachê e peças no período")+kpi("Retorno",custoT?(recT/custoT).toLocaleString("pt-BR",{maximumFractionDigits:1})+"x":"—","cada R$ 1 no atleta virou isso em venda","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Retorno por atleta</h2><p>no período · abaixo de 1x o patrocínio é só imagem</p></div>'
   +(rows.length?'<div class="tablewrap"><table><thead><tr><th>Atleta</th><th>Cupom</th><th class="r">Pedidos</th><th class="r">Em vendas</th><th class="r">Investido</th><th class="r">Retorno</th></tr></thead><tbody>'
    +rows.map(r=>'<tr><td><b>'+esc(r.a.nome)+'</b><div class="faint">'+esc(r.a.modalidade||"")+(r.a.ig?' · '+esc(r.a.ig):"")+(r.a.seguidores?' · '+int(r.a.seguidores)+' seguidores':"")+'</div></td><td><span class="tag">'+esc(r.a.cupom)+'</span> <span class="faint">'+esc(r.a.desconto||"")+'%</span></td><td class="r">'+int(r.n)+'</td><td class="r">'+brl(r.rec)+'</td><td class="r">'+brl(r.custo)+'</td><td class="r">'+(r.ret!=null?'<span class="chip '+(r.ret>=3?"good":r.ret>=1?"mid":"bad")+'">'+r.ret.toLocaleString("pt-BR",{maximumFractionDigits:1})+'x</span>':"—")+'</td></tr>').join("")
    +'</tbody></table></div>':'<div class="empty">Nenhum atleta cadastrado.</div>')
   +'<div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap">'+S.atletas.map(a=>'<button class="btn sm" data-act="editarAtleta" data-id="'+esc(a.id)+'">Editar '+esc(primeiro(a.nome))+'</button>').join("")+'</div></section>'
   +'<section class="panel"><div class="panel-h"><h2>Próximas lutas</h2><p>combinar post com o cupom na semana</p></div>'
   +(prox.length?'<ul class="wlist">'+prox.map(a=>'<li><span><b>'+esc(a.nome)+'</b> · '+esc(a.evento||"luta")+'<br><span class="faint">'+esc(dtFull(a.proximaLuta))+' · faltam '+Math.ceil(-daysAgo(a.proximaLuta))+' dias · cupom '+esc(a.cupom)+'</span></span>'+(a.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(a.telefone,"Fala, "+primeiro(a.nome)+"! Aqui é da Bad Boy. Bora combinar o post da luta de "+dt(a.proximaLuta)+"? Lembra de marcar a @badboybrasil e o cupom "+a.cupom+"."))+'">Combinar post</a>':"")+'</li>').join("")+'</ul>':'<div class="empty">Nenhuma luta marcada.</div>')+'</section>';
}

function vLancamentos(){
  const ls=S.lancamentos.slice().sort((a,b)=>(a.fase==="noar")-(b.fase==="noar")||(a.fase==="noar"?String(b.data).localeCompare(String(a.data)):String(a.data).localeCompare(String(b.data))));
  const vend14=l=>{const ini=new Date(l.data),fim=addDias(l.data,14);let n=0,v=0;pagos().forEach(p=>{if(new Date(p.pagoEm)<ini||new Date(p.pagoEm)>new Date(fim))return;(p.itens||[]).forEach(i=>{if((l.prodIds||[]).includes(i.prodId)){n+=N(i.qtd||1);v+=N(i.qtd||1)*N(i.preco)}})});return {n,v}};
  const noar=ls.filter(l=>l.fase==="noar"),vindo=ls.filter(l=>l.fase!=="noar");
  return head("Lançamentos","Coleções e drops","Da ideia até o produto no ar: produção, fotos, teaser no Instagram e no Grupo VIP. Depois do lançamento, o painel mostra o que vendeu nos primeiros 14 dias e avisa se algum tamanho acabou cedo.",'<button class="btn pri" data-act="novoLanc">Planejar lançamento</button>')
   +stateMsg()
   +'<div class="kpis">'+kpi("Lançados nos últimos 60 dias",int(noar.filter(l=>daysAgo(l.data)<=60).length),"lidos da loja")+kpi("Em preparação",int(vindo.length),"do planejamento ao teaser")+kpi("Peças novas na loja",int(S.catalogo.filter(p=>p.lanc).length),"com a marca “Lançamentos”")+kpi("Com furo na grade",int(noar.filter(l=>daysAgo(l.data)<=14&&(l.prodIds||[]).map(prodDe).some(p=>p&&(gradeInfo(p).quebrada||gradeInfo(p).esgotado))).length),"lançados há menos de 14 dias","accent")+'</div>'
   +(vindo.length?'<h2 style="margin-top:4px">Vem aí</h2><div class="leadlist">'+vindo.map(l=>{const datas={};LC_FASES.forEach(([k])=>datas[k]=(l.datas||{})[k]);
     return '<article class="proj"><div class="proj-h"><div><h3>'+esc(l.nome)+'</h3><div class="faint">'+esc(l.colecao||"")+(l.pecas?' · '+esc(l.pecas):"")+' · lança em '+esc(dtFull(l.data))+(l.exemplo?' · <i>exemplo</i>':"")+'</div></div><div class="controls"><span class="chip '+(daysAgo(l.data)>-7?"mid":"neutral")+'">faltam '+Math.max(0,Math.ceil(-daysAgo(l.data)))+' dias</span><button class="btn sm pri" data-act="avancarLanc" data-id="'+esc(l.id)+'">Próxima etapa</button><button class="btn sm" data-act="editarLanc" data-id="'+esc(l.id)+'">Editar</button></div></div>'+steps(LC_FASES,l.fase,datas,false)+'</article>'}).join("")+'</div>':"")
   +'<h2 style="margin-top:4px">No ar</h2>'
   +(noar.length?'<div class="leadlist">'+noar.map(l=>{const ps=(l.prodIds||[]).map(prodDe).filter(Boolean);const v=vend14(l);const furo=ps.filter(p=>gradeInfo(p).quebrada||gradeInfo(p).esgotado);
     return '<article class="proj"><div class="proj-h"><div><h3>'+esc(l.nome)+'</h3><div class="faint">'+esc(l.colecao||"")+' · no ar desde '+esc(dtFull(l.data))+' · '+ps.length+(ps.length===1?" peça":" peças")+' · '+int(v.n)+' vendidas nos 14 primeiros dias'+(v.v?' ('+brl(v.v)+')':"")+'</div></div>'
      +'<div class="controls">'+(furo.length?'<span class="chip '+(daysAgo(l.data)<=14?"bad":"mid")+'">'+furo.length+' com tamanho esgotado</span>':'<span class="chip good">grade completa</span>')+'</div></div>'
      +'<div class="lcprods">'+ps.map(p=>'<div class="lcp">'+thumbP(p.id)+'<div><b>'+esc(p.nome.replace(/ Bad Boy/,""))+'</b>'+gradePills(p)+'</div></div>').join("")+'</div></article>'}).join("")+'</div>':'<div class="empty">Nenhum lançamento no ar.</div>');
}

function vMarketing(){
  const camp=S.campanhas.filter(c=>mesInPeriod(c.mes)).sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const inv=camp.reduce((a,c)=>a+N(c.investimento),0),imp=camp.reduce((a,c)=>a+N(c.impressoes),0),comp=camp.reduce((a,c)=>a+N(c.compras),0),rec=camp.reduce((a,c)=>a+N(c.receita),0);
  const ps=pagos().filter(p=>inPeriod(p.pagoEm));const tot=ps.reduce((a,p)=>a+N(p.valor),0);
  const custoAtl=S.atletas.reduce((a,x)=>a+N(x.custoMes),0)*(S.periodo==="tudo"?6:Number(S.periodo)/30);
  const canais=ORIGENS.map(o=>{const cs=camp.filter(c=>(CANAIS.find(k=>k[0]===c.plataforma)||[])[1]===o||c.plataforma===o);const vs=ps.filter(p=>p.origem===o);
    return {o,inv:o==="Cupom de atleta"?custoAtl:cs.reduce((a,c)=>a+N(c.investimento),0),n:vs.length,fat:vs.reduce((a,p)=>a+N(p.valor),0)}}).filter(c=>c.inv||c.n);
  const invMes={};S.campanhas.forEach(c=>invMes[c.mes]=(invMes[c.mes]||0)+N(c.investimento));
  return head("Anúncios e canais","Quanto cada real em anúncio voltou","Meta, Google Shopping e Pesquisa: quanto custou e quanto virou venda na loja. Para loja de roupa, o número que importa é o retorno (venda dividida pelo investido), não o clique.",'<button class="btn pri" data-act="novaCampanha">Lançar números</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Investido",brl(inv),"anúncios no período")+kpi("Vezes que apareceu",int(imp),"impressões")+kpi("Compras dos anúncios",int(comp),comp?"cada uma custou "+brl2(inv/comp):"—")+kpi("Venda dos anúncios",brl(rec),"atribuída pelo Meta e pelo Google")+kpi("Retorno",inv?(rec/inv).toLocaleString("pt-BR",{maximumFractionDigits:1})+"x":"—","cada R$ 1 virou isso em venda","accent")+kpi("Peso do anúncio",tot?pct(inv/tot,0):"—","do faturamento da loja foi para anúncio")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Venda por canal</h2><p>pedidos pagos na loja, no período</p></div>'
   +(canais.length?'<div class="tablewrap"><table><thead><tr><th>Canal</th><th class="r">Investido</th><th class="r">Pedidos</th><th class="r">Em vendas</th><th class="r">Retorno</th></tr></thead><tbody>'
    +canais.sort((a,b)=>b.fat-a.fat).map(c=>'<tr><td><b>'+esc(c.o)+'</b></td><td class="r">'+(c.inv?brl(c.inv):"—")+'</td><td class="r">'+int(c.n)+'</td><td class="r">'+brl(c.fat)+'</td><td class="r">'+(c.inv?(c.fat/c.inv).toLocaleString("pt-BR",{maximumFractionDigits:1})+"x":"—")+'</td></tr>').join("")
    +'</tbody></table></div>':'<div class="empty">Sem pedidos neste período.</div>')+'<p class="faint">“Cupom de atleta” usa o cachê e as peças dos patrocinados como investimento.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Campanhas</h2><p>Bom: retorno de 5x ou mais · Na média: 3x a 5x</p></div>'
   +(camp.length?'<div class="tablewrap"><table><thead><tr><th>Campanha</th><th>Mês</th><th class="r">Investido</th><th class="r">Cliques</th><th class="r">Compras</th><th class="r">Venda</th><th>Resultado</th></tr></thead><tbody>'
    +camp.map(c=>{const v=veredCanal(c);return '<tr><td><b>'+esc(c.nome)+'</b><div class="faint">'+esc(c.plataforma)+'</div></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+brl(c.investimento)+'</td><td class="r">'+int(c.cliques)+'</td><td class="r">'+int(c.compras)+'</td><td class="r">'+brl(c.receita)+'</td><td><span class="chip '+v.nivel+'">'+esc(v.rot)+'</span><div class="faint" style="margin-top:4px;max-width:28ch">'+esc(v.txt)+'</div></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhuma campanha neste período.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Investimento por mês</h2><p>todos os canais pagos</p></div>'+barChart(Object.keys(invMes).sort().slice(-6).map(k=>({l:mesNome(k),v:invMes[k]})),v=>v>=1000?"R$ "+(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil":brl(v))+'</section>';
}
function vInstagram(){
  const ig=S.instagram.slice().sort((a,b)=>String(a.mes).localeCompare(String(b.mes)));
  const u=ig[ig.length-1]||{},p=ig[ig.length-2]||{};
  const cresc=p.seguidores?N(u.seguidores)-N(p.seguidores):0;
  const posts=(S.config.igPosts||[]);
  return head("Instagram",LOJA.ig,"“A primeira em lutas”, desde 1982. Crescimento do perfil e os conteúdos que mais puxaram venda. Atleta usando Bad Boy no dia da luta é o que mais converte.")
   +stateMsg()+exemploBanner("O número de seguidores (188 mil) foi lido no perfil em 05/12/2026. Alcance, interações e o histórico dos meses anteriores são exemplo até o Instagram ser conectado.")
   +'<div class="kpis">'+kpi("Seguidores",int(u.seguidores),(cresc>=0?"+":"")+int(cresc)+" no último mês")+kpi("Alcance no mês",int(u.alcance),"contas que viram algum post")+kpi("Interações",int(u.interacoes),"curtidas, comentários, salvos")+kpi("Posts no mês",int(u.posts),"reels, carrosséis e fotos")+kpi("Pedidos vindos do perfil",int(pagos().filter(x=>x.origem==="Loja (orgânico)"&&x.utmIg&&inPeriod(x.pagoEm)).length),"com link do Instagram, no período","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Seguidores</h2><p>ao fim de cada mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.seguidores)})),v=>(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil")+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Alcance</h2><p>por mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.alcance)})),v=>Math.round(v/1000)+" mil")+'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Destaques do perfil</h2><p>o que já está fixado no '+esc(LOJA.ig)+'</p></div><div class="flow">'+["Para elas","Grupo VIP","MMA","Tático","Kimonos vintage","Kimono","Old School"].map(x=>'<span class="n">'+esc(x)+'</span>').join("")+'</div><p class="faint">Cada destaque pode levar para a coleção certa na loja com um link próprio. Assim o painel sabe qual destaque vendeu.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Conteúdos que puxaram venda</h2></div>'+(posts.length?'<div class="tablewrap"><table><thead><tr><th>Conteúdo</th><th>Mês</th><th class="r">Alcance</th><th class="r">Cliques no link</th></tr></thead><tbody>'+posts.map(c=>'<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+int(c.alcance)+'</td><td class="r">'+int(c.cliques)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Sem conteúdos lançados.</div>')+'</section>';
}
function vEquipe(){
  const pessoas=[["Diretoria Bad Boy","Dono e gestão","Administrador","Vê e edita tudo"],["Atendimento","WhatsApp e SAC","Atendimento","Conversas, pedidos, trocas e carrinhos"],["Expedição","Separação e envio no CD","Expedição","Pedidos e trocas (sem valores de anúncio)"],["Comercial","Revenda e academias","Comercial","Revenda, grade e lançamentos"],["Hector Oliveira · Conecta Aí","Marketing e tecnologia","Agência","Anúncios, Instagram, atletas, integrações e relatórios"]];
  return head("Equipe e acessos","Quem usa o painel","Cada pessoa entra com a própria conta e vê só o que precisa. O acesso é liberado por convite.")
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Pessoa</th><th>Função</th><th>Perfil</th><th>Pode</th></tr></thead><tbody>'
   +pessoas.map(([n,f,p,o])=>'<tr><td><div style="display:flex;align-items:center;gap:10px"><span class="av">'+esc(iniciais(n))+'</span><b>'+esc(n)+'</b></div></td><td>'+esc(f)+'</td><td><span class="tag">'+esc(p)+'</span></td><td class="muted">'+esc(o)+'</td></tr>').join("")
   +'</tbody></table></div><p class="faint">Os nomes de quem atende, expede e vende para revenda entram quando a Bad Boy passar a lista. Peça ao Hector para criar os acessos.</p></section>';
}
function vConexoes(){
  const c=(nome,status,nivel,oque,precisa)=>'<section class="panel"><div class="panel-h"><h2>'+nome+'</h2><span class="chip '+nivel+'">'+status+'</span></div><p class="muted">'+oque+'</p><div><b style="font-size:.84rem">O que falta:</b><ul>'+precisa.map(p=>'<li>'+p+'</li>').join("")+'</ul></div></section>';
  return head("Integrações","De onde vêm os dados","Produtos, preços, fotos e tamanhos já são os reais da loja. Cada conexão abaixo troca os exemplos pelos números de verdade.")
   +'<section class="panel"><div class="panel-h"><h2>Caminho de uma venda</h2></div><div class="flow"><span class="n">Anúncio, atleta ou Instagram</span><span class="a">→</span><span class="n">Loja '+esc(LOJA.site)+'</span><span class="a">→</span><span class="n">Pagamento</span><span class="a">→</span><span class="n">Expedição</span><span class="a">→</span><span class="n">Entrega</span><span class="a">→</span><span class="n">Troca, se precisar</span></div><p class="faint">Cada pedido pago na Shopify entra aqui sozinho, com o cupom e a origem. O atendente do WhatsApp responde rastreio e tamanho, e passa para a equipe o que precisa de gente.</p></section>'
   +'<div class="conn">'
   +c("Loja Shopify","Lida em "+esc(dtFull(S.config.catalogoLido)),"good","Produtos, preços, fotos e disponibilidade por tamanho vêm de "+LOJA.site+". Com a conexão completa entram pedidos, clientes, cupons, carrinhos abandonados e a quantidade em estoque.",["Criar um app personalizado na Shopify com leitura de pedidos, produtos, estoque e checkouts","Despublicar os produtos “cópia” e juntar os títulos repetidos (lista em Grade e estoque)"])
   +c("WhatsApp com atendente","Em montagem","mid","Responde “onde está meu pedido” com o rastreio, ajuda a escolher o tamanho pela tabela de medidas, abre a troca e manda a mensagem do carrinho abandonado.",["Ligar o número (48) 9101-6526 pelo QR code","Tabela de medidas de cada linha (camiseta, shorts, kimono A0 a A5)"])
   +c("Meta Ads e Instagram","Aguardando acesso","neutral","Traz investimento, compras e venda de cada campanha (pelo pixel e pela API de conversões), e os números do "+esc(LOJA.ig)+".",["Hector como parceiro no Gerenciador de Negócios da Bad Boy","Catálogo da Shopify ligado ao Meta para os anúncios de produto"])
   +c("Google Ads e Merchant Center","Aguardando acesso","neutral","Shopping (fotos e preços da loja no Google) e Pesquisa por “roupa de jiu-jitsu”, “kimono” e pela marca.",["Acesso de leitura ao Google Ads","Tirar do feed os produtos “cópia”, que competem com o original"])
   +c("Transportadoras","Planilha","neutral","Rastreio de cada pedido e de cada troca (logística reversa), para o painel avisar quando um pacote parar no caminho.",["Contrato dos Correios e de quem mais leva os pedidos","Código de logística reversa para as trocas"])
   +c("Cupons dos atletas","Pronto para ligar","mid","Cada cupom criado na Shopify vira uma linha em Atletas e cupons, com venda e retorno.",["Lista dos atletas patrocinados, cupom de cada um e o que a Bad Boy investe por mês"])
   +'</div>';
}

let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const v=curView();const fn={inicio:vInicio,pedidos:vPedidos,grade:vGrade,trocas:vTrocas,carrinhos:vCarrinhos,leads:vLeads,revenda:vRevenda,atletas:vAtletas,lancamentos:vLancamentos,marketing:vMarketing,instagram:vInstagram,conexoes:vConexoes,equipe:vEquipe}[v];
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
const tamOpts=["","PP","P","M","G","GG","G1","G2","G3","A0","A1","A2","A3","A4","A5"];

/* ---------- campos ---------- */
const pedFields=[{k:"num",l:"Número do pedido",req:1,half:1},{k:"cliente",l:"Cliente",req:1,half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"cidade",l:"Cidade",half:1},{k:"prodId",l:"Produto",opts:[]},{k:"tam",l:"Tamanho",opts:tamOpts,half:1},{k:"qtd",l:"Quantidade",t:"number",def:1,half:1},{k:"valor",l:"Valor total (R$)",t:"number",half:1},{k:"cupom",l:"Cupom",half:1},{k:"origem",l:"De onde veio",opts:ORIGENS,half:1},{k:"fase",l:"Etapa",opts:FASES,half:1},{k:"transportadora",l:"Transportadora",opts:["",...TRANSP],half:1},{k:"rastreio",l:"Código de rastreio",half:1}];
const pedF=()=>pedFields.map(f=>f.k==="prodId"?Object.assign({},f,{opts:prodOpts()}):f);
function montaPed(d){const p=prodDe(d.prodId);d.itens=[{prodId:d.prodId,tam:d.tam,qtd:N(d.qtd)||1,preco:p?N(p.preco):0}];if(!N(d.valor)&&p)d.valor=N(p.preco)*(N(d.qtd)||1);["prodId","tam","qtd"].forEach(k=>delete d[k]);if(d.cupom)d.cupom=String(d.cupom).toUpperCase().trim();if(d.cupom&&atlDe(d.cupom)&&d.origem==="Loja (orgânico)")d.origem="Cupom de atleta";return d}
const trFields=[{k:"pedidoNum",l:"Número do pedido",half:1},{k:"cliente",l:"Cliente",req:1,half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"tipo",l:"Tipo",opts:TR_TIPOS,half:1},{k:"prodId",l:"Produto que voltou",opts:[]},{k:"tamDe",l:"Tamanho comprado",opts:tamOpts,half:1},{k:"tamPara",l:"Quer trocar por",opts:tamOpts,half:1},{k:"motivo",l:"Motivo",opts:TR_MOTIVOS,half:1},{k:"codigoReversa",l:"Código da logística reversa",half:1},{k:"obs",l:"Anotação",area:1}];
const trF=()=>trFields.map(f=>f.k==="prodId"?Object.assign({},f,{opts:prodOpts()}):f);
const leadFields=[{k:"nome",l:"Nome",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"cidade",l:"Cidade",half:1},{k:"tipo",l:"Assunto",opts:LEAD_TIPOS,half:1},{k:"pedidoNum",l:"Pedido (se tiver)",half:1},{k:"resumoIA",l:"Resumo da conversa",area:1}];
const revFields=[{k:"loja",l:"Loja, academia ou equipe",req:1},{k:"contato",l:"Contato",half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"cidade",l:"Cidade",half:1},{k:"uf",l:"UF",half:1},{k:"tipo",l:"Tipo",opts:RV_TIPOS,half:1},{k:"etapa",l:"Etapa",opts:RV_ETAPAS,half:1},{k:"valor",l:"Valor do pedido (R$)",t:"number",half:1},{k:"ultimoPedido",l:"Último pedido",t:"date",half:1},{k:"motivoPerda",l:"Se não fechou, por quê?",opts:["",...RV_MOTIVOS]},{k:"obs",l:"Anotação",area:1}];
const atlFields=[{k:"nome",l:"Nome do atleta",req:1},{k:"modalidade",l:"Modalidade",opts:MODALIDADES,half:1},{k:"ig",l:"Instagram",half:1},{k:"seguidores",l:"Seguidores",t:"number",half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"cupom",l:"Cupom",req:1,half:1},{k:"desconto",l:"Desconto do cupom (%)",t:"number",half:1},{k:"custoMes",l:"Investimento por mês (R$)",t:"number",half:1},{k:"contratoAte",l:"Contrato até",t:"date",half:1},{k:"evento",l:"Próxima luta (evento)",half:1},{k:"proximaLuta",l:"Data da luta",t:"date",half:1}];
const lcFields=[{k:"nome",l:"Nome do lançamento",req:1},{k:"colecao",l:"Coleção ou linha",half:1},{k:"data",l:"Data de lançamento",t:"date",half:1},{k:"pecas",l:"Peças (ex.: 3 camisetas e 1 shorts)"},{k:"fase",l:"Etapa",opts:LC_FASES}];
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
  if(a==="novoLead")openForm("Adicionar conversa",leadFields,null,d=>add("leads",Object.assign(d,{status:"Novo",criadoEm:now()})));
  if(a==="leadParaRevenda"){const l=S.leads.find(x=>x.id===id);if(!l)return;
    openForm("Levar "+l.nome+" para revenda",revFields.filter(f=>!["etapa","valor","ultimoPedido","motivoPerda"].includes(f.k)),{contato:l.nome,telefone:l.telefone,cidade:l.cidade,tipo:l.tipo==="Uniforme de equipe"?"Academia ou equipe":"Loja de artigos esportivos",obs:l.resumoIA},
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
  if(a==="novoAtleta")openForm("Cadastrar atleta",atlFields,{modalidade:"Jiu-jitsu",desconto:10},d=>{d.cupom=String(d.cupom).toUpperCase().trim();return add("atletas",d)});
  if(a==="editarAtleta"){const x=S.atletas.find(y=>y.id===id);if(!x)return;openForm("Editar "+x.nome,atlFields,Object.assign({},x,{contratoAte:dIn(x.contratoAte),proximaLuta:dIn(x.proximaLuta)}),d=>{d.cupom=String(d.cupom).toUpperCase().trim();return upd("atletas",id,d)});botaoExcluir("atletas",id)}
  if(a==="novoLanc")openForm("Planejar lançamento",lcFields,{fase:"planejado",data:dIn(addDias(now(),30))},d=>add("lancamentos",Object.assign(d,{datas:{[d.fase]:now()},criadoEm:now()})));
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
  try{await upd("revenda",id,d);if(etapa==="pedido")toast("Primeiro pedido! Quando repetir, mova para “Revendedor ativo”.")}catch(e){n.etapa=antes;throw e}}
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
    if(a==="etapaRev")await moverRev(id,t.value);
  }catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para salvar. Confira se você tem permissão para editar.");render()}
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
  const r=[...S.atletas.map(x=>[x.nome,"Atleta · cupom "+x.cupom,"atletas"]),...S.pedidos.map(p=>["#"+p.num+" · "+p.cliente,"Pedido · "+faseNome(p.fase)+" · "+brl(p.valor)+(p.cupom?" · "+p.cupom:""),"pedidos"]),...S.trocas.map(t=>[t.cliente,"Troca · "+trNome(t.fase)+" · pedido #"+(t.pedidoNum||"—"),"trocas"]),...S.leads.map(l=>[l.nome,"WhatsApp · "+(l.tipo||"")+" · "+l.status,"leads"]),...S.revenda.map(r=>[r.loja,"Revenda · "+(r.cidade||""),"revenda"]),...S.catalogo.map(p=>[p.nome,"Produto · "+brl(p.preco)+(gradeInfo(p).falta.length?" · falta "+gradeInfo(p).falta.join(", "):""),"grade"])].filter(x=>String(x[0]+" "+x[1]).toLowerCase().includes(q)).slice(0,8);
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
  let h='<div><h1>Entrar no painel</h1><p class="muted" style="margin-top:6px">Pedidos, grade, trocas, revenda e atletas da Bad Boy num lugar só.</p></div>';
  if(MODO==="demo"){
    h+='<div class="who"><div class="pic"><img src="img/olho-branco.png" alt="" style="width:70%;height:70%;object-fit:contain"></div><div><div class="faint">Prévia para aprovação</div><b>Dados de exemplo, produtos e tamanhos reais</b></div></div>'
     +'<button class="btn pri" id="entrar">Entrar na prévia</button>'
     +'<p class="fine">Nesta prévia nada sai do seu aparelho. O que você editar fica salvo só neste navegador.</p>';
    c.innerHTML=h;$("entrar").onclick=()=>{ME.name="Equipe Bad Boy";ME.ok=true;entrar()};return;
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
  else h+='<div class="banner"><span>Para entrar, acesse com sua conta. O acesso é liberado por convite da Bad Boy.</span></div>';
  c.innerHTML=h;const b=$("entrar");if(b){b.onclick=entrar}
}
function entrar(){try{sessionStorage.setItem("bb_login","1")}catch(_){}$("login").hidden=true;$("app").hidden=false;renderConta();render()}
async function sair(){try{sessionStorage.removeItem("bb_login")}catch(_){}closePops();if(MODO==="api"){try{await fetch("/api/logout",{method:"POST"})}catch(_){}if(apiTimer)clearInterval(apiTimer)}showLogin()}
function renderConta(){
  $("avPic").innerHTML=picHtml();$("avNome").textContent=ME.name||"Conta";
  $("avPop").innerHTML='<div class="pop-h"><span><b>'+esc(ME.name||"Usuário")+'</b><br><span class="faint">Bad Boy · loja online</span></span></div><ul><li><a href="#equipe">Equipe e acessos</a></li><li><a href="#conexoes">Integrações</a></li>'+(MODO==="demo"?'<li><button id="resetBtn">Voltar aos dados de exemplo</button></li>':"")+'<li><button id="sairBtn">Sair</button></li></ul>';
  if($("resetBtn"))$("resetBtn").onclick=()=>{closePops();S.db&&S.db._reset&&S.db._reset();toast("Exemplos restaurados")};
  $("sairBtn").onclick=sair;$("avPop").querySelectorAll("a").forEach(a=>a.onclick=()=>closePops());
}
/* fundo do login: faixas diagonais em vermelho, no ângulo do itálico do logo */
function drawGrain(){
  const cv=$("grain");if(!cv||$("login").hidden)return;const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;
  const x=cv.getContext("2d");x.scale(dpr,dpr);x.clearRect(0,0,r.width,r.height);
  const sk=.32;x.save();x.translate(r.width*.8+sk*r.height,0);x.transform(1,0,-sk,1,0,0);
  [[0,10,.95],[22,4,.6],[34,2,.35]].forEach(([o,w,a])=>{x.fillStyle="rgba(200,35,27,"+a+")";x.fillRect(o,0,w,r.height)});x.restore();
}
window.addEventListener("resize",drawGrain);

/* ---------- dados ---------- */
try{const p=localStorage.getItem("bb_periodo");if(p)S.periodo=p}catch(_){}
const COLS=["pedidos","trocas","leads","carrinhos","revenda","atletas","lancamentos","campanhas","instagram","catalogo"];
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
}/* exemplos: clientes, pedidos, atletas e números fictícios; produtos, preços, fotos e tamanhos reais da loja (lidos em 05/12/2026) */
const SEMENTE_V=1;
const CATALOGO_REAL=[{"id": "rashguard-bad-boy-tactical-grappling", "nome": "Rashguard Bad Boy Tactical Grappling", "tipo": "Rashguard", "linha": "Kimonos e rashguards", "colecao": "Tactical", "preco": 249.0, "de": 0.0, "img": "img/cat/rashguard-bad-boy-tactical-grappling.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", true], ["G2", false]], "criado": "2026-12-04", "lanc": true, "outlet": false, "repos": false, "sku": "ALPHA2.6"}, {"id": "camiseta-bad-boy-competidor-t-d", "nome": "Camiseta Bad Boy Competidor T. D.", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "Jiu Jitsu", "preco": 149.0, "de": 0.0, "img": "img/cat/camiseta-bad-boy-competidor-t-d.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-12-03", "lanc": true, "outlet": false, "repos": false, "sku": "89.26.10.051"}, {"id": "camiseta-bad-boy-14", "nome": "Camiseta Bad Boy Performance", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "", "preco": 149.0, "de": 0.0, "img": "img/cat/camiseta-bad-boy-14.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-12-03", "lanc": true, "outlet": false, "repos": false, "sku": "89.26.10.040"}, {"id": "camiseta-bad-boy-only-for-fighters", "nome": "Camiseta Bad Boy Only For Fighters", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "", "preco": 149.0, "de": 0.0, "img": "img/cat/camiseta-bad-boy-only-for-fighters.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-11-27", "lanc": true, "outlet": false, "repos": false, "sku": "89.26.10.049"}, {"id": "camiseta-bad-boy-tactical-division-ii", "nome": "Camiseta Bad Boy Tactical Division II", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "Tactical", "preco": 149.0, "de": 149.0, "img": "img/cat/camiseta-bad-boy-tactical-division-ii.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-11-27", "lanc": true, "outlet": false, "repos": false, "sku": "89.26.10.048"}, {"id": "camiseta-bad-boy-multisports-1", "nome": "Camiseta Bad Boy MultiSports", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "", "preco": 149.0, "de": 0.0, "img": "img/cat/camiseta-bad-boy-multisports-1.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-11-27", "lanc": true, "outlet": false, "repos": false, "sku": "89.26.10.044"}, {"id": "shorts-sport-bad-boy-w-no-fear", "nome": "Shorts Sport Bad Boy W. No Fear", "tipo": "Camiseta", "linha": "Shorts e bermudas", "colecao": "No Fear", "preco": 149.0, "de": 199.0, "img": "img/cat/shorts-sport-bad-boy-w-no-fear.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", false], ["G1", false], ["G2", false], ["G3", false]], "criado": "2026-11-20", "lanc": true, "outlet": false, "repos": false, "sku": ""}, {"id": "shorts-sport-bad-boy-no-fear", "nome": "Shorts Sport Bad Boy No Fear", "tipo": "Camiseta", "linha": "Shorts e bermudas", "colecao": "No Fear", "preco": 149.0, "de": 199.0, "img": "img/cat/shorts-sport-bad-boy-no-fear.webp", "grade": [["P", true], ["M", false], ["G", false], ["GG", false], ["G1", false], ["G2", false], ["G3", false]], "criado": "2026-11-20", "lanc": true, "outlet": false, "repos": false, "sku": ""}, {"id": "shorts-sport-dry-fit-bad-boy-in-dog-we-trust", "nome": "Shorts Sport Bad Boy In Dog We Trust", "tipo": "Camiseta", "linha": "Shorts e bermudas", "colecao": "", "preco": 149.0, "de": 199.0, "img": "img/cat/shorts-sport-dry-fit-bad-boy-in-dog-we-trust.webp", "grade": [["P", true], ["M", true], ["G", false], ["GG", false], ["G1", false], ["G2", false], ["G3", false]], "criado": "2026-11-20", "lanc": true, "outlet": false, "repos": false, "sku": ""}, {"id": "camiseta-sport-uv-bad-boy-eyes", "nome": "Camiseta Sport UV Bad Boy W. No Fear", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "No Fear", "preco": 149.0, "de": 199.0, "img": "img/cat/camiseta-sport-uv-bad-boy-eyes.webp", "grade": [["P", true], ["M", true], ["G", false], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-11-20", "lanc": true, "outlet": false, "repos": false, "sku": ""}, {"id": "camiseta-sport-dry-fit-bad-boy-eyes", "nome": "Camiseta Sport Dry Fit Bad Boy No Fear", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "No Fear", "preco": 149.0, "de": 199.0, "img": "img/cat/camiseta-sport-dry-fit-bad-boy-eyes.webp", "grade": [["P", true], ["M", true], ["G", false], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-11-20", "lanc": true, "outlet": false, "repos": false, "sku": ""}, {"id": "camiseta-sport-dry-fit-bad-boy-in-dog-we-trust", "nome": "Camiseta Sport Dry Fit Bad Boy In Dog We Trust", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "", "preco": 149.0, "de": 199.0, "img": "img/cat/camiseta-sport-dry-fit-bad-boy-in-dog-we-trust.webp", "grade": [["P", true], ["M", true], ["G", false], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-11-20", "lanc": true, "outlet": false, "repos": false, "sku": ""}, {"id": "camiseta-bad-boy-f-f-1995", "nome": "Camiseta Bad Boy F.F. 1995", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "", "preco": 149.0, "de": 0.0, "img": "img/cat/camiseta-bad-boy-f-f-1995.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-11-19", "lanc": true, "outlet": false, "repos": false, "sku": "89.26.10.050"}, {"id": "camiseta-bad-boy-luta-livre", "nome": "Camiseta Bad Boy Luta Livre", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "", "preco": 149.0, "de": 0.0, "img": "img/cat/camiseta-bad-boy-luta-livre.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-11-19", "lanc": true, "outlet": false, "repos": false, "sku": "89.26.10.043"}, {"id": "regata-bad-boy-combate-division", "nome": "Regata Bad Boy Combate Division", "tipo": "Regata", "linha": "Camisetas e regatas", "colecao": "", "preco": 119.0, "de": 0.0, "img": "img/cat/regata-bad-boy-combate-division.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-11-19", "lanc": true, "outlet": false, "repos": false, "sku": "89.26.20.004"}, {"id": "cropped-canelada-sexy-machine-2", "nome": "Baby Tee Sexy Machine Nostalgic Pink", "tipo": "Camiseta", "linha": "Feminino (Sexy Machine)", "colecao": "Sexy Machine", "preco": 149.0, "de": 0.0, "img": "img/cat/cropped-canelada-sexy-machine-2.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true]], "criado": "2025-05-26", "lanc": true, "outlet": false, "repos": false, "sku": ""}, {"id": "bermuda-bad-boy-tactical-operation", "nome": "Bermuda Bad Boy Tactical Operation", "tipo": "Bermuda", "linha": "Shorts e bermudas", "colecao": "Tactical", "preco": 99.0, "de": 0.0, "img": "img/cat/bermuda-bad-boy-tactical-operation.webp", "grade": [["P", false], ["M", true], ["G", true], ["GG", true], ["G1", false], ["G2", false], ["G3", false]], "criado": "2025-08-03", "lanc": true, "outlet": false, "repos": true, "sku": "89.25.17.004"}, {"id": "bermuda-bad-boy-pro-series-black", "nome": "Bermuda Bad Boy Moletom Pro Series", "tipo": "Bermuda", "linha": "Shorts e bermudas", "colecao": "Pro Series", "preco": 99.0, "de": 0.0, "img": "img/cat/bermuda-bad-boy-pro-series-black.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true]], "criado": "2025-12-08", "lanc": true, "outlet": false, "repos": true, "sku": "89.25.17.006"}, {"id": "bermuda-bad-boy-moletom-active-1", "nome": "Bermuda Bad Boy Moletom Active", "tipo": "Bermuda", "linha": "Shorts e bermudas", "colecao": "", "preco": 99.0, "de": 0.0, "img": "img/cat/bermuda-bad-boy-moletom-active-1.webp", "grade": [["P", true], ["M", false], ["G", true], ["GG", false]], "criado": "2025-01-28", "lanc": true, "outlet": false, "repos": true, "sku": "89.24.17.017"}, {"id": "camiseta-bad-boy-champion", "nome": "Camiseta Bad Boy Champion", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "", "preco": 99.0, "de": 149.0, "img": "img/cat/camiseta-bad-boy-champion.webp", "grade": [["P", false], ["M", false], ["G", true], ["GG", false], ["G1", true], ["G2", false], ["G3", true]], "criado": "2025-08-11", "lanc": true, "outlet": false, "repos": true, "sku": "89.25.10.017"}, {"id": "moletom-bad-boy-first-in-fight-ii", "nome": "Moletom Bad Boy First in Fight II", "tipo": "Moletom Canguru", "linha": "Moletons e jaquetas", "colecao": "", "preco": 219.0, "de": 299.0, "img": "img/cat/moletom-bad-boy-first-in-fight-ii.webp", "grade": [["P", true], ["M", false], ["G", false], ["GG", false]], "criado": "2026-07-16", "lanc": true, "outlet": false, "repos": false, "sku": "89.26.62.001"}, {"id": "camisa-polo-bad-boy-el-face-verde-militar", "nome": "Camisa Polo Bad Boy El Face Verde Militar", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "El Face", "preco": 199.0, "de": 0.0, "img": "img/cat/camisa-polo-bad-boy-el-face-verde-militar.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true]], "criado": "2026-11-13", "lanc": false, "outlet": false, "repos": false, "sku": "89.26.12.001"}, {"id": "camisa-polo-bad-boy-el-face-marrom", "nome": "Camisa Polo Bad Boy El Face Marrom", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "El Face", "preco": 199.0, "de": 0.0, "img": "img/cat/camisa-polo-bad-boy-el-face-marrom.webp", "grade": [["P", false], ["M", true], ["G", false], ["GG", true]], "criado": "2026-11-13", "lanc": false, "outlet": false, "repos": false, "sku": "89.26.12.001"}, {"id": "camisa-polo-bad-boy-essencial-preto", "nome": "Camisa Polo Bad Boy Essencial Preto", "tipo": "Camiseta", "linha": "Camisetas e regatas", "colecao": "", "preco": 199.0, "de": 0.0, "img": "img/cat/camisa-polo-bad-boy-essencial-preto.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true]], "criado": "2026-11-13", "lanc": false, "outlet": false, "repos": false, "sku": "89.26.12.004"}, {"id": "shorts-bad-boy-striker-full-camo", "nome": "Shorts Bad Boy Striker Full Camo", "tipo": "Shorts Masculino", "linha": "Shorts e bermudas", "colecao": "", "preco": 149.0, "de": 0.0, "img": "img/cat/shorts-bad-boy-striker-full-camo.webp", "grade": [["P", false], ["M", true], ["G", true], ["GG", true]], "criado": "2026-09-12", "lanc": false, "outlet": false, "repos": false, "sku": ""}, {"id": "shorts-bad-boy-striker-waves", "nome": "Shorts Bad Boy Striker Waves", "tipo": "Shorts Masculino", "linha": "Shorts e bermudas", "colecao": "", "preco": 149.0, "de": 0.0, "img": "img/cat/shorts-bad-boy-striker-waves.webp", "grade": [["P", false], ["M", true], ["G", true], ["GG", true]], "criado": "2026-09-12", "lanc": false, "outlet": false, "repos": false, "sku": ""}, {"id": "shorts-bad-boy-striker-camo", "nome": "Shorts Bad Boy Striker Camo", "tipo": "Shorts Masculino", "linha": "Shorts e bermudas", "colecao": "", "preco": 149.0, "de": 0.0, "img": "img/cat/shorts-bad-boy-striker-camo.webp", "grade": [["P", false], ["M", true], ["G", true], ["GG", true]], "criado": "2026-09-12", "lanc": false, "outlet": false, "repos": false, "sku": ""}, {"id": "moletom-bad-boy-iron-legion-1", "nome": "Moletom Bad Boy iron Legion", "tipo": "Moletom Canguru", "linha": "Moletons e jaquetas", "colecao": "", "preco": 249.0, "de": 349.0, "img": "img/cat/moletom-bad-boy-iron-legion-1.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", false]], "criado": "2026-10-01", "lanc": false, "outlet": false, "repos": false, "sku": "89.26.48.001"}, {"id": "moletom-bad-boy-bjj-marrom", "nome": "Moletom Bad Boy BJJ Marrom", "tipo": "Moletom Canguru", "linha": "Moletons e jaquetas", "colecao": "", "preco": 299.0, "de": 0.0, "img": "img/cat/moletom-bad-boy-bjj-marrom.webp", "grade": [["P", false], ["M", true], ["G", true], ["GG", true], ["G1", true]], "criado": "2026-09-01", "lanc": false, "outlet": false, "repos": false, "sku": ""}, {"id": "moletom-bad-boy-bjj-black", "nome": "Moletom Bad Boy BJJ Black", "tipo": "Moletom Canguru", "linha": "Moletons e jaquetas", "colecao": "", "preco": 299.0, "de": 0.0, "img": "img/cat/moletom-bad-boy-bjj-black.webp", "grade": [["P", false], ["M", true], ["G", true], ["GG", true], ["G1", true]], "criado": "2026-09-01", "lanc": false, "outlet": false, "repos": false, "sku": ""}, {"id": "kimono-bad-boy-pro-series", "nome": "Kimono Bad Boy Pro Series Branco", "tipo": "Kimono Adulto", "linha": "Kimonos e rashguards", "colecao": "Pro Series", "preco": 675.0, "de": 0.0, "img": "img/cat/kimono-bad-boy-pro-series.webp", "grade": [["A0", true], ["A1", true], ["A2", true], ["A3", true], ["A4", true], ["A5", false]], "criado": "2025-05-24", "lanc": false, "outlet": true, "repos": true, "sku": "K001PS"}, {"id": "kimono-bad-boy-pro-series-preto", "nome": "Kimono Bad Boy Pro Series Preto", "tipo": "Kimono Adulto", "linha": "Kimonos e rashguards", "colecao": "Pro Series", "preco": 749.0, "de": 0.0, "img": "img/cat/kimono-bad-boy-pro-series-preto.webp", "grade": [["A0", true], ["A1", true], ["A2", true], ["A3", true], ["A4", true], ["A5", false]], "criado": "2025-09-12", "lanc": false, "outlet": false, "repos": true, "sku": "K001PSP"}, {"id": "edicao-limitada-kimono-bad-boy-el-face-preto", "nome": "Kimono Bad Boy 'El Face' Verde Militar", "tipo": "Kimono Adulto", "linha": "Kimonos e rashguards", "colecao": "El Face", "preco": 499.0, "de": 649.0, "img": "img/cat/edicao-limitada-kimono-bad-boy-el-face-preto.webp", "grade": [["A0", true], ["A1", false], ["A2", false], ["A3", false], ["A4", false]], "criado": "2024-12-18", "lanc": false, "outlet": true, "repos": false, "sku": ""}, {"id": "bermuda-bad-boy-moletom-line", "nome": "Bermuda Bad Boy Moletom Line", "tipo": "Bermuda", "linha": "Shorts e bermudas", "colecao": "", "preco": 129.0, "de": 159.0, "img": "img/cat/bermuda-bad-boy-moletom-line.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", false], ["G2", true], ["G3", false]], "criado": "2026-10-09", "lanc": false, "outlet": false, "repos": false, "sku": "89.26.17.002"}, {"id": "bermuda-bad-boy-moletom-elite-team", "nome": "Bermuda Bad Boy Moletom Elite Team", "tipo": "Bermuda", "linha": "Shorts e bermudas", "colecao": "", "preco": 99.0, "de": 0.0, "img": "img/cat/bermuda-bad-boy-moletom-elite-team.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true]], "criado": "2026-08-28", "lanc": false, "outlet": false, "repos": false, "sku": "89.24.17.023"}, {"id": "bermuda-bad-boy-moletom-comando", "nome": "Bermuda Bad Boy Moletom Comando", "tipo": "Bermuda", "linha": "Shorts e bermudas", "colecao": "", "preco": 99.0, "de": 0.0, "img": "img/cat/bermuda-bad-boy-moletom-comando.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true]], "criado": "2026-08-20", "lanc": false, "outlet": false, "repos": false, "sku": "89.25.17.001"}, {"id": "regata-bad-boy-red-force", "nome": "Regata Bad Boy Red Force", "tipo": "Regata", "linha": "Camisetas e regatas", "colecao": "", "preco": 119.0, "de": 0.0, "img": "img/cat/regata-bad-boy-red-force.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-10-29", "lanc": false, "outlet": false, "repos": false, "sku": "89.26.20.009"}, {"id": "regata-bad-boy-vertical-bjj", "nome": "Regata Bad Boy Vertical BJJ", "tipo": "Regata", "linha": "Camisetas e regatas", "colecao": "Jiu Jitsu", "preco": 119.0, "de": 0.0, "img": "img/cat/regata-bad-boy-vertical-bjj.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-10-29", "lanc": false, "outlet": false, "repos": false, "sku": "89.26.20.007"}, {"id": "regata-bad-boy-origem", "nome": "Regata Bad Boy Origem", "tipo": "Regata", "linha": "Camisetas e regatas", "colecao": "Jiu Jitsu", "preco": 119.0, "de": 0.0, "img": "img/cat/regata-bad-boy-origem.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-10-22", "lanc": false, "outlet": false, "repos": false, "sku": "89.26.20.006"}, {"id": "macaquinho-sexy-machine-soft-black", "nome": "Macaquinho Sexy Machine Soft Black", "tipo": "Top Feminino", "linha": "Feminino (Sexy Machine)", "colecao": "Sexy Machine", "preco": 219.0, "de": 0.0, "img": "img/cat/macaquinho-sexy-machine-soft-black.webp", "grade": [["PP", true], ["P", false], ["M", false], ["G", false]], "criado": "2026-10-19", "lanc": false, "outlet": false, "repos": false, "sku": "MSSP"}, {"id": "top-frente-unica-sexy-machine-soft-rose", "nome": "Top Frente Única Sexy Machine Soft Rose", "tipo": "Top Feminino", "linha": "Feminino (Sexy Machine)", "colecao": "Sexy Machine", "preco": 149.0, "de": 0.0, "img": "img/cat/top-frente-unica-sexy-machine-soft-rose.webp", "grade": [["PP", true], ["P", true], ["M", true], ["G", false]], "criado": "2026-10-18", "lanc": false, "outlet": false, "repos": false, "sku": "TFUP"}, {"id": "top-frente-unica-sexy-machine-soft-black", "nome": "Top Frente Única Sexy Machine Soft Black", "tipo": "Top Feminino", "linha": "Feminino (Sexy Machine)", "colecao": "Sexy Machine", "preco": 149.0, "de": 0.0, "img": "img/cat/top-frente-unica-sexy-machine-soft-black.webp", "grade": [["PP", true], ["P", false], ["M", false], ["G", false]], "criado": "2026-10-16", "lanc": false, "outlet": false, "repos": false, "sku": "TFUP"}, {"id": "shorts-sexy-machine-soft-rose-1", "nome": "Shorts Sexy Machine Soft Rose Sem Gancho Frontal", "tipo": "Shorts Feminino", "linha": "Feminino (Sexy Machine)", "colecao": "Sexy Machine", "preco": 159.0, "de": 0.0, "img": "img/cat/shorts-sexy-machine-soft-rose-1.webp", "grade": [["PP", true], ["P", false], ["M", false], ["G", false]], "criado": "2026-10-18", "lanc": false, "outlet": false, "repos": false, "sku": "SRLP"}, {"id": "shorts-sexy-machine-soft-black", "nome": "Shorts Sexy Machine Soft Black", "tipo": "Shorts Feminino", "linha": "Feminino (Sexy Machine)", "colecao": "Sexy Machine", "preco": 159.0, "de": 0.0, "img": "img/cat/shorts-sexy-machine-soft-black.webp", "grade": [["PP", true], ["P", true], ["M", false], ["G", false]], "criado": "2026-10-16", "lanc": false, "outlet": false, "repos": false, "sku": "SRLP"}, {"id": "shorts-sexy-machine-soft-rose", "nome": "Shorts Sexy Machine Soft Rose", "tipo": "Shorts Feminino", "linha": "Feminino (Sexy Machine)", "colecao": "Sexy Machine", "preco": 159.0, "de": 0.0, "img": "img/cat/shorts-sexy-machine-soft-rose.webp", "grade": [["PP", true], ["P", false], ["M", false], ["G", true]], "criado": "2026-10-16", "lanc": false, "outlet": false, "repos": false, "sku": "SRTG"}, {"id": "cueca-boxer-bad-boy-preta", "nome": "Cueca Boxer Bad Boy BJJ Preta", "tipo": "Cueca Boxer", "linha": "Cuecas e acessórios", "colecao": "", "preco": 49.0, "de": 0.0, "img": "img/cat/cueca-boxer-bad-boy-preta.webp", "grade": [["P", true], ["M", true], ["G", false], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-11-07", "lanc": false, "outlet": false, "repos": false, "sku": ""}, {"id": "cueca-boxer-bad-boy-azul-marinho", "nome": "Cueca Boxer Bad Boy BJJ Marinho", "tipo": "Cueca Boxer", "linha": "Cuecas e acessórios", "colecao": "", "preco": 49.0, "de": 0.0, "img": "img/cat/cueca-boxer-bad-boy-azul-marinho.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", true], ["G1", true], ["G2", true], ["G3", true]], "criado": "2026-11-07", "lanc": false, "outlet": false, "repos": false, "sku": ""}, {"id": "kimono-infantil-bad-boy-m-a-g", "nome": "Kimono Infantil Bad Boy M.A.G.", "tipo": "Kimono Infantil", "linha": "Kimonos e rashguards", "colecao": "Jiu Jitsu", "preco": 199.0, "de": 249.0, "img": "img/cat/kimono-infantil-bad-boy-m-a-g.webp", "grade": [["M02", false], ["M01", true], ["M0", true], ["M1", true], ["M2", true], ["M3", true], ["M4", false]], "criado": "2026-09-17", "lanc": false, "outlet": false, "repos": false, "sku": "KIDSSJ"}, {"id": "calca-de-moletom-oversized-bad-boy-classic", "nome": "Calça de Moletom Oversized Bad Boy Classic", "tipo": "Calça de Moletom", "linha": "Moletons e jaquetas", "colecao": "", "preco": 169.0, "de": 199.0, "img": "img/cat/calca-de-moletom-oversized-bad-boy-classic.webp", "grade": [["P", true], ["M", true], ["G", true], ["GG", false]], "criado": "2026-08-20", "lanc": false, "outlet": false, "repos": false, "sku": "89.26.19.002"}, {"id": "calca-de-moletom-bad-boy-first-in-fight-ii", "nome": "Calça de Moletom Oversized Bad Boy First in Fight II", "tipo": "Calça de Moletom", "linha": "Moletons e jaquetas", "colecao": "", "preco": 169.0, "de": 199.0, "img": "img/cat/calca-de-moletom-bad-boy-first-in-fight-ii.webp", "grade": [["P", true], ["M", true], ["G", false], ["GG", false]], "criado": "2026-08-13", "lanc": false, "outlet": false, "repos": false, "sku": "89.26.19.001"}];
function semente(){
  let sd=1982;const rnd=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const wpick=ws=>{const t=ws.reduce((a,w)=>a+w[1],0);let r=rnd()*t;for(const [v,w] of ws){if((r-=w)<0)return v}return ws[0][0]};
  const D=n=>new Date(Date.now()-n*864e5).toISOString();
  const F=n=>new Date(Date.now()+n*864e5).toISOString();
  const M=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n);return mesKey(d.toISOString())};
  const ex={exemplo:true};
  const catalogo=CATALOGO_REAL.map(p=>Object.assign({},p));
  const NOMES=["Lucas","Gabriel","Rafael","Matheus","Bruno","Thiago","Felipe","Diego","Rodrigo","Leonardo","Gustavo","Vinícius","André","Marcelo","Caio","João Pedro","Pedro","Eduardo","Renan","Igor","Juliana","Camila","Fernanda","Beatriz","Larissa","Amanda","Patrícia","Carla","Natália","Bianca"];
  const SOBR=["Silva","Souza","Oliveira","Santos","Pereira","Lima","Costa","Rodrigues","Almeida","Nascimento","Carvalho","Ribeiro","Gomes","Martins","Rocha","Barbosa","Teixeira","Moreira","Cardoso","Mendes"];
  const CID=[["São Paulo","SP",22],["Rio de Janeiro","RJ",14],["Florianópolis","SC",9],["Belo Horizonte","MG",7],["Curitiba","PR",6],["Porto Alegre","RS",5],["Brasília","DF",5],["Salvador","BA",4],["Recife","PE",4],["Campinas","SP",4],["Goiânia","GO",3],["Fortaleza","CE",3],["Manaus","AM",2],["Joinville","SC",3],["Niterói","RJ",3],["Vitória","ES",2]];
  const nome=()=>pick(NOMES)+" "+pick(SOBR);
  const tel=()=>"("+pick(["11","21","48","31","41","51","61","71","81","19"])+") 9"+Math.floor(1000+rnd()*8999)+"-"+Math.floor(1000+rnd()*8999);
  const TAMW={PP:3,P:10,M:25,G:30,GG:18,G1:8,G2:4,G3:2,A0:8,A1:20,A2:30,A3:25,A4:12,A5:5};
  const pesoProd=p=>(p.lanc?3:1.4)*(p.linha==="Camisetas e regatas"?1.6:p.linha==="Kimonos e rashguards"?.7:1)*(daysAgo(p.criado)<0?0:1);
  const ATL=[
    {id:"a1",nome:"Rafael “Tanque” Moreira",modalidade:"Jiu-jitsu",ig:"@rafatanque.bjj",seguidores:84000,cupom:"TANQUE10",desconto:10,custoMes:700,telefone:"(48) 99812-4410",contratoAte:F(21),evento:"Copa Pódio, superpesado",proximaLuta:F(9)},
    {id:"a2",nome:"Bruno “Pitbull” Andrade",modalidade:"MMA",ig:"@pitbullmma",seguidores:212000,cupom:"PITBULL",desconto:10,custoMes:1500,telefone:"(21) 99654-2231",contratoAte:F(160),evento:"Evento de MMA, card principal",proximaLuta:F(23)},
    {id:"a3",nome:"Carol Nunes",modalidade:"Jiu-jitsu",ig:"@carolnunes.bjj",seguidores:46000,cupom:"CAROL10",desconto:10,custoMes:450,telefone:"(11) 98771-0932",contratoAte:F(95),evento:"",proximaLuta:null},
    {id:"a4",nome:"Diego Faria",modalidade:"Muay thai",ig:"@diegofaria.mt",seguidores:31000,cupom:"FARIA",desconto:10,custoMes:600,telefone:"(41) 99120-7744",contratoAte:F(200),evento:"Desafio de muay thai",proximaLuta:F(40)},
    {id:"a5",nome:"Lucas Prado",modalidade:"Fitness",ig:"@lucasprado.fit",seguidores:128000,cupom:"PRADO15",desconto:15,custoMes:1400,telefone:"(11) 97433-1180",contratoAte:F(60),evento:"",proximaLuta:null}].map(a=>Object.assign(a,ex));
  const ORIW=[["Loja (orgânico)",34],["Meta Ads",26],["Google Shopping",14],["Cupom de atleta",15],["WhatsApp",8],["Grupo VIP",6]];
  const ATLW=[["TANQUE10",5],["PITBULL",8],["CAROL10",3],["FARIA",.4],["PRADO15",2.2]];
  const pedidos=[];let num=48210;
  for(let d=180;d>=0;d-=1){
    const base=d>40?3:d>12?4.6:5.2;const bf=(d>=7&&d<=11)?3:1;
    const n=Math.round(base*bf*(0.6+rnd()*0.8));
    for(let k=0;k<n;k++){
      const age=d+rnd()*0.95;
      const vivos=catalogo.filter(p=>daysAgo(p.criado)>=age);if(!vivos.length)continue;
      const tw=vivos.map(p=>[p,pesoProd(p)]);
      const ni=wpick([[1,62],[2,28],[3,10]]);const itens=[];
      for(let i=0;i<ni;i++){const p=wpick(tw);const tams=(p.grade||[]).map(g=>g[0]);const tam=tams.length>1?wpick(tams.map(t=>[t,TAMW[t]||5])):tams[0];itens.push({prodId:p.id,tam,qtd:1,preco:p.preco})}
      let origem=wpick(ORIW),cupom="";
      if(origem==="Cupom de atleta")cupom=wpick(ATLW);
      if(origem==="Grupo VIP")cupom="VIPBB";
      const bruto=itens.reduce((a,i)=>a+i.preco,0);const at=ATL.find(a=>a.cupom===cupom);
      const valor=Math.round(bruto*(1-(at?at.desconto:cupom==="VIPBB"?10:0)/100)*100)/100;
      const c=wpick(CID.map(x=>[x,x[2]]));
      const pagoEm=D(age);
      const p=Object.assign({id:"p"+num,num:String(num++),cliente:nome(),telefone:tel(),cidade:c[0],uf:c[1],itens,valor,cupom,origem,pagoEm,utmIg:origem==="Loja (orgânico)"&&rnd()<.3},ex);
      const tr=c[1]==="SC"||c[1]==="SP"?3:c[1]==="AM"||c[1]==="CE"?9:5;
      const tP=age-(0.6+rnd()*1.3);
      if(age<0.25)p.fase="pago";
      else if(age<0.6){p.fase="separacao";p.dataSeparacao=D(age-0.2)}
      else if(age<1.1){p.fase="embalado";p.dataSeparacao=D(age-0.2);p.dataEmbalado=D(age-0.5)}
      else{p.dataSeparacao=D(age-0.2);p.dataEmbalado=D(age-0.5);p.dataPostado=D(Math.max(tP,0.05));p.transportadora=wpick([["Correios PAC",50],["Correios Sedex",20],["Jadlog",20],["Loggi",10]]);p.rastreio=(p.transportadora.startsWith("Correios")?"Q":"JD")+Math.floor(1e8+rnd()*9e8)+"BR";
        const ent=tP-tr-rnd()*3;if(ent>0){p.fase="entregue";p.dataEntrega=D(ent)}else p.fase="postado"}
      pedidos.push(p);
    }
  }
  /* casos para o painel mostrar: atrasados e parado */
  const late=pedidos.filter(p=>p.fase==="postado"&&daysAgo(p.pagoEm)>3&&daysAgo(p.pagoEm)<7).slice(0,3);
  late.forEach((p,i)=>{p.fase=i===0?"pago":"separacao";delete p.dataPostado;delete p.dataEmbalado;delete p.rastreio;delete p.transportadora;if(i)p.dataSeparacao=D(1)});
  const st=pedidos.find(p=>p.fase==="entregue"&&daysAgo(p.pagoEm)>16&&daysAgo(p.pagoEm)<20&&p.transportadora==="Correios PAC");if(st){st.fase="postado";delete st.dataEntrega}
  /* trocas */
  const MOTW=[["Ficou pequeno",40],["Ficou grande",18],["Não gostou do caimento",14],["Cor diferente da foto",10],["Defeito na costura ou estampa",10],["Chegou produto errado",8]];
  const trocas=[];let tn=0;
  pedidos.filter(p=>p.dataEntrega&&daysAgo(p.dataEntrega)<70).forEach(p=>{
    const it=p.itens[0];const pr=catalogo.find(x=>x.id===it.prodId);const pequena=pr&&/no-fear|dog-we-trust|eyes/.test(pr.id);
    if(rnd()>(pequena?.22:.06))return;
    const tipo=wpick([["Troca de tamanho",62],["Troca por outro produto",14],["Devolução (arrependimento)",16],["Defeito",8]]);
    let motivo=tipo==="Defeito"?"Defeito na costura ou estampa":pequena&&rnd()<.8?"Ficou pequeno":wpick(MOTW);
    const ordT=["PP","P","M","G","GG","G1","G2","G3"];const i=ordT.indexOf(it.tam);
    const tamPara=tipo==="Troca de tamanho"?(motivo==="Ficou grande"?ordT[Math.max(0,i-1)]:ordT[Math.min(7,i+1)]):"";
    const ab=daysAgo(p.dataEntrega)-1-rnd()*4;if(ab<0)return;
    const t=Object.assign({id:"t"+(tn++),pedidoNum:p.num,cliente:p.cliente,telefone:p.telefone,prodId:it.prodId,tamDe:it.tam,tamPara,tipo,motivo,criadoEm:D(ab),entregueEm:p.dataEntrega,valor:it.preco},ex);
    const dA=ab-.5,dP=ab-2-rnd()*3,dC=dP-4-rnd()*3,dR=dC-1-rnd()*2;
    if(ab<.6)t.fase="aberto";else{t.dataAutorizado=D(dA);t.codigoReversa="LR"+Math.floor(1e8+rnd()*9e8)+"BR";
      if(dP<0)t.fase="postagem";else{t.dataPostado=D(dP);if(dC<0)t.fase="transito";else{t.dataChegou=D(dC);if(dR<0)t.fase="conferencia";else{t.fase="resolvido";t.dataResolvido=D(dR);t.resolucao=tipo==="Devolução (arrependimento)"?wpick([["Estorno",55],["Vale-troca com bônus",45]]):tipo==="Troca por outro produto"?wpick([["Vale-troca com bônus",70],["Estorno",30]]):"Nova peça enviada"}}}}
    trocas.push(t)});
  const tp=trocas.find(t=>t.fase==="postagem");if(tp){tp.criadoEm=D(9);tp.dataAutorizado=D(8.5)}
  /* carrinhos abandonados */
  const carrinhos=[];
  for(let i=0;i<34;i++){const age=rnd()*32;const p=wpick(catalogo.map(x=>[x,pesoProd(x)]));const tams=(p.grade||[]).map(g=>g[0]);const tam=wpick(tams.map(t=>[t,TAMW[t]||5]));
    const status=age<2.5?(rnd()<.55?"Aberto":"Mensagem enviada"):wpick([["Recuperado",26],["Mensagem enviada",30],["Perdido",30],["Aberto",14]]);
    carrinhos.push(Object.assign({id:"c"+i,nome:nome(),telefone:tel(),itens:[{prodId:p.id,tam,qtd:1}],valor:p.preco*(rnd()<.3?2:1),criadoEm:D(age),status},ex))}
  /* WhatsApp */
  const LT=[["Dúvida de tamanho",30],["Onde está meu pedido",24],["Troca ou devolução",14],["Quer comprar",14],["Revenda ou atacado",6],["Uniforme de equipe",5],["Patrocínio",4]];
  const RES={"Dúvida de tamanho":["Quer o rashguard Tactical. Tem 1,82 m e 88 kg, ficou entre G e GG.","Perguntou se a camiseta Performance veste justo. Usa M em outras marcas.","Quer kimono para o filho de 9 anos, 1,35 m."],"Onde está meu pedido":["Pedido postado, perguntou o prazo para Recife.","Disse que o rastreio não atualiza há 5 dias."],"Troca ou devolução":["O shorts No Fear ficou pequeno, quer o tamanho acima.","Quer devolver o moletom, comprou há 3 dias."],"Quer comprar":["Quer saber se volta o tamanho G do shorts No Fear.","Pediu o link do kimono Pro Series preto A2."],"Revenda ou atacado":["Tem loja de artigos de luta em Joinville, quer tabela de atacado."],"Uniforme de equipe":["Equipe com 40 alunos, quer rashguard com o logo da academia."],"Patrocínio":["Atleta faixa-marrom, campeão estadual, pede apoio com kimono."]};
  const leads=[];
  for(let i=0;i<46;i++){const age=i<3?rnd()*.12+.09:rnd()*40;const tipo=wpick(LT);const cr=D(age);
    const status=age<.25?"Novo":wpick(tipo==="Quer comprar"?[["Virou venda",50],["Em conversa",20],["Sem resposta",30]]:[["Resolvido",60],["Em conversa",15],["Virou venda",12],["Sem resposta",13]]);
    const l=Object.assign({id:"l"+i,nome:nome(),telefone:tel(),cidade:wpick(CID.map(x=>[x[0],x[2]])),tipo,status,criadoEm:cr,resumoIA:pick(RES[tipo])},ex);
    if(status!=="Novo")l.respondidoEm=new Date(new Date(cr).getTime()+wpick([[3,30],[9,30],[25,20],[90,12],[300,8]])*6e4).toISOString();
    if(tipo==="Onde está meu pedido"){const pp=pick(pedidos.filter(p=>p.fase==="postado"));if(pp)l.pedidoNum=pp.num}
    leads.push(l)}
  /* revenda */
  const R=(id,loja,contato,cidade,uf,tipo,etapa,valor,ult,atu,extra)=>Object.assign({id,loja,contato,telefone:tel(),cidade,uf,tipo,etapa,valor,ultimoPedido:ult!=null?D(ult):null,atualizadoEm:D(atu),pedidos:ult!=null?[{data:D(ult),valor}].concat(etapa==="ativo"?[{data:D(ult+45),valor:valor*.9},{data:D(ult+95),valor:valor*.8}]:[]):[]},extra||{},ex);
  const revenda=[
    R("r1","Arena Fight Shop","Marcos","Joinville","SC","Loja de artigos esportivos","contato",0,null,1,{obs:"Chegou pelo WhatsApp pedindo tabela"}),
    R("r2","Equipe Leão BJJ","Prof. Anderson","Niterói","RJ","Academia ou equipe","tabela",0,null,3,{obs:"40 rashguards com o logo da equipe"}),
    R("r3","Combat Store","Juliana","Goiânia","GO","Loja de artigos esportivos","cadastro",0,null,5),
    R("r4","CT Muay Thai Kombat","Diego","Curitiba","PR","Academia ou equipe","tabela",0,null,8),
    R("r5","Território da Luta","Paulo","Campinas","SP","Loja de artigos esportivos","pedido",4800,6,6),
    R("r6","Gracie Sul Store","Renata","Porto Alegre","RS","Loja de artigos esportivos","ativo",7200,18,18),
    R("r7","Fight Zone","Rogério","Recife","PE","Loja de artigos esportivos","ativo",5600,33,33),
    R("r8","Academia Alliance Centro","Thiago","Belo Horizonte","MG","Academia ou equipe","ativo",3900,74,74),
    R("r9","Suplementos & Luta","Carla","Vitória","ES","Loja de suplementos","ativo",2600,12,12),
    R("r10","Moda Rua Brás","Felipe","São Paulo","SP","Loja de moda","perdido",0,null,20,{motivoPerda:"Pedido mínimo alto"}),
    R("r11","Dojo Samurai","Kenji","Manaus","AM","Academia ou equipe","perdido",0,null,30,{motivoPerda:"Não respondeu mais"})];
  /* lançamentos: os "no ar" são reais (lidos da loja); os que vêm aí são exemplo */
  const L=(id,nome,colecao,data,fase,prodIds,extra)=>Object.assign({id,nome,colecao,data,fase,prodIds,datas:{noar:data}},extra||{});
  const lancamentos=[
    L("lc1","Rashguard Tactical Grappling","Tactical","2026-12-04T18:00:00-03:00","noar",["rashguard-bad-boy-tactical-grappling"]),
    L("lc2","Camisetas Competidor e Performance","Treino","2026-12-03T12:00:00-03:00","noar",["camiseta-bad-boy-competidor-t-d","camiseta-bad-boy-14"]),
    L("lc3","Black Friday: camisetas de luta","Luta","2026-11-27T12:00:00-03:00","noar",["camiseta-bad-boy-only-for-fighters","camiseta-bad-boy-tactical-division-ii","camiseta-bad-boy-multisports-1"]),
    L("lc4","Linha Sport No Fear e In Dog We Trust","Sport","2026-11-20T12:00:00-03:00","noar",["shorts-sport-bad-boy-w-no-fear","shorts-sport-bad-boy-no-fear","shorts-sport-dry-fit-bad-boy-in-dog-we-trust","camiseta-sport-uv-bad-boy-eyes","camiseta-sport-dry-fit-bad-boy-eyes","camiseta-sport-dry-fit-bad-boy-in-dog-we-trust"]),
    L("lc5","Camisetas F.F. 1995, Luta Livre e Regata Combate","Old School","2026-11-19T12:00:00-03:00","noar",["camiseta-bad-boy-f-f-1995","camiseta-bad-boy-luta-livre","regata-bad-boy-combate-division"]),
    L("lc6","Polos El Face","El Face","2026-11-13T12:00:00-03:00","noar",["camisa-polo-bad-boy-el-face-verde-militar","camisa-polo-bad-boy-el-face-marrom","camisa-polo-bad-boy-essencial-preto"]),
    L("lc7","Verão Sexy Machine","Sexy Machine",F(12),"fotos",[],Object.assign({pecas:"2 tops, 2 shorts e 1 macaquinho",datas:{planejado:D(40),producao:D(25),fotos:D(3)}},ex)),
    L("lc8","Kimono Pro Series azul royal","Pro Series",F(26),"producao",[],Object.assign({pecas:"Kimono A0 a A5",datas:{planejado:D(30),producao:D(10)}},ex)),
    L("lc9","Coleção Carnaval Old School","Old School",F(55),"planejado",[],Object.assign({pecas:"3 camisetas e 1 regata",datas:{planejado:D(2)}},ex))];
  /* anúncios: venda atribuída coerente com os pedidos (o Meta costuma atribuir um pouco a mais) */
  const vend=(o,m)=>pedidos.filter(p=>p.origem===o&&mesKey(p.pagoEm)===m);
  const campanhas=[];
  for(let m=0;m<6;m++){const mk=M(m);const meta=vend("Meta Ads",mk),gs=vend("Google Shopping",mk),org=vend("Loja (orgânico)",mk);
    const sum=a=>a.reduce((x,p)=>x+p.valor,0);
    const C=(nome,plataforma,frac,ps,inv,ctr,mult)=>{const rec=Math.round(sum(ps)*frac*mult);campanhas.push(Object.assign({id:"k"+m+campanhas.length,nome,plataforma,mes:mk,investimento:Math.round(inv),impressoes:Math.round(inv*(70+rnd()*30)),cliques:Math.round(inv*ctr),compras:Math.round(ps.length*frac*mult),receita:rec},ex))};
    if(m===0||m===1){C(m===0?"Lançamentos de dezembro (reels de atleta)":"Black Friday: até 50% off","Meta Ads",.55,meta,sum(meta)*.55/7.2,1.4,1.12);C("Catálogo: remarketing de quem viu o produto","Meta Ads",.45,meta,sum(meta)*.45/9.5,1.1,1.1)}
    else{C("Lançamentos de luta (reels de atleta)","Meta Ads",.6,meta,sum(meta)*.6/4.6,1.3,1.1);C("Catálogo: remarketing de quem viu o produto","Meta Ads",.4,meta,sum(meta)*.4/8.1,1.1,1.1)}
    C("Shopping: camisetas, shorts e kimonos","Google Shopping",1,gs,sum(gs)/5.4,.9,1);
    C("Pesquisa: marca Bad Boy","Google Pesquisa",.25,org,sum(org)*.25/14,1.6,1);
    if(m===2)C("Pesquisa: kimono e rashguard","Google Pesquisa",.05,org,1400,1.2,1)}
  const instagram=[[5,181200,1.9e6,96000,38],[4,182600,2.1e6,104000,41],[3,183900,2.4e6,118000,44],[2,185000,2.2e6,109000,40],[1,186300,2.6e6,131000,46],[0,188000,3.1e6,152000,52]].map(([m,s,a,i,p])=>Object.assign({id:"i"+m,mes:M(m),seguidores:s,alcance:a,interacoes:i,posts:p},m?ex:{}));
  return {v:SEMENTE_V,pedidos,trocas,leads,carrinhos,revenda,atletas:ATL,lancamentos,campanhas,instagram,catalogo,config:{catalogoLido:"2026-12-05T17:30:00-03:00",lojaTotal:371,lojaQuebrada:218,
    igPosts:[{nome:"Reel: atleta entrando no tatame com o kimono Pro Series",mes:M(0),alcance:410000,cliques:3900},{nome:"Carrossel: Black Friday até 50% off",mes:M(1),alcance:286000,cliques:5200},{nome:"Reel: bastidores da foto da linha Tactical",mes:M(1),alcance:198000,cliques:1700},{nome:"Story fixado: Grupo VIP de lançamentos",mes:M(1),alcance:96000,cliques:2400}],
    lojaAvisos:[
      {titulo:"53 produtos “cópia” publicados",qtd:53,porque:"Produtos duplicados com “copia” no endereço (ex.: shorts-bad-boy-el-face-copia, rashguard-bad-boy-jiu-jitsu-oss-copia-1) estão à venda. Dividem avaliações, confundem o estoque e competem com o original no Google."},
      {titulo:"25 nomes de produto repetidos",qtd:25,porque:"Ex.: “Camiseta Bad Boy Jiu Jitsu Mão de Vaca” e “Moletom Bad Boy Ranger” aparecem 3 vezes cada na loja."},
      {titulo:"3 shorts cadastrados como “Camiseta”",qtd:3,porque:"Shorts Sport No Fear, W. No Fear e In Dog We Trust estão com o tipo “Camiseta”. O Google Shopping e os filtros da loja usam esse campo."},
      {titulo:"Preço “de” igual ao preço “por”",qtd:2,porque:"Camiseta Tactical Division II e Combo Lutador 3 Peças mostram o valor riscado igual ao valor de venda."},
      {titulo:"23 produtos sem tipo",qtd:23,porque:"Ex.: Jaqueta Puffer Bad Boy BJJ, Moletom The Baddest e os shorts Classic Blue estão sem tipo de produto, e somem dos filtros por categoria."}]}};
}
const slow=setTimeout(()=>{if(!S.loaded){S.dbState="slow";render()}},10000);
if(MODO==="demo"){
  ligarDb(demoDb());
  if(logado()){ME.name="Equipe Bad Boy";ME.ok=true;entrar()}else showLogin();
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
