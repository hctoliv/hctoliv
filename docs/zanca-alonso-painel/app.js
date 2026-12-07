(function(){
"use strict";
/* Painel Zanca Alonso Advogados (SP e RJ). Mesma base do painel Rosa França, adaptada para escritório de advocacia.
   Sem comissão da agência. Publicidade dentro do Provimento 205/2021 da OAB. */
const ESC={nome:"Zanca Alonso Advogados",curto:"Dra. Waldiane",socia:"Dra. Waldiane Zanca Alonso",oab:"OAB/SP 121.778",tel:"(11) 3284-4090",wa:"5511950547619",waTxt:"(11) 9 5054-7619",email:"contato@zancaalonsoadvogados.com.br",site:"zancaalonsoadvogados.com.br"};
const UNIDADES={SP:{nome:"São Paulo",end:"Alameda Jaú, 72 · Jardim Paulistano"},RJ:{nome:"Rio de Janeiro",end:"Rua Uruguai, 313 · Tijuca"}};
const IC={
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 leads:'<path d="M5.5 18.5l1-3.4A7 7 0 1 1 9.2 18z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
 vendas:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
 processos:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',
 prazos:'<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
 agenda:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M8 14h3"/>',
 clientes:'<circle cx="9" cy="8.5" r="3.5"/><path d="M3 19.5c.8-3.2 3.2-5 6-5s5.2 1.8 6 5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>',
 honorarios:'<path d="M12 3v18M4 7h16M6.5 7 3.5 14a3.2 3.2 0 0 0 6 0zM17.5 7l-3 7a3.2 3.2 0 0 0 6 0z"/>',
 marketing:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
 golpe:'<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M12 8.5v4.5M12 16.2h.01"/>',
 conexoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
 equipe:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const GRUPOS=[
 ["Principal",[["inicio","Visão geral"]]],
 ["Novos clientes",[["leads","Consultas"],["vendas","Da consulta ao contrato"]]],
 ["Contencioso",[["prazos","Prazos e publicações"],["agenda","Audiências e agenda"],["processos","Processos"]]],
 ["Clientes",[["clientes","Clientes"],["honorarios","Honorários"]]],
 ["Divulgação",[["marketing","Divulgação e OAB"],["golpe","Golpe do falso advogado"]]],
 ["Conta",[["conexoes","Integrações"],["equipe","Equipe e acessos"]]]];
const VIEWS=GRUPOS.flatMap(g=>g[1].map(v=>[v[0],v[1],g[0]]));

/* O caminho de um cliente novo:
   contato (site, WhatsApp, indicação) → consulta → proposta de honorários → contrato assinado → processo ou consultoria */
const ETAPAS=[["contato","Primeiro contato"],["consulta","Consulta marcada"],["consultado","Consulta feita"],["proposta","Proposta enviada"],["contrato","Contrato assinado"],["perdido","Não fechou"]];
const AREAS=["Trabalhista","Cível","Penal","Previdenciário"];
const AREA_COR={"Trabalhista":"#611333","Cível":"#9A7547","Penal":"#33405A","Previdenciário":"#4E6B55"};
const FASES=[["inicial","Inicial"],["instrucao","Instrução"],["sentenca","Sentença"],["recurso","Recurso"],["execucao","Execução"],["arquivado","Arquivado"]];
const TRIBUNAIS=["TRT-2 (SP)","TRT-1 (RJ)","TJSP","TJRJ","TRF-3","TRF-2","JEF São Paulo","JEF Rio de Janeiro","TST","STJ","Polícia Civil (inquérito)","Polícia Federal (inquérito)","INSS (administrativo)","CRPS (administrativo)"];
const POLOS=["Autor","Réu","Reclamante","Reclamada","Vítima (assistente)","Investigado","Requerente","Recorrente","Recorrido"];
const RISCO=["Provável","Possível","Remota"];
const RISCO_NIVEL={"Provável":"bad","Possível":"mid","Remota":"good"};
const PRAZO_TIPOS=["Contestação","Defesa (trabalhista)","Réplica","Manifestação","Embargos de declaração","Recurso ordinário","Apelação","Agravo de instrumento","Contrarrazões","Recurso inominado","Recurso administrativo (INSS)","Resposta à acusação","Memoriais","Cumprimento de sentença","Impugnação aos cálculos","Juntada de documentos"];
/* prazos de referência em dias úteis (CPC art. 219 e CLT art. 775); conferir sempre na intimação */
const PRAZO_DIAS={"Contestação":15,"Defesa (trabalhista)":5,"Réplica":15,"Manifestação":5,"Embargos de declaração":5,"Recurso ordinário":8,"Apelação":15,"Agravo de instrumento":15,"Contrarrazões":15,"Recurso inominado":10,"Recurso administrativo (INSS)":30,"Resposta à acusação":10,"Memoriais":5,"Cumprimento de sentença":15,"Impugnação aos cálculos":8,"Juntada de documentos":5};
const PRAZO_CORRIDOS=["Recurso administrativo (INSS)","Resposta à acusação","Memoriais"];
const COMP_TIPOS=["Audiência una","Audiência de conciliação","Audiência de instrução","Perícia","Sessão de julgamento","Depoimento na delegacia","Despacho com o juiz","Reunião com cliente","Consulta"];
const COMP_ST=["Marcado","Confirmado","Realizado","Redesignado","Cancelado"];
const MODOS=["Presencial","Virtual"];
const ORIGENS=["Site","WhatsApp","Indicação de cliente","Indicação de colega","Google","Cliente que voltou","Empresa (contrato)"];
const CANAIS=[["Google Ads","Google"],["Site (orgânico)","Site"],["LinkedIn (conteúdo)","LinkedIn"]];
const LEAD_STATUS=["Novo","Em conversa","Consulta marcada","Não atendemos"];
const URGENCIAS=["","Prazo correndo","Audiência marcada","Pessoa presa","Benefício negado","Demissão recente"];
const MOTIVOS=["Achou os honorários altos","Não tinha direito","Área que não atendemos","Conflito de interesse","Fechou com outro escritório","Desistiu de entrar com a ação","Não respondeu mais"];
const MODELOS=["Fixo","Fixo + êxito","Só êxito","Mensal (partido)"];
const PAGAMENTO=["Pix","Boleto","Transferência","Cartão de crédito"];
const RECESSO=["12-20","01-20"]; /* CPC art. 220 e CLT art. 775-A: prazos suspensos de 20/12 a 20/01 */
const PRAZO_INTERNO=2; /* o escritório protocola com 2 dias úteis de folga */
const S={leads:[],negocios:[],clientes:[],processos:[],prazos:[],publicacoes:[],compromissos:[],contratos:[],alvaras:[],campanhas:[],golpes:[],config:{},loaded:false,db:null,dbState:"loading",periodo:"90",unid:"todas",leadFiltro:"Todos",prFiltro:"abertos",procFiltro:"Todas",procFase:"ativos",agVer:"proximas",cliFiltro:"Todos",honVer:"parcelas"};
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
const faseNome=k=>(FASES.find(e=>e[0]===k)||[k,k])[1];
const minResp=l=>l.respondidoEm?Math.max(0,(new Date(l.respondidoEm)-new Date(l.criadoEm))/6e4):null;
const fmtMin=m=>m==null?"—":m<60?Math.round(m)+" min":m<1440?(m/60).toLocaleString("pt-BR",{maximumFractionDigits:1})+" h":Math.round(m/1440)+" dias";
const waLink=(tel,msg)=>{const n=String(tel||"").replace(/\D/g,"");if(!n)return "";return "https://wa.me/"+(n.length<=11?"55"+n:n)+(msg?"?text="+encodeURIComponent(msg):"")};
const primeiro=n=>String(n||"").replace(/^(Dra?\.|Sr\.|Sra\.)\s+/,"").split(" ")[0];
function toast(msg){const t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
const fmtCurto=v=>v>=1e6?"R$ "+(v/1e6).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mi":v>=1000?"R$ "+(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil":brl(v);
const areaPill=a=>'<span class="area" style="--z:'+(AREA_COR[a]||"#611333")+'">'+esc(a||"área?")+'</span>';
const unidOk=x=>S.unid==="todas"||!x||!x.unidade||x.unidade===S.unid;

/* ---------- calendário forense: dias úteis, feriados e recesso ---------- */
function pascoa(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mes=Math.floor((h+l-7*m+114)/31),dia=((h+l-7*m+114)%31)+1;return new Date(y,mes-1,dia,12)}
const _fer={};
function feriadosAno(y){
  if(_fer[y])return _fer[y];
  const f={},p=(m,d,n)=>{f[String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0")]=n};
  p(1,1,"Confraternização");p(4,21,"Tiradentes");p(5,1,"Dia do Trabalho");p(9,7,"Independência");p(10,12,"Nossa Senhora Aparecida");p(11,2,"Finados");p(11,15,"Proclamação da República");p(11,20,"Consciência Negra");p(12,8,"Dia da Justiça");p(12,25,"Natal");
  const e=pascoa(y),rel=(n,nome)=>{const d=new Date(e.getTime()+n*864e5);p(d.getMonth()+1,d.getDate(),nome)};
  rel(-48,"Carnaval");rel(-47,"Carnaval");rel(-3,"Quinta-feira Santa");rel(-2,"Sexta-feira Santa");rel(60,"Corpus Christi");
  return _fer[y]=f;
}
/* feriados locais de cada unidade */
const FER_LOCAL={SP:{"01-25":"Aniversário de São Paulo","07-09":"Revolução Constitucionalista"},RJ:{"01-20":"São Sebastião","04-23":"São Jorge"}};
const md=d=>String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const noRecesso=d=>{const k=md(d);return k>=RECESSO[0]||k<=RECESSO[1]};
function motivoNaoUtil(d,unid){d=new Date(d);const w=d.getDay();if(w===0||w===6)return "fim de semana";const k=md(d);const f=feriadosAno(d.getFullYear())[k]||(unid&&FER_LOCAL[unid]||{})[k];if(f)return f;if(noRecesso(d))return "recesso forense";return ""}
const ehUtil=(d,unid)=>!motivoNaoUtil(d,unid);
const meioDia=x=>{const d=new Date(x);d.setHours(12,0,0,0);return d};
function proxUtil(d,unid){let x=meioDia(d);do{x=new Date(x.getTime()+864e5)}while(!ehUtil(x,unid));return x}
/* prazo processual: a contagem começa no primeiro dia útil depois da publicação; dias corridos só para quem não segue o CPC/CLT */
function somaPrazo(pub,dias,unid,corridos){
  let x=meioDia(pub);
  if(corridos){x=new Date(x.getTime()+N(dias)*864e5);while(!ehUtil(x,unid))x=new Date(x.getTime()+864e5);return x}
  for(let i=0;i<N(dias);i++)x=proxUtil(x,unid);return x}
function voltaUteis(d,n,unid){let x=meioDia(d),c=0;while(c<n){x=new Date(x.getTime()-864e5);if(ehUtil(x,unid))c++}return x}
/* dias úteis daqui até a data (0 = hoje, negativo = venceu) */
function uteisAte(iso,unid){const alvo=meioDia(iso),h=meioDia(new Date());if(diaKey(alvo.toISOString())===diaKey(h.toISOString()))return 0;
  if(alvo<h){let c=0,x=h;while(x>alvo){x=new Date(x.getTime()-864e5);if(ehUtil(x,unid))c--}return Math.min(-1,c)}
  let c=0,x=h;while(x<alvo){x=new Date(x.getTime()+864e5);if(ehUtil(x,unid))c++}return c}
/* publicação no DJEN: considera-se publicada no primeiro dia útil depois da disponibilização */
const pubDe=disp=>proxUtil(disp);

/* ---------- relações ---------- */
const cliDe=id=>S.clientes.find(c=>String(c.id)===String(id));
const cliNome=id=>{const c=cliDe(id);return c?c.nome:"cliente"};
const procDe=id=>S.processos.find(p=>String(p.id)===String(id));
const procCurto=p=>p?(p.acao||"Processo")+" · "+cliNome(p.clienteId)+" x "+(p.parteContraria||"—"):"—";
const prazosDe=pid=>S.prazos.filter(z=>String(z.processoId)===String(pid));
const prazoAberto=z=>z.status==="Aberto";
const proxPrazo=pid=>prazosDe(pid).filter(prazoAberto).sort((a,b)=>String(a.fatal).localeCompare(String(b.fatal)))[0];
const compsDe=pid=>S.compromissos.filter(c=>String(c.processoId)===String(pid));
const proxComp=pid=>compsDe(pid).filter(c=>["Marcado","Confirmado"].includes(c.status)&&daysAgo(c.inicio)<.05).sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio)))[0];
const procsDe=cid=>S.processos.filter(p=>String(p.clienteId)===String(cid));
const contratosDe=cid=>S.contratos.filter(k=>String(k.clienteId)===String(cid));
const unidDe=x=>x&&x.unidade||(x&&x.processoId&&(procDe(x.processoId)||{}).unidade)||"SP";
const parcAtras=k=>(k.parcelas||[]).filter(p=>!p.pagoEm&&daysAgo(p.venc)>1);
const parcAbertas=k=>(k.parcelas||[]).filter(p=>!p.pagoEm);
const aReceberK=k=>parcAbertas(k).reduce((a,p)=>a+N(p.valor),0);
const exitoPrev=k=>N(k.exitoPct)/100*N(k.exitoBase);
/* urgência do prazo em dias úteis */
function nivelPrazo(z){if(z.status!=="Aberto")return "good";const u=uteisAte(z.fatal,unidDe(z));const ui=uteisAte(z.interno||z.fatal,unidDe(z));if(u<0)return "venc";if(u<=1||ui<=0)return "bad";if(u<=4)return "mid";return "ok"}
function rotPrazo(z){const u=uteisAte(z.fatal,unidDe(z));if(z.status!=="Aberto")return z.status==="Protocolado"?"Protocolado "+dt(z.protocoloEm):z.status;if(u<0)return "Venceu";if(u===0)return "Vence hoje";if(u===1)return "Vence amanhã útil";return "Faltam "+u+" dias úteis"}
/* conflito de interesse: a parte contrária do contato é cliente, ou o contato é parte contrária de um cliente */
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/\b(ltda|s\/?a|me|epp|eireli)\b\.?/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
const parecido=(a,b)=>{a=norm(a);b=norm(b);if(!a||!b||a.length<4||b.length<4)return false;return a===b||a.includes(b)||b.includes(a)};
function conflito(nome,contra){
  const out=[];
  if(contra){S.clientes.filter(c=>parecido(c.nome,contra)).forEach(c=>out.push("A parte contrária ("+contra+") é cliente do escritório"))}
  if(nome){S.processos.filter(p=>parecido(p.parteContraria,nome)).forEach(p=>out.push(nome+" é parte contrária em processo de "+cliNome(p.clienteId)))}
  return [...new Set(out)];
}
/* prescrição trabalhista: 2 anos depois da saída (CF art. 7º, XXIX) */
function prescricao(l){if(l.area!=="Trabalhista"||!l.dataFato)return null;const fim=addDias(l.dataFato,730);return {fim,dias:Math.floor(-daysAgo(fim))}}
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
    s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+Math.max(h,1)+'" rx="5" fill="'+(last?"var(--mauve)":"rgba(145,101,111,.32)")+'"/>';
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
function renderNav(){
  const c=curView();
  const badge={leads:S.leads.filter(l=>l.status==="Novo").length,
    prazos:S.prazos.filter(z=>z.status==="Aberto"&&unidOk(z)&&["venc","bad"].includes(nivelPrazo(z))).length+S.publicacoes.filter(p=>!p.tratada).length,
    agenda:S.compromissos.filter(x=>x.status==="Marcado"&&unidOk(x)&&daysAgo(x.inicio)<.05&&daysAgo(x.inicio)>-3).length,
    honorarios:S.contratos.filter(k=>parcAtras(k).length).length,
    golpe:S.golpes.filter(g=>g.status==="Novo").length};
  nav.innerHTML=GRUPOS.map(([g,items])=>'<div class="grp">'+esc(g)+'</div>'+items.map(([k,l])=>'<a href="#'+k+'" class="'+(k===c?"on":"")+'"'+(k===c?' aria-current="page"':"")+'>'+svg(k)+'<span>'+esc(l)+'</span>'+(badge[k]?'<span class="badge">'+badge[k]+'</span>':"")+'</a>').join("")).join("");
  const v=VIEWS.find(x=>x[0]===c);document.getElementById("crumb").innerHTML=esc(v[2])+' / <b>'+esc(v[1])+'</b>';
  document.getElementById("unid").innerHTML='<span class="ul">Unidade</span><div class="seg">'+[["todas","Todas"],["SP","SP"],["RJ","RJ"]].map(([k,l])=>'<button data-unid="'+k+'" class="'+(S.unid===k?"on":"")+'">'+l+'</button>').join("")+'</div>';
}
window.addEventListener("hashchange",()=>{document.getElementById("app").classList.remove("open");renderNav();render();window.scrollTo(0,0)});

function head(eyebrow,title,sub,actions){
  return '<div class="top"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+title+'</h1>'+(sub?'<p class="sub">'+esc(sub)+'</p>':"")+'</div><div class="controls">'+(actions||"")+'</div></div>';
}
function alertas(){
  const al=[];
  S.prazos.filter(z=>z.status==="Aberto"&&unidOk(z)).forEach(z=>{const n=nivelPrazo(z);const p=procDe(z.processoId);const u=uteisAte(z.fatal,unidDe(z));
    if(n==="venc")al.push(["bad","Prazo de "+esc(z.tipo.toLowerCase())+" ("+esc(cliNome(p&&p.clienteId))+") venceu em "+esc(dt(z.fatal))+" sem protocolo marcado.","prazos"]);
    else if(n==="bad")al.push(["bad",esc(z.tipo)+" de "+esc(cliNome(p&&p.clienteId))+(u===0?" vence hoje":" vence "+esc(dtSem(z.fatal)))+". Prazo interno já passou.","prazos"])});
  const pend=S.publicacoes.filter(p=>!p.tratada);if(pend.length)al.push(["bad",pend.length+" publicaç"+(pend.length===1?"ão":"ões")+" do diário sem leitura. Cada uma pode abrir um prazo.","prazos"]);
  S.leads.filter(l=>l.status==="Novo"&&unidOk(l)).forEach(l=>al.push([l.urgencia?"bad":"mid",esc(l.nome)+" escreveu "+esc(ago(l.criadoEm))+(l.urgencia?" com urgência ("+esc(l.urgencia.toLowerCase())+")":"")+" e ainda está sem resposta.","leads"]));
  S.leads.filter(l=>l.status!=="Não atendemos").forEach(l=>{const p=prescricao(l);if(p&&p.dias>=0&&p.dias<=90)al.push(["bad","Prescrição de "+esc(l.nome)+": a ação trabalhista precisa entrar até "+esc(dtFull(p.fim))+" ("+p.dias+" dias).","leads"])});
  S.negocios.filter(n=>n.etapa==="proposta"&&daysAgo(n.atualizadoEm)>4).forEach(n=>al.push(["mid","Proposta de "+esc(n.cliente)+" ("+brl(n.valor)+") enviada "+esc(ago(n.atualizadoEm))+" e sem resposta.","vendas"]));
  S.negocios.filter(n=>n.etapa==="consultado"&&daysAgo(n.atualizadoEm)>2).forEach(n=>al.push(["mid","Consulta de "+esc(n.cliente)+" feita "+esc(ago(n.atualizadoEm))+". Falta mandar a proposta de honorários.","vendas"]));
  const am=diaKey(proxUtil(new Date()).toISOString());
  S.compromissos.filter(x=>unidOk(x)&&x.status==="Marcado"&&[hojeKey(),am].includes(diaKey(x.inicio))&&/Audiência|Perícia|Depoimento/.test(x.tipo)).forEach(x=>{const ck=x.check||{};if(!ck.cliente)al.push(["bad",esc(x.tipo)+" de "+esc(hora(x.inicio))+" ("+esc(diaNome(diaKey(x.inicio)).split(" · ")[0].toLowerCase())+"): o cliente ainda não foi avisado.","agenda"])});
  S.compromissos.filter(x=>["Marcado","Confirmado"].includes(x.status)&&daysAgo(x.inicio)>.2).forEach(x=>al.push(["mid",esc(x.tipo)+" de "+esc(dt(x.inicio))+" não foi fechada como realizada ou redesignada.","agenda"]));
  S.contratos.forEach(k=>{const a=parcAtras(k);if(a.length)al.push(["mid",esc(cliNome(k.clienteId))+" tem "+a.length+" parcela"+(a.length===1?"":"s")+" de honorários em atraso ("+brl(a.reduce((s,p)=>s+N(p.valor),0))+").","honorarios"])});
  S.alvaras.filter(a=>!a.repassadoEm).forEach(a=>al.push([daysAgo(a.data)>5?"bad":"mid","Alvará de "+brl(a.valor)+" de "+esc(cliNome(a.clienteId))+" levantado "+esc(ago(a.data))+". Falta repassar ao cliente.","honorarios"]));
  S.processos.filter(p=>p.status==="Ativo"&&unidOk(p)&&daysAgo((p.ultimoAndamento||{}).data)>120).forEach(p=>al.push(["mid","Processo de "+esc(cliNome(p.clienteId))+" sem andamento há "+Math.floor(daysAgo(p.ultimoAndamento.data))+" dias. Vale um despacho ou pedido de impulso.","processos"]));
  S.golpes.filter(g=>g.status==="Novo").forEach(g=>al.push(["bad","Tentativa de golpe contra "+esc(g.cliente)+" ("+esc(g.canal)+"). Avisar o cliente e registrar.","golpe"]));
  return al;
}
function renderTop(){
  const al=alertas(),c=document.getElementById("sinoCnt");c.hidden=!al.length;c.textContent=al.length;
  document.getElementById("sinoPop").innerHTML='<div class="pop-h"><b>Avisos</b><span class="faint">'+al.length+' pendente'+(al.length===1?"":"s")+'</span></div>'+(al.length?'<ul>'+al.map(([n,t,v])=>'<li><a href="#'+v+'"><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+'</span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:16px">Nada pendente.</p>');
  const sel=document.getElementById("periodo");
  sel.innerHTML=[["30","Últimos 30 dias"],["90","Últimos 90 dias"],["365","Últimos 12 meses"],["tudo","Todo o histórico"]].map(([v,l])=>'<option value="'+v+'"'+(S.periodo===v?" selected":"")+'>'+l+'</option>').join("");
}
function exemploBanner(extra){
  const tem=[...S.leads,...S.negocios,...S.clientes,...S.processos].some(x=>x.exemplo);
  return tem?'<div class="banner"><b>Dados de exemplo.</b><span>'+(extra||"Clientes, processos, números CNJ e valores abaixo são fictícios. Marca, endereços, telefones, áreas de atuação e o aviso contra golpe são os reais do escritório.")+'</span></div>':"";
}
function stateMsg(){
  if(S.dbState==="none")return '<div class="banner"><b>Sem acesso aos dados.</b><span>Entre com sua conta para ver e editar as informações do painel.</span></div>';
  if(S.dbState==="slow")return '<div class="banner"><b>Demorando para carregar.</b><span>Os dados ainda não chegaram. Confira a internet e abra a página de novo.</span></div>';
  if(S.dbState==="loading")return '<div class="banner"><b>Carregando dados…</b></div>';
  return "";
}
/* aviso do recesso forense quando ele se aproxima ou está correndo */
function recessoBanner(){
  const h=new Date(),y=h.getMonth()===0?h.getFullYear()-1:h.getFullYear();
  const ini=new Date(y,11,20,12),fim=new Date(y+1,0,20,12),volta=new Date(y+1,0,21,12);
  const d=(ini-h)/864e5;
  if(h>=ini&&h<=fim)return '<div class="banner gold"><b>Recesso forense até 20 de janeiro.</b><span>Prazos suspensos (CPC art. 220 e CLT art. 775-A). A contagem volta em '+esc(dtSem(volta.toISOString()))+'. Audiências e publicações também param, salvo urgência.</span></div>';
  if(d>0&&d<=30)return '<div class="banner gold"><b>Recesso forense em '+Math.ceil(d)+' dias.</b><span>De 20/12 a 20/01 os prazos ficam suspensos e voltam a correr em '+esc(dtSem(volta.toISOString()))+'. O painel já conta os prazos com o recesso.</span></div>';
  return "";
}
function procSteps(fase){
  const lista=FASES.filter(f=>f[0]!=="arquivado");const i=lista.findIndex(f=>f[0]===fase);
  return '<div class="fases">'+lista.map(([k,l],j)=>'<span class="'+(fase==="arquivado"||j<i?"done":j===i?"now":"")+'">'+esc(l)+'</span>').join("")+'</div>';
}
const nivelChip={venc:"bad",bad:"bad",mid:"mid",ok:"neutral",good:"good"};
const prazoLinha=(z,compacto)=>{const p=procDe(z.processoId)||{};const n=nivelPrazo(z);
  return '<li class="pz '+n+'"><div class="pz-d"><b>'+esc(String(new Date(z.fatal).getDate()))+'</b><span>'+esc(MESES[new Date(z.fatal).getMonth()])+'</span></div>'
   +'<div class="pz-b"><b>'+esc(z.tipo)+'</b> '+areaPill(p.area)+'<br><span class="faint">'+esc(cliNome(p.clienteId))+' x '+esc(p.parteContraria||"—")+(compacto?"":' · '+esc(p.numero||""))+'</span>'
   +(compacto?"":'<br><span class="faint">Publicado '+esc(dtFull(z.inicio))+' · '+int(z.dias)+' dias '+(z.corridos?"corridos":"úteis")+' · interno '+esc(dt(z.interno))+' · '+esc(z.resp||"sem responsável")+'</span>')+'</div>'
   +'<span class="chip '+nivelChip[n]+'">'+esc(rotPrazo(z))+'</span></li>'};

/* ---------- visão geral ---------- */
const entradas=()=>{const e=[];S.contratos.forEach(k=>(k.parcelas||[]).forEach(p=>{if(p.pagoEm)e.push([p.pagoEm,N(p.valor),k.clienteId,"Honorários"])}));S.alvaras.forEach(a=>{if(a.honorarios)e.push([a.data,N(a.honorarios),a.clienteId,"Êxito"])});return e};
function vInicio(){
  const procs=S.processos.filter(p=>p.status==="Ativo"&&unidOk(p));
  const abertos=S.prazos.filter(z=>z.status==="Aberto"&&unidOk(z)).sort((a,b)=>String(a.fatal).localeCompare(String(b.fatal)));
  const sem5=abertos.filter(z=>uteisAte(z.fatal,unidDe(z))<=5);
  const comps=S.compromissos.filter(x=>unidOk(x)&&["Marcado","Confirmado"].includes(x.status)&&daysAgo(x.inicio)<.05&&daysAgo(x.inicio)>-7).sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio)));
  const auds=comps.filter(x=>/Audiência|Sessão|Perícia/.test(x.tipo));
  const leads=S.leads.filter(l=>inPeriod(l.criadoEm)&&unidOk(l));
  const ent=entradas().filter(e=>inPeriod(e[0]));const caixa=ent.reduce((a,e)=>a+e[1],0);
  const mesFim=new Date();mesFim.setMonth(mesFim.getMonth()+1,0);
  const aRecMes=S.contratos.flatMap(k=>parcAbertas(k)).filter(p=>new Date(p.venc)<=mesFim).reduce((a,p)=>a+N(p.valor),0);
  const al=alertas();
  const porArea={};procs.forEach(p=>{porArea[p.area]=(porArea[p.area]||0)+1});
  const porFase={};procs.forEach(p=>{const k=faseNome(p.fase);porFase[k]=(porFase[k]||0)+1});
  const vMes={};entradas().forEach(([d,v])=>{if(daysAgo(d)<0)return;const k=mesKey(d);vMes[k]=(vMes[k]||0)+v});
  const hh=new Date().getHours();
  return head("Visão geral",(hh<12?"Bom dia":hh<18?"Boa tarde":"Boa noite")+", <em>"+esc(ESC.curto)+"</em>","Prazos, audiências, consultas novas e honorários do escritório"+(S.unid==="todas"?" nas duas unidades":" de "+UNIDADES[S.unid].nome)+".")
   +stateMsg()+recessoBanner()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Prazos em 5 dias úteis",int(sem5.length),int(sem5.filter(z=>["bad","venc"].includes(nivelPrazo(z))).length)+" já passaram do prazo interno",sem5.some(z=>["bad","venc"].includes(nivelPrazo(z)))?"warn":"")
   +kpi("Audiências em 7 dias",int(auds.length),int(auds.filter(x=>(x.check||{}).cliente).length)+" com o cliente avisado")
   +kpi("Processos ativos",int(procs.length),int(procs.filter(p=>p.area==="Trabalhista").length)+" trabalhistas")
   +kpi("Consultas novas",int(leads.length),int(leads.filter(l=>l.status==="Novo").length)+" esperando resposta")
   +kpi("A receber no mês",brl(aRecMes),"parcelas de honorários até o fim do mês")
   +kpi("Recebido",brl(caixa),"honorários e êxito no período","accent")
   +'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Próximos prazos</h2><a class="btn sm" href="#prazos">Prazos e publicações</a></div>'+(abertos.length?'<ul class="pzs">'+abertos.slice(0,6).map(z=>prazoLinha(z,true)).join("")+'</ul>':'<div class="empty">Nenhum prazo aberto.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Precisa de atenção</h2><p>'+al.length+(al.length===1?" item":" itens")+'</p></div>'
   +(al.length?'<ul class="alerts">'+al.slice(0,7).map(([n,t,v])=>'<li><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span><a href="#'+v+'" style="color:inherit;text-decoration:none">'+t+'</a></span></li>').join("")+'</ul>':'<div class="empty">Tudo em dia.</div>')
   +'</section></div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Agenda da semana</h2><a class="btn sm" href="#agenda">Audiências e agenda</a></div>'+(comps.length?'<ul class="agmini">'+comps.slice(0,6).map(x=>{const p=procDe(x.processoId);return '<li><span class="hr">'+esc(diaNome(diaKey(x.inicio)).split(" · ")[0])+'<b>'+hora(x.inicio)+'</b></span><span><b>'+esc(x.tipo)+'</b><br><span class="faint">'+esc(p?cliNome(p.clienteId)+" x "+p.parteContraria:(x.com||""))+' · '+esc(x.modo==="Virtual"?"virtual":x.local||"")+'</span></span><span class="chip '+(x.status==="Confirmado"?"good":"mid")+'">'+esc(x.status)+'</span></li>'}).join("")+'</ul>':'<div class="empty">Semana sem compromissos marcados.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Processos por área</h2><p>ativos</p></div>'+barras(AREAS.map(a=>[a,porArea[a]||0,AREA_COR[a]]))+'<div style="height:14px"></div>'+barras(FASES.filter(f=>f[0]!=="arquivado").map(([k,l])=>[l,porFase[l]||0]),null,"gold")+'</section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Consultas por área</h2><p>no período</p></div>'+barChart(AREAS.map(a=>({l:a==="Previdenciário"?"Previd.":a,v:leads.filter(l=>l.area===a).length})),int,true)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Recebido por mês</h2><p>honorários e êxito</p></div>'+barChart(Object.keys(vMes).sort().slice(-6).map(k=>({l:mesNome(k),v:vMes[k]})),fmtCurto)+'</section>'
   +'</div>';
}

/* ---------- consultas (contatos novos) ---------- */
function vLeads(){
  const filtros=["Todos",...LEAD_STATUS];
  const base=S.leads.filter(unidOk);
  let ls=base.slice().sort((a,b)=>(b.urgencia&&b.status==="Novo"?1:0)-(a.urgencia&&a.status==="Novo"?1:0)||String(b.criadoEm).localeCompare(String(a.criadoEm)));
  if(S.leadFiltro!=="Todos")ls=ls.filter(l=>l.status===S.leadFiltro);
  const cont=k=>k==="Todos"?base.length:base.filter(l=>l.status===k).length;
  const per=base.filter(l=>inPeriod(l.criadoEm));const rs=per.map(minResp).filter(x=>x!=null);const med=media(rs);const r60=rs.filter(x=>x<=60).length;
  const pj=per.filter(l=>l.tipo==="Empresa").length;
  return head("Consultas","Quem procurou o escritório","Cada pedido do site, do WhatsApp e das indicações, com a área, a parte contrária e a urgência. O painel já confere conflito de interesse e prescrição antes da consulta.",'<button class="btn pri" data-act="novoLead">Adicionar contato</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Contatos no período",int(per.length),int(per.filter(l=>l.status==="Novo").length)+" esperando resposta")+kpi("Tempo médio de resposta",fmtMin(med),"da mensagem até o primeiro retorno")+kpi("Respondidos em 1 hora",rs.length?pct(r60/rs.length,0):"—","quem tem prazo correndo não espera")+kpi("Empresas",per.length?pct(pj/per.length,0):"—","contatos de pessoa jurídica")+kpi("Viraram consulta",per.length?pct(per.filter(l=>l.status==="Consulta marcada").length/per.length,0):"—","dos contatos do período","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Por área</h2><p>no período</p></div>'+barras(AREAS.map(a=>[a,per.filter(l=>l.area===a).length,AREA_COR[a]]))+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>De onde vieram</h2><p>no período</p></div>'+barras(Object.entries(per.reduce((m,l)=>{const k=l.origem||"—";m[k]=(m[k]||0)+1;return m},{})).sort((a,b)=>b[1]-a[1]),null,"gold")+'<p class="faint">Indicações de clientes e colegas: '+per.filter(l=>/Indicação/.test(l.origem||"")).length+' contatos. Site e Google: '+per.filter(l=>["Site","Google"].includes(l.origem)).length+', de quem procura pela área sem conhecer o escritório.</p></section></div>'
   +'<div class="chips-filter">'+filtros.map(f=>'<button data-act="filtroLead" data-v="'+esc(f)+'" class="'+(S.leadFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(l=>{
      const st=l.status==="Novo"?"bad":l.status==="Consulta marcada"?"good":l.status==="Não atendemos"?"neutral":"mid";
      const cf=conflito(l.nome,l.parteContraria);const pr=prescricao(l);
      const msg="Olá, "+primeiro(l.nome)+". Aqui é do escritório Zanca Alonso Advogados. Recebemos sua mensagem"+(l.assunto?" sobre "+l.assunto.toLowerCase():"")+". Para entender o seu caso, o primeiro passo é uma consulta com um dos nossos advogados, "+(l.unidade==="RJ"?"na nossa unidade da Tijuca":"no escritório do Jardim Paulistano")+" ou por vídeo. Qual dia e horário ficam melhores?";
      return '<article class="lead"><div><div class="who"><b>'+esc(l.nome)+'</b><span class="chip '+st+'">'+esc(l.status)+'</span>'+(l.tipo==="Empresa"?'<span class="tag">empresa</span>':"")+(l.urgencia?'<span class="chip bad">'+esc(l.urgencia)+'</span>':"")+'</div>'
       +'<div class="ficha" style="margin:8px 0 6px">'+areaPill(l.area)+[l.assunto,l.parteContraria?"contra: "+l.parteContraria:"",l.unidade?UNIDADES[l.unidade].nome:""].filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join("")
       +(cf.length?'<span class="no">Conflito de interesse</span>':l.parteContraria?'<span class="ok">Sem conflito</span>':"")+'</div>'
       +'<div class="faint">'+esc(l.telefone)+' · veio de <b>'+esc(l.origem||"—")+'</b> · '+esc(ago(l.criadoEm))+(minResp(l)!=null?' · respondido em '+fmtMin(minResp(l)):"")+'</div>'
       +(cf.length?'<div class="warnbox"><b>Antes de marcar:</b> '+cf.map(esc).join(". ")+'. Confirme com a Dra. Waldiane se o escritório pode atender.</div>':"")
       +(pr?'<div class="warnbox '+(pr.dias<=90?"":"soft")+'"><b>Prescrição:</b> saiu da empresa em '+esc(dtFull(l.dataFato))+'. A ação precisa ser distribuída até '+esc(dtFull(pr.fim))+(pr.dias<0?" (já passou)":" ("+pr.dias+" dias)")+'.</div>':"")
       +'</div>'
       +'<div class="acts"><select data-act="statusLead" data-id="'+esc(l.id)+'" aria-label="Situação do contato">'+LEAD_STATUS.map(s=>'<option'+(s===l.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
       +(l.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(l.telefone,msg))+'" data-act="respondeuLead" data-id="'+esc(l.id)+'">WhatsApp</a>':"")
       +(l.status!=="Consulta marcada"&&l.status!=="Não atendemos"?'<button class="btn sm pri" data-act="leadParaNegocio" data-id="'+esc(l.id)+'">Marcar consulta</button>':"")+'</div>'
       +(l.msg?'<div class="ia"><b>A mensagem:</b> '+esc(l.msg)+'</div>':"")+'</article>'}).join("")+'</div>'
     :'<div class="empty">Nenhum contato aqui. Quando o formulário do site e o WhatsApp estiverem ligados, cada pedido novo aparece nesta lista sozinho.</div>')
   +'<section class="panel"><div class="panel-h"><h2>O que pode ir na resposta</h2><p>Código de Ética e Provimento 205/2021</p></div><ul class="wlist"><li><span>Pode: marcar a consulta, dizer onde e como ela acontece, pedir documentos.</span><b class="good-t">Sim</b></li><li><span>Não pode: prometer resultado, dizer que “a causa está ganha” ou dar valor de indenização.</span><b class="bad-t">Não</b></li><li><span>Valor de honorários vai na proposta, depois da consulta, nunca como chamariz.</span><b class="mid-t">Na proposta</b></li></ul></section>';
}

/* ---------- funil: da consulta ao contrato ---------- */
function vVendas(){
  const negs=S.negocios.filter(unidOk);
  const cols=ETAPAS.map(([k,l])=>{const it=negs.filter(n=>n.etapa===k&&(!["contrato","perdido"].includes(k)||daysAgo(n.atualizadoEm)<=45)).sort((a,b)=>String(b.atualizadoEm).localeCompare(String(a.atualizadoEm))).slice(0,6);return {k,l,it,tot:it.reduce((a,n)=>a+N(n.valor),0)}});
  const aberto=negs.filter(n=>!["contrato","perdido"].includes(n.etapa));
  const fech=negs.filter(n=>n.etapa==="contrato"&&inPeriod(n.fechadoEm));
  const ciclo=media(fech.map(n=>diasEntre(n.criadoEm,n.fechadoEm)).filter(x=>x!=null));
  const cons=negs.filter(n=>n.consultou&&inPeriod(n.atualizadoEm));const conv=cons.filter(n=>n.etapa==="contrato").length;
  return head("Da consulta ao contrato","Novos clientes","Contato, consulta, proposta de honorários e contrato assinado. Arraste o cartão entre as colunas ou mude a etapa nele.",'<button class="btn pri" data-act="novoNegocio">Novo cliente em potencial</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Em andamento",int(aberto.length),brl(aberto.reduce((a,n)=>a+N(n.valor),0))+" em propostas")+kpi("Consultas marcadas",int(cols[1].it.length),"próximas consultas")+kpi("Consulta que vira contrato",cons.length?pct(conv/cons.length,0):"—",conv+" de "+cons.length+" consultas no período")+kpi("Tempo até fechar",ciclo!=null?Math.round(ciclo)+" dias":"—","do contato ao contrato")+kpi("Contratos no período",int(fech.length),brl(fech.reduce((a,n)=>a+N(n.valor),0))+" em honorários fixos","accent")+'</div>'
   +'<div class="board">'+cols.map(c=>'<div class="col" data-col="'+c.k+'"><div class="col-h"><b>'+esc(c.l)+' · '+c.it.length+'</b><span class="num">'+(c.tot?fmtCurto(c.tot):"")+'</span></div>'
     +(c.it.length?c.it.map(n=>{const temCli=S.clientes.some(x=>x.negocioId===n.id);return '<div class="card" draggable="true" data-neg="'+esc(n.id)+'" title="Toque para editar"><span class="t">'+esc(n.cliente)+'</span><span class="carro">'+esc(n.assunto||"assunto a definir")+'</span>'
       +'<span style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">'+areaPill(n.area)+(n.modelo?'<span class="faint">'+esc(n.modelo)+(N(n.exitoPct)?" "+int(n.exitoPct)+"%":"")+'</span>':"")+'</span>'
       +'<div class="meta"><b class="num">'+(N(n.valor)?brl(n.valor):n.modelo==="Só êxito"?"só êxito":"sem valor")+'</b><span class="tag">'+esc(n.origem||"—")+'</span></div>'
       +(n.etapa==="consulta"&&n.consultaEm?'<span class="chip mid" style="align-self:flex-start">consulta '+esc(dt(n.consultaEm))+' às '+hora(n.consultaEm)+'</span>':"")
       +(n.etapa==="perdido"&&n.motivoPerda?'<span class="chip bad" style="align-self:flex-start">'+esc(n.motivoPerda)+'</span>':"")
       +'<div class="meta"><span class="faint">'+(n.etapa==="contrato"?"assinou "+esc(dt(n.fechadoEm)):"mexido "+esc(ago(n.atualizadoEm)))+'</span>'
       +'<select data-act="etapaNeg" data-id="'+esc(n.id)+'" aria-label="Mudar etapa">'+ETAPAS.map(([k,l])=>'<option value="'+k+'"'+(k===n.etapa?" selected":"")+'>'+l+'</option>').join("")+'</select></div>'
       +(n.etapa==="consultado"&&n.telefone?'<a class="btn sm st" target="_blank" rel="noopener" data-act="enviouProposta" data-id="'+esc(n.id)+'" href="'+esc(waLink(n.telefone,"Olá, "+primeiro(n.cliente)+". Conforme conversamos na consulta, segue a proposta de honorários do escritório Zanca Alonso Advogados para "+(n.assunto||"o seu caso").toLowerCase()+": "+propostaTxt(n)+". O contrato é assinado digitalmente. Ficamos à disposição para qualquer dúvida."))+'">Mandar proposta</a>':"")
       +(n.etapa==="contrato"&&!temCli?'<button class="btn sm pri" data-act="abrirCliente" data-id="'+esc(n.id)+'">Cadastrar cliente</button>':"")
       +(n.etapa==="contrato"&&temCli?'<a class="btn sm" href="#clientes">Ver cliente</a>':"")+'</div>'}).join(""):'<p class="faint" style="padding:4px">Vazio</p>')
     +'</div>').join("")+'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Como os honorários são cobrados</h2><p>referência para a proposta</p></div><ul class="wlist">'
   +[["Fixo","valor fechado, à vista ou em parcelas","consultoria, contratos, defesa criminal"],["Fixo + êxito","entrada menor e percentual do que o cliente receber","cível e trabalhista do empregado"],["Só êxito","percentual do resultado, sem entrada","trabalhista e previdenciário, em casos escolhidos"],["Mensal (partido)","valor mensal para a carteira inteira da empresa","empresas com vários processos trabalhistas"]].map(([l,h,q])=>'<li><span><b>'+esc(l)+'</b><br><span class="faint">'+esc(h)+'</span></span><span class="faint" style="text-align:right">'+esc(q)+'</span></li>').join("")+'</ul><p class="faint">Os valores seguem a tabela da OAB/SP e da OAB/RJ como piso. O painel não mostra preço em anúncio nem no site.</p></section>'
   +(()=>{const ps=negs.filter(n=>n.etapa==="perdido"&&inPeriod(n.atualizadoEm));if(!ps.length)return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2></div><div class="empty">Ninguém perdido no período.</div></section>';const m={};ps.forEach(n=>{const k=n.motivoPerda||"Sem motivo anotado";m[k]=(m[k]||0)+1});
      return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2><p>'+ps.length+' contato'+(ps.length===1?"":"s")+'</p></div>'+barras(Object.entries(m).sort((a,b)=>b[1]-a[1]),null,"bad")+'<p class="faint">“Não tinha direito” também é resultado: a consulta evitou uma ação sem chance e o cliente sai bem atendido.</p></section>'})()
   +'</div>';
}
const propostaTxt=n=>{const v=N(n.valor),e=N(n.exitoPct);if(n.modelo==="Só êxito")return int(e)+"% sobre o valor que você receber, sem entrada";if(n.modelo==="Fixo + êxito")return brl(v)+" de entrada, em até "+(n.parcelas||3)+" vezes, mais "+int(e)+"% sobre o valor que você receber";if(n.modelo==="Mensal (partido)")return brl(v)+" por mês, cobrindo todos os processos da carteira";return brl(v)+", em até "+(n.parcelas||3)+" vezes"};

/* ---------- prazos e publicações ---------- */
function vPrazos(){
  const base=S.prazos.filter(unidOk).sort((a,b)=>String(a.fatal).localeCompare(String(b.fatal)));
  const abertos=base.filter(prazoAberto);
  const filtro={abertos:abertos,semana:abertos.filter(z=>uteisAte(z.fatal,unidDe(z))<=5),feitos:base.filter(z=>z.status!=="Aberto"&&inPeriod(z.protocoloEm||z.fatal)).reverse()}[S.prFiltro]||abertos;
  const pubs=S.publicacoes.filter(p=>!p.tratada).sort((a,b)=>String(b.data).localeCompare(String(a.data)));
  const feitos=base.filter(z=>z.status==="Protocolado"&&inPeriod(z.protocoloEm));
  const antes=feitos.filter(z=>z.interno&&diaKey(z.protocoloEm)<=diaKey(z.interno)).length;
  const porResp={};abertos.forEach(z=>{const k=z.resp||"Sem responsável";porResp[k]=(porResp[k]||0)+1});
  const hj=dIn(new Date().toISOString());
  return head("Prazos e publicações","Nenhum prazo perdido","Cada publicação do diário vira um prazo com a data fatal em dias úteis, já descontando fins de semana, feriados e o recesso de 20/12 a 20/01. O prazo interno fica "+PRAZO_INTERNO+" dias úteis antes.",'<button class="btn pri" data-act="novoPrazo">Lançar prazo</button>')
   +stateMsg()+recessoBanner()+exemploBanner()
   +'<div class="kpis">'+kpi("Prazos abertos",int(abertos.length),int(abertos.filter(z=>uteisAte(z.fatal,unidDe(z))<=5).length)+" vencem em 5 dias úteis")+kpi("Vencem hoje ou amanhã",int(abertos.filter(z=>uteisAte(z.fatal,unidDe(z))<=1).length),"dias úteis",abertos.some(z=>uteisAte(z.fatal,unidDe(z))<=1)?"warn":"")+kpi("Publicações sem leitura",int(pubs.length),"do DJEN e do DEJT")+kpi("Protocolados no prazo interno",feitos.length?pct(antes/feitos.length,0):"—",antes+" de "+feitos.length+" no período")+kpi("Perdidos",int(base.filter(z=>z.status==="Aberto"&&nivelPrazo(z)==="venc").length),"prazos vencidos sem protocolo","accent")+'</div>'
   +'<div class="grid2 g64">'
   +'<section class="panel"><div class="panel-h"><h2>Publicações para ler</h2><p>'+pubs.length+' sem leitura</p></div>'
   +(pubs.length?'<ul class="pubs">'+pubs.map(p=>{const pr=procDe(p.processoId);return '<li><div class="pub-h"><span class="tag">'+esc(p.diario)+'</span><span class="faint">disponibilizada '+esc(dtFull(p.data))+' · publicada '+esc(dtFull(pubDe(p.data).toISOString()))+'</span></div><b>'+esc(pr?cliNome(pr.clienteId)+" x "+pr.parteContraria:p.numero)+'</b><span class="faint cnj">'+esc(pr?pr.numero:p.numero)+'</span><p>'+esc(p.texto)+'</p><div class="acts"><button class="btn sm pri" data-act="pubPrazo" data-id="'+esc(p.id)+'">Abrir prazo</button><button class="btn sm" data-act="pubLida" data-id="'+esc(p.id)+'">Só ciência</button></div></li>'}).join("")+'</ul>':'<div class="empty">Tudo lido. As publicações novas chegam sozinhas quando o DJEN estiver ligado.</div>')+'</section>'
   +'<section class="panel calc"><div class="panel-h"><h2>Calculadora de prazo</h2><p>dias úteis, com feriados e recesso</p></div>'
   +'<label class="lf">Disponibilizada no diário em<input type="date" id="cDisp" value="'+hj+'"></label>'
   +'<div class="row2"><label class="lf">Prazo<select id="cTipo">'+PRAZO_TIPOS.map(t=>'<option'+(t==="Contestação"?" selected":"")+'>'+esc(t)+'</option>').join("")+'</select></label><label class="lf">Dias<input type="number" id="cDias" value="15" min="1" inputmode="numeric"></label></div>'
   +'<div class="row2"><label class="lf">Unidade<select id="cUnid"><option value="SP">São Paulo</option><option value="RJ">Rio de Janeiro</option></select></label><label class="lf">Contagem<select id="cCorr"><option value="">Dias úteis</option><option value="1">Dias corridos</option></select></label></div>'
   +'<div id="cOut" class="calc-out"></div></section>'
   +'</div>'
   +'<div class="chips-filter">'+[["abertos","Abertos"],["semana","Próximos 5 dias úteis"],["feitos","Protocolados"]].map(([k,l])=>'<button data-act="filtroPrazo" data-v="'+k+'" class="'+(S.prFiltro===k?"on":"")+'">'+l+'</button>').join("")+'</div>'
   +(filtro.length?'<div class="pzlist">'+filtro.map(z=>{const p=procDe(z.processoId)||{};const n=nivelPrazo(z);
      return '<article class="pzc '+n+'"><div class="pz-d"><b>'+new Date(z.fatal).getDate()+'</b><span>'+MESES[new Date(z.fatal).getMonth()]+'</span><small>'+SEMANA[new Date(z.fatal).getDay()]+'</small></div>'
       +'<div class="pzc-b"><div class="who"><b>'+esc(z.tipo)+'</b>'+areaPill(p.area)+'<span class="chip '+nivelChip[n]+'">'+esc(rotPrazo(z))+'</span></div>'
       +'<div>'+esc(cliNome(p.clienteId))+' <span class="faint">x</span> '+esc(p.parteContraria||"—")+'</div>'
       +'<div class="faint cnj">'+esc(p.numero||"")+' · '+esc(p.tribunal||"")+'</div>'
       +'<div class="ficha"><span>publicado '+esc(dtFull(z.inicio))+'</span><span>'+int(z.dias)+' dias '+(z.corridos?"corridos":"úteis")+'</span><span>interno '+esc(dtSem(z.interno))+'</span><span>'+esc(z.resp||"sem responsável")+'</span>'+(z.unidade||p.unidade?'<span>'+esc(UNIDADES[unidDe(z)].nome)+'</span>':"")+'</div>'
       +(z.obs?'<div class="evo">'+esc(z.obs)+'</div>':"")+'</div>'
       +'<div class="acts">'+(z.status==="Aberto"?'<button class="btn sm pri" data-act="protocolar" data-id="'+esc(z.id)+'">Protocolado</button>':"")+'<button class="btn sm" data-act="editarPrazo" data-id="'+esc(z.id)+'">Editar</button></div></article>'}).join("")+'</div>':'<div class="empty">Nada nesta lista.</div>')
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Carga por pessoa</h2><p>prazos abertos</p></div>'+barras(Object.entries(porResp).sort((a,b)=>b[1]-a[1]))+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Como o painel conta</h2></div><ul class="wlist"><li><span>Publicação: primeiro dia útil depois da disponibilização no diário</span><b>DJEN</b></li><li><span>Contagem em dias úteis, começando no dia útil seguinte</span><b>CPC 219 · CLT 775</b></li><li><span>Recesso de 20/12 a 20/01 suspende os prazos</span><b>CPC 220</b></li><li><span>Feriados nacionais, Carnaval, Semana Santa, Corpus Christi, 8/12 e os locais de SP e RJ</span><b>calendário</b></li><li><span>Penal e INSS em dias corridos, prorrogando para o dia útil</span><b>CPP 798</b></li></ul><p class="faint">Suspensões avulsas do tribunal (queda do sistema, ponto facultativo) entram à mão em “Editar”.</p></section></div>';
}
function calcPrazo(){
  const o=document.getElementById("cOut");if(!o)return;
  const v=document.getElementById("cDisp").value;if(!v){o.innerHTML="";return}
  const disp=new Date(v+"T12:00:00"),dias=N(document.getElementById("cDias").value),un=document.getElementById("cUnid").value,cor=!!document.getElementById("cCorr").value;
  const pub=pubDe(disp),fat=somaPrazo(pub,dias,un,cor),intn=voltaUteis(fat,PRAZO_INTERNO,un);
  const pul=[];let x=meioDia(pub);while(x<fat){x=new Date(x.getTime()+864e5);const m=motivoNaoUtil(x,un);if(m&&m!=="fim de semana")pul.push(dt(x.toISOString())+" ("+m+")")}
  const rec=pul.filter(p=>p.includes("recesso")).length;const outros=pul.filter(p=>!p.includes("recesso"));
  o.innerHTML='<div class="calc-r"><span>Publicação</span><b>'+esc(dtSem(pub.toISOString()))+'</b></div><div class="calc-r"><span>Começa a contar</span><b>'+esc(dtSem(cor?addDias(pub.toISOString(),1):proxUtil(pub,un).toISOString()))+'</b></div><div class="calc-r big"><span>Data fatal</span><b>'+esc(dtSem(fat.toISOString()))+'</b></div><div class="calc-r"><span>Prazo interno</span><b>'+esc(dtSem(intn.toISOString()))+'</b></div>'
   +(rec||outros.length?'<p class="faint">Pulou '+(rec?rec+" dias de recesso":"")+(rec&&outros.length?" e ":"")+(outros.length?outros.slice(0,4).join(", "):"")+'.</p>':"");
}
main.addEventListener("input",e=>{if(e.target.closest(".calc")){if(e.target.id==="cTipo"){document.getElementById("cDias").value=PRAZO_DIAS[e.target.value]||15;document.getElementById("cCorr").value=PRAZO_CORRIDOS.includes(e.target.value)?"1":""}calcPrazo()}});
main.addEventListener("change",e=>{if(e.target.closest(".calc")){if(e.target.id==="cTipo"){document.getElementById("cDias").value=PRAZO_DIAS[e.target.value]||15;document.getElementById("cCorr").value=PRAZO_CORRIDOS.includes(e.target.value)?"1":""}calcPrazo()}});

/* ---------- audiências e agenda ---------- */
const CHECK={cliente:"Cliente avisado",testemunhas:"Testemunhas confirmadas",preposto:"Preposto e carta",docs:"Documentos e cálculos",link:"Link ou sala conferidos"};
function checkDe(x){const p=procDe(x.processoId)||{};const k=["cliente","docs"];if(/Audiência/.test(x.tipo))k.push("testemunhas");if(/Audiência/.test(x.tipo)&&p.polo==="Reclamada")k.push("preposto");if(x.modo==="Virtual")k.push("link");return k}
function vAgenda(){
  const base=S.compromissos.filter(unidOk).sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio)));
  const prox=base.filter(x=>["Marcado","Confirmado"].includes(x.status)&&daysAgo(x.inicio)<.05);
  const lista=S.agVer==="proximas"?prox:base.filter(x=>daysAgo(x.inicio)>=0&&inPeriod(x.inicio)).reverse();
  const dias=[];let d=meioDia(new Date());for(let i=0;dias.length<7&&i<20;i++){if(d.getDay()!==0&&d.getDay()!==6)dias.push(diaKey(d.toISOString()));d=new Date(d.getTime()+864e5)}
  const grp={};lista.slice(0,40).forEach(x=>{const k=diaKey(x.inicio);(grp[k]=grp[k]||[]).push(x)});
  const auds=prox.filter(x=>/Audiência|Sessão|Perícia|Depoimento/.test(x.tipo));
  const pron=auds.filter(x=>checkDe(x).every(k=>(x.check||{})[k])).length;
  return head("Audiências e agenda","A semana do escritório","Audiências, perícias, sessões e reuniões de SP e RJ. Cada audiência tem a lista do que precisa estar pronto: cliente avisado, testemunhas, preposto, documentos e o link da sala virtual.",'<button class="btn pri" data-act="novoComp">Marcar compromisso</button>')
   +stateMsg()+recessoBanner()+exemploBanner()
   +'<div class="kpis">'+kpi("Próximas audiências",int(auds.length),int(auds.filter(x=>x.modo==="Virtual").length)+" virtuais")+kpi("Prontas",auds.length?pct(pron/auds.length,0):"—",pron+" com tudo conferido")+kpi("Em 7 dias úteis",int(prox.filter(x=>dias.includes(diaKey(x.inicio))).length),"compromissos")+kpi("Redesignadas",int(base.filter(x=>x.status==="Redesignado"&&inPeriod(x.inicio)).length),"no período","accent")+'</div>'
   +'<section class="panel"><div class="semana">'+dias.map(k=>{const it=prox.filter(x=>diaKey(x.inicio)===k);const m=motivoNaoUtil(keyDate(k));return '<div class="dia'+(k===hojeKey()?" hoje":"")+(m?" off":"")+'"><span class="dn">'+esc(SEMANA[keyDate(k).getDay()])+' <b>'+keyDate(k).getDate()+'</b></span>'+(m?'<span class="aviso">'+esc(m)+'</span>':'<span class="q">'+(it.length?it.length+" compromisso"+(it.length===1?"":"s"):"livre")+'</span>'+it.slice(0,3).map(x=>'<span class="mini-ev" style="--z:'+(AREA_COR[(procDe(x.processoId)||{}).area]||"#9A7547")+'">'+hora(x.inicio)+" "+esc(x.tipo.replace("Audiência de ","Aud. ").replace("Audiência ","Aud. "))+'</span>').join(""))+'</div>'}).join("")+'</div></section>'
   +'<div class="chips-filter">'+[["proximas","Próximos"],["passadas","Já aconteceram"]].map(([k,l])=>'<button data-act="agVer" data-v="'+k+'" class="'+(S.agVer===k?"on":"")+'">'+l+'</button>').join("")+'</div>'
   +(Object.keys(grp).length?Object.keys(grp).sort(S.agVer==="proximas"?undefined:(a,b)=>b.localeCompare(a)).map(k=>'<div class="ag-dia"><h3><b>'+esc(diaNome(k))+'</b></h3>'+grp[k].map(x=>{const p=procDe(x.processoId);const ks=checkDe(x);const ck=x.check||{};const ok=ks.filter(c=>ck[c]).length;const c=x.clienteId?cliDe(x.clienteId):p?cliDe(p.clienteId):null;
       const msg=c&&p?"Olá, "+primeiro(c.contato||c.nome)+". Lembrete do escritório Zanca Alonso: a "+x.tipo.toLowerCase()+" do seu processo contra "+p.parteContraria+" está marcada para "+dtSem(x.inicio)+", às "+hora(x.inicio)+(x.modo==="Virtual"?", por vídeo. Enviaremos o link um dia antes":", em "+(x.local||"local a confirmar")+". Chegue 30 minutos antes, com documento com foto")+". Qualquer dúvida, estamos à disposição.":"";
       return '<article class="sess" style="--c:'+(p?AREA_COR[p.area]:"#9A7547")+'"><div class="hr">'+hora(x.inicio)+'<small>'+esc(x.modo||"")+'</small></div><div class="bd"><div class="who"><b>'+esc(x.tipo)+'</b><span class="chip '+(x.status==="Confirmado"?"good":x.status==="Realizado"?"neutral":x.status==="Redesignado"?"mid":x.status==="Cancelado"?"neutral":"mid")+'">'+esc(x.status)+'</span>'+(p?areaPill(p.area):"")+'</div>'
        +'<div>'+(p?esc(cliNome(p.clienteId))+' <span class="faint">x</span> '+esc(p.parteContraria):esc(x.com||(c?c.nome:"")))+'</div>'
        +'<div class="faint">'+[p?'<span class="cnj">'+esc(p.numero)+'</span>':"",p?esc(p.vara||p.tribunal):"",esc(x.local||""),esc(x.resp||"")].filter(Boolean).join(" · ")+'</div>'
        +(["Marcado","Confirmado"].includes(x.status)&&/Audiência|Perícia|Sessão|Depoimento/.test(x.tipo)?'<div class="checks">'+ks.map(k=>'<label class="ck'+(ck[k]?" ok":"")+'"><input type="checkbox" data-act="ckComp" data-id="'+esc(x.id)+'" data-k="'+k+'"'+(ck[k]?" checked":"")+'>'+esc(CHECK[k])+'</label>').join("")+'<span class="faint">'+ok+' de '+ks.length+'</span></div>':"")
        +(x.obs?'<div class="evo">'+esc(x.obs)+'</div>':"")+'</div>'
        +'<div class="acts">'+(msg&&c.telefone&&["Marcado","Confirmado"].includes(x.status)?'<a class="btn sm wa" target="_blank" rel="noopener" data-act="avisouCli" data-id="'+esc(x.id)+'" href="'+esc(waLink(c.telefone,msg))+'">Avisar cliente</a>':"")+(["Marcado","Confirmado"].includes(x.status)?'<button class="btn sm pri" data-act="fecharComp" data-id="'+esc(x.id)+'">Como foi</button>':"")+'<button class="btn sm" data-act="editarComp" data-id="'+esc(x.id)+'">Editar</button></div></article>'}).join("")+'</div>').join(""):'<div class="empty">Nada marcado.</div>');
}

/* ---------- processos ---------- */
function vProcessos(){
  const ar=["Todas",...AREAS];
  let ps=S.processos.filter(unidOk);
  const ativos=ps.filter(p=>p.status==="Ativo");
  if(S.procFiltro!=="Todas")ps=ps.filter(p=>p.area===S.procFiltro);
  ps=S.procFase==="ativos"?ps.filter(p=>p.status==="Ativo"):ps.filter(p=>p.status!=="Ativo");
  ps.sort((a,b)=>{const pa=proxPrazo(a.id),pb=proxPrazo(b.id);return String(pa?pa.fatal:"9").localeCompare(String(pb?pb.fatal:"9"))});
  const def=ativos.filter(p=>["Reclamada","Réu"].includes(p.polo));
  const prov=def.filter(p=>p.risco==="Provável").reduce((a,p)=>a+N(p.valorCausa),0);
  return head("Processos","A carteira do escritório","Cada processo com as partes, o número, a vara, a fase, o último andamento, o próximo prazo e a próxima audiência. Para as empresas, o risco de cada ação ajuda a provisionar.",'<button class="btn pri" data-act="novoProc">Cadastrar processo</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Ativos",int(ativos.length),int(ativos.filter(p=>p.unidade==="RJ").length)+" no RJ e "+int(ativos.filter(p=>p.unidade!=="RJ").length)+" em SP")+kpi("Defesa de empresas",int(def.length),"processos em que o cliente é réu")+kpi("Risco provável",fmtCurto(prov),"valor das causas com perda provável")+kpi("Sem andamento há 120 dias",int(ativos.filter(p=>daysAgo((p.ultimoAndamento||{}).data)>120).length),"pedir impulso")+kpi("Encerrados no período",int(S.processos.filter(p=>p.status!=="Ativo"&&inPeriod(p.encerradoEm)).length),"arquivados ou com acordo","accent")+'</div>'
   +'<div class="chips-filter">'+ar.map(a=>'<button data-act="filtroProc" data-v="'+esc(a)+'" class="'+(S.procFiltro===a?"on":"")+'">'+esc(a)+'</button>').join("")+'<span class="sep"></span>'+[["ativos","Ativos"],["encerrados","Encerrados"]].map(([k,l])=>'<button data-act="faseProc" data-v="'+k+'" class="'+(S.procFase===k?"on":"")+'">'+l+'</button>').join("")+'</div>'
   +(ps.length?'<div class="procs">'+ps.map(p=>{const z=proxPrazo(p.id),c=proxComp(p.id),cli=cliDe(p.clienteId)||{};const ua=p.ultimoAndamento||{};
      const msg="Olá, "+primeiro(cli.contato||cli.nome)+". Atualização do seu processo contra "+p.parteContraria+": "+(p.resumoCliente||ua.texto||"sem novidade desde o último contato")+"."+(c?" Próximo passo: "+c.tipo.toLowerCase()+" em "+dtSem(c.inicio)+".":"")+" Qualquer dúvida, estamos à disposição. Escritório Zanca Alonso Advogados.";
      return '<article class="proc"><div class="proc-h"><div><div class="who"><b>'+esc(cli.nome||"cliente")+'</b><span class="faint">'+esc(p.polo||"")+'</span><span class="faint">x</span><b>'+esc(p.parteContraria)+'</b></div>'
       +'<div class="faint"><span class="cnj">'+esc(p.numero)+'</span> · '+esc(p.acao||"")+' · '+esc(p.vara||"")+' · '+esc(p.tribunal||"")+'</div></div>'
       +'<div class="tags">'+areaPill(p.area)+'<span class="tag">'+esc(p.unidade||"SP")+'</span>'+(p.risco&&["Reclamada","Réu"].includes(p.polo)?'<span class="chip '+RISCO_NIVEL[p.risco]+'">risco '+esc(p.risco.toLowerCase())+'</span>':"")+'</div></div>'
       +procSteps(p.fase)
       +'<div class="proc-g"><div class="cx"><span class="l">Último andamento · '+esc(dt(ua.data))+'</span><span>'+esc(ua.texto||"—")+'</span></div>'
       +'<div class="cx"><span class="l">Próximo prazo</span>'+(z?'<span><b>'+esc(z.tipo)+'</b> · '+esc(dtSem(z.fatal))+'</span><span class="chip '+nivelChip[nivelPrazo(z)]+'" style="align-self:flex-start">'+esc(rotPrazo(z))+'</span>':'<span class="faint">nenhum aberto</span>')+'</div>'
       +'<div class="cx"><span class="l">Próxima audiência</span>'+(c?'<span><b>'+esc(c.tipo)+'</b><br>'+esc(dtSem(c.inicio))+' às '+hora(c.inicio)+'</span>':'<span class="faint">nada marcado</span>')+'</div>'
       +'<div class="cx"><span class="l">Valor da causa</span><span class="big">'+esc(fmtCurto(N(p.valorCausa)))+'</span><span class="faint">'+esc(p.resp||"")+'</span></div></div>'
       +(p.proxPasso?'<div class="evo"><b>Próximo passo:</b> '+esc(p.proxPasso)+'</div>':"")
       +'<div class="acts">'+'<button class="btn sm" data-act="andamento" data-id="'+esc(p.id)+'">Lançar andamento</button><button class="btn sm" data-act="prazoProc" data-id="'+esc(p.id)+'">Prazo</button><button class="btn sm" data-act="compProc" data-id="'+esc(p.id)+'">Audiência</button><button class="btn sm" data-act="verProc" data-id="'+esc(p.id)+'">Histórico</button>'+(cli.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(cli.telefone,msg))+'">Atualizar cliente</a>':"")+'<button class="btn sm ghost" data-act="editarProc" data-id="'+esc(p.id)+'">Editar</button></div></article>'}).join("")+'</div>':'<div class="empty">Nenhum processo neste filtro.</div>');
}

/* ---------- clientes ---------- */
function vClientes(){
  const f=["Todos","Empresa","Pessoa física"];
  let cs=S.clientes.filter(unidOk);if(S.cliFiltro!=="Todos")cs=cs.filter(c=>c.tipo===S.cliFiltro);
  cs.sort((a,b)=>procsDe(b.id).filter(p=>p.status==="Ativo").length-procsDe(a.id).filter(p=>p.status==="Ativo").length||String(a.nome).localeCompare(String(b.nome)));
  const todos=S.clientes.filter(unidOk);
  const semContato=todos.filter(c=>procsDe(c.id).some(p=>p.status==="Ativo")&&daysAgo(c.ultimoContato)>45);
  return head("Clientes","Quem o escritório atende","Empresas e pessoas, com os processos, o contrato de honorários e o último contato. Cliente bem informado liga menos e indica mais.",'<button class="btn pri" data-act="novoCli">Cadastrar cliente</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Clientes ativos",int(todos.filter(c=>procsDe(c.id).some(p=>p.status==="Ativo")||contratosDe(c.id).some(k=>k.status==="Ativo")).length),int(todos.filter(c=>c.tipo==="Empresa").length)+" empresas")+kpi("Sem notícia há 45 dias",int(semContato.length),"mandar uma atualização",semContato.length?"warn":"")+kpi("Novos no período",int(todos.filter(c=>inPeriod(c.desde)).length),"contratos assinados")+kpi("Vieram por indicação",todos.length?pct(todos.filter(c=>/Indicação/.test(c.origem||"")).length/todos.length,0):"—","da carteira","accent")+'</div>'
   +'<div class="chips-filter">'+f.map(x=>'<button data-act="filtroCli" data-v="'+esc(x)+'" class="'+(S.cliFiltro===x?"on":"")+'">'+esc(x)+'</button>').join("")+'</div>'
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Processos</th><th>Contrato</th><th class="r">A receber</th><th>Último contato</th><th></th></tr></thead><tbody>'
   +cs.map(c=>{const ps=procsDe(c.id),at=ps.filter(p=>p.status==="Ativo");const ks=contratosDe(c.id);const ar=ks.reduce((a,k)=>a+aReceberK(k),0);const atr=ks.some(k=>parcAtras(k).length);
      return '<tr><td><div class="mini"><span class="ph0">'+esc(iniciais(c.nome))+'</span><span><b>'+esc(c.nome)+'</b><br><span class="faint">'+esc(c.tipo)+(c.contato&&c.tipo==="Empresa"?" · "+esc(c.contato):"")+' · '+esc(c.unidade||"SP")+'</span></span></div></td>'
       +'<td>'+(at.length?int(at.length)+" ativo"+(at.length===1?"":"s"):'<span class="faint">nenhum ativo</span>')+'<div class="ficha">'+[...new Set(at.map(p=>p.area))].map(areaPill).join("")+'</div></td>'
       +'<td>'+(ks.length?esc(ks.map(k=>k.modelo).join(", ")):'<span class="faint">—</span>')+'</td>'
       +'<td class="r num">'+(ar?'<b'+(atr?' style="color:var(--bad)"':"")+'>'+brl(ar)+'</b>'+(atr?'<br><span class="chip bad">atrasado</span>':""):'<span class="faint">—</span>')+'</td>'
       +'<td>'+esc(ago(c.ultimoContato))+(daysAgo(c.ultimoContato)>45&&at.length?' <span class="chip mid">atualizar</span>':"")+'</td>'
       +'<td class="r"><div class="acts" style="justify-content:flex-end">'+(c.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" data-act="contatoCli" data-id="'+esc(c.id)+'" href="'+esc(waLink(c.telefone,"Olá, "+primeiro(c.contato||c.nome)+". Aqui é do escritório Zanca Alonso Advogados."))+'">WhatsApp</a>':"")+'<button class="btn sm" data-act="editarCli" data-id="'+esc(c.id)+'">Editar</button></div></td></tr>'}).join("")
   +'</tbody></table></div></section>'
   +'<section class="panel"><div class="panel-h"><h2>Sigilo e LGPD</h2></div><p class="muted">Processo, documento e conversa com cliente são sigilosos (Estatuto da Advocacia, art. 7º, II). No painel, cada advogado vê os clientes da sua carteira, o financeiro vê só valores e a agência não vê cliente nem processo. Mensagens de atualização vão só para o telefone cadastrado do próprio cliente.</p></section>';
}

/* ---------- honorários ---------- */
function vHonorarios(){
  const ks=S.contratos.filter(k=>unidOk(cliDe(k.clienteId)));
  const parc=ks.flatMap(k=>(k.parcelas||[]).map((p,i)=>Object.assign({k,i},p)));
  const abertas=parc.filter(p=>!p.pagoEm).sort((a,b)=>String(a.venc).localeCompare(String(b.venc)));
  const atras=abertas.filter(p=>daysAgo(p.venc)>1);
  const mesFim=new Date();mesFim.setMonth(mesFim.getMonth()+1,0);
  const ent=entradas().filter(e=>inPeriod(e[0]));
  const exito=ks.filter(k=>k.status==="Ativo").reduce((a,k)=>a+exitoPrev(k),0);
  const mensal=ks.filter(k=>k.modelo==="Mensal (partido)"&&k.status==="Ativo").reduce((a,k)=>a+N(k.mensal),0);
  const alv=S.alvaras.slice().sort((a,b)=>String(b.data).localeCompare(String(a.data)));
  return head("Honorários","O financeiro do escritório","Parcelas de honorários, mensalidades das empresas, êxito previsto e o repasse de cada alvará ao cliente, com o recibo pronto.",'<button class="btn" data-act="novoAlvara">Lançar alvará</button><button class="btn pri" data-act="novoContrato">Novo contrato</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Recebido",brl(ent.reduce((a,e)=>a+e[1],0)),"no período")+kpi("A receber no mês",brl(abertas.filter(p=>new Date(p.venc)<=mesFim).reduce((a,p)=>a+N(p.valor),0)),int(abertas.filter(p=>new Date(p.venc)<=mesFim).length)+" parcelas")+kpi("Em atraso",brl(atras.reduce((a,p)=>a+N(p.valor),0)),int(atras.length)+" parcelas",atras.length?"warn":"")+kpi("Mensalidades",brl(mensal),"empresas com partido mensal")+kpi("Êxito previsto",fmtCurto(exito),"percentual sobre o valor estimado das ações","accent")+'</div>'
   +'<div class="chips-filter">'+[["parcelas","Parcelas"],["contratos","Contratos"],["alvaras","Alvarás e repasses"]].map(([k,l])=>'<button data-act="honVer" data-v="'+k+'" class="'+(S.honVer===k?"on":"")+'">'+l+'</button>').join("")+'</div>'
   +(S.honVer==="parcelas"?'<section class="panel"><div class="panel-h"><h2>Parcelas em aberto</h2><p>da mais antiga para a mais nova</p></div>'+(abertas.length?'<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Vencimento</th><th>Parcela</th><th class="r">Valor</th><th></th></tr></thead><tbody>'+abertas.map(p=>{const c=cliDe(p.k.clienteId)||{};const at=daysAgo(p.venc)>1;
       return '<tr><td><b>'+esc(c.nome||"")+'</b><br><span class="faint">'+esc(p.k.modelo)+(p.k.objeto?" · "+esc(p.k.objeto):"")+'</span></td><td>'+esc(dtFull(p.venc))+(at?' <span class="chip bad">'+Math.floor(daysAgo(p.venc))+' dias</span>':"")+'</td><td>'+(p.i+1)+' de '+(p.k.parcelas||[]).length+'</td><td class="r num"><b>'+brl(p.valor)+'</b></td><td class="r"><div class="acts" style="justify-content:flex-end">'+(c.telefone&&at?'<a class="btn sm st" target="_blank" rel="noopener" href="'+esc(waLink(c.telefone,"Olá, "+primeiro(c.contato||c.nome)+". Tudo bem? Consta em aberto a parcela "+(p.i+1)+" dos honorários, de "+brl(p.valor)+", com vencimento em "+dtFull(p.venc)+". Se já pagou, pode desconsiderar. Escritório Zanca Alonso Advogados."))+'">Lembrar</a>':"")+'<button class="btn sm pri" data-act="pagarParc" data-id="'+esc(p.k.id)+'" data-i="'+p.i+'">Recebido</button></div></td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">Nenhuma parcela em aberto.</div>')+'</section>'
    :S.honVer==="contratos"?'<div class="pkts">'+ks.map(k=>{const c=cliDe(k.clienteId)||{};const ps=k.parcelas||[];const pg=ps.filter(p=>p.pagoEm).length;const p=procDe(k.processoId);
       return '<article class="pkt"><div class="pkt-h"><div><div class="who"><b>'+esc(c.nome||"")+'</b><span class="tag">'+esc(k.modelo)+'</span><span class="chip '+(k.status==="Ativo"?"good":"neutral")+'">'+esc(k.status)+'</span>'+(parcAtras(k).length?'<span class="chip bad">em atraso</span>':"")+'</div><div class="faint">'+esc(k.objeto||"")+(p?' · <span class="cnj">'+esc(p.numero)+'</span>':"")+' · assinado '+esc(dtFull(k.assinadoEm))+'</div></div>'
        +'<div class="vals">'+(k.modelo==="Mensal (partido)"?'<b>'+brl(k.mensal)+'</b><span class="faint">por mês</span>':'<b>'+brl(k.valor)+'</b><span class="faint">'+(ps.length?pg+" de "+ps.length+" parcelas pagas":"fixo")+'</span>')+(N(k.exitoPct)?'<span class="faint">+ '+int(k.exitoPct)+'% de êxito · previsto '+fmtCurto(exitoPrev(k))+'</span>':"")+'</div></div>'
        +(ps.length?'<div class="dots lg">'+ps.map(x=>'<i class="'+(x.pagoEm?"u":daysAgo(x.venc)>1?"x":"")+'" title="'+esc(dtFull(x.venc)+" · "+brl(x.valor))+'"></i>').join("")+'</div>':"")
        +'<div class="acts"><button class="btn sm" data-act="reciboK" data-id="'+esc(k.id)+'">Recibo</button><button class="btn sm ghost" data-act="editarContrato" data-id="'+esc(k.id)+'">Editar</button></div></article>'}).join("")+'</div>'
    :'<section class="panel"><div class="panel-h"><h2>Alvarás e repasses</h2><p>o dinheiro do cliente sai em até 5 dias</p></div>'+(alv.length?'<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Levantado</th><th class="r">Valor</th><th class="r">Honorários</th><th class="r">Ao cliente</th><th>Repasse</th></tr></thead><tbody>'+alv.map(a=>{const c=cliDe(a.clienteId)||{};const p=procDe(a.processoId);return '<tr><td><b>'+esc(c.nome||"")+'</b><br><span class="faint cnj">'+esc(p?p.numero:"")+'</span></td><td>'+esc(dtFull(a.data))+'</td><td class="r num">'+brl2(a.valor)+'</td><td class="r num">'+brl2(a.honorarios)+'<br><span class="faint">'+int(a.pct)+'%</span></td><td class="r num"><b>'+brl2(N(a.valor)-N(a.honorarios))+'</b></td><td>'+(a.repassadoEm?'<span class="chip good">feito '+esc(dt(a.repassadoEm))+'</span>':'<button class="btn sm pri" data-act="repassar" data-id="'+esc(a.id)+'">Repassei</button>')+'</td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">Nenhum alvará lançado.</div>')+'<p class="faint">O valor do cliente não é do escritório: o Estatuto manda prestar contas e repassar sem demora. O recibo de prestação de contas sai do botão “Recibo” do contrato.</p></section>')
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Recebido por mês</h2><p>honorários e êxito</p></div>'+(()=>{const m={};entradas().forEach(([d,v])=>{if(daysAgo(d)<0)return;const k=mesKey(d);m[k]=(m[k]||0)+v});return barChart(Object.keys(m).sort().slice(-6).map(k=>({l:mesNome(k),v:m[k]})),fmtCurto)})()+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Por área</h2><p>recebido no período</p></div>'+barras(AREAS.map(a=>[a,ent.filter(e=>procsDe(e[2]).some(p=>p.area===a)).reduce((s,e)=>s+e[1],0),AREA_COR[a]]),fmtCurto)+'</section></div>';
}

/* ---------- divulgação dentro das regras da OAB ---------- */
/* termos que o Provimento 205/2021 e o Código de Ética vedam ou pedem cuidado */
const OAB_REGRAS=[
 [/\b(garant\w*|causa ganha|ganhe|vit[oó]ria certa|100 ?%|resultado certo|sucesso garantido)\b/i,"bad","Promete resultado. Advocacia é atividade de meio."],
 [/\b(gr[aá]tis|gratuit\w*|sem custo|desconto|promo[cç][aã]o|pre[cç]o|r\$ ?\d|parcel\w* em|a partir de)\b/i,"bad","Fala de valor, gratuidade ou desconto como chamariz."],
 [/\b(o melhor|os melhores|mais (bem|r[aá]pido)|n[uú]mero 1|n[ºo°] ?1|l[ií]der|imbat[ií]vel|[uú]nico escrit)/i,"bad","Autoengrandecimento ou comparação com colegas."],
 [/\b(especialista|especializad\w*)\b/i,"mid","Só use “especialista” com título de especialização reconhecido."],
 [/\b(ligue j[aá]|corra|[uú]ltimas vagas|s[oó] hoje|n[aã]o perca|aproveite|clique e ganhe)\b/i,"bad","Apelo de venda e urgência artificial (mercantilização)."],
 [/\b(indeniza[cç][aã]o de|receba at[eé]|voc[eê] tem direito a r\$)/i,"bad","Promete valor ao leitor."],
 [/\b(demitid\w*|acidente|negad\w*|preso|v[ií]tima)\b/i,"mid","Tema sensível: mantenha o tom informativo, sem abordar a pessoa diretamente."]];
function conferirTexto(t){const out=[];OAB_REGRAS.forEach(([re,n,m])=>{const x=String(t||"").match(re);if(x)out.push([n,m,x[0]])});return out}
function veredCanal(c){
  const leads=N(c.leads),inv=N(c.investimento);
  if(!inv)return {nivel:"neutral",rot:"Sem custo",txt:"Conteúdo sem anúncio pago."};
  if(!leads)return {nivel:"bad",rot:"Fraco",txt:"Gastou e ainda não trouxe contatos."};
  const cpl=inv/leads;
  if(cpl<=60)return {nivel:"good",rot:"Deu bom",txt:"Cada contato custou "+brl2(cpl)+"."};
  if(cpl<=120)return {nivel:"mid",rot:"Na média",txt:"Cada contato custou "+brl2(cpl)+"."};
  return {nivel:"bad",rot:"Caro",txt:"Cada contato custou "+brl2(cpl)+"."};
}
function vMarketing(){
  const cs=S.campanhas.filter(c=>S.periodo==="tudo"||daysAgo(c.mes+"-28")<=Number(S.periodo)+31);
  const inv=cs.reduce((a,c)=>a+N(c.investimento),0),ld=cs.reduce((a,c)=>a+N(c.leads),0);
  const leadsSite=S.leads.filter(l=>inPeriod(l.criadoEm)&&["Site","Google"].includes(l.origem));
  return head("Divulgação e OAB","Aparecer sem ferir o Código de Ética","Anúncio no Google e conteúdo informativo são permitidos pelo Provimento 205/2021. Preço, promessa de resultado, comparação e captação direta não são. Todo texto passa pelo conferidor antes de sair.",'<button class="btn pri" data-act="novaCampanha">Lançar números</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Investido",brl(inv),"Google Ads no período")+kpi("Contatos gerados",int(ld),"pelos anúncios e conteúdos")+kpi("Custo por contato",ld&&inv?brl2(inv/ld):"—","só a parte paga")+kpi("Contatos do site",int(leadsSite.length),"formulário e Google","accent")+'</div>'
   +'<div class="grid2 g64"><section class="panel"><div class="panel-h"><h2>Conferir texto antes de publicar</h2><p>anúncio, post ou página</p></div>'
   +'<label class="lf">Cole o texto<textarea id="oabTxt" rows="5" placeholder="Ex.: Foi demitido? Conheça seus direitos trabalhistas com quem atua na área há mais de 30 anos.">'+esc(S.oabTxt||"")+'</textarea></label><div id="oabOut" class="oab-out"></div></section>'
   +'<section class="panel"><div class="panel-h"><h2>O que pode e o que não pode</h2><p>Provimento 205/2021, Anexo Único</p></div><ul class="wlist">'
   +[["Impulsionar conteúdo informativo e anúncio de busca no Google","good","Pode"],["Mostrar áreas de atuação, endereço, equipe e anos de atuação","good","Pode"],["Falar de honorários, gratuidade ou desconto","bad","Não"],["Prometer resultado ou citar valores ganhos","bad","Não"],["“Melhor escritório”, comparação ou autoelogio","bad","Não"],["Mandar mensagem a quem não pediu (captação)","bad","Não"],["Pagar para aparecer em ranking ou prêmio","bad","Não"]].map(([t,n,r])=>'<li><span>'+esc(t)+'</span><b class="'+n+'-t">'+r+'</b></li>').join("")+'</ul></section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Campanhas e conteúdos</h2><p>por mês</p></div>'+(cs.length?'<div class="tablewrap"><table><thead><tr><th>Campanha</th><th>Onde</th><th>Mês</th><th class="r">Investido</th><th class="r">Cliques</th><th class="r">Contatos</th><th>Resultado</th></tr></thead><tbody>'+cs.slice().sort((a,b)=>String(b.mes).localeCompare(String(a.mes))).map(c=>{const v=veredCanal(c);return '<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(c.plataforma)+'</td><td>'+esc(mesNome(c.mes))+'</td><td class="r num">'+brl(c.investimento)+'</td><td class="r num">'+int(c.cliques)+'</td><td class="r num">'+int(c.leads)+'</td><td><span class="chip '+v.nivel+'">'+esc(v.rot)+'</span><br><span class="faint">'+esc(v.txt)+'</span></td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">Nenhuma campanha lançada.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Pautas informativas</h2><p>ideias de artigo para o site e o LinkedIn</p></div><ul class="wlist">'
   +[["Trabalhista","Quanto tempo o trabalhador tem para entrar com uma ação depois de sair da empresa"],["Trabalhista","O que a empresa precisa guardar para se defender de uma reclamação de horas extras"],["Previdenciário","O INSS negou o benefício: quais são os caminhos e os prazos"],["Cível","Cláusulas que evitam briga num contrato de obra"],["Penal","Fui vítima de golpe pelo Pix: o que fazer nas primeiras 24 horas"]].map(([a,t])=>'<li><span>'+esc(t)+'</span>'+areaPill(a)+'</li>').join("")+'</ul></section>';
}
function oabCheck(){const t=document.getElementById("oabTxt"),o=document.getElementById("oabOut");if(!t||!o)return;S.oabTxt=t.value;
  if(!t.value.trim()){o.innerHTML='<p class="faint">Cole um texto para conferir.</p>';return}
  const r=conferirTexto(t.value);
  o.innerHTML=r.length?r.map(([n,m,x])=>'<div class="oab-i '+n+'"><b>“'+esc(x)+'”</b><span>'+esc(m)+'</span></div>').join("")+'<p class="faint">Ajuste os trechos acima. O conferidor não substitui a leitura da Dra. Waldiane.</p>':'<div class="oab-i good"><b>Nada encontrado.</b><span>Tom informativo, sem preço, promessa ou comparação. Pode seguir para a revisão final.</span></div>'}
main.addEventListener("input",e=>{if(e.target.id==="oabTxt")oabCheck()});

/* ---------- golpe do falso advogado ---------- */
function vGolpe(){
  const gs=S.golpes.slice().sort((a,b)=>String(b.data).localeCompare(String(a.data)));
  const ativos=S.clientes.filter(c=>c.telefone&&procsDe(c.id).some(p=>p.status==="Ativo"));
  const aviso="Comunicado do escritório Zanca Alonso Advogados: estão circulando mensagens falsas em nome de advogados pedindo pagamento de taxas, custas ou “liberação de valores” de processos. O escritório NÃO pede pagamento por WhatsApp nem por número novo. Nossos únicos canais são "+ESC.tel+", "+ESC.waTxt+" e "+ESC.email+". Na dúvida, ligue para o escritório antes de qualquer pagamento.";
  return head("Golpe do falso advogado","Proteger os clientes","Golpistas leem processos públicos e se passam pelo advogado para pedir Pix de “custas” ou “alvará”. Aqui ficam os canais oficiais, o aviso pronto para mandar e o registro de cada tentativa.",'<button class="btn pri" data-act="novoGolpe">Registrar tentativa</button>')
   +stateMsg()
   +'<div class="kpis">'+kpi("Tentativas registradas",int(gs.length),int(gs.filter(g=>inPeriod(g.data)).length)+" no período",gs.some(g=>g.status==="Novo")?"warn":"")+kpi("Clientes que perderam dinheiro",int(gs.filter(g=>g.perdeu).length),"todos orientados a registrar BO")+kpi("Clientes para avisar",int(ativos.length),"com processo ativo","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Canais oficiais</h2><p>os mesmos do site</p></div><ul class="wlist"><li><span>Telefone</span><b>'+esc(ESC.tel)+'</b></li><li><span>WhatsApp</span><b>'+esc(ESC.waTxt)+'</b></li><li><span>E-mail</span><b>'+esc(ESC.email)+'</b></li><li><span>São Paulo</span><b>'+esc(UNIDADES.SP.end)+'</b></li><li><span>Rio de Janeiro</span><b>'+esc(UNIDADES.RJ.end)+'</b></li></ul><p class="faint">O site mostra o WhatsApp 7619 no número e o link aponta para 7616. Conferir qual é o certo antes de mandar o aviso.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Aviso para os clientes</h2><p>mandar a cada 3 meses</p></div><div class="evo">'+esc(aviso)+'</div><div class="acts" style="margin-top:12px"><button class="btn sm pri" data-act="copiarAviso">Copiar aviso</button>'+(ativos[0]?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(ativos[0].telefone,aviso))+'">Testar no WhatsApp</a>':"")+'</div><p class="faint">Com a lista de transmissão do WhatsApp Business ligada, o aviso sai para os '+ativos.length+' clientes de uma vez.</p></section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Tentativas</h2><p>'+gs.length+'</p></div>'+(gs.length?'<div class="tablewrap"><table><thead><tr><th>Cliente</th><th>Quando</th><th>Como</th><th>O que pediram</th><th>Situação</th></tr></thead><tbody>'+gs.map(g=>'<tr><td><b>'+esc(g.cliente)+'</b></td><td>'+esc(dtFull(g.data))+'</td><td>'+esc(g.canal)+(g.numero?'<br><span class="faint cnj">'+esc(g.numero)+'</span>':"")+'</td><td>'+esc(g.pedido)+(g.perdeu?'<br><span class="chip bad">pagou '+brl(g.valor)+'</span>':"")+'</td><td><select data-act="statusGolpe" data-id="'+esc(g.id)+'" aria-label="Situação">'+["Novo","Cliente orientado","BO registrado","Denunciado à OAB"].map(s=>'<option'+(s===g.status?" selected":"")+'>'+s+'</option>').join("")+'</select></td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Nenhuma tentativa registrada.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Quando um cliente cair</h2></div><ol class="passos"><li>Pedir os prints da conversa, o número e o comprovante do Pix.</li><li>Orientar a ligar para o banco e pedir o MED (Mecanismo Especial de Devolução do Pix) em até 80 dias.</li><li>Registrar boletim de ocorrência on-line.</li><li>Comunicar a OAB/SP ou OAB/RJ e denunciar o número no WhatsApp.</li><li>Mandar o aviso de novo para todos os clientes.</li></ol></section>';
}

/* ---------- integrações e equipe ---------- */
function vConexoes(){
  const c=(nome,status,nivel,oque,precisa)=>'<section class="panel"><div class="panel-h"><h2>'+nome+'</h2><span class="chip '+nivel+'">'+status+'</span></div><p class="muted">'+oque+'</p><div><b style="font-size:.84rem">O que falta:</b><ul>'+precisa.map(p=>'<li>'+p+'</li>').join("")+'</ul></div></section>';
  return head("Integrações","De onde vêm os dados","Cada conexão troca os exemplos pelos dados reais do escritório.")
   +'<section class="panel"><div class="panel-h"><h2>Caminho de um caso</h2></div><div class="flow"><span class="n">Site, WhatsApp ou indicação</span><span class="a">→</span><span class="n">Consulta</span><span class="a">→</span><span class="n">Proposta e contrato</span><span class="a">→</span><span class="n">Processo</span><span class="a">→</span><span class="n">Publicações e prazos</span><span class="a">→</span><span class="n">Audiências</span><span class="a">→</span><span class="n">Alvará e repasse</span></div></section>'
   +'<div class="conn">'
   +c("Publicações (DJEN e DEJT)","Pronto para ligar","mid","Busca todo dia as intimações pelo nome e OAB dos advogados no Diário de Justiça Eletrônico Nacional e no DEJT, e põe cada uma em “Publicações para ler”.",["Lista de advogados com número da OAB (SP e RJ)","Contratar o serviço de captura (Escavador, Jusbrasil ou direto da API do DJEN)"])
   +c("Andamentos dos processos","Pronto para ligar","mid","Consulta PJe do TRT-2 e TRT-1, e-SAJ do TJSP, PJe do TJRJ e eproc dos TRFs pelo número CNJ e lança o andamento novo.",["Certificado digital A3 ou acesso por API do serviço de captura"])
   +c("Formulário do site","Pronto para ligar","mid","Cada mensagem enviada em "+esc(ESC.site)+" entra em “Consultas” com área e origem.",["Uma linha no plugin do site que já está no WordPress"])
   +c("WhatsApp Business","Em montagem","mid","Recebe a mensagem, pergunta a área e se há prazo ou audiência marcada, e passa o contato para o painel com um resumo. Não dá orientação jurídica.",["Confirmar o número oficial (7616 ou 7619)","Ligar o número pelo QR code"])
   +c("Google Agenda","Pronto para ligar","mid","Audiências e prazos internos vão para a agenda de cada advogado, com o link da sala virtual.",["Autorizar a agenda de cada advogado"])
   +c("Assinatura digital","Modelo pronto","neutral","Proposta aceita vira contrato de honorários assinado pelo celular (D4Sign, Clicksign ou gov.br).",["Escolher o serviço","Revisar o modelo de contrato"])
   +c("Boleto e Pix","Aguardando banco","neutral","Gera as parcelas dos honorários e dá baixa sozinho quando o cliente paga.",["Conta com API de cobrança (Asaas, Inter ou banco do escritório)"])
   +c("Google Ads","Aguardando acesso","neutral","Traz investimento, cliques e contatos de cada campanha de busca.",["Hector como administrador da conta de anúncios"])
   +'</div>';
}
function vEquipe(){
  const pessoas=[[ESC.socia,"Sócia · "+ESC.oab,"Administradora","Vê e edita tudo, inclusive financeiro e acessos","SP"],["Advogado(a) do cível e penal","Exemplo","Advogado","Processos, prazos e agenda da sua carteira","SP"],["Advogado(a) da unidade RJ","Exemplo","Advogado","Processos, prazos e agenda da sua carteira","RJ"],["Estagiário(a)","Exemplo","Apoio","Publicações, lançamento de prazos e protocolo. Não vê financeiro","SP"],["Financeiro e recepção","Exemplo","Financeiro","Contratos, parcelas, alvarás e consultas novas. Não vê o conteúdo dos processos","SP"],["Hector Oliveira","Tecnologia e marketing","Agência","Site, anúncios e integrações. Não vê clientes nem processos","—"]];
  return head("Equipe e acessos","Quem usa o painel","Cada pessoa vê só o que precisa. Sigilo profissional vale para o painel também: o acesso é liberado por convite da Dra. Waldiane.")
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Pessoa</th><th>Função</th><th>Perfil</th><th>Unidade</th><th>Pode</th></tr></thead><tbody>'
   +pessoas.map(([n,f,p,u,o])=>'<tr><td><div class="mini"><span class="ph0">'+esc(iniciais(n.replace(/^Dra?\.\s/,"")))+'</span><b>'+esc(n)+'</b></div></td><td>'+esc(f)+'</td><td><span class="tag">'+esc(p)+'</span></td><td>'+esc(u)+'</td><td class="muted">'+esc(o)+'</td></tr>').join("")
   +'</tbody></table></div><p class="faint">Os nomes da equipe entram quando a Dra. Waldiane passar a lista. Peça ao Hector para criar os acessos.</p></section>';
}

/* ---------- render ---------- */
let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const v=curView();const fn={inicio:vInicio,leads:vLeads,vendas:vVendas,prazos:vPrazos,agenda:vAgenda,processos:vProcessos,clientes:vClientes,honorarios:vHonorarios,marketing:vMarketing,golpe:vGolpe,conexoes:vConexoes,equipe:vEquipe}[v];
  const foco=document.activeElement&&document.activeElement.id;
  main.innerHTML=fn();
  main.querySelectorAll(".tablewrap table").forEach(t=>{const hs=[...t.querySelectorAll("thead th")].map(h=>h.textContent.trim());t.classList.add("rtable");t.querySelectorAll("tbody tr").forEach(tr=>[...tr.children].forEach((td,i)=>{if(hs[i])td.setAttribute("data-label",hs[i]);if(i>0)td.innerHTML='<div class="cv">'+td.innerHTML+'</div>'}))});
  if(v==="prazos")calcPrazo();if(v==="marketing")oabCheck();
  if(foco==="oabTxt"){const t=document.getElementById("oabTxt");if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}}
  renderNav();renderTop();})}

/* ---------- ações ---------- */
const RESP=["Dra. Waldiane","Advogado cível (exemplo)","Advogada RJ (exemplo)","Estagiário (exemplo)"];
const cliOpts=(vazio)=>[...(vazio?[["",vazio]]:[]),...S.clientes.slice().sort((a,b)=>String(a.nome).localeCompare(String(b.nome))).map(c=>[String(c.id),c.nome])];
const procOpts=()=>S.processos.filter(p=>p.status==="Ativo").sort((a,b)=>cliNome(a.clienteId).localeCompare(cliNome(b.clienteId))).map(p=>[String(p.id),cliNome(p.clienteId)+" x "+p.parteContraria+" · "+(p.numero||"").slice(0,15)]);
const UNID_OPTS=[["SP","São Paulo"],["RJ","Rio de Janeiro"]];

/* ---------- funil ---------- */
const negFields=[{k:"cliente",l:"Nome (pessoa ou empresa)",req:1},{k:"tipo",l:"Tipo",opts:["Pessoa física","Empresa"],half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"area",l:"Área",opts:AREAS,half:1},{k:"unidade",l:"Unidade",opts:UNID_OPTS,half:1},{k:"assunto",l:"Assunto"},{k:"parteContraria",l:"Parte contrária",half:1},{k:"origem",l:"Origem",opts:ORIGENS,half:1},{k:"modelo",l:"Honorários",opts:MODELOS,half:1},{k:"valor",l:"Valor fixo ou mensal (R$)",t:"number",half:1},{k:"exitoPct",l:"Êxito (%)",t:"number",half:1},{k:"parcelas",l:"Parcelas",t:"number",half:1},{k:"etapa",l:"Etapa",opts:ETAPAS,half:1},{k:"motivoPerda",l:"Se não fechou, por quê?",opts:["",...MOTIVOS],half:1},{k:"obs",l:"Observações",area:1}];
function marcas(et){const d={};if(et==="contrato")d.fechadoEm=now();if(["consultado","proposta","contrato"].includes(et))d.consultou=true;return d}
function editarNeg(id){const n=S.negocios.find(x=>x.id===id);if(!n)return;
  openForm("Editar "+n.cliente,negFields,n,async d=>{
    if(d.etapa==="perdido"&&n.etapa!=="perdido"&&!d.motivoPerda)throw new Error("Escolha o motivo de não ter fechado");
    await upd("negocios",id,Object.assign(d,{atualizadoEm:now()},d.etapa!==n.etapa?marcas(d.etapa):{}));
    if(d.etapa==="consulta"&&n.etapa!=="consulta")marcarConsulta(Object.assign({},n,d))});
  botaoExcluir("negocios",id)}
/* marcar a consulta já põe o horário na agenda */
function marcarConsulta(n){
  const ini=proxUtil(new Date());ini.setHours(10,0,0,0);
  openForm("Consulta com "+n.cliente,[{k:"inicio",l:"Dia e hora",t:"datetime-local",req:1,half:1},{k:"modo",l:"Como",opts:MODOS,half:1},{k:"resp",l:"Quem atende",opts:RESP}],{inicio:dtl(ini.toISOString()),modo:"Presencial",resp:RESP[0]},async d=>{
    await add("compromissos",{tipo:"Consulta",inicio:d.inicio,modo:d.modo,resp:d.resp,status:"Marcado",com:n.cliente,negocioId:n.id,unidade:n.unidade||"SP",local:d.modo==="Virtual"?"Videochamada":UNIDADES[n.unidade||"SP"].end});
    await upd("negocios",n.id,{etapa:"consulta",consultaEm:d.inicio,atualizadoEm:now()},true);toast("Consulta marcada na agenda")})}
async function moverNeg(id,etapa){const n=S.negocios.find(x=>x.id===id);if(!n||n.etapa===etapa)return;
  if(etapa==="perdido"){perguntaMotivo(n);render();return}
  if(etapa==="consulta"){marcarConsulta(n);return}
  await upd("negocios",id,Object.assign({etapa,atualizadoEm:now()},marcas(etapa)));
  if(etapa==="contrato"&&!S.clientes.some(c=>c.negocioId===id))abrirCliente(Object.assign({},n,{etapa}))}
function perguntaMotivo(n){openForm("Por que "+n.cliente+" não fechou?",[{k:"motivoPerda",l:"Motivo",opts:MOTIVOS},{k:"obs",l:"Detalhe (opcional)",area:1}],{obs:n.obs},async d=>{await upd("negocios",n.id,{etapa:"perdido",motivoPerda:d.motivoPerda,obs:d.obs,atualizadoEm:now()})})}
/* contrato assinado: cliente cadastrado com o contrato de honorários e as parcelas */
function parcelasDe(total,n,primeira){const out=[];n=Math.max(1,Math.round(N(n)||1));const v=Math.round(N(total)/n*100)/100;for(let i=0;i<n;i++){const d=new Date(primeira||now());d.setMonth(d.getMonth()+i);out.push({venc:d.toISOString(),valor:v})}return out}
function abrirCliente(n){
  openForm("Cadastrar "+n.cliente,[{k:"nome",l:"Nome",req:1},{k:"tipo",l:"Tipo",opts:["Pessoa física","Empresa"],half:1},{k:"doc",l:"CPF ou CNPJ",half:1},{k:"contato",l:"Pessoa de contato (empresa)",half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"objeto",l:"Objeto do contrato"},{k:"modelo",l:"Honorários",opts:MODELOS,half:1},{k:"valor",l:"Valor fixo ou mensal (R$)",t:"number",half:1},{k:"parcelas",l:"Parcelas",t:"number",half:1},{k:"exitoPct",l:"Êxito (%)",t:"number",half:1}],
  {nome:n.cliente,tipo:n.tipo||"Pessoa física",telefone:n.telefone,objeto:n.assunto,modelo:n.modelo||"Fixo",valor:n.valor,parcelas:n.parcelas||3,exitoPct:n.exitoPct},async d=>{
    const r=await S.db.collection("clientes").add({nome:d.nome,tipo:d.tipo,doc:d.doc,contato:d.contato,telefone:d.telefone,unidade:n.unidade||"SP",origem:n.origem,negocioId:n.id,desde:now(),ultimoContato:now()});
    const mensal=d.modelo==="Mensal (partido)";
    await S.db.collection("contratos").add({clienteId:r.id,modelo:d.modelo,objeto:d.objeto,valor:mensal?0:d.valor,mensal:mensal?d.valor:0,exitoPct:d.exitoPct,exitoBase:0,assinadoEm:now(),status:"Ativo",parcelas:mensal?parcelasDe(d.valor*3,3):d.modelo==="Só êxito"?[]:parcelasDe(d.valor,d.parcelas)});
    toast("Cliente e contrato cadastrados. Agora cadastre o processo.")})}

/* ---------- prazos ---------- */
const prazoFields=[{k:"processoId",l:"Processo",opts:[]},{k:"tipo",l:"Prazo",opts:PRAZO_TIPOS,half:1},{k:"dias",l:"Dias",t:"number",half:1},{k:"inicio",l:"Disponibilizado no diário em",t:"date",req:1,half:1},{k:"corridos",l:"Dias corridos?",bool:1,half:1},{k:"resp",l:"Responsável",opts:RESP},{k:"obs",l:"O que fazer",area:1}];
const prazoF=()=>prazoFields.map(f=>f.k==="processoId"?Object.assign({},f,{opts:procOpts()}):f);
function montaPrazo(d){const p=procDe(d.processoId)||{};const un=p.unidade||"SP";const pub=pubDe(new Date(d.inicio||now()));const fat=somaPrazo(pub,d.dias,un,d.corridos);
  return Object.assign(d,{disp:new Date(d.inicio||now()).toISOString(),inicio:pub.toISOString(),fatal:fat.toISOString(),interno:voltaUteis(fat,PRAZO_INTERNO,un).toISOString(),unidade:un})}
function novoPrazo(init){openForm("Lançar prazo",prazoF(),Object.assign({tipo:"Contestação",dias:15,inicio:dIn(now()),resp:RESP[0]},init||{}),async d=>{if(!d.processoId)throw new Error("Escolha o processo");const z=montaPrazo(d);await add("prazos",Object.assign(z,{status:"Aberto",criadoEm:now()}));if(init&&init.pubId)await upd("publicacoes",init.pubId,{tratada:true,prazo:true},true);toast("Data fatal: "+dtSem(z.fatal))})}

/* ---------- compromissos ---------- */
const compFields=[{k:"tipo",l:"Tipo",opts:COMP_TIPOS,half:1},{k:"status",l:"Situação",opts:COMP_ST,half:1},{k:"processoId",l:"Processo",opts:[]},{k:"inicio",l:"Dia e hora",t:"datetime-local",req:1,half:1},{k:"modo",l:"Como",opts:MODOS,half:1},{k:"local",l:"Local ou link"},{k:"resp",l:"Quem vai",opts:RESP,half:1},{k:"com",l:"Com quem (se não tiver processo)",half:1},{k:"obs",l:"Observações",area:1}];
const compF=()=>compFields.map(f=>f.k==="processoId"?Object.assign({},f,{opts:[["","Sem processo"],...procOpts()]}):f);

/* ---------- recibo de honorários ---------- */
function recibo(k){
  const c=cliDe(k.clienteId)||{};const pg=(k.parcelas||[]).filter(p=>p.pagoEm);const tot=pg.reduce((a,p)=>a+N(p.valor),0);
  const alv=S.alvaras.filter(a=>String(a.clienteId)===String(k.clienteId));
  dlg.classList.add("largo");
  dlgForm.innerHTML='<div class="recibo"><div class="rc-h"><img src="img/logo-escuro.webp" alt="Zanca Alonso Advogados" width="220" height="43"><div>'+esc(UNIDADES[c.unidade||"SP"].end)+'<br>'+esc(UNIDADES[c.unidade||"SP"].nome)+' · '+esc(ESC.tel)+'<br>'+esc(ESC.email)+'</div></div>'
   +'<h2>Recibo de honorários</h2><p>Recebemos de <b>'+esc(c.nome||"")+'</b>'+(c.doc?", "+esc(c.doc):"")+', a importância de <b>'+brl2(tot)+'</b>, referente a honorários advocatícios do contrato “'+esc(k.objeto||k.modelo)+'”, assinado em '+esc(dtFull(k.assinadoEm))+'.</p>'
   +(pg.length?'<ul class="wlist">'+pg.map((p,i)=>'<li><span>Parcela '+(i+1)+' · paga em '+esc(dtFull(p.pagoEm))+(p.forma?" · "+esc(p.forma):"")+'</span><b class="num">'+brl2(p.valor)+'</b></li>').join("")+'</ul>':'<p class="faint">Nenhuma parcela paga ainda.</p>')
   +(alv.length?'<h2>Prestação de contas</h2><ul class="wlist">'+alv.map(a=>'<li><span>Alvará de '+esc(dtFull(a.data))+': '+brl2(a.valor)+' levantados, '+brl2(a.honorarios)+' de honorários ('+int(a.pct)+'%)</span><b class="num">'+brl2(N(a.valor)-N(a.honorarios))+' ao cliente</b></li>').join("")+'</ul>':"")
   +'<div class="rc-ass"><span></span>'+esc(ESC.socia)+' · '+esc(ESC.oab)+'<br>'+esc(ESC.nome)+'</div></div>'
   +'<div class="acts noprint"><button type="button" class="btn" id="dlgCancel">Fechar</button><button type="button" class="btn pri" id="rcPrint">Imprimir ou salvar PDF</button></div>';
  document.getElementById("dlgCancel").onclick=()=>{dlg.close();dlg.classList.remove("largo")};
  document.getElementById("rcPrint").onclick=()=>window.print();
  dlg.showModal();dlg.addEventListener("close",()=>dlg.classList.remove("largo"),{once:true});
}
function historico(p){
  const an=(p.andamentos||[]).slice().sort((a,b)=>String(b.data).localeCompare(String(a.data)));
  const zs=prazosDe(p.id).sort((a,b)=>String(b.fatal).localeCompare(String(a.fatal)));
  dlg.classList.add("largo");
  dlgForm.innerHTML='<h2>'+esc(cliNome(p.clienteId))+' x '+esc(p.parteContraria)+'</h2><p class="faint cnj">'+esc(p.numero)+' · '+esc(p.vara||"")+' · '+esc(p.tribunal||"")+'</p>'
   +'<div class="pron"><div><b>Ação</b><br>'+esc(p.acao||"")+'<br><span class="faint">distribuída '+esc(dtFull(p.distribuidoEm))+'</span></div><div><b>Valor da causa</b><br>'+brl(p.valorCausa)+'<br><span class="faint">'+esc(p.polo||"")+' · '+esc(p.resp||"")+'</span></div></div>'
   +'<h3 style="margin:14px 0 6px">Andamentos</h3><div class="pron-l">'+(an.length?an.map(a=>'<div class="ev"><div class="ev-h"><b>'+esc(dtFull(a.data))+'</b></div><p>'+esc(a.texto)+'</p></div>').join(""):'<p class="faint">Nenhum andamento lançado.</p>')+'</div>'
   +(zs.length?'<h3 style="margin:14px 0 6px">Prazos</h3><ul class="wlist">'+zs.map(z=>'<li><span>'+esc(z.tipo)+' · fatal '+esc(dtFull(z.fatal))+'</span><span class="chip '+nivelChip[nivelPrazo(z)]+'">'+esc(rotPrazo(z))+'</span></li>').join("")+'</ul>':"")
   +'<div class="acts noprint"><button type="button" class="btn pri" id="dlgCancel">Fechar</button></div>';
  document.getElementById("dlgCancel").onclick=()=>{dlg.close();dlg.classList.remove("largo")};
  dlg.showModal();dlg.addEventListener("close",()=>dlg.classList.remove("largo"),{once:true});
}

/* ---------- mudanças em selects e caixas ---------- */
main.addEventListener("change",async e=>{
  const t=e.target;
  const a=t.dataset.act,id=t.dataset.id;
  try{
    if(a==="statusLead"){const l=S.leads.find(x=>x.id===id);await upd("leads",id,Object.assign({status:t.value},l&&!l.respondidoEm&&t.value!=="Novo"?{respondidoEm:now()}:{}))}
    if(a==="etapaNeg")await moverNeg(id,t.value);
    if(a==="ckComp"){const x=S.compromissos.find(c=>c.id===id);if(!x)return;await upd("compromissos",id,{check:Object.assign({},x.check,{[t.dataset.k]:t.checked})},true)}
    if(a==="statusGolpe")await upd("golpes",id,{status:t.value});
  }catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para salvar. Confira se você tem permissão para editar.");render()}
});

const leadFields=[{k:"nome",l:"Quem escreveu",req:1},{k:"tipo",l:"Tipo",opts:["Pessoa física","Empresa"],half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"area",l:"Área",opts:AREAS,half:1},{k:"unidade",l:"Unidade",opts:UNID_OPTS,half:1},{k:"assunto",l:"Assunto em poucas palavras"},{k:"parteContraria",l:"Contra quem (para checar conflito)",half:1},{k:"urgencia",l:"Urgência",opts:URGENCIAS.map(u=>[u,u||"Nenhuma"]),half:1},{k:"dataFato",l:"Saiu da empresa em (trabalhista)",t:"date",half:1},{k:"origem",l:"De onde veio",opts:ORIGENS,half:1},{k:"msg",l:"A mensagem",area:1}];
const procFields=[{k:"clienteId",l:"Cliente",opts:[]},{k:"polo",l:"O cliente é",opts:POLOS,half:1},{k:"parteContraria",l:"Parte contrária",req:1,half:1},{k:"numero",l:"Número CNJ",half:1},{k:"area",l:"Área",opts:AREAS,half:1},{k:"acao",l:"Ação",half:1},{k:"tribunal",l:"Tribunal ou órgão",opts:TRIBUNAIS,half:1},{k:"vara",l:"Vara ou órgão julgador",half:1},{k:"unidade",l:"Unidade",opts:UNID_OPTS,half:1},{k:"fase",l:"Fase",opts:FASES,half:1},{k:"status",l:"Situação",opts:["Ativo","Suspenso","Arquivado","Acordo"],half:1},{k:"valorCausa",l:"Valor da causa (R$)",t:"number",half:1},{k:"risco",l:"Risco de perda (empresa ré)",opts:["",...RISCO],half:1},{k:"resp",l:"Responsável",opts:RESP},{k:"distribuidoEm",l:"Distribuído em",t:"date",half:1},{k:"exitoBase",l:"Valor estimado a receber (R$)",t:"number",half:1},{k:"proxPasso",l:"Próximo passo"},{k:"resumoCliente",l:"Resumo para o cliente (linguagem simples)",area:1}];
const procF=()=>procFields.map(f=>f.k==="clienteId"?Object.assign({},f,{opts:cliOpts()}):f);
const cliFields=[{k:"nome",l:"Nome",req:1},{k:"tipo",l:"Tipo",opts:["Pessoa física","Empresa"],half:1},{k:"doc",l:"CPF ou CNPJ",half:1},{k:"contato",l:"Pessoa de contato",half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"email",l:"E-mail",t:"email",half:1},{k:"unidade",l:"Unidade",opts:UNID_OPTS,half:1},{k:"origem",l:"Como chegou",opts:ORIGENS,half:1},{k:"ultimoContato",l:"Último contato",t:"date",half:1}];
const contratoFields=[{k:"clienteId",l:"Cliente",opts:[]},{k:"objeto",l:"Objeto do contrato"},{k:"modelo",l:"Modelo",opts:MODELOS,half:1},{k:"status",l:"Situação",opts:["Ativo","Encerrado"],half:1},{k:"valor",l:"Valor fixo total (R$)",t:"number",half:1},{k:"mensal",l:"Mensalidade (R$)",t:"number",half:1},{k:"exitoPct",l:"Êxito (%)",t:"number",half:1},{k:"exitoBase",l:"Valor estimado da causa (R$)",t:"number",half:1},{k:"nParc",l:"Parcelas (novo contrato)",t:"number",half:1},{k:"assinadoEm",l:"Assinado em",t:"date",half:1}];
const contratoF=()=>contratoFields.map(f=>f.k==="clienteId"?Object.assign({},f,{opts:cliOpts()}):f);
const campFields=[{k:"nome",l:"Nome da campanha ou conteúdo",req:1},{k:"plataforma",l:"Onde",opts:CANAIS.map(c=>c[0]),half:1},{k:"mes",l:"Mês (AAAA-MM)",def:mesKey(new Date().toISOString()),half:1},{k:"investimento",l:"Investido (R$)",t:"number",half:1},{k:"impressoes",l:"Impressões",t:"number",half:1},{k:"cliques",l:"Cliques",t:"number",half:1},{k:"leads",l:"Contatos gerados",t:"number",half:1}];

/* ---------- cliques ---------- */
document.getElementById("unid").addEventListener("click",e=>{const b=e.target.closest("[data-unid]");if(!b)return;S.unid=b.dataset.unid;try{localStorage.setItem("za_unid",S.unid)}catch(_){}render()});
main.addEventListener("click",e=>{
  const card=e.target.closest(".card[data-neg]");
  if(card&&!e.target.closest("select,button,a")){editarNeg(card.dataset.neg);return}
  const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT"||b.tagName==="INPUT")return;
  const a=b.dataset.act,id=b.dataset.id;
  const silencio=p=>p.catch(()=>toast("Não deu para salvar."));
  const filtro={filtroLead:"leadFiltro",filtroPrazo:"prFiltro",agVer:"agVer",filtroProc:"procFiltro",faseProc:"procFase",filtroCli:"cliFiltro",honVer:"honVer"}[a];
  if(filtro){S[filtro]=b.dataset.v;render();return}
  /* links de WhatsApp que também avançam o registro */
  if(a==="respondeuLead"){const l=S.leads.find(x=>x.id===id);if(l&&l.status==="Novo")silencio(upd("leads",id,{status:"Em conversa",respondidoEm:l.respondidoEm||now()},true));return}
  if(a==="enviouProposta"){silencio(upd("negocios",id,{etapa:"proposta",atualizadoEm:now()},true));return}
  if(a==="avisouCli"){const x=S.compromissos.find(c=>c.id===id);if(x)silencio(upd("compromissos",id,{check:Object.assign({},x.check,{cliente:true})},true));return}
  if(a==="contatoCli"){silencio(upd("clientes",id,{ultimoContato:now()},true));return}
  if(a==="novoLead")openForm("Adicionar contato",leadFields,{tipo:"Pessoa física",area:"Trabalhista",unidade:S.unid==="RJ"?"RJ":"SP",origem:"Site"},d=>add("leads",Object.assign(d,{status:"Novo",criadoEm:now()})));
  if(a==="leadParaNegocio"){const l=S.leads.find(x=>x.id===id);if(!l)return;const cf=conflito(l.nome,l.parteContraria);
    if(cf.length&&!b.dataset.ok){b.dataset.ok="1";b.textContent="Conflito: marcar mesmo assim?";return}
    (async()=>{try{const n={cliente:l.nome,tipo:l.tipo,telefone:l.telefone,area:l.area,assunto:l.assunto,parteContraria:l.parteContraria,origem:l.origem,unidade:l.unidade||"SP",leadId:id,etapa:"contato",obs:l.msg,criadoEm:now(),atualizadoEm:now()};
      const r=await S.db.collection("negocios").add(n);
      await upd("leads",id,{status:"Consulta marcada",respondidoEm:l.respondidoEm||now()},true);marcarConsulta(Object.assign({id:r.id},n))}catch(err){toast("Não deu para salvar.")}})()}
  if(a==="novoNegocio")openForm("Novo cliente em potencial",negFields.filter(f=>f.k!=="motivoPerda"),{etapa:"contato",tipo:"Pessoa física",area:"Trabalhista",unidade:S.unid==="RJ"?"RJ":"SP",origem:"Indicação de cliente",modelo:"Fixo + êxito",parcelas:3},d=>add("negocios",Object.assign(d,{criadoEm:now(),atualizadoEm:now()},marcas(d.etapa))));
  if(a==="abrirCliente"){const n=S.negocios.find(x=>x.id===id);if(n)abrirCliente(n)}
  /* prazos e publicações */
  if(a==="novoPrazo")novoPrazo();
  if(a==="prazoProc")novoPrazo({processoId:id});
  if(a==="pubPrazo"){const p=S.publicacoes.find(x=>x.id===id);if(!p)return;const t=p.sugestao||"Manifestação";novoPrazo({processoId:p.processoId,tipo:t,dias:PRAZO_DIAS[t]||5,corridos:PRAZO_CORRIDOS.includes(t),inicio:dIn(p.data),obs:p.texto,pubId:id})}
  if(a==="pubLida"){silencio(upd("publicacoes",id,{tratada:true},true));return}
  if(a==="protocolar"){const z=S.prazos.find(x=>x.id===id);if(!z)return;openForm("Protocolo: "+z.tipo,[{k:"protocoloEm",l:"Protocolado em",t:"date",req:1},{k:"obs",l:"Número do protocolo ou observação",area:1}],{protocoloEm:dIn(now()),obs:z.obs},d=>upd("prazos",id,{status:"Protocolado",protocoloEm:d.protocoloEm,obs:d.obs}))}
  if(a==="editarPrazo"){const z=S.prazos.find(x=>x.id===id);if(!z)return;openForm("Editar prazo",prazoF().concat([{k:"status",l:"Situação",opts:["Aberto","Protocolado","Cancelado"]},{k:"fatalManual",l:"Data fatal à mão (suspensão do tribunal)",t:"date"}]),Object.assign({},z,{inicio:dIn(z.disp||z.inicio),fatalManual:""}),d=>{const m=d.fatalManual;delete d.fatalManual;const x=montaPrazo(d);if(m){x.fatal=m;x.interno=voltaUteis(new Date(m),PRAZO_INTERNO,x.unidade).toISOString()}return upd("prazos",id,x)});botaoExcluir("prazos",id)}
  /* agenda */
  if(a==="novoComp"){const ini=proxUtil(new Date());ini.setHours(14,0,0,0);openForm("Marcar compromisso",compF(),{tipo:"Audiência de instrução",status:"Marcado",modo:"Virtual",inicio:dtl(ini.toISOString()),resp:RESP[0]},d=>add("compromissos",Object.assign(d,{unidade:d.processoId?(procDe(d.processoId)||{}).unidade:(S.unid==="RJ"?"RJ":"SP")})))}
  if(a==="compProc"){const p=procDe(id);const ini=proxUtil(new Date());ini.setHours(14,0,0,0);openForm("Audiência",compF(),{processoId:id,tipo:p&&p.area==="Trabalhista"?"Audiência una":"Audiência de conciliação",status:"Marcado",modo:"Virtual",inicio:dtl(ini.toISOString()),resp:p&&p.resp||RESP[0],local:p&&p.vara},d=>add("compromissos",Object.assign(d,{unidade:p&&p.unidade||"SP"})))}
  if(a==="editarComp"){const x=S.compromissos.find(c=>c.id===id);if(!x)return;openForm("Editar compromisso",compF(),Object.assign({},x,{inicio:dtl(x.inicio)}),d=>upd("compromissos",id,d));botaoExcluir("compromissos",id)}
  if(a==="fecharComp"){const x=S.compromissos.find(c=>c.id===id);if(!x)return;openForm("Como foi: "+x.tipo,[{k:"status",l:"Resultado",opts:["Realizado","Redesignado","Cancelado"],half:1},{k:"nova",l:"Nova data (se redesignada)",t:"datetime-local",half:1},{k:"ata",l:"O que aconteceu (vai como andamento)",area:1}],{status:"Realizado"},async d=>{
    await upd("compromissos",id,{status:d.status,obs:d.ata||x.obs},true);
    if(d.status==="Redesignado"&&d.nova){const cp=Object.assign({},x,{inicio:d.nova,status:"Marcado",check:{},obs:"Redesignada de "+dtFull(x.inicio)});delete cp.id;await S.db.collection("compromissos").add(cp)}
    const p=procDe(x.processoId);if(p&&d.ata){const an=(p.andamentos||[]).concat([{data:now(),texto:x.tipo+": "+d.ata}]);await upd("processos",p.id,{andamentos:an,ultimoAndamento:{data:now(),texto:x.tipo+": "+d.ata}},true)}
    toast("Registrado")})}
  /* processos */
  if(a==="novoProc")openForm("Cadastrar processo",procF(),{polo:"Reclamante",area:"Trabalhista",tribunal:"TRT-2 (SP)",unidade:S.unid==="RJ"?"RJ":"SP",fase:"inicial",status:"Ativo",resp:RESP[0],distribuidoEm:dIn(now())},d=>{if(!d.clienteId)throw new Error("Escolha o cliente");return add("processos",Object.assign(d,{andamentos:[],ultimoAndamento:{data:now(),texto:"Processo cadastrado no painel"}}))});
  if(a==="editarProc"){const p=procDe(id);if(!p)return;openForm("Editar processo",procF(),Object.assign({},p,{distribuidoEm:dIn(p.distribuidoEm)}),d=>upd("processos",id,Object.assign(d,["Arquivado","Acordo"].includes(d.status)&&p.status==="Ativo"?{encerradoEm:now(),fase:"arquivado"}:{})));botaoExcluir("processos",id,"Processo removido")}
  if(a==="andamento"){const p=procDe(id);if(!p)return;openForm("Andamento de "+cliNome(p.clienteId),[{k:"data",l:"Data",t:"date",req:1,half:1},{k:"fase",l:"Fase agora",opts:FASES,half:1},{k:"texto",l:"O que aconteceu",area:1,req:1},{k:"resumoCliente",l:"Resumo para o cliente (opcional)",area:1}],{data:dIn(now()),fase:p.fase,resumoCliente:p.resumoCliente},d=>{const an=(p.andamentos||[]).concat([{data:d.data,texto:d.texto}]);return upd("processos",id,{andamentos:an,ultimoAndamento:{data:d.data,texto:d.texto},fase:d.fase,resumoCliente:d.resumoCliente||p.resumoCliente})})}
  if(a==="verProc"){const p=procDe(id);if(p)historico(p)}
  /* clientes */
  if(a==="novoCli")openForm("Cadastrar cliente",cliFields,{tipo:"Pessoa física",unidade:S.unid==="RJ"?"RJ":"SP",origem:"Indicação de cliente",ultimoContato:dIn(now())},d=>add("clientes",Object.assign(d,{desde:now()})));
  if(a==="editarCli"){const c=cliDe(id);if(!c)return;openForm("Editar "+c.nome,cliFields,Object.assign({},c,{ultimoContato:dIn(c.ultimoContato)}),d=>upd("clientes",id,d));botaoExcluir("clientes",id,"Cliente removido")}
  /* honorários */
  if(a==="pagarParc"){const k=S.contratos.find(x=>x.id===id);if(!k)return;const i=N(b.dataset.i);const p=(k.parcelas||[])[i];openForm("Parcela "+(i+1)+" de "+cliNome(k.clienteId),[{k:"valor",l:"Valor recebido (R$)",t:"number",req:1,half:1},{k:"forma",l:"Forma",opts:PAGAMENTO,half:1},{k:"pagoEm",l:"Recebido em",t:"date",half:1}],{valor:p.valor,forma:"Pix",pagoEm:dIn(now())},d=>{const ps=(k.parcelas||[]).map((x,j)=>j===i?Object.assign({},x,{valor:d.valor,forma:d.forma,pagoEm:d.pagoEm||now()}):x);return upd("contratos",id,{parcelas:ps})})}
  if(a==="novoContrato")openForm("Novo contrato de honorários",contratoF(),{modelo:"Fixo",status:"Ativo",nParc:3,assinadoEm:dIn(now())},d=>{if(!d.clienteId)throw new Error("Escolha o cliente");const n=d.nParc;delete d.nParc;const mensal=d.modelo==="Mensal (partido)";d.parcelas=mensal?parcelasDe(d.mensal*3,3,d.assinadoEm):d.modelo==="Só êxito"?[]:parcelasDe(d.valor,n,d.assinadoEm);return add("contratos",d)});
  if(a==="editarContrato"){const k=S.contratos.find(x=>x.id===id);if(!k)return;openForm("Editar contrato",contratoF().filter(f=>f.k!=="nParc"),Object.assign({},k,{assinadoEm:dIn(k.assinadoEm)}),d=>upd("contratos",id,d));botaoExcluir("contratos",id)}
  if(a==="reciboK"){const k=S.contratos.find(x=>x.id===id);if(k)recibo(k)}
  if(a==="novoAlvara")openForm("Lançar alvará levantado",[{k:"processoId",l:"Processo",opts:procOpts()},{k:"valor",l:"Valor levantado (R$)",t:"number",req:1,half:1},{k:"pct",l:"Honorários de êxito (%)",t:"number",half:1},{k:"data",l:"Levantado em",t:"date",half:1}],{pct:30,data:dIn(now())},d=>{const p=procDe(d.processoId);if(!p)throw new Error("Escolha o processo");const k=contratosDe(p.clienteId)[0];const pc=N(d.pct)||(k?N(k.exitoPct):0);return add("alvaras",{processoId:p.id,clienteId:p.clienteId,valor:d.valor,pct:pc,honorarios:Math.round(N(d.valor)*pc)/100,data:d.data||now()})});
  if(a==="repassar"){silencio(upd("alvaras",id,{repassadoEm:now()}));return}
  /* divulgação e golpe */
  if(a==="novaCampanha")openForm("Lançar números",campFields,null,d=>add("campanhas",d));
  if(a==="novoGolpe")openForm("Registrar tentativa de golpe",[{k:"cliente",l:"Cliente",req:1},{k:"canal",l:"Como chegou",opts:["WhatsApp","Ligação","SMS","E-mail"],half:1},{k:"numero",l:"Número usado pelo golpista",half:1},{k:"pedido",l:"O que pediram",opts:["Pix de custas","Pix para liberar alvará","Dados bancários","Código de verificação","Outro"]},{k:"perdeu",l:"O cliente pagou?",bool:1,half:1},{k:"valor",l:"Quanto (R$)",t:"number",half:1}],{canal:"WhatsApp",pedido:"Pix para liberar alvará"},d=>add("golpes",Object.assign(d,{data:now(),status:"Novo"})));
  if(a==="copiarAviso"){const t=b.closest(".panel").querySelector(".evo").textContent;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast("Aviso copiado"),()=>toast("Selecione o texto e copie"));return}
});
/* ---------- topo: período, busca, avisos, conta ---------- */
const $=id=>document.getElementById(id);
const pops=["sinoPop","avPop","buscaPop"];
function closePops(except){pops.forEach(p=>{if(p!==except)$(p).hidden=true})}
$("periodo").addEventListener("change",e=>{S.periodo=e.target.value;try{localStorage.setItem("za_periodo",S.periodo)}catch(_){}render()});
$("sino").addEventListener("click",e=>{e.stopPropagation();closePops("sinoPop");$("sinoPop").hidden=!$("sinoPop").hidden});
$("avatarBtn").addEventListener("click",e=>{e.stopPropagation();closePops("avPop");$("avPop").hidden=!$("avPop").hidden});
document.addEventListener("click",e=>{if(!e.target.closest(".menuwrap,.search"))closePops()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closePops();$("app").classList.remove("open")}});
$("burger").addEventListener("click",()=>$("app").classList.add("open"));
$("scrim").addEventListener("click",()=>$("app").classList.remove("open"));
$("busca").addEventListener("input",e=>{
  const q=norm(e.target.value),pop=$("buscaPop");if(q.length<2){pop.hidden=true;return}
  const r=[...S.clientes.map(c=>[c.nome,"Cliente · "+c.tipo+(c.contato?" · "+c.contato:""),"clientes"]),...S.processos.map(p=>[cliNome(p.clienteId)+" x "+p.parteContraria,"Processo · "+p.numero+" · "+p.area+" · "+faseNome(p.fase),"processos"]),...S.leads.map(l=>[l.nome,"Consulta · "+l.status+" · "+(l.area||"")+(l.parteContraria?" · contra "+l.parteContraria:""),"leads"]),...S.negocios.map(n=>[n.cliente,"Funil · "+etapaNome(n.etapa),"vendas"]),...S.prazos.filter(prazoAberto).map(z=>[z.tipo+" · "+cliNome((procDe(z.processoId)||{}).clienteId),"Prazo · fatal "+dtFull(z.fatal),"prazos"])].filter(x=>norm(x[0]+" "+x[1]).includes(q)).slice(0,8);
  pop.innerHTML='<div class="pop-h"><b>Resultados</b><span class="faint">'+r.length+'</span></div>'+(r.length?'<ul>'+r.map(([n,d,v])=>'<li><a href="#'+v+'"><span><b>'+esc(n)+'</b><br><span class="faint">'+esc(d)+'</span></span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:14px">Nada encontrado.</p>');
  closePops("buscaPop");pop.hidden=false});
$("buscaPop").addEventListener("click",()=>{$("buscaPop").hidden=true;$("busca").value=""});
$("sinoPop").addEventListener("click",e=>{if(e.target.closest("a"))$("sinoPop").hidden=true});

/* ---------- login ---------- */
const ME={name:"",avatarUrl:"",ok:false};
function picHtml(){return ME.avatarUrl&&/^(https:\/\/|img\/)/.test(ME.avatarUrl)?'<img alt="" src="'+esc(ME.avatarUrl)+'">':esc(iniciais(ME.name))}
function logado(){try{return sessionStorage.getItem("za_login")==="1"}catch(_){return false}}
const MODO=["api","demo"].includes(window.ZA_MODO)?window.ZA_MODO:"artifact";
function showLogin(state,erro){
  $("app").hidden=true;$("login").hidden=false;
  const c=$("loginCard");
  let h='<div><h1>Entrar no painel</h1><p class="muted" style="margin-top:6px">Prazos, audiências, processos, consultas novas e honorários num lugar só.</p></div>';
  if(MODO==="demo"){
    h+='<div class="who"><div class="pic"><img src="img/mono-ouro.webp" alt=""></div><div><div class="faint">Prévia para aprovação</div><b>'+esc(ESC.socia)+' · dados de exemplo</b></div></div>'
     +'<button class="btn pri" id="entrar">Entrar na prévia</button>'
     +'<p class="fine">Nesta prévia nada sai do seu aparelho. O que você editar fica salvo só neste navegador.</p>';
    c.innerHTML=h;$("entrar").onclick=()=>{ME.name=ESC.curto;ME.avatarUrl="";ME.ok=true;entrar()};return;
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
  else h+='<div class="banner"><span>Para entrar, acesse com sua conta. O acesso é liberado por convite do escritório.</span></div>';
  c.innerHTML=h;const b=$("entrar");if(b){b.onclick=entrar}
}
function entrar(){try{sessionStorage.setItem("za_login","1")}catch(_){}$("login").hidden=true;$("app").hidden=false;renderConta();render()}
async function sair(){try{sessionStorage.removeItem("za_login")}catch(_){}closePops();if(MODO==="api"){try{await fetch("/api/logout",{method:"POST"})}catch(_){}if(apiTimer)clearInterval(apiTimer)}showLogin()}
function renderConta(){
  $("avPic").innerHTML=picHtml();$("avNome").textContent=ME.name||"Conta";
  $("avPop").innerHTML='<div class="pop-h"><span><b>'+esc(ME.name||"Usuário")+'</b><br><span class="faint">Zanca Alonso Advogados · SP e RJ</span></span></div><ul><li><a href="#equipe">Equipe e acessos</a></li><li><a href="#conexoes">Integrações</a></li>'+(MODO==="demo"?'<li><button id="resetBtn">Voltar aos dados de exemplo</button></li>':"")+'<li><button id="sairBtn">Sair</button></li></ul>';
  if($("resetBtn"))$("resetBtn").onclick=()=>{closePops();S.db&&S.db._reset&&S.db._reset();toast("Exemplos restaurados")};
  $("sairBtn").onclick=sair;$("avPop").querySelectorAll("a").forEach(a=>a.onclick=()=>closePops());
}


/* ---------- dados ---------- */
try{const p=localStorage.getItem("za_periodo");if(p)S.periodo=p;const u=localStorage.getItem("za_unid");if(u)S.unid=u}catch(_){}
const COLS=["leads","negocios","clientes","processos","prazos","publicacoes","compromissos","contratos","alvaras","campanhas","golpes"];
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
  const KEY="za_painel_demo_v1";let data=null;const subs={};
  try{data=JSON.parse(localStorage.getItem(KEY)||"null")}catch(_){}
  if(!data||!data.processos||data.v!==SEMENTE_V||data.dia!==hojeKey())data=semente();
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
/* exemplos: clientes, partes, números CNJ, valores e equipe são fictícios; marca, endereços, telefones, áreas e o aviso contra golpe são do escritório */
const SEMENTE_V=1;
/* número CNJ com dígito verificador certo (Resolução CNJ 65/2008) */
function cnj(seq,ano,j,tr,orig){const s=String(seq).padStart(7,"0"),o=String(orig).padStart(4,"0");const n=BigInt(s+ano+j+tr+o+"00");const dd=String(98n-n%97n).padStart(2,"0");return s+"-"+dd+"."+ano+"."+j+"."+tr+"."+o}
function semente(){
  const ex={exemplo:true};
  const H=new Date();const ano=H.getFullYear();
  const D=n=>new Date(Date.now()-n*864e5).toISOString();
  const Hh=n=>new Date(Date.now()-n*36e5).toISOString();
  /* n dias úteis a partir de hoje (negativo = para trás), na hora pedida */
  const UT=(n,h,m,un)=>{let x=meioDia(new Date());if(n>0){for(let i=0;i<n;i++)x=proxUtil(x,un)}else if(n<0){x=voltaUteis(x,-n,un)}else if(!ehUtil(x,un))x=proxUtil(x,un);x.setHours(h==null?12:h,m||0,0,0);return x.toISOString()};
  const M=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n);return mesKey(d.toISOString())};
  const dia1=(n,d)=>{const x=new Date();x.setDate(1);x.setMonth(x.getMonth()+n);x.setDate(d||10);x.setHours(12,0,0,0);return x.toISOString()};
  const R=RESP;

  const clientes=[
    {id:"c1",nome:"Transportadora Rota Sul Ltda.",tipo:"Empresa",doc:"CNPJ 12.345.678/0001-90",contato:"Fernanda Lopes (RH)",telefone:"(11) 98811-2301",unidade:"SP",origem:"Indicação de colega",desde:D(1460),ultimoContato:D(9)},
    {id:"c2",nome:"Construtora Vale Alto S.A.",tipo:"Empresa",doc:"CNPJ 23.456.789/0001-01",contato:"Rogério Pina (diretor)",telefone:"(11) 98811-3402",unidade:"SP",origem:"Indicação de cliente",desde:D(720),ultimoContato:D(20)},
    {id:"c3",nome:"Rede Bom Preço Supermercados",tipo:"Empresa",doc:"CNPJ 34.567.890/0001-12",contato:"Luciana Matos (jurídico)",telefone:"(21) 98811-4503",unidade:"RJ",origem:"Indicação de colega",desde:D(900),ultimoContato:D(14)},
    {id:"c4",nome:"Marcos Tadeu Ribeiro",tipo:"Pessoa física",doc:"CPF ***.481.226-**",telefone:"(11) 98722-1104",unidade:"SP",origem:"Indicação de cliente",desde:D(500),ultimoContato:D(52)},
    {id:"c5",nome:"Helena Duarte Pires",tipo:"Pessoa física",doc:"CPF ***.902.115-**",telefone:"(11) 98722-2205",unidade:"SP",origem:"Indicação de cliente",desde:D(260),ultimoContato:D(11)},
    {id:"c6",nome:"José Carlos Antunes",tipo:"Pessoa física",doc:"CPF ***.337.604-**",telefone:"(21) 98722-3306",unidade:"RJ",origem:"Google",desde:D(330),ultimoContato:D(61)},
    {id:"c7",nome:"Paulo Henrique Lessa",tipo:"Pessoa física",doc:"CPF ***.765.019-**",telefone:"(11) 98722-4407",unidade:"SP",origem:"Site",desde:D(40),ultimoContato:D(3)},
    {id:"c8",nome:"Renata Moraes Albuquerque",tipo:"Pessoa física",doc:"CPF ***.218.773-**",telefone:"(21) 98722-5508",unidade:"RJ",origem:"Indicação de cliente",desde:D(190),ultimoContato:D(30)},
    {id:"c9",nome:"Clínica Santa Helena Ltda.",tipo:"Empresa",doc:"CNPJ 45.678.901/0001-23",contato:"Dr. Fábio Arruda (sócio)",telefone:"(11) 98811-6609",unidade:"SP",origem:"Indicação de colega",desde:D(150),ultimoContato:D(25)},
    {id:"c10",nome:"Antônio Ferreira Gomes",tipo:"Pessoa física",doc:"CPF ***.554.330-**",telefone:"(11) 98722-7710",unidade:"SP",origem:"Indicação de cliente",desde:D(610),ultimoContato:D(3)}].map(x=>Object.assign(x,ex));

  const P=(o)=>Object.assign({status:"Ativo",andamentos:[]},o,ex);
  const processos=[
    P({id:"p1",clienteId:"c1",polo:"Reclamada",parteContraria:"Edson Batista Rocha",numero:cnj(1001842,ano-1,5,"02",45),area:"Trabalhista",acao:"Horas extras e adicional noturno",tribunal:"TRT-2 (SP)",vara:"45ª Vara do Trabalho de São Paulo",unidade:"SP",fase:"instrucao",valorCausa:186000,risco:"Possível",resp:R[0],distribuidoEm:D(300),proxPasso:"Levar os cartões de ponto e o tacógrafo; preposto é a Fernanda.",andamentos:[{data:D(300),texto:"Distribuída a reclamação trabalhista"},{data:D(240),texto:"Audiência inicial sem acordo. Defesa e documentos juntados"},{data:D(18),texto:"Designada audiência de instrução por videoconferência"}]}),
    P({id:"p2",clienteId:"c1",polo:"Recorrido",parteContraria:"Claudio Mendes Farias",numero:cnj(1000377,ano-2,5,"02",3),area:"Trabalhista",acao:"Equiparação salarial",tribunal:"TRT-2 (SP)",vara:"3ª Vara do Trabalho de São Paulo",unidade:"SP",fase:"recurso",valorCausa:92000,risco:"Provável",resp:R[1],distribuidoEm:D(640),proxPasso:"Contrarrazões ao recurso ordinário do reclamante.",andamentos:[{data:D(640),texto:"Distribuída"},{data:D(70),texto:"Sentença de parcial procedência"},{data:D(14),texto:"Reclamante interpôs recurso ordinário"}]}),
    P({id:"p3",clienteId:"c1",polo:"Reclamada",parteContraria:"Wellington Souza Prado",numero:cnj(1002210,ano-3,5,"02",61),area:"Trabalhista",acao:"Verbas rescisórias",tribunal:"TRT-2 (SP)",vara:"61ª Vara do Trabalho de São Paulo",unidade:"SP",fase:"execucao",valorCausa:54000,risco:"Provável",resp:R[1],distribuidoEm:D(1000),proxPasso:"Conferir os cálculos do perito antes de impugnar.",andamentos:[{data:D(1000),texto:"Distribuída"},{data:D(420),texto:"Trânsito em julgado"},{data:D(140),texto:"Homologados os cálculos de liquidação"}]}),
    P({id:"p4",clienteId:"c2",polo:"Autor",parteContraria:"Incorporadora Horizonte Ltda.",numero:cnj(1083321,ano-1,8,"26",100),area:"Cível",acao:"Cobrança por obra executada",tribunal:"TJSP",vara:"12ª Vara Cível do Foro Central",unidade:"SP",fase:"instrucao",valorCausa:1250000,resp:R[1],distribuidoEm:D(380),exitoBase:1250000,proxPasso:"Acompanhar a vistoria do perito na obra e manifestar sobre o laudo.",resumoCliente:"o perito vai à obra nos próximos dias para medir o que foi executado; depois disso o juiz decide sobre o valor",andamentos:[{data:D(380),texto:"Distribuída a ação de cobrança"},{data:D(300),texto:"Contestação da ré"},{data:D(190),texto:"Deferida perícia de engenharia"},{data:D(9),texto:"Perito designou vistoria no local"}]}),
    P({id:"p5",clienteId:"c2",polo:"Reclamada",parteContraria:"Gilberto Araújo Nunes",numero:cnj(1000958,ano,5,"02",381),area:"Trabalhista",acao:"Acidente de trabalho e estabilidade",tribunal:"TRT-2 (SP)",vara:"1ª Vara do Trabalho de Osasco",unidade:"SP",fase:"inicial",valorCausa:38000,risco:"Remota",resp:R[0],distribuidoEm:D(12),andamentos:[{data:D(12),texto:"Distribuída"},{data:D(2),texto:"Notificação da reclamada para audiência inicial"}]}),
    P({id:"p6",clienteId:"c3",polo:"Reclamada",parteContraria:"Daniela Cristina Matos",numero:cnj(100512,ano-1,5,"01",22),area:"Trabalhista",acao:"Desvio de função e dano moral",tribunal:"TRT-1 (RJ)",vara:"22ª Vara do Trabalho do Rio de Janeiro",unidade:"RJ",fase:"sentenca",valorCausa:74000,risco:"Possível",resp:R[2],distribuidoEm:D(410),proxPasso:"Avaliar recurso ordinário contra a condenação em dano moral.",andamentos:[{data:D(410),texto:"Distribuída"},{data:D(120),texto:"Audiência de instrução realizada"},{data:D(6),texto:"Sentença: improcedente o desvio de função, procedente o dano moral de R$ 8 mil"}]}),
    P({id:"p7",clienteId:"c3",polo:"Réu",parteContraria:"Roberto Silveira Campos",numero:cnj(812044,ano,8,"19",1),area:"Cível",acao:"Indenização (consumidor)",tribunal:"TJRJ",vara:"3º Juizado Especial Cível da Capital",unidade:"RJ",fase:"inicial",valorCausa:28000,risco:"Remota",resp:R[2],distribuidoEm:D(35),andamentos:[{data:D(35),texto:"Distribuída"},{data:D(15),texto:"Citação da ré e designação de audiência de conciliação"}]}),
    P({id:"p8",clienteId:"c4",polo:"Reclamante",parteContraria:"Logística Paulista Express Ltda.",numero:cnj(1001467,ano-1,5,"02",28),area:"Trabalhista",acao:"Horas extras, intervalo e FGTS",tribunal:"TRT-2 (SP)",vara:"28ª Vara do Trabalho de São Paulo",unidade:"SP",fase:"recurso",valorCausa:142000,resp:R[0],distribuidoEm:D(470),exitoBase:95000,resumoCliente:"o juiz reconheceu parte das horas extras e a empresa recorreu; agora o Tribunal vai julgar o recurso, o que costuma levar alguns meses",andamentos:[{data:D(470),texto:"Distribuída"},{data:D(200),texto:"Audiência de instrução, ouvidas duas testemunhas"},{data:D(55),texto:"Sentença de procedência parcial, condenação estimada em R$ 95 mil"},{data:D(8),texto:"Reclamada interpôs recurso ordinário"}]}),
    P({id:"p9",clienteId:"c5",polo:"Requerente",parteContraria:"Ricardo Pires Lacerda",numero:cnj(1009876,ano-1,8,"26",11),area:"Cível",acao:"Divórcio litigioso e partilha (segredo de justiça)",tribunal:"TJSP",vara:"2ª Vara da Família de Pinheiros",unidade:"SP",fase:"instrucao",valorCausa:640000,resp:R[0],distribuidoEm:D(250),proxPasso:"Juntar a avaliação do imóvel da Vila Madalena.",andamentos:[{data:D(250),texto:"Distribuída em segredo de justiça"},{data:D(160),texto:"Decretado o divórcio, prossegue a partilha"},{data:D(4),texto:"Juiz deu prazo para juntada da avaliação dos imóveis"}]}),
    P({id:"p10",clienteId:"c6",polo:"Autor",parteContraria:"INSS",numero:cnj(5004412,ano,4,"02",5101),area:"Previdenciário",acao:"Aposentadoria especial",tribunal:"JEF Rio de Janeiro",vara:"5º Juizado Especial Federal do Rio",unidade:"RJ",fase:"instrucao",valorCausa:98000,resp:R[2],distribuidoEm:D(150),exitoBase:60000,resumoCliente:"o perito do juízo já fez o laudo sobre o ruído da fábrica; vamos nos manifestar e depois o juiz decide",andamentos:[{data:D(150),texto:"Distribuída"},{data:D(80),texto:"Perícia técnica designada"},{data:D(1),texto:"Laudo pericial juntado. Intimação das partes"}]}),
    P({id:"p11",clienteId:"c7",polo:"Vítima (assistente)",parteContraria:"Autoria a apurar (fraude bancária)",numero:cnj(1504218,ano,8,"26",50),area:"Penal",acao:"Inquérito por estelionato eletrônico",tribunal:"Polícia Civil (inquérito)",vara:"Delegacia de Crimes Cibernéticos",unidade:"SP",fase:"inicial",valorCausa:86000,resp:R[1],distribuidoEm:D(38),proxPasso:"Acompanhar o depoimento e pedir a quebra de sigilo das contas de destino.",andamentos:[{data:D(38),texto:"Boletim de ocorrência e representação"},{data:D(20),texto:"Instaurado inquérito policial"}]}),
    P({id:"p12",clienteId:"c8",polo:"Reclamante",parteContraria:"Grupo Atlântico Serviços Ltda.",numero:cnj(100871,ano-1,5,"01",41),area:"Trabalhista",acao:"Assédio moral e rescisão indireta",tribunal:"TRT-1 (RJ)",vara:"41ª Vara do Trabalho do Rio de Janeiro",unidade:"RJ",fase:"instrucao",valorCausa:120000,resp:R[2],distribuidoEm:D(180),exitoBase:80000,andamentos:[{data:D(180),texto:"Distribuída"},{data:D(110),texto:"Audiência inicial sem acordo"},{data:D(30),texto:"Designada audiência de instrução presencial"}]}),
    P({id:"p13",clienteId:"c9",polo:"Recorrido",parteContraria:"Mariana Teles Prado",numero:cnj(1022314,ano,8,"26",100),area:"Cível",acao:"Indenização por cobrança indevida",tribunal:"TJSP",vara:"2º Juizado Especial Cível Central",unidade:"SP",fase:"recurso",valorCausa:40000,risco:"Possível",resp:R[1],distribuidoEm:D(140),andamentos:[{data:D(140),texto:"Distribuída"},{data:D(30),texto:"Sentença de improcedência"},{data:D(3),texto:"Autora interpôs recurso inominado"}]}),
    P({id:"p14",clienteId:"c10",polo:"Autor",parteContraria:"INSS",numero:cnj(5021187,ano-2,4,"03",6301),area:"Previdenciário",acao:"Restabelecimento de auxílio por incapacidade",tribunal:"JEF São Paulo",vara:"7ª Vara Gabinete do JEF de São Paulo",unidade:"SP",fase:"execucao",valorCausa:42000,resp:R[0],distribuidoEm:D(600),exitoBase:42000,resumoCliente:"o valor dos atrasados foi liberado e já está com o escritório; o repasse sai nesta semana, com o recibo",andamentos:[{data:D(600),texto:"Distribuída"},{data:D(300),texto:"Sentença de procedência"},{data:D(60),texto:"Expedida RPV"},{data:D(4),texto:"RPV paga. Expedido alvará de levantamento"}]}),
    P({id:"p15",clienteId:"c4",polo:"Reclamante",parteContraria:"Mercado Central Atacadista Ltda.",numero:cnj(1000204,ano-3,5,"02",72),area:"Trabalhista",acao:"Verbas rescisórias",tribunal:"TRT-2 (SP)",vara:"72ª Vara do Trabalho de São Paulo",unidade:"SP",fase:"arquivado",status:"Acordo",valorCausa:35000,resp:R[0],distribuidoEm:D(900),encerradoEm:D(50),andamentos:[{data:D(900),texto:"Distribuída"},{data:D(80),texto:"Acordo homologado de R$ 21 mil"},{data:D(50),texto:"Acordo cumprido. Arquivado"}]}),
    P({id:"p16",clienteId:"c1",polo:"Reclamada",parteContraria:"Luís Fernando Teixeira",numero:cnj(1001190,ano-2,5,"02",8),area:"Trabalhista",acao:"Adicional de periculosidade",tribunal:"TRT-2 (SP)",vara:"8ª Vara do Trabalho de São Paulo",unidade:"SP",fase:"arquivado",status:"Arquivado",valorCausa:61000,risco:"Remota",resp:R[1],distribuidoEm:D(700),encerradoEm:D(40),andamentos:[{data:D(700),texto:"Distribuída"},{data:D(160),texto:"Sentença de improcedência"},{data:D(40),texto:"Trânsito em julgado. Arquivado"}]})];
  processos.forEach(p=>{const a=p.andamentos.slice().sort((x,y)=>String(x.data).localeCompare(String(y.data))).pop();p.ultimoAndamento=a||{data:D(1),texto:""}});

  /* prazos: disponibilizado n dias úteis atrás; a data fatal sai da mesma conta do painel */
  const PZ=(id,pid,tipo,disp,o)=>{const p=processos.find(x=>x.id===pid);const un=p.unidade;const dias=(o&&o.dias)||PRAZO_DIAS[tipo];const cor=PRAZO_CORRIDOS.includes(tipo);
    const pub=pubDe(new Date(UT(-disp,12,0,un)));const fat=somaPrazo(pub,dias,un,cor);const intn=voltaUteis(fat,PRAZO_INTERNO,un);
    return Object.assign({id,processoId:pid,tipo,dias,corridos:cor,disp:UT(-disp,12,0,un),inicio:pub.toISOString(),fatal:fat.toISOString(),interno:intn.toISOString(),unidade:un,resp:p.resp,status:"Aberto"},o||{},{dias},ex)};
  const prot=(z,antes)=>{z.status="Protocolado";z.protocoloEm=voltaUteis(new Date(z.interno),0,z.unidade).toISOString();if(!antes)z.protocoloEm=voltaUteis(new Date(z.fatal),0,z.unidade).toISOString();return z};
  const prazos=[
    PZ("z1","p1","Manifestação",6,{obs:"Manifestar sobre os documentos juntados pelo reclamante antes da instrução."}),
    PZ("z2","p2","Contrarrazões",4,{dias:8,obs:"Contrarrazões ao recurso ordinário do reclamante."}),
    PZ("z3","p6","Recurso ordinário",4,{obs:"Recorrer da condenação em dano moral. Conferir depósito recursal e custas."}),
    PZ("z4","p9","Juntada de documentos",3,{dias:15,obs:"Avaliação dos imóveis para a partilha."}),
    PZ("z5","p13","Contrarrazões",2,{dias:10,obs:"Contrarrazões ao recurso inominado."}),
    PZ("z6","p10","Manifestação",1,{obs:"Manifestar sobre o laudo pericial (ruído acima do limite, favorável)."}),
    PZ("z7","p3","Impugnação aos cálculos",3,{obs:"Impugnar os juros aplicados pelo perito contábil."}),
    prot(PZ("z8","p12","Manifestação",20),true),prot(PZ("z9","p8","Contrarrazões",22,{dias:8}),true),prot(PZ("z10","p4","Manifestação",30),true),
    prot(PZ("z11","p6","Memoriais",40),false),prot(PZ("z12","p14","Manifestação",35),true),prot(PZ("z13","p9","Réplica",60),true)];

  const publicacoes=[
    {id:"pb1",data:UT(-1),diario:"DJEN · TRT-2",processoId:"p5",texto:"Notificação: designada audiência inicial. A reclamada deve apresentar defesa e documentos no PJe até a audiência, sob pena de revelia.",sugestao:"Defesa (trabalhista)"},
    {id:"pb2",data:UT(-1),diario:"DJEN · TRT-2",processoId:"p8",texto:"Intimação do reclamante para, querendo, apresentar contrarrazões ao recurso ordinário interposto pela reclamada.",sugestao:"Contrarrazões"},
    {id:"pb3",data:UT(0),diario:"DJEN · TJRJ",processoId:"p7",texto:"Intimação: audiência de conciliação mantida. Advertência de que a ausência do réu implica revelia.",sugestao:"Manifestação"},
    {id:"pb4",data:UT(-3),diario:"DJEN · TJSP",processoId:"p4",texto:"Ciência às partes da data da vistoria pericial designada pelo perito.",sugestao:"Manifestação",tratada:true}].map(x=>Object.assign(x,ex));

  const C=(o)=>Object.assign({status:"Marcado",check:{}},o,ex);
  const compromissos=[
    C({id:"a1",tipo:"Audiência de instrução",processoId:"p1",inicio:UT(2,13,30,"SP"),modo:"Virtual",local:"Sala virtual da 45ª VT (Zoom do TRT-2)",resp:R[0],unidade:"SP",check:{docs:true,preposto:true}}),
    C({id:"a2",tipo:"Audiência de conciliação",processoId:"p7",inicio:UT(1,14,0,"RJ"),modo:"Virtual",local:"Sala virtual do 3º JEC",resp:R[2],unidade:"RJ",check:{docs:true}}),
    C({id:"a3",tipo:"Perícia",processoId:"p4",inicio:UT(4,9,0,"SP"),modo:"Presencial",local:"Obra do Residencial Horizonte, Barra Funda",resp:R[1],unidade:"SP",status:"Confirmado",check:{cliente:true}}),
    C({id:"a4",tipo:"Depoimento na delegacia",processoId:"p11",inicio:UT(3,15,0,"SP"),modo:"Presencial",local:"Delegacia de Crimes Cibernéticos",resp:R[1],unidade:"SP",status:"Confirmado",check:{cliente:true,docs:true}}),
    C({id:"a5",tipo:"Audiência de instrução",processoId:"p12",inicio:UT(6,10,0,"RJ"),modo:"Presencial",local:"Fórum Trabalhista do Rio, 41ª VT",resp:R[2],unidade:"RJ",check:{cliente:true}}),
    C({id:"a6",tipo:"Reunião com cliente",clienteId:"c1",com:"Transportadora Rota Sul (relatório mensal)",inicio:UT(5,10,0,"SP"),modo:"Virtual",local:"Google Meet",resp:R[0],unidade:"SP"}),
    C({id:"a7",tipo:"Consulta",com:"Patrícia Leme",negocioId:"n2",inicio:UT(1,11,0,"SP"),modo:"Presencial",local:UNIDADES.SP.end,resp:R[1],unidade:"SP"}),
    C({id:"a8",tipo:"Consulta",com:"Condomínio Edifício Jardins",negocioId:"n3",inicio:UT(2,16,0,"SP"),modo:"Virtual",local:"Videochamada",resp:R[0],unidade:"SP"}),
    C({id:"a9",tipo:"Audiência una",processoId:"p5",inicio:UT(12,9,30,"SP"),modo:"Virtual",local:"Sala virtual da 1ª VT de Osasco",resp:R[0],unidade:"SP"}),
    C({id:"a10",tipo:"Audiência de instrução",processoId:"p6",inicio:D(122),modo:"Virtual",resp:R[2],unidade:"RJ",status:"Realizado",obs:"Ouvidas as testemunhas das duas partes."}),
    C({id:"a11",tipo:"Audiência de instrução",processoId:"p8",inicio:D(200),modo:"Presencial",resp:R[0],unidade:"SP",status:"Realizado"}),
    C({id:"a12",tipo:"Audiência de conciliação",processoId:"p15",inicio:D(82),modo:"Virtual",resp:R[0],unidade:"SP",status:"Realizado",obs:"Acordo de R$ 21 mil em 3 parcelas."}),
    C({id:"a13",tipo:"Audiência de instrução",processoId:"p12",inicio:D(45),modo:"Presencial",resp:R[2],unidade:"RJ",status:"Redesignado",obs:"Juiz em férias, redesignada."})];

  const L=(o)=>Object.assign({},o,ex);
  const leads=[
    L({id:"l1",nome:"Carla Souza Mendes",tipo:"Pessoa física",telefone:"(11) 98600-1101",area:"Trabalhista",unidade:"SP",assunto:"Saiu da empresa sem receber as verbas",parteContraria:"Comercial Ipiranga de Tecidos Ltda.",dataFato:D(680),origem:"Site",status:"Novo",criadoEm:Hh(3),msg:"Trabalhei 6 anos como vendedora e saí há quase dois anos. Nunca recebi as férias vencidas nem a multa do FGTS. Ainda dá tempo?"}),
    L({id:"l2",nome:"Fábio Nogueira Santos",tipo:"Pessoa física",telefone:"(11) 98600-2202",area:"Trabalhista",unidade:"SP",assunto:"Horas extras como motorista",parteContraria:"Transportadora Rota Sul",urgencia:"Demissão recente",dataFato:D(20),origem:"WhatsApp",status:"Novo",criadoEm:Hh(20),msg:"Fui motorista de carreta e fazia 14 horas por dia. Fui mandado embora mês passado."}),
    L({id:"l3",nome:"Sueli Aparecida Rocha",tipo:"Pessoa física",telefone:"(21) 98600-3303",area:"Previdenciário",unidade:"RJ",assunto:"Aposentadoria negada pelo INSS",urgencia:"Benefício negado",origem:"Google",status:"Novo",criadoEm:Hh(5),msg:"O INSS negou minha aposentadoria dizendo que falta tempo, mas trabalhei 8 anos em hospital sem carteira assinada."}),
    L({id:"l4",nome:"Diego Martins Paiva",tipo:"Pessoa física",telefone:"(11) 98600-4404",area:"Penal",unidade:"SP",assunto:"Filho preso em flagrante",urgencia:"Pessoa presa",origem:"Indicação de cliente",status:"Em conversa",criadoEm:Hh(26),respondidoEm:new Date(Date.now()-26*36e5+12*6e4).toISOString(),msg:"Meu filho foi preso ontem à noite e vai ter audiência de custódia. Preciso de um advogado hoje."}),
    L({id:"l5",nome:"Metalúrgica Irmãos Bassi Ltda.",tipo:"Empresa",telefone:"(11) 98600-5505",area:"Trabalhista",unidade:"SP",assunto:"Defesa em 6 reclamações e revisão do RH",origem:"Indicação de colega",status:"Em conversa",criadoEm:D(4),respondidoEm:D(3.9),msg:"Recebemos seis reclamações trabalhistas este ano e queremos um escritório para a carteira toda."}),
    L({id:"l6",nome:"Patrícia Leme",tipo:"Pessoa física",telefone:"(11) 98600-6606",area:"Cível",unidade:"SP",assunto:"Revisão de contrato de financiamento",parteContraria:"banco do financiamento",origem:"Google",status:"Consulta marcada",criadoEm:D(6),respondidoEm:D(5.95)}),
    L({id:"l7",nome:"Condomínio Edifício Jardins",tipo:"Empresa",telefone:"(11) 98600-7707",area:"Cível",unidade:"SP",assunto:"Cobrança de condôminos inadimplentes",origem:"Site",status:"Consulta marcada",criadoEm:D(9),respondidoEm:D(8.97)}),
    L({id:"l8",nome:"Roberto Alves Lima",tipo:"Pessoa física",telefone:"(21) 98600-8808",area:"Trabalhista",unidade:"RJ",assunto:"Já tem advogado, queria segunda opinião",origem:"WhatsApp",status:"Não atendemos",criadoEm:D(21),respondidoEm:D(20.9)})];
  /* histórico de contatos para os gráficos */
  const NOMES=["Aline Costa","Bruno Teixeira","Cíntia Ramos","Davi Moreira","Elaine Prado","Fernando Luz","Gabriela Nunes","Henrique Sá","Ivone Barros","Jorge Pacheco","Kátia Reis","Leandro Fonseca","Mônica Vidal","Nelson Duarte","Olga Pimentel","Rafael Cunha","Sandra Melo","Tiago Brandão"];
  const OR=["Indicação de cliente","Site","Google","WhatsApp","Indicação de colega","Indicação de cliente","Site"];
  NOMES.forEach((n,i)=>{const d=8+i*4.3;const st=i%5===0?"Não atendemos":i%3===0?"Em conversa":"Consulta marcada";leads.push(L({id:"lh"+i,nome:n,tipo:i%6===0?"Empresa":"Pessoa física",telefone:"(11) 98500-"+String(1000+i*37),area:AREAS[[0,0,1,3,0,1,2,0,3][i%9]],unidade:i%4===1?"RJ":"SP",assunto:"",origem:OR[i%OR.length],status:st,criadoEm:D(d),respondidoEm:new Date(Date.now()-d*864e5+(15+i*11)*6e4).toISOString()}))});

  const NG=(o)=>Object.assign({},o,ex);
  const negocios=[
    NG({id:"n1",cliente:"Metalúrgica Irmãos Bassi Ltda.",tipo:"Empresa",telefone:"(11) 98600-5505",area:"Trabalhista",unidade:"SP",assunto:"Carteira de 6 reclamações",origem:"Indicação de colega",modelo:"Mensal (partido)",valor:5500,etapa:"contato",criadoEm:D(4),atualizadoEm:D(3)}),
    NG({id:"n2",cliente:"Patrícia Leme",tipo:"Pessoa física",telefone:"(11) 98600-6606",area:"Cível",unidade:"SP",assunto:"Revisão de financiamento",origem:"Google",etapa:"consulta",consultaEm:UT(1,11,0,"SP"),criadoEm:D(6),atualizadoEm:D(5)}),
    NG({id:"n3",cliente:"Condomínio Edifício Jardins",tipo:"Empresa",telefone:"(11) 98600-7707",area:"Cível",unidade:"SP",assunto:"Cobrança de inadimplentes",origem:"Site",etapa:"consulta",consultaEm:UT(2,16,0,"SP"),criadoEm:D(9),atualizadoEm:D(8)}),
    NG({id:"n4",cliente:"Gustavo Henrique Lima",tipo:"Pessoa física",telefone:"(11) 98600-9909",area:"Trabalhista",unidade:"SP",assunto:"Rescisão indireta por atraso de salário",origem:"Indicação de cliente",modelo:"Fixo + êxito",valor:3000,exitoPct:25,parcelas:3,etapa:"consultado",consultou:true,criadoEm:D(10),atualizadoEm:D(3)}),
    NG({id:"n5",cliente:"Instituto Educacional Novo Saber Ltda.",tipo:"Empresa",telefone:"(21) 98600-1011",area:"Trabalhista",unidade:"RJ",assunto:"Consultivo trabalhista e defesas",origem:"Indicação de colega",modelo:"Mensal (partido)",valor:4200,etapa:"proposta",consultou:true,criadoEm:D(18),atualizadoEm:D(6)}),
    NG({id:"n6",cliente:"Márcia Regina Toledo",tipo:"Pessoa física",telefone:"(11) 98600-1112",area:"Cível",unidade:"SP",assunto:"Divórcio consensual com partilha",origem:"Indicação de cliente",modelo:"Fixo",valor:12000,parcelas:4,etapa:"proposta",consultou:true,criadoEm:D(12),atualizadoEm:D(2)}),
    NG({id:"n7",cliente:"Eduardo Bastos Neto",tipo:"Pessoa física",telefone:"(11) 98600-1213",area:"Previdenciário",unidade:"SP",assunto:"Aposentadoria por tempo com período rural",origem:"Site",modelo:"Só êxito",exitoPct:30,etapa:"contrato",consultou:true,criadoEm:D(25),atualizadoEm:D(5),fechadoEm:D(5)}),
    NG({id:"n8",cliente:"Paulo Henrique Lessa",tipo:"Pessoa física",telefone:"(11) 98722-4407",area:"Penal",unidade:"SP",assunto:"Vítima de fraude bancária",origem:"Site",modelo:"Fixo",valor:15000,parcelas:3,etapa:"contrato",consultou:true,criadoEm:D(48),atualizadoEm:D(40),fechadoEm:D(40)}),
    NG({id:"n9",cliente:"Vanessa Quintela",tipo:"Pessoa física",telefone:"(11) 98600-1314",area:"Trabalhista",unidade:"SP",assunto:"Horas extras em banco",origem:"Google",modelo:"Fixo + êxito",valor:2500,exitoPct:25,etapa:"perdido",motivoPerda:"Fechou com outro escritório",consultou:true,criadoEm:D(40),atualizadoEm:D(30)}),
    NG({id:"n10",cliente:"Osvaldo Pereira",tipo:"Pessoa física",telefone:"(21) 98600-1415",area:"Previdenciário",unidade:"RJ",assunto:"Revisão de aposentadoria",origem:"Site",etapa:"perdido",motivoPerda:"Não tinha direito",consultou:true,criadoEm:D(35),atualizadoEm:D(28)}),
    NG({id:"n11",cliente:"Loja Vitrine Calçados ME",tipo:"Empresa",telefone:"(11) 98600-1516",area:"Cível",unidade:"SP",assunto:"Despejo de inquilino",origem:"WhatsApp",modelo:"Fixo",valor:6000,etapa:"perdido",motivoPerda:"Achou os honorários altos",consultou:true,criadoEm:D(30),atualizadoEm:D(20)})];
  clientes.find(c=>c.id==="c7").negocioId="n8";

  /* contratos de honorários com as parcelas */
  const parc=(n,valor,primeiroMes,diaV,pagas,forma)=>Array.from({length:n},(_,i)=>{const v=dia1(primeiroMes+i,diaV);return Object.assign({venc:v,valor},i<pagas?{pagoEm:addDias(v,i%3===2?2:0),forma:forma||"Pix"}:{})});
  const K=(o)=>Object.assign({status:"Ativo"},o,ex);
  const atrasoMes=(()=>{const x=new Date();return x.getDate()>12?0:-1})();
  const contratos=[
    K({id:"k1",clienteId:"c1",modelo:"Mensal (partido)",objeto:"Carteira trabalhista e consultivo de RH",mensal:6500,assinadoEm:D(1460),parcelas:parc(8,6500,-5,5,6,"Boleto")}),
    K({id:"k2",clienteId:"c2",processoId:"p4",modelo:"Fixo + êxito",objeto:"Ação de cobrança contra a incorporadora",valor:48000,exitoPct:10,exitoBase:1250000,assinadoEm:D(390),parcelas:parc(8,6000,-5+atrasoMes,1,5,"Transferência")}),
    K({id:"k3",clienteId:"c3",modelo:"Mensal (partido)",objeto:"Carteira trabalhista e cível do RJ",mensal:4800,assinadoEm:D(900),parcelas:parc(7,4800,-5,1,5,"Boleto")}),
    K({id:"k4",clienteId:"c4",processoId:"p8",modelo:"Só êxito",objeto:"Reclamação contra a Logística Paulista",exitoPct:30,exitoBase:95000,assinadoEm:D(480),parcelas:[]}),
    K({id:"k5",clienteId:"c5",processoId:"p9",modelo:"Fixo",objeto:"Divórcio e partilha",valor:18000,assinadoEm:D(255),parcelas:parc(6,3000,-4,15,4)}),
    K({id:"k6",clienteId:"c6",processoId:"p10",modelo:"Só êxito",objeto:"Aposentadoria especial",exitoPct:30,exitoBase:60000,assinadoEm:D(330),parcelas:[]}),
    K({id:"k7",clienteId:"c7",processoId:"p11",modelo:"Fixo",objeto:"Assistência à vítima no inquérito e na ação penal",valor:15000,assinadoEm:D(40),parcelas:parc(3,5000,-1,20,2)}),
    K({id:"k8",clienteId:"c8",processoId:"p12",modelo:"Fixo + êxito",objeto:"Reclamação trabalhista por assédio",valor:4500,exitoPct:25,exitoBase:80000,assinadoEm:D(190),parcelas:parc(3,1500,-6,10,3)}),
    K({id:"k9",clienteId:"c9",processoId:"p13",modelo:"Fixo",objeto:"Defesa no Juizado Especial",valor:9000,assinadoEm:D(150),parcelas:parc(3,3000,-4,10,3)}),
    K({id:"k10",clienteId:"c10",processoId:"p14",modelo:"Só êxito",objeto:"Restabelecimento do auxílio por incapacidade",exitoPct:30,exitoBase:42000,assinadoEm:D(610),parcelas:[]})];
  /* tira do futuro o que estaria pago antes de vencer */
  contratos.forEach(k=>k.parcelas.forEach(p=>{if(p.pagoEm&&daysAgo(p.pagoEm)<0){delete p.pagoEm;delete p.forma}}));

  const alvaras=[
    {id:"al1",processoId:"p14",clienteId:"c10",valor:38400,pct:30,honorarios:11520,data:D(3)},
    {id:"al2",processoId:"p15",clienteId:"c4",valor:21000,pct:30,honorarios:6300,data:D(52),repassadoEm:D(49)}].map(x=>Object.assign(x,ex));

  const campanhas=[
    {nome:"Advogado trabalhista São Paulo · busca",plataforma:"Google Ads",mes:M(0),investimento:1200,impressoes:9800,cliques:340,leads:14},
    {nome:"Advogado trabalhista São Paulo · busca",plataforma:"Google Ads",mes:M(1),investimento:1150,impressoes:9100,cliques:305,leads:11},
    {nome:"Advogado trabalhista São Paulo · busca",plataforma:"Google Ads",mes:M(2),investimento:1000,impressoes:8200,cliques:270,leads:9},
    {nome:"INSS negou benefício · Rio · busca",plataforma:"Google Ads",mes:M(0),investimento:600,impressoes:4100,cliques:150,leads:5},
    {nome:"INSS negou benefício · Rio · busca",plataforma:"Google Ads",mes:M(1),investimento:600,impressoes:3800,cliques:128,leads:3},
    {nome:"Artigo: prazo para entrar com ação trabalhista",plataforma:"Site (orgânico)",mes:M(0),investimento:0,impressoes:3100,cliques:420,leads:4},
    {nome:"Artigo: o que a empresa deve guardar para se defender",plataforma:"LinkedIn (conteúdo)",mes:M(1),investimento:0,impressoes:8200,cliques:190,leads:2}].map((c,i)=>Object.assign({id:"cp"+i},c,ex));

  const golpes=[
    {id:"g1",cliente:"José Carlos Antunes",canal:"WhatsApp",numero:"(21) 9 7720-1184",pedido:"Pix de custas",status:"Novo",data:Hh(28)},
    {id:"g2",cliente:"Marcos Tadeu Ribeiro",canal:"WhatsApp",numero:"(11) 9 4471-2208",pedido:"Pix para liberar alvará",status:"Cliente orientado",data:D(20)},
    {id:"g3",cliente:"Helena Duarte Pires",canal:"Ligação",numero:"(11) 9 3380-5521",pedido:"Dados bancários",status:"BO registrado",perdeu:false,data:D(64)}].map(x=>Object.assign(x,ex));

  return {v:SEMENTE_V,dia:hojeKey(),leads,negocios,clientes,processos,prazos,publicacoes,compromissos,contratos,alvaras,campanhas,golpes,config:{}};
}

const slow=setTimeout(()=>{if(!S.loaded){S.dbState="slow";render()}},10000);
if(MODO==="demo"){
  ligarDb(demoDb());
  if(logado()){ME.name=ESC.curto;ME.ok=true;entrar()}else showLogin();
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
