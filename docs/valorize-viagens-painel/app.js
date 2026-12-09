(function(){
"use strict";
/* Painel Valorize Viagens (agência de viagens e eventos corporativos, São Bernardo do Campo).
   Mesma base do painel Rosa França, adaptada para gestão de viagens corporativas (TMC). Sem comissão da agência de marketing. */
const AG={nome:"Valorize Viagens",tel:"(11) 3549-4759",wa:"5511966147014",waTxt:"(11) 96614-7014",email:"contato@valorizeviagens.com.br",site:"valorizeviagens.com.br",end:"Av. Pereira Barreto, 1479, 19º andar · Baeta Neves · São Bernardo do Campo"};
const SOCIOS=[["Jonatas","Jonatas Rodrigues Pereira","Sócio · financeiro"],["Enrique","Enrique Correa Paredes","Sócio · operacional"],["Felipe","Felipe Cangussu França","Sócio · comercial"]];
const IC={
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 pedidos:'<path d="M5.5 18.5l1-3.4A7 7 0 1 1 9.2 18z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
 cotacoes:'<path d="M7 3h10v18l-2.5-1.6L12 21l-2.5-1.6L7 21z"/><path d="M10 8h4M10 12h4"/>',
 aprovacoes:'<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>',
 reservas:'<path d="M10.5 13.5 3 11l1.5-1.5 7 1L16 6a2 2 0 0 1 3 3l-4.5 4.5 1 7L14 22l-2.5-7.5"/>',
 viajantes:'<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
 plantao:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
 creditos:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
 eventos:'<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6M3 20h18"/>',
 empresas:'<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11"/><path d="M8 8h3M8 12h3M8 16h3M3 21h18"/>',
 relatorios:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 vendas:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
 faturas:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
 receita:'<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.6-.9-1.6-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2s1 1.7 2.8 2.1 2.9 1 2.9 2.2-1.3 2.1-2.9 2.1c-1.3 0-2.4-.6-2.9-1.5M12 6v1.8M12 16.2V18"/>',
 marketing:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
 conexoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
 equipe:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const GRUPOS=[
 ["Principal",[["inicio","Visão geral"]]],
 ["Atendimento",[["pedidos","Solicitações"],["cotacoes","Cotações"],["aprovacoes","Aprovações"],["reservas","Reservas e emissões"]]],
 ["Em viagem",[["viajantes","Viajantes"],["plantao","Plantão 24h"],["creditos","Créditos e bilhetes"]]],
 ["Eventos",[["eventos","Eventos e incentivo"]]],
 ["Empresas",[["empresas","Empresas clientes"],["relatorios","Relatórios"],["vendas","Novas empresas"]]],
 ["Financeiro",[["faturas","Faturamento"],["receita","Receita e fornecedores"]]],
 ["Divulgação",[["marketing","Anúncios e site"]]],
 ["Conta",[["conexoes","Integrações"],["equipe","Equipe e acessos"]]]];
const VIEWS=GRUPOS.flatMap(g=>g[1].map(v=>[v[0],v[1],g[0]]));

/* serviços que a agência vende */
const TIPOS=["Aéreo","Hotel","Carro","Translado","Seguro","Visto","Rodoviário"];
const TIPO_COR={"Aéreo":"#6B2BD9","Hotel":"#16808F","Carro":"#B45309","Translado":"#0E7490","Seguro":"#B0277F","Visto":"#4338CA","Rodoviário":"#57534E","Evento":"#D63BD9"};
const RES_ST=["Aguardando aprovação","Aprovada, emitir","Emitida","Remarcada","Cancelada","Recusada"];
const COT_ST=["Rascunho","Enviada","Aprovada","Recusada","Expirada"];
const SOL_ST=["Nova","Em cotação","Cotada","Fechada","Perdida"];
const CANAIS_SOL=["WhatsApp","E-mail","Site","Telefone","Indicação"];
const CANAIS=[["Google Ads","Google"],["LinkedIn","LinkedIn"],["Instagram","Instagram"],["Site (orgânico)","Site"]];
/* novas empresas: do primeiro contato ao contrato de gestão de viagens */
const ETAPAS=[["contato","Primeiro contato"],["diagnostico","Diagnóstico de gastos"],["proposta","Proposta enviada"],["teste","Primeira viagem"],["contrato","Contrato fechado"],["perdido","Não fechou"]];
const MOTIVOS=["Ficou com a agência atual","Fee alto para o volume","Preferiu ferramenta de autoreserva","Viaja pouco","Sem resposta","Compra direto nas cias"];
const ORIGENS=["Indicação de cliente","Google","LinkedIn","Site","Prospecção ativa","Evento ou feira","Instagram"];
const EV_ETAPAS=[["briefing","Briefing"],["proposta","Proposta"],["aprovado","Aprovado"],["producao","Produção"],["realizado","Realizado"]];
const EV_TIPOS=["Convenção","Viagem de incentivo","Feira","Treinamento","Confraternização","Lançamento"];
const OC_TIPOS=["Voo cancelado","Atraso de voo","Perdeu a conexão","No-show no hotel","Bagagem extraviada","Mudança de agenda","Problema com documento","Saúde"];
const PAGAMENTO=["Boleto","Pix","Transferência","Cartão corporativo"];
const S={pedidos:[],cotacoes:[],reservas:[],empresas:[],viajantes:[],creditos:[],eventos:[],ocorrencias:[],faturas:[],fornecedores:[],negocios:[],campanhas:[],config:{},loaded:false,db:null,dbState:"loading",periodo:"90",emp:"todas",solFiltro:"Abertas",resFiltro:"ativas",resTipo:"Todos",viaVer:"agora",crFiltro:"Disponível",fatVer:"abertas",relEmp:"",cotFiltro:"Abertas"};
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
const dtSem=iso=>{const d=new Date(iso);return isNaN(d)?"—":SEMANA[d.getDay()]+", "+d.getDate()+" "+MESES[d.getMonth()]};
const hora=iso=>{const d=new Date(iso);return isNaN(d)?"—":String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
const daysAgo=iso=>{const d=new Date(iso);return isNaN(d)?Infinity:(Date.now()-d.getTime())/864e5};
const ago=iso=>{const x=daysAgo(iso);if(!isFinite(x))return "—";if(x<0){const f=-x;if(f<1)return "em "+Math.max(1,Math.round(f*24))+" h";if(f<2)return "amanhã";return "em "+Math.floor(f)+" dias"}if(x<1/24)return "agora";if(x<1)return "há "+Math.round(x*24)+" h";if(x<2)return "ontem";return "há "+Math.floor(x)+" dias"};
const inPeriod=iso=>S.periodo==="tudo"?true:daysAgo(iso)<=Number(S.periodo)&&daysAgo(iso)>=-1;
const mesKey=iso=>{const d=new Date(iso);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const mesNome=k=>{const [y,m]=String(k).split("-");return (MESES[Number(m)-1]||"?")+"/"+String(y).slice(2)};
const addDias=(iso,n)=>iso?new Date(new Date(iso).getTime()+n*864e5).toISOString():null;
const diasEntre=(a,b)=>a&&b?(new Date(b)-new Date(a))/864e5:null;
const diaKey=iso=>{const d=new Date(iso);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const hojeKey=()=>diaKey(new Date().toISOString());
const keyDate=k=>{const [y,m,d]=String(k).slice(0,10).split("-").map(Number);return new Date(y,m-1,d,12)};
const diaNome=k=>{const x=keyDate(k);const dif=Math.round((x-keyDate(hojeKey()))/864e5);return (dif===0?"Hoje":dif===1?"Amanhã":dif===-1?"Ontem":SEMANA[x.getDay()])+" · "+x.getDate()+" "+MESES[x.getMonth()]};
const etapaNome=k=>(ETAPAS.find(e=>e[0]===k)||[k,k])[1];
const minResp=l=>l.respondidoEm?Math.max(0,(new Date(l.respondidoEm)-new Date(l.criadoEm))/6e4):null;
const fmtMin=m=>m==null?"—":m<60?Math.round(m)+" min":m<1440?(m/60).toLocaleString("pt-BR",{maximumFractionDigits:1})+" h":Math.round(m/1440)+" dias";
const waLink=(tel,msg)=>{const n=String(tel||"").replace(/\D/g,"");if(!n)return "";return "https://wa.me/"+(n.length<=11?"55"+n:n)+(msg?"?text="+encodeURIComponent(msg):"")};
const primeiro=n=>String(n||"").replace(/^(Dra?\.|Sr\.|Sra\.)\s+/,"").split(" ")[0];
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
function toast(msg){const t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
const fmtCurto=v=>v>=1e6?"R$ "+(v/1e6).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mi":v>=1000?"R$ "+(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil":brl(v);
const tipoPill=a=>'<span class="area" style="--z:'+(TIPO_COR[a]||"#6B2BD9")+'">'+esc(a||"serviço")+'</span>';
const empOk=x=>S.emp==="todas"||!x||!x.empresaId||String(x.empresaId)===S.emp;
const meioDia=x=>{const d=new Date(x);d.setHours(12,0,0,0);return d};


/* ---------- relações ---------- */
const empDe=id=>S.empresas.find(e=>String(e.id)===String(id));
const empNome=id=>{const e=empDe(id);return e?e.nome:"Particular"};
const empCurto=id=>{const e=empDe(id);return e?(e.curto||e.nome):"Particular"};
const viaDe=id=>S.viajantes.find(v=>String(v.id)===String(id));
const viaNome=id=>{const v=viaDe(id);return v?v.nome:"viajante"};
const resDe=id=>S.reservas.find(r=>String(r.id)===String(id));
const noites=r=>Math.max(1,Math.round(diasEntre(meioDia(r.inicio).toISOString(),meioDia(r.fim||r.inicio).toISOString())||1));
const totalRes=r=>N(r.valor)+N(r.taxas);
const comissao=r=>Math.round(N(r.valor)*N(r.comissaoPct))/100;
const ativa=r=>!["Cancelada","Recusada"].includes(r.status);
const emitida=r=>["Emitida","Remarcada"].includes(r.status);
/* a viagem já aconteceu (passou do fim), está acontecendo ou vem pela frente */
const fase=r=>{const ini=new Date(r.inicio),fim=new Date(r.fim||r.inicio);const h=Date.now();if(fim.getTime()+12*36e5<h)return "feita";if(ini.getTime()<=h)return "agora";return "futura"};
/* antecedência da compra em dias (do pedido até o embarque) */
const antecedencia=r=>{const x=diasEntre(r.solicitadoEm||r.emitidoEm,r.inicio);return x==null?null:Math.max(0,Math.floor(x))};
/* política de viagem da empresa: devolve os motivos de estar fora */
function foraPolitica(r){
  const e=empDe(r.empresaId);if(!e||!e.politica)return [];const p=e.politica,out=[];
  if(r.tipo==="Aéreo"){
    const intl=!!r.internacional;
    const teto=intl?N(p.aereoIntMax):N(p.aereoMax);
    if(teto&&N(r.valor)>teto)out.push("tarifa de "+brl(r.valor)+" acima do teto de "+brl(teto)+(intl?" (internacional)":""));
    const an=antecedencia(r);const min=intl?N(p.antecIntl||p.antecedencia):N(p.antecedencia);
    if(an!=null&&min&&an<min)out.push("comprado com "+an+" dia"+(an===1?"":"s")+" de antecedência (política: "+min+")");
    if(N(r.menorTarifa)&&N(r.valor)>N(r.menorTarifa)*1.12)out.push("não é a menor tarifa do horário ("+brl(r.menorTarifa)+" disponível)");
    if(r.classe&&r.classe!=="Econômica"&&!(intl&&p.executivaIntl))out.push("classe "+r.classe.toLowerCase()+" fora da política");
  }
  if(r.tipo==="Hotel"){const d=N(r.valor)/noites(r)/Math.max(1,N(r.quartos)||1);const teto=r.internacional?N(p.hotelIntMax):N(p.hotelMax);if(teto&&d>teto)out.push("diária de "+brl(d)+" acima do teto de "+brl(teto))}
  if(r.tipo==="Carro"&&p.carroMax&&N(r.valor)/noites(r)>N(p.carroMax))out.push("diária do carro acima de "+brl(p.carroMax));
  return out;
}
/* precisa passar pelo aprovador da empresa? */
const precisaAprovar=r=>{const e=empDe(r.empresaId);if(!e)return false;if(e.politica&&e.politica.aprovaTudo)return true;return foraPolitica(r).length>0};
/* economia: preço de balcão (ou primeira opção cotada) menos o que foi pago */
const economia=r=>Math.max(0,N(r.ref)-N(r.valor));
const perdida=r=>r.tipo==="Aéreo"&&N(r.menorTarifa)?Math.max(0,N(r.valor)-N(r.menorTarifa)):0;
/* documentos do viajante: passaporte precisa de 6 meses de validade depois da volta */
function docAviso(v,r){
  const out=[];if(!v)return out;
  const volta=r?new Date(r.fim||r.inicio):new Date();
  if(r&&r.internacional){
    if(!v.passaporteVal)out.push(["bad","sem passaporte cadastrado"]);
    else{const m=(new Date(v.passaporteVal)-volta)/864e5/30.4;if(m<6)out.push([m<0?"bad":"bad","passaporte vence "+dtFull(v.passaporteVal)+" (precisa de 6 meses depois da volta)"])}
    if(/EUA|Estados Unidos|Miami|Orlando|Nova York|Chicago|Houston|Atlanta|Boston|Las Vegas/.test(r.destino||"")){if(!v.vistoEUA)out.push(["bad","sem visto americano"]);else if(new Date(v.vistoEUA)<volta)out.push(["bad","visto americano vence antes da volta"])}
  }else{
    if(v.passaporteVal){const d=(new Date(v.passaporteVal)-Date.now())/864e5;if(d<0)out.push(["mid","passaporte vencido"]);else if(d<210)out.push(["mid","passaporte vence em "+dtFull(v.passaporteVal)])}
  }
  return out;
}
const resDeVia=vid=>S.reservas.filter(r=>String(r.viajanteId)===String(vid)&&ativa(r));
const faturavel=r=>emitida(r)&&!r.faturaId&&daysAgo(r.emitidoEm)>=0;
const valorFatura=r=>totalRes(r)+N(r.fee);
/* receita da agência numa reserva emitida: fee de serviço + comissão do fornecedor */
const receitaRes=r=>emitida(r)?N(r.fee)+comissao(r):0;
const faturaAtras=f=>!f.pagoEm&&daysAgo(f.vencimento)>1;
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
/* ---------- gráficos ---------- */
function barChart(items,fmt,semDestaque){
  if(!items.length)return '<div class="empty">Ainda sem dados neste período.</div>';
  const W=560,H=200,pl=8,pb=26,pt=22,max=Math.max(...items.map(i=>i.v),1);
  const bw=(W-pl*2)/items.length;let s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Gráfico de barras">';
  for(let g=1;g<=3;g++){const y=pt+(H-pt-pb)*(1-g/3);s+='<line x1="'+pl+'" x2="'+(W-pl)+'" y1="'+y+'" y2="'+y+'" stroke="var(--line)" stroke-width="1"/>'}
  items.forEach((it,i)=>{const h=(H-pt-pb)*(it.v/max),w=Math.min(bw*.56,64),x=pl+i*bw+(bw-w)/2,y=H-pb-h;const last=!semDestaque&&i===items.length-1;
    s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+Math.max(h,1)+'" rx="5" fill="'+(last?"var(--mauve)":"rgba(107,43,217,.2)")+'"/>';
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
let arrastando=null;
main.addEventListener("dragstart",e=>{const c=e.target.closest&&e.target.closest(".card[data-neg]");if(!c)return;arrastando=c.dataset.neg;c.classList.add("drag");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",arrastando)}catch(_){}});
main.addEventListener("dragend",()=>{arrastando=null;main.querySelectorAll(".drag,.alvo").forEach(x=>x.classList.remove("drag","alvo"))});
main.addEventListener("dragover",e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();main.querySelectorAll(".alvo").forEach(x=>x!==col&&x.classList.remove("alvo"));col.classList.add("alvo")});
main.addEventListener("drop",async e=>{const col=e.target.closest&&e.target.closest(".col[data-col]");if(!col||!arrastando)return;e.preventDefault();const id=arrastando;arrastando=null;
  try{await moverNeg(id,col.dataset.col)}catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para mover.");render()}});

/* ---------- navegação ---------- */
function curView(){const h=(location.hash||"").slice(1);return VIEWS.some(v=>v[0]===h)?h:"inicio"}
const R_=()=>S.reservas.filter(empOk);
function renderNav(){
  const c=curView();
  const badge={pedidos:S.pedidos.filter(p=>p.status==="Nova"&&empOk(p)).length,
    aprovacoes:R_().filter(r=>r.status==="Aguardando aprovação").length,
    reservas:R_().filter(r=>r.status==="Aprovada, emitir").length,
    plantao:S.ocorrencias.filter(o=>o.status==="Aberta"&&empOk(o)).length,
    faturas:S.faturas.filter(f=>empOk(f)&&faturaAtras(f)).length,
    eventos:S.eventos.filter(e=>empOk(e)&&(e.checklist||[]).some(k=>!k.ok&&daysAgo(k.prazo)>0)).length};
  nav.innerHTML=GRUPOS.map(([g,items])=>'<div class="grp">'+esc(g)+'</div>'+items.map(([k,l])=>'<a href="#'+k+'" class="'+(k===c?"on":"")+'"'+(k===c?' aria-current="page"':"")+'>'+svg(k)+'<span>'+esc(l)+'</span>'+(badge[k]?'<span class="badge">'+badge[k]+'</span>':"")+'</a>').join("")).join("");
  const v=VIEWS.find(x=>x[0]===c);document.getElementById("crumb").innerHTML=esc(v[2])+' / <b>'+esc(v[1])+'</b>';
  const ws=document.getElementById("unid");
  if(!ws.dataset.n||ws.dataset.n!==String(S.empresas.length)+S.emp){ws.dataset.n=String(S.empresas.length)+S.emp;
    ws.innerHTML='<label class="ul" for="empSel">Empresa</label><select id="empSel" aria-label="Filtrar por empresa"><option value="todas">Todas as empresas</option>'+S.empresas.slice().sort((a,b)=>a.nome.localeCompare(b.nome)).map(e=>'<option value="'+esc(e.id)+'"'+(S.emp===e.id?" selected":"")+'>'+esc(e.curto||e.nome)+'</option>').join("")+'</select>'}
}
window.addEventListener("hashchange",()=>{document.getElementById("app").classList.remove("open");renderNav();render();window.scrollTo(0,0)});

function head(eyebrow,title,sub,actions){
  return '<div class="top"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+title+'</h1>'+(sub?'<p class="sub">'+esc(sub)+'</p>':"")+'</div><div class="controls">'+(actions||"")+'</div></div>';
}
const horasAte=iso=>(new Date(iso)-Date.now())/36e5;
const fmtH=h=>h<0?"passou":h<1?Math.max(1,Math.round(h*60))+" min":h<48?Math.round(h)+" h":Math.round(h/24)+" dias";
const creditoPara=r=>S.creditos.find(c=>c.status==="Disponível"&&daysAgo(c.validade)<0&&String(c.empresaId)===String(r.empresaId)&&c.fornecedor===r.fornecedor&&(!c.viajanteId||String(c.viajanteId)===String(r.viajanteId)));
const pendCom=()=>S.reservas.filter(r=>emitida(r)&&N(r.comissaoPct)&&fase(r)==="feita"&&!r.comissaoRecebidaEm);
const usoLimite=e=>{const ab=S.faturas.filter(f=>f.empresaId===e.id&&!f.pagoEm).reduce((a,f)=>a+N(f.valor),0);const af=S.reservas.filter(r=>r.empresaId===e.id&&faturavel(r)).reduce((a,r)=>a+valorFatura(r),0);return {ab,af,tot:ab+af,pct:N(e.limite)?(ab+af)/N(e.limite):0}};
function alertas(){
  const al=[];
  S.ocorrencias.filter(o=>o.status==="Aberta"&&empOk(o)).forEach(o=>al.push(["bad","Plantão: "+esc(o.tipo.toLowerCase())+" com "+esc(viaNome(o.viajanteId))+" ("+esc(empCurto(o.empresaId))+"), aberto "+esc(ago(o.criadoEm))+".","plantao"]));
  R_().filter(r=>r.status==="Aprovada, emitir").forEach(r=>{const h=horasAte(r.limiteEmissao);if(r.limiteEmissao&&h<24)al.push(["bad",(h<0?"A reserva segurada de ":"Emitir até "+esc(hora(r.limiteEmissao))+(h>12?" de amanhã":"")+": ")+esc(r.tipo.toLowerCase())+" de "+esc(viaNome(r.viajanteId))+" para "+esc(r.destino)+(h<0?" passou do prazo da cia. Confirmar se ainda está de pé.":". Depois disso a tarifa cai."),"reservas"])});
  R_().filter(r=>r.status==="Aguardando aprovação").forEach(r=>{const w=-horasAte(r.solicitadoEm);if(w>4||(r.limiteEmissao&&horasAte(r.limiteEmissao)<24))al.push([r.limiteEmissao&&horasAte(r.limiteEmissao)<24?"bad":"mid","Aprovação de "+esc(viaNome(r.viajanteId))+" para "+esc(r.destino)+" parada há "+esc(fmtH(w))+(r.limiteEmissao?". Tarifa segura até "+esc(dtSem(r.limiteEmissao))+" "+esc(hora(r.limiteEmissao)):"")+".","aprovacoes"])});
  R_().filter(r=>ativa(r)&&fase(r)==="futura"&&r.internacional&&r.tipo==="Aéreo").forEach(r=>docAviso(viaDe(r.viajanteId),r).forEach(([n,t])=>al.push(["bad",esc(viaNome(r.viajanteId))+" viaja para "+esc(r.destino)+" em "+esc(dt(r.inicio))+": "+esc(t)+".","viajantes"])));
  S.pedidos.filter(p=>p.status==="Nova"&&empOk(p)).forEach(p=>{const m=daysAgo(p.criadoEm)*1440;al.push([m>30?"bad":"mid",esc(p.nome)+(p.empresaId?" ("+esc(empCurto(p.empresaId))+")":"")+" pediu "+esc(String(p.servico||"").toLowerCase())+" "+esc(ago(p.criadoEm))+" e ainda está sem resposta.","pedidos"])});
  S.cotacoes.filter(k=>k.status==="Enviada"&&empOk(k)&&k.validade&&horasAte(k.validade)<0).forEach(k=>al.push(["mid","A cotação “"+esc(k.titulo)+"” passou da validade sem resposta. Recotar antes de emitir.","cotacoes"]));
  S.faturas.filter(f=>empOk(f)&&faturaAtras(f)).forEach(f=>al.push(["bad","Fatura "+esc(f.numero)+" de "+esc(empCurto(f.empresaId))+" ("+brl(f.valor)+") venceu "+esc(ago(f.vencimento))+".","faturas"]));
  S.empresas.filter(e=>empOk({empresaId:e.id})&&N(e.limite)&&usoLimite(e).pct>.85).forEach(e=>al.push(["mid",esc(e.curto)+" usou "+pct(usoLimite(e).pct,0)+" do limite de crédito ("+brl(e.limite)+").","empresas"]));
  S.creditos.filter(c=>c.status==="Disponível"&&empOk(c)).forEach(c=>{const d=-daysAgo(c.validade);if(d<0)al.push(["mid","Crédito de "+brl(c.valor)+" na "+esc(c.fornecedor)+" ("+esc(viaNome(c.viajanteId))+") venceu sem uso. Marcar como perdido.","creditos"]);else if(d<=30)al.push(["mid","Crédito de "+brl(c.valor)+" na "+esc(c.fornecedor)+" de "+esc(viaNome(c.viajanteId))+" vence em "+Math.ceil(d)+" dias. Usar na próxima viagem.","creditos"])});
  S.eventos.filter(empOk).forEach(e=>{const at=(e.checklist||[]).filter(k=>!k.ok&&daysAgo(k.prazo)>0);if(at.length)al.push(["bad",esc(e.nome)+": "+at.length+" item"+(at.length===1?"":"s")+" atrasado"+(at.length===1?"":"s")+" ("+esc(at[0].t.toLowerCase())+").","eventos"])});
  const pc=pendCom().filter(r=>daysAgo(r.fim)>45&&empOk(r));if(pc.length)al.push(["mid",pc.length+" comissões de hotel e carro com mais de 45 dias sem pagamento ("+brl(pc.reduce((a,r)=>a+comissao(r),0))+"). Cobrar os fornecedores.","receita"]);
  S.negocios.filter(n=>n.etapa==="proposta"&&daysAgo(n.atualizadoEm)>4).forEach(n=>al.push(["mid","Proposta para "+esc(n.empresa)+" enviada "+esc(ago(n.atualizadoEm))+" e sem retorno.","vendas"]));
  return al;
}
function renderTop(){
  const al=alertas(),c=document.getElementById("sinoCnt");c.hidden=!al.length;c.textContent=al.length;
  document.getElementById("sinoPop").innerHTML='<div class="pop-h"><b>Avisos</b><span class="faint">'+al.length+' pendente'+(al.length===1?"":"s")+'</span></div>'+(al.length?'<ul>'+al.map(([n,t,v])=>'<li><a href="#'+v+'"><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+'</span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:16px">Nada pendente.</p>');
  const sel=document.getElementById("periodo");
  sel.innerHTML=[["30","Últimos 30 dias"],["90","Últimos 90 dias"],["180","Últimos 6 meses"],["tudo","Todo o histórico"]].map(([v,l])=>'<option value="'+v+'"'+(S.periodo===v?" selected":"")+'>'+l+'</option>').join("");
}
function exemploBanner(extra){
  const tem=[...S.empresas,...S.reservas].some(x=>x.exemplo);
  return tem?'<div class="banner"><b>Dados de exemplo.</b><span>'+(extra||"Empresas, viajantes, localizadores, valores e eventos abaixo são fictícios. Marca, telefones, endereço e os sócios são os reais da Valorize.")+'</span></div>':"";
}
function stateMsg(){
  if(S.dbState==="none")return '<div class="banner"><b>Sem acesso aos dados.</b><span>Entre com sua conta para ver e editar as informações do painel.</span></div>';
  if(S.dbState==="slow")return '<div class="banner"><b>Demorando para carregar.</b><span>Os dados ainda não chegaram. Confira a internet e abra a página de novo.</span></div>';
  if(S.dbState==="loading")return '<div class="banner"><b>Carregando dados…</b></div>';
  return "";
}
const empTxt=x=>x.empresaId?empCurto(x.empresaId):(x.empresaTxt||"Particular");
const stChip=st=>({"Aguardando aprovação":"mid","Aprovada, emitir":"bad","Emitida":"good","Remarcada":"good","Cancelada":"neutral","Recusada":"neutral"}[st]||"neutral");
const stRot=r=>r.status==="Emitida"||r.status==="Remarcada"?(fase(r)==="feita"?"Concluída":fase(r)==="agora"?"Em viagem":r.status):r.status;
const resLinha=(r,extra)=>'<li class="pz '+(r.status==="Aprovada, emitir"?"bad":r.status==="Aguardando aprovação"?"mid":"ok")+'"><div class="pz-d"><b>'+new Date(r.inicio).getDate()+'</b><span>'+esc(MESES[new Date(r.inicio).getMonth()])+'</span></div>'
  +'<div class="pz-b"><b>'+esc(viaNome(r.viajanteId))+'</b> '+tipoPill(r.tipo)+'<br><span class="faint">'+esc(r.desc)+'</span><br><span class="faint">'+esc(empCurto(r.empresaId))+' · '+esc(hora(r.inicio))+(r.localizador?' · <span class="cnj">'+esc(r.localizador)+'</span>':"")+(extra||"")+'</span></div>'
  +'<span class="chip '+stChip(r.status)+'">'+esc(stRot(r))+'</span></li>';
const vendidoEm=r=>emitida(r)&&inPeriod(r.emitidoEm);

/* ---------- visão geral ---------- */
function vInicio(){
  const rs=R_();
  const agora=rs.filter(r=>emitida(r)&&fase(r)==="agora");
  const viajando=[...new Set(agora.map(r=>r.viajanteId))];
  const aprov=rs.filter(r=>r.status==="Aguardando aprovação");
  const emitir=rs.filter(r=>r.status==="Aprovada, emitir");
  const novos=S.pedidos.filter(p=>p.status==="Nova"&&empOk(p));
  const vend=rs.filter(vendidoEm);const tot=vend.reduce((a,r)=>a+totalRes(r),0);
  const rec=vend.reduce((a,r)=>a+receitaRes(r),0);
  const eco=vend.reduce((a,r)=>a+economia(r),0);
  const areceber=S.faturas.filter(f=>empOk(f)&&!f.pagoEm).reduce((a,f)=>a+N(f.valor),0)+rs.filter(faturavel).reduce((a,r)=>a+valorFatura(r),0);
  const prox=rs.filter(r=>emitida(r)&&fase(r)==="futura"&&daysAgo(r.inicio)>-7&&["Aéreo","Rodoviário","Hotel"].includes(r.tipo)).sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio)));
  const al=alertas();
  const vMes={};rs.filter(emitida).forEach(r=>{if(daysAgo(r.emitidoEm)<0)return;const k=mesKey(r.emitidoEm);vMes[k]=(vMes[k]||0)+totalRes(r)});
  const porTipo={};vend.forEach(r=>{porTipo[r.tipo]=(porTipo[r.tipo]||0)+totalRes(r)});
  const porEmp={};vend.forEach(r=>{const k=empCurto(r.empresaId);porEmp[k]=(porEmp[k]||0)+totalRes(r)});
  const hh=new Date().getHours();
  return head("Visão geral",(hh<12?"Bom dia":hh<18?"Boa tarde":"Boa noite")+", <em>"+esc(ME.name||"Valorize")+"</em>","Quem está viajando, o que falta aprovar e emitir, pedidos novos e o dinheiro da agência"+(S.emp==="todas"?" em todas as empresas":" da "+empNome(S.emp))+".")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Viajando agora",int(viajando.length),agora.filter(r=>r.internacional).length?"inclui viagem internacional":"todos no Brasil")
   +kpi("Esperando aprovação",int(aprov.length),aprov.filter(r=>r.limiteEmissao&&horasAte(r.limiteEmissao)<24).length+" com tarifa vencendo hoje",aprov.length?"warn":"")
   +kpi("Para emitir",int(emitir.length),emitir.filter(r=>horasAte(r.limiteEmissao)<24).length+" com prazo da cia em 24 h",emitir.some(r=>horasAte(r.limiteEmissao)<24)?"warn":"")
   +kpi("Solicitações novas",int(novos.length),"esperando a primeira resposta")
   +kpi("Vendido no período",fmtCurto(tot),int(vend.length)+" emissões · "+fmtCurto(eco)+" de economia")
   +kpi("Receita da agência",brl(rec),"fees e comissões no período","accent")
   +'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Viajando agora</h2><a class="btn sm" href="#viajantes">Viajantes</a></div>'+(viajando.length?'<ul class="pzs">'+viajando.map(id=>{const r=agora.filter(x=>x.viajanteId===id);const a=r.find(x=>x.tipo==="Aéreo")||r[0];const h=r.find(x=>x.tipo==="Hotel");return '<li class="pz ok"><div class="pz-d now"><b>'+esc(iniciais(viaNome(id)))+'</b></div><div class="pz-b"><b>'+esc(viaNome(id))+'</b> <span class="faint">'+esc(empCurto(a.empresaId))+'</span><br><span class="faint">Em '+esc(a.destino)+(h?" · "+esc(h.desc.split(" · ")[0]):"")+' · volta '+esc(dtSem(a.fim))+'</span></div>'+(S.ocorrencias.some(o=>o.viajanteId===id&&o.status==="Aberta")?'<span class="chip bad">imprevisto</span>':a.internacional?'<span class="chip mid">internacional</span>':'<span class="chip good">tudo certo</span>')+'</li>'}).join("")+'</ul>':'<div class="empty">Ninguém viajando neste momento.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Precisa de atenção</h2><p>'+al.length+(al.length===1?" item":" itens")+'</p></div>'
   +(al.length?'<ul class="alerts">'+al.slice(0,8).map(([n,t,v])=>'<li><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span><a href="#'+v+'" style="color:inherit;text-decoration:none">'+t+'</a></span></li>').join("")+'</ul>':'<div class="empty">Tudo em dia.</div>')
   +'</section></div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Próximos embarques</h2><a class="btn sm" href="#reservas">Reservas</a></div>'+(prox.length?'<ul class="pzs">'+prox.slice(0,6).map(r=>resLinha(r)).join("")+'</ul>':'<div class="empty">Nenhum embarque nos próximos 7 dias.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Vendido por mês</h2><p>passagens, hotéis e serviços emitidos</p></div>'+barChart(Object.keys(vMes).sort().slice(-6).map(k=>({l:mesNome(k),v:vMes[k]})),fmtCurto)+'</section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Por serviço</h2><p>no período</p></div>'+barras(TIPOS.filter(t=>porTipo[t]).map(t=>[t,porTipo[t],TIPO_COR[t]]).sort((a,b)=>b[1]-a[1]),fmtCurto)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Por empresa</h2><p>no período · a receber '+esc(fmtCurto(areceber))+'</p></div>'+barras(Object.entries(porEmp).sort((a,b)=>b[1]-a[1]),fmtCurto,"gold")+'</section>'
   +'</div>';
}

/* ---------- solicitações ---------- */
function vPedidos(){
  const filtros=["Abertas","Todas",...SOL_ST];
  const base=S.pedidos.filter(empOk);
  let ls=base.slice().sort((a,b)=>(a.status==="Nova"?0:1)-(b.status==="Nova"?0:1)||String(b.criadoEm).localeCompare(String(a.criadoEm)));
  const aberto=p=>["Nova","Em cotação","Cotada"].includes(p.status);
  if(S.solFiltro==="Abertas")ls=ls.filter(aberto);else if(S.solFiltro!=="Todas")ls=ls.filter(p=>p.status===S.solFiltro);
  const cont=k=>k==="Todas"?base.length:k==="Abertas"?base.filter(aberto).length:base.filter(p=>p.status===k).length;
  const per=base.filter(p=>inPeriod(p.criadoEm));const rs=per.map(minResp).filter(x=>x!=null);const med=media(rs);
  const fech=per.filter(p=>p.status==="Fechada").length,dec=per.filter(p=>["Fechada","Perdida"].includes(p.status)).length;
  return head("Solicitações","Pedidos que chegaram","Tudo o que as empresas e os viajantes pediram por WhatsApp, e-mail, site e telefone. Responda em minutos, monte a cotação e acompanhe até virar emissão.",'<button class="btn pri" data-act="novoPedido">Nova solicitação</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("No período",int(per.length),int(per.filter(p=>p.status==="Nova").length)+" sem resposta")+kpi("Tempo médio de resposta",fmtMin(med),"da mensagem até o primeiro retorno")+kpi("Respondidas em 15 min",rs.length?pct(rs.filter(x=>x<=15).length/rs.length,0):"—","meta de atendimento corporativo")+kpi("Viraram venda",dec?pct(fech/dec,0):"—",fech+" de "+dec+" decididas","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Por canal</h2><p>no período</p></div>'+barras(CANAIS_SOL.map(c=>[c,per.filter(p=>p.canal===c).length]).filter(x=>x[1]),int)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>De quem veio</h2><p>no período</p></div>'+barras([["Empresas clientes",per.filter(p=>p.empresaId).length],["Empresas novas",per.filter(p=>!p.empresaId&&p.empresaTxt!=="Particular").length],["Particulares (lazer)",per.filter(p=>p.empresaTxt==="Particular").length]],int,"gold")+'<p class="faint">Pedido de empresa nova vira oportunidade em “Novas empresas” com um toque.</p></section></div>'
   +'<div class="chips-filter">'+filtros.map(f=>'<button data-act="filtroSol" data-v="'+esc(f)+'" class="'+(S.solFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(p=>{
      const st=p.status==="Nova"?"bad":p.status==="Fechada"?"good":p.status==="Perdida"?"neutral":"mid";
      const cot=S.cotacoes.find(k=>k.pedidoId===p.id);
      const msg="Olá, "+primeiro(p.nome)+"! Aqui é da Valorize Viagens. Recebemos seu pedido"+(p.destino?" para "+p.destino:"")+" e já estamos cotando as melhores opções"+(p.empresaId?" dentro da política da "+empCurto(p.empresaId):"")+". Em instantes mando por aqui.";
      return '<article class="lead"><div><div class="who"><b>'+esc(p.nome)+'</b><span class="chip '+st+'">'+esc(p.status)+'</span><span class="tag">'+esc(empTxt(p))+'</span></div>'
       +'<div class="ficha" style="margin:8px 0 6px">'+[p.servico,p.destino,p.ida?"ida "+dt(p.ida)+(p.volta?", volta "+dt(p.volta):""):"",N(p.pax)?p.pax+" pessoa"+(p.pax>1?"s":""):""].filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join("")+'</div>'
       +'<div class="faint">'+esc(p.telefone||"")+' · por <b>'+esc(p.canal||"—")+'</b> · '+esc(ago(p.criadoEm))+(minResp(p)!=null?' · respondido em '+fmtMin(minResp(p)):"")+(p.motivo?' · '+esc(p.motivo):"")+'</div>'
       +'</div>'
       +'<div class="acts"><select data-act="statusPedido" data-id="'+esc(p.id)+'" aria-label="Situação">'+SOL_ST.map(s=>'<option'+(s===p.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
       +(p.telefone&&p.status==="Nova"?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(p.telefone,msg))+'" data-act="respondeuPedido" data-id="'+esc(p.id)+'">Responder</a>':"")
       +(cot?'<a class="btn sm" href="#cotacoes">Ver cotação</a>':["Nova","Em cotação"].includes(p.status)&&p.servico!=="Gestão de viagens"?'<button class="btn sm pri" data-act="cotarPedido" data-id="'+esc(p.id)+'">Montar cotação</button>':"")
       +(!p.empresaId&&p.servico==="Gestão de viagens"&&!S.negocios.some(n=>n.pedidoId===p.id||norm(n.empresa)===norm(p.empresaTxt))?'<button class="btn sm pri" data-act="pedidoNeg" data-id="'+esc(p.id)+'">Levar para Novas empresas</button>':"")+'</div>'
       +(p.msg?'<div class="ia"><b>O pedido:</b> '+esc(p.msg)+'</div>':"")+'</article>'}).join("")+'</div>'
     :'<div class="empty">Nada aqui. Quando o WhatsApp e o formulário do site estiverem ligados, cada pedido aparece nesta lista sozinho.</div>');
}

/* ---------- cotações ---------- */
const cotTotal=k=>(k.itens||[]).filter(i=>!i.alt).reduce((a,i)=>a+N(i.valor)+N(i.taxas),0);
const cotTxt=k=>{const lin=(k.itens||[]).map((i,j)=>(i.alt?"   ou ":"• ")+i.tipo+": "+i.desc+" · "+brl(N(i.valor)+N(i.taxas))).join("\n");return "Cotação Valorize Viagens · "+k.titulo+(k.ida?"\n"+dtSem(k.ida)+(k.volta?" a "+dtSem(k.volta):""):"")+"\n\n"+lin+"\n\nTotal: "+brl(cotTotal(k))+"\nTarifas sujeitas a disponibilidade até a emissão. Posso seguir?"};
function vCotacoes(){
  const base=S.cotacoes.filter(empOk);
  const fs={"Abertas":k=>["Rascunho","Enviada"].includes(k.status),"Aprovadas":k=>k.status==="Aprovada","Recusadas":k=>["Recusada","Expirada"].includes(k.status),"Todas":()=>true};
  const ls=base.filter(fs[S.cotFiltro]||fs.Abertas).sort((a,b)=>String(b.enviadaEm||"9").localeCompare(String(a.enviadaEm||"9")));
  const env=base.filter(k=>k.enviadaEm&&inPeriod(k.enviadaEm));const apr=env.filter(k=>k.status==="Aprovada");const dec=env.filter(k=>["Aprovada","Recusada","Expirada"].includes(k.status));
  return head("Cotações","Opções para o cliente decidir","Monte a cotação com aéreo, hotel, carro e o que mais precisar, com opções lado a lado. O painel confere a política da empresa antes de mandar e, quando o cliente aprova, já cria as reservas.",'<button class="btn pri" data-act="novaCot">Nova cotação</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Abertas",int(base.filter(fs.Abertas).length),fmtCurto(base.filter(fs.Abertas).reduce((a,k)=>a+cotTotal(k),0))+" em jogo")+kpi("Enviadas no período",int(env.length),int(env.filter(k=>k.status==="Enviada").length)+" esperando resposta")+kpi("Aprovadas",dec.length?pct(apr.length/dec.length,0):"—",apr.length+" de "+dec.length+" decididas")+kpi("Valor aprovado",fmtCurto(apr.reduce((a,k)=>a+cotTotal(k),0)),"no período","accent")+'</div>'
   +'<div class="chips-filter">'+Object.keys(fs).map(f=>'<button data-act="filtroCot" data-v="'+esc(f)+'" class="'+(S.cotFiltro===f?"on":"")+'">'+esc(f)+' · '+base.filter(fs[f]).length+'</button>').join("")+'</div>'
   +(ls.length?'<div class="procs">'+ls.map(k=>{
      const e=empDe(k.empresaId);const tel=k.telefone||(viaDe(k.viajanteId)||{}).telefone||(e&&e.telefone);
      const fora=(k.itens||[]).filter(i=>!i.alt).flatMap(i=>foraPolitica(Object.assign({empresaId:k.empresaId,solicitadoEm:now(),inicio:k.ida,fim:k.volta},i)));
      const venc=k.validade&&k.status==="Enviada"?horasAte(k.validade):null;
      return '<article class="proc"><div class="proc-h"><div><div class="who"><b>'+esc(k.titulo)+'</b><span class="chip '+(k.status==="Aprovada"?"good":k.status==="Enviada"?"mid":k.status==="Rascunho"?"neutral":"neutral")+'">'+esc(k.status)+'</span></div>'
       +'<div class="faint">'+esc(empTxt(k))+(k.viajanteId?" · "+esc(viaNome(k.viajanteId)):"")+(k.ida?" · "+esc(dtSem(k.ida))+(k.volta?" a "+esc(dtSem(k.volta)):""):"")+(k.enviadaEm?" · enviada "+esc(ago(k.enviadaEm)):"")+'</div></div>'
       +'<div class="tags">'+(venc!=null?'<span class="chip '+(venc<0?"bad":venc<12?"mid":"neutral")+'">'+(venc<0?"tarifa expirou":"tarifa garantida por "+esc(fmtH(venc)))+'</span>':"")+(k.empresaId?(fora.length?'<span class="chip bad">fora da política</span>':'<span class="chip good">dentro da política</span>'):"")+'</div></div>'
       +'<ul class="itens">'+(k.itens||[]).map((i,j)=>'<li class="'+(i.alt?"alt":"")+'">'+tipoPill(i.tipo)+'<span>'+(i.alt?'<span class="faint">opção · </span>':"")+esc(i.desc)+'<br><span class="faint">'+esc(i.fornecedor||"")+(N(i.taxas)?" · taxas "+brl(i.taxas):"")+'</span></span><b class="num">'+brl(N(i.valor)+N(i.taxas))+'</b>'+(["Rascunho","Enviada"].includes(k.status)?'<button class="ibtn sm" data-act="trocaAlt" data-id="'+esc(k.id)+'" data-i="'+j+'" title="'+(i.alt?"Usar esta opção":"Deixar como opção")+'" aria-label="'+(i.alt?"Usar esta opção":"Deixar como opção")+'">'+(i.alt?"↑":"↓")+'</button>':"")+'</li>').join("")+'</ul>'
       +'<div class="tot"><span>Total da opção escolhida</span><b class="num">'+brl(cotTotal(k))+'</b></div>'
       +(fora.length?'<div class="warnbox"><b>Política da '+esc(empCurto(k.empresaId))+':</b> '+fora.map(esc).join("; ")+'. Vai precisar de aprovação de '+esc(e.aprovador)+'.</div>':"")
       +(k.motivo?'<div class="evo"><b>Motivo:</b> '+esc(k.motivo)+'</div>':"")
       +'<div class="acts">'+(["Rascunho","Enviada"].includes(k.status)?'<button class="btn sm" data-act="itemCot" data-id="'+esc(k.id)+'">Adicionar item</button>'+(tel?'<a class="btn sm wa" target="_blank" rel="noopener" data-act="enviouCot" data-id="'+esc(k.id)+'" href="'+esc(waLink(tel,cotTxt(k)))+'">'+(k.status==="Enviada"?"Reenviar":"Mandar no WhatsApp")+'</a>':"")+'<button class="btn sm pri" data-act="aprovaCot" data-id="'+esc(k.id)+'">Cliente aprovou</button><button class="btn sm" data-act="recusaCot" data-id="'+esc(k.id)+'">Não fechou</button>':"")
       +(k.status==="Aprovada"?'<a class="btn sm" href="#reservas">Ver reservas</a>':"")+'<button class="btn sm ghost" data-act="editarCot" data-id="'+esc(k.id)+'">Editar</button></div></article>'}).join("")+'</div>':'<div class="empty">Nenhuma cotação neste filtro.</div>');
}

/* ---------- aprovações ---------- */
function vAprovacoes(){
  const rs=R_();const pend=rs.filter(r=>r.status==="Aguardando aprovação").sort((a,b)=>String(a.limiteEmissao||"9").localeCompare(String(b.limiteEmissao||"9")));
  const per=rs.filter(r=>r.tipo==="Aéreo"&&emitida(r)&&inPeriod(r.emitidoEm));
  const fora=per.filter(r=>foraPolitica(r).length);
  const tAp=media(rs.filter(r=>r.aprovadoEm&&inPeriod(r.aprovadoEm)).map(r=>(new Date(r.aprovadoEm)-new Date(r.solicitadoEm))/36e5).filter(x=>x>=0));
  const perd=per.reduce((a,r)=>a+perdida(r),0);
  return head("Aprovações","O que espera o OK da empresa","Viagens fora da política, ou de empresas que aprovam tudo, ficam aqui até o aprovador responder. O painel mostra o motivo, quanto tempo a tarifa segura e manda o pedido de aprovação pronto.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Esperando",int(pend.length),fmtCurto(pend.reduce((a,r)=>a+totalRes(r),0))+" em reservas",pend.length?"warn":"")+kpi("Tempo médio do aprovador",tAp!=null?fmtH(tAp):"—","do pedido ao OK")+kpi("Aéreo fora da política",per.length?pct(fora.length/per.length,0):"—",fora.length+" de "+per.length+" bilhetes no período")+kpi("Economia que escapou",brl(perd),"pago acima da menor tarifa do horário","accent")+'</div>'
   +(pend.length?'<div class="procs">'+pend.map(r=>{const e=empDe(r.empresaId)||{};const fp=foraPolitica(r);const v=viaDe(r.viajanteId)||{};const h=r.limiteEmissao?horasAte(r.limiteEmissao):null;const docs=docAviso(v,r);
      const msg="Olá, "+primeiro(e.aprovador)+". Aqui é da Valorize Viagens. Precisamos da sua aprovação para "+r.tipo.toLowerCase()+" de "+v.nome+": "+r.desc+", "+dtSem(r.inicio)+", "+brl(totalRes(r))+"."+(fp.length?" Está fora da política: "+fp.join("; ")+".":" A política da empresa pede aprovação de todas as viagens.")+(h!=null?" A tarifa fica garantida até "+dtSem(r.limiteEmissao)+" às "+hora(r.limiteEmissao)+".":"")+" Posso emitir?";
      return '<article class="proc"><div class="proc-h"><div><div class="who"><b>'+esc(v.nome)+'</b><span class="faint">'+esc(v.cargo||"")+'</span>'+(v.vip?'<span class="tag">VIP</span>':"")+'</div><div class="faint">'+esc(e.nome)+' · centro de custo '+esc(r.centro||"—")+' · pedido '+esc(ago(r.solicitadoEm))+'</div></div>'
       +'<div class="tags">'+tipoPill(r.tipo)+(h!=null?'<span class="chip '+(h<6?"bad":h<24?"mid":"neutral")+'">tarifa segura por '+esc(fmtH(h))+'</span>':"")+'</div></div>'
       +'<div class="proc-g"><div class="cx"><span class="l">Viagem</span><span><b>'+esc(r.desc)+'</b></span><span class="faint">'+esc(dtSem(r.inicio))+' · '+esc(hora(r.inicio))+(r.fim?" até "+esc(dtSem(r.fim)):"")+'</span></div>'
       +'<div class="cx"><span class="l">Valor</span><span class="big">'+esc(brl(totalRes(r)))+'</span><span class="faint">'+(N(r.menorTarifa)?"menor tarifa "+esc(brl(r.menorTarifa)):esc(r.fornecedor))+'</span></div>'
       +'<div class="cx"><span class="l">Antecedência</span><span class="big">'+esc(String(antecedencia(r)))+' dias</span><span class="faint">política: '+esc(String(r.internacional?e.politica.antecIntl:e.politica.antecedencia))+' dias</span></div>'
       +'<div class="cx"><span class="l">Aprovador</span><span><b>'+esc(e.aprovador||"—")+'</b></span><span class="faint">'+esc(e.telefone||"")+'</span></div></div>'
       +(fp.length?'<div class="warnbox"><b>Fora da política:</b> '+fp.map(esc).join("; ")+'.</div>':'<div class="evo">A '+esc(e.curto)+' aprova todas as viagens antes da emissão, mesmo dentro da política.</div>')
       +docs.map(([n,t])=>'<div class="warnbox"><b>Documento:</b> '+esc(t)+'.</div>').join("")
       +'<div class="acts">'+(e.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(e.telefone,msg))+'">Pedir aprovação</a>':"")+'<button class="btn sm pri" data-act="aprovar" data-id="'+esc(r.id)+'">Aprovado</button><button class="btn sm" data-act="recusar" data-id="'+esc(r.id)+'">Recusado</button><button class="btn sm ghost" data-act="editarRes" data-id="'+esc(r.id)+'">Editar</button></div></article>'}).join("")+'</div>':'<div class="empty">Nada esperando aprovação.</div>')
   +'<section class="panel"><div class="panel-h"><h2>Políticas das empresas</h2><p>o painel confere sozinho</p></div><div class="tablewrap"><table><thead><tr><th>Empresa</th><th>Aéreo nacional</th><th>Internacional</th><th>Antecedência</th><th>Hotel por noite</th><th>Aprovação</th></tr></thead><tbody>'
   +S.empresas.filter(e=>empOk({empresaId:e.id})).map(e=>{const p=e.politica||{};return '<tr><td><b>'+esc(e.curto)+'</b></td><td>até '+brl(p.aereoMax)+'</td><td>até '+brl(p.aereoIntMax)+(p.executivaIntl?" · executiva liberada":"")+'</td><td>'+int(p.antecedencia)+' dias</td><td>até '+brl(p.hotelMax)+'</td><td>'+(p.aprovaTudo?"todas as viagens":"só fora da política")+' · '+esc(e.aprovador)+'</td></tr>'}).join("")
   +'</tbody></table></div></section>';
}

/* ---------- reservas e emissões ---------- */
function vReservas(){
  const rs=R_();
  const fs={ativas:["Ativas",r=>ativa(r)&&r.status!=="Recusada"&&fase(r)!=="feita"],emitir:["Para emitir",r=>r.status==="Aprovada, emitir"],aprovar:["Em aprovação",r=>r.status==="Aguardando aprovação"],feitas:["Concluídas",r=>emitida(r)&&fase(r)==="feita"&&inPeriod(r.inicio)],canceladas:["Canceladas",r=>["Cancelada","Recusada"].includes(r.status)]};
  let ls=rs.filter(fs[S.resFiltro][1]);if(S.resTipo!=="Todos")ls=ls.filter(r=>r.tipo===S.resTipo);
  ls.sort((a,b)=>S.resFiltro==="feitas"||S.resFiltro==="canceladas"?String(b.inicio).localeCompare(String(a.inicio)):String(a.inicio).localeCompare(String(b.inicio)));
  const per=rs.filter(vendidoEm);const aer=per.filter(r=>r.tipo==="Aéreo"&&!r.internacional);
  const an=media(per.filter(r=>r.tipo==="Aéreo").map(antecedencia).filter(x=>x!=null));
  return head("Reservas e emissões","Tudo o que foi reservado","Aéreo, hotel, carro, translado, seguro, visto e ônibus, com localizador, prazo de emissão, fee e o que já foi faturado.",'<button class="btn pri" data-act="novaRes">Nova reserva</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Para emitir",int(rs.filter(fs.emitir[1]).length),"aprovadas, falta emitir",rs.some(fs.emitir[1])?"warn":"")+kpi("Emitidas no período",int(per.length),fmtCurto(per.reduce((a,r)=>a+totalRes(r),0)))+kpi("Bilhete nacional médio",aer.length?brl(media(aer.map(r=>N(r.valor)))):"—","sem taxas")+kpi("Antecedência média",an!=null?Math.round(an)+" dias":"—","do pedido ao embarque (aéreo)")+kpi("Economia gerada",fmtCurto(per.reduce((a,r)=>a+economia(r),0)),"contra a tarifa de balcão","accent")+'</div>'
   +'<div class="chips-filter">'+Object.entries(fs).map(([k,[l,f]])=>'<button data-act="filtroRes" data-v="'+k+'" class="'+(S.resFiltro===k?"on":"")+'">'+esc(l)+' · '+rs.filter(f).length+'</button>').join("")+'<span class="sep"></span>'+["Todos",...TIPOS].map(t=>'<button data-act="tipoRes" data-v="'+esc(t)+'" class="'+(S.resTipo===t?"on":"")+'">'+esc(t)+'</button>').join("")+'</div>'
   +(ls.length?'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Embarque</th><th>Viajante</th><th>Serviço</th><th>Localizador</th><th>Valor</th><th>Situação</th><th></th></tr></thead><tbody>'
     +ls.slice(0,60).map(r=>{const v=viaDe(r.viajanteId)||{};const cr=r.status==="Aprovada, emitir"&&creditoPara(r);const h=r.limiteEmissao&&r.status==="Aprovada, emitir"?horasAte(r.limiteEmissao):null;
       const voucher="Olá, "+primeiro(v.nome)+"! Sua reserva está confirmada: "+r.desc+", "+dtSem(r.inicio)+" às "+hora(r.inicio)+(r.localizador?". Localizador "+r.localizador:"")+". Qualquer imprevisto, o plantão 24h da Valorize atende no "+AG.waTxt+". Boa viagem!";
       return '<tr><td><b>'+esc(dt(r.inicio))+'</b><br><span class="faint">'+esc(hora(r.inicio))+'</span></td><td><b>'+esc(v.nome||"—")+'</b><br><span class="faint">'+esc(empCurto(r.empresaId))+' · '+esc(r.centro||"")+'</span></td><td>'+tipoPill(r.tipo)+'<br><span class="faint">'+esc(r.desc)+'</span>'+(cr?'<br><span class="chip mid">crédito de '+brl(cr.valor)+' na '+esc(cr.fornecedor)+'</span>':"")+'</td><td><span class="cnj">'+esc(r.localizador||"—")+'</span><br><span class="faint">'+esc(r.fornecedor||"")+'</span></td><td class="num"><b>'+brl(totalRes(r))+'</b><br><span class="faint">fee '+brl(r.fee)+(N(r.comissaoPct)?" · com. "+int(r.comissaoPct)+"%":"")+'</span></td><td><span class="chip '+stChip(r.status)+'">'+esc(stRot(r))+'</span>'+(h!=null?'<br><span class="faint">emitir em '+esc(fmtH(h))+'</span>':"")+(r.faturaId?'<br><span class="faint">faturada</span>':"")+'</td>'
       +'<td><div class="acts">'+(r.status==="Aprovada, emitir"?'<button class="btn sm pri" data-act="emitir" data-id="'+esc(r.id)+'">Emitir</button>':"")+(emitida(r)&&fase(r)==="futura"&&v.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(v.telefone,voucher))+'">Voucher</a>':"")+(ativa(r)&&fase(r)==="futura"?'<button class="btn sm" data-act="cancelarRes" data-id="'+esc(r.id)+'">Cancelar</button>':"")+'<button class="btn sm ghost" data-act="editarRes" data-id="'+esc(r.id)+'">Editar</button></div></td></tr>'}).join("")
     +'</tbody></table></div>'+(ls.length>60?'<p class="faint">Mostrando 60 de '+ls.length+'. Use os filtros ou a busca.</p>':"")+'</section>':'<div class="empty">Nenhuma reserva neste filtro.</div>');
}

/* ---------- viajantes e cuidado em viagem ---------- */
function vViajantes(){
  const rs=R_().filter(emitida);
  const agora=rs.filter(r=>fase(r)==="agora");const sem=rs.filter(r=>fase(r)==="futura"&&daysAgo(r.inicio)>-7);
  const grupo=list=>{const m={};list.forEach(r=>{(m[r.viajanteId]=m[r.viajanteId]||[]).push(r)});return Object.entries(m)};
  const vs=S.viajantes.filter(empOk);
  const docs=vs.map(v=>[v,docAviso(v,R_().filter(r=>String(r.viajanteId)===v.id&&ativa(r)&&fase(r)==="futura"&&r.internacional).sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio)))[0])]).filter(x=>x[1].length);
  const card=([vid,list])=>{const v=viaDe(vid)||{};list.sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio)));const a=list.find(x=>x.tipo==="Aéreo"||x.tipo==="Rodoviário")||list[0];const h=list.find(x=>x.tipo==="Hotel");const oc=S.ocorrencias.find(o=>o.viajanteId===vid&&o.status==="Aberta");
    const msg="Olá, "+primeiro(v.nome)+"! Aqui é do plantão da Valorize Viagens. Passando para saber se está tudo certo na viagem para "+a.destino+". Qualquer imprevisto, é só chamar aqui, 24 horas.";
    return '<article class="proc'+(oc?" alerta":"")+'"><div class="proc-h"><div><div class="who"><b>'+esc(v.nome)+'</b>'+(v.vip?'<span class="tag">VIP</span>':"")+'<span class="faint">'+esc(v.cargo||"")+' · '+esc(empCurto(v.empresaId))+'</span></div><div class="faint">'+esc(v.telefone||"")+(v.pref?' · '+esc(v.pref):"")+'</div></div><div class="tags">'+(oc?'<span class="chip bad">'+esc(oc.tipo)+'</span>':'<span class="chip good">'+(fase(a)==="agora"?"em viagem":"vai viajar")+'</span>')+(a.internacional?'<span class="chip mid">internacional</span>':"")+'</div></div>'
     +'<div class="proc-g"><div class="cx"><span class="l">Onde</span><span class="big">'+esc(a.destino)+'</span></div><div class="cx"><span class="l">Hospedagem</span><span>'+esc(h?h.desc:"sem hotel pela agência")+'</span>'+(h&&h.localizador?'<span class="faint cnj">'+esc(h.localizador)+'</span>':"")+'</div><div class="cx"><span class="l">'+(fase(a)==="agora"?"Volta":"Embarque")+'</span><span><b>'+esc(dtSem(fase(a)==="agora"?a.fim:a.inicio))+'</b> · '+esc(hora(fase(a)==="agora"?a.fim:a.inicio))+'</span><span class="faint">'+esc(a.fornecedor||"")+' · <span class="cnj">'+esc(a.localizador||"")+'</span></span></div><div class="cx"><span class="l">Serviços</span><span>'+list.map(x=>tipoPill(x.tipo)).join(" ")+'</span></div></div>'
     +'<div class="acts">'+(v.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(v.telefone,msg))+'">Falar com o viajante</a>':"")+'<button class="btn sm" data-act="novaOc" data-id="'+esc(vid)+'">Registrar imprevisto</button></div></article>'};
  const tabs=[["agora","Viajando agora · "+new Set(agora.map(r=>r.viajanteId)).size],["semana","Próximos 7 dias · "+new Set(sem.map(r=>r.viajanteId)).size],["todos","Cadastro · "+vs.length]];
  let corpo="";
  if(S.viaVer==="agora")corpo=agora.length?'<div class="procs">'+grupo(agora).map(card).join("")+'</div>':'<div class="empty">Ninguém viajando agora.</div>';
  else if(S.viaVer==="semana")corpo=sem.length?'<div class="procs">'+grupo(sem).map(card).join("")+'</div>':'<div class="empty">Nenhum embarque nos próximos 7 dias.</div>';
  else corpo='<section class="panel"><div class="tablewrap"><table><thead><tr><th>Viajante</th><th>Empresa</th><th>Passaporte</th><th>Visto EUA</th><th>Viagens no ano</th><th>Gasto no ano</th><th></th></tr></thead><tbody>'
    +vs.slice().sort((a,b)=>a.nome.localeCompare(b.nome)).map(v=>{const ano=S.reservas.filter(r=>r.viajanteId===v.id&&emitida(r)&&daysAgo(r.inicio)<365);const d=docAviso(v);return '<tr><td><b>'+esc(v.nome)+'</b>'+(v.vip?' <span class="tag">VIP</span>':"")+'<br><span class="faint">'+esc(v.cargo||"")+' · '+esc(v.centro||"")+'</span></td><td>'+esc(empCurto(v.empresaId))+'</td><td>'+(v.passaporteVal?esc(dtFull(v.passaporteVal)):'<span class="faint">não tem</span>')+(d.length?'<br><span class="chip mid">'+esc(d[0][1])+'</span>':"")+'</td><td>'+(v.vistoEUA?esc(dtFull(v.vistoEUA)):'<span class="faint">não tem</span>')+'</td><td class="num">'+int(ano.filter(r=>r.tipo==="Aéreo"||r.tipo==="Rodoviário").length)+'</td><td class="num">'+brl(ano.reduce((a,r)=>a+totalRes(r),0))+'</td><td><button class="btn sm ghost" data-act="editarVia" data-id="'+esc(v.id)+'">Editar</button></td></tr>'}).join("")
    +'</tbody></table></div></section>';
  return head("Viajantes","Quem está na estrada","Onde cada viajante está agora, em que hotel, quando volta e se os documentos estão em ordem. Em um imprevisto, o plantão sabe na hora quem procurar.",'<button class="btn pri" data-act="novoVia">Cadastrar viajante</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Viajando agora",int(new Set(agora.map(r=>r.viajanteId)).size),agora.filter(r=>r.internacional&&r.tipo==="Aéreo").length+" fora do Brasil")+kpi("Embarcam em 7 dias",int(new Set(sem.map(r=>r.viajanteId)).size),"com voo ou ônibus emitido")+kpi("Documentos com problema",int(docs.length),"passaporte ou visto",docs.length?"warn":"")+kpi("Viajantes cadastrados",int(vs.length),int(vs.filter(v=>v.vip).length)+" VIP","accent")+'</div>'
   +docs.map(([v,d])=>'<div class="warnbox"><b>'+esc(v.nome)+' ('+esc(empCurto(v.empresaId))+'):</b> '+d.map(x=>esc(x[1])).join("; ")+'.</div>').join("")
   +'<div class="chips-filter">'+tabs.map(([k,l])=>'<button data-act="viaVer" data-v="'+k+'" class="'+(S.viaVer===k?"on":"")+'">'+esc(l)+'</button>').join("")+'</div>'+corpo;
}

/* ---------- plantão 24h ---------- */
const ESCALA=["Enrique","Camila","Rafael","Enrique","Camila","Rafael","Felipe"];
function vPlantao(){
  const os=S.ocorrencias.filter(empOk).sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
  const ab=os.filter(o=>o.status==="Aberta");const res=os.filter(o=>o.resolvidoEm&&inPeriod(o.criadoEm));
  const tm=media(res.map(o=>(new Date(o.resolvidoEm)-new Date(o.criadoEm))/36e5));
  const hoje=ESCALA[new Date().getDay()];
  return head("Plantão 24h","Imprevisto não espera horário comercial","Voo cancelado, conexão perdida, hotel sem reserva: cada chamado fica registrado com quem atendeu, quanto tempo levou e se gerou custo para a empresa.",'<button class="btn pri" data-act="novaOc">Registrar chamado</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Chamados abertos",int(ab.length),ab.length?"atender agora":"nada pendente",ab.length?"warn":"")+kpi("Tempo médio de solução",tm!=null?fmtH(tm):"—","no período")+kpi("Resolvidos em 1 hora",res.length?pct(res.filter(o=>(new Date(o.resolvidoEm)-new Date(o.criadoEm))/36e5<=1).length/res.length,0):"—","dos chamados do período")+kpi("Custo extra",brl(res.reduce((a,o)=>a+N(o.custoExtra),0)),"diferenças e multas repassadas","accent")+'</div>'
   +'<div class="grid2"><section class="panel plantao-card"><div class="panel-h"><h2>De plantão hoje</h2><span class="chip good">'+esc(hoje)+'</span></div><p class="muted">O número do plantão é o mesmo WhatsApp da agência, <b>'+esc(AG.waTxt)+'</b>, e o telefone '+esc(AG.tel)+' desvia para o celular de quem está na escala depois das 18h e nos fins de semana.</p><ul class="wlist">'+["dom","seg","ter","qua","qui","sex","sáb"].map((d,i)=>'<li><span>'+esc(d)+'</span><b'+(i===new Date().getDay()?' class="good-t"':"")+'>'+esc(ESCALA[i])+'</b></li>').join("")+'</ul></section>'
   +'<section class="panel"><div class="panel-h"><h2>Tipos de chamado</h2><p>histórico</p></div>'+barras(OC_TIPOS.map(t=>[t,os.filter(o=>o.tipo===t).length]).filter(x=>x[1]),int,"bad")+'<p class="faint">Cada chamado conta no relatório da empresa: mostra o valor da agência quando algo dá errado.</p></section></div>'
   +(os.length?'<div class="procs">'+os.slice(0,20).map(o=>{const v=viaDe(o.viajanteId)||{};const r=o.reservaId?resDe(o.reservaId):null;const dur=o.resolvidoEm?(new Date(o.resolvidoEm)-new Date(o.criadoEm))/36e5:-horasAte(o.criadoEm);
      return '<article class="proc'+(o.status==="Aberta"?" alerta":"")+'"><div class="proc-h"><div><div class="who"><b>'+esc(o.tipo)+'</b><span class="chip '+(o.status==="Aberta"?"bad":"good")+'">'+esc(o.status)+'</span></div><div class="faint">'+esc(v.nome||"—")+' · '+esc(empCurto(o.empresaId))+' · por '+esc(o.canal||"")+' · '+esc(ago(o.criadoEm))+' · '+esc(o.atendente||"")+'</div></div><div class="tags"><span class="chip neutral">'+(o.status==="Aberta"?"aberto há ":"resolvido em ")+esc(fmtH(dur))+'</span>'+(N(o.custoExtra)?'<span class="chip mid">'+brl(o.custoExtra)+' extra</span>':"")+'</div></div>'
       +(r?'<div class="faint">'+tipoPill(r.tipo)+' '+esc(r.desc)+' · <span class="cnj">'+esc(r.localizador||"")+'</span></div>':"")
       +(o.obs?'<div class="evo">'+esc(o.obs)+'</div>':"")
       +'<div class="acts">'+(v.telefone&&o.status==="Aberta"?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(v.telefone,"Olá, "+primeiro(v.nome)+", aqui é do plantão da Valorize. Já estamos resolvendo: "+String(o.obs||o.tipo).replace(/\.$/,"")+". Te aviso aqui em minutos."))+'">Falar com o viajante</a>':"")+(o.status==="Aberta"?'<button class="btn sm pri" data-act="resolverOc" data-id="'+esc(o.id)+'">Resolvido</button>':"")+'<button class="btn sm ghost" data-act="editarOc" data-id="'+esc(o.id)+'">Editar</button></div></article>'}).join("")+'</div>':'<div class="empty">Nenhum chamado ainda.</div>');
}

/* ---------- créditos e bilhetes não usados ---------- */
function vCreditos(){
  const cs=S.creditos.filter(empOk).map(c=>Object.assign({},c,{_st:c.status==="Disponível"&&daysAgo(c.validade)>0?"Vencido":c.status}));
  const ls=cs.filter(c=>c._st===S.crFiltro).sort((a,b)=>String(a.validade).localeCompare(String(b.validade)));
  const disp=cs.filter(c=>c._st==="Disponível");
  return head("Créditos e bilhetes","Dinheiro parado nas companhias","Bilhete cancelado ou não usado vira crédito com prazo para usar. O painel avisa antes de vencer e lembra do crédito na hora de emitir para o mesmo viajante.",'<button class="btn pri" data-act="novoCr">Lançar crédito</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Disponível",brl(disp.reduce((a,c)=>a+N(c.valor),0)),int(disp.length)+" créditos")+kpi("Vence em 30 dias",brl(disp.filter(c=>daysAgo(c.validade)>-30).reduce((a,c)=>a+N(c.valor),0)),"usar já",disp.some(c=>daysAgo(c.validade)>-30)?"warn":"")+kpi("Reaproveitado",brl(cs.filter(c=>c._st==="Usado").reduce((a,c)=>a+N(c.valor),0)),"créditos usados em viagens novas")+kpi("Perdido",brl(cs.filter(c=>c._st==="Vencido").reduce((a,c)=>a+N(c.valor),0)),"venceu sem uso","accent")+'</div>'
   +'<div class="chips-filter">'+["Disponível","Usado","Vencido"].map(k=>'<button data-act="filtroCr" data-v="'+k+'" class="'+(S.crFiltro===k?"on":"")+'">'+k+' · '+cs.filter(c=>c._st===k).length+'</button>').join("")+'</div>'
   +(ls.length?'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Viajante</th><th>Companhia</th><th>Valor</th><th>Validade</th><th>Origem</th><th></th></tr></thead><tbody>'+ls.map(c=>{const d=-daysAgo(c.validade);return '<tr><td><b>'+esc(viaNome(c.viajanteId))+'</b><br><span class="faint">'+esc(empCurto(c.empresaId))+'</span></td><td>'+esc(c.fornecedor)+'<br><span class="faint cnj">'+esc(c.localizador||"")+'</span></td><td class="num"><b>'+brl(c.valor)+'</b></td><td>'+esc(dtFull(c.validade))+'<br><span class="chip '+(c._st!=="Disponível"?"neutral":d<=30?"bad":d<=90?"mid":"good")+'">'+(c._st==="Usado"?"usado "+esc(dt(c.usadoEm)):d<0?"venceu":"faltam "+Math.ceil(d)+" dias")+'</span></td><td class="muted">'+esc(c.origem||"")+'</td><td><div class="acts">'+(c._st==="Disponível"?'<button class="btn sm pri" data-act="usarCr" data-id="'+esc(c.id)+'">Usado</button>':"")+'<button class="btn sm ghost" data-act="editarCr" data-id="'+esc(c.id)+'">Editar</button></div></td></tr>'}).join("")+'</tbody></table></div></section>':'<div class="empty">Nenhum crédito aqui.</div>');
}

/* ---------- eventos e incentivo ---------- */
function vEventos(){
  const es=S.eventos.filter(empOk).sort((a,b)=>(a.etapa==="realizado")-(b.etapa==="realizado")||String(a.inicio).localeCompare(String(b.inicio)));
  const at=es.filter(e=>e.etapa!=="realizado");
  const atras=at.reduce((a,e)=>a+(e.checklist||[]).filter(k=>!k.ok&&daysAgo(k.prazo)>0).length,0);
  return head("Eventos e incentivo","Convenções, viagens de incentivo e feiras","Cada evento com orçamento, fornecedores contratados e pagos, participantes confirmados, rooming list e o checklist com prazo.",'<button class="btn pri" data-act="novoEv">Novo evento</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Em andamento",int(at.length),at.filter(e=>e.etapa==="producao").length+" em produção")+kpi("Participantes",int(at.reduce((a,e)=>a+N(e.participantes),0)),int(at.reduce((a,e)=>a+N(e.confirmados),0))+" confirmados")+kpi("Itens atrasados",int(atras),"no checklist",atras?"warn":"")+kpi("Orçamentos",fmtCurto(at.reduce((a,e)=>a+N(e.orcamento),0)),"aprovados ou em proposta")+kpi("Fee da agência",fmtCurto(at.reduce((a,e)=>a+N(e.feeAgencia),0)),"previsto","accent")+'</div>'
   +(es.length?'<div class="procs">'+es.map(e=>{const ck=e.checklist||[];const ok=ck.filter(k=>k.ok).length;const forn=e.fornecedores||[];const cont=forn.reduce((a,f)=>a+N(f.valor),0),pago=forn.reduce((a,f)=>a+N(f.pago),0);const dias=Math.ceil(-daysAgo(e.inicio));
      const metric=(l,v,frac,h)=>'<div class="metric"><span class="l">'+esc(l)+'</span><span class="v">'+esc(v)+'</span><div class="bar"><span style="width:'+Math.min(100,Math.round((frac||0)*100))+'%"></span></div><span class="faint">'+esc(h||"")+'</span></div>';
      const i=EV_ETAPAS.findIndex(x=>x[0]===e.etapa);
      return '<article class="proc"><div class="proc-h"><div><div class="who"><b>'+esc(e.nome)+'</b><span class="tag">'+esc(e.tipo)+'</span></div><div class="faint">'+esc(empNome(e.empresaId))+' · '+esc(e.local)+' · '+esc(dtSem(e.inicio))+(diaKey(e.fim)!==diaKey(e.inicio)?" a "+esc(dtSem(e.fim)):"")+' · '+esc(e.resp||"")+'</div></div><div class="tags">'+(e.etapa==="realizado"?'<span class="chip neutral">realizado</span>':'<span class="chip '+(dias<=15?"mid":"neutral")+'">faltam '+dias+' dias</span>')+'</div></div>'
       +'<div class="fases">'+EV_ETAPAS.map(([k,l],j)=>'<span class="'+(j<i?"done":j===i?"now":"")+'">'+esc(l)+'</span>').join("")+'</div>'
       +'<div class="metrics">'+metric("Confirmados",int(e.confirmados)+" de "+int(e.participantes),N(e.participantes)?N(e.confirmados)/N(e.participantes):0,"participantes")+(N(e.quartos)?metric("Rooming list",int(e.rooming)+" de "+int(e.quartos),N(e.rooming)/N(e.quartos),"apartamentos preenchidos"):metric("Checklist",ok+" de "+ck.length,ck.length?ok/ck.length:0,"itens prontos"))+metric("Contratado",fmtCurto(cont),N(e.orcamento)?cont/N(e.orcamento):0,"de "+fmtCurto(e.orcamento)+" do orçamento")+metric("Pago aos fornecedores",fmtCurto(pago),cont?pago/cont:0,cont?pct(pago/cont,0)+" do contratado":"nada contratado")+'</div>'
       +(ck.length?'<div class="checks">'+ck.map((k,j)=>{const late=!k.ok&&daysAgo(k.prazo)>0;return '<label class="ck'+(k.ok?" ok":late?" late":"")+'"><input type="checkbox" data-act="ckEv" data-id="'+esc(e.id)+'" data-i="'+j+'"'+(k.ok?" checked":"")+'>'+esc(k.t)+(k.ok?"":' <span class="faint">· '+esc(dt(k.prazo))+'</span>')+'</label>'}).join("")+'</div>':"")
       +(forn.length?'<ul class="wlist">'+forn.map(f=>'<li><span>'+esc(f.nome)+'</span><span class="num">'+brl(f.pago)+' de <b>'+brl(f.valor)+'</b></span></li>').join("")+'</ul>':"")
       +'<div class="acts"><button class="btn sm" data-act="ckNovo" data-id="'+esc(e.id)+'">Item no checklist</button><button class="btn sm" data-act="fornEv" data-id="'+esc(e.id)+'">Fornecedor</button><button class="btn sm ghost" data-act="editarEv" data-id="'+esc(e.id)+'">Editar</button></div></article>'}).join("")+'</div>':'<div class="empty">Nenhum evento ainda.</div>');
}

/* ---------- empresas clientes ---------- */
function vEmpresas(){
  const es=S.empresas.filter(e=>empOk({empresaId:e.id}));
  const ano=r=>emitida(r)&&daysAgo(r.emitidoEm)<365&&daysAgo(r.emitidoEm)>=0;
  return head("Empresas clientes","As contas da Valorize","Cada empresa com a política de viagem, o aprovador, o fee combinado, o jeito de faturar e quanto do limite de crédito já está em uso.",'<button class="btn pri" data-act="novaEmp">Cadastrar empresa</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Empresas ativas",int(es.filter(e=>e.status==="Ativa").length),int(es.filter(e=>e.status!=="Ativa").length)+" em implantação")+kpi("Viajantes",int(S.viajantes.filter(empOk).length),"cadastrados")+kpi("Volume em 12 meses",fmtCurto(S.reservas.filter(empOk).filter(ano).reduce((a,r)=>a+totalRes(r),0)),"emitido pela agência")+kpi("Receita em 12 meses",fmtCurto(S.reservas.filter(empOk).filter(ano).reduce((a,r)=>a+receitaRes(r),0)),"fees e comissões","accent")+'</div>'
   +'<div class="procs">'+es.map(e=>{const rs=S.reservas.filter(r=>r.empresaId===e.id);const a12=rs.filter(ano);const u=usoLimite(e);const p=e.politica||{};const ult=rs.filter(emitida).sort((a,b)=>String(b.emitidoEm).localeCompare(String(a.emitidoEm)))[0];
      return '<article class="proc"><div class="proc-h"><div><div class="who"><b>'+esc(e.nome)+'</b><span class="chip '+(e.status==="Ativa"?"good":"mid")+'">'+esc(e.status)+'</span></div><div class="faint">'+esc(e.setor)+' · '+esc(e.cidade)+' · CNPJ '+esc(e.cnpj||"—")+' · cliente desde '+esc(dtFull(e.desde))+' · atendida por '+esc(e.resp||"—")+'</div></div></div>'
       +'<div class="ficha"><span>aéreo até '+brl(p.aereoMax)+'</span><span>internacional até '+brl(p.aereoIntMax)+'</span><span>'+int(p.antecedencia)+' dias de antecedência</span><span>hotel até '+brl(p.hotelMax)+'/noite</span><span>'+(p.aprovaTudo?"aprova todas":"aprova fora da política")+'</span>'+(p.executivaIntl?'<span>executiva no internacional</span>':"")+'</div>'
       +'<div class="proc-g"><div class="cx"><span class="l">Contato e aprovador</span><span><b>'+esc(e.contato)+'</b></span><span class="faint">'+esc(e.cargoContato||"")+' · '+esc(e.telefone||"")+'</span></div>'
       +'<div class="cx"><span class="l">Fee por emissão</span><span>aéreo '+brl(e.fee.aereo)+' · hotel '+brl(e.fee.hotel)+'</span><span class="faint">outros serviços '+brl(e.fee.outros)+'</span></div>'
       +'<div class="cx"><span class="l">Faturamento</span><span><b>'+esc(e.faturamento)+'</b>, '+int(e.prazo)+' dias</span><span class="faint">'+(ult?"última emissão "+esc(ago(ult.emitidoEm)):"sem emissões ainda")+'</span></div>'
       +'<div class="cx"><span class="l">12 meses</span><span class="big">'+esc(fmtCurto(a12.reduce((x,r)=>x+totalRes(r),0)))+'</span><span class="faint">'+int(a12.filter(r=>r.tipo==="Aéreo").length)+' bilhetes · '+int(S.viajantes.filter(v=>v.empresaId===e.id).length)+' viajantes</span></div></div>'
       +'<div class="metric"><span class="l">Limite de crédito · '+brl(u.tot)+' de '+brl(e.limite)+' em uso ('+brl(u.ab)+' em faturas abertas, '+brl(u.af)+' a faturar)</span><div class="bar'+(u.pct>.85?" hot":"")+'"><span style="width:'+Math.min(100,Math.round(u.pct*100))+'%"></span></div></div>'
       +'<div class="acts"><button class="btn sm" data-act="verRel" data-id="'+esc(e.id)+'">Relatório</button><button class="btn sm" data-act="novoVia" data-id="'+esc(e.id)+'">Viajante</button>'+(e.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(e.telefone,"Olá, "+primeiro(e.contato)+"! Aqui é da Valorize Viagens."))+'">WhatsApp</a>':"")+'<button class="btn sm ghost" data-act="politica" data-id="'+esc(e.id)+'">Política</button><button class="btn sm ghost" data-act="editarEmp" data-id="'+esc(e.id)+'">Editar</button></div></article>'}).join("")+'</div>';
}

/* ---------- relatórios por empresa ---------- */
function vRelatorios(){
  if(S.emp!=="todas")S.relEmp=S.emp;
  const e=empDe(S.relEmp)||S.empresas.filter(x=>x.status==="Ativa")[0]||S.empresas[0];
  if(!e)return head("Relatórios","Relatório da empresa","Cadastre uma empresa para ver o relatório.");
  const rs=S.reservas.filter(r=>r.empresaId===e.id&&emitida(r)&&inPeriod(r.inicio));
  const tot=rs.reduce((a,r)=>a+totalRes(r)+N(r.fee),0);const aer=rs.filter(r=>r.tipo==="Aéreo");
  const fora=aer.filter(r=>foraPolitica(r).length);const eco=rs.reduce((a,r)=>a+economia(r),0);const an=media(aer.map(antecedencia).filter(x=>x!=null));
  const soma=(f)=>{const m={};rs.forEach(r=>{const k=f(r);if(k)m[k]=(m[k]||0)+totalRes(r)});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
  const vMes={};rs.forEach(r=>{const k=mesKey(r.inicio);vMes[k]=(vMes[k]||0)+totalRes(r)});
  const viag={};aer.forEach(r=>{viag[r.destino]=(viag[r.destino]||0)+1});
  const oc=S.ocorrencias.filter(o=>o.empresaId===e.id&&inPeriod(o.criadoEm));
  const per={"30":"últimos 30 dias","90":"últimos 90 dias","180":"últimos 6 meses","tudo":"todo o histórico"}[S.periodo];
  const resumo="Resumo de viagens da "+e.nome+" ("+per+"), pela Valorize Viagens:\n• Gasto total: "+brl(tot)+" em "+rs.length+" serviços\n• "+aer.length+" bilhetes aéreos, antecedência média de "+(an!=null?Math.round(an):"—")+" dias\n• Economia contra a tarifa de balcão: "+brl(eco)+"\n• Viagens fora da política: "+fora.length+" de "+aer.length+"\n• Chamados no plantão 24h: "+oc.length+"\nO relatório completo vai em PDF por e-mail.";
  return head("Relatórios","Relatório de viagens da empresa","O que a empresa gastou, com quem, para onde, quanto economizou e o que saiu da política. Dá para mandar o resumo no WhatsApp ou imprimir em PDF para a reunião mensal.",'<button class="btn" data-act="imprimir">Imprimir ou PDF</button>'+(e.telefone?'<a class="btn pri wa" target="_blank" rel="noopener" href="'+esc(waLink(e.telefone,resumo))+'">Mandar resumo</a>':""))
   +stateMsg()+exemploBanner()
   +'<div class="chips-filter noprint">'+S.empresas.map(x=>'<button data-act="relEmp" data-v="'+esc(x.id)+'" class="'+(x.id===e.id?"on":"")+'">'+esc(x.curto)+'</button>').join("")+'</div>'
   +'<section class="panel rel-h"><div><span class="faint">Relatório de viagens · '+esc(per)+'</span><h2>'+esc(e.nome)+'</h2><span class="faint">Gerado em '+esc(dtFull(now()))+' pela Valorize Viagens · '+esc(AG.tel)+' · '+esc(AG.email)+'</span></div><img src="img/logo.webp" alt="Valorize Viagens" width="180" height="54" class="rel-logo"></section>'
   +'<div class="kpis">'+kpi("Gasto total",fmtCurto(tot),int(rs.length)+" serviços com fee")+kpi("Bilhetes aéreos",int(aer.length),aer.length?"média de "+brl(media(aer.map(r=>N(r.valor))))+" por bilhete":"")+kpi("Antecedência média",an!=null?Math.round(an)+" dias":"—","política: "+int(e.politica.antecedencia)+" dias")+kpi("Fora da política",aer.length?pct(fora.length/aer.length,0):"—",fora.length+" bilhetes",fora.length/Math.max(1,aer.length)>.2?"warn":"")+kpi("Economia gerada",fmtCurto(eco),"contra a tarifa de balcão","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Gasto por mês</h2></div>'+barChart(Object.keys(vMes).sort().slice(-6).map(k=>({l:mesNome(k),v:vMes[k]})),fmtCurto)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Por centro de custo</h2></div>'+barras(soma(r=>r.centro),fmtCurto,"gold")+'<div style="height:14px"></div>'+barras(soma(r=>r.tipo).map(([t,v])=>[t,v,TIPO_COR[t]]),fmtCurto)+'</section></div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Destinos mais visitados</h2><p>bilhetes</p></div>'+barras(Object.entries(viag).sort((a,b)=>b[1]-a[1]).slice(0,6),int)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Quem mais viajou</h2><p>gasto</p></div>'+barras(soma(r=>viaNome(r.viajanteId)).slice(0,6),fmtCurto,"gold")+'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Fora da política</h2><p>'+fora.length+' bilhete'+(fora.length===1?"":"s")+'</p></div>'+(fora.length?'<div class="tablewrap"><table><thead><tr><th>Data</th><th>Viajante</th><th>Trecho</th><th>Valor</th><th>Motivo</th><th>Justificativa</th></tr></thead><tbody>'+fora.sort((a,b)=>String(b.inicio).localeCompare(String(a.inicio))).map(r=>'<tr><td>'+esc(dtFull(r.inicio))+'</td><td>'+esc(viaNome(r.viajanteId))+'</td><td>'+esc(r.desc)+'</td><td class="num">'+brl(r.valor)+'</td><td class="muted">'+foraPolitica(r).map(esc).join("; ")+'</td><td class="muted">'+esc(r.justificativa||"—")+(r.aprovador?" · aprovado por "+esc(r.aprovador):"")+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Tudo dentro da política no período.</div>')+'</section>';
}

/* ---------- novas empresas (funil comercial) ---------- */
const recEst=n=>Math.round(N(n.viagensMes)*12*40);
function vVendas(){
  const negs=S.negocios;
  const cols=ETAPAS.map(([k,l])=>{const it=negs.filter(n=>n.etapa===k&&(!["contrato","perdido"].includes(k)||daysAgo(n.atualizadoEm)<=120)).sort((a,b)=>String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)));return {k,l,it,tot:it.reduce((a,n)=>a+N(n.gastoAnual),0)}});
  const aberto=negs.filter(n=>!["contrato","perdido"].includes(n.etapa));
  const fech=negs.filter(n=>n.etapa==="contrato"&&inPeriod(n.fechadoEm));const dec=negs.filter(n=>["contrato","perdido"].includes(n.etapa)&&inPeriod(n.atualizadoEm));
  return head("Novas empresas","Trazer mais empresas para a Valorize","Do primeiro contato ao contrato de gestão de viagens. O valor de cada cartão é quanto a empresa gasta por ano com viagem. Arraste entre as colunas ou mude a etapa no cartão.",'<button class="btn pri" data-act="novoNeg">Nova empresa</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Em negociação",int(aberto.length),fmtCurto(aberto.reduce((a,n)=>a+N(n.gastoAnual),0))+" de gasto anual")+kpi("Receita possível",fmtCurto(aberto.reduce((a,n)=>a+recEst(n),0)),"por ano, em fees")+kpi("Fechamento",dec.length?pct(dec.filter(n=>n.etapa==="contrato").length/dec.length,0):"—","das decididas no período")+kpi("Contratos no período",int(fech.length),fmtCurto(fech.reduce((a,n)=>a+N(n.gastoAnual),0))+" de volume por ano","accent")+'</div>'
   +'<div class="board">'+cols.map(c=>'<div class="col" data-col="'+c.k+'"><div class="col-h"><b>'+esc(c.l)+' · '+c.it.length+'</b><span class="num">'+(c.tot?fmtCurto(c.tot):"")+'</span></div>'
     +(c.it.length?c.it.map(n=>'<div class="card" draggable="true" data-neg="'+esc(n.id)+'" title="Toque para editar"><span class="t">'+esc(n.empresa)+'</span><span class="carro">'+esc(n.contato||"")+(n.cidade?" · "+esc(n.cidade):"")+'</span>'
       +'<div class="meta"><b class="num">'+(N(n.gastoAnual)?fmtCurto(n.gastoAnual)+"/ano":"gasto a levantar")+'</b><span class="tag">'+esc(n.origem||"—")+'</span></div>'
       +(N(n.viagensMes)?'<span class="faint">'+int(n.viagensMes)+' viagens por mês · '+esc(fmtCurto(recEst(n)))+' em fees</span>':"")
       +(n.etapa==="perdido"&&n.motivoPerda?'<span class="chip bad" style="align-self:flex-start">'+esc(n.motivoPerda)+'</span>':"")
       +'<div class="meta"><span class="faint">'+(n.etapa==="contrato"?"fechou "+esc(dt(n.fechadoEm)):"mexido "+esc(ago(n.atualizadoEm)))+'</span>'
       +'<select data-act="etapaNeg" data-id="'+esc(n.id)+'" aria-label="Mudar etapa">'+ETAPAS.map(([k,l])=>'<option value="'+k+'"'+(k===n.etapa?" selected":"")+'>'+l+'</option>').join("")+'</select></div>'
       +(n.etapa==="contrato"&&!S.empresas.some(e=>norm(e.nome)===norm(n.empresa))?'<button class="btn sm pri" data-act="negEmp" data-id="'+esc(n.id)+'">Cadastrar empresa</button>':"")
       +(["contato","diagnostico"].includes(n.etapa)&&n.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(n.telefone,"Olá, "+primeiro(n.contato)+"! Aqui é o Felipe, da Valorize Viagens. Para montar o diagnóstico gratuito de viagens da "+n.empresa+", consegue me mandar um relatório simples dos últimos 6 meses (trechos, datas e valores pagos)? Com ele eu mostro onde dá para economizar e como fica a política de viagem."))+'">Pedir dados</a>':"")+'</div>').join(""):'<p class="faint" style="padding:4px">Vazio</p>')
     +'</div>').join("")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>O que a Valorize oferece</h2><p>argumentos do diagnóstico</p></div><ul class="wlist">'
   +[["Política de viagem configurada","teto por trecho, antecedência e aprovador"],["Fee fixo por emissão","sem taxa escondida na tarifa"],["Fatura única quinzenal ou mensal","uma nota, com centro de custo"],["Plantão 24h","voo cancelado às 23h tem quem resolva"],["Relatório mensal","gasto, economia e quem saiu da política"],["Eventos e incentivo","convenções, feiras e premiações"]].map(([l,h])=>'<li><span><b>'+esc(l)+'</b></span><span class="faint" style="text-align:right">'+esc(h)+'</span></li>').join("")+'</ul></section>'
   +(()=>{const ps=negs.filter(n=>n.etapa==="perdido");if(!ps.length)return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2></div><div class="empty">Ninguém perdido.</div></section>';const m={};ps.forEach(n=>{const k=n.motivoPerda||"Sem motivo anotado";m[k]=(m[k]||0)+1});
      return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2><p>'+ps.length+' empresa'+(ps.length===1?"":"s")+'</p></div>'+barras(Object.entries(m).sort((a,b)=>b[1]-a[1]),null,"bad")+'</section>'})()
   +'</div>';
}

/* ---------- faturamento ---------- */
function vFaturas(){
  const fs=S.faturas.filter(empOk);
  const af={};S.reservas.filter(r=>empOk(r)&&faturavel(r)).forEach(r=>{(af[r.empresaId]=af[r.empresaId]||[]).push(r)});
  const abertas=fs.filter(f=>!f.pagoEm).sort((a,b)=>String(a.vencimento).localeCompare(String(b.vencimento)));
  const pagas=fs.filter(f=>f.pagoEm).sort((a,b)=>String(b.pagoEm).localeCompare(String(a.pagoEm)));
  const atr=abertas.filter(faturaAtras);
  const prazoMed=media(pagas.filter(f=>inPeriod(f.pagoEm)).map(f=>diasEntre(f.emissao,f.pagoEm)));
  const tabs=[["abertas","Em aberto · "+abertas.length],["afaturar","A faturar · "+Object.keys(af).length],["pagas","Pagas · "+pagas.length]];
  let corpo="";
  if(S.fatVer==="afaturar")corpo=Object.keys(af).length?'<div class="procs">'+Object.entries(af).map(([eid,rs])=>{const e=empDe(eid)||{};const t=rs.reduce((a,r)=>a+valorFatura(r),0);return '<article class="proc"><div class="proc-h"><div><div class="who"><b>'+esc(e.nome)+'</b><span class="tag">'+esc(e.faturamento||"")+'</span></div><div class="faint">'+rs.length+' serviços emitidos desde a última fatura · vence em '+int(e.prazo)+' dias</div></div><div class="tags"><span class="big num">'+brl(t)+'</span></div></div>'
      +'<ul class="itens">'+rs.sort((a,b)=>String(a.emitidoEm).localeCompare(String(b.emitidoEm))).map(r=>'<li>'+tipoPill(r.tipo)+'<span>'+esc(viaNome(r.viajanteId))+' · '+esc(r.desc)+'<br><span class="faint">emitido '+esc(dtFull(r.emitidoEm))+' · '+esc(r.centro||"")+' · fee '+brl(r.fee)+'</span></span><b class="num">'+brl(valorFatura(r))+'</b></li>').join("")+'</ul>'
      +'<div class="acts"><button class="btn sm pri" data-act="gerarFat" data-id="'+esc(eid)+'">Gerar fatura</button></div></article>'}).join("")+'</div>':'<div class="empty">Tudo faturado.</div>';
  else{const ls=S.fatVer==="pagas"?pagas.filter(f=>inPeriod(f.pagoEm)):abertas;
    corpo=ls.length?'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Fatura</th><th>Empresa</th><th>Competência</th><th>Valor</th><th>Vencimento</th><th></th></tr></thead><tbody>'+ls.map(f=>{const e=empDe(f.empresaId)||{};const at=faturaAtras(f);
      const msg="Olá, "+primeiro(e.contato)+". Aqui é o Jonatas, financeiro da Valorize Viagens. A fatura "+f.numero+" ("+brl2(f.valor)+", "+f.itens+" serviços de "+mesNome(f.competencia)+") "+(at?"venceu em "+dtFull(f.vencimento)+" e ainda não identificamos o pagamento":"vence em "+dtFull(f.vencimento))+". Posso reenviar o boleto e a nota?";
      return '<tr><td><b>'+esc(f.numero)+'</b><br><span class="faint">'+esc(f.nf||"")+'</span></td><td>'+esc(e.curto||"")+'</td><td>'+esc(mesNome(f.competencia))+' · '+int(f.itens)+' itens</td><td class="num"><b>'+brl2(f.valor)+'</b></td><td>'+esc(dtFull(f.vencimento))+'<br><span class="chip '+(f.pagoEm?"good":at?"bad":"mid")+'">'+(f.pagoEm?"paga "+esc(dt(f.pagoEm)):at?"atrasada "+Math.floor(daysAgo(f.vencimento))+" dias":"em aberto")+'</span></td><td><div class="acts">'+(!f.pagoEm?'<button class="btn sm pri" data-act="pagarFat" data-id="'+esc(f.id)+'">Recebido</button>'+(e.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(e.telefone,msg))+'">Cobrar</a>':""):"")+'<button class="btn sm ghost" data-act="verFat" data-id="'+esc(f.id)+'">Itens</button></div></td></tr>'}).join("")+'</tbody></table></div></section>':'<div class="empty">Nada aqui no período.</div>'}
  return head("Faturamento","Fatura das empresas","Tudo o que foi emitido entra na fatura da empresa no fechamento quinzenal ou mensal, com fee, centro de custo e nota. O painel mostra o que está vencido e cobra pelo WhatsApp.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Em aberto",brl(abertas.reduce((a,f)=>a+N(f.valor),0)),int(abertas.length)+(abertas.length===1?" fatura":" faturas"))+kpi("Vencido",brl(atr.reduce((a,f)=>a+N(f.valor),0)),int(atr.length)+(atr.length===1?" fatura atrasada":" faturas atrasadas"),atr.length?"warn":"")+kpi("A faturar",brl(Object.values(af).flat().reduce((a,r)=>a+valorFatura(r),0)),"emitido e ainda sem fatura")+kpi("Recebido no período",fmtCurto(pagas.filter(f=>inPeriod(f.pagoEm)).reduce((a,f)=>a+N(f.valor),0)),prazoMed!=null?"em média "+Math.round(prazoMed)+" dias depois da emissão":"","accent")+'</div>'
   +'<div class="chips-filter">'+tabs.map(([k,l])=>'<button data-act="fatVer" data-v="'+k+'" class="'+(S.fatVer===k?"on":"")+'">'+esc(l)+'</button>').join("")+'</div>'+corpo;
}

/* ---------- receita e fornecedores ---------- */
function vReceita(){
  const rs=S.reservas.filter(empOk).filter(r=>emitida(r)&&inPeriod(r.emitidoEm));
  const fees=rs.reduce((a,r)=>a+N(r.fee),0),com=rs.reduce((a,r)=>a+comissao(r),0);
  const evs=S.eventos.filter(empOk).filter(e=>e.etapa==="realizado"&&inPeriod(e.fim)).reduce((a,e)=>a+N(e.feeAgencia),0);
  const rMes={};S.reservas.filter(empOk).filter(emitida).forEach(r=>{if(daysAgo(r.emitidoEm)<0)return;const k=mesKey(r.emitidoEm);rMes[k]=(rMes[k]||0)+receitaRes(r)});
  const pc=pendCom().filter(empOk);const pcAtr=pc.filter(r=>daysAgo(r.fim)>45);
  const tri=new Date();const ini=new Date(tri.getFullYear(),Math.floor(tri.getMonth()/3)*3,1);
  const volCia=n=>S.reservas.filter(r=>r.tipo==="Aéreo"&&emitida(r)&&r.fornecedor===n&&new Date(r.emitidoEm)>=ini).reduce((a,r)=>a+N(r.valor),0);
  const porForn={};pc.forEach(r=>{(porForn[r.fornecedor]=porForn[r.fornecedor]||[]).push(r)});
  return head("Receita e fornecedores","Quanto a agência ganha","A receita da Valorize vem do fee por emissão, das comissões de hotel, carro e seguro, do fee dos eventos e dos incentivos das companhias aéreas. Aqui fica também o que os fornecedores ainda devem.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Receita no período",brl(fees+com+evs),"fees, comissões e eventos")+kpi("Fees de emissão",brl(fees),int(rs.length)+" emissões")+kpi("Comissões",brl(com),"hotel, carro, seguro e translado")+kpi("Fee de eventos",brl(evs),"eventos realizados")+kpi("Comissão a receber",brl(pc.reduce((a,r)=>a+comissao(r),0)),pcAtr.length+" com mais de 45 dias",pcAtr.length?"warn":"accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Receita por mês</h2><p>fees e comissões</p></div>'+barChart(Object.keys(rMes).sort().slice(-6).map(k=>({l:mesNome(k),v:rMes[k]})),fmtCurto)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Metas de incentivo das companhias</h2><p>trimestre atual</p></div>'+S.fornecedores.filter(f=>N(f.metaTri)).map(f=>{const v=volCia(f.nome);const fr=v/N(f.metaTri);return '<div class="metric" style="margin-bottom:12px"><span class="l"><b>'+esc(f.nome)+'</b> · '+brl(v)+' de '+brl(f.metaTri)+'</span><div class="bar"><span style="width:'+Math.min(100,Math.round(fr*100))+'%"></span></div><span class="faint">'+(fr>=1?"meta batida: incentivo de "+brl(v*N(f.overPct)/100):"faltam "+brl(N(f.metaTri)-v)+" para ganhar "+String(f.overPct).replace(".",",")+"% ("+brl(N(f.metaTri)*N(f.overPct)/100)+")")+'</span></div>'}).join("")+'<p class="faint">Concentrar as emissões numa companhia, quando a política da empresa deixa, ajuda a bater a meta.</p></section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Comissões a receber</h2><p>por fornecedor</p></div>'+(Object.keys(porForn).length?'<div class="tablewrap"><table><thead><tr><th>Fornecedor</th><th>Reservas</th><th>A receber</th><th>Mais antiga</th><th></th></tr></thead><tbody>'+Object.entries(porForn).map(([f,list])=>{const old=list.sort((a,b)=>String(a.fim).localeCompare(String(b.fim)))[0];return '<tr><td><b>'+esc(f)+'</b></td><td>'+int(list.length)+'</td><td class="num"><b>'+brl(list.reduce((a,r)=>a+comissao(r),0))+'</b></td><td>check-out '+esc(dtFull(old.fim))+'<br><span class="chip '+(daysAgo(old.fim)>45?"bad":"neutral")+'">'+Math.floor(daysAgo(old.fim))+' dias</span></td><td><button class="btn sm pri" data-act="recebeuCom" data-v="'+esc(f)+'">Recebido</button></td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">Nenhuma comissão pendente.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Fornecedores e acordos</h2></div><div class="tablewrap"><table><thead><tr><th>Fornecedor</th><th>Serviço</th><th>Acordo</th></tr></thead><tbody>'+S.fornecedores.map(f=>'<tr><td><b>'+esc(f.nome)+'</b></td><td>'+tipoPill(f.tipo)+'</td><td class="muted">'+esc(f.acordo)+'</td></tr>').join("")+'</tbody></table></div><p class="faint">Nomes genéricos na prévia. Entram os fornecedores e consolidadoras reais da Valorize.</p></section>';
}

/* ---------- anúncios e site ---------- */
function vMarketing(){
  const cs=S.campanhas.filter(c=>S.periodo==="tudo"||daysAgo(c.mes+"-15")<=N(S.periodo)+15);
  const inv=cs.reduce((a,c)=>a+N(c.investimento),0),ld=cs.reduce((a,c)=>a+N(c.leads),0);
  const porC={};cs.forEach(c=>{porC[c.plataforma]=(porC[c.plataforma]||0)+N(c.leads)});
  const fech=S.negocios.filter(n=>n.etapa==="contrato"&&inPeriod(n.fechadoEm));
  return head("Anúncios e site","De onde vêm os pedidos novos","Google Ads, LinkedIn, Instagram e o site novo. O que conta é quantas empresas pediram cotação e quantas viraram contrato.",'<button class="btn pri" data-act="novaCamp">Lançar números</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Investido",brl(inv),"no período")+kpi("Contatos gerados",int(ld),"pedidos de cotação e diagnóstico")+kpi("Custo por contato",ld&&inv?brl(inv/ld):"—","só mídia paga entra no custo")+kpi("Empresas fechadas",int(fech.length),fmtCurto(fech.reduce((a,n)=>a+N(n.gastoAnual),0))+" de volume por ano","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Contatos por canal</h2></div>'+barras(Object.entries(porC).sort((a,b)=>b[1]-a[1]),int)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>O que já está pronto</h2></div><ul class="wlist"><li><span>Site novo com cartão de cotação que abre o WhatsApp</span><b class="good-t">Pronto</b></li><li><span>Tag do Google Ads (AW-16575702108) do site atual</span><b class="mid-t">Levar ao site novo</b></li><li><span>Conversão “clicou no WhatsApp” no Google Ads</span><b class="mid-t">Configurar</b></li><li><span>Página da empresa no LinkedIn com cases de eventos</span><b class="mid-t">Sugestão</b></li></ul></section></div>'
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Campanha ou conteúdo</th><th>Onde</th><th>Mês</th><th>Investido</th><th>Cliques</th><th>Contatos</th><th>Custo por contato</th></tr></thead><tbody>'+cs.sort((a,b)=>String(b.mes).localeCompare(String(a.mes))).map(c=>'<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(c.plataforma)+'</td><td>'+esc(mesNome(c.mes))+'</td><td class="num">'+brl(c.investimento)+'</td><td class="num">'+int(c.cliques)+'</td><td class="num">'+int(c.leads)+'</td><td class="num">'+(N(c.investimento)&&N(c.leads)?brl(c.investimento/c.leads):"—")+'</td></tr>').join("")+'</tbody></table></div></section>';
}

/* ---------- integrações ---------- */
function vConexoes(){
  const c=(nome,status,nivel,oque,precisa)=>'<section class="panel"><div class="panel-h"><h2>'+nome+'</h2><span class="chip '+nivel+'">'+status+'</span></div><p class="muted">'+oque+'</p><div><b style="font-size:.84rem">O que falta:</b><ul>'+precisa.map(p=>'<li>'+p+'</li>').join("")+'</ul></div></section>';
  return head("Integrações","De onde vêm os dados","Cada conexão troca os exemplos pelos dados reais da Valorize.")
   +'<section class="panel"><div class="panel-h"><h2>Caminho de uma viagem</h2></div><div class="flow"><span class="n">Pedido no WhatsApp, e-mail ou site</span><span class="a">→</span><span class="n">Cotação</span><span class="a">→</span><span class="n">Política e aprovação</span><span class="a">→</span><span class="n">Emissão</span><span class="a">→</span><span class="n">Viagem e plantão 24h</span><span class="a">→</span><span class="n">Fatura da empresa</span><span class="a">→</span><span class="n">Relatório</span></div></section>'
   +'<div class="conn">'
   +c("WhatsApp Business","Pronto para ligar","mid","Cada mensagem no "+esc(AG.waTxt)+" vira solicitação com a empresa e o viajante reconhecidos pelo número. As respostas, cotações e vouchers saem prontos do painel.",["Ligar o número pelo QR code","Lista de viajantes de cada empresa"])
   +c("Formulário do site novo","Pronto para ligar","mid","O cartão de cotação do site manda o pedido direto para “Solicitações”, com serviço, destino, datas e quantidade de pessoas.",["Publicar o site novo em "+esc(AG.site)])
   +c("Consolidadora e GDS","A combinar","neutral","Importa as emissões (localizador, tarifa, taxas, menor tarifa do horário) da consolidadora usada pela Valorize, sem digitar nada.",["Saber qual consolidadora e sistema de emissão a Valorize usa hoje","Acesso à exportação de vendas (arquivo ou API)"])
   +c("Nota fiscal de serviço","Aguardando acesso","neutral","Emite a NFS-e do fee e da intermediação junto com a fatura de cada empresa.",["Certificado digital da empresa","Acesso ao emissor da prefeitura de São Bernardo ou ao sistema contábil"])
   +c("Boleto e Pix","Aguardando banco","neutral","Gera o boleto da fatura e dá baixa sozinho quando a empresa paga.",["Conta com API de cobrança (Asaas, Inter ou o banco da agência)"])
   +c("ERP das empresas","Sob pedido","neutral","Manda a fatura com centro de custo em planilha ou direto para o ERP do cliente (SAP, TOTVS), como pedem as empresas maiores.",["Modelo de arquivo de cada empresa"])
   +c("Google Agenda","Pronto para ligar","mid","Embarques, eventos e prazos de emissão na agenda de cada consultor, com alerta.",["Autorizar a agenda de cada pessoa da equipe"])
   +c("Google Ads e LinkedIn","Aguardando acesso","neutral","Traz investimento, cliques e contatos de cada campanha.",["Hector como administrador das contas de anúncio"])
   +'</div>';
}

/* ---------- equipe ---------- */
function vEquipe(){
  const pessoas=[[SOCIOS[0][1],"Sócio · financeiro","Administrador","Tudo, inclusive faturamento, receita e acessos"],[SOCIOS[1][1],"Sócio · operacional","Administrador","Tudo da operação: reservas, emissões, plantão e eventos"],[SOCIOS[2][1],"Sócio · comercial","Administrador","Novas empresas, contratos, relatórios e anúncios"],["Camila","Consultora de viagens (exemplo)","Consultor","Solicitações, cotações, reservas e viajantes das suas empresas. Não vê receita"],["Rafael","Consultor de viagens (exemplo)","Consultor","Solicitações, cotações, reservas e viajantes das suas empresas. Não vê receita"],["Aprovadores das empresas","Ex.: Sandra Lemos, Patrícia Nogueira","Cliente","Só as viagens da própria empresa, para aprovar e ver o relatório (próxima etapa)"],["Hector Oliveira","Tecnologia e marketing","Agência","Site, anúncios e integrações. Não vê dados de viajantes nem valores"]];
  return head("Equipe e acessos","Quem usa o painel","Cada pessoa vê só o que precisa. Documentos e dados dos viajantes ficam protegidos pela LGPD: o acesso é liberado por convite dos sócios.")
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Pessoa</th><th>Função</th><th>Perfil</th><th>Pode</th></tr></thead><tbody>'
   +pessoas.map(([n,f,p,o])=>'<tr><td><div class="mini"><span class="ph0">'+esc(iniciais(n))+'</span><b>'+esc(n)+'</b></div></td><td>'+esc(f)+'</td><td><span class="tag">'+esc(p)+'</span></td><td class="muted">'+esc(o)+'</td></tr>').join("")
   +'</tbody></table></div><p class="faint">A escala do plantão e os nomes dos consultores entram quando os sócios passarem a lista. Peça ao Hector para criar os acessos.</p></section>';
}

/* ---------- render ---------- */
let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const v=curView();const fn={inicio:vInicio,pedidos:vPedidos,cotacoes:vCotacoes,aprovacoes:vAprovacoes,reservas:vReservas,viajantes:vViajantes,plantao:vPlantao,creditos:vCreditos,eventos:vEventos,empresas:vEmpresas,relatorios:vRelatorios,vendas:vVendas,faturas:vFaturas,receita:vReceita,marketing:vMarketing,conexoes:vConexoes,equipe:vEquipe}[v];
  main.innerHTML=fn();
  main.querySelectorAll(".tablewrap table").forEach(t=>{const hs=[...t.querySelectorAll("thead th")].map(h=>h.textContent.trim());t.classList.add("rtable");t.querySelectorAll("tbody tr").forEach(tr=>[...tr.children].forEach((td,i)=>{if(hs[i])td.setAttribute("data-label",hs[i]);if(i>0)td.innerHTML='<div class="cv">'+td.innerHTML+'</div>'}))});
  renderNav();renderTop();})}

/* ---------- formulários e ações ---------- */
const RESP=["Enrique","Felipe","Jonatas","Camila","Rafael"];
const empOpts=(vazio)=>[...(vazio?[["",vazio]]:[]),...S.empresas.slice().sort((a,b)=>a.nome.localeCompare(b.nome)).map(e=>[String(e.id),e.curto||e.nome])];
const viaOpts=(eid,vazio)=>[...(vazio?[["",vazio]]:[]),...S.viajantes.filter(v=>!eid||String(v.empresaId)===String(eid)).sort((a,b)=>a.nome.localeCompare(b.nome)).map(v=>[String(v.id),v.nome+" · "+empCurto(v.empresaId)])];
const empPadrao=()=>S.emp!=="todas"?S.emp:"";
const centrosDe=eid=>{const e=empDe(eid);return e&&e.centros&&e.centros.length?e.centros:["Geral"]};
/* quem preenche um formulário de viagem escolhe primeiro a empresa; as listas de viajante e centro seguem a empresa */
function ligarEmpresa(){
  const se=document.getElementById("f_empresaId"),sv=document.getElementById("f_viajanteId"),sc=document.getElementById("f_centro");if(!se)return;
  se.addEventListener("change",()=>{
    if(sv){const cur=sv.value;sv.innerHTML=viaOpts(se.value).map(([v,l])=>'<option value="'+esc(v)+'"'+(v===cur?" selected":"")+'>'+esc(l)+'</option>').join("")}
    if(sc){sc.innerHTML=centrosDe(se.value).map(c=>'<option>'+esc(c)+'</option>').join("")}
  });
}
const resFields=(init)=>[{k:"empresaId",l:"Empresa",opts:empOpts(),half:1},{k:"viajanteId",l:"Viajante",opts:viaOpts(init&&init.empresaId),half:1},{k:"tipo",l:"Serviço",opts:TIPOS,half:1},{k:"status",l:"Situação",opts:RES_ST,half:1},{k:"desc",l:"Descrição (trecho, hotel, voo)",req:1},{k:"destino",l:"Destino",half:1},{k:"fornecedor",l:"Fornecedor ou companhia",half:1},{k:"inicio",l:"Embarque ou check-in",t:"datetime-local",req:1,half:1},{k:"fim",l:"Volta ou check-out",t:"datetime-local",half:1},{k:"valor",l:"Tarifa ou valor (R$)",t:"number",half:1},{k:"taxas",l:"Taxas (R$)",t:"number",half:1},{k:"menorTarifa",l:"Menor tarifa do horário (R$)",t:"number",half:1},{k:"ref",l:"Preço de balcão (R$)",t:"number",half:1},{k:"fee",l:"Fee da agência (R$)",t:"number",half:1},{k:"comissaoPct",l:"Comissão do fornecedor (%)",t:"number",half:1},{k:"localizador",l:"Localizador",half:1},{k:"limiteEmissao",l:"Emitir até (prazo da cia)",t:"datetime-local",half:1},{k:"centro",l:"Centro de custo",opts:centrosDe(init&&init.empresaId),half:1},{k:"internacional",l:"Internacional?",bool:1,half:1},{k:"classe",l:"Classe (aéreo)",opts:["Econômica","Premium economy","Executiva"],half:1},{k:"justificativa",l:"Justificativa (se fora da política)",half:1},{k:"obs",l:"Observações",area:1}];
const feePadrao=(eid,tipo)=>{const e=empDe(eid);if(!e||!e.fee)return 0;return tipo==="Aéreo"?e.fee.aereo:tipo==="Hotel"?e.fee.hotel:e.fee.outros};
const comPadrao=tipo=>({Hotel:10,Carro:8,Seguro:30,Translado:10}[tipo]||0);
function prepRes(d){d.empresaId=d.empresaId||null;if(d.tipo!=="Aéreo")d.classe="";return d}
function novaRes(init){
  const eid=(init&&init.empresaId)||empPadrao()||(S.empresas[0]||{}).id;const ini=new Date(Date.now()+7*864e5);ini.setHours(8,0,0,0);
  const base=Object.assign({empresaId:eid,tipo:"Aéreo",status:"Aguardando aprovação",inicio:dtl(ini.toISOString()),fee:feePadrao(eid,"Aéreo"),classe:"Econômica",centro:centrosDe(eid)[0]},init||{});
  openForm("Nova reserva",resFields(base),base,async d=>{prepRes(d);if(!d.fee)d.fee=feePadrao(d.empresaId,d.tipo);if(d.comissaoPct==null||d.comissaoPct===0)d.comissaoPct=comPadrao(d.tipo);d.solicitadoEm=now();
    if(d.status==="Aguardando aprovação"&&!precisaAprovar(d))d.status="Aprovada, emitir";
    if(d.status==="Emitida")d.emitidoEm=now();
    await add("reservas",d);if(d.status==="Aguardando aprovação")toast("Fora da política: foi para Aprovações")});
  ligarEmpresa();
}
const viaFields=[{k:"nome",l:"Nome completo (como no documento)",req:1},{k:"empresaId",l:"Empresa",opts:[],half:1},{k:"cargo",l:"Cargo",half:1},{k:"centro",l:"Centro de custo",half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"passaporteVal",l:"Passaporte vale até",t:"date",half:1},{k:"vistoEUA",l:"Visto americano vale até",t:"date",half:1},{k:"vip",l:"VIP?",bool:1,half:1},{k:"pref",l:"Preferências (assento, fidelidade, hotel)",half:1}];
const viaF=()=>viaFields.map(f=>f.k==="empresaId"?Object.assign({},f,{opts:empOpts()}):f);
const empFields=[{k:"nome",l:"Razão social ou nome",req:1},{k:"curto",l:"Nome curto",half:1},{k:"cnpj",l:"CNPJ",half:1},{k:"setor",l:"Setor",half:1},{k:"cidade",l:"Cidade",half:1},{k:"contato",l:"Contato principal",half:1},{k:"cargoContato",l:"Cargo",half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"email",l:"E-mail",t:"email",half:1},{k:"aprovador",l:"Quem aprova as viagens",half:1},{k:"resp",l:"Consultor responsável",opts:RESP,half:1},{k:"faturamento",l:"Faturamento",opts:["Quinzenal","Mensal","Por viagem"],half:1},{k:"prazo",l:"Prazo da fatura (dias)",t:"number",half:1},{k:"limite",l:"Limite de crédito (R$)",t:"number",half:1},{k:"status",l:"Situação",opts:["Ativa","Em implantação","Inativa"],half:1},{k:"centrosTxt",l:"Centros de custo (separe por vírgula)",half:1},{k:"feeAereo",l:"Fee aéreo (R$)",t:"number",half:1},{k:"feeHotel",l:"Fee hotel (R$)",t:"number",half:1},{k:"feeOutros",l:"Fee outros serviços (R$)",t:"number",half:1}];
const polFields=[{k:"aereoMax",l:"Teto do aéreo nacional por trecho (R$)",t:"number",half:1},{k:"aereoIntMax",l:"Teto do aéreo internacional (R$)",t:"number",half:1},{k:"antecedencia",l:"Antecedência mínima nacional (dias)",t:"number",half:1},{k:"antecIntl",l:"Antecedência internacional (dias)",t:"number",half:1},{k:"hotelMax",l:"Diária de hotel no Brasil (R$)",t:"number",half:1},{k:"hotelIntMax",l:"Diária de hotel no exterior (R$)",t:"number",half:1},{k:"carroMax",l:"Diária de carro (R$)",t:"number",half:1},{k:"executivaIntl",l:"Executiva em voo internacional longo?",bool:1,half:1},{k:"aprovaTudo",l:"Aprovar todas as viagens?",bool:1}];
const cotFields=[{k:"titulo",l:"Título (destino e motivo)",req:1},{k:"empresaId",l:"Empresa",opts:[],half:1},{k:"viajanteId",l:"Viajante",opts:[],half:1},{k:"empresaTxt",l:"Se for particular, nome do cliente",half:1},{k:"telefone",l:"WhatsApp (particular)",t:"tel",half:1},{k:"ida",l:"Ida",t:"date",half:1},{k:"volta",l:"Volta",t:"date",half:1},{k:"validade",l:"Tarifa garantida até",t:"datetime-local",half:1},{k:"status",l:"Situação",opts:COT_ST,half:1}];
const itemFields=[{k:"tipo",l:"Serviço",opts:[...TIPOS,"Evento"],half:1},{k:"fornecedor",l:"Fornecedor",half:1},{k:"desc",l:"Descrição (voo, horários, hotel, noites)",req:1},{k:"valor",l:"Valor (R$)",t:"number",req:1,half:1},{k:"taxas",l:"Taxas (R$)",t:"number",half:1},{k:"menorTarifa",l:"Menor tarifa do horário (R$)",t:"number",half:1},{k:"quartos",l:"Apartamentos (hotel em grupo)",t:"number",half:1},{k:"alt",l:"É uma opção alternativa?",bool:1}];
const pedFields=[{k:"nome",l:"Quem pediu",req:1},{k:"empresaId",l:"Empresa cliente",opts:[],half:1},{k:"empresaTxt",l:"Ou empresa nova / particular",half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"canal",l:"Por onde",opts:CANAIS_SOL,half:1},{k:"servico",l:"O que precisa",half:1},{k:"destino",l:"Destino",half:1},{k:"ida",l:"Ida",t:"date",half:1},{k:"volta",l:"Volta",t:"date",half:1},{k:"pax",l:"Pessoas",t:"number",half:1},{k:"status",l:"Situação",opts:SOL_ST,half:1},{k:"msg",l:"O pedido",area:1}];
const evFields=[{k:"nome",l:"Nome do evento",req:1},{k:"empresaId",l:"Empresa",opts:[],half:1},{k:"tipo",l:"Tipo",opts:EV_TIPOS,half:1},{k:"local",l:"Local",half:1},{k:"resp",l:"Responsável na Valorize",opts:RESP,half:1},{k:"inicio",l:"Começa",t:"datetime-local",req:1,half:1},{k:"fim",l:"Termina",t:"datetime-local",half:1},{k:"etapa",l:"Etapa",opts:EV_ETAPAS,half:1},{k:"participantes",l:"Participantes previstos",t:"number",half:1},{k:"confirmados",l:"Confirmados",t:"number",half:1},{k:"quartos",l:"Apartamentos bloqueados",t:"number",half:1},{k:"rooming",l:"Apartamentos com nome",t:"number",half:1},{k:"orcamento",l:"Orçamento aprovado (R$)",t:"number",half:1},{k:"feeAgencia",l:"Fee da agência (R$)",t:"number",half:1}];
const negFields=[{k:"empresa",l:"Empresa",req:1},{k:"contato",l:"Contato",half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"cidade",l:"Cidade",half:1},{k:"origem",l:"Como chegou",opts:ORIGENS,half:1},{k:"gastoAnual",l:"Gasto anual com viagem (R$)",t:"number",half:1},{k:"viagensMes",l:"Viagens por mês",t:"number",half:1},{k:"etapa",l:"Etapa",opts:ETAPAS,half:1},{k:"motivoPerda",l:"Se não fechou, por quê?",opts:["",...MOTIVOS],half:1},{k:"obs",l:"Observações",area:1}];
const ocFields=[{k:"tipo",l:"O que aconteceu",opts:OC_TIPOS,half:1},{k:"canal",l:"Como chegou",opts:["WhatsApp","Ligação","E-mail"],half:1},{k:"empresaId",l:"Empresa",opts:[],half:1},{k:"viajanteId",l:"Viajante",opts:[],half:1},{k:"atendente",l:"Quem está atendendo",opts:RESP,half:1},{k:"custoExtra",l:"Custo extra (R$)",t:"number",half:1},{k:"obs",l:"O que está sendo feito",area:1}];
const crFields=[{k:"empresaId",l:"Empresa",opts:[],half:1},{k:"viajanteId",l:"Viajante",opts:[],half:1},{k:"fornecedor",l:"Companhia",opts:["LATAM","GOL","Azul","TAP","American Airlines","Lufthansa","Outra"],half:1},{k:"localizador",l:"Localizador original",half:1},{k:"valor",l:"Valor do crédito (R$)",t:"number",req:1,half:1},{k:"validade",l:"Usar até",t:"date",req:1,half:1},{k:"origem",l:"Por que virou crédito"},{k:"status",l:"Situação",opts:["Disponível","Usado"]}];
const campFields=[{k:"nome",l:"Nome da campanha ou conteúdo",req:1},{k:"plataforma",l:"Onde",opts:CANAIS.map(c=>c[0]),half:1},{k:"mes",l:"Mês (AAAA-MM)",def:mesKey(new Date().toISOString()),half:1},{k:"investimento",l:"Investido (R$)",t:"number",half:1},{k:"impressoes",l:"Impressões",t:"number",half:1},{k:"cliques",l:"Cliques",t:"number",half:1},{k:"leads",l:"Contatos gerados",t:"number",half:1}];
const comOpts=(f,eid)=>f.map(x=>x.k==="empresaId"?Object.assign({},x,{opts:empOpts(f===pedFields||f===cotFields?"Particular ou empresa nova":"")}):x.k==="viajanteId"?Object.assign({},x,{opts:viaOpts(eid,"—")}):x);

/* cotação aprovada vira reservas, já conferidas contra a política */
async function cotParaReservas(k){
  const its=(k.itens||[]).filter(i=>!i.alt&&TIPOS.includes(i.tipo));const out=[];
  for(const i of its){
    const r={empresaId:k.empresaId||null,viajanteId:k.viajanteId||"",tipo:i.tipo,desc:i.desc,destino:(k.titulo||"").split(" · ")[0],fornecedor:i.fornecedor||"",inicio:k.ida||now(),fim:k.volta||k.ida||now(),valor:N(i.valor),taxas:N(i.taxas),menorTarifa:N(i.menorTarifa)||0,quartos:N(i.quartos)||0,fee:feePadrao(k.empresaId,i.tipo),comissaoPct:N(i.comissaoPct)||comPadrao(i.tipo),solicitadoEm:k.enviadaEm||now(),centro:(viaDe(k.viajanteId)||{}).centro||centrosDe(k.empresaId)[0],cotacaoId:k.id,classe:i.tipo==="Aéreo"?"Econômica":""};
    if(k.validade)r.limiteEmissao=k.validade;
    r.status=precisaAprovar(r)?"Aguardando aprovação":"Aprovada, emitir";
    await S.db.collection("reservas").add(r);out.push(r)}
  return out;
}
async function moverNeg(id,etapa){const n=S.negocios.find(x=>x.id===id);if(!n||n.etapa===etapa)return;
  if(etapa==="perdido"){openForm("Por que "+n.empresa+" não fechou?",[{k:"motivoPerda",l:"Motivo",opts:MOTIVOS},{k:"obs",l:"Detalhe (opcional)",area:1}],{obs:n.obs},d=>upd("negocios",id,{etapa:"perdido",motivoPerda:d.motivoPerda,obs:d.obs,atualizadoEm:now()}));render();return}
  await upd("negocios",id,Object.assign({etapa,atualizadoEm:now()},etapa==="contrato"?{fechadoEm:now()}:{}))}
function editarNeg(id){const n=S.negocios.find(x=>x.id===id);if(!n)return;openForm("Editar "+n.empresa,negFields,n,d=>upd("negocios",id,Object.assign(d,{atualizadoEm:now()},d.etapa==="contrato"&&!n.fechadoEm?{fechadoEm:now()}:{})));botaoExcluir("negocios",id)}
function verFatura(f){
  const e=empDe(f.empresaId)||{};const rs=S.reservas.filter(r=>r.faturaId===f.id).sort((a,b)=>String(a.emitidoEm).localeCompare(String(b.emitidoEm)));
  const cc={};rs.forEach(r=>{cc[r.centro||"Geral"]=(cc[r.centro||"Geral"]||0)+valorFatura(r)});
  dlg.classList.add("largo");
  dlgForm.innerHTML='<div class="recibo"><div class="rc-h"><div class="rc-logo"><img src="img/logo.webp" alt="Valorize Viagens" width="200" height="60"></div><div>'+esc(AG.end)+'<br>'+esc(AG.tel)+' · '+esc(AG.email)+'</div></div>'
   +'<h2>Fatura '+esc(f.numero)+'</h2><p><b>'+esc(e.nome||"")+'</b> · CNPJ '+esc(e.cnpj||"—")+'<br>Competência '+esc(mesNome(f.competencia))+' · emitida em '+esc(dtFull(f.emissao))+' · vence em '+esc(dtFull(f.vencimento))+' · '+esc(f.nf||"")+'</p>'
   +'<ul class="wlist">'+rs.map(r=>'<li><span>'+esc(dtFull(r.inicio))+' · '+esc(viaNome(r.viajanteId))+' · '+esc(r.tipo)+': '+esc(r.desc)+' <span class="faint">('+esc(r.localizador||"")+' · '+esc(r.centro||"")+')</span></span><b class="num">'+brl2(valorFatura(r))+'</b></li>').join("")+'</ul>'
   +'<h2>Por centro de custo</h2><ul class="wlist">'+Object.entries(cc).map(([c,v])=>'<li><span>'+esc(c)+'</span><b class="num">'+brl2(v)+'</b></li>').join("")+'<li><span><b>Total</b></span><b class="num">'+brl2(f.valor)+'</b></li></ul></div>'
   +'<div class="acts noprint"><button type="button" class="btn" id="dlgCancel">Fechar</button><button type="button" class="btn pri" id="rcPrint">Imprimir ou salvar PDF</button></div>';
  document.getElementById("dlgCancel").onclick=()=>{dlg.close();dlg.classList.remove("largo")};
  document.getElementById("rcPrint").onclick=()=>window.print();
  dlg.showModal();dlg.addEventListener("close",()=>dlg.classList.remove("largo"),{once:true});
}

/* ---------- mudanças em selects e caixas ---------- */
document.getElementById("unid").addEventListener("change",e=>{if(e.target.id!=="empSel")return;S.emp=e.target.value;try{localStorage.setItem("vv_emp",S.emp)}catch(_){}render()});
main.addEventListener("change",async e=>{
  const t=e.target;
  const a=t.dataset.act,id=t.dataset.id;
  try{
    if(a==="statusPedido"){const p=S.pedidos.find(x=>x.id===id);await upd("pedidos",id,Object.assign({status:t.value},p&&!p.respondidoEm&&t.value!=="Nova"?{respondidoEm:now()}:{}))}
    if(a==="etapaNeg")await moverNeg(id,t.value);
    if(a==="ckEv"){const ev=S.eventos.find(x=>x.id===id);if(!ev)return;const ck=(ev.checklist||[]).map((k,j)=>j===N(t.dataset.i)?Object.assign({},k,{ok:t.checked}):k);await upd("eventos",id,{checklist:ck},true)}
  }catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para salvar. Confira se você tem permissão para editar.");render()}
});

/* ---------- cliques ---------- */
main.addEventListener("click",e=>{
  const card=e.target.closest(".card[data-neg]");
  if(card&&!e.target.closest("select,button,a")){editarNeg(card.dataset.neg);return}
  const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT"||b.tagName==="INPUT")return;
  const a=b.dataset.act,id=b.dataset.id;
  const silencio=p=>p.catch(()=>toast("Não deu para salvar."));
  const filtro={filtroSol:"solFiltro",filtroCot:"cotFiltro",filtroRes:"resFiltro",tipoRes:"resTipo",viaVer:"viaVer",filtroCr:"crFiltro",fatVer:"fatVer",relEmp:"relEmp"}[a];
  if(filtro){S[filtro]=b.dataset.v;if(a==="relEmp"&&S.emp!=="todas"){S.emp="todas";try{localStorage.setItem("vv_emp","todas")}catch(_){}}render();return}
  if(a==="imprimir"){window.print();return}
  /* solicitações */
  if(a==="respondeuPedido"){const p=S.pedidos.find(x=>x.id===id);if(p&&p.status==="Nova")silencio(upd("pedidos",id,{status:"Em cotação",respondidoEm:p.respondidoEm||now()},true));return}
  if(a==="novoPedido")openForm("Nova solicitação",comOpts(pedFields),{empresaId:empPadrao(),canal:"WhatsApp",status:"Nova",pax:1},d=>add("pedidos",Object.assign(d,{criadoEm:now()})));
  if(a==="cotarPedido"){const p=S.pedidos.find(x=>x.id===id);if(!p)return;const v=S.viajantes.find(x=>norm(x.nome)===norm(p.nome));
    (async()=>{try{await S.db.collection("cotacoes").add({pedidoId:p.id,empresaId:p.empresaId||null,empresaTxt:p.empresaId?"":p.empresaTxt||p.nome,telefone:p.empresaId?"":p.telefone,viajanteId:v?v.id:"",titulo:(p.destino||"Viagem")+" · "+(p.servico||"").toLowerCase(),ida:p.ida||null,volta:p.volta||null,status:"Rascunho",itens:[]});
      await upd("pedidos",p.id,{status:"Em cotação",respondidoEm:p.respondidoEm||now()},true);S.cotFiltro="Abertas";location.hash="cotacoes";toast("Cotação criada. Adicione as opções.")}catch(_){toast("Não deu para salvar.")}})()}
  if(a==="pedidoNeg"){const p=S.pedidos.find(x=>x.id===id);if(!p)return;add("negocios",{empresa:p.empresaTxt||p.nome,contato:p.nome,telefone:p.telefone,origem:p.canal==="Site"?"Site":"Google",etapa:"contato",pedidoId:p.id,obs:p.msg,criadoEm:now(),atualizadoEm:now()}).then(()=>{location.hash="vendas"})}
  /* cotações */
  if(a==="novaCot"){const eid=empPadrao();openForm("Nova cotação",comOpts(cotFields,eid),{empresaId:eid,status:"Rascunho"},d=>add("cotacoes",Object.assign(d,{empresaId:d.empresaId||null,itens:[]})));ligarEmpresa()}
  if(a==="editarCot"){const k=S.cotacoes.find(x=>x.id===id);if(!k)return;openForm("Editar cotação",comOpts(cotFields,k.empresaId),Object.assign({},k,{ida:dIn(k.ida),volta:dIn(k.volta),validade:dtl(k.validade),empresaId:k.empresaId||""}),d=>upd("cotacoes",id,Object.assign(d,{empresaId:d.empresaId||null})));ligarEmpresa();botaoExcluir("cotacoes",id)}
  if(a==="itemCot"){const k=S.cotacoes.find(x=>x.id===id);if(!k)return;openForm("Adicionar à cotação",itemFields,{tipo:"Aéreo"},d=>{d.comissaoPct=comPadrao(d.tipo);return upd("cotacoes",id,{itens:(k.itens||[]).concat([d])})})}
  if(a==="trocaAlt"){const k=S.cotacoes.find(x=>x.id===id);if(!k)return;const i=N(b.dataset.i);const its=(k.itens||[]).map(x=>Object.assign({},x));const it=its[i];
    if(it.alt){its.forEach(x=>{if(x.tipo===it.tipo)x.alt=true});it.alt=false}else it.alt=true;silencio(upd("cotacoes",id,{itens:its},true));return}
  if(a==="enviouCot"){const k=S.cotacoes.find(x=>x.id===id);if(k){const ped=S.pedidos.find(p=>p.id===k.pedidoId);silencio(upd("cotacoes",id,{status:"Enviada",enviadaEm:now(),validade:k.validade||new Date(Date.now()+24*36e5).toISOString()},true));if(ped&&["Nova","Em cotação"].includes(ped.status))silencio(upd("pedidos",ped.id,{status:"Cotada"},true))}return}
  if(a==="aprovaCot"){const k=S.cotacoes.find(x=>x.id===id);if(!k)return;
    if(k.empresaId&&!k.viajanteId){openForm("Quem vai viajar?",[{k:"viajanteId",l:"Viajante",opts:viaOpts(k.empresaId)}],{},async d=>{await upd("cotacoes",id,{viajanteId:d.viajanteId},true);aprovarCot(Object.assign({},k,{viajanteId:d.viajanteId}))});return}
    aprovarCot(k)}
  if(a==="recusaCot"){const k=S.cotacoes.find(x=>x.id===id);if(!k)return;openForm("Por que não fechou?",[{k:"motivo",l:"Motivo",opts:["Achou mais barato direto na cia","Mudou a data","Viagem cancelada","Tarifa expirou","Fechou com outra agência","Sem resposta"]}],{},async d=>{await upd("cotacoes",id,{status:"Recusada",motivo:d.motivo});const ped=S.pedidos.find(p=>p.id===k.pedidoId);if(ped)await upd("pedidos",ped.id,{status:"Perdida",motivo:d.motivo},true)})}
  /* aprovações */
  if(a==="aprovar"){const r=resDe(id);if(!r)return;const e=empDe(r.empresaId)||{};openForm("Aprovação de "+viaNome(r.viajanteId),[{k:"aprovador",l:"Quem aprovou",req:1,half:1},{k:"aprovadoEm",l:"Quando",t:"datetime-local",half:1},{k:"justificativa",l:"Justificativa (vai para o relatório)",area:1}],{aprovador:e.aprovador,aprovadoEm:dtl(now()),justificativa:r.justificativa},d=>upd("reservas",id,{status:"Aprovada, emitir",aprovador:d.aprovador,aprovadoEm:d.aprovadoEm||now(),justificativa:d.justificativa}))}
  if(a==="recusar"){const r=resDe(id);if(!r)return;openForm("Recusada pela empresa",[{k:"obs",l:"O que o aprovador disse",area:1}],{},d=>upd("reservas",id,{status:"Recusada",obs:d.obs,aprovadoEm:now()}))}
  /* reservas */
  if(a==="novaRes")novaRes();
  if(a==="editarRes"){const r=resDe(id);if(!r)return;const init=Object.assign({},r,{inicio:dtl(r.inicio),fim:dtl(r.fim),limiteEmissao:dtl(r.limiteEmissao),empresaId:r.empresaId||""});openForm("Editar reserva",resFields(init),init,d=>{prepRes(d);if(d.status==="Emitida"&&!r.emitidoEm)d.emitidoEm=now();return upd("reservas",id,d)});ligarEmpresa();botaoExcluir("reservas",id,"Reserva removida")}
  if(a==="emitir"){const r=resDe(id);if(!r)return;const cr=creditoPara(r);const docs=docAviso(viaDe(r.viajanteId),r);
    if(docs.length&&!b.dataset.ok){b.dataset.ok="1";b.textContent="Documento com problema: emitir mesmo assim?";return}
    openForm("Emitir: "+r.desc,[{k:"localizador",l:"Localizador ou número do voucher",req:1,half:1},{k:"emitidoEm",l:"Emitido em",t:"datetime-local",half:1},{k:"valor",l:"Valor final (R$)",t:"number",half:1},{k:"taxas",l:"Taxas (R$)",t:"number",half:1},...(cr?[{k:"usarCredito",l:"Usar o crédito de "+brl(cr.valor)+" na "+cr.fornecedor+"?",bool:1}]:[])],{localizador:r.localizador||"",emitidoEm:dtl(now()),valor:r.valor,taxas:r.taxas,usarCredito:!!cr},async d=>{const usar=d.usarCredito;delete d.usarCredito;await upd("reservas",id,Object.assign(d,{status:"Emitida",emitidoEm:d.emitidoEm||now()}),true);if(usar&&cr)await upd("creditos",cr.id,{status:"Usado",usadoEm:now(),reservaId:id},true);toast("Emitida"+(usar?" com crédito":""))})}
  if(a==="cancelarRes"){const r=resDe(id);if(!r)return;openForm("Cancelar "+r.desc,[{k:"obs",l:"Motivo",area:1},...(r.tipo==="Aéreo"&&emitida(r)?[{k:"credito",l:"O bilhete vira crédito?",bool:1,half:1},{k:"valorCredito",l:"Valor do crédito (R$)",t:"number",half:1},{k:"validade",l:"Crédito vale até",t:"date"}]:[])],{credito:true,valorCredito:r.valor,validade:dIn(addDias(now(),365))},async d=>{await upd("reservas",id,{status:"Cancelada",obs:d.obs},true);if(d.credito)await add("creditos",{empresaId:r.empresaId,viajanteId:r.viajanteId,fornecedor:r.fornecedor,localizador:r.localizador,valor:d.valorCredito,validade:d.validade||addDias(now(),365),origem:d.obs||"Viagem cancelada",status:"Disponível",criadoEm:now()});else toast("Cancelada")})}
  /* viajantes */
  if(a==="novoVia"){openForm("Cadastrar viajante",viaF(),{empresaId:id||empPadrao()},d=>add("viajantes",d))}
  if(a==="editarVia"){const v=viaDe(id);if(!v)return;openForm("Editar "+v.nome,viaF(),Object.assign({},v,{passaporteVal:dIn(v.passaporteVal),vistoEUA:dIn(v.vistoEUA)}),d=>upd("viajantes",id,d));botaoExcluir("viajantes",id)}
  /* plantão */
  if(a==="novaOc"){const v=id?viaDe(id):null;const eid=v?v.empresaId:empPadrao();const r=v?S.reservas.find(x=>x.viajanteId===v.id&&emitida(x)&&fase(x)!=="feita"):null;openForm("Registrar chamado",comOpts(ocFields,eid),{empresaId:eid,viajanteId:v?v.id:"",atendente:ESCALA[new Date().getDay()],canal:"WhatsApp",tipo:"Voo cancelado"},d=>add("ocorrencias",Object.assign(d,{reservaId:r?r.id:"",status:"Aberta",criadoEm:now()})));ligarEmpresa()}
  if(a==="resolverOc"){const o=S.ocorrencias.find(x=>x.id===id);if(!o)return;openForm("Como foi resolvido",[{k:"obs",l:"O que foi feito",area:1},{k:"custoExtra",l:"Custo extra para a empresa (R$)",t:"number"}],{obs:o.obs,custoExtra:o.custoExtra||0},d=>upd("ocorrencias",id,Object.assign(d,{status:"Resolvida",resolvidoEm:now()})))}
  if(a==="editarOc"){const o=S.ocorrencias.find(x=>x.id===id);if(!o)return;openForm("Editar chamado",comOpts(ocFields,o.empresaId),o,d=>upd("ocorrencias",id,d));ligarEmpresa();botaoExcluir("ocorrencias",id)}
  /* créditos */
  if(a==="novoCr"){const eid=empPadrao();openForm("Lançar crédito",comOpts(crFields,eid),{empresaId:eid,status:"Disponível",fornecedor:"LATAM",validade:dIn(addDias(now(),365))},d=>add("creditos",Object.assign(d,{criadoEm:now()})));ligarEmpresa()}
  if(a==="usarCr"){silencio(upd("creditos",id,{status:"Usado",usadoEm:now()}));return}
  if(a==="editarCr"){const c=S.creditos.find(x=>x.id===id);if(!c)return;openForm("Editar crédito",comOpts(crFields,c.empresaId),Object.assign({},c,{validade:dIn(c.validade)}),d=>upd("creditos",id,d));ligarEmpresa();botaoExcluir("creditos",id)}
  /* eventos */
  if(a==="novoEv"){const ini=new Date(Date.now()+60*864e5);ini.setHours(9,0,0,0);openForm("Novo evento",evFields.map(f=>f.k==="empresaId"?Object.assign({},f,{opts:empOpts()}):f),{empresaId:empPadrao()||(S.empresas[0]||{}).id,tipo:"Convenção",etapa:"briefing",resp:"Enrique",inicio:dtl(ini.toISOString())},d=>add("eventos",Object.assign(d,{checklist:[],fornecedores:[]})))}
  if(a==="editarEv"){const ev=S.eventos.find(x=>x.id===id);if(!ev)return;openForm("Editar evento",evFields.map(f=>f.k==="empresaId"?Object.assign({},f,{opts:empOpts()}):f),Object.assign({},ev,{inicio:dtl(ev.inicio),fim:dtl(ev.fim)}),d=>upd("eventos",id,d));botaoExcluir("eventos",id)}
  if(a==="ckNovo"){const ev=S.eventos.find(x=>x.id===id);if(!ev)return;openForm("Item no checklist",[{k:"t",l:"O que precisa ficar pronto",req:1},{k:"prazo",l:"Até quando",t:"date",req:1}],{prazo:dIn(addDias(now(),7))},d=>upd("eventos",id,{checklist:(ev.checklist||[]).concat([{t:d.t,prazo:d.prazo,ok:false}])}))}
  if(a==="fornEv"){const ev=S.eventos.find(x=>x.id===id);if(!ev)return;openForm("Fornecedor do evento",[{k:"nome",l:"Fornecedor e serviço",req:1},{k:"valor",l:"Valor contratado (R$)",t:"number",half:1},{k:"pago",l:"Já pago (R$)",t:"number",half:1}],{},d=>upd("eventos",id,{fornecedores:(ev.fornecedores||[]).concat([d])}))}
  /* empresas */
  if(a==="novaEmp")openForm("Cadastrar empresa",empFields,{faturamento:"Mensal",prazo:30,status:"Em implantação",resp:"Camila",feeAereo:45,feeHotel:30,feeOutros:20,centrosTxt:"Comercial, Administrativo"},d=>add("empresas",montaEmp(d,{politica:{aereoMax:1100,aereoIntMax:6500,antecedencia:7,antecIntl:21,hotelMax:350,hotelIntMax:900,carroMax:180,aprovaTudo:true},desde:now()})));
  if(a==="editarEmp"){const e=empDe(id);if(!e)return;openForm("Editar "+e.curto,empFields,Object.assign({},e,{centrosTxt:(e.centros||[]).join(", "),feeAereo:e.fee.aereo,feeHotel:e.fee.hotel,feeOutros:e.fee.outros}),d=>upd("empresas",id,montaEmp(d,{})));botaoExcluir("empresas",id)}
  if(a==="politica"){const e=empDe(id);if(!e)return;openForm("Política de viagem da "+e.curto,polFields,e.politica||{},d=>upd("empresas",id,{politica:d}))}
  if(a==="verRel"){S.relEmp=id;location.hash="relatorios"}
  /* novas empresas */
  if(a==="novoNeg")openForm("Nova empresa em vista",negFields.filter(f=>f.k!=="motivoPerda"),{etapa:"contato",origem:"Indicação de cliente"},d=>add("negocios",Object.assign(d,{criadoEm:now(),atualizadoEm:now()},d.etapa==="contrato"?{fechadoEm:now()}:{})));
  if(a==="negEmp"){const n=S.negocios.find(x=>x.id===id);if(!n)return;openForm("Cadastrar "+n.empresa,empFields,{nome:n.empresa,curto:n.empresa.split(" ")[0],contato:n.contato,telefone:n.telefone,cidade:n.cidade,aprovador:n.contato,faturamento:"Mensal",prazo:30,status:"Em implantação",resp:"Camila",feeAereo:45,feeHotel:30,feeOutros:20,centrosTxt:"Comercial, Administrativo"},d=>add("empresas",montaEmp(d,{politica:{aereoMax:1100,aereoIntMax:6500,antecedencia:7,antecIntl:21,hotelMax:350,hotelIntMax:900,carroMax:180,aprovaTudo:true},desde:now()})))}
  /* faturamento */
  if(a==="gerarFat"){const e=empDe(id);const rs=S.reservas.filter(r=>String(r.empresaId)===String(id)&&faturavel(r));if(!e||!rs.length)return;
    (async()=>{try{const tot=Math.round(rs.reduce((x,r)=>x+valorFatura(r),0)*100)/100;const d=new Date();const num="VV-"+String(d.getFullYear()).slice(2)+String(d.getMonth()+1).padStart(2,"0")+"-"+String(S.faturas.length+1).padStart(3,"0");
      const ref=await S.db.collection("faturas").add({empresaId:id,numero:num,competencia:mesKey(now()),emissao:now(),vencimento:addDias(now(),N(e.prazo)||15),valor:tot,itens:rs.length,nf:"NFS-e a emitir",forma:"Boleto",pagoEm:null});
      for(const r of rs)await S.db.collection("reservas").doc(r.id).update({faturaId:ref.id});S.fatVer="abertas";toast("Fatura "+num+" de "+brl(tot)+" gerada");render()}catch(_){toast("Não deu para gerar.")}})()}
  if(a==="pagarFat"){const f=S.faturas.find(x=>x.id===id);if(!f)return;openForm("Fatura "+f.numero,[{k:"pagoEm",l:"Recebido em",t:"date",half:1},{k:"forma",l:"Forma",opts:PAGAMENTO,half:1}],{pagoEm:dIn(now()),forma:f.forma||"Boleto"},d=>upd("faturas",id,{pagoEm:d.pagoEm||now(),forma:d.forma}))}
  if(a==="verFat"){const f=S.faturas.find(x=>x.id===id);if(f)verFatura(f)}
  /* receita */
  if(a==="recebeuCom"){const list=pendCom().filter(r=>r.fornecedor===b.dataset.v);(async()=>{for(const r of list)await S.db.collection("reservas").doc(r.id).update({comissaoRecebidaEm:now()});toast("Comissões baixadas")})().catch(()=>toast("Não deu para salvar."))}
  /* divulgação */
  if(a==="novaCamp")openForm("Lançar números",campFields,null,d=>add("campanhas",d));
});
async function aprovarCot(k){try{const rs=await cotParaReservas(Object.assign({},k,{enviadaEm:k.enviadaEm||now()}));await upd("cotacoes",k.id,{status:"Aprovada",aprovadaEm:now()},true);const ped=S.pedidos.find(p=>p.id===k.pedidoId);if(ped)await upd("pedidos",ped.id,{status:"Fechada"},true);
  const ap=rs.filter(r=>r.status==="Aguardando aprovação").length;toast(rs.length+" reserva"+(rs.length===1?"":"s")+" criada"+(rs.length===1?"":"s")+(ap?", "+ap+" para aprovação":", prontas para emitir"))}catch(_){toast("Não deu para salvar.")}}
function montaEmp(d,extra){const o=Object.assign({},d,extra);o.centros=String(d.centrosTxt||"").split(",").map(s=>s.trim()).filter(Boolean);o.fee={aereo:N(d.feeAereo),hotel:N(d.feeHotel),outros:N(d.feeOutros)};delete o.centrosTxt;delete o.feeAereo;delete o.feeHotel;delete o.feeOutros;if(!o.curto)o.curto=String(o.nome).split(" ")[0];return o}
/* ---------- topo: período, busca, avisos, conta ---------- */
const $=id=>document.getElementById(id);
const pops=["sinoPop","avPop","buscaPop"];
function closePops(except){pops.forEach(p=>{if(p!==except)$(p).hidden=true})}
$("periodo").addEventListener("change",e=>{S.periodo=e.target.value;try{localStorage.setItem("vv_periodo",S.periodo)}catch(_){}render()});
$("sino").addEventListener("click",e=>{e.stopPropagation();closePops("sinoPop");$("sinoPop").hidden=!$("sinoPop").hidden});
$("avatarBtn").addEventListener("click",e=>{e.stopPropagation();closePops("avPop");$("avPop").hidden=!$("avPop").hidden});
document.addEventListener("click",e=>{if(!e.target.closest(".menuwrap,.search"))closePops()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closePops();$("app").classList.remove("open")}});
$("burger").addEventListener("click",()=>$("app").classList.add("open"));
$("scrim").addEventListener("click",()=>$("app").classList.remove("open"));
$("busca").addEventListener("input",e=>{
  const q=norm(e.target.value),pop=$("buscaPop");if(q.length<2){pop.hidden=true;return}
  const r=[...S.empresas.map(e=>[e.nome,"Empresa · "+e.setor+" · "+e.cidade,"empresas"]),...S.viajantes.map(v=>[v.nome,"Viajante · "+empCurto(v.empresaId)+" · "+(v.cargo||""),"viajantes"]),...S.reservas.map(r=>[r.desc,r.tipo+" · "+viaNome(r.viajanteId)+" · "+(r.localizador||"sem localizador")+" · "+r.status,"reservas"]),...S.pedidos.map(p=>[p.nome,"Solicitação · "+p.status+" · "+(p.destino||p.servico||""),"pedidos"]),...S.eventos.map(e=>[e.nome,"Evento · "+empCurto(e.empresaId)+" · "+dtFull(e.inicio),"eventos"]),...S.negocios.map(n=>[n.empresa,"Nova empresa · "+etapaNome(n.etapa),"vendas"])].filter(x=>norm(x[0]+" "+x[1]).includes(q)).slice(0,8);
  pop.innerHTML='<div class="pop-h"><b>Resultados</b><span class="faint">'+r.length+'</span></div>'+(r.length?'<ul>'+r.map(([n,d,v])=>'<li><a href="#'+v+'"><span><b>'+esc(n)+'</b><br><span class="faint">'+esc(d)+'</span></span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:14px">Nada encontrado.</p>');
  closePops("buscaPop");pop.hidden=false});
$("buscaPop").addEventListener("click",()=>{$("buscaPop").hidden=true;$("busca").value=""});
$("sinoPop").addEventListener("click",e=>{if(e.target.closest("a"))$("sinoPop").hidden=true});

/* ---------- login ---------- */
const ME={name:"",avatarUrl:"",ok:false};
function picHtml(){return ME.avatarUrl&&/^(https:\/\/|img\/)/.test(ME.avatarUrl)?'<img alt="" src="'+esc(ME.avatarUrl)+'">':esc(iniciais(ME.name))}
function quem(){try{return sessionStorage.getItem("vv_quem")||SOCIOS[1][0]}catch(_){return SOCIOS[1][0]}}
function logado(){try{return sessionStorage.getItem("vv_login")==="1"}catch(_){return false}}
const MODO=["api","demo"].includes(window.VV_MODO)?window.VV_MODO:"artifact";
function showLogin(state,erro){
  $("app").hidden=true;$("login").hidden=false;
  const c=$("loginCard");
  let h='<div><h1>Entrar no painel</h1><p class="muted" style="margin-top:6px">Solicitações, cotações, aprovações, emissões, eventos e faturamento das empresas num lugar só.</p></div>';
  if(MODO==="demo"){
    h+='<div class="quem"><span class="faint">Prévia para aprovação · entrar como</span>'+SOCIOS.map(([c,n,f],i)=>'<button type="button" class="who'+(i===1?" on":"")+'" data-quem="'+esc(c)+'"><span class="pic">'+esc(iniciais(n))+'</span><span><b>'+esc(n)+'</b><br><span class="faint">'+esc(f)+'</span></span></button>').join("")+'</div>'
     +'<button class="btn pri" id="entrar">Entrar na prévia</button>'
     +'<p class="fine">Nesta prévia nada sai do seu aparelho. Empresas, viajantes e valores são exemplos, e o que você editar fica salvo só neste navegador.</p>';
    c.innerHTML=h;let sel=SOCIOS[1][0];c.querySelectorAll("[data-quem]").forEach(b=>b.onclick=()=>{sel=b.dataset.quem;c.querySelectorAll("[data-quem]").forEach(x=>x.classList.toggle("on",x===b))});
    $("entrar").onclick=()=>{ME.name=sel;try{sessionStorage.setItem("vv_quem",sel)}catch(_){}ME.avatarUrl="";ME.ok=true;entrar()};return;
  }
  if(MODO==="api"){
    h+='<form id="loginForm" style="display:flex;flex-direction:column;gap:14px" novalidate>'
     +'<label class="lf" for="lgEmail">E-mail<input id="lgEmail" type="email" autocomplete="username" required></label>'
     +'<label class="lf" for="lgSenha">Senha<input id="lgSenha" type="password" autocomplete="current-password" required></label>'
     +(erro?'<div class="banner"><span>'+esc(erro)+'</span></div>':"")
     +'<button class="btn pri" type="submit" id="lgBtn">Entrar</button></form>'
     +'<p class="fine">Esqueceu a senha? Fale com o Jonatas ou com o Hector para criar uma nova.</p>';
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
  else h+='<div class="banner"><span>Para entrar, acesse com sua conta. O acesso é liberado por convite da Valorize.</span></div>';
  c.innerHTML=h;const b=$("entrar");if(b){b.onclick=entrar}
}
function entrar(){try{sessionStorage.setItem("vv_login","1")}catch(_){}$("login").hidden=true;$("app").hidden=false;renderConta();render()}
async function sair(){try{sessionStorage.removeItem("vv_login")}catch(_){}closePops();if(MODO==="api"){try{await fetch("/api/logout",{method:"POST"})}catch(_){}if(apiTimer)clearInterval(apiTimer)}showLogin()}
function renderConta(){
  $("avPic").innerHTML=picHtml();$("avNome").textContent=ME.name||"Conta";
  $("avPop").innerHTML='<div class="pop-h"><span><b>'+esc(ME.name||"Usuário")+'</b><br><span class="faint">Valorize Viagens · '+esc((SOCIOS.find(x=>x[0]===ME.name)||[0,0,"equipe"])[2])+'</span></span></div><ul><li><a href="#equipe">Equipe e acessos</a></li><li><a href="#conexoes">Integrações</a></li>'+(MODO==="demo"?'<li><button id="resetBtn">Voltar aos dados de exemplo</button></li>':"")+'<li><button id="sairBtn">Sair</button></li></ul>';
  if($("resetBtn"))$("resetBtn").onclick=()=>{closePops();S.db&&S.db._reset&&S.db._reset();toast("Exemplos restaurados")};
  $("sairBtn").onclick=sair;$("avPop").querySelectorAll("a").forEach(a=>a.onclick=()=>closePops());
}


/* ---------- dados ---------- */
try{const p=localStorage.getItem("vv_periodo");if(p)S.periodo=p;const u=localStorage.getItem("vv_emp");if(u)S.emp=u}catch(_){}
const COLS=["pedidos","cotacoes","reservas","empresas","viajantes","creditos","eventos","ocorrencias","faturas","fornecedores","negocios","campanhas"];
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
  const KEY="vv_painel_demo_v1";let data=null;const subs={};
  try{data=JSON.parse(localStorage.getItem(KEY)||"null")}catch(_){}
  if(!data||!data.reservas||data.v!==SEMENTE_V||data.dia!==hojeKey())data=semente();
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
/* exemplos: empresas, viajantes, localizadores, valores e eventos são fictícios. Marca, telefones, endereço e sócios são os reais da Valorize */
const SEMENTE_V=1;
function semente(){
  const ex={exemplo:true};
  const D=n=>new Date(Date.now()-n*864e5).toISOString();
  const Hh=n=>new Date(Date.now()-n*36e5).toISOString();
  const F=(n,h,m)=>{const d=new Date(Date.now()+n*864e5);d.setHours(h==null?9:h,m||0,0,0);return d.toISOString()};
  const P=(n,h,m)=>F(-n,h,m);
  const M=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n);return mesKey(d.toISOString())};
  /* sorteio fixo, para os exemplos saírem iguais todo dia */
  let sd=7;const rnd=()=>{sd=(sd*9301+49297)%233280;return sd/233280};const pick=a=>a[Math.floor(rnd()*a.length)];
  const loc=()=>{const c="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let o="";for(let i=0;i<6;i++)o+=c[Math.floor(rnd()*c.length)];return o};

  const pol=(o)=>Object.assign({aereoMax:1100,aereoIntMax:6500,antecedencia:7,antecIntl:21,hotelMax:350,hotelIntMax:900,carroMax:180,aprovaTudo:false,executivaIntl:false},o);
  const empresas=[
    {id:"e1",nome:"Metalúrgica Anchieta Ltda.",curto:"Anchieta",cnpj:"12.345.678/0001-90",setor:"Indústria",cidade:"São Bernardo do Campo",contato:"Sandra Lemos",cargoContato:"Gerente de compras",telefone:"(11) 98140-2201",email:"viagens@anchieta.exemplo",aprovador:"Sandra Lemos",centros:["Comercial","Engenharia","Produção","Diretoria"],fee:{aereo:45,hotel:30,outros:20},faturamento:"Quinzenal",prazo:15,limite:120000,desde:D(900),status:"Ativa",resp:"Camila",politica:pol({executivaIntl:true,aereoIntMax:7500})},
    {id:"e2",nome:"Grupo Vértice Logística",curto:"Vértice",cnpj:"23.456.789/0001-01",setor:"Logística",cidade:"Santo André",contato:"Marcelo Tavares",cargoContato:"Diretor de operações",telefone:"(11) 98140-3302",email:"compras@vertice.exemplo",aprovador:"Marcelo Tavares",centros:["Operações","Comercial","Frota","RH"],fee:{aereo:40,hotel:28,outros:18},faturamento:"Mensal",prazo:28,limite:80000,desde:D(620),status:"Ativa",resp:"Rafael",politica:pol({aereoMax:1000,antecedencia:10,hotelMax:320,aprovaTudo:true})},
    {id:"e3",nome:"Lumen Farma S.A.",curto:"Lumen Farma",cnpj:"34.567.890/0001-12",setor:"Farmacêutica",cidade:"São Paulo",contato:"Patrícia Nogueira",cargoContato:"Travel manager",telefone:"(11) 98140-4403",email:"travel@lumen.exemplo",aprovador:"Patrícia Nogueira",centros:["Força de vendas","Médico-científico","Marketing","Diretoria"],fee:{aereo:38,hotel:25,outros:18},faturamento:"Quinzenal",prazo:21,limite:250000,desde:D(410),status:"Ativa",resp:"Camila",politica:pol({aereoMax:1400,aereoIntMax:9000,hotelMax:450,hotelIntMax:1100})},
    {id:"e4",nome:"Construtora Alicerce ABC",curto:"Alicerce",cnpj:"45.678.901/0001-23",setor:"Construção",cidade:"Santo André",contato:"Rodrigo Brandão",cargoContato:"Sócio",telefone:"(11) 98140-5504",email:"adm@alicerce.exemplo",aprovador:"Rodrigo Brandão",centros:["Obras","Engenharia","Administrativo"],fee:{aereo:45,hotel:30,outros:20},faturamento:"Mensal",prazo:30,limite:60000,desde:D(300),status:"Ativa",resp:"Rafael",politica:pol({aereoMax:900,antecedencia:5,hotelMax:280,carroMax:160})},
    {id:"e5",nome:"Nexa Software",curto:"Nexa",cnpj:"56.789.012/0001-34",setor:"Tecnologia",cidade:"São Paulo",contato:"Juliana Reis",cargoContato:"People",telefone:"(11) 98140-6605",email:"people@nexa.exemplo",aprovador:"Juliana Reis",centros:["Produto","Vendas","Customer success"],fee:{aereo:42,hotel:28,outros:18},faturamento:"Mensal",prazo:15,limite:70000,desde:D(80),status:"Ativa",resp:"Camila",politica:pol({aereoMax:1200,aereoIntMax:7000,antecedencia:14,hotelMax:400})},
    {id:"e6",nome:"Instituto Educar Mais",curto:"Educar Mais",cnpj:"67.890.123/0001-45",setor:"Educação",cidade:"São Caetano do Sul",contato:"Cláudia Freire",cargoContato:"Diretora",telefone:"(11) 98140-7706",email:"diretoria@educarmais.exemplo",aprovador:"Cláudia Freire",centros:["Projetos","Eventos"],fee:{aereo:40,hotel:25,outros:15},faturamento:"Mensal",prazo:30,limite:30000,desde:D(12),status:"Em implantação",resp:"Rafael",politica:pol({aereoMax:800,antecedencia:15,hotelMax:250,aprovaTudo:true})}].map(x=>Object.assign(x,ex));

  const viajantes=[
    {id:"v1",empresaId:"e1",nome:"Ricardo Menezes",cargo:"Gerente comercial",centro:"Comercial",telefone:"(11) 97310-1101",passaporteVal:F(900),vistoEUA:F(1500),pref:"Janela, LATAM Pass, quarto não fumante",vip:true},
    {id:"v2",empresaId:"e1",nome:"Aline Prado",cargo:"Engenheira de processos",centro:"Engenharia",telefone:"(11) 97310-1102",passaporteVal:F(140),pref:"Corredor"},
    {id:"v3",empresaId:"e1",nome:"Osvaldo Kimura",cargo:"Diretor industrial",centro:"Diretoria",telefone:"(11) 97310-1103",passaporteVal:F(2000),vistoEUA:F(1900),pref:"Executiva em voos acima de 8 horas",vip:true},
    {id:"v4",empresaId:"e2",nome:"Thiago Barros",cargo:"Coordenador de operações",centro:"Operações",telefone:"(11) 97310-2201",pref:"Smiles, primeiro voo da manhã"},
    {id:"v5",empresaId:"e2",nome:"Fernanda Couto",cargo:"Analista comercial",centro:"Comercial",telefone:"(11) 97310-2202"},
    {id:"v6",empresaId:"e3",nome:"Paulo Sá",cargo:"Gerente médico",centro:"Médico-científico",telefone:"(11) 97310-3301",passaporteVal:F(1200),vistoEUA:F(700),pref:"Assento na saída de emergência",vip:true},
    {id:"v7",empresaId:"e3",nome:"Bianca Rocha",cargo:"Representante",centro:"Força de vendas",telefone:"(11) 97310-3302"},
    {id:"v8",empresaId:"e3",nome:"Gustavo Lins",cargo:"Gerente regional",centro:"Força de vendas",telefone:"(11) 97310-3303",passaporteVal:F(1600)},
    {id:"v9",empresaId:"e3",nome:"Marina Teles",cargo:"Coordenadora de marketing",centro:"Marketing",telefone:"(11) 97310-3304",passaporteVal:F(800)},
    {id:"v10",empresaId:"e4",nome:"Eduardo Faria",cargo:"Engenheiro de obras",centro:"Obras",telefone:"(11) 97310-4401"},
    {id:"v11",empresaId:"e4",nome:"Sérgio Lopes",cargo:"Mestre de obras",centro:"Obras",telefone:"(11) 97310-4402",pref:"Prefere ônibus em trechos até 5 horas"},
    {id:"v12",empresaId:"e5",nome:"Larissa Okada",cargo:"Head de vendas",centro:"Vendas",telefone:"(11) 97310-5501",passaporteVal:F(1000),vistoEUA:F(2000)},
    {id:"v13",empresaId:"e5",nome:"Pedro Galvão",cargo:"Customer success",centro:"Customer success",telefone:"(11) 97310-5502"},
    {id:"v14",empresaId:"e6",nome:"Cláudia Freire",cargo:"Diretora",centro:"Projetos",telefone:"(11) 97310-6601"}].map(x=>Object.assign(x,ex));

  const R=o=>Object.assign({status:"Emitida",taxas:0,comissaoPct:0,internacional:false,classe:o.tipo==="Aéreo"?"Econômica":""},o,ex);
  const reservas=[
    /* viajando agora */
    R({id:"r1",empresaId:"e1",viajanteId:"v1",tipo:"Aéreo",desc:"São Paulo (GRU) → Porto Alegre (POA) · ida e volta",destino:"Porto Alegre",fornecedor:"LATAM",localizador:"QXT4LM",inicio:P(1,7,10),fim:F(1,19,40),valor:980,taxas:62,fee:45,ref:1450,menorTarifa:940,solicitadoEm:D(12),emitidoEm:D(11),centro:"Comercial"}),
    R({id:"r2",empresaId:"e1",viajanteId:"v1",tipo:"Hotel",desc:"Hotel Moinhos Executive · 2 noites · café incluso",destino:"Porto Alegre",fornecedor:"Rede hoteleira parceira",localizador:"HM-88213",inicio:P(1,14),fim:F(1,12),valor:620,fee:30,ref:780,comissaoPct:10,solicitadoEm:D(12),emitidoEm:D(11),centro:"Comercial"}),
    R({id:"r3",empresaId:"e3",viajanteId:"v6",tipo:"Aéreo",desc:"São Paulo (GRU) → Miami (MIA) · congresso médico",destino:"Miami (EUA)",fornecedor:"American Airlines",localizador:"KZW7PA",inicio:P(2,23,55),fim:F(4,22,30),valor:6800,taxas:410,fee:38,ref:8200,menorTarifa:6650,internacional:true,solicitadoEm:D(35),emitidoEm:D(30),centro:"Médico-científico"}),
    R({id:"r4",empresaId:"e3",viajanteId:"v6",tipo:"Hotel",desc:"Hotel em Miami Beach · 6 noites",destino:"Miami (EUA)",fornecedor:"Rede hoteleira parceira",localizador:"MB-55102",inicio:P(1,15),fim:F(4,11),valor:5400,fee:25,ref:6100,comissaoPct:10,internacional:true,solicitadoEm:D(35),emitidoEm:D(30),centro:"Médico-científico"}),
    R({id:"r5",empresaId:"e3",viajanteId:"v6",tipo:"Seguro",desc:"Seguro viagem internacional · 8 dias · cobertura USD 150 mil",destino:"Miami (EUA)",fornecedor:"Seguradora parceira",localizador:"SV-310877",inicio:P(2),fim:F(5),valor:310,fee:18,comissaoPct:30,internacional:true,solicitadoEm:D(35),emitidoEm:D(30),centro:"Médico-científico"}),
    R({id:"r6",empresaId:"e4",viajanteId:"v10",tipo:"Hotel",desc:"Hotel próximo à obra · 5 noites",destino:"Ribeirão Preto",fornecedor:"Rede hoteleira parceira",localizador:"RP-20931",inicio:P(3,14),fim:F(2,12),valor:1250,fee:30,ref:1450,comissaoPct:10,solicitadoEm:D(9),emitidoEm:D(8),centro:"Obras"}),
    R({id:"r7",empresaId:"e4",viajanteId:"v10",tipo:"Carro",desc:"Carro compacto · 5 diárias · km livre",destino:"Ribeirão Preto",fornecedor:"Locadora parceira",localizador:"LC-77120",inicio:P(3,10),fim:F(2,10),valor:650,fee:20,comissaoPct:8,solicitadoEm:D(9),emitidoEm:D(8),centro:"Obras"}),
    R({id:"r8",empresaId:"e2",viajanteId:"v4",tipo:"Aéreo",desc:"São Paulo (GRU) → Recife (REC) · ida e volta",destino:"Recife",fornecedor:"GOL",localizador:"GT8RNE",inicio:P(0,6,15),fim:F(0,18,0),valor:1180,taxas:58,fee:40,ref:1390,menorTarifa:1120,solicitadoEm:D(3),emitidoEm:D(3),aprovador:"Marcelo Tavares",aprovadoEm:D(3),justificativa:"Cliente marcou a reunião em cima da hora",centro:"Operações"}),
    /* emitidas, pela frente */
    R({id:"r13",empresaId:"e5",viajanteId:"v12",tipo:"Aéreo",desc:"São Paulo (GRU) → Nova York (JFK) · feira de tecnologia",destino:"Nova York (EUA)",fornecedor:"LATAM",localizador:"NY5KQ2",inicio:F(25,22,10),fim:F(31,21,0),valor:6200,taxas:390,fee:42,ref:7400,menorTarifa:6100,internacional:true,solicitadoEm:D(4),emitidoEm:D(1),centro:"Vendas"}),
    R({id:"r21",empresaId:"e5",viajanteId:"v12",tipo:"Translado",desc:"Carro executivo · casa → Guarulhos",destino:"Nova York (EUA)",fornecedor:"Transfer parceiro ABC",localizador:"TR-4410",inicio:F(25,18,30),fim:F(25,19,30),valor:260,fee:18,comissaoPct:10,solicitadoEm:D(4),emitidoEm:D(1),centro:"Vendas"}),
    R({id:"r14",empresaId:"e5",viajanteId:"v13",tipo:"Aéreo",desc:"São Paulo (CGH) → Florianópolis (FLN)",destino:"Florianópolis",fornecedor:"Azul",localizador:"AZ3FLP",inicio:F(12,7,30),fim:F(14,20,10),valor:690,taxas:48,fee:42,ref:880,menorTarifa:690,solicitadoEm:D(6),emitidoEm:D(5),centro:"Customer success"}),
    R({id:"r15",empresaId:"e5",viajanteId:"v13",tipo:"Hotel",desc:"Hotel no centro de Florianópolis · 2 noites",destino:"Florianópolis",fornecedor:"Rede hoteleira parceira",localizador:"FL-11873",inicio:F(12,14),fim:F(14,12),valor:560,fee:28,ref:640,comissaoPct:10,solicitadoEm:D(6),emitidoEm:D(5),centro:"Customer success"}),
    R({id:"r17",empresaId:"e4",viajanteId:"v11",tipo:"Rodoviário",desc:"São Bernardo → Ribeirão Preto · leito",destino:"Ribeirão Preto",fornecedor:"Viação parceira",localizador:"BX-90311",inicio:F(4,22,0),fim:F(5,5,30),valor:210,fee:15,solicitadoEm:D(2),emitidoEm:D(2),centro:"Obras"}),
    R({id:"r19",empresaId:"e3",viajanteId:"v9",tipo:"Visto",desc:"Visto americano B1/B2 · formulário DS-160, taxa e agendamento",destino:"Orlando (EUA)",fornecedor:"Assessoria consular",localizador:"DS160-AA00X",inicio:F(21,8),fim:F(21,9),valor:1150,fee:120,internacional:true,solicitadoEm:D(5),emitidoEm:D(4),centro:"Marketing"}),
    /* esperando aprovação ou emissão */
    R({id:"r9",empresaId:"e1",viajanteId:"v2",tipo:"Aéreo",desc:"São Paulo (GRU) → Munique (MUC) · feira do setor",destino:"Munique (Alemanha)",fornecedor:"Lufthansa",localizador:"LH6MUC",inicio:F(40,17,40),fim:F(48,21,0),valor:5900,taxas:520,fee:45,ref:7100,menorTarifa:5900,internacional:true,status:"Aprovada, emitir",limiteEmissao:F(2,18),solicitadoEm:D(1),aprovador:"Sandra Lemos",aprovadoEm:Hh(20),centro:"Engenharia"}),
    R({id:"r10",empresaId:"e1",viajanteId:"v3",tipo:"Aéreo",desc:"São Paulo (GRU) → Munique (MUC) · executiva",destino:"Munique (Alemanha)",fornecedor:"Lufthansa",localizador:"LH6MUD",inicio:F(40,17,40),fim:F(48,21,0),valor:18500,taxas:520,fee:45,ref:21000,menorTarifa:17900,internacional:true,classe:"Executiva",status:"Aguardando aprovação",limiteEmissao:F(2,18),solicitadoEm:Hh(5),centro:"Diretoria"}),
    R({id:"r11",empresaId:"e3",viajanteId:"v7",tipo:"Aéreo",desc:"São Paulo (CGH) → Rio de Janeiro (SDU) · visita a médicos",destino:"Rio de Janeiro",fornecedor:"GOL",localizador:"G3RIO8",inicio:F(3,6,40),fim:F(3,21,10),valor:1650,taxas:46,fee:38,ref:1650,menorTarifa:1090,status:"Aguardando aprovação",limiteEmissao:F(0,23,59),solicitadoEm:Hh(3),centro:"Força de vendas"}),
    R({id:"r12",empresaId:"e3",viajanteId:"v8",tipo:"Hotel",desc:"Hotel na Savassi · 2 noites",destino:"Belo Horizonte",fornecedor:"Rede hoteleira parceira",localizador:"BH-30187",inicio:F(6,14),fim:F(8,12),valor:980,fee:25,ref:980,comissaoPct:10,status:"Aguardando aprovação",solicitadoEm:Hh(27),centro:"Força de vendas"}),
    R({id:"r16",empresaId:"e2",viajanteId:"v5",tipo:"Aéreo",desc:"Campinas (VCP) → Belo Horizonte (CNF)",destino:"Belo Horizonte",fornecedor:"Azul",localizador:"AZ7CNF",inicio:F(9,8,5),fim:F(10,19,40),valor:870,taxas:44,fee:40,ref:1040,menorTarifa:870,status:"Aprovada, emitir",limiteEmissao:Hh(-5),solicitadoEm:D(1),aprovador:"Marcelo Tavares",aprovadoEm:Hh(18),centro:"Comercial"}),
    R({id:"r20",empresaId:"e6",viajanteId:"v14",tipo:"Aéreo",desc:"São Paulo (CGH) → Brasília (BSB) · reunião no MEC",destino:"Brasília",fornecedor:"LATAM",localizador:"LA4BSB",inicio:F(18,7,0),fim:F(18,21,30),valor:640,taxas:44,fee:40,ref:790,menorTarifa:640,status:"Aguardando aprovação",limiteEmissao:F(1,20),solicitadoEm:Hh(2),centro:"Projetos"}),
    /* canceladas e remarcadas */
    R({id:"r22",empresaId:"e2",viajanteId:"v4",tipo:"Aéreo",desc:"São Paulo (GRU) → Salvador (SSA)",destino:"Salvador",fornecedor:"GOL",localizador:"GT2SSA",inicio:D(9),fim:D(7),valor:740,taxas:52,fee:40,status:"Cancelada",solicitadoEm:D(25),emitidoEm:D(24),centro:"Operações",obs:"Reunião desmarcada pelo cliente. Bilhete virou crédito."}),
    R({id:"r23",empresaId:"e3",viajanteId:"v8",tipo:"Aéreo",desc:"São Paulo (GRU) → Goiânia (GYN)",destino:"Goiânia",fornecedor:"Azul",localizador:"AZ9GYN",inicio:F(15,7,10),fim:F(16,20,0),valor:910,taxas:46,fee:38,ref:1080,menorTarifa:910,status:"Remarcada",solicitadoEm:D(20),emitidoEm:D(19),centro:"Força de vendas",obs:"Remarcada a pedido do viajante. Multa de R$ 150 cobrada da empresa."})];

  /* histórico dos últimos 6 meses: viagens já feitas, para os gráficos, relatórios e faturas */
  const rotas={"e1":[["Porto Alegre","GRU → POA","LATAM"],["Curitiba","GRU → CWB","LATAM"],["Joinville","CGH → JOI","Azul"],["Recife","GRU → REC","GOL"]],
    "e2":[["Recife","GRU → REC","GOL"],["Salvador","GRU → SSA","GOL"],["Manaus","GRU → MAO","LATAM"],["Fortaleza","GRU → FOR","Azul"]],
    "e3":[["Rio de Janeiro","CGH → SDU","GOL"],["Belo Horizonte","CGH → CNF","LATAM"],["Brasília","CGH → BSB","LATAM"],["Porto Alegre","CGH → POA","GOL"],["Goiânia","GRU → GYN","Azul"]],
    "e4":[["Ribeirão Preto","VCP → RAO","Azul"],["Campinas","rodoviário","Viação parceira"]],
    "e5":[["Florianópolis","CGH → FLN","Azul"],["Rio de Janeiro","CGH → SDU","LATAM"],["Curitiba","CGH → CWB","GOL"]]};
  const vol={e1:6,e2:4,e3:9,e4:3,e5:2};
  let n=100;
  Object.keys(vol).forEach(eid=>{
    const e=empresas.find(x=>x.id===eid);const vs=viajantes.filter(v=>v.empresaId===eid);
    for(let m=0;m<6;m++){const qt=vol[eid]+(eid==="e5"&&m>2?-2:0);
      for(let i=0;i<qt;i++){
        const dIni=m*30+4+Math.floor(rnd()*24);if(dIni<5)continue;const v=pick(vs);const [dest,trecho,cia]=pick(rotas[eid]);const dur=1+Math.floor(rnd()*3);
        const rod=trecho==="rodoviário";const fora=rnd()<.14;const an=fora&&rnd()<.5?1+Math.floor(rnd()*3):e.politica.antecedencia+1+Math.floor(rnd()*16);
        const base=rod?180:Math.min(e.politica.aereoMax-60,560+Math.floor(rnd()*520));const val=Math.round(fora?base*1.45:base);
        reservas.push(R({id:"h"+(n++),empresaId:eid,viajanteId:v.id,tipo:rod?"Rodoviário":"Aéreo",desc:rod?"São Bernardo → "+dest:"São Paulo ("+trecho.split(" → ")[0]+") → "+dest+" ("+trecho.split(" → ")[1]+")",destino:dest,fornecedor:cia,localizador:loc(),inicio:D(dIni),fim:D(dIni-dur),valor:val,taxas:rod?0:44+Math.floor(rnd()*20),fee:rod?e.fee.outros:e.fee.aereo,ref:Math.round(val*(1.12+rnd()*.25)),menorTarifa:rod?0:Math.round(fora?base*1.02:val),solicitadoEm:D(dIni+an),emitidoEm:D(dIni+an-1),centro:v.centro,justificativa:fora?pick(["Horário da reunião não permitia outro voo","Pedido do diretor","Única opção com bagagem"]):"",aprovador:fora?e.aprovador:""}));
        if(!rod&&rnd()<.75){const diaria=Math.round(e.politica.hotelMax*(.72+rnd()*.42));reservas.push(R({id:"h"+(n++),empresaId:eid,viajanteId:v.id,tipo:"Hotel",desc:"Hotel em "+dest+" · "+dur+" noite"+(dur>1?"s":""),destino:dest,fornecedor:"Rede hoteleira parceira",localizador:loc(),inicio:D(dIni),fim:D(dIni-dur),valor:diaria*dur,fee:e.fee.hotel,ref:Math.round(diaria*dur*1.18),comissaoPct:10,solicitadoEm:D(dIni+an),emitidoEm:D(dIni+an-1),centro:v.centro}))}
        if(rnd()<.25){reservas.push(R({id:"h"+(n++),empresaId:eid,viajanteId:v.id,tipo:"Carro",desc:"Carro compacto · "+dur+" diária"+(dur>1?"s":""),destino:dest,fornecedor:"Locadora parceira",localizador:loc(),inicio:D(dIni),fim:D(dIni-dur),valor:(120+Math.floor(rnd()*50))*dur,fee:e.fee.outros,comissaoPct:8,solicitadoEm:D(dIni+an),emitidoEm:D(dIni+an-1),centro:v.centro}))}
      }}
  });
  /* comissões de hotel e carro: as mais antigas já foram pagas pelos fornecedores */
  reservas.forEach(r=>{if(r.comissaoPct&&daysAgo(r.fim)>40&&rnd()<.85)r.comissaoRecebidaEm=addDias(r.fim,30+Math.floor(rnd()*12))});

  /* faturas: uma por empresa e mês fechado; a do mês corrente ainda está a faturar */
  const faturas=[];let fn=1;
  const fechado=m=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-m);return mesKey(d.toISOString())};
  for(let m=1;m<=5;m++){const k=fechado(m);
    empresas.forEach(e=>{const rs=reservas.filter(r=>r.empresaId===e.id&&emitida(r)&&mesKey(r.emitidoEm)===k);if(!rs.length)return;
      const id="fat"+(fn++);const [y,mm]=k.split("-").map(Number);const emi=new Date(y,mm,3,12).toISOString();const venc=addDias(emi,e.prazo);
      const tot=rs.reduce((a,r)=>a+totalRes(r)+N(r.fee),0);rs.forEach(r=>r.faturaId=id);
      const pago=daysAgo(venc)>0&&!(e.id==="e2"&&m===2);
      faturas.push(Object.assign({id,empresaId:e.id,numero:"VV-"+String(y).slice(2)+String(mm).padStart(2,"0")+"-"+String(fn).padStart(3,"0"),competencia:k,emissao:emi,vencimento:venc,valor:Math.round(tot*100)/100,itens:rs.length,nf:"NFS-e "+(2400+fn),forma:"Boleto",pagoEm:pago?addDias(venc,-Math.floor(rnd()*3)):null},ex))})}

  const creditos=[
    {id:"cr1",empresaId:"e2",viajanteId:"v4",fornecedor:"GOL",localizador:"GT2SSA",valor:740,validade:F(70),origem:"Voo cancelado (reunião desmarcada pelo cliente)",status:"Disponível",criadoEm:D(9)},
    {id:"cr2",empresaId:"e3",viajanteId:"v7",fornecedor:"LATAM",localizador:"LA8CWB",valor:1120,validade:F(18),origem:"Viagem adiada sem data",status:"Disponível",criadoEm:D(320)},
    {id:"cr3",empresaId:"e1",viajanteId:"v1",fornecedor:"Azul",localizador:"AZ5JOI",valor:560,validade:F(200),origem:"No-show (reunião caiu)",status:"Disponível",criadoEm:D(40)},
    {id:"cr4",empresaId:"e5",viajanteId:"v12",fornecedor:"LATAM",localizador:"LA2SDU",valor:980,validade:F(120),origem:"Troca de data",status:"Usado",usadoEm:D(20),criadoEm:D(90)},
    {id:"cr5",empresaId:"e3",viajanteId:"v8",fornecedor:"GOL",localizador:"G3GYN4",valor:430,validade:D(5),origem:"Voo cancelado",status:"Disponível",criadoEm:D(370)}].map(x=>Object.assign(x,ex));

  const pedidos=[
    {id:"s1",nome:"Thiago Barros",empresaId:"e2",telefone:"(11) 97310-2201",canal:"WhatsApp",servico:"Aéreo e hotel",destino:"Recife",ida:F(6),volta:F(9),pax:1,status:"Nova",criadoEm:Hh(.35),msg:"Preciso voltar para Recife dia "+new Date(F(6)).getDate()+", volta dia "+new Date(F(9)).getDate()+". Hotel perto do porto, por favor."},
    {id:"s2",nome:"Patrícia Nogueira",empresaId:"e3",telefone:"(11) 98140-4403",canal:"E-mail",servico:"Hotel e sala de reunião",destino:"Campinas",ida:F(20),volta:F(21),pax:12,status:"Nova",criadoEm:Hh(1.4),msg:"Reunião de ciclo com 12 representantes. Precisamos de 12 apartamentos, sala para 15 pessoas e coffee break."},
    {id:"s9",nome:"Sandra Lemos",empresaId:"e1",telefone:"(11) 98140-2201",canal:"WhatsApp",servico:"Seguro e translado",destino:"Munique (Alemanha)",ida:F(40),volta:F(48),pax:2,status:"Nova",criadoEm:Hh(2.6),msg:"Falta o seguro viagem e o transfer em Munique para a Aline e o Osvaldo."},
    {id:"s3",nome:"Rafaela Souza",empresaTxt:"Indústria Delta Plásticos",telefone:"(11) 97650-1144",canal:"Site",servico:"Gestão de viagens",destino:"",pax:0,status:"Em cotação",criadoEm:Hh(22),respondidoEm:Hh(21.2),msg:"Somos de Diadema, viajamos umas 25 vezes por mês e hoje compramos direto. Queria entender como funciona a gestão de vocês."},
    {id:"s4",nome:"Ricardo Menezes",empresaId:"e1",telefone:"(11) 97310-1101",canal:"WhatsApp",servico:"Aéreo, hotel e carro",destino:"Curitiba",ida:F(8),volta:F(9),pax:1,status:"Cotada",criadoEm:D(1.1),respondidoEm:D(1.08),msg:"Visita a cliente em Curitiba, um pernoite, preciso de carro."},
    {id:"s5",nome:"Marcos Antunes",empresaTxt:"Particular",telefone:"(11) 97650-2255",canal:"Site",servico:"Pacote de férias",destino:"Orlando (EUA)",ida:F(200),volta:F(210),pax:4,status:"Cotada",criadoEm:D(2.2),respondidoEm:D(2.15),msg:"Férias em família, 2 adultos e 2 crianças, parques e carro."},
    {id:"s8",nome:"Juliana Reis",empresaId:"e5",telefone:"(11) 98140-6605",canal:"E-mail",servico:"Evento",destino:"Interior de SP",pax:40,status:"Fechada",criadoEm:D(16),respondidoEm:D(15.95),msg:"Offsite de planejamento para 40 pessoas, 2 diárias, com sala e atividades."},
    {id:"s6",nome:"Larissa Okada",empresaId:"e5",telefone:"(11) 97310-5501",canal:"WhatsApp",servico:"Aéreo e translado",destino:"Nova York (EUA)",pax:1,status:"Fechada",criadoEm:D(4),respondidoEm:D(3.98),msg:"Feira em NY, saindo à noite."},
    {id:"s7",nome:"Gilberto Ramos",empresaTxt:"Particular",telefone:"(11) 97650-3366",canal:"Telefone",servico:"Aéreo",destino:"Lisboa (Portugal)",pax:2,status:"Perdida",motivo:"Comprou direto no site da companhia",criadoEm:D(11),respondidoEm:D(10.9),msg:"Duas passagens para Lisboa em fevereiro."},
    {id:"s10",nome:"Eduardo Faria",empresaId:"e4",telefone:"(11) 97310-4401",canal:"WhatsApp",servico:"Hotel e carro",destino:"Ribeirão Preto",pax:1,status:"Fechada",criadoEm:D(9),respondidoEm:D(8.99),msg:"Semana na obra de Ribeirão."},
    {id:"s11",nome:"Fernanda Couto",empresaId:"e2",telefone:"(11) 97310-2202",canal:"WhatsApp",servico:"Aéreo",destino:"Belo Horizonte",pax:1,status:"Fechada",criadoEm:D(1.3),respondidoEm:D(1.29),msg:"Voo de Viracopos para BH, volta no dia seguinte."}].map(x=>Object.assign(x,ex));

  const cotacoes=[
    {id:"k1",pedidoId:"s4",empresaId:"e1",viajanteId:"v1",titulo:"Curitiba · visita a cliente",ida:F(8),volta:F(9),status:"Enviada",enviadaEm:D(1.05),validade:Hh(-4),itens:[
      {tipo:"Aéreo",desc:"GRU → CWB · LATAM 07:10, volta 19:40",fornecedor:"LATAM",valor:720,taxas:48},
      {tipo:"Aéreo",desc:"CGH → CWB · GOL 08:00, volta 18:30",fornecedor:"GOL",valor:890,taxas:48,alt:true},
      {tipo:"Hotel",desc:"Hotel no Batel · 1 noite · café incluso",fornecedor:"Rede hoteleira parceira",valor:340,comissaoPct:10},
      {tipo:"Carro",desc:"Carro compacto · 2 diárias",fornecedor:"Locadora parceira",valor:220,comissaoPct:8}]},
    {id:"k2",pedidoId:"s2",empresaId:"e3",titulo:"Reunião de ciclo · Campinas · 12 pessoas",ida:F(20),volta:F(21),status:"Rascunho",itens:[
      {tipo:"Hotel",desc:"12 apartamentos · 1 noite · hotel com centro de convenções",fornecedor:"Rede hoteleira parceira",valor:5880,quartos:12,comissaoPct:10},
      {tipo:"Evento",desc:"Sala para 15 pessoas, projetor e 2 coffee breaks",fornecedor:"Rede hoteleira parceira",valor:3200}]},
    {id:"k3",pedidoId:"s5",empresaTxt:"Marcos Antunes (particular)",telefone:"(11) 97650-2255",titulo:"Férias em Orlando · 4 pessoas",ida:F(200),volta:F(210),status:"Enviada",enviadaEm:D(2),validade:F(1),itens:[
      {tipo:"Aéreo",desc:"GRU → MCO · 4 passageiros · bagagem incluída",fornecedor:"LATAM",valor:18400,taxas:1600},
      {tipo:"Hotel",desc:"Hotel com transfer para os parques · 9 noites",fornecedor:"Rede hoteleira parceira",valor:9800,comissaoPct:12},
      {tipo:"Carro",desc:"SUV · 10 diárias com seguro total",fornecedor:"Locadora parceira",valor:2100,comissaoPct:8},
      {tipo:"Seguro",desc:"Seguro viagem familiar · 11 dias",fornecedor:"Seguradora parceira",valor:640,comissaoPct:30}]},
    {id:"k4",pedidoId:"s6",empresaId:"e5",viajanteId:"v12",titulo:"Nova York · feira",ida:F(25),volta:F(31),status:"Aprovada",enviadaEm:D(3.9),aprovadaEm:D(1.2),itens:[{tipo:"Aéreo",desc:"GRU → JFK · LATAM noturno",fornecedor:"LATAM",valor:6200,taxas:390},{tipo:"Translado",desc:"Carro executivo até Guarulhos",fornecedor:"Transfer parceiro ABC",valor:260}]},
    {id:"k5",pedidoId:"s7",empresaTxt:"Gilberto Ramos (particular)",titulo:"Lisboa · 2 pessoas",status:"Recusada",enviadaEm:D(10.8),motivo:"Achou mais barato direto na cia",itens:[{tipo:"Aéreo",desc:"GRU → LIS · TAP · 2 passageiros",fornecedor:"TAP",valor:8900,taxas:1100}]}].map(x=>Object.assign(x,ex));

  const ck=(t,ok,prazo)=>({t,ok,prazo});
  const eventos=[
    {id:"ev1",empresaId:"e3",nome:"Convenção Nacional de Vendas 2027",tipo:"Convenção",local:"Resort em Atibaia (SP)",inicio:F(68,9),fim:F(70,16),participantes:180,confirmados:142,quartos:95,rooming:71,orcamento:486000,feeAgencia:38000,etapa:"producao",resp:"Enrique",
      checklist:[ck("Bloqueio de 95 apartamentos",true,D(20)),ck("Contrato do resort assinado",true,D(18)),ck("Cenografia, palco e som",true,D(2)),ck("Aéreos dos 38 participantes de fora de SP",false,F(10)),ck("Ônibus dos aeroportos até o resort",false,F(25)),ck("Rooming list fechada",false,F(30)),ck("Seguro do grupo",false,F(45)),ck("Kit do participante",false,F(50))],
      fornecedores:[{nome:"Resort (hospedagem, A&B e salões)",valor:298000,pago:149000},{nome:"Produtora de palco e som",valor:56000,pago:28000},{nome:"Aéreos do grupo",valor:28400,pago:0},{nome:"Locadora de ônibus",valor:18600,pago:0}]},
    {id:"ev4",empresaId:"e1",nome:"Confraternização de fim de ano",tipo:"Confraternização",local:"Espaço de eventos em São Bernardo",inicio:F(9,19),fim:F(9,23,30),participantes:320,confirmados:288,quartos:0,rooming:0,orcamento:142000,feeAgencia:12000,etapa:"producao",resp:"Enrique",
      checklist:[ck("Espaço e buffet contratados",true,D(40)),ck("Banda e DJ",true,D(15)),ck("Lista de convidados fechada",false,P(1)),ck("Ônibus fretado das duas unidades",false,F(3)),ck("Brindes e sorteio",false,F(5))],
      fornecedores:[{nome:"Espaço e buffet",valor:96000,pago:48000},{nome:"Banda e DJ",valor:14000,pago:7000},{nome:"Ônibus fretado",valor:6800,pago:0}]},
    {id:"ev2",empresaId:"e2",nome:"Incentivo dos 20 melhores vendedores",tipo:"Viagem de incentivo",local:"Gramado (RS)",inicio:F(110,8),fim:F(113,20),participantes:40,confirmados:36,quartos:20,rooming:18,orcamento:210000,feeAgencia:21000,etapa:"aprovado",resp:"Felipe",
      checklist:[ck("Proposta aprovada",true,D(6)),ck("Bloqueio aéreo de grupo",false,F(12)),ck("Hotel e jantar de premiação",false,F(20)),ck("Roteiro e passeios",false,F(40))],fornecedores:[]},
    {id:"ev3",empresaId:"e5",nome:"Offsite de planejamento 2027",tipo:"Treinamento",local:"Hotel fazenda em Itu (SP)",inicio:F(95,9),fim:F(96,17),participantes:40,confirmados:0,quartos:22,rooming:0,orcamento:96000,feeAgencia:9000,etapa:"proposta",resp:"Felipe",checklist:[ck("Visita técnica ao hotel",true,D(4)),ck("Proposta com 3 opções",true,D(2)),ck("Aprovação da Juliana",false,F(5))],fornecedores:[]},
    {id:"ev5",empresaId:"e4",nome:"Feira da construção · estande e equipe",tipo:"Feira",local:"São Paulo Expo",inicio:D(100),fim:D(97),participantes:14,confirmados:14,quartos:0,rooming:0,orcamento:38000,feeAgencia:4200,custo:35400,etapa:"realizado",resp:"Enrique",checklist:[ck("Credenciamento",true,D(110)),ck("Translados diários",true,D(101))],fornecedores:[{nome:"Translados",valor:9400,pago:9400}]}].map(x=>Object.assign(x,ex));

  const ocorrencias=[
    {id:"o1",empresaId:"e2",viajanteId:"v4",reservaId:"r8",tipo:"Voo cancelado",canal:"WhatsApp",criadoEm:Hh(1.1),status:"Aberta",atendente:"Enrique",obs:"GOL cancelou a volta REC → GRU das 18h. Remarcar no primeiro voo de amanhã e estender 1 diária perto do aeroporto."},
    {id:"o2",empresaId:"e1",viajanteId:"v1",reservaId:"r2",tipo:"Mudança de agenda",canal:"Ligação",criadoEm:D(1.2),resolvidoEm:D(1.17),status:"Resolvida",atendente:"Camila",custoExtra:0,obs:"Check-in antecipado para 10h, sem custo."},
    {id:"o3",empresaId:"e3",viajanteId:"v7",tipo:"Bagagem extraviada",canal:"WhatsApp",criadoEm:D(8),resolvidoEm:D(6.8),status:"Resolvida",atendente:"Enrique",custoExtra:0,obs:"Abertura do RIB no aeroporto e entrega da mala no hotel no dia seguinte."},
    {id:"o4",empresaId:"e5",viajanteId:"v13",tipo:"Perdeu a conexão",canal:"Ligação",criadoEm:D(15),resolvidoEm:D(14.92),status:"Resolvida",atendente:"Rafael",custoExtra:380,obs:"Reacomodado no voo seguinte, com diferença tarifária aprovada pela Juliana."},
    {id:"o5",empresaId:"e1",viajanteId:"v3",tipo:"No-show no hotel",canal:"E-mail",criadoEm:D(32),resolvidoEm:D(31.5),status:"Resolvida",atendente:"Camila",custoExtra:0,obs:"Hotel isentou a diária depois do contato da agência."}].map(x=>Object.assign(x,ex));

  const fornecedores=[
    {id:"f1",nome:"LATAM",tipo:"Aéreo",acordo:"Incentivo de 1,5% sobre o volume ao bater a meta do trimestre",metaTri:160000,overPct:1.5},
    {id:"f2",nome:"GOL",tipo:"Aéreo",acordo:"Incentivo de 1% sobre o volume ao bater a meta do trimestre",metaTri:110000,overPct:1},
    {id:"f3",nome:"Azul",tipo:"Aéreo",acordo:"Incentivo de 1,2% sobre o volume ao bater a meta do trimestre",metaTri:70000,overPct:1.2},
    {id:"f4",nome:"Rede hoteleira parceira",tipo:"Hotel",acordo:"Comissão de 10% paga até 30 dias depois do check-out",prazo:30},
    {id:"f5",nome:"Locadora parceira",tipo:"Carro",acordo:"Comissão de 8% paga no mês seguinte",prazo:30},
    {id:"f6",nome:"Seguradora parceira",tipo:"Seguro",acordo:"Comissão de 30% no fechamento do mês",prazo:15},
    {id:"f7",nome:"Consolidadora aérea",tipo:"Aéreo",acordo:"Emissão nacional e internacional e acerto semanal das passagens (BSP)",prazo:7}].map(x=>Object.assign(x,ex));

  const negocios=[
    {id:"n1",empresa:"Indústria Delta Plásticos",contato:"Rafaela Souza",telefone:"(11) 97650-1144",cidade:"Diadema",gastoAnual:380000,viagensMes:25,etapa:"diagnostico",origem:"Site",criadoEm:Hh(22),atualizadoEm:Hh(20),obs:"Compra direto nas cias. Pediu um diagnóstico dos últimos 6 meses."},
    {id:"n8",empresa:"Agro Campinas Sementes",contato:"Vitor Hugo Lima",telefone:"(19) 97650-8811",cidade:"Campinas",gastoAnual:540000,viagensMes:40,etapa:"proposta",origem:"LinkedIn",criadoEm:D(18),atualizadoEm:D(2),obs:"Equipe de campo viaja toda semana. Querem cartão corporativo integrado."},
    {id:"n2",empresa:"Rede Clínicas Vida+",contato:"Débora Martins",telefone:"(11) 97650-2299",cidade:"Santo André",gastoAnual:220000,viagensMes:14,etapa:"proposta",origem:"Indicação de cliente",criadoEm:D(25),atualizadoEm:D(6),obs:"Indicação da Lumen Farma. Proposta com fee de R$ 35 por bilhete."},
    {id:"n3",empresa:"Transportadora Rota ABC",contato:"Márcio Pires",telefone:"(11) 97650-3388",cidade:"Mauá",gastoAnual:150000,viagensMes:10,etapa:"contato",origem:"Prospecção ativa",criadoEm:D(3),atualizadoEm:D(3)},
    {id:"n4",empresa:"Autopeças Mauá",contato:"Renato Alves",telefone:"(11) 97650-4477",cidade:"Mauá",gastoAnual:260000,viagensMes:18,etapa:"teste",origem:"Evento ou feira",criadoEm:D(30),atualizadoEm:D(4),obs:"Primeira viagem emitida pela Valorize semana passada (Joinville). Avaliar e mandar o contrato."},
    {id:"n5",empresa:"Nexa Software",contato:"Juliana Reis",telefone:"(11) 98140-6605",cidade:"São Paulo",gastoAnual:180000,viagensMes:8,etapa:"contrato",origem:"Google",criadoEm:D(110),atualizadoEm:D(80),fechadoEm:D(80)},
    {id:"n9",empresa:"Instituto Educar Mais",contato:"Cláudia Freire",telefone:"(11) 98140-7706",cidade:"São Caetano do Sul",gastoAnual:90000,viagensMes:5,etapa:"contrato",origem:"Instagram",criadoEm:D(40),atualizadoEm:D(12),fechadoEm:D(12)},
    {id:"n6",empresa:"Banco Regional do ABC",contato:"Sílvia Moura",telefone:"(11) 97650-5566",cidade:"São Bernardo do Campo",gastoAnual:700000,viagensMes:45,etapa:"perdido",motivoPerda:"Ficou com a agência atual",origem:"Prospecção ativa",criadoEm:D(70),atualizadoEm:D(35)},
    {id:"n7",empresa:"Escola de idiomas Speak",contato:"André Luz",telefone:"(11) 97650-6655",cidade:"Santo André",gastoAnual:30000,viagensMes:2,etapa:"perdido",motivoPerda:"Viaja pouco",origem:"Site",criadoEm:D(50),atualizadoEm:D(44)}].map(x=>Object.assign(x,ex));

  const campanhas=[
    {nome:"Agência de viagens corporativas · ABC",plataforma:"Google Ads",mes:M(0),investimento:1800,impressoes:14200,cliques:520,leads:19},
    {nome:"Agência de viagens corporativas · ABC",plataforma:"Google Ads",mes:M(1),investimento:1700,impressoes:13100,cliques:470,leads:15},
    {nome:"Agência de viagens corporativas · ABC",plataforma:"Google Ads",mes:M(2),investimento:1500,impressoes:11800,cliques:400,leads:12},
    {nome:"Eventos corporativos e convenções · SP",plataforma:"Google Ads",mes:M(0),investimento:900,impressoes:6100,cliques:210,leads:6},
    {nome:"Eventos corporativos e convenções · SP",plataforma:"Google Ads",mes:M(1),investimento:900,impressoes:5600,cliques:180,leads:4},
    {nome:"Artigo: quanto sua empresa gasta com viagem",plataforma:"LinkedIn",mes:M(0),investimento:0,impressoes:9200,cliques:240,leads:5},
    {nome:"Bastidores da convenção (Reels)",plataforma:"Instagram",mes:M(0),investimento:0,impressoes:15400,cliques:380,leads:3},
    {nome:"Busca orgânica do site novo",plataforma:"Site (orgânico)",mes:M(0),investimento:0,impressoes:4200,cliques:610,leads:8}].map((c,i)=>Object.assign({id:"cp"+i},c,ex));

  return {v:SEMENTE_V,dia:hojeKey(),pedidos,cotacoes,reservas,empresas,viajantes,creditos,eventos,ocorrencias,faturas,fornecedores,negocios,campanhas,config:{}};
}

const slow=setTimeout(()=>{if(!S.loaded){S.dbState="slow";render()}},10000);
if(MODO==="demo"){
  ligarDb(demoDb());
  if(logado()){ME.name=quem();ME.ok=true;entrar()}else showLogin();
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
