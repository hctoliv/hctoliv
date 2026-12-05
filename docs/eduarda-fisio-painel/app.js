(function(){
"use strict";
/* Painel Eduarda Cristina · Fisioterapia domiciliar (Belém-PA). Mesma base do painel Rosa França, adaptada para fisioterapia em casa. Sem comissão da agência. */
const LOJA={nome:"Eduarda Cristina",curto:"Eduarda",ig:"@eduardacrisfisio",wa:"5591985666656",crefito:"CREFITO 12 · 405202-F",cidade:"Belém-PA"};
const IC={
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 leads:'<path d="M5.5 18.5l1-3.4A7 7 0 1 1 9.2 18z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
 vendas:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
 agenda:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M8 14h3"/>',
 pacientes:'<path d="M12 21s-6.5-4.2-6.5-9.3A3.7 3.7 0 0 1 12 9.4a3.7 3.7 0 0 1 6.5 2.3C18.5 16.8 12 21 12 21z"/><path d="M7.5 13h2l1.2-2 2 4 1.3-2h2.5"/>',
 pacotes:'<rect x="3.5" y="6" width="17" height="13" rx="2"/><path d="M3.5 10h17M8 15h3"/>',
 alta:'<path d="M5 12.5l4 4L19 6.5"/>',
 indicacoes:'<circle cx="7" cy="8" r="3"/><circle cx="17" cy="8" r="3"/><path d="M2.5 19c.6-3 2.4-4.5 4.5-4.5s3.9 1.5 4.5 4.5M12.5 19c.6-3 2.4-4.5 4.5-4.5s3.9 1.5 4.5 4.5"/>',
 marketing:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
 instagram:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".7"/>',
 conexoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
 equipe:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const GRUPOS=[
 ["Principal",[["inicio","Visão geral"]]],
 ["Novos pacientes",[["leads","Contatos"],["vendas","Da avaliação ao pacote"]]],
 ["Atendimento",[["agenda","Agenda e rota"],["pacientes","Pacientes e evolução"],["pacotes","Pacotes e recibos"]]],
 ["Depois da alta",[["alta","Alta e retorno"],["indicacoes","Quem indica"]]],
 ["Marketing",[["marketing","Anúncios e canais"],["instagram","Instagram"]]],
 ["Conta",[["conexoes","Integrações"],["equipe","Equipe e acessos"]]]];
const VIEWS=GRUPOS.flatMap(g=>g[1].map(v=>[v[0],v[1],g[0]]));

/* O caminho de um paciente:
   contato (site "Onde dói?", WhatsApp, indicação) → avaliação em casa → plano e pacote → sessões com evolução → alta → retorno 30 e 90 dias */
const ETAPAS=[["contato","Primeiro contato"],["avaliacao","Avaliação marcada"],["avaliado","Avaliação feita"],["plano","Plano enviado"],["fechado","Pacote fechado"],["perdido","Não fechou"]];
const SES_ST=["Agendada","Confirmada","Realizada","Faltou","Cancelou com aviso","Remarcada"];
const TIPOS=["Sessão","Avaliação","Reavaliação"];
const ALTA_FASES=[["alta","Alta"],["d30","30 dias"],["d90","90 dias"],["fim","Concluído"]];
const QUEIXAS=["Joelho","Coluna lombar","Pescoço","Ombro","Quadril","Equilíbrio e quedas","Fôlego e cansaço","Pós-operatório","Pós-internação","AVC e neurológico"];
const AREAS=["Traumato-ortopedia","Cardiorrespiratória","Funcionalidade do idoso"];
const AREA_DE={"Joelho":0,"Coluna lombar":0,"Pescoço":0,"Ombro":0,"Quadril":0,"Pós-operatório":0,"Fôlego e cansaço":1,"Pós-internação":1,"Equilíbrio e quedas":2,"AVC e neurológico":2};
const ORIGENS=["Site (Onde dói?)","Instagram (sem anúncio)","Anúncio (Meta)","Google","Indicação médica","Indicação de paciente","Paciente que voltou"];
const CANAIS=[["Meta Ads","Anúncio (Meta)"],["Google Ads","Google"],["Instagram (sem anúncio)","Instagram (sem anúncio)"]];
const LEAD_STATUS=["Novo","Em conversa","Avaliação marcada","Sem interesse"];
const MOTIVOS=["Achou caro","Queria pelo plano de saúde","Bairro fora da área","Horário não serviu","Família decidiu esperar","Foi para clínica","Não respondeu mais"];
const PAGAMENTO=["Pix","Cartão de crédito","Cartão de débito","Dinheiro","Transferência"];
const COBERTURA=["Particular","Particular com reembolso"];
const PLANOS_REEMB=["","Unimed Belém","Bradesco Saúde","SulAmérica","Amil","Hapvida","Outro"];
const BAIRROS=["Umarizal","Nazaré","Batista Campos","Reduto","Cidade Velha","São Brás","Fátima","Marco","Pedreira","Souza","Canudos","Sacramenta","Telégrafo","Cremação","Jurunas","Guamá","Condor","Marambaia","Val-de-Cans","Ananindeua","Icoaraci"];
/* zonas para estimar o deslocamento entre uma casa e outra (minutos de carro em horário comum; exemplo, ajustar com a rotina real) */
const ZONA={"Umarizal":"Centro","Nazaré":"Centro","Batista Campos":"Centro","Reduto":"Centro","Cidade Velha":"Centro","São Brás":"Centro","Fátima":"Centro","Marco":"Leste","Pedreira":"Leste","Souza":"Leste","Canudos":"Leste","Sacramenta":"Leste","Telégrafo":"Leste","Cremação":"Sul","Jurunas":"Sul","Guamá":"Sul","Condor":"Sul","Marambaia":"BR","Val-de-Cans":"BR","Ananindeua":"BR","Icoaraci":"BR"};
const ZONA_COR={Centro:"#91656F",Leste:"#4E5842",Sul:"#B8976A",BR:"#5E7A8C"};
const DESLOC={"Centro|Centro":15,"Leste|Leste":15,"Sul|Sul":15,"BR|BR":20,"Centro|Leste":25,"Centro|Sul":20,"Leste|Sul":30,"BR|Leste":30,"BR|Centro":40,"BR|Sul":45};
const desloc=(a,b)=>{const za=ZONA[a]||"Centro",zb=ZONA[b]||"Centro";return DESLOC[za+"|"+zb]||DESLOC[zb+"|"+za]||30};
const SESSAO_MIN=60;      /* duração de uma sessão em casa */
const AVISO_H=12;         /* cancelamento com menos de 12 h conta a sessão do pacote (regra de exemplo, a confirmar) */
const VALIDADE_DIAS=60;   /* validade do pacote (exemplo) */
const PRECO={avulsa:150,avaliacao:150,p8:1120,p10:1300,p20:2400};
const S={leads:[],negocios:[],pacientes:[],sessoes:[],pacotes:[],indicadores:[],campanhas:[],instagram:[],config:{},loaded:false,db:null,dbState:"loading",periodo:"90",leadFiltro:"Todos",agVer:"proximas",pacFiltro:"Em tratamento",pctFiltro:"Ativos",altaFiltro:"Em andamento"};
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
const minResp=l=>l.respondidoEm?Math.max(0,(new Date(l.respondidoEm)-new Date(l.criadoEm))/6e4):null;
const fmtMin=m=>m==null?"—":m<60?Math.round(m)+" min":m<1440?(m/60).toLocaleString("pt-BR",{maximumFractionDigits:1})+" h":Math.round(m/1440)+" dias";
const waLink=(tel,msg)=>{const n=String(tel||"").replace(/\D/g,"");if(!n)return "";return "https://wa.me/"+(n.length<=11?"55"+n:n)+(msg?"?text="+encodeURIComponent(msg):"")};
const safeImg=u=>/^(img\/|https:\/\/)/.test(String(u||""))?u:"";
const primeiro=n=>String(n||"").split(" ")[0];
function toast(msg){const t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
const pacDe=id=>S.pacientes.find(p=>String(p.id)===String(id));
const pacNome=id=>{const p=pacDe(id);return p?p.nome:"paciente"};
const sessDe=pid=>S.sessoes.filter(s=>String(s.pacienteId)===String(pid)).sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio)));
const pacotesDe=pid=>S.pacotes.filter(k=>String(k.pacienteId)===String(pid)).sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio)));
const pacoteAtivo=pid=>pacotesDe(pid).filter(k=>k.status!=="Encerrado").pop();
const pacoteDe=id=>S.pacotes.find(k=>String(k.id)===String(id));
/* contam no pacote: sessões feitas e faltas sem aviso (cancelamento com aviso não conta) */
const sessPacote=k=>S.sessoes.filter(s=>String(s.pacoteId)===String(k.id));
const usadas=k=>sessPacote(k).filter(s=>s.status==="Realizada"||s.status==="Faltou").length;
const marcadas=k=>sessPacote(k).filter(s=>["Agendada","Confirmada"].includes(s.status)).length;
const saldo=k=>N(k.sessoes)-usadas(k);
const validade=k=>addDias(k.inicio,VALIDADE_DIAS);
const aReceber=k=>Math.max(0,N(k.valor)-N(k.pago));
const ativasSess=()=>S.sessoes.filter(s=>["Agendada","Confirmada"].includes(s.status));
const proxSess=pid=>sessDe(pid).find(s=>["Agendada","Confirmada"].includes(s.status));
const ultSess=pid=>sessDe(pid).filter(s=>s.status==="Realizada").pop();
const dorSerie=pid=>sessDe(pid).filter(s=>s.status==="Realizada"&&s.dor!=null&&s.dor!=="").map(s=>N(s.dor));
const zonaDe=b=>ZONA[b]||"Centro";
const bairroPill=b=>'<span class="bairro" style="--z:'+(ZONA_COR[zonaDe(b)]||"#91656F")+'">'+esc(b||"bairro?")+'</span>';
const thumb=(img,txt)=>{const u=safeImg(img);return u?'<img src="'+esc(u)+'" alt="" loading="lazy">':'<span class="ph0">'+esc(txt||"EC")+'</span>'};
const quem=p=>p.responsavel?p.responsavel+" ("+(p.parentesco||"familiar")+")":p.nome;
const telDe=p=>p.telResp||p.telefone;
/* reavaliação: a cada 10 sessões feitas ou 30 dias desde a última avaliação */
function precisaReav(p){if(p.status!=="Em tratamento")return false;const ref=[p.reavEm,p.inicio].filter(Boolean).sort().pop();const desde=sessDe(p.id).filter(s=>s.status==="Realizada"&&(!ref||s.inicio>ref)).length;return desde>=10||daysAgo(ref)>=30}
/* pendências de cada alta */
function pendAlta(p){const d=daysAgo(p.altaEm),a=p.pos||{},f=[];if(a.fim)return f;if(!a.d0)f.push("d0");if(d>=30&&!a.d30)f.push("d30");if(d>=90&&!a.d90)f.push("d90");return f}

/* ---------- regras de "deu bom ou ruim" ---------- */
function veredCanal(c){
  const leads=N(c.leads),inv=N(c.investimento);
  if(c.plataforma==="Instagram (sem anúncio)")return {nivel:"neutral",rot:"Sem custo",txt:"Post sem anúncio pago."};
  if(!leads)return {nivel:inv>0?"bad":"neutral",rot:inv>0?"Fraco":"Sem dados",txt:inv>0?"Gastou e ainda não trouxe contatos.":""};
  const cpl=inv/leads;
  if(cpl<=20)return {nivel:"good",rot:"Deu bom",txt:"Cada contato custou "+brl2(cpl)+"."};
  if(cpl<=40)return {nivel:"mid",rot:"Na média",txt:"Cada contato custou "+brl2(cpl)+". Dá para melhorar."};
  return {nivel:"bad",rot:"Caro",txt:"Cada contato custou "+brl2(cpl)+". Caro para um pacote de "+brl(PRECO.p10)+"."};
}

/* ---------- navegação ---------- */
function curView(){const h=(location.hash||"").slice(1);return VIEWS.some(v=>v[0]===h)?h:"inicio"}
function renderNav(){
  const c=curView();
  const amanha=diaKey(addDias(new Date().toISOString(),1));
  const badge={leads:S.leads.filter(l=>l.status==="Novo").length,
    agenda:S.sessoes.filter(s=>s.status==="Agendada"&&[hojeKey(),amanha].includes(diaKey(s.inicio))).length,
    pacientes:S.sessoes.filter(s=>s.status==="Realizada"&&!s.evolucao).length,
    pacotes:S.pacotes.filter(k=>k.status!=="Encerrado"&&(saldo(k)<=2||aReceber(k)>0)).length,
    alta:S.pacientes.filter(p=>p.status==="Alta"&&pendAlta(p).length).length};
  nav.innerHTML=GRUPOS.map(([g,items])=>'<div class="grp">'+esc(g)+'</div>'+items.map(([k,l])=>'<a href="#'+k+'" class="'+(k===c?"on":"")+'"'+(k===c?' aria-current="page"':"")+'>'+svg(k)+'<span>'+esc(l)+'</span>'+(badge[k]?'<span class="badge">'+badge[k]+'</span>':"")+'</a>').join("")).join("");
  const v=VIEWS.find(x=>x[0]===c);document.getElementById("crumb").innerHTML=esc(v[2])+' / <b>'+esc(v[1])+'</b>';
}
window.addEventListener("hashchange",()=>{document.getElementById("app").classList.remove("open");renderNav();render();window.scrollTo(0,0)});

function head(eyebrow,title,sub,actions){
  return '<div class="top"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+title+'</h1>'+(sub?'<p class="sub">'+esc(sub)+'</p>':"")+'</div><div class="controls">'+(actions||"")+'</div></div>';
}
/* conflitos de rota: tempo entre o fim de uma sessão e o começo da próxima menor que o deslocamento */
function rotaDia(k){
  const ss=ativasSess().concat(S.sessoes.filter(s=>s.status==="Realizada")).filter(s=>diaKey(s.inicio)===k).sort((a,b)=>String(a.inicio).localeCompare(String(b.inicio)));
  return ss.map((s,i)=>{const p=pacDe(s.pacienteId)||{};const ant=ss[i-1];let gap=null,prec=null;
    if(ant){const pa=pacDe(ant.pacienteId)||{};gap=Math.round((new Date(s.inicio)-new Date(ant.inicio))/6e4-SESSAO_MIN);prec=desloc(pa.bairro,p.bairro)}
    return {s,p,gap,prec,aperto:gap!=null&&gap<prec}});
}
function alertas(){
  const al=[];
  const amanha=diaKey(addDias(new Date().toISOString(),1));
  S.leads.filter(l=>l.status==="Novo"&&daysAgo(l.criadoEm)>1/12).forEach(l=>al.push(["bad",esc(l.nome)+" escreveu "+esc(ago(l.criadoEm))+(l.queixa?" ("+esc(l.queixa.toLowerCase())+")":"")+" e ainda está sem resposta.","leads"]));
  S.negocios.filter(n=>n.etapa==="plano"&&daysAgo(n.atualizadoEm)>3).forEach(n=>al.push(["mid","Plano de "+esc(n.paciente)+" ("+brl(n.valor)+") enviado "+esc(ago(n.atualizadoEm))+" e sem resposta.","vendas"]));
  S.negocios.filter(n=>n.etapa==="avaliado"&&daysAgo(n.atualizadoEm)>1).forEach(n=>al.push(["mid","Avaliação de "+esc(n.paciente)+" feita "+esc(ago(n.atualizadoEm))+". Falta mandar o plano e o valor do pacote.","vendas"]));
  S.sessoes.filter(s=>s.status==="Agendada"&&diaKey(s.inicio)===amanha).forEach(s=>al.push(["bad","Sessão de amanhã às "+hora(s.inicio)+" com "+esc(pacNome(s.pacienteId))+" ainda não foi confirmada.","agenda"]));
  S.sessoes.filter(s=>["Agendada","Confirmada"].includes(s.status)&&daysAgo(s.inicio)>.1).forEach(s=>al.push(["mid","A sessão de "+esc(pacNome(s.pacienteId))+" do dia "+esc(dt(s.inicio))+" não foi fechada como feita ou falta.","agenda"]));
  S.sessoes.filter(s=>s.status==="Realizada"&&!s.evolucao).forEach(s=>al.push(["bad","Falta registrar a evolução de "+esc(pacNome(s.pacienteId))+" ("+esc(dt(s.inicio))+"). O registro de cada atendimento é obrigatório.","pacientes"]));
  [hojeKey(),amanha].forEach(k=>rotaDia(k).filter(r=>r.aperto&&["Agendada","Confirmada"].includes(r.s.status)).forEach(r=>al.push(["mid","Rota apertada "+(k===hojeKey()?"hoje":"amanhã")+": até "+esc(r.p.bairro||"")+" às "+hora(r.s.inicio)+" sobram "+Math.max(0,r.gap)+" min e o trajeto leva uns "+r.prec+".","agenda"])));
  S.pacotes.filter(k=>k.status!=="Encerrado").forEach(k=>{const p=pacDe(k.pacienteId);if(!p)return;const sd=saldo(k);
    if(sd<=2&&p.status==="Em tratamento")al.push(["mid",esc(p.nome)+" tem "+(sd<=0?"o pacote no fim":"só "+sd+" sess"+(sd===1?"ão":"ões")+" no pacote")+". Hora de reavaliar e falar da renovação.","pacotes"]);
    if(aReceber(k)>0&&usadas(k)>=Math.ceil(N(k.sessoes)/2))al.push(["bad",esc(p.nome)+" já fez "+usadas(k)+" de "+int(k.sessoes)+" sessões e faltam "+brl(aReceber(k))+" do pacote.","pacotes"]);
    const v=daysAgo(validade(k));if(sd>0&&v>-7)al.push(["mid","O pacote de "+esc(p.nome)+" vence "+(v>0?"(já venceu)":esc(ago(validade(k))))+" com "+sd+" sessões sobrando.","pacotes"])});
  S.pacientes.filter(p=>p.status==="Em tratamento"&&!proxSess(p.id)).forEach(p=>al.push(["mid",esc(p.nome)+" está em tratamento e sem próxima sessão marcada.","agenda"]));
  S.pacientes.filter(precisaReav).forEach(p=>al.push(["mid","Hora de reavaliar "+esc(p.nome)+": dor, testes e metas do plano.","pacientes"]));
  S.pacientes.filter(p=>p.status==="Alta").forEach(p=>{const f=pendAlta(p);
    if(f.includes("d0"))al.push(["bad",esc(p.nome)+" teve alta "+esc(ago(p.altaEm))+" e ainda não recebeu o resumo e os exercícios de manutenção.","alta"]);
    if(f.includes("d30"))al.push(["mid","Um mês da alta de "+esc(p.nome)+": perguntar como está e pedir a avaliação no Google.","alta"]);
    if(f.includes("d90"))al.push(["mid","Três meses da alta de "+esc(p.nome)+": oferecer reavaliação de manutenção.","alta"])});
  return al;
}
function renderTop(){
  const al=alertas(),c=document.getElementById("sinoCnt");c.hidden=!al.length;c.textContent=al.length;
  document.getElementById("sinoPop").innerHTML='<div class="pop-h"><b>Avisos</b><span class="faint">'+al.length+' pendente'+(al.length===1?"":"s")+'</span></div>'+(al.length?'<ul>'+al.map(([n,t,v])=>'<li><a href="#'+v+'"><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+'</span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:16px">Nada pendente.</p>');
  const sel=document.getElementById("periodo");
  sel.innerHTML=[["30","Últimos 30 dias"],["90","Últimos 90 dias"],["tudo","Todo o histórico"]].map(([v,l])=>'<option value="'+v+'"'+(S.periodo===v?" selected":"")+'>'+l+'</option>').join("");
}
function exemploBanner(extra){
  const tem=[...S.leads,...S.negocios,...S.pacientes,...S.sessoes,...S.pacotes,...S.campanhas].some(x=>x.exemplo);
  return tem?'<div class="banner"><b>Dados de exemplo.</b><span>'+(extra||"Pacientes, valores e números abaixo são ilustrativos. Foto, CREFITO, bairros de atendimento e posts são reais. Os exemplos saem quando o WhatsApp, a agenda e o Meta forem conectados.")+'</span></div>':"";
}
function stateMsg(){
  if(S.dbState==="none")return '<div class="banner"><b>Sem acesso aos dados.</b><span>Entre com sua conta para ver e editar as informações do painel.</span></div>';
  if(S.dbState==="slow")return '<div class="banner"><b>Demorando para carregar.</b><span>Os dados ainda não chegaram. Confira a internet e abra a página de novo.</span></div>';
  if(S.dbState==="loading")return '<div class="banner"><b>Carregando dados…</b></div>';
  return "";
}
/* linha da dor (0 a 10) ao longo das sessões */
function spark(vals,w,h){
  w=w||160;h=h||40;if(vals.length<2)return '<span class="faint">poucas sessões</span>';
  const p=4,dx=(w-p*2)/(vals.length-1),y=v=>p+(h-p*2)*(1-N(v)/10);
  const pts=vals.map((v,i)=>[p+i*dx,y(v)]);
  const d=pts.map((q,i)=>(i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)).join(" ");
  const ult=pts[pts.length-1];
  return '<svg class="spark" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img" aria-label="Dor de '+vals[0]+' para '+vals[vals.length-1]+'"><line x1="'+p+'" x2="'+(w-p)+'" y1="'+(h-p)+'" y2="'+(h-p)+'" stroke="var(--line)"/><path d="'+d+'" fill="none" stroke="var(--mauve)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+ult[0]+'" cy="'+ult[1]+'" r="3.5" fill="var(--gold)"/></svg>';
}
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

/* ---------- visões ---------- */
const entradas=()=>{/* dinheiro que entrou: pagamentos de pacote, avaliações e sessões avulsas */
  const e=[];S.pacotes.forEach(k=>(k.pagamentos||[]).forEach(pg=>e.push([pg.data,N(pg.valor),k.pacienteId])));
  S.sessoes.filter(s=>s.status==="Realizada"&&!s.pacoteId&&N(s.valor)).forEach(s=>e.push([s.inicio,N(s.valor),s.pacienteId]));return e};
function proxDias(n){const out=[];for(let i=0;i<n;i++)out.push(diaKey(addDias(new Date().toISOString(),i)));return out}
const fmtCurto=v=>v>=1000?"R$ "+(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil":brl(v);
const rotaHtml=(k,compacto)=>{const r=rotaDia(k);if(!r.length)return '<div class="empty">Nenhum atendimento marcado.</div>';
  let km=0;r.forEach(x=>{if(x.prec)km+=x.prec});
  return '<ol class="rota">'+r.map(x=>{const st=x.s.status==="Realizada"?"good":x.s.status==="Confirmada"?"neutral":"mid";
    return (x.prec!=null?'<li class="trajeto'+(x.aperto?" aperto":"")+'"><span>'+(x.aperto?"Apertado: ":"")+"uns "+x.prec+" min de "+esc(x.s&&(pacDe(r[r.indexOf(x)-1].s.pacienteId)||{}).bairro||"")+" até "+esc(x.p.bairro||"")+(x.gap!=null?" · "+Math.max(0,x.gap)+" min livres":"")+'</span></li>':"")
     +'<li class="parada" style="--z:'+(ZONA_COR[zonaDe(x.p.bairro)]||"#91656F")+'"><b class="hr">'+hora(x.s.inicio)+'</b><span class="bd"><b>'+esc(x.p.nome||"")+'</b>'+(x.s.tipo&&x.s.tipo!=="Sessão"?' <span class="tag st">'+esc(x.s.tipo)+'</span>':"")+'<br><span class="faint">'+esc(x.p.bairro||"")+(compacto?"":" · "+esc(x.p.endereco||""))+' · '+esc(x.p.queixa||"")+'</span></span><span class="chip '+st+'">'+esc(x.s.status)+'</span></li>'}).join("")+'</ol>'
   +'<p class="faint">'+r.length+' atendimento'+(r.length===1?"":"s")+' · cerca de '+km+' min de carro entre as casas.</p>'};

function vInicio(){
  const leads=S.leads.filter(l=>inPeriod(l.criadoEm));
  const ativos=S.pacientes.filter(p=>p.status==="Em tratamento");
  const passadas=S.sessoes.filter(s=>["Realizada","Faltou","Cancelou com aviso"].includes(s.status)&&inPeriod(s.inicio));
  const feitas=passadas.filter(s=>s.status==="Realizada").length,faltas=passadas.filter(s=>s.status==="Faltou").length;
  const ent=entradas().filter(e=>inPeriod(e[0]));const caixa=ent.reduce((a,e)=>a+e[1],0);
  const dias7=proxDias(7);const sem=ativasSess().filter(s=>dias7.includes(diaKey(s.inicio)));
  const negs=S.negocios.filter(n=>inPeriod(n.criadoEm));
  const funil=[["Contatos",leads.length+negs.filter(n=>!n.leadId).length],["Avaliação marcada",negs.filter(n=>n.etapa!=="contato"||n.avaliou).length],["Avaliados",negs.filter(n=>["avaliado","plano","fechado"].includes(n.etapa)||n.avaliou).length],["Fecharam pacote",negs.filter(n=>n.etapa==="fechado").length]];
  const fmax=Math.max(funil[0][1],1);
  const al=alertas();
  const porOrigem={};leads.forEach(l=>{const k=l.origem||"—";porOrigem[k]=(porOrigem[k]||0)+1});
  const porQueixa={};leads.forEach(l=>{const k=l.queixa||"Outro";porQueixa[k]=(porQueixa[k]||0)+1});
  const vMes={};entradas().forEach(([d,v])=>{if(daysAgo(d)<0)return;const k=mesKey(d);vMes[k]=(vMes[k]||0)+v});
  const dorIni=[],dorAtu=[];ativos.forEach(p=>{const s=dorSerie(p.id);if(s.length>=2){dorIni.push(s[0]);dorAtu.push(s[s.length-1])}});
  const hoje=rotaDia(hojeKey());
  const hh=new Date().getHours();
  return head("Visão geral",(hh<12?"Bom dia":hh<18?"Boa tarde":"Boa noite")+", "+esc(LOJA.curto),"Quem você atende hoje e onde, o que precisa de atenção, e como vão os pacientes, os pacotes e os contatos novos.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Em tratamento",int(ativos.length),"pacientes com pacote ativo")
   +kpi("Próximos 7 dias",int(sem.length)+" sessões",int(sem.filter(s=>s.status==="Confirmada").length)+" já confirmadas")
   +kpi("Faltas",passadas.length?pct(faltas/passadas.length,0):"—",faltas+" de "+(feitas+faltas)+" sessões no período")
   +kpi("Dor média",dorIni.length?(media(dorIni).toLocaleString("pt-BR",{maximumFractionDigits:1})+" → "+media(dorAtu).toLocaleString("pt-BR",{maximumFractionDigits:1})):"—","da 1ª sessão para hoje, de 0 a 10")
   +kpi("Contatos novos",int(leads.length),int(leads.filter(l=>l.status==="Novo").length)+" esperando resposta")
   +kpi("Recebido",brl(caixa),"pacotes, avaliações e avulsas no período","accent")
   +'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Hoje na rua</h2><a class="btn sm" href="#agenda">Agenda e rota</a></div>'+(hoje.length?rotaHtml(hojeKey(),true):'<div class="empty">Nenhum atendimento hoje.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Precisa de atenção</h2><p>'+al.length+(al.length===1?" item":" itens")+'</p></div>'
   +(al.length?'<ul class="alerts">'+al.slice(0,7).map(([n,t,v])=>'<li><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span><a href="#'+v+'" style="color:inherit;text-decoration:none">'+t+'</a></span></li>').join("")+'</ul>':'<div class="empty">Tudo em dia.</div>')
   +'</section></div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Do contato ao pacote</h2><p>no período escolhido</p></div><div class="funnel">'
   +funil.map(([l,v])=>'<div class="row"><span>'+l+'</span><div class="bar"><span style="width:'+(v/fmax*100)+'%"></span></div><b class="num" style="text-align:right">'+int(v)+'</b></div>').join("")
   +'</div><p class="faint">'+(funil[0][1]?"De cada 10 contatos, "+Math.round(funil[3][1]/funil[0][1]*10)+" viraram pacote. A avaliação em casa é o que mais converte.":"")+'</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Onde dói</h2><p>queixas dos contatos do período</p></div>'+barras(Object.entries(porQueixa).sort((a,b)=>b[1]-a[1]).slice(0,7))+'</section>'
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>De onde vêm os contatos</h2><p>no período</p></div>'+barChart(Object.entries(porOrigem).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>({l:k.replace("Anúncio (Meta)","Meta").replace("Instagram (sem anúncio)","Instagram").replace("Site (Onde dói?)","Site").replace("Indicação médica","Médico").replace("Indicação de paciente","Paciente").replace("Paciente que voltou","Voltou"),v})),int,true)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Recebido por mês</h2><p>pacotes, avaliações e avulsas</p></div>'+barChart(Object.keys(vMes).sort().slice(-6).map(k=>({l:mesNome(k),v:vMes[k]})),fmtCurto)+'</section>'
   +'</div>';
}

function vLeads(){
  const filtros=["Todos",...LEAD_STATUS];
  let ls=S.leads.slice().sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
  if(S.leadFiltro!=="Todos")ls=ls.filter(l=>l.status===S.leadFiltro);
  const cont=k=>k==="Todos"?S.leads.length:S.leads.filter(l=>l.status===k).length;
  const per=S.leads.filter(l=>inPeriod(l.criadoEm));const rs=per.map(minResp).filter(x=>x!=null);const med=media(rs);const r30=rs.filter(x=>x<=30).length;
  const fam=per.filter(l=>l.paraQuem==="Para um familiar").length;
  const zonas={};per.forEach(l=>{const k=l.bairro?zonaDe(l.bairro):"Sem bairro";zonas[k]=(zonas[k]||0)+1});
  const fora=per.filter(l=>l.bairro&&!ZONA[l.bairro]).length;
  return head("Contatos","Quem pediu ajuda","Cada mensagem do “Onde dói?” do site e do WhatsApp, com quem é o paciente, idade, bairro e onde incomoda. É o que você precisa para marcar a avaliação em casa.",'<button class="btn pri" data-act="novoLead">Adicionar contato</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Contatos no período",int(per.length),int(per.filter(l=>l.status==="Novo").length)+" esperando resposta")+kpi("Tempo médio de resposta",fmtMin(med),"da mensagem até o primeiro retorno")+kpi("Respondidos em 30 min",rs.length?pct(r30/rs.length,0):"—","quem responde rápido marca mais avaliação")+kpi("Para um familiar",per.length?pct(fam/per.length,0):"—","filho ou neto escrevendo pelo pai ou avó")+kpi("Viraram avaliação",per.length?pct(per.filter(l=>l.status==="Avaliação marcada").length/per.length,0):"—","dos contatos do período","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Onde dói</h2><p>nos contatos do período</p></div>'+barras(Object.entries(per.reduce((m,l)=>{const k=l.queixa||"Outro";m[k]=(m[k]||0)+1;return m},{})).sort((a,b)=>b[1]-a[1]).slice(0,8))+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Região</h2><p>pelo bairro informado</p></div>'+barras(Object.entries(zonas).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[k==="BR"?"BR e Ananindeua":k,v,ZONA_COR[k]||"ink-faint"]))+'<p class="faint">'+(fora?fora+" contato"+(fora===1?"":"s")+" de bairro fora da lista de atendimento. ":"")+'Juntar pacientes da mesma região no mesmo turno economiza trânsito.</p></section></div>'
   +'<div class="chips-filter">'+filtros.map(f=>'<button data-act="filtroLead" data-v="'+esc(f)+'" class="'+(S.leadFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(ls.length?'<div class="leadlist">'+ls.map(l=>{
      const st=l.status==="Novo"?"bad":l.status==="Avaliação marcada"?"good":l.status==="Sem interesse"?"neutral":"mid";
      const pac=l.paraQuem==="Para um familiar"?(l.paciente||"familiar"):"o próprio";
      const msg="Oi, "+primeiro(l.nome)+"! Aqui é a Eduarda, fisioterapeuta. Recebi sua mensagem"+(l.queixa?" sobre "+l.queixa.toLowerCase():"")+(l.paraQuem==="Para um familiar"&&l.paciente?" do(a) "+l.paciente:"")+". O primeiro passo é uma avaliação em casa"+(l.bairro?", aí no "+l.bairro:"")+". Qual dia e turno ficam melhores?";
      return '<article class="lead"><div><div class="who"><b>'+esc(l.nome)+'</b><span class="chip '+st+'">'+esc(l.status)+'</span>'+(l.paraQuem==="Para um familiar"?'<span class="tag st">para um familiar</span>':"")+'</div>'
       +'<div class="ficha" style="margin:8px 0 6px">'+[l.queixa,"paciente: "+pac+(l.idade?", "+l.idade+" anos":"")].filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join("")+(l.bairro?bairroPill(l.bairro):"")+'</div>'
       +'<div class="faint">'+esc(l.telefone)+' · veio de <b>'+esc(l.origem||"—")+'</b>'+(l.campanha?' ('+esc(l.campanha)+')':"")+' · '+esc(ago(l.criadoEm))+(minResp(l)!=null?' · respondido em '+fmtMin(minResp(l)):"")+'</div></div>'
       +'<div class="acts"><select data-act="statusLead" data-id="'+esc(l.id)+'" aria-label="Situação do contato">'+LEAD_STATUS.map(s=>'<option'+(s===l.status?" selected":"")+'>'+s+'</option>').join("")+'</select>'
       +(l.telefone?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(l.telefone,msg))+'" data-act="respondeuLead" data-id="'+esc(l.id)+'">WhatsApp</a>':"")
       +(l.status!=="Avaliação marcada"&&l.status!=="Sem interesse"?'<button class="btn sm pri" data-act="leadParaNegocio" data-id="'+esc(l.id)+'">Marcar avaliação</button>':"")+'</div>'
       +(l.msg?'<div class="ia"><b>A mensagem:</b> '+esc(l.msg)+'</div>':"")+'</article>'}).join("")+'</div>'
     :'<div class="empty">Nenhum contato aqui. Quando o “Onde dói?” do site e o WhatsApp estiverem ligados, cada pedido novo aparece nesta lista sozinho.</div>');
}

function vVendas(){
  const cols=ETAPAS.map(([k,l])=>{const it=S.negocios.filter(n=>n.etapa===k&&(!["fechado","perdido"].includes(k)||daysAgo(n.atualizadoEm)<=30)).sort((a,b)=>String(b.atualizadoEm).localeCompare(String(a.atualizadoEm))).slice(0,6);return {k,l,it,tot:it.reduce((a,n)=>a+N(n.valor),0)}});
  const aberto=S.negocios.filter(n=>!["fechado","perdido"].includes(n.etapa));
  const fechMes=S.negocios.filter(n=>n.etapa==="fechado"&&daysAgo(n.fechadoEm)<=30);
  const ciclo=media(S.negocios.filter(n=>n.etapa==="fechado"&&inPeriod(n.fechadoEm)).map(n=>diasEntre(n.criadoEm,n.fechadoEm)).filter(x=>x!=null));
  const avals=S.negocios.filter(n=>n.avaliou&&inPeriod(n.atualizadoEm));const conv=avals.filter(n=>n.etapa==="fechado").length;
  return head("Da avaliação ao pacote","Do contato ao tratamento","Primeiro a avaliação em casa ("+brl(PRECO.avaliacao)+", abatida se fechar o pacote). Depois o plano com metas e o pacote. Arraste o cartão ou mude a etapa nele.",'<button class="btn pri" data-act="novoNegocio">Novo paciente em potencial</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Em andamento",int(aberto.length),brl(aberto.reduce((a,n)=>a+N(n.valor),0))+" em planos")+kpi("Avaliações marcadas",int(cols[1].it.length),"próximas avaliações em casa")+kpi("Avaliação que vira pacote",avals.length?pct(conv/avals.length,0):"—",conv+" de "+avals.length+" avaliados no período")+kpi("Tempo até fechar",ciclo!=null?Math.round(ciclo)+" dias":"—","do contato ao pacote")+kpi("Pacotes em 30 dias",int(fechMes.length),brl(fechMes.reduce((a,n)=>a+N(n.valor),0))+" fechados","accent")+'</div>'
   +'<div class="board">'+cols.map(c=>'<div class="col" data-col="'+c.k+'"><div class="col-h"><b>'+esc(c.l)+' · '+c.it.length+'</b><span class="num">'+(c.tot?brl(c.tot):"")+'</span></div>'
     +(c.it.length?c.it.map(n=>{const temPac=S.pacientes.some(p=>p.negocioId===n.id);return '<div class="card" draggable="true" data-neg="'+esc(n.id)+'" title="Toque para editar"><span class="t">'+esc(n.paciente)+(n.idade?' <span class="faint">· '+int(n.idade)+' anos</span>':"")+'</span><span class="carro">'+esc(n.queixa||"queixa a definir")+(n.responsavel?" · fala com "+esc(n.responsavel):"")+'</span>'
       +'<span style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">'+bairroPill(n.bairro)+(n.plano?'<span class="faint">'+esc(n.plano)+'</span>':"")+'</span>'
       +'<div class="meta"><b class="num">'+(N(n.valor)?brl(n.valor):"sem valor")+'</b><span class="tag">'+esc(n.origem||"—")+'</span></div>'
       +(n.etapa==="avaliacao"&&n.avaliacaoEm?'<span class="chip mid" style="align-self:flex-start">avaliação '+esc(dt(n.avaliacaoEm))+' às '+hora(n.avaliacaoEm)+'</span>':"")
       +(n.etapa==="perdido"&&n.motivoPerda?'<span class="chip bad" style="align-self:flex-start">'+esc(n.motivoPerda)+'</span>':"")
       +'<div class="meta"><span class="faint">'+(n.etapa==="fechado"?"fechou "+esc(dt(n.fechadoEm)):"mexido "+esc(ago(n.atualizadoEm)))+'</span>'
       +'<select data-act="etapaNeg" data-id="'+esc(n.id)+'" aria-label="Mudar etapa">'+ETAPAS.map(([k,l])=>'<option value="'+k+'"'+(k===n.etapa?" selected":"")+'>'+l+'</option>').join("")+'</select></div>'
       +(n.etapa==="avaliado"&&n.telefone?'<a class="btn sm st" target="_blank" rel="noopener" data-act="enviouPlano" data-id="'+esc(n.id)+'" href="'+esc(waLink(n.telefone,"Oi, "+primeiro(n.responsavel||n.paciente)+"! Como combinamos na avaliação, a proposta para "+(n.responsavel?n.paciente:"você")+": "+(n.plano||"10 sessões, 2 vezes por semana")+", em casa, por "+brl(n.valor)+" (a avaliação já entra abatida). A meta das primeiras semanas é "+(n.meta||"diminuir a dor e voltar a fazer as atividades do dia a dia com segurança")+". Podemos começar?"))+'">Mandar o plano</a>':"")
       +(n.etapa==="fechado"&&!temPac?'<button class="btn sm pri" data-act="abrirPaciente" data-id="'+esc(n.id)+'">Abrir prontuário</button>':"")
       +(n.etapa==="fechado"&&temPac?'<a class="btn sm" href="#pacientes">Ver paciente</a>':"")+'</div>'}).join(""):'<p class="faint" style="padding:4px">Vazio</p>')
     +'</div>').join("")+'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Tabela de referência</h2><p>valores de exemplo, editar com a Eduarda</p></div><ul class="wlist">'
   +[["Avaliação em casa",PRECO.avaliacao,"abatida se fechar pacote"],["Sessão avulsa",PRECO.avulsa,"60 min, em casa"],["Pacote 8 sessões",PRECO.p8,"1x por semana, 2 meses"],["Pacote 10 sessões",PRECO.p10,"2x por semana, o mais pedido"],["Pacote 20 sessões",PRECO.p20,"pós-operatório e neurológico"]].map(([l,v,h])=>'<li><span>'+esc(l)+'<br><span class="faint">'+esc(h)+'</span></span><b class="num">'+brl(v)+'</b></li>').join("")+'</ul></section>'
   +(()=>{const ps=S.negocios.filter(n=>n.etapa==="perdido"&&inPeriod(n.atualizadoEm));if(!ps.length)return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2></div><div class="empty">Ninguém perdido no período.</div></section>';const m={};ps.forEach(n=>{const k=n.motivoPerda||"Sem motivo anotado";m[k]=(m[k]||0)+1});
      return '<section class="panel"><div class="panel-h"><h2>Por que não fechou</h2><p>'+ps.length+' paciente'+(ps.length===1?"":"s")+'</p></div>'+barras(Object.entries(m).sort((a,b)=>b[1]-a[1]),null,"bad")+'<p class="faint">Quem queria pelo plano de saúde costuma fechar quando entende o reembolso: o recibo sai pronto do painel com CREFITO e as datas.</p></section>'})()
   +'</div>';
}

function vAgenda(){
  const dias=proxDias(7);
  let ss=S.agVer==="proximas"?S.sessoes.filter(s=>(daysAgo(s.inicio)<.5||["Agendada","Confirmada"].includes(s.status))&&daysAgo(s.inicio)>-7):S.sessoes.filter(s=>daysAgo(s.inicio)>=.5&&!["Agendada","Confirmada"].includes(s.status));
  ss=ss.sort((a,b)=>S.agVer==="proximas"?String(a.inicio).localeCompare(String(b.inicio)):String(b.inicio).localeCompare(String(a.inicio)));
  if(S.agVer!=="proximas")ss=ss.slice(0,30);
  const grupos={};ss.forEach(s=>{const k=diaKey(s.inicio);(grupos[k]=grupos[k]||[]).push(s)});
  const sem=ativasSess().filter(s=>dias.includes(diaKey(s.inicio)));
  const conf=sem.filter(s=>s.status==="Confirmada").length;
  const passadas=S.sessoes.filter(s=>["Realizada","Faltou","Cancelou com aviso"].includes(s.status)&&inPeriod(s.inicio));const faltas=passadas.filter(s=>s.status==="Faltou").length;const canc=passadas.filter(s=>s.status==="Cancelou com aviso").length;
  let trans=0;dias.forEach(k=>rotaDia(k).forEach(r=>{if(r.prec)trans+=r.prec}));
  const cel=k=>{const r=rotaDia(k);const n=r.length;const zs=[...new Set(r.map(x=>zonaDe(x.p.bairro)))];const w=new Date(k+"T12:00:00").getDay();
    return '<div class="dia'+(k===hojeKey()?" hoje":"")+(w===0?" off":"")+'"><span class="dn">'+(k===hojeKey()?"hoje":SEMANA[w])+' <b>'+Number(k.slice(8))+'</b></span><span class="q">'+(w===0&&!n?"folga":n?n+" atend.":"livre")+'</span><span class="zs">'+zs.map(z=>'<i title="'+esc(z)+'" style="background:'+ZONA_COR[z]+'"></i>').join("")+'</span>'+(r.some(x=>x.aperto&&["Agendada","Confirmada"].includes(x.s.status))?'<span class="aviso">rota apertada</span>':"")+'</div>'};
  const card=s=>{const p=pacDe(s.pacienteId)||{};const k=pacoteDe(s.pacoteId);const late=["Agendada","Confirmada"].includes(s.status)&&daysAgo(s.inicio)>.1;
    const st=s.status==="Realizada"?"good":s.status==="Faltou"?"bad":["Confirmada","Remarcada","Cancelou com aviso"].includes(s.status)?"neutral":"mid";
    const nS=k?sessPacote(k).filter(x=>x.inicio<=s.inicio&&["Realizada","Faltou","Agendada","Confirmada"].includes(x.status)).length:0;
    const amanha=diaKey(s.inicio)===diaKey(addDias(new Date().toISOString(),1));
    const msgConf="Oi, "+primeiro(quem(p))+"! Confirmando a fisioterapia "+(p.responsavel?"do(a) "+primeiro(p.nome)+" ":"")+(amanha?"amanhã":"no dia "+dtFull(s.inicio))+" às "+hora(s.inicio)+", aí em casa"+(p.bairro?" ("+p.bairro+")":"")+". Roupa confortável e um espaço livre já ajudam. Posso confirmar?";
    return '<article class="sess" style="--c:'+(ZONA_COR[zonaDe(p.bairro)]||"#91656F")+'"><div class="hr">'+hora(s.inicio)+'<small>'+int(s.min||SESSAO_MIN)+' min</small></div>'
     +'<div class="bd"><div class="who"><b>'+esc(p.nome||"")+'</b><span class="chip '+st+'">'+esc(late?"Sem fechamento":s.status)+'</span>'+(s.tipo&&s.tipo!=="Sessão"?'<span class="tag st">'+esc(s.tipo)+'</span>':"")+(k?'<span class="tag">sessão '+nS+' de '+int(k.sessoes)+'</span>':"")+'</div>'
     +'<div class="faint">'+bairroPill(p.bairro)+' '+esc(p.endereco||"")+' · '+esc(p.queixa||"")+(p.responsavel?' · fala com '+esc(p.responsavel):"")+'</div>'
     +'<div class="ficha">'+(k?'<span class="'+(aReceber(k)?"no":"ok")+'">Pacote '+(aReceber(k)?"com "+brl(aReceber(k))+" a receber":"pago")+'</span>':'<span class="'+(N(s.valor)?"ok":"no")+'">'+(s.tipo==="Avaliação"?"Avaliação ":"Avulsa ")+(N(s.valor)?brl(s.valor):"sem valor")+'</span>')
     +(s.status==="Realizada"?'<span class="'+(s.evolucao?"ok":"no")+'">'+(s.evolucao?"Evolução registrada":"Falta a evolução")+'</span>'+(s.dor!=null&&s.dor!==""?'<span>Dor '+int(s.dor)+'/10</span>':""):"")
     +(["Agendada","Confirmada"].includes(s.status)&&s.status==="Confirmada"?'<span class="ok">Confirmada '+esc(ago(s.confirmadaEm))+'</span>':"")+'</div>'
     +(s.status==="Realizada"&&s.evolucao?'<div class="evo">'+esc(s.evolucao)+'</div>':"")+'</div>'
     +'<div class="acts">'+(["Agendada","Confirmada"].includes(s.status)?(s.status==="Agendada"&&telDe(p)?'<a class="btn sm wa" target="_blank" rel="noopener" data-act="confirmarSess" data-id="'+esc(s.id)+'" href="'+esc(waLink(telDe(p),msgConf))+'">Confirmar</a>':"")
       +'<button class="btn sm pri" data-act="concluirSess" data-id="'+esc(s.id)+'">Feita: evolução</button><button class="btn sm" data-act="faltouSess" data-id="'+esc(s.id)+'">Faltou ou cancelou</button>':"")
       +(s.status==="Realizada"&&!s.evolucao?'<button class="btn sm pri" data-act="evolSess" data-id="'+esc(s.id)+'">Registrar evolução</button>':"")
       +'<button class="btn sm" data-act="editarSess" data-id="'+esc(s.id)+'">Editar</button></div></article>'};
  const rotaHoje=rotaDia(hojeKey());
  return head("Agenda e rota","Casa por casa","Atendimentos por dia, com o bairro e o tempo de carro entre uma casa e outra. Confirmação vai pelo WhatsApp na véspera. Ao terminar, “Feita” já pede a dor e a evolução da sessão.",'<button class="btn pri" data-act="novaSessao">Marcar atendimento</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Próximos 7 dias",int(sem.length),"atendimentos marcados")+kpi("No trânsito",int(trans)+" min","estimativa entre as casas na semana")+kpi("Confirmadas",sem.length?pct(conf/sem.length,0):"—",conf+" de "+sem.length+" da semana")+kpi("Faltas",passadas.length?pct(faltas/passadas.length,0):"—",faltas+" sem aviso · "+canc+" cancelaram com aviso")+kpi("Regra de falta",AVISO_H+" h","cancelou depois disso, a sessão conta no pacote","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Semana</h2><p>atendimentos e regiões por dia</p></div><div class="semana">'+dias.map(cel).join("")+'</div>'
   +'<div class="legenda">'+Object.keys(ZONA_COR).map(z=>'<span><i style="background:'+ZONA_COR[z]+'"></i>'+(z==="BR"?"BR e Ananindeua":z==="Centro"?"Centro e Nazaré":z==="Leste"?"Marco e Pedreira":"Cremação e Guamá")+'</span>').join("")+'</div></section>'
   +'<section class="panel"><div class="panel-h"><h2>Rota de hoje</h2><p>'+rotaHoje.length+' casa'+(rotaHoje.length===1?"":"s")+'</p></div>'+(rotaHoje.length?rotaHtml(hojeKey()):'<div class="empty">Nenhum atendimento hoje.</div>')+'</section></div>'
   +'<div class="chips-filter">'+[["proximas","Próximos 7 dias"],["passadas","Já aconteceram"]].map(([v,l])=>'<button data-act="agVer" data-v="'+v+'" class="'+(S.agVer===v?"on":"")+'">'+l+'</button>').join("")+'</div>'
   +(ss.length?Object.keys(grupos).map(k=>'<div class="ag-dia"><h3><b>'+esc(diaNome(k))+'</b> '+grupos[k].length+' atendimento'+(grupos[k].length===1?"":"s")+'</h3>'+grupos[k].map(card).join("")+'</div>').join("")
    :'<div class="empty">Nenhum atendimento aqui.</div>');
}

function vPacientes(){
  let ps=S.pacientes.slice();
  const f=S.pacFiltro;
  if(f==="Em tratamento")ps=ps.filter(p=>p.status==="Em tratamento");else if(f==="Pausados")ps=ps.filter(p=>p.status==="Pausado");else if(f==="Com pendência")ps=ps.filter(p=>precisaReav(p)||sessDe(p.id).some(s=>s.status==="Realizada"&&!s.evolucao));
  ps.sort((a,b)=>String(a.nome).localeCompare(String(b.nome)));
  const ativos=S.pacientes.filter(p=>p.status==="Em tratamento");
  const semEvo=S.sessoes.filter(s=>s.status==="Realizada"&&!s.evolucao).length;
  const metas=ativos.flatMap(p=>p.objetivos||[]);const metasOk=metas.filter(m=>m.ok).length;
  const queda=[];ativos.forEach(p=>{const s=dorSerie(p.id);if(s.length>=2)queda.push(s[0]-s[s.length-1])});
  const area={};ativos.forEach(p=>{const k=p.area||"—";area[k]=(area[k]||0)+1});
  const card=p=>{const ss=sessDe(p.id);const feitas=ss.filter(s=>s.status==="Realizada");const k=pacoteAtivo(p.id);const ds=dorSerie(p.id);const prox=proxSess(p.id);const t=p.testes||{};const obj=p.objetivos||[];const pend=feitas.filter(s=>!s.evolucao).length;
    const ult=feitas[feitas.length-1];
    return '<article class="pac"><div class="pac-h"><div class="mini">'+thumb(null,iniciais(p.nome))+'<div style="min-width:0"><div class="who"><b>'+esc(p.nome)+'</b><span class="faint">'+int(p.idade)+' anos</span><span class="chip '+(p.status==="Em tratamento"?"good":p.status==="Pausado"?"mid":"neutral")+'">'+esc(p.status)+'</span>'+(precisaReav(p)?'<span class="chip mid">reavaliar</span>':"")+(pend?'<span class="chip bad">'+pend+' sem evolução</span>':"")+'</div>'
      +'<div class="faint">'+esc(p.queixa||"")+(p.diagnostico?' · '+esc(p.diagnostico):"")+' · '+esc(p.area||"")+'</div>'
      +'<div class="faint">'+bairroPill(p.bairro)+' '+(p.responsavel?'fala com '+esc(p.responsavel)+' ('+esc(p.parentesco||"familiar")+') · ':"")+(p.indicadoPor?'indicado por '+esc(p.indicadoPor)+' · ':"")+esc(p.cobertura||"Particular")+(p.planoReemb?' ('+esc(p.planoReemb)+')':"")+'</div></div></div>'
      +'<div class="controls"><button class="btn sm" data-act="verEvol" data-id="'+esc(p.id)+'">Prontuário</button>'+(telDe(p)?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(telDe(p),"Oi, "+primeiro(quem(p))+"! Os exercícios para fazer em casa até a próxima sessão: "+(p.exercicios||"")+" Se sentir dor forte ou tontura, pare e me avise."))+'">Exercícios de casa</a>':"")+'<button class="btn sm" data-act="editarPac" data-id="'+esc(p.id)+'">Editar</button></div></div>'
      +'<div class="pac-g">'
      +'<div class="cx"><span class="l">Dor (0 a 10)</span>'+(ds.length?'<b class="big">'+ds[0]+' <span class="seta">→</span> '+ds[ds.length-1]+'</b>':'<b class="big">—</b>')+spark(ds)+'</div>'
      +'<div class="cx"><span class="l">Teste de levantar e andar (TUG)</span><b class="big">'+(t.tugIni?num1(t.tugIni)+" s":"—")+(t.tugAtual?' <span class="seta">→</span> '+num1(t.tugAtual)+' s':"")+'</b><span class="faint">'+(t.tugAtual&&t.tugIni?(t.tugAtual<t.tugIni?"mais rápido, menos risco de queda":"igual ou mais lento"):"acima de 12 s pede atenção para queda")+'</span></div>'
      +'<div class="cx"><span class="l">Sentar e levantar em 30 s</span><b class="big">'+(t.slIni!=null&&t.slIni!==""?int(t.slIni):"—")+(t.slAtual?' <span class="seta">→</span> '+int(t.slAtual):"")+'</b><span class="faint">força das pernas</span></div>'
      +'<div class="cx"><span class="l">Pacote</span>'+(k?'<b class="big">'+usadas(k)+' de '+int(k.sessoes)+'</b><div class="dots">'+Array.from({length:N(k.sessoes)},(_,i)=>'<i class="'+(i<usadas(k)?"u":i<usadas(k)+marcadas(k)?"m":"")+'"></i>').join("")+'</div>':'<b class="big">—</b><span class="faint">sem pacote ativo</span>')+'</div>'
      +'</div>'
      +(obj.length?'<div class="metas"><span class="l">Metas do plano</span>'+obj.map((m,i)=>'<label class="meta-i'+(m.ok?" ok":"")+'"><input type="checkbox" data-act="metaPac" data-id="'+esc(p.id)+'" data-i="'+i+'"'+(m.ok?" checked":"")+'> '+esc(m.t)+'</label>').join("")+'</div>':"")
      +'<div class="faint">'+(ult?'Última sessão '+esc(dt(ult.inicio))+(ult.evolucao?': “'+esc(ult.evolucao.slice(0,140))+(ult.evolucao.length>140?"…":"")+'”':""):"Ainda sem sessão feita")+(prox?' · próxima '+esc(diaNome(diaKey(prox.inicio)).toLowerCase())+' às '+hora(prox.inicio):p.status==="Em tratamento"?' · <b style="color:var(--bad)">sem próxima sessão</b>':"")+'</div>'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap">'+(p.status==="Em tratamento"?(!prox?'<button class="btn sm pri" data-act="agendarPac" data-id="'+esc(p.id)+'">Marcar sessão</button>':"")+(precisaReav(p)?'<button class="btn sm st" data-act="reavPac" data-id="'+esc(p.id)+'">Registrar reavaliação</button>':"")+'<button class="btn sm" data-act="altaPac" data-id="'+esc(p.id)+'">Dar alta</button>':"")+'</div></article>'};
  return head("Pacientes e evolução","Cada paciente, sessão a sessão","O prontuário de cada um: queixa, metas do plano, dor de 0 a 10 em cada sessão, testes de equilíbrio e força, e o que foi feito. A reavaliação aparece a cada 10 sessões ou 30 dias.",'<button class="btn pri" data-act="novoPac">Cadastrar paciente</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Em tratamento",int(ativos.length),int(S.pacientes.filter(p=>p.status==="Pausado").length)+" pausados")+kpi("Dor caiu em média",queda.length?media(queda).toLocaleString("pt-BR",{maximumFractionDigits:1})+" pontos":"—","da 1ª sessão até a última")+kpi("Metas atingidas",metas.length?pct(metasOk/metas.length,0):"—",metasOk+" de "+metas.length+" metas dos pacientes ativos")+kpi("Reavaliações a fazer",int(ativos.filter(precisaReav).length),"10 sessões ou 30 dias")+kpi("Sessões sem evolução",int(semEvo),semEvo?"registre hoje, o COFFITO exige":"prontuário em dia","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Por área</h2><p>pacientes em tratamento</p></div>'+barras(Object.entries(area).sort((a,b)=>b[1]-a[1]),null,"mauve")+'</section>'
   +'<div class="chips-filter">'+["Em tratamento","Com pendência","Pausados","Todos"].map(x=>'<button data-act="filtroPac" data-v="'+x+'" class="'+(S.pacFiltro===x?"on":"")+'">'+x+'</button>').join("")+'</div>'
   +(ps.length?'<div class="pacs">'+ps.map(card).join("")+'</div>':'<div class="empty">Ninguém aqui.</div>');
}
const num1=v=>N(v).toLocaleString("pt-BR",{maximumFractionDigits:1});

function vPacotes(){
  let ks=S.pacotes.slice();
  if(S.pctFiltro==="Ativos")ks=ks.filter(k=>k.status!=="Encerrado");else if(S.pctFiltro==="A receber")ks=ks.filter(k=>aReceber(k)>0);else if(S.pctFiltro==="Acabando")ks=ks.filter(k=>k.status!=="Encerrado"&&saldo(k)<=2);
  ks.sort((a,b)=>saldo(a)-saldo(b));
  const ativos=S.pacotes.filter(k=>k.status!=="Encerrado");
  const ent=entradas();const mesE=ent.filter(e=>mesKey(e[0])===mesKey(new Date().toISOString())).reduce((a,e)=>a+e[1],0);
  const rec=S.pacotes.reduce((a,k)=>a+aReceber(k),0);
  const vend=S.pacotes.filter(k=>inPeriod(k.inicio));
  const tk=media(vend.map(k=>N(k.valor)));
  const fim=S.pacotes.filter(k=>k.status==="Encerrado"&&inPeriod(k.fimEm));const renov=fim.filter(k=>k.renovou).length;
  const reemb=S.pacientes.filter(p=>p.cobertura==="Particular com reembolso"&&p.status==="Em tratamento").length;
  const linha=k=>{const p=pacDe(k.pacienteId)||{};const u=usadas(k),m=marcadas(k),sd=saldo(k);const v=validade(k);const vd=-daysAgo(v);
    return '<article class="pkt"><div class="pkt-h"><div><div class="who"><b>'+esc(p.nome||"")+'</b><span class="faint">'+esc(k.nome||int(k.sessoes)+" sessões")+'</span>'+(k.status==="Encerrado"?'<span class="chip neutral">encerrado</span>':sd<=0?'<span class="chip bad">acabou</span>':sd<=2?'<span class="chip mid">'+sd+' restante'+(sd===1?"":"s")+'</span>':'<span class="chip good">'+sd+' restantes</span>')+(p.cobertura==="Particular com reembolso"?'<span class="tag st">reembolso '+esc(p.planoReemb||"")+'</span>':"")+'</div>'
      +'<div class="faint">desde '+esc(dtFull(k.inicio))+(k.status!=="Encerrado"?' · vale até '+esc(dtFull(v))+(vd<15?' <b style="color:var(--'+(vd<0?"bad":"mid")+')">('+(vd<0?"venceu":"faltam "+Math.ceil(vd)+" dias")+')</b>':""):"")+'</div></div>'
      +'<div class="vals"><b class="num">'+brl(k.valor)+'</b><span class="faint">'+(aReceber(k)?'<b style="color:var(--bad)">'+brl(aReceber(k))+' a receber</b>':"pago")+(k.forma?' · '+esc(k.forma):"")+'</span></div></div>'
      +'<div class="dots lg">'+Array.from({length:N(k.sessoes)},(_,i)=>'<i class="'+(i<u?"u":i<u+m?"m":"")+'"></i>').join("")+'</div>'
      +'<div class="faint">'+u+' feita'+(u===1?"":"s")+' · '+m+' marcada'+(m===1?"":"s")+' · '+Math.max(0,sd-m)+' para marcar'+(sessPacote(k).some(s=>s.status==="Faltou")?' · '+sessPacote(k).filter(s=>s.status==="Faltou").length+' falta(s) contada(s)':"")+'</div>'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap">'+(aReceber(k)?'<button class="btn sm pri" data-act="pagarPkt" data-id="'+esc(k.id)+'">Registrar pagamento</button>'+(telDe(p)?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(telDe(p),"Oi, "+primeiro(quem(p))+"! Tudo bem? Passando para lembrar do restante do pacote de fisioterapia"+(p.responsavel?" do(a) "+primeiro(p.nome):"")+": "+brl(aReceber(k))+". Pode ser no Pix (91) 98566-6656. Obrigada!"))+'">Lembrar</a>':""):"")
      +'<button class="btn sm" data-act="reciboPkt" data-id="'+esc(k.id)+'">Recibo'+(p.cobertura==="Particular com reembolso"?" para reembolso":"")+'</button>'
      +(k.status!=="Encerrado"&&sd<=2&&telDe(p)?'<a class="btn sm st" target="_blank" rel="noopener" data-act="ofereceuRenov" data-id="'+esc(k.id)+'" href="'+esc(waLink(telDe(p),"Oi, "+primeiro(quem(p))+"! "+(p.responsavel?primeiro(p.nome)+" está":"Você está")+" com "+(sd<=0?"o pacote no fim":sd+" sess"+(sd===1?"ão":"ões")+" no pacote")+". Na próxima vou reavaliar e te mostro a evolução. Para não parar no meio, dá para renovar com mais 10 sessões. Quer que eu já reserve os horários?"))+'">Oferecer renovação</a>':"")
      +(k.status!=="Encerrado"?'<button class="btn sm" data-act="renovarPkt" data-id="'+esc(k.id)+'">'+(sd<=0?"Encerrar ou renovar":"Renovar")+'</button>':"")
      +'<button class="btn sm" data-act="editarPkt" data-id="'+esc(k.id)+'">Editar</button></div></article>'};
  return head("Pacotes e recibos","O que foi vendido e o que falta","Cada pacote com as sessões feitas, marcadas e livres, a validade e o que falta receber. Falta sem aviso conta como sessão. O recibo sai pronto com CREFITO e as datas, para o paciente pedir reembolso ao plano.",'<button class="btn pri" data-act="novoPkt">Vender pacote</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Recebido no mês",brl(mesE),"pacotes, avaliações e avulsas")+kpi("A receber",brl(rec),int(S.pacotes.filter(k=>aReceber(k)>0).length)+" pacote(s) com parcela")+kpi("Pacotes ativos",int(ativos.length),ativos.reduce((a,k)=>a+Math.max(0,saldo(k)),0)+" sessões ainda por fazer")+kpi("Valor médio",tk!=null?brl(tk):"—","dos pacotes vendidos no período")+kpi("Renovaram",fim.length?pct(renov/fim.length,0):"—",renov+" de "+fim.length+" que terminaram")+kpi("Pedem reembolso",int(reemb),"pacientes com recibo para o plano","accent")+'</div>'
   +'<div class="chips-filter">'+["Ativos","Acabando","A receber","Todos"].map(x=>'<button data-act="filtroPkt" data-v="'+x+'" class="'+(S.pctFiltro===x?"on":"")+'">'+x+'</button>').join("")+'</div>'
   +(ks.length?'<div class="pkts">'+ks.map(linha).join("")+'</div>':'<div class="empty">Nenhum pacote aqui.</div>');
}

function vAlta(){
  let ps=S.pacientes.filter(p=>p.status==="Alta");
  if(S.altaFiltro==="Em andamento")ps=ps.filter(p=>!(p.pos||{}).fim);else if(S.altaFiltro==="Pendentes")ps=ps.filter(p=>pendAlta(p).length);
  ps.sort((a,b)=>pendAlta(b).length-pendAlta(a).length||String(b.altaEm).localeCompare(String(a.altaEm)));
  const todas=S.pacientes.filter(p=>p.status==="Alta"&&inPeriod(p.altaEm));
  const goog=todas.filter(p=>(p.pos||{}).google).length,ind=todas.filter(p=>(p.pos||{}).indicou).length,volt=todas.filter(p=>(p.pos||{}).voltou).length;
  const metas=todas.flatMap(p=>p.objetivos||[]);const mok=metas.filter(m=>m.ok).length;
  const MSG={
    d0:p=>"Oi, "+primeiro(quem(p))+"! Foi muito bom acompanhar "+(p.responsavel?"o(a) "+primeiro(p.nome):"você")+". Resumo da alta: "+(p.resumoAlta||"metas atingidas")+". Para manter, faça estes exercícios 3 vezes por semana: "+(p.exercicios||"")+" Qualquer coisa, me chama.",
    d30:p=>"Oi, "+primeiro(quem(p))+"! Um mês da alta. Como "+(p.responsavel?primeiro(p.nome)+" está":"você está")+"? Os exercícios estão em dia? Se puder deixar uma avaliação no Google sobre o atendimento, me ajuda muito a chegar em outras famílias.",
    d90:p=>"Oi, "+primeiro(quem(p))+"! Três meses da alta. Que tal uma reavaliação de manutenção em casa, para ver se a força e o equilíbrio continuam bons? Se conhecer alguém que precise, pode passar meu contato."};
  const linha=p=>{const a=p.pos||{};const pf=pendAlta(p);const d=daysAgo(p.altaEm);const fase=a.fim?"fim":!a.d0?"alta":!a.d30?"d30":!a.d90?"d90":"fim";
    const prox=!a.d0?"d0":d>=30&&!a.d30?"d30":d>=90&&!a.d90?"d90":null;const rot={d0:"Mandar resumo da alta",d30:"Mensagem de 30 dias",d90:"Oferecer reavaliação"};const ds=dorSerie(p.id);
    return '<article class="proj"><div class="proj-h"><div class="mini">'+thumb(null,iniciais(p.nome))+'<div><h3>'+esc(p.nome)+' · '+esc(p.queixa||"")+'</h3><div class="faint">alta em '+esc(dtFull(p.altaEm))+' ('+esc(ago(p.altaEm))+') · '+sessDe(p.id).filter(s=>s.status==="Realizada").length+' sessões'+(ds.length>1?' · dor de '+ds[0]+' para '+ds[ds.length-1]:"")+(a.google?' · <span style="color:var(--good)">avaliou no Google</span>':"")+(a.indicou?' · <span style="color:var(--good)">indicou alguém</span>':"")+'</div></div></div>'
     +'<div class="controls">'+(a.fim?'<span class="chip good">Concluído</span>':pf.length?'<span class="chip '+(pf.includes("d0")?"bad":"mid")+'">'+pf.length+' pendente'+(pf.length===1?"":"s")+'</span>':'<span class="chip neutral">em dia</span>')
     +(prox&&telDe(p)?'<a class="btn sm wa" target="_blank" rel="noopener" data-act="altaMsg" data-k="'+prox+'" data-id="'+esc(p.id)+'" href="'+esc(waLink(telDe(p),MSG[prox](p)))+'">'+rot[prox]+'</a>':"")
     +(!a.fim?'<button class="btn sm" data-act="altaMarca" data-id="'+esc(p.id)+'">Anotar retorno</button>':"")
     +(!a.fim&&a.d90?'<button class="btn sm pri" data-act="altaFim" data-id="'+esc(p.id)+'">Concluir</button>':"")
     +'<button class="btn sm" data-act="voltarPac" data-id="'+esc(p.id)+'">Voltou a tratar</button></div></div>'
     +steps(ALTA_FASES,fase,{alta:a.d0,d30:a.d30,d90:a.d90,fim:a.fim},!!a.fim)+'</article>'};
  return head("Alta e retorno","Depois da última sessão","A alta não é o fim: resumo e exercícios de manutenção no mesmo dia, mensagem com 30 dias (e o pedido de avaliação no Google) e convite para reavaliar com 90 dias. É assim que o paciente volta e indica.")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Altas no período",int(todas.length),metas.length?pct(mok/metas.length,0)+" das metas atingidas":"")+kpi("Pendências",int(S.pacientes.filter(p=>p.status==="Alta"&&pendAlta(p).length).length),"mensagens para mandar")+kpi("Avaliaram no Google",todas.length?pct(goog/todas.length,0):"—",goog+" de "+todas.length)+kpi("Indicaram alguém",int(ind),"depois da alta")+kpi("Voltaram a tratar",int(volt),"reavaliação ou novo pacote","accent")+'</div>'
   +'<div class="chips-filter">'+["Em andamento","Pendentes","Todos"].map(f=>'<button data-act="filtroAlta" data-v="'+f+'" class="'+(S.altaFiltro===f?"on":"")+'">'+f+'</button>').join("")+'</div>'
   +(ps.length?ps.map(linha).join(""):'<div class="empty">Ninguém aqui. Quando você der alta a um paciente, ele entra nesta lista sozinho.</div>');
}

function vIndicacoes(){
  const st=S.indicadores.map(x=>{const ps=S.pacientes.filter(p=>String(p.indicadorId)===String(x.id));const pk=S.pacotes.filter(k=>ps.some(p=>String(p.id)===String(k.pacienteId)));
    return {x,n:ps.length,ativos:ps.filter(p=>p.status==="Em tratamento").length,fat:pk.reduce((a,k)=>a+N(k.pago),0),ult:ps.map(p=>p.inicio).sort().pop()}}).sort((a,b)=>b.n-a.n||b.fat-a.fat);
  const med=st.filter(s=>s.x.tipo!=="Paciente");const pac=st.filter(s=>s.x.tipo==="Paciente");
  const tot=S.pacientes.length,viaInd=S.pacientes.filter(p=>p.indicadorId).length;
  const sumido=med.filter(s=>daysAgo(s.x.ultimoContato)>60);
  const linha=s=>{const x=s.x;const ativosP=S.pacientes.filter(p=>String(p.indicadorId)===String(x.id)&&p.status==="Em tratamento");
    return '<tr><td><b>'+esc(x.nome)+'</b><div class="faint">'+esc(x.tipo)+(x.local?' · '+esc(x.local):"")+'</div></td><td class="r">'+int(s.n)+'</td><td class="r">'+int(s.ativos)+'</td><td class="r">'+brl(s.fat)+'</td><td>'+(x.ultimoContato?esc(ago(x.ultimoContato)):"—")+(daysAgo(x.ultimoContato)>60&&x.tipo!=="Paciente"?'<div><span class="chip mid">faz tempo</span></div>':"")+'</td><td><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">'
      +(x.telefone&&x.tipo!=="Paciente"&&ativosP.length?'<a class="btn sm st" target="_blank" rel="noopener" data-act="relatorioInd" data-id="'+esc(x.id)+'" href="'+esc(waLink(x.telefone,"Olá, "+x.nome+"! Aqui é a Eduarda Cristina, fisioterapeuta ("+LOJA.crefito+"). Obrigada pela confiança. Resumo de quem você me encaminhou: "+ativosP.map(p=>{const d=dorSerie(p.id);return p.nome+" ("+p.queixa.toLowerCase()+"), "+sessDe(p.id).filter(z=>z.status==="Realizada").length+" sessões"+(d.length>1?", dor de "+d[0]+" para "+d[d.length-1]:"")}).join("; ")+". Fico à disposição."))+'">Mandar evolução</a>':"")
      +(x.telefone&&x.tipo==="Paciente"?'<a class="btn sm wa" target="_blank" rel="noopener" data-act="agradeceuInd" data-id="'+esc(x.id)+'" href="'+esc(waLink(x.telefone,"Oi, "+primeiro(x.nome)+"! Passando para agradecer a indicação. Significa muito para mim. Um abraço!"))+'">Agradecer</a>':"")
      +'<button class="btn sm" data-act="editarInd" data-id="'+esc(x.id)+'">Editar</button></div></td></tr>'};
  const tabela=(rows,vazio)=>rows.length?'<div class="tablewrap"><table><thead><tr><th>Quem</th><th class="r">Pacientes</th><th class="r">Em tratamento</th><th class="r">Recebido</th><th>Último contato</th><th></th></tr></thead><tbody>'+rows.map(linha).join("")+'</tbody></table></div>':'<div class="empty">'+vazio+'</div>';
  return head("Quem indica","Médicos e pacientes que mandam gente","Em atendimento domiciliar, quem mais traz paciente é o ortopedista, o geriatra e a família de quem já foi atendido. Aqui fica quem indicou quem, quanto isso rendeu e o resumo de evolução para devolver ao médico, com autorização do paciente.",'<button class="btn pri" data-act="novoInd">Adicionar</button>')
   +stateMsg()+exemploBanner("Médicos, hospitais e pacientes desta tela são fictícios. Cadastre os reais em “Adicionar”.")
   +'<div class="kpis">'+kpi("Vieram por indicação",tot?pct(viaInd/tot,0):"—",viaInd+" de "+tot+" pacientes")+kpi("Médicos e hospitais",int(med.length),med.filter(s=>s.n).length+" já mandaram paciente")+kpi("Pacientes que indicaram",int(pac.filter(s=>s.n).length),"famílias que passaram adiante")+kpi("Sem contato há 60 dias",int(sumido.length),sumido.length?"vale mandar a evolução de quem ele indicou":"relação em dia","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Médicos e hospitais</h2><p>ortopedia, geriatria, cardiologia</p></div>'+tabela(med,"Nenhum médico cadastrado.")+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Pacientes e famílias</h2><p>quem indicou depois de tratar</p></div>'+tabela(pac,"Ninguém ainda.")+'</section>';
}

function vMarketing(){
  const camp=S.campanhas.filter(c=>mesInPeriod(c.mes)).sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const pagas=camp.filter(c=>c.plataforma!=="Instagram (sem anúncio)");
  const inv=pagas.reduce((a,c)=>a+N(c.investimento),0),imp=camp.reduce((a,c)=>a+N(c.impressoes),0),ld=pagas.reduce((a,c)=>a+N(c.leads),0);
  const origensPagas=CANAIS.filter(c=>c[0]!=="Instagram (sem anúncio)").map(c=>c[1]);
  const fechP=S.negocios.filter(n=>n.etapa==="fechado"&&origensPagas.includes(n.origem)&&inPeriod(n.fechadoEm));
  const fatP=fechP.reduce((a,n)=>a+N(n.valor),0);
  const todas=[...CANAIS,["Site (Onde dói?)","Site (Onde dói?)"],["Indicação médica","Indicação médica"],["Indicação de paciente","Indicação de paciente"],["Paciente que voltou","Paciente que voltou"]];
  const canais=todas.map(([p,o])=>{const cs=camp.filter(c=>c.plataforma===p);const vs=S.negocios.filter(n=>n.etapa==="fechado"&&n.origem===o&&inPeriod(n.fechadoEm));const ls=S.leads.filter(l=>l.origem===o&&inPeriod(l.criadoEm)).length;
    return {p,inv:cs.reduce((a,c)=>a+N(c.investimento),0),leads:Math.max(cs.reduce((a,c)=>a+N(c.leads),0),ls),vendas:vs.length,fat:vs.reduce((a,n)=>a+N(n.valor),0)}}).filter(c=>c.inv||c.leads||c.vendas);
  const invMes={};pagas.forEach(c=>invMes[c.mes]=(invMes[c.mes]||0)+N(c.investimento));
  return head("Anúncios e canais","Quanto cada canal trouxe","Meta, Google, o “Onde dói?” do site e as indicações, lado a lado: quanto custou, quantos contatos e quantos viraram pacote.",'<button class="btn pri" data-act="novaCampanha">Lançar números</button>')
   +stateMsg()+exemploBanner("Campanhas e números são de exemplo até o Meta e o Google serem conectados.")
   +'<div class="kpis">'+kpi("Investido",brl(inv),"anúncios pagos no período")+kpi("Pessoas alcançadas",int(imp),"impressões somadas")+kpi("Contatos de anúncio",int(ld),ld?brl2(inv/ld)+" por contato":"—")+kpi("Pacotes de anúncio",int(fechP.length),brl(fatP)+" em pacotes")+kpi("Retorno",inv?(fatP/inv).toLocaleString("pt-BR",{maximumFractionDigits:1})+"x":"—","cada R$ 1 em anúncio virou isso em pacote","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Resultado por canal</h2><p>no período</p></div>'
   +(canais.length?'<div class="tablewrap"><table><thead><tr><th>Canal</th><th class="r">Investido</th><th class="r">Contatos</th><th class="r">Custo por contato</th><th class="r">Pacotes</th><th class="r">Em pacotes</th></tr></thead><tbody>'
    +canais.sort((a,b)=>b.fat-a.fat||b.leads-a.leads).map(c=>'<tr><td><b>'+esc(c.p)+'</b></td><td class="r">'+(c.inv?brl(c.inv):"—")+'</td><td class="r">'+int(c.leads)+'</td><td class="r">'+(c.inv&&c.leads?brl2(c.inv/c.leads):"—")+'</td><td class="r">'+int(c.vendas)+'</td><td class="r">'+brl(c.fat)+'</td></tr>').join("")
    +'</tbody></table></div>':'<div class="empty">Sem números neste período.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Campanhas</h2><p>Bom: contato até R$ 20 · Na média: até R$ 40</p></div>'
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
  const POSTS=[["ig-Dc_Ha0rAFWI","Ajudar a própria mãe a voltar a andar","Reel"],["ig-DccA4rFhhSn","Idoso fazendo abdominal do jeitinho dele","Reel"],["ig-DcLdKwsBOJz","Idosos funcionais e independentes","Reel"],["ig-DcI_Rf-Fk8V","Como eu monto o seu plano de tratamento","Carrossel"],["ig-DayZCzllil1","Quando o atendimento domiciliar é a melhor opção?","Carrossel"],["ig-DcQuRAdBg-r","POV: sinto meu ombro mais para frente","Reel"],["ig-Db8D51xjQjG","Top 5 exercícios com cicloergômetro","Carrossel"],["ig-DcQlECjjbKU","Hábitos que seu corpo agradece","Carrossel"]];
  return head("Instagram",esc(LOJA.ig),"Crescimento do perfil e o que os posts sem anúncio trouxeram. Os vídeos de atendimento em casa com idosos são os que mais geram mensagem de familiar.")
   +stateMsg()+exemploBanner("As capas abaixo são posts reais do perfil. Seguidores, alcance e números por mês são de exemplo até o Instagram ser conectado.")
   +'<div class="kpis">'+kpi("Seguidores",int(u.seguidores),(cresc>=0?"+":"")+int(cresc)+" no último mês")+kpi("Alcance no mês",int(u.alcance),"contas que viram algum post")+kpi("Interações",int(u.interacoes),"curtidas, comentários, salvos")+kpi("Posts no mês",int(u.posts),"meta sugerida: 3 reels por semana")+kpi("Contatos do perfil",int(leadsIg),"mensagens vindas do Instagram no período","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Posts recentes</h2><p>do perfil</p></div><div class="igrid">'+POSTS.map(([f,t,k])=>'<a class="igp" href="https://www.instagram.com/'+(k==="Reel"?"reel":"p")+'/'+f.slice(3)+'/" target="_blank" rel="noopener"><img src="img/ig/'+f+'.webp" alt="" loading="lazy"><span><b>'+esc(k)+'</b>'+esc(t)+'</span></a>').join("")+'</div></section>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Seguidores</h2><p>ao fim de cada mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.seguidores)})),v=>v>=1000?(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil":int(v))+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Alcance</h2><p>por mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.alcance)})),v=>v>=1000?Math.round(v/1000)+" mil":int(v))+'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Conteúdos que trouxeram contato</h2><p>'+int(leadsIg)+' contatos vindos do perfil no período</p></div>'+(org.length?'<div class="tablewrap"><table><thead><tr><th>Conteúdo</th><th>Mês</th><th class="r">Alcance</th><th class="r">Contatos</th></tr></thead><tbody>'+org.map(c=>'<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+int(c.impressoes)+'</td><td class="r">'+int(c.leads)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Sem conteúdos lançados.</div>')+'</section>';
}
function vEquipe(){
  const pessoas=[["Eduarda Cristina","Fisioterapeuta · "+LOJA.crefito,"Administradora","Vê e edita tudo: prontuário, agenda, pacotes e recibos"],["Secretária (opcional)","Agenda e cobrança","Agenda","Contatos, agenda, confirmação e pagamentos. Não vê o prontuário"],["Hector Oliveira","Marketing e tecnologia","Agência","Anúncios, Instagram, integrações e relatórios. Não vê o prontuário"]];
  return head("Equipe e acessos","Quem usa o painel","Prontuário é dado de saúde: só a fisioterapeuta vê evolução, dor e testes. Quem ajuda na agenda vê nome, bairro, horário e pagamento. O acesso é liberado por convite.")
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Pessoa</th><th>Função</th><th>Perfil</th><th>Pode</th></tr></thead><tbody>'
   +pessoas.map(([n,f,p,o],i)=>'<tr><td><div style="display:flex;align-items:center;gap:10px">'+(i===0?'<img src="img/eduarda.webp" alt="" style="width:32px;height:32px;border-radius:50%;object-fit:cover;flex:none">':'<span style="width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--mauve);color:#fff;font-weight:700;font-size:.78rem;flex:none">'+esc(iniciais(n))+'</span>')+'<b>'+esc(n)+'</b></div></td><td>'+esc(f)+'</td><td><span class="tag">'+esc(p)+'</span></td><td class="muted">'+esc(o)+'</td></tr>').join("")
   +'</tbody></table></div><p class="faint">Se a Eduarda contratar outra fisioterapeuta, ela entra com a própria agenda e só os próprios pacientes. Peça ao Hector para criar os acessos.</p></section>';
}
function vConexoes(){
  const c=(nome,status,nivel,oque,precisa)=>'<section class="panel"><div class="panel-h"><h2>'+nome+'</h2><span class="chip '+nivel+'">'+status+'</span></div><p class="muted">'+oque+'</p><div><b style="font-size:.84rem">O que falta:</b><ul>'+precisa.map(p=>'<li>'+p+'</li>').join("")+'</ul></div></section>';
  return head("Integrações","De onde vêm os dados","Cada conexão abaixo troca os exemplos pelos números de verdade.")
   +'<section class="panel"><div class="panel-h"><h2>Caminho de um paciente</h2></div><div class="flow"><span class="n">Instagram, médico ou família</span><span class="a">→</span><span class="n">“Onde dói?” do site ou WhatsApp</span><span class="a">→</span><span class="n">Avaliação em casa</span><span class="a">→</span><span class="n">Plano e pacote</span><span class="a">→</span><span class="n">Sessões com evolução</span><span class="a">→</span><span class="n">Alta, 30 e 90 dias</span></div><p class="faint">O formulário do site já pergunta se é para a pessoa ou para um familiar, idade, bairro e onde incomoda. Com a conexão, a mensagem cai aqui como contato novo, com a origem.</p></section>'
   +'<div class="conn">'
   +c("“Onde dói?” do site","Pronto para ligar","mid","Hoje o formulário abre o WhatsApp com a mensagem pronta. Ligado ao painel, cada envio também entra em “Contatos”.",["Publicar o site no domínio da Eduarda","Ligar o envio do formulário ao painel (uma linha no site)"])
   +c("WhatsApp com atendente","Em montagem","mid","Responde na hora, pergunta bairro, idade e queixa, oferece os horários livres para a avaliação e passa o contato para o painel com um resumo.",["Ligar o número (91) 98566-6656 pelo QR code","Combinar com a Eduarda o que pode responder sobre valores"])
   +c("Agenda no celular","Pronto para ligar","mid","Cada atendimento vira evento no Google Agenda da Eduarda com endereço, para abrir a rota no Maps ou Waze direto do celular.",["Autorizar o Google Agenda da Eduarda"])
   +c("Pix","Aguardando banco","neutral","Gera o Pix copia e cola do pacote na mensagem de cobrança e marca o pagamento sozinho quando cai.",["Conta com Pix por API (Mercado Pago, Asaas ou banco)"])
   +c("Prontuário e LGPD","Modelo pronto","neutral","Evolução é dado de saúde. Fica só com a Eduarda, com termo de consentimento assinado pelo paciente ou responsável e guarda pelo prazo do COFFITO.",["Revisar o termo de consentimento","Confirmar o prazo de guarda com o CREFITO 12"])
   +c("Meta Ads e Instagram","Aguardando acesso","neutral","Traz investimento, alcance, cliques e contatos de cada campanha, e os números do "+esc(LOJA.ig)+".",["Hector como parceiro no Gerenciador de Negócios","Conta de anúncios e Instagram ligados a esse Gerenciador"])
   +c("Google (Perfil da Empresa)","Criar","neutral","Aparecer em “fisioterapia domiciliar Belém” no Google e no Maps, com as avaliações pedidas na mensagem de 30 dias.",["Criar o Perfil da Empresa como prestadora de serviço em domicílio (sem endereço público)","Definir os bairros atendidos"])
   +'</div>';
}

/* ---------- render ---------- */
let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const v=curView();const fn={inicio:vInicio,leads:vLeads,vendas:vVendas,agenda:vAgenda,pacientes:vPacientes,pacotes:vPacotes,alta:vAlta,indicacoes:vIndicacoes,marketing:vMarketing,instagram:vInstagram,conexoes:vConexoes,equipe:vEquipe}[v];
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
const pacOpts=(filtro,vazio)=>[...(vazio?[["",vazio]]:[]),...S.pacientes.filter(filtro||(p=>p.status!=="Alta")).sort((a,b)=>String(a.nome).localeCompare(String(b.nome))).map(p=>[String(p.id),p.nome+" · "+(p.bairro||"")])];
const DOR_OPTS=Array.from({length:11},(_,i)=>[String(i),i+(i===0?" (sem dor)":i===10?" (pior dor)":"")]);
const dorOpts=[["","Não perguntei"],...DOR_OPTS];
const lancarPag=(k,valor,forma,data)=>{const pg=(k.pagamentos||[]).concat(N(valor)?[{data:data||now(),valor:N(valor),forma:forma||""}]:[]);return {pagamentos:pg,pago:pg.reduce((a,x)=>a+N(x.valor),0)}};

/* ---------- funil ---------- */
const negFields=[{k:"paciente",l:"Nome do paciente",req:1},{k:"idade",l:"Idade",t:"number",half:1},{k:"queixa",l:"Onde dói / queixa",opts:QUEIXAS,half:1},{k:"responsavel",l:"Quem fala (se for familiar)",half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"bairro",l:"Bairro",opts:BAIRROS,half:1},{k:"origem",l:"Origem",opts:ORIGENS,half:1},{k:"plano",l:"Plano proposto",half:1},{k:"valor",l:"Valor do pacote (R$)",t:"number",half:1},{k:"etapa",l:"Etapa",opts:ETAPAS,half:1},{k:"motivoPerda",l:"Se não fechou, por quê?",opts:["",...MOTIVOS],half:1},{k:"meta",l:"Meta principal (vai na mensagem do plano)"},{k:"obs",l:"Observações",area:1}];
function marcas(et,n){const d={};if(et==="fechado")d.fechadoEm=now();if(["avaliado","plano","fechado"].includes(et))d.avaliou=true;return d}
function editarNeg(id){const n=S.negocios.find(x=>x.id===id);if(!n)return;
  openForm("Editar "+n.paciente,negFields,n,async d=>{
    const mud={};negFields.map(f=>f.k).forEach(k=>{const a=d[k],b=n[k];if(String(a??"")!==String(b??""))mud[k]=a});
    if(!Object.keys(mud).length)return;
    mud.atualizadoEm=now();if(mud.etapa)Object.assign(mud,marcas(mud.etapa,Object.assign({},n,mud)));
    await upd("negocios",id,mud)});
  botaoExcluir("negocios",id)}
/* marcar a avaliação já cria o paciente (em avaliação) e o atendimento na agenda */
function marcarAvaliacao(n){
  const am=new Date(Date.now()+864e5);am.setHours(9,0,0,0);
  openForm("Avaliação de "+n.paciente,[{k:"inicio",l:"Dia e hora",t:"datetime-local",req:1,half:1},{k:"bairro",l:"Bairro",opts:BAIRROS,half:1},{k:"endereco",l:"Endereço (rua, número, ponto de referência)"},{k:"valor",l:"Valor da avaliação (R$)",t:"number",half:1},{k:"idade",l:"Idade",t:"number",half:1}],{inicio:dtl(am.toISOString()),bairro:n.bairro||"Umarizal",valor:PRECO.avaliacao,idade:n.idade},async d=>{
    let p=S.pacientes.find(x=>x.negocioId===n.id);
    if(!p){const r=await S.db.collection("pacientes").add({nome:n.paciente,idade:d.idade,telefone:n.responsavel?"":n.telefone,responsavel:n.responsavel||"",telResp:n.responsavel?n.telefone:"",bairro:d.bairro,endereco:d.endereco,queixa:n.queixa,area:AREAS[AREA_DE[n.queixa]||0],origem:n.origem,status:"Em avaliação",negocioId:n.id,cobertura:"Particular",objetivos:[],testes:{},criadoEm:now()});p={id:r.id}}
    else await upd("pacientes",p.id,{bairro:d.bairro,endereco:d.endereco},true);
    await S.db.collection("sessoes").add({pacienteId:p.id,tipo:"Avaliação",inicio:d.inicio,min:75,valor:d.valor,status:"Agendada",criadoEm:now()});
    await upd("negocios",n.id,{etapa:"avaliacao",avaliacaoEm:d.inicio,bairro:d.bairro,idade:d.idade,atualizadoEm:now()},true);toast("Avaliação marcada e na agenda")})}
async function moverNeg(id,etapa){const n=S.negocios.find(x=>x.id===id);if(!n||n.etapa===etapa)return;
  if(etapa==="perdido"&&!n.motivoPerda){perguntaMotivo(n);return}
  if(etapa==="avaliacao"&&!S.pacientes.some(p=>p.negocioId===n.id)){marcarAvaliacao(n);return}
  if(["plano","fechado"].includes(etapa)&&!N(n.valor)){openForm("Qual o plano de "+n.paciente+"?",[{k:"plano",l:"Plano",def:"10 sessões, 2x por semana"},{k:"valor",l:"Valor do pacote (R$)",t:"number",req:1,def:PRECO.p10},{k:"meta",l:"Meta principal"}],n,async d=>{await upd("negocios",id,Object.assign(d,{etapa,atualizadoEm:now()},marcas(etapa,n)))});return}
  const d=Object.assign({etapa,atualizadoEm:now()},marcas(etapa,n));
  const antes=n.etapa;n.etapa=etapa;render();
  try{await upd("negocios",id,d,true);toast(etapa==="fechado"?"Pacote fechado. Agora é abrir o prontuário.":"Etapa: "+etapaNome(etapa))}catch(e){n.etapa=antes;throw e}}
function perguntaMotivo(n){openForm("Por que "+n.paciente+" não fechou?",[{k:"motivoPerda",l:"Motivo",opts:MOTIVOS},{k:"obs",l:"Detalhe (opcional)",area:1}],{obs:n.obs},async d=>{await upd("negocios",n.id,{etapa:"perdido",motivoPerda:d.motivoPerda,obs:d.obs,atualizadoEm:now()})})}
/* pacote fechado: paciente entra em tratamento, com metas e o pacote */
function abrirPaciente(n){
  const p0=S.pacientes.find(x=>x.negocioId===n.id)||{};
  const nS=/20/.test(n.plano||"")?20:/8/.test(n.plano||"")?8:10;
  openForm("Prontuário de "+n.paciente,[{k:"diagnostico",l:"Diagnóstico ou motivo do encaminhamento"},{k:"meta1",l:"Meta 1",req:1},{k:"meta2",l:"Meta 2"},{k:"meta3",l:"Meta 3"},{k:"dor",l:"Dor na avaliação",opts:dorOpts,half:1},{k:"tugIni",l:"TUG na avaliação (segundos)",t:"number",half:1},{k:"slIni",l:"Sentar e levantar em 30 s (vezes)",t:"number",half:1},{k:"sessoes",l:"Sessões do pacote",t:"number",half:1},{k:"valor",l:"Valor do pacote (R$)",t:"number",half:1},{k:"pago",l:"Pago agora (R$)",t:"number",half:1},{k:"forma",l:"Forma de pagamento",opts:PAGAMENTO,half:1},{k:"cobertura",l:"Pagamento",opts:COBERTURA,half:1},{k:"planoReemb",l:"Plano para reembolso",opts:PLANOS_REEMB},{k:"exercicios",l:"Exercícios para casa",area:1}],
   {meta1:n.meta||"",sessoes:nS,valor:N(n.valor)||PRECO.p10,pago:N(n.valor)||PRECO.p10,forma:"Pix",cobertura:"Particular"},async d=>{
    const base={status:"Em tratamento",inicio:now(),diagnostico:d.diagnostico,objetivos:[d.meta1,d.meta2,d.meta3].filter(Boolean).map(t=>({t,ok:false})),testes:{tugIni:d.tugIni||"",slIni:d.slIni||""},dorIni:d.dor,cobertura:d.cobertura,planoReemb:d.planoReemb,exercicios:d.exercicios};
    let pid=p0.id;
    if(pid)await upd("pacientes",pid,base,true);
    else{const r=await S.db.collection("pacientes").add(Object.assign({nome:n.paciente,idade:n.idade,telefone:n.responsavel?"":n.telefone,responsavel:n.responsavel||"",telResp:n.responsavel?n.telefone:"",bairro:n.bairro,queixa:n.queixa,area:AREAS[AREA_DE[n.queixa]||0],origem:n.origem,negocioId:n.id,criadoEm:now()},base));pid=r.id}
    const k={pacienteId:pid,nome:d.sessoes+" sessões",sessoes:d.sessoes,valor:d.valor,forma:d.forma,inicio:now(),status:"Ativo"};Object.assign(k,lancarPag(k,d.pago,d.forma));
    await S.db.collection("pacotes").add(k);toast("Paciente em tratamento. Marque as sessões na agenda.")})}

/* ---------- agenda ---------- */
const sessFields=[{k:"pacienteId",l:"Paciente",opts:[]},{k:"tipo",l:"Tipo",opts:TIPOS,half:1},{k:"status",l:"Situação",opts:SES_ST,half:1},{k:"inicio",l:"Dia e hora",t:"datetime-local",req:1,half:1},{k:"min",l:"Duração (min)",t:"number",half:1},{k:"valor",l:"Valor se for avulsa (R$)",t:"number",half:1},{k:"dor",l:"Dor (0 a 10)",opts:dorOpts,half:1},{k:"evolucao",l:"Evolução",area:1}];
const sessF=()=>sessFields.map(f=>f.k==="pacienteId"?Object.assign({},f,{opts:pacOpts(p=>p.status!=="Alta")}):f);
function agendar(p){
  const am=new Date(Date.now()+864e5);am.setHours(8,0,0,0);
  const init={pacienteId:p?String(p.id):"",tipo:"Sessão",inicio:dtl(am.toISOString()),min:SESSAO_MIN,repetir:0};
  openForm(p?"Marcar sessão de "+p.nome:"Marcar atendimento",[{k:"pacienteId",l:"Paciente",opts:pacOpts(x=>x.status!=="Alta")},{k:"tipo",l:"Tipo",opts:TIPOS,half:1},{k:"inicio",l:"Dia e hora",t:"datetime-local",req:1,half:1},{k:"min",l:"Duração (min)",t:"number",half:1},{k:"repetir",l:"Repetir nas próximas semanas",opts:[["0","Não repetir"],...[1,2,3,4,5,6,7,9].map(n=>[String(n),"Mais "+n+" semana"+(n>1?"s":"")])],half:1},{k:"valor",l:"Valor se for avulsa (R$)",t:"number"}],init,async d=>{
    if(!d.pacienteId)throw new Error("Escolha o paciente");
    const k=pacoteAtivo(d.pacienteId);const rep=N(d.repetir);
    const livres=k?Math.max(0,saldo(k)-marcadas(k)):Infinity;const vezes=Math.min(rep+1,livres===Infinity?rep+1:Math.max(1,livres));
    for(let i=0;i<vezes;i++)await S.db.collection("sessoes").add({pacienteId:d.pacienteId,pacoteId:k&&d.tipo==="Sessão"?String(k.id):"",tipo:d.tipo,inicio:addDias(d.inicio,7*i),min:d.min||SESSAO_MIN,valor:k&&d.tipo==="Sessão"?0:N(d.valor)||PRECO.avulsa,status:"Agendada",criadoEm:now()});
    toast(k&&rep+1>vezes?"Marcadas "+vezes+": era o que sobrava no pacote":vezes>1?vezes+" sessões marcadas":"Marcado")})}
function concluirSess(s,soEvol){
  const p=pacDe(s.pacienteId)||{};const k=pacoteDe(s.pacoteId);
  const fs=[{k:"dor",l:"Dor hoje (0 a 10)",opts:dorOpts},{k:"evolucao",l:"Evolução: o que foi feito e como respondeu",area:1,req:1}];
  if(s.tipo!=="Sessão")fs.push({k:"tug",l:"TUG (segundos)",t:"number",half:1},{k:"sl",l:"Sentar e levantar em 30 s",t:"number",half:1});
  if(!k&&!soEvol)fs.push({k:"valor",l:"Valor recebido (R$)",t:"number",half:1},{k:"forma",l:"Forma",opts:PAGAMENTO,half:1});
  openForm((soEvol?"Evolução de ":"Sessão feita: ")+(p.nome||""),fs,{dor:s.dor!=null?s.dor:"",evolucao:s.evolucao||"",valor:s.valor,forma:"Pix"},async d=>{
    const up={status:"Realizada",dor:d.dor,evolucao:d.evolucao,feitaEm:s.feitaEm||now()};if(d.valor!=null&&!k)up.valor=d.valor;
    await upd("sessoes",s.id,up,true);
    if(s.tipo!=="Sessão"&&(d.tug||d.sl)){const t=Object.assign({},p.testes||{});if(s.tipo==="Avaliação"){if(d.tug)t.tugIni=d.tug;if(d.sl)t.slIni=d.sl}else{if(d.tug)t.tugAtual=d.tug;if(d.sl)t.slAtual=d.sl}await upd("pacientes",p.id,Object.assign({testes:t},s.tipo==="Reavaliação"?{reavEm:now()}:{}),true)}
    if(s.tipo==="Avaliação"){const n=S.negocios.find(x=>x.id===p.negocioId);if(n&&["contato","avaliacao"].includes(n.etapa))await upd("negocios",n.id,{etapa:"avaliado",avaliou:true,atualizadoEm:now()},true);toast("Avaliação registrada. Mande o plano no funil.");return}
    const sd=k?saldo(Object.assign({},k)):null;
    toast(k&&sd<=2?"Registrado. Restam "+Math.max(0,sd)+" sessões no pacote.":"Evolução registrada")})}
function faltou(s){
  const p=pacDe(s.pacienteId)||{};
  openForm("O que aconteceu com "+(p.nome||"")+"?",[{k:"status",l:"Situação",opts:[["Faltou","Faltou ou cancelou com menos de "+AVISO_H+" h (conta no pacote)"],["Cancelou com aviso","Cancelou com aviso (não conta)"],["Remarcada","Remarcar para outro horário"]]},{k:"novo",l:"Novo dia e hora (se remarcar)",t:"datetime-local"},{k:"obs",l:"Motivo (opcional)"}],{status:"Cancelou com aviso"},async d=>{
    await upd("sessoes",s.id,{status:d.status,obs:d.obs},true);
    if(d.status==="Remarcada"&&d.novo){await S.db.collection("sessoes").add({pacienteId:s.pacienteId,pacoteId:s.pacoteId||"",tipo:s.tipo,inicio:d.novo,min:s.min||SESSAO_MIN,valor:s.valor||0,status:"Agendada",criadoEm:now()});toast("Remarcada para "+dt(d.novo)+" às "+hora(d.novo))}
    else toast(d.status==="Faltou"?"Falta registrada. A sessão conta no pacote.":"Anotado")})}

/* ---------- pacientes ---------- */
const pacFields=[{k:"nome",l:"Nome do paciente",req:1},{k:"idade",l:"Idade",t:"number",half:1},{k:"telefone",l:"WhatsApp do paciente",t:"tel",half:1},{k:"responsavel",l:"Familiar ou cuidador",half:1},{k:"parentesco",l:"Parentesco",half:1},{k:"telResp",l:"WhatsApp do familiar",t:"tel",half:1},{k:"cpfPagador",l:"CPF de quem paga (recibo)",half:1},{k:"bairro",l:"Bairro",opts:BAIRROS,half:1},{k:"status",l:"Situação",opts:["Em avaliação","Em tratamento","Pausado","Alta"],half:1},{k:"endereco",l:"Endereço e ponto de referência"},{k:"queixa",l:"Queixa",opts:QUEIXAS,half:1},{k:"area",l:"Área",opts:AREAS,half:1},{k:"diagnostico",l:"Diagnóstico ou encaminhamento"},{k:"cobertura",l:"Pagamento",opts:COBERTURA,half:1},{k:"planoReemb",l:"Plano para reembolso",opts:PLANOS_REEMB,half:1},{k:"indicadorId",l:"Indicado por",opts:[]},{k:"metas",l:"Metas (uma por linha)",area:1},{k:"exercicios",l:"Exercícios para casa",area:1}];
const pacF=()=>pacFields.map(f=>f.k==="indicadorId"?Object.assign({},f,{opts:[["","Ninguém / não sei"],...S.indicadores.map(x=>[String(x.id),x.nome+" · "+x.tipo])]}):f);
const metasDe=(txt,velhas)=>String(txt||"").split("\n").map(t=>t.trim()).filter(Boolean).map(t=>({t,ok:!!((velhas||[]).find(m=>m.t===t)||{}).ok}));
const indNome=id=>{const x=S.indicadores.find(i=>String(i.id)===String(id));return x?x.nome:""};
function verEvol(p){
  const ss=sessDe(p.id).filter(s=>s.status!=="Remarcada"&&daysAgo(s.inicio)>-.05);const t=p.testes||{};
  let h='<h2>'+esc(p.nome)+'</h2><p class="faint">'+int(p.idade)+' anos · '+esc(p.queixa||"")+(p.diagnostico?' · '+esc(p.diagnostico):"")+' · '+esc(p.bairro||"")+'</p>'
   +'<div class="pron"><div><b>Metas</b><ul>'+(p.objetivos||[]).map(m=>'<li>'+(m.ok?"✓ ":"○ ")+esc(m.t)+'</li>').join("")+'</ul></div><div><b>Testes</b><ul><li>TUG: '+(t.tugIni?num1(t.tugIni)+" s":"—")+(t.tugAtual?" → "+num1(t.tugAtual)+" s":"")+'</li><li>Sentar e levantar 30 s: '+(t.slIni||"—")+(t.slAtual?" → "+t.slAtual:"")+'</li></ul></div></div>'
   +'<div class="pron-l">'+(ss.length?ss.slice().reverse().map(s=>'<div class="ev"><div class="ev-h"><b>'+esc(dtFull(s.inicio))+'</b><span class="faint">'+esc(s.tipo||"Sessão")+' · '+esc(s.status)+(s.dor!=null&&s.dor!==""?' · dor '+int(s.dor)+'/10':"")+'</span></div>'+(s.evolucao?'<p>'+esc(s.evolucao)+'</p>':s.status==="Realizada"?'<p style="color:var(--bad)">Evolução não registrada.</p>':"")+'</div>').join(""):'<p class="faint">Sem atendimentos.</p>')+'</div>'
   +'<div class="acts"><button type="button" class="btn" id="dlgPrint">Imprimir</button><button type="button" class="btn pri" id="dlgCancel">Fechar</button></div>';
  dlgForm.innerHTML=h;dlgForm.onsubmit=e=>{e.preventDefault();dlg.close()};
  document.getElementById("dlgCancel").onclick=()=>dlg.close();document.getElementById("dlgPrint").onclick=()=>window.print();dlg.classList.add("largo");dlg.showModal()}
function recibo(k){
  const p=pacDe(k.pacienteId)||{};const ss=sessPacote(k).filter(s=>s.status==="Realizada");
  const quemPaga=p.responsavel||p.nome;
  let h='<div class="recibo"><div class="rc-h"><div><b class="rc-n">Eduarda Cristina</b><span>Fisioterapeuta · '+esc(LOJA.crefito).replace("-","\u2011")+'</span><span>Fisioterapia domiciliar · '+esc(LOJA.cidade)+'</span></div><span class="rc-mono">E</span></div>'
   +'<h2>Recibo</h2><p>Recebi de <b>'+esc(quemPaga)+'</b>'+(p.cpfPagador?', CPF '+esc(p.cpfPagador):', CPF ____________')+', a quantia de <b>'+brl2(k.pago)+'</b>, referente a '+(ss.length?ss.length:int(k.sessoes))+' sess'+((ss.length||N(k.sessoes))===1?"ão":"ões")+' de fisioterapia domiciliar'+(p.responsavel?' do(a) paciente <b>'+esc(p.nome)+'</b>':"")+(ss.length?', realizadas em '+ss.map(s=>dtFull(s.inicio).slice(0,5)).join(", ")+"/"+new Date(ss[ss.length-1].inicio).getFullYear():"")+'.</p>'
   +(p.diagnostico?'<p class="faint">Motivo do atendimento: '+esc(p.diagnostico)+'.</p>':"")
   +'<p>'+esc(LOJA.cidade.replace("-PA",""))+', '+new Date().toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric"})+'.</p><div class="rc-ass"><span></span>Eduarda Cristina · '+esc(LOJA.crefito)+'<br>CPF ____________</div></div>'
   +'<p class="faint noprint">Exemplo de recibo. Confira os dados antes de entregar. Para reembolso, alguns planos pedem também o pedido médico.</p>'
   +'<div class="acts noprint"><button type="button" class="btn" id="dlgCancel">Fechar</button><button type="button" class="btn pri" id="dlgPrint">Imprimir ou salvar PDF</button></div>';
  dlgForm.innerHTML=h;dlgForm.onsubmit=e=>{e.preventDefault();dlg.close()};
  document.getElementById("dlgCancel").onclick=()=>dlg.close();document.getElementById("dlgPrint").onclick=()=>window.print();dlg.classList.add("largo");dlg.showModal()}
dlg.addEventListener("close",()=>dlg.classList.remove("largo"));

/* ---------- mudanças em selects e caixas ---------- */
main.addEventListener("change",async e=>{
  const t=e.target;
  const a=t.dataset.act,id=t.dataset.id;
  try{
    if(a==="statusLead"){const l=S.leads.find(x=>x.id===id);await upd("leads",id,Object.assign({status:t.value},l&&!l.respondidoEm&&t.value!=="Novo"?{respondidoEm:now()}:{}))}
    if(a==="etapaNeg")await moverNeg(id,t.value);
    if(a==="metaPac"){const p=pacDe(id);if(!p)return;const o=(p.objetivos||[]).map((m,i)=>i===N(t.dataset.i)?Object.assign({},m,{ok:t.checked}):m);await upd("pacientes",id,{objetivos:o},true);toast(t.checked?"Meta atingida":"Meta reaberta")}
  }catch(err){toast(err&&err.message&&err.message.length>12?err.message:"Não deu para salvar. Confira se você tem permissão para editar.");render()}
});

const leadFields=[{k:"nome",l:"Quem escreveu",req:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"origem",l:"De onde veio",opts:ORIGENS,half:1},{k:"paraQuem",l:"Para quem",opts:["Para mim","Para um familiar"],half:1},{k:"paciente",l:"Nome do paciente (se familiar)",half:1},{k:"idade",l:"Idade do paciente",t:"number",half:1},{k:"bairro",l:"Bairro",opts:BAIRROS,half:1},{k:"queixa",l:"Onde incomoda",opts:QUEIXAS},{k:"campanha",l:"Campanha ou anúncio (se souber)"},{k:"msg",l:"A mensagem",area:1}];
const pktFields=[{k:"pacienteId",l:"Paciente",opts:[]},{k:"sessoes",l:"Sessões",t:"number",half:1},{k:"valor",l:"Valor (R$)",t:"number",half:1},{k:"pago",l:"Pago agora (R$)",t:"number",half:1},{k:"forma",l:"Forma",opts:PAGAMENTO,half:1},{k:"inicio",l:"Começa em",t:"date",half:1}];
const indFields=[{k:"nome",l:"Nome",req:1},{k:"tipo",l:"Tipo",opts:["Ortopedista","Geriatra","Cardiologista","Neurologista","Hospital","Clínica","Paciente"],half:1},{k:"local",l:"Onde atende",half:1},{k:"telefone",l:"WhatsApp",t:"tel",half:1},{k:"ultimoContato",l:"Último contato",t:"date",half:1}];
const campFields=[{k:"nome",l:"Nome da campanha",req:1},{k:"plataforma",l:"Onde",opts:CANAIS.map(c=>c[0]),half:1},{k:"mes",l:"Mês (AAAA-MM)",def:mesKey(now()),half:1},{k:"investimento",l:"Investido (R$)",t:"number",half:1},{k:"impressoes",l:"Impressões",t:"number",half:1},{k:"cliques",l:"Cliques",t:"number",half:1},{k:"leads",l:"Contatos gerados",t:"number",half:1}];

/* ---------- cliques ---------- */
main.addEventListener("click",e=>{
  const card=e.target.closest(".card[data-neg]");
  if(card&&!e.target.closest("select,button,a")){editarNeg(card.dataset.neg);return}
  const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT"||b.tagName==="INPUT")return;
  const a=b.dataset.act,id=b.dataset.id;
  const silencio=p=>p.catch(()=>toast("Não deu para salvar."));
  const filtro={filtroLead:"leadFiltro",agVer:"agVer",filtroPac:"pacFiltro",filtroPkt:"pctFiltro",filtroAlta:"altaFiltro"}[a];
  if(filtro){S[filtro]=b.dataset.v;render();return}
  /* links de WhatsApp que também avançam o registro */
  if(a==="respondeuLead"){const l=S.leads.find(x=>x.id===id);if(l&&l.status==="Novo")silencio(upd("leads",id,{status:"Em conversa",respondidoEm:l.respondidoEm||now()},true));return}
  if(a==="enviouPlano"){silencio(upd("negocios",id,{etapa:"plano",atualizadoEm:now()},true));return}
  if(a==="confirmarSess"){silencio(upd("sessoes",id,{status:"Confirmada",confirmadaEm:now()},true));return}
  if(a==="altaMsg"){const p=pacDe(id);if(p)silencio(upd("pacientes",id,{pos:Object.assign({},p.pos,{[b.dataset.k]:now()})},true));return}
  if(a==="ofereceuRenov"){silencio(upd("pacotes",id,{ofereceuEm:now()},true));return}
  if(a==="relatorioInd"||a==="agradeceuInd"){silencio(upd("indicadores",id,{ultimoContato:now()},true));return}
  if(a==="novoLead")openForm("Adicionar contato",leadFields,{origem:"Site (Onde dói?)",paraQuem:"Para mim",bairro:"Umarizal",queixa:"Joelho"},d=>add("leads",Object.assign(d,{status:"Novo",criadoEm:now()})));
  if(a==="leadParaNegocio"){const l=S.leads.find(x=>x.id===id);if(!l)return;
    (async()=>{try{const r=await S.db.collection("negocios").add({paciente:l.paraQuem==="Para um familiar"&&l.paciente?l.paciente:l.nome,responsavel:l.paraQuem==="Para um familiar"?l.nome:"",telefone:l.telefone,idade:l.idade,bairro:l.bairro,queixa:l.queixa,origem:l.origem,leadId:id,etapa:"contato",obs:l.msg,criadoEm:now(),atualizadoEm:now()});
      await upd("leads",id,{status:"Avaliação marcada",respondidoEm:l.respondidoEm||now()},true);const n=S.negocios.find(x=>x.id===r.id)||{id:r.id,paciente:l.paraQuem==="Para um familiar"&&l.paciente?l.paciente:l.nome,responsavel:l.paraQuem==="Para um familiar"?l.nome:"",telefone:l.telefone,bairro:l.bairro,idade:l.idade,queixa:l.queixa,origem:l.origem};marcarAvaliacao(n)}catch(err){toast("Não deu para salvar.")}})()}
  if(a==="novoNegocio")openForm("Novo paciente em potencial",negFields.filter(f=>f.k!=="motivoPerda"),{etapa:"contato",queixa:"Joelho",bairro:"Umarizal",origem:"Indicação médica"},d=>add("negocios",Object.assign(d,{criadoEm:now(),atualizadoEm:now()},marcas(d.etapa,d))));
  if(a==="abrirPaciente"){const n=S.negocios.find(x=>x.id===id);if(n)abrirPaciente(n)}
  if(a==="novaSessao")agendar(null);
  if(a==="agendarPac"){const p=pacDe(id);if(p)agendar(p)}
  if(a==="editarSess"){const s=S.sessoes.find(x=>x.id===id);if(!s)return;openForm("Editar atendimento",sessF(),Object.assign({},s,{inicio:dtl(s.inicio)}),d=>upd("sessoes",id,d));botaoExcluir("sessoes",id)}
  if(a==="concluirSess"){const s=S.sessoes.find(x=>x.id===id);if(s)concluirSess(s)}
  if(a==="evolSess"){const s=S.sessoes.find(x=>x.id===id);if(s)concluirSess(s,true)}
  if(a==="faltouSess"){const s=S.sessoes.find(x=>x.id===id);if(s)faltou(s)}
  if(a==="novoPac")openForm("Cadastrar paciente",pacF(),{status:"Em tratamento",bairro:"Umarizal",queixa:"Joelho",area:AREAS[0],cobertura:"Particular"},d=>{const m=metasDe(d.metas);delete d.metas;return add("pacientes",Object.assign(d,{objetivos:m,testes:{},inicio:now(),criadoEm:now(),indicadoPor:indNome(d.indicadorId)}))});
  if(a==="editarPac"){const p=pacDe(id);if(!p)return;openForm("Editar "+p.nome,pacF(),Object.assign({},p,{metas:(p.objetivos||[]).map(m=>m.t).join("\n")}),d=>{const m=metasDe(d.metas,p.objetivos);delete d.metas;return upd("pacientes",id,Object.assign(d,{objetivos:m,indicadoPor:indNome(d.indicadorId)}))});botaoExcluir("pacientes",id,"Paciente removido")}
  if(a==="verEvol"){const p=pacDe(id);if(p)verEvol(p)}
  if(a==="reavPac"){const p=pacDe(id);if(!p)return;const t=p.testes||{};openForm("Reavaliação de "+p.nome,[{k:"tugAtual",l:"TUG hoje (segundos)",t:"number",half:1},{k:"slAtual",l:"Sentar e levantar em 30 s",t:"number",half:1},{k:"nota",l:"O que mudou e o próximo passo",area:1}],{tugAtual:t.tugAtual||"",slAtual:t.slAtual||""},d=>upd("pacientes",id,{testes:Object.assign({},t,{tugAtual:d.tugAtual,slAtual:d.slAtual}),reavEm:now(),reavNota:d.nota}))}
  if(a==="altaPac"){const p=pacDe(id);if(!p)return;openForm("Alta de "+p.nome,[{k:"resumoAlta",l:"Resumo da alta (vai na mensagem)",area:1,req:1},{k:"exercicios",l:"Exercícios de manutenção",area:1}],{resumoAlta:(p.objetivos||[]).filter(m=>m.ok).map(m=>m.t).join("; "),exercicios:p.exercicios},async d=>{
    await upd("pacientes",id,{status:"Alta",altaEm:now(),resumoAlta:d.resumoAlta,exercicios:d.exercicios,pos:{}},true);
    const k=pacoteAtivo(id);if(k)await upd("pacotes",k.id,{status:"Encerrado",fimEm:now()},true);
    for(const s of sessDe(id).filter(s=>["Agendada","Confirmada"].includes(s.status)))await upd("sessoes",s.id,{status:"Cancelou com aviso",obs:"Alta"},true);
    toast("Alta registrada. Mande o resumo em “Alta e retorno”.")})}
  if(a==="voltarPac"){const p=pacDe(id);if(p)silencio(upd("pacientes",id,{status:"Em tratamento",inicio:now(),reavEm:"",pos:Object.assign({},p.pos,{voltou:now()})}))}
  if(a==="altaMarca"){const p=pacDe(id);if(!p)return;const o=p.pos||{};openForm("Retorno de "+p.nome,[{k:"d0",l:"Resumo enviado em",t:"date",half:1},{k:"d30",l:"Mensagem de 30 dias em",t:"date",half:1},{k:"d90",l:"Convite de 90 dias em",t:"date",half:1},{k:"google",l:"Avaliou no Google?",bool:1,half:1},{k:"indicou",l:"Indicou alguém?",bool:1,half:1}],{d0:dIn(o.d0),d30:dIn(o.d30),d90:dIn(o.d90),google:o.google,indicou:o.indicou},d=>upd("pacientes",id,{pos:Object.assign({},o,d)}))}
  if(a==="altaFim"){const p=pacDe(id);if(p)silencio(upd("pacientes",id,{pos:Object.assign({},p.pos,{fim:now()})}))}
  if(a==="novoPkt")openForm("Vender pacote",pktFields.map(f=>f.k==="pacienteId"?Object.assign({},f,{opts:pacOpts(p=>p.status!=="Alta")}):f),{sessoes:10,valor:PRECO.p10,pago:PRECO.p10,forma:"Pix",inicio:dIn(now())},d=>{if(!d.pacienteId)throw new Error("Escolha o paciente");const k={pacienteId:d.pacienteId,nome:d.sessoes+" sessões",sessoes:d.sessoes,valor:d.valor,forma:d.forma,inicio:d.inicio||now(),status:"Ativo"};Object.assign(k,lancarPag(k,d.pago,d.forma));return add("pacotes",k)});
  if(a==="pagarPkt"){const k=pacoteDe(id);if(!k)return;openForm("Pagamento de "+pacNome(k.pacienteId),[{k:"valor",l:"Valor (R$)",t:"number",req:1,half:1},{k:"forma",l:"Forma",opts:PAGAMENTO,half:1}],{valor:aReceber(k),forma:"Pix"},d=>upd("pacotes",id,lancarPag(k,d.valor,d.forma)))}
  if(a==="reciboPkt"){const k=pacoteDe(id);if(k)recibo(k)}
  if(a==="renovarPkt"){const k=pacoteDe(id);if(!k)return;openForm("Pacote de "+pacNome(k.pacienteId),[{k:"acao",l:"O que fazer",opts:[["renovar","Renovar com um pacote novo"],["encerrar","Só encerrar este pacote"]]},{k:"sessoes",l:"Sessões do novo",t:"number",half:1},{k:"valor",l:"Valor do novo (R$)",t:"number",half:1},{k:"pago",l:"Pago agora (R$)",t:"number",half:1},{k:"forma",l:"Forma",opts:PAGAMENTO,half:1}],{acao:"renovar",sessoes:k.sessoes,valor:k.valor,pago:k.valor,forma:k.forma||"Pix"},async d=>{
    await upd("pacotes",id,{status:"Encerrado",fimEm:now(),renovou:d.acao==="renovar"},true);
    if(d.acao==="renovar"){const n={pacienteId:k.pacienteId,nome:d.sessoes+" sessões",sessoes:d.sessoes,valor:d.valor,forma:d.forma,inicio:now(),status:"Ativo"};Object.assign(n,lancarPag(n,d.pago,d.forma));const r=await S.db.collection("pacotes").add(n);
      for(const s of S.sessoes.filter(s=>String(s.pacoteId)===String(id)&&["Agendada","Confirmada"].includes(s.status)))await upd("sessoes",s.id,{pacoteId:r.id},true);toast("Pacote renovado")}else toast("Pacote encerrado")})}
  if(a==="editarPkt"){const k=pacoteDe(id);if(!k)return;openForm("Editar pacote",[{k:"nome",l:"Nome"},{k:"sessoes",l:"Sessões",t:"number",half:1},{k:"valor",l:"Valor (R$)",t:"number",half:1},{k:"inicio",l:"Começou em",t:"date",half:1},{k:"status",l:"Situação",opts:["Ativo","Encerrado"],half:1}],Object.assign({},k,{inicio:dIn(k.inicio)}),d=>upd("pacotes",id,d));botaoExcluir("pacotes",id)}
  if(a==="novoInd")openForm("Quem indica",indFields,{tipo:"Ortopedista"},d=>add("indicadores",d));
  if(a==="editarInd"){const x=S.indicadores.find(i=>i.id===id);if(!x)return;openForm("Editar "+x.nome,indFields,Object.assign({},x,{ultimoContato:dIn(x.ultimoContato)}),d=>upd("indicadores",id,d));botaoExcluir("indicadores",id)}
  if(a==="novaCampanha")openForm("Lançar números de campanha",campFields,null,d=>add("campanhas",d));
});
/* ---------- topo: período, busca, avisos, conta ---------- */
const $=id=>document.getElementById(id);
const pops=["sinoPop","avPop","buscaPop"];
function closePops(except){pops.forEach(p=>{if(p!==except)$(p).hidden=true})}
$("periodo").addEventListener("change",e=>{S.periodo=e.target.value;try{localStorage.setItem("ef_periodo",S.periodo)}catch(_){}render()});
$("sino").addEventListener("click",e=>{e.stopPropagation();closePops("sinoPop");$("sinoPop").hidden=!$("sinoPop").hidden});
$("avatarBtn").addEventListener("click",e=>{e.stopPropagation();closePops("avPop");$("avPop").hidden=!$("avPop").hidden});
document.addEventListener("click",e=>{if(!e.target.closest(".menuwrap,.search"))closePops()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closePops();$("app").classList.remove("open")}});
$("burger").addEventListener("click",()=>$("app").classList.add("open"));
$("scrim").addEventListener("click",()=>$("app").classList.remove("open"));
$("busca").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase(),pop=$("buscaPop");if(q.length<2){pop.hidden=true;return}
  const r=[...S.leads.map(l=>[l.nome,"Contato · "+(l.status||"")+" · "+(l.queixa||"")+" · "+(l.bairro||""),"leads"]),...S.negocios.map(n=>[n.paciente,"Funil · "+etapaNome(n.etapa)+(N(n.valor)?" · "+brl(n.valor):""),"vendas"]),...S.pacientes.map(p=>[p.nome,"Paciente · "+p.status+" · "+(p.queixa||"")+" · "+(p.bairro||"")+(p.responsavel?" · "+p.responsavel:""),"pacientes"]),...S.sessoes.filter(x=>daysAgo(x.inicio)<1).map(x=>[pacNome(x.pacienteId),(x.tipo||"Sessão")+" · "+dt(x.inicio)+" "+hora(x.inicio)+" · "+x.status,"agenda"]),...S.indicadores.map(x=>[x.nome,"Indica · "+x.tipo,"indicacoes"])].filter(x=>String(x[0]+" "+x[1]).toLowerCase().includes(q)).slice(0,8);
  pop.innerHTML='<div class="pop-h"><b>Resultados</b><span class="faint">'+r.length+'</span></div>'+(r.length?'<ul>'+r.map(([n,d,v])=>'<li><a href="#'+v+'"><span><b>'+esc(n)+'</b><br><span class="faint">'+esc(d)+'</span></span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:14px">Nada encontrado.</p>');
  closePops("buscaPop");pop.hidden=false});
$("buscaPop").addEventListener("click",()=>{$("buscaPop").hidden=true;$("busca").value=""});
$("sinoPop").addEventListener("click",e=>{if(e.target.closest("a"))$("sinoPop").hidden=true});

/* ---------- login ---------- */
const ME={name:"",avatarUrl:"",ok:false};
function picHtml(){return ME.avatarUrl&&/^(https:\/\/|img\/)/.test(ME.avatarUrl)?'<img alt="" src="'+esc(ME.avatarUrl)+'">':esc(iniciais(ME.name))}
function logado(){try{return sessionStorage.getItem("ef_login")==="1"}catch(_){return false}}
const MODO=["api","demo"].includes(window.EF_MODO)?window.EF_MODO:"artifact";
function showLogin(state,erro){
  $("app").hidden=true;$("login").hidden=false;drawGrain();
  const c=$("loginCard");
  let h='<div><h1>Entrar no painel</h1><p class="muted" style="margin-top:6px">Contatos, agenda e rota, evolução dos pacientes, pacotes e recibos num lugar só.</p></div>';
  if(MODO==="demo"){
    h+='<div class="who"><div class="pic"><img src="img/eduarda.webp" alt=""></div><div><div class="faint">Prévia para aprovação</div><b>Eduarda Cristina · pacientes de exemplo</b></div></div>'
     +'<button class="btn pri" id="entrar">Entrar na prévia</button>'
     +'<p class="fine">Nesta prévia nada sai do seu aparelho. O que você editar fica salvo só neste navegador.</p>';
    c.innerHTML=h;$("entrar").onclick=()=>{ME.name="Eduarda";ME.avatarUrl="img/eduarda.webp";ME.ok=true;entrar()};return;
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
  else h+='<div class="banner"><span>Para entrar, acesse com sua conta. O acesso é liberado por convite da Eduarda.</span></div>';
  c.innerHTML=h;const b=$("entrar");if(b){b.onclick=entrar}
}
function entrar(){try{sessionStorage.setItem("ef_login","1")}catch(_){}$("login").hidden=true;$("app").hidden=false;renderConta();render()}
async function sair(){try{sessionStorage.removeItem("ef_login")}catch(_){}closePops();if(MODO==="api"){try{await fetch("/api/logout",{method:"POST"})}catch(_){}if(apiTimer)clearInterval(apiTimer)}showLogin()}
function renderConta(){
  $("avPic").innerHTML=picHtml();$("avNome").textContent=ME.name||"Conta";
  $("avPop").innerHTML='<div class="pop-h"><span><b>'+esc(ME.name||"Usuário")+'</b><br><span class="faint">Fisioterapia domiciliar · Belém-PA</span></span></div><ul><li><a href="#equipe">Equipe e acessos</a></li><li><a href="#conexoes">Integrações</a></li>'+(MODO==="demo"?'<li><button id="resetBtn">Voltar aos dados de exemplo</button></li>':"")+'<li><button id="sairBtn">Sair</button></li></ul>';
  if($("resetBtn"))$("resetBtn").onclick=()=>{closePops();S.db&&S.db._reset&&S.db._reset();toast("Exemplos restaurados")};
  $("sairBtn").onclick=sair;$("avPop").querySelectorAll("a").forEach(a=>a.onclick=()=>closePops());
}
/* fundo do login: arcos de movimento em malva e dourado sobre o ameixa */
function drawGrain(){
  const cv=$("grain");if(!cv||$("login").hidden)return;const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;
  const x=cv.getContext("2d");x.scale(dpr,dpr);x.clearRect(0,0,r.width,r.height);
  const cx=r.width*.95,cy=r.height*.6,M=Math.max(r.width,r.height);
  for(let k=0;k<18;k++){const rad=60+k*M*.045;x.beginPath();x.arc(cx,cy,rad,Math.PI*.95,Math.PI*1.62);x.strokeStyle=k%6===2?"rgba(184,151,106,.45)":"rgba(201,169,176,"+(.06+.012*(18-k)).toFixed(3)+")";x.lineWidth=k%6===2?1.3:1;x.setLineDash(k%4===1?[2,6]:[]);x.stroke()}
  x.setLineDash([]);
  const g=x.createLinearGradient(0,r.height,r.width,0);g.addColorStop(0,"rgba(43,36,38,1)");g.addColorStop(.5,"rgba(43,36,38,.72)");g.addColorStop(1,"rgba(43,36,38,.05)");x.fillStyle=g;x.fillRect(0,0,r.width,r.height);
}
window.addEventListener("resize",drawGrain);

/* ---------- dados ---------- */
try{const p=localStorage.getItem("ef_periodo");if(p)S.periodo=p}catch(_){}
const COLS=["leads","negocios","pacientes","sessoes","pacotes","indicadores","campanhas","instagram"];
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
  const KEY="ef_painel_demo_v1";let data=null;const subs={};
  try{data=JSON.parse(localStorage.getItem(KEY)||"null")}catch(_){}
  if(!data||!data.pacientes||data.v!==SEMENTE_V||data.dia!==hojeKey())data=semente();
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
/* exemplos: pacientes, médicos e números fictícios; foto, CREFITO, bairros de Belém e posts do Instagram são reais */
const SEMENTE_V=3;
function semente(){
  const ex={exemplo:true};
  const hoje0=new Date();hoje0.setHours(0,0,0,0);
  const D=n=>new Date(Date.now()-n*864e5).toISOString();
  const DIA=(d,h,m)=>{const x=new Date(hoje0);x.setDate(x.getDate()+d);x.setHours(h,m||0,0,0);return x};
  const M=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n);return mesKey(d.toISOString())};
  const indicadores=[
    {id:"i1",nome:"Dr. Ricardo Menezes",tipo:"Ortopedista",local:"Consultório no Umarizal",telefone:"(91) 98100-2201",ultimoContato:D(12)},
    {id:"i2",nome:"Dra. Lúcia Farias",tipo:"Geriatra",local:"Clínica em Nazaré",telefone:"(91) 98100-3302",ultimoContato:D(75)},
    {id:"i3",nome:"Dr. Paulo Sena",tipo:"Cardiologista",local:"Batista Campos",telefone:"(91) 98100-4403",ultimoContato:D(40)},
    {id:"i4",nome:"Equipe de alta hospitalar",tipo:"Hospital",local:"Hospital no Marco",telefone:"(91) 98100-5504",ultimoContato:D(20)},
    {id:"i5",nome:"Sandra Bentes",tipo:"Paciente",local:"filha da D. Maria José",telefone:"(91) 98200-1105",ultimoContato:D(30)},
    {id:"i6",nome:"Raul Tavares",tipo:"Paciente",local:"tratou o ombro",telefone:"(91) 98200-2206",ultimoContato:D(33)}].map(x=>Object.assign(x,ex));
  /* pacientes em tratamento: P = a cada quantos dias, f = fase, h = horário, n = sessões do pacote, feitas = já usadas */
  const EVO={
    "Equilíbrio e quedas":["Treino de marcha no corredor com cones e caneleira de 1 kg, 3 voltas. Sentar e levantar da cadeira 3x10 com apoio. Relatou menos medo de levantar à noite.","Equilíbrio em pé com apoio na pia, passo lateral e passo à frente. Subiu o degrau da varanda com a filha só olhando.","Circuito na sala: levantar, caminhar até a porta, contornar o cone e voltar. Menos pausas que na semana passada."],
    "Pós-operatório":["Flexão do joelho ativo-assistida, extensão sentado com caneleira de 1 kg, subida de um degrau da área. Gelo 15 min no fim. Inchaço menor.","Marcha com bengala no quintal, 4 voltas. Flexão chegou a 95 graus. Sem dor ao descer o degrau da cozinha.","Bicicleta sem carga 8 min, ponte 3x10, treino de escada da frente da casa com corrimão."],
    "Coluna lombar":["Mobilidade da coluna deitada, ponte 3x12, prancha adaptada 3x20 s. Orientada sobre a postura para lavar louça.","Alongamento de posteriores, perdigueiro 3x10, agachamento na cadeira. Conseguiu calçar o sapato sem travar.","Fortalecimento de abdome e glúteo com faixa leve. Dor só no fim do dia, sem acordar à noite."],
    "Pós-internação":["Cicloergômetro de braço 10 min, saturação entre 94 e 96%. Respiração com lábios franzidos. Caminhou até o portão com a neta.","Marcha no corredor 6 min com pausa, saturação mínima 93%. Tosse menos frequente.","Sentar e levantar 2x8, exercícios respiratórios com inspirômetro. Disse que já toma banho sentado sem cansar."],
    "Ombro":["Pendular, rotação externa com faixa elástica leve, mobilização da escápula. Alcançou a prateleira do armário com dor leve.","Elevação do braço na parede até a marca de fita, 3x10. Dormiu do lado do ombro duas noites.","Fortalecimento de manguito com faixa média. Pendurou roupa no varal sem parar."],
    "AVC e neurológico":["Transferência cama-cadeira, descarga de peso no lado afetado, marcha com andador no quarto. A cuidadora treinou o apoio.","Treino de alcance sentada, pinça com prendedor de roupa, 3 séries. Segurou o copo com a mão afetada.","Marcha com andador da cama até a sala, 2 vezes. Ficou em pé 2 min sem apoio das mãos."],
    "Joelho":["Bicicleta ergométrica 10 min, agachamento parcial segurando na pia 3x10, subida de degrau. Menos dor para subir a escada de casa.","Extensão de joelho com caneleira de 2 kg, ponte, marcha. Andou até a padaria da esquina.","Treino de escada 3 lances com corrimão, alongamento. Dor 2 ao final."],
    "Quadril":["Abdução em pé com apoio, ponte, marcha lateral no corredor. Ficou em pé no banho sem segurar na barra.","Ponte unilateral, subida de degrau, marcha com mudança de direção. Sem dor ao entrar no carro.","Treino de levantar do chão com apoio no sofá, ensinado também para o filho."]};
  const PAC=[
    {id:"p1",nome:"Raimunda Costa",idade:78,bairro:"Umarizal",endereco:"Tv. Dom Romualdo de Seixas",queixa:"Equilíbrio e quedas",area:"Funcionalidade do idoso",diagnostico:"Duas quedas em casa este ano, medo de andar sozinha",responsavel:"Carla",parentesco:"filha",telResp:"(91) 98301-1101",origem:"Indicação médica",indicadorId:"i2",P:3,f:0,h:[8,0],n:10,feitas:6,dor:[6,3],tug:[18.2,13.6],sl:[6,9],metas:["Levantar da cama à noite sem ajuda","Andar até a cozinha sem segurar nos móveis","Tomar banho em pé com a barra"],ok:[1,0,0],falta:3,exer:"sentar e levantar da cadeira 10 vezes, 2 vezes ao dia; ficar em pé segurando na pia e tirar um pé do chão por 10 segundos, cada lado."},
    {id:"p2",nome:"Antônio Ferreira",idade:71,bairro:"Marco",endereco:"Av. Rômulo Maiorana",queixa:"Pós-operatório",area:"Traumato-ortopedia",diagnostico:"Prótese total de joelho direito há 6 semanas",responsavel:"Marcos",parentesco:"filho",telResp:"(91) 98301-2202",origem:"Indicação médica",indicadorId:"i1",P:2,f:0,h:[9,30],n:20,feitas:12,dor:[8,3],tug:[22.4,14.1],sl:[4,8],reavDias:9,metas:["Dobrar o joelho até 110 graus","Andar sem bengala dentro de casa","Subir a escada da frente da casa"],ok:[0,1,0],semEvo:1,exer:"deitado, dobrar e esticar o joelho 15 vezes; sentado, esticar a perna e segurar 5 segundos, 3x10; gelo 15 minutos depois."},
    {id:"p3",nome:"Lúcia Monteiro",idade:54,bairro:"Batista Campos",endereco:"R. dos Mundurucus",queixa:"Coluna lombar",area:"Traumato-ortopedia",diagnostico:"Lombalgia crônica, hérnia L4-L5 sem indicação cirúrgica",telefone:"(91) 98301-3303",origem:"Instagram (sem anúncio)",P:3,f:1,h:[8,0],n:10,feitas:9,dor:[7,2],metas:["Trabalhar sentada 2 h sem dor","Voltar à caminhada na Praça Batista Campos"],ok:[1,1],cob:"Particular com reembolso",plano:"Unimed Belém",cpf:"412.887.302-15",exer:"ponte 3x12, perdigueiro 3x10, alongamento de posteriores 30 segundos cada perna, todo dia."},
    {id:"p4",nome:"Benedito Silva",idade:82,bairro:"Pedreira",endereco:"Pass. Mucajá",queixa:"Pós-internação",area:"Cardiorrespiratória",diagnostico:"Pneumonia, 12 dias internado, alta há 3 semanas",responsavel:"Ana",parentesco:"neta",telResp:"(91) 98301-4404",origem:"Indicação médica",indicadorId:"i4",P:3,f:1,h:[14,0],n:10,feitas:5,dor:[3,1],tug:[24.0,19.5],sl:[3,6],metas:["Caminhar 6 minutos sem a saturação cair de 92%","Tomar banho sozinho sentado"],ok:[0,1],pagoParcial:650,exer:"respiração com lábios franzidos 5 minutos, 3 vezes ao dia; caminhar no corredor 3 vezes com pausa."},
    {id:"p5",nome:"Marta Rodrigues",idade:63,bairro:"Nazaré",endereco:"Av. Nazaré",queixa:"Ombro",area:"Traumato-ortopedia",diagnostico:"Tendinopatia do supraespinhal à direita",telefone:"(91) 98301-5505",origem:"Anúncio (Meta)",P:4,f:0,h:[10,45],n:8,feitas:2,cancel:1,dor:[6,5],metas:["Pentear o cabelo sem dor","Dormir sobre o ombro direito"],ok:[0,0],exer:"pendular 1 minuto, elevação na parede 10 vezes, rotação com faixa 3x10."},
    {id:"p6",nome:"Conceição Lobato",idade:85,bairro:"Cremação",endereco:"R. dos Pariquis",queixa:"AVC e neurológico",area:"Funcionalidade do idoso",diagnostico:"AVC isquêmico há 4 meses, lado esquerdo",responsavel:"Joana",parentesco:"filha",telResp:"(91) 98301-6606",origem:"Indicação de paciente",indicadorId:"i5",P:2,f:1,h:[15,30],n:20,feitas:15,dor:[4,2],tug:[38.0,27.5],sl:[0,3],falta:9,reavDias:11,metas:["Passar da cama para a cadeira com ajuda mínima","Andar com andador até a sala","Comer segurando a colher com a mão esquerda"],ok:[1,1,0],exer:"com a Joana: descarga de peso sentada, 10 vezes cada lado; apertar a bolinha com a mão esquerda 3x15."},
    {id:"p7",nome:"Jorge Almeida",idade:67,bairro:"Souza",endereco:"Tv. Mauriti",queixa:"Joelho",area:"Traumato-ortopedia",diagnostico:"Artrose nos dois joelhos",telefone:"(91) 98301-7707",origem:"Google",P:4,f:2,h:[16,30],n:10,feitas:4,futuras:0,falta:2,dor:[7,4],sl:[8,11],metas:["Subir a escada de casa sem parar","Caminhar 20 minutos"],ok:[0,0],exer:"bicicleta 10 minutos, agachamento segurando na pia 3x10, subir e descer o degrau 10 vezes."},
    {id:"p8",nome:"Helena Prado",idade:74,bairro:"Reduto",endereco:"R. Ó de Almeida",queixa:"Quadril",area:"Traumato-ortopedia",diagnostico:"Fratura de fêmur operada há 4 meses",telefone:"(91) 98301-8808",origem:"Site (Onde dói?)",P:4,f:2,h:[11,0],n:10,feitas:8,dor:[5,2],tug:[16.5,12.8],sl:[7,10],metas:["Entrar e sair do carro sem dor","Ficar em pé no banho sem barra"],ok:[1,1],reavDias:36,exer:"abdução em pé com apoio 3x10, ponte 3x10, marcha lateral no corredor."}];
  const pacientes=[],sessoes=[],pacotes=[],negocios=[];
  let sid=0;const S_=o=>sessoes.push(Object.assign({id:"s"+(++sid)},o,ex));
  const agoraH=new Date().getHours()+new Date().getMinutes()/60;
  PAC.forEach(p=>{
    /* dias candidatos */
    const dias=[];for(let d=-80;d<=14;d++){const x=DIA(d,p.h[0],p.h[1]);if(x.getDay()===0)continue;if(((d+p.f)%p.P+p.P)%p.P===0)dias.push(d)}
    const passou=d=>d<0||(d===0&&p.h[0]+p.h[1]/60<agoraH-1);
    const past=dias.filter(passou),fut=dias.filter(d=>!passou(d));
    const extra=(p.cancel||0);
    const pd=past.slice(-(p.feitas+extra));
    const inicioD=pd[0]-3;
    const kid="k"+p.id;
    const temFut=p.futuras===0?[]:fut.slice(0,Math.min(p.n-p.feitas,6));
    pd.forEach((d,i)=>{const x=DIA(d,p.h[0],p.h[1]);const ult=i===pd.length-1;
      let st="Realizada";if(p.falta&&i===p.falta)st="Faltou";if(p.cancel&&i===1)st="Cancelou com aviso";
      const fr=pd.length>1?i/(pd.length-1):1;const dor=Math.round(p.dor[0]+(p.dor[1]-p.dor[0])*fr+(i%3===1?.4:0));
      const ev=EVO[p.queixa]||EVO["Joelho"];
      S_({pacienteId:p.id,pacoteId:st==="Cancelou com aviso"?"":kid,tipo:i===0?"Sessão":"Sessão",inicio:x.toISOString(),min:SESSAO_MIN,status:st,dor:st==="Realizada"?Math.max(0,Math.min(10,dor)):"",evolucao:st==="Realizada"&&!(p.semEvo&&ult)?ev[i%ev.length]:"",confirmadaEm:new Date(x.getTime()-18*36e5).toISOString(),obs:st==="Faltou"?"Avisou 1 h antes que ia ao médico":st==="Cancelou com aviso"?"Avisou na véspera, viagem":""})});
    if(p.cancel){const c=sessoes.find(s=>s.pacienteId===p.id&&s.status==="Cancelou com aviso");if(c)c.pacoteId=""}
    temFut.forEach((d,i)=>{const x=DIA(d,p.h[0],p.h[1]);const amanha=d===1||(d===2&&DIA(1,8).getDay()===0);
      S_({pacienteId:p.id,pacoteId:kid,tipo:"Sessão",inicio:x.toISOString(),min:SESSAO_MIN,status:d===0||(!amanha&&i%2===0)?"Confirmada":"Agendada",confirmadaEm:d===0?D(.6):D(.2)})});
    /* avaliação inicial */
    const av=DIA(inicioD-2,p.h[0],p.h[1]);
    S_({pacienteId:p.id,tipo:"Avaliação",inicio:av.toISOString(),min:75,valor:0,status:"Realizada",dor:p.dor[0],evolucao:"Avaliação em casa: "+p.diagnostico.toLowerCase()+". Queixa principal: "+p.queixa.toLowerCase()+". Ambiente: "+(p.idade>75?"tapetes soltos na sala e banheiro sem barra, orientada a família.":"casa sem degraus internos.")+" Plano: "+p.n+" sessões."});
    pacientes.push(Object.assign({id:p.id,nome:p.nome,idade:p.idade,bairro:p.bairro,endereco:p.endereco,queixa:p.queixa,area:p.area,diagnostico:p.diagnostico,responsavel:p.responsavel||"",parentesco:p.parentesco||"",telResp:p.telResp||"",telefone:p.telefone||"",origem:p.origem,indicadorId:p.indicadorId||"",indicadoPor:(indicadores.find(i=>i.id===p.indicadorId)||{}).nome||"",status:"Em tratamento",inicio:DIA(inicioD,8).toISOString(),reavEm:p.reavDias?D(p.reavDias):"",objetivos:p.metas.map((t,i)=>({t,ok:!!p.ok[i]})),testes:{tugIni:p.tug?p.tug[0]:"",tugAtual:p.tug&&p.feitas>=5?p.tug[1]:"",slIni:p.sl?p.sl[0]:"",slAtual:p.sl&&p.feitas>=5?p.sl[1]:""},cobertura:p.cob||"Particular",planoReemb:p.plano||"",cpfPagador:p.cpf||"",exercicios:p.exer,negocioId:"n"+p.id,criadoEm:av.toISOString()},ex));
    const valor=p.n===20?PRECO.p20:p.n===8?PRECO.p8:PRECO.p10;
    const pago=p.pagoParcial||valor;
    pacotes.push(Object.assign({id:kid,pacienteId:p.id,nome:p.n+" sessões",sessoes:p.n,valor,pago,forma:p.pagoParcial?"Pix":["Pix","Cartão de crédito","Pix","Transferência"][sid%4],inicio:DIA(inicioD,8).toISOString(),status:"Ativo",pagamentos:[{data:DIA(inicioD,8).toISOString(),valor:pago,forma:"Pix"}]},ex));
    negocios.push(Object.assign({id:"n"+p.id,paciente:p.nome,responsavel:p.responsavel||"",telefone:p.telResp||p.telefone,idade:p.idade,bairro:p.bairro,queixa:p.queixa,origem:p.origem,plano:p.n+" sessões",valor,etapa:"fechado",avaliou:true,criadoEm:DIA(inicioD-5,10).toISOString(),atualizadoEm:DIA(inicioD,10).toISOString(),fechadoEm:DIA(inicioD,10).toISOString()},ex));
  });
  /* pausada */
  pacientes.push(Object.assign({id:"p9",nome:"Rosa Cardoso",idade:69,bairro:"Marambaia",endereco:"Rod. Augusto Montenegro",queixa:"Coluna lombar",area:"Traumato-ortopedia",diagnostico:"Lombalgia",telefone:"(91) 98301-9909",origem:"Indicação de paciente",indicadorId:"i6",indicadoPor:"Raul Tavares",status:"Pausado",inicio:D(45),objetivos:[{t:"Cuidar dos netos sem dor nas costas",ok:false}],testes:{},cobertura:"Particular",exercicios:"ponte 3x10 e alongamento todo dia.",obs:"Viajou para Castanhal, volta em janeiro"},ex));
  pacotes.push(Object.assign({id:"kp9",pacienteId:"p9",nome:"10 sessões",sessoes:10,valor:PRECO.p10,pago:PRECO.p10,forma:"Pix",inicio:D(45),status:"Ativo",pagamentos:[{data:D(45),valor:PRECO.p10,forma:"Pix"}]},ex));
  [40,37,33,30,26].forEach((d,i)=>S_({pacienteId:"p9",pacoteId:"kp9",tipo:"Sessão",inicio:DIA(-d,17,0).toISOString(),status:"Realizada",dor:6-i,evolucao:EVO["Coluna lombar"][i%3]}));
  /* altas */
  const ALTAS=[
    {id:"a1",nome:"Maria José Bentes",idade:80,bairro:"Fátima",queixa:"Equilíbrio e quedas",area:"Funcionalidade do idoso",responsavel:"Sandra",parentesco:"filha",telResp:"(91) 98200-1105",alta:3,pos:{},n:20,dor:[5,1],origem:"Indicação médica",ind:"i2",resumo:"anda dentro de casa sem apoio, levanta da cama sozinha e não caiu mais"},
    {id:"a2",nome:"Raul Tavares",idade:58,bairro:"São Brás",queixa:"Ombro",area:"Traumato-ortopedia",telefone:"(91) 98200-2206",alta:35,pos:{d0:D(35)},n:10,dor:[7,1],origem:"Instagram (sem anúncio)",resumo:"braço sobe até o fim, sem dor para dormir",indicou:true},
    {id:"a3",nome:"Celina Rocha",idade:76,bairro:"Marco",queixa:"Pós-operatório",area:"Traumato-ortopedia",responsavel:"Pedro",parentesco:"filho",telResp:"(91) 98200-3307",alta:95,pos:{d0:D(95),d30:D(64),google:true},n:20,dor:[8,2],origem:"Indicação médica",ind:"i1",resumo:"anda sem andador e sobe a escada de casa"},
    {id:"a4",nome:"Fábio Nunes",idade:45,bairro:"Umarizal",queixa:"Coluna lombar",area:"Traumato-ortopedia",telefone:"(91) 98200-4408",alta:128,pos:{d0:D(128),d30:D(97),d90:D(36),google:true,indicou:true,fim:D(30)},n:10,dor:[8,1],origem:"Anúncio (Meta)",resumo:"voltou ao futebol de sábado"}];
  ALTAS.forEach(a=>{const ini=a.alta+a.n*3+4;
    pacientes.push(Object.assign({id:a.id,nome:a.nome,idade:a.idade,bairro:a.bairro,endereco:"",queixa:a.queixa,area:a.area,responsavel:a.responsavel||"",parentesco:a.parentesco||"",telResp:a.telResp||"",telefone:a.telefone||"",origem:a.origem,indicadorId:a.ind||"",indicadoPor:(indicadores.find(i=>i.id===a.ind)||{}).nome||"",status:"Alta",inicio:D(ini),altaEm:D(a.alta),resumoAlta:a.resumo,objetivos:[{t:a.resumo,ok:true}],testes:{},cobertura:"Particular",exercicios:"manter os exercícios da folha 3 vezes por semana.",pos:Object.assign({},a.pos,a.indicou?{indicou:true}:{})},ex));
    const v=a.n===20?PRECO.p20:PRECO.p10;
    pacotes.push(Object.assign({id:"k"+a.id,pacienteId:a.id,nome:a.n+" sessões",sessoes:a.n,valor:v,pago:v,forma:"Pix",inicio:D(ini),status:"Encerrado",fimEm:D(a.alta),renovou:a.n===20,pagamentos:a.n===20?[{data:D(ini),valor:v/2,forma:"Pix"},{data:D(ini-30),valor:v/2,forma:"Pix"}]:[{data:D(ini),valor:v,forma:"Pix"}]},ex));
    for(let i=0;i<a.n;i++){const d=a.alta+(a.n-1-i)*3;S_({pacienteId:a.id,pacoteId:"k"+a.id,tipo:"Sessão",inicio:DIA(-d,9,0).toISOString(),status:"Realizada",dor:Math.round(a.dor[0]+(a.dor[1]-a.dor[0])*i/(a.n-1)),evolucao:(EVO[a.queixa]||EVO.Joelho)[i%3]})}
    negocios.push(Object.assign({id:"n"+a.id,paciente:a.nome,responsavel:a.responsavel||"",telefone:a.telResp||a.telefone,idade:a.idade,bairro:a.bairro,queixa:a.queixa,origem:a.origem,plano:a.n+" sessões",valor:v,etapa:"fechado",avaliou:true,criadoEm:D(ini+5),atualizadoEm:D(ini),fechadoEm:D(ini)},ex))});
  /* em avaliação: marcada para o próximo dia útil */
  let dAv=1;while(DIA(dAv,10).getDay()===0)dAv++;
  pacientes.push(Object.assign({id:"p10",nome:"Osvaldo Pinheiro",idade:76,bairro:"Telégrafo",endereco:"Tv. Pirajá",queixa:"Joelho",area:"Traumato-ortopedia",responsavel:"Cristiane",parentesco:"filha",telResp:"(91) 98301-1010",origem:"Site (Onde dói?)",status:"Em avaliação",negocioId:"nav",objetivos:[],testes:{},cobertura:"Particular",criadoEm:D(1)},ex));
  S_({pacienteId:"p10",tipo:"Avaliação",inicio:DIA(dAv,10,15).toISOString(),min:75,valor:PRECO.avaliacao,status:"Agendada"});
  /* avulsas pagas (pacientes que fizeram só avaliação ou sessão avulsa) */
  [[52,"a4"],[20,"p9"],[3,"a2"],[1,"a4"]].forEach(([d,p],i)=>S_({pacienteId:p,tipo:"Sessão",inicio:DIA(-d,18,0).toISOString(),status:"Realizada",valor:PRECO.avulsa,dor:3,evolucao:"Sessão avulsa de manutenção."}));
  /* funil em aberto */
  let li=0;const RESP=[0,0,6,14,42,9,95,4,18,11,0,27,7,13];
  const L=(nome,tel,paraQuem,paciente,idade,bairro,queixa,origem,status,dias,msg,campanha)=>{const r=RESP[li++%RESP.length];return Object.assign({id:"l"+nome.replace(/\W/g,"").toLowerCase(),nome,telefone:tel,paraQuem,paciente,idade,bairro,queixa,origem,status,criadoEm:D(dias),respondidoEm:status==="Novo"?null:new Date(Date.now()-dias*864e5+r*6e4).toISOString(),msg,campanha:campanha||""},ex)};
  const leads=[
    L("Patrícia Moura","(91) 98455-1201","Para um familiar","Seu Zé (pai)",81,"Marco","Equilíbrio e quedas","Site (Onde dói?)","Novo",.15,"Meu pai caiu no banheiro semana passada e agora tem medo de andar. Vocês atendem no Marco?"),
    L("Renata Siqueira","(91) 99102-3344","Para mim","",47,"Umarizal","Coluna lombar","Anúncio (Meta)","Novo",.5,"Travei a coluna e não consigo ir na clínica. Atende em casa no fim da tarde?","Fisioterapia em casa · Belém"),
    L("Gilberto Ramos","(91) 98777-0902","Para um familiar","D. Iracema (mãe)",88,"Icoaraci","Pós-internação","Instagram (sem anúncio)","Novo",1.3,"Minha mãe saiu do hospital ontem, ficou muito fraca. Atendem em Icoaraci?"),
    L("Cristiane Pinheiro","(91) 98301-1010","Para um familiar","Osvaldo (pai)",76,"Telégrafo","Joelho","Site (Onde dói?)","Avaliação marcada",2,"Meu pai tem artrose, está com dificuldade para levantar da cadeira."),
    L("Débora Lins","(91) 98654-2211","Para mim","",39,"Nazaré","Pescoço","Anúncio (Meta)","Em conversa",3,"Dor no pescoço de tanto trabalhar no computador.","Fisioterapia em casa · Belém"),
    L("Cleide Barros","(91) 98123-4455","Para mim","",66,"Sacramenta","Quadril","Indicação médica","Avaliação marcada",6,"O Dr. Ricardo pediu fisioterapia depois da prótese de quadril."),
    L("Thiago Neves","(91) 99232-1100","Para um familiar","avó",90,"Guamá","AVC e neurológico","Instagram (sem anúncio)","Em conversa",4,"Minha avó teve AVC, queria saber como funciona e valores."),
    L("Wanda Freitas","(91) 98340-5566","Para mim","",58,"Batista Campos","Ombro","Google","Avaliação marcada",9,"Ombro congelado, já fiz em clínica e parei."),
    L("Eliane Gomes","(91) 98011-7788","Para um familiar","pai",79,"Pedreira","Fôlego e cansaço","Indicação de paciente","Sem interesse",15,"Queria pelo plano.",""),
    L("Márcio Sales","(91) 98555-3321","Para mim","",51,"Ananindeua","Joelho","Anúncio (Meta)","Sem interesse",22,"Quanto custa a sessão?","Fisioterapia em casa · Belém"),
    L("Sônia Pereira","(91) 98222-9090","Para um familiar","mãe",84,"Cremação","Equilíbrio e quedas","Site (Onde dói?)","Avaliação marcada",26,"Minha mãe está andando arrastando os pés."),
    L("Luana Matos","(91) 98999-1414","Para mim","",33,"Reduto","Coluna lombar","Instagram (sem anúncio)","Em conversa",30,"Vi o vídeo do ombro e me identifiquei, mas é lombar.")];
  negocios.push(
    Object.assign({id:"nav",paciente:"Osvaldo Pinheiro",responsavel:"Cristiane",telefone:"(91) 98301-1010",idade:76,bairro:"Telégrafo",queixa:"Joelho",origem:"Site (Onde dói?)",leadId:"lcristianepinheiro",etapa:"avaliacao",avaliacaoEm:DIA(dAv,10,15).toISOString(),criadoEm:D(2),atualizadoEm:D(1)},ex),
    Object.assign({id:"ncl",paciente:"Cleide Barros",telefone:"(91) 98123-4455",idade:66,bairro:"Sacramenta",queixa:"Quadril",origem:"Indicação médica",leadId:"lcleidebarros",etapa:"avaliado",avaliou:true,plano:"20 sessões, 2x por semana",criadoEm:D(6),atualizadoEm:D(2)},ex),
    Object.assign({id:"nwf",paciente:"Wanda Freitas",telefone:"(91) 98340-5566",idade:58,bairro:"Batista Campos",queixa:"Ombro",origem:"Google",leadId:"lwandafreitas",etapa:"plano",avaliou:true,plano:"10 sessões, 2x por semana",valor:PRECO.p10,meta:"levantar o braço para pentear o cabelo",criadoEm:D(9),atualizadoEm:D(5)},ex),
    Object.assign({id:"nsp",paciente:"D. Lurdes Pereira",responsavel:"Sônia",telefone:"(91) 98222-9090",idade:84,bairro:"Cremação",queixa:"Equilíbrio e quedas",origem:"Site (Onde dói?)",leadId:"lsoniapereira",etapa:"plano",avaliou:true,plano:"10 sessões, 2x por semana",valor:PRECO.p10,criadoEm:D(26),atualizadoEm:D(1)},ex),
    Object.assign({id:"ndl",paciente:"Débora Lins",telefone:"(91) 98654-2211",idade:39,bairro:"Nazaré",queixa:"Pescoço",origem:"Anúncio (Meta)",leadId:"ldeboralins",etapa:"contato",criadoEm:D(3),atualizadoEm:D(2)},ex),
    Object.assign({id:"ntn",paciente:"Avó do Thiago",responsavel:"Thiago",telefone:"(91) 99232-1100",idade:90,bairro:"Guamá",queixa:"AVC e neurológico",origem:"Instagram (sem anúncio)",leadId:"lthiagoneves",etapa:"contato",criadoEm:D(4),atualizadoEm:D(3)},ex),
    Object.assign({id:"nef",paciente:"Pai da Eliane",responsavel:"Eliane",telefone:"(91) 98011-7788",idade:79,bairro:"Pedreira",queixa:"Fôlego e cansaço",origem:"Indicação de paciente",etapa:"perdido",motivoPerda:"Queria pelo plano de saúde",criadoEm:D(15),atualizadoEm:D(12)},ex),
    Object.assign({id:"nms",paciente:"Márcio Sales",telefone:"(91) 98555-3321",idade:51,bairro:"Ananindeua",queixa:"Joelho",origem:"Anúncio (Meta)",etapa:"perdido",motivoPerda:"Achou caro",avaliou:true,valor:PRECO.p10,criadoEm:D(22),atualizadoEm:D(18)},ex),
    Object.assign({id:"nxx",paciente:"Gerson Melo",telefone:"(91) 98444-1212",idade:70,bairro:"Icoaraci",queixa:"Pós-operatório",origem:"Google",etapa:"perdido",motivoPerda:"Bairro fora da área",criadoEm:D(40),atualizadoEm:D(39)},ex));
  const campanhas=[
    {nome:"Fisioterapia em casa · Belém",plataforma:"Meta Ads",mes:M(0),investimento:320,impressoes:21400,cliques:610,leads:13},
    {nome:"Fisioterapia em casa · Belém",plataforma:"Meta Ads",mes:M(1),investimento:350,impressoes:23800,cliques:655,leads:15},
    {nome:"Idoso caiu? Avaliação em casa",plataforma:"Meta Ads",mes:M(2),investimento:300,impressoes:18200,cliques:402,leads:7},
    {nome:"fisioterapia domiciliar belém",plataforma:"Google Ads",mes:M(0),investimento:180,impressoes:2900,cliques:240,leads:6},
    {nome:"fisioterapia domiciliar belém",plataforma:"Google Ads",mes:M(1),investimento:200,impressoes:3100,cliques:262,leads:5},
    {nome:"Reel: ajudar minha mãe a voltar a andar",plataforma:"Instagram (sem anúncio)",mes:M(0),investimento:0,impressoes:48200,cliques:0,leads:6},
    {nome:"Reel: idoso fazendo abdominal do jeitinho dele",plataforma:"Instagram (sem anúncio)",mes:M(1),investimento:0,impressoes:31500,cliques:0,leads:4},
    {nome:"Carrossel: quando o domiciliar é a melhor opção",plataforma:"Instagram (sem anúncio)",mes:M(1),investimento:0,impressoes:9800,cliques:0,leads:3}].map((c,i)=>Object.assign({id:"c"+i},c,ex));
  const instagram=[[5,1980,9800,640,10],[4,2110,12100,710,11],[3,2290,15600,880,13],[2,2480,19900,1020,12],[1,2760,34200,1610,14],[0,3050,52800,2340,15]].map(([m,s,a,i,p])=>Object.assign({id:"ig"+m,mes:M(m),seguidores:s,alcance:a,interacoes:i,posts:p},ex));
  return {v:SEMENTE_V,dia:hojeKey(),leads,negocios,pacientes,sessoes,pacotes,indicadores,campanhas,instagram,config:{}};
}
const slow=setTimeout(()=>{if(!S.loaded){S.dbState="slow";render()}},10000);
if(MODO==="demo"){
  ligarDb(demoDb());
  if(logado()){ME.name="Eduarda";ME.avatarUrl="img/eduarda.webp";ME.ok=true;entrar()}else showLogin();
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
