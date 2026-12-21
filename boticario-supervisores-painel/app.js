{
"use strict";
/* Painel de supervisores de um grupo revendedor (venda direta, VDI + VD+).
   Base visual dos painéis SaaS do Hector, refeito para a apuração de faturamento por patente.
   Modo demo: dados de exemplo gerados aqui; nada sai do navegador. */

const GRUPO = "Grupo Revendedor Boticário";
const CICLO_DIAS = 21, DIA_HOJE = 15, CICLO_ATUAL = 17, ANO = 2026;
const CICLOS = [17, 16, 15];

/* patentes (6). Faixas são exemplo e podem ser ajustadas em Regras. */
const PAT = [
 {id:"cobre",n:"Cobre",c:"#b8733f",min:0},
 {id:"bronze",n:"Bronze",c:"#8a5a2e",min:1800},
 {id:"prata",n:"Prata",c:"#98a2ac",min:2600},
 {id:"ouro",n:"Ouro",c:"#d2a32a",min:4000},
 {id:"platina",n:"Platina",c:"#5d7e94",min:8000},
 {id:"diamante",n:"Diamante",c:"#38a6d6",min:16000}];
const PI = Object.fromEntries(PAT.map((p,i)=>[p.id,i]));
const META_SEG = {cobre:120000,bronze:160000,prata:200000,ouro:240000,platina:280000,diamante:320000};
const TAM_SEG = {cobre:330,bronze:300,prata:280,ouro:190,platina:110,diamante:55};
const ATIVO_SEG = {cobre:.66,bronze:.7,prata:.72,ouro:.78,platina:.82,diamante:.88};

const SUPS_BASE = [
 ["Carla Menezes","cobre"],["Diego Rocha","cobre"],
 ["Fernanda Lima","bronze"],["Rafael Nunes","bronze"],["Patrícia Alves","bronze"],
 ["Juliana Prado","prata"],["Marcos Teixeira","prata"],["Aline Costa","prata"],["Bruno Siqueira","prata"],
 ["Renata Duarte","ouro"],["Thiago Moura","ouro"],["Vanessa Ribeiro","ouro"],
 ["Leandro Farias","platina"],["Camila Barros","platina"],
 ["Simone Araújo","diamante"],["Eduardo Pires","diamante"]];

const NOMES = ["Ana","Maria","Juliana","Patrícia","Adriana","Camila","Fernanda","Aline","Luciana","Sandra","Vanessa","Cristiane","Débora","Elaine","Gabriela","Jéssica","Karina","Larissa","Márcia","Natália","Priscila","Raquel","Simone","Tatiane","Viviane","Bianca","Carolina","Daniela","Eliane","Fabiana","Giovana","Helena","Isabela","Joana","Kelly","Letícia","Mariana","Nathália","Paula","Renata","Sabrina","Talita","Ursula","Valéria","Rosângela","Silvia","Regina","Lúcia","Cláudia","Roberta","Carlos","João","Paulo","Rodrigo","Marcelo","André","Felipe","Lucas","Gustavo","Ricardo"];
const SOBRE = ["Silva","Santos","Oliveira","Souza","Rodrigues","Ferreira","Alves","Pereira","Lima","Gomes","Costa","Ribeiro","Martins","Carvalho","Almeida","Lopes","Soares","Fernandes","Vieira","Barbosa","Rocha","Dias","Nascimento","Andrade","Moreira","Nunes","Marques","Machado","Mendes","Freitas","Cardoso","Ramos","Gonçalves","Santana","Teixeira","Moura","Correia","Pinto","Campos","Batista"];
const CIDADES = ["São Paulo · Tatuapé","São Paulo · Mooca","São Paulo · Penha","São Paulo · Itaquera","São Paulo · Vila Prudente","Guarulhos","Santo André","São Bernardo","São Caetano","Mauá","Diadema","Osasco","Mogi das Cruzes","Suzano","Ferraz de Vasconcelos","Poá"];

/* ---------- utilidades ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fBRL = new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0});
const fBRL2 = new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",minimumFractionDigits:2,maximumFractionDigits:2});
const fN = new Intl.NumberFormat("pt-BR");
const brl = v => fBRL.format(Math.round(v||0));
const brlK = v => Math.abs(v)>=1e6 ? "R$ "+(v/1e6).toFixed(2).replace(".",",")+" mi" : Math.abs(v)>=1e4 ? "R$ "+Math.round(v/1e3)+" mil" : brl(v);
const pct = v => Math.round((v||0)*100)+"%";
const n = v => fN.format(v);
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R = rng(20261221);
const pick = a => a[Math.floor(R()*a.length)];
const iniciais = nm => nm.split(" ").filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase();

/* datas do ciclo: o dia 15 do ciclo 17 é hoje */
const HOJE = new Date(); HOJE.setHours(0,0,0,0);
function dataDe(c,d){const x=new Date(HOJE);x.setDate(x.getDate()-(DIA_HOJE-d)-(CICLO_ATUAL-c)*CICLO_DIAS);return x}
const fD = d => d.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"});
const dtx = (c,d) => fD(dataDe(c,d));
const ultDia = c => c===CICLO_ATUAL ? DIA_HOJE : CICLO_DIAS;
const ord = (c,d,m) => (c*100+d)*1440+(m||0);

/* ---------- estado salvo (só conveniências do navegador) ---------- */
const KEY = "gr-supervisores-v1";
let SAVE = {transf:{}, metas:{}, regra:"patente", faixas:{}, user:null};
try{Object.assign(SAVE, JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
const persist = () => {try{localStorage.setItem(KEY, JSON.stringify(SAVE))}catch(e){}};
PAT.forEach(p=>{if(SAVE.faixas[p.id]!=null)p.min=SAVE.faixas[p.id]});

/* ---------- dados de exemplo ---------- */
const SUPS = SUPS_BASE.map((s,i)=>({id:"s"+(i+1),nome:s[0],seg:s[1]}));
const SUP = Object.fromEntries(SUPS.map(s=>[s.id,s]));
const porSeg = p => SUPS.filter(s=>s.seg===p);
const metaDe = (s,c) => (SAVE.metas[s.id] && SAVE.metas[s.id][c]) || META_SEG[s.seg];

const RVS = [], PED = [];
let pedSeq = 480000;
let rvSeq = 104200;
const carga = {}; SUPS.forEach(s=>carga[s.id]=0);
function destino(pat, exceto){ /* supervisor da patente com a menor carteira */
 const op = porSeg(pat).filter(s=>s.id!==exceto);
 op.sort((a,b)=>carga[a.id]-carga[b.id]);
 return op[0] ? op[0].id : null;
}

SUPS.forEach(s=>{
 const tam = TAM_SEG[s.seg] + Math.floor(R()*30) - 15;
 for(let i=0;i<tam;i++){
  const nm = pick(NOMES)+" "+pick(SOBRE)+(R()<.35?" "+pick(SOBRE):"");
  RVS.push({id:"RV"+(rvSeq+=Math.floor(1+R()*7)), nome:nm, cid:pick(CIDADES), sup0:s.id, p0:s.seg,
   ativo:ATIVO_SEG[s.seg]+(R()-.5)*.2, ev:[], resp:{[s.seg]:s.id}, pend:{}, tr:[]});
  carga[s.id]++;
 }
});
const RV = Object.fromEntries(RVS.map(r=>[r.id,r]));

/* mudanças de patente: ciclo 16 (algumas já transferidas) e ciclo 17 (pendentes) */
RVS.forEach(r=>{
 const i = PI[r.p0], x = R();
 let ev = null;
 if(x<.03 && i<5) ev = {c:16, d:3+Math.floor(R()*17), de:r.p0, para:PAT[i+1].id};
 else if(x<.052 && i<5) ev = {c:17, d:1+Math.floor(R()*(DIA_HOJE-1)), de:r.p0, para:PAT[i+1].id};
 else if(x<.058 && i>0) ev = {c:R()<.5?16:17, d:2+Math.floor(R()*12), de:r.p0, para:PAT[i-1].id};
 if(!ev) return;
 r.ev.push(ev); r.ativo = Math.max(r.ativo,.92);
 const dest = destino(ev.para, r.sup0);
 if(!dest) return;
 r.resp[ev.para] = dest; carga[dest]++;
 /* metade das que mudaram no ciclo 16 já foi transferida no sistema */
 if(ev.c===16 && R()<.7){ const d2 = ev.d+3+Math.floor(R()*4); const c2 = d2>CICLO_DIAS?17:16; r.tr.push({c:c2,d:c2===17?d2-CICLO_DIAS:d2,de:r.sup0,para:dest}); }
 else r.pend[ev.para] = true;
});
/* transferências feitas por você nesta prévia */
Object.keys(SAVE.transf).forEach(id=>{const r=RV[id]; if(r) aplicaTransf(r, SAVE.transf[id], true)});

function patAt(r,c,d){let p=r.p0; for(const e of r.ev) if(e.c<c||(e.c===c&&e.d<=d)) p=e.para; return p}
function donoAt(r,c,d){let s=r.sup0; for(const t of r.tr) if(t.c<c||(t.c===c&&t.d<=d)) s=t.para; return s}
const patAtual = r => patAt(r,CICLO_ATUAL,DIA_HOJE);
const donoAtual = r => donoAt(r,CICLO_ATUAL,DIA_HOJE);
const mudanca = r => r.ev[0] || null;
const pendente = r => { const e=mudanca(r); return !!(e && r.pend[e.para]) };

/* pedidos */
function novoPedido(r,c,d,min,valorBase){
 const p = patAt(r,c,d);
 const mult = PI[p]>PI[r.p0] ? 1.55 : PI[p]<PI[r.p0] ? .7 : 1;
 const v = Math.max(39.9, valorBase*mult*(.55+R()*.95));
 const o = {id:"P"+(++pedSeq), rv:r.id, c, d, m:min, v:Math.round(v*100)/100, sis:R()<.56?"VDI":"VD+", p};
 PED.push(o); return o;
}
RVS.forEach(r=>{
 const seg = r.p0, sup = SUP[r.sup0];
 const porRv = META_SEG[seg]/(TAM_SEG[seg]*ATIVO_SEG[seg]);
 CICLOS.forEach(c=>{
  const ult = ultDia(c);
  const prob = c===CICLO_ATUAL ? r.ativo*.93 : r.ativo;
  if(R()>prob) return;
  const k = 1+Math.floor(R()*3);
  const escala = c===CICLO_ATUAL ? ult/CICLO_DIAS : 1;
  const fator = (sup.id.charCodeAt(1)%3===0 ? 1.08 : sup.id.length%2 ? .96 : 1.01);
  for(let j=0;j<k;j++){
   const d = 1+Math.floor(R()*ult);
   let min = 8*60+Math.floor(R()*13*60);
   if(c===CICLO_ATUAL && d===DIA_HOJE){ const agora=new Date(); const lim=agora.getHours()*60+agora.getMinutes(); if(lim<8*60+30){continue} min = 8*60+Math.floor(R()*(lim-8*60)); }
   novoPedido(r,c,d,min,porRv*fator/k*(c===CICLO_ATUAL?escala*1.04:1)*(c===15?.97:1));
  }
 });
});
PED.sort((a,b)=>ord(b.c,b.d,b.m)-ord(a.c,a.d,a.m));

/* ---------- apuração ---------- */
/* Regra: o faturamento do pedido vai para o supervisor responsável pela patente que o revendedor tinha no dia do pedido.
   "patente": credita já ao supervisor da nova patente, mesmo antes de transferir a carteira.
   "reter": até a carteira ser transferida, o valor fica retido e não conta para ninguém. */
function credito(o){
 const r = RV[o.rv]; const s = r.resp[o.p];
 if(!s) return null;
 if(r.pend[o.p] && SAVE.regra==="reter") return null;
 return s;
}
function apurar(c){
 const A = {}; SUPS.forEach(s=>A[s.id]={fat:0,ped:0,antigo:0,entra:0,sai:0,hoje:0,rvs:new Set(),dia:new Array(CICLO_DIAS+1).fill(0)});
 let tot=0, retido=0, retPed=0, hoje=0, ped=0, errado=0, sis={VDI:0,"VD+":0};
 for(const o of PED){
  if(o.c!==c) continue;
  const r = RV[o.rv];
  const dono = donoAt(r,o.c,o.d);
  const cr = credito(o);
  ped++; tot+=o.v; sis[o.sis]+=o.v;
  if(o.d===DIA_HOJE && c===CICLO_ATUAL) hoje+=o.v;
  A[dono].antigo += o.v;
  if(cr===null){ retido+=o.v; retPed++; A[dono].sai+=o.v; errado+=o.v; continue; }
  const a = A[cr];
  a.fat+=o.v; a.ped++; a.rvs.add(o.rv); a.dia[o.d]+=o.v;
  if(o.d===DIA_HOJE && c===CICLO_ATUAL) a.hoje+=o.v;
  if(cr!==dono){ a.entra+=o.v; A[dono].sai+=o.v; errado+=o.v; }
 }
 return {A,tot,retido,retPed,hoje,ped,errado,sis};
}
function carteiraDe(sid){ return RVS.filter(r=>donoAtual(r)===sid) }
function rvCiclo(c){ const m={}; for(const o of PED){ if(o.c!==c) continue; const x=m[o.rv]||(m[o.rv]={v:0,n:0,ult:null}); x.v+=o.v; x.n++; if(!x.ult||ord(o.c,o.d,o.m)>ord(x.ult.c,x.ult.d,x.ult.m)) x.ult=o; } return m }

/* ---------- ações ---------- */
function aplicaTransf(r, quando, silencioso){
 const e = mudanca(r); if(!e || !r.pend[e.para]) return;
 const de = donoAt(r,CICLO_ATUAL,DIA_HOJE);
 r.tr.push({c:quando.c,d:quando.d,de,para:r.resp[e.para]});
 delete r.pend[e.para];
 if(!silencioso){ SAVE.transf[r.id] = quando; persist(); }
}

/* ---------- interface ---------- */
const IC = {
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 vendas:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
 supervisores:'<circle cx="9" cy="8.5" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5a3 3 0 0 1 0 6M18 14.6c1.6.6 2.6 2 3 4.4"/>',
 carteiras:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M8 6V4h8v2M3 11h18"/>',
 patentes:'<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
 apuracao:'<path d="M5 3h10l4 4v14H5z"/><path d="m9 13 2 2 4-4"/>',
 integracoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
 regras:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
 alerta:'<path d="M12 4 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>',
 baixar:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
 copiar:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'};
const svg = k => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const patTag = id => { const p = PAT[PI[id]]; return '<span class="pat"><i style="background:'+p.c+'"></i>'+p.n+'</span>' };
const meter = (v,cls) => '<div class="meter '+(cls||"")+'"><i style="width:'+Math.min(100,Math.max(0,v*100)).toFixed(1)+'%"></i></div>';

let USER = null; /* null = gerente, ou id de supervisor */
let CIC = CICLO_ATUAL;
let VIEW = "inicio";
const UI = {vSup:"",vSis:"",vPat:"",vBusca:"",vHoje:false,vPag:0, cSup:"",cPat:"",cSit:"",cBusca:"",cPag:0, mFiltro:"pend"};

function navItens(){
 const pend = RVS.filter(r=>pendente(r) && (!USER || donoAtual(r)===USER || r.resp[mudanca(r).para]===USER)).length;
 if(USER) return [["Meu painel",[["inicio","Visão geral"],["vendas","Vendas ao vivo"]]],["Minha carteira",[["carteiras","Revendedores"],["patentes","Mudanças de patente",pend]]]];
 return [
  ["Principal",[["inicio","Visão geral"],["vendas","Vendas ao vivo"]]],
  ["Equipe",[["supervisores","Supervisores e metas"],["carteiras","Carteiras"]]],
  ["Patentes",[["patentes","Mudanças de patente",pend],["apuracao","Conferência de faturamento"]]],
  ["Sistemas",[["integracoes","VDI, VD+ e Power BI"],["regras","Regras e patentes"]]]];
}
function desenhaNav(){
 $("#nav").innerHTML = navItens().map(g=>'<div class="grp">'+g[0]+'</div>'+g[1].map(v=>'<a href="#'+v[0]+'" class="'+(VIEW===v[0]||(v[0]==="supervisores"&&VIEW.startsWith("sup-"))?"on":"")+'">'+svg(v[0])+'<span>'+v[1]+'</span>'+(v[2]?'<span class="badge">'+v[2]+'</span>':'')+'</a>').join("")).join("");
}

function head(eyebrow,h,sub,acts){
 return '<div class="head"><div><div class="eyebrow">'+eyebrow+'</div><h1>'+h+'</h1>'+(sub?'<p class="sub">'+sub+'</p>':'')+'</div>'+(acts?'<div class="acts">'+acts+'</div>':'')+'</div>';
}
const cicloTxt = c => "Ciclo "+c+"/"+ANO+" · "+dtx(c,1)+" a "+dtx(c,CICLO_DIAS)+(c===CICLO_ATUAL?" · dia "+DIA_HOJE+" de "+CICLO_DIAS:" · fechado");

/* gráfico: acumulado do ciclo contra o ritmo da meta */
const CHARTS = {};
let chartSeq = 0;
function chartBox(dia, meta, c, claro){
 const id = "ch"+(++chartSeq);
 CHARTS[id] = {dia, meta, c, claro};
 return '<svg id="'+id+'" class="chart" role="img" aria-label="Faturamento acumulado do ciclo contra a meta"></svg>';
}
function drawCharts(){
 document.querySelectorAll("svg.chart").forEach(el=>{
  const cfg = CHARTS[el.id]; if(!cfg) return;
  const W = Math.max(260, el.clientWidth), H = el.clientHeight||200, pl=8, pr=8, pt=18, pb=22;
  const ult = ultDia(cfg.c);
  let acc=0; const pts=[[0,0]];
  for(let d=1; d<=ult; d++){ acc+=cfg.dia[d]||0; pts.push([d,acc]); }
  const proj = ult<CICLO_DIAS ? acc/ult*CICLO_DIAS : acc;
  const top = Math.max(cfg.meta, proj, acc)*1.08;
  const x = d => pl+(W-pl-pr)*d/CICLO_DIAS, y = v => pt+(H-pt-pb)*(1-v/top);
  const ink = cfg.claro?"#fff":"var(--ink)", soft = cfg.claro?"rgba(255,255,255,.55)":"var(--faint)", acc1 = cfg.claro?"#ffffff":"#5b2c5a", grid = cfg.claro?"rgba(255,255,255,.12)":"var(--line2)";
  const path = pts.map((p,i)=>(i?"L":"M")+x(p[0]).toFixed(1)+" "+y(p[1]).toFixed(1)).join("");
  const area = path+"L"+x(ult).toFixed(1)+" "+y(0)+"L"+x(0)+" "+y(0)+"Z";
  let s = '<line x1="'+x(0)+'" x2="'+x(CICLO_DIAS)+'" y1="'+y(0)+'" y2="'+y(0)+'" stroke="'+grid+'"/>';
  s += '<line x1="'+x(0)+'" y1="'+y(0)+'" x2="'+x(CICLO_DIAS)+'" y2="'+y(cfg.meta)+'" stroke="'+soft+'" stroke-dasharray="2 5" stroke-width="1.5"/>';
  const perto = ult<CICLO_DIAS && Math.abs(y(proj)-y(cfg.meta))<24, my = perto ? (proj>=cfg.meta ? y(cfg.meta)+16 : y(cfg.meta)-7) : y(cfg.meta)-7;
  s += '<text x="'+(x(CICLO_DIAS)-4)+'" y="'+my+'" text-anchor="end" fill="'+soft+'" font-size="11">meta '+esc(brlK(cfg.meta))+'</text>';
  s += '<path d="'+area+'" fill="'+acc1+'" opacity=".14"/><path d="'+path+'" fill="none" stroke="'+acc1+'" stroke-width="2.5" stroke-linejoin="round"/>';
  if(ult<CICLO_DIAS) s += '<line x1="'+x(ult)+'" y1="'+y(acc)+'" x2="'+x(CICLO_DIAS)+'" y2="'+y(proj)+'" stroke="'+acc1+'" stroke-width="2" stroke-dasharray="5 4" opacity=".8"/><text x="'+(x(CICLO_DIAS)-4)+'" y="'+(y(proj)+(proj>=cfg.meta?-7:15))+'" text-anchor="end" fill="'+ink+'" font-size="11" font-weight="600">projeção '+esc(brlK(proj))+'</text>';
  s += '<circle cx="'+x(ult)+'" cy="'+y(acc)+'" r="4.5" fill="'+acc1+'"/>';
  [1,7,14,21].forEach(d=>{ s+='<text x="'+x(d)+'" y="'+(H-5)+'" text-anchor="'+(d===21?"end":d===1?"start":"middle")+'" fill="'+soft+'" font-size="11">'+dtx(cfg.c,d)+'</text>' });
  el.setAttribute("viewBox","0 0 "+W+" "+H); el.innerHTML = s;
 });
}
const roCharts = new ResizeObserver(()=>drawCharts());

/* ---------- telas ---------- */
function feedHTML(lista){
 if(!lista.length) return '<div class="empty">Nenhum pedido ainda.</div>';
 return lista.map(o=>{ const r=RV[o.rv], cr=credito(o), dono=donoAt(r,o.c,o.d);
  const desvio = cr!==dono;
  return '<div class="fd" data-p="'+o.id+'"><span class="t">'+(o.c===CICLO_ATUAL&&o.d===DIA_HOJE?hm(o.m):dtx(o.c,o.d))+'</span><div><div class="w">'+esc(r.nome)+'</div><div class="s">'+o.sis+' · '+PAT[PI[o.p]].n+' · '+(cr?esc(SUP[cr].nome.split(" ")[0]):"retido")+(desvio?' <span class="tag '+(cr?"wn":"bad")+'">'+(cr?"de outra carteira":"aguarda transferência")+'</span>':'')+'</div></div><span class="v">'+brl(o.v)+'</span></div>' }).join("");
}
const hm = m => String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");

function vInicio(){
 const ap = apurar(CIC), atual = CIC===CICLO_ATUAL, ult = ultDia(CIC);
 if(USER) return vInicioSup(ap);
 const meta = SUPS.reduce((t,s)=>t+metaDe(s,CIC),0);
 const proj = atual ? ap.tot/ult*CICLO_DIAS : ap.tot;
 const dia = new Array(CICLO_DIAS+1).fill(0); SUPS.forEach(s=>ap.A[s.id].dia.forEach((v,i)=>dia[i]+=v)); /* retido entra no total do grupo */
 PED.forEach(o=>{ if(o.c===CIC && credito(o)===null) dia[o.d]+=o.v });
 const pend = RVS.filter(pendente);
 const emJogo = pend.reduce((t,r)=>{ const e=mudanca(r); return t+PED.filter(o=>o.rv===r.id && o.p===e.para).reduce((a,o)=>a+o.v,0) },0);
 const ativos = new Set(PED.filter(o=>o.c===CIC).map(o=>o.rv)).size;
 const rk = SUPS.map(s=>({s,a:ap.A[s.id],m:metaDe(s,CIC)})).map(x=>Object.assign(x,{p:x.a.fat/x.m, pj:(atual?x.a.fat/ult*CICLO_DIAS:x.a.fat)/x.m})).sort((a,b)=>b.p-a.p);
 const bateram = rk.filter(x=>x.pj>=1).length;
 const titulo = atual ? "O grupo está em "+pct(ap.tot/meta)+" da meta do ciclo e "+(proj>=meta?"deve fechar acima dela":"precisa de "+brlK((meta-ap.tot)/(CICLO_DIAS-ult))+" por dia para bater") : "O ciclo "+CIC+" fechou em "+pct(ap.tot/meta)+" da meta";
 const ritmo = ult/CICLO_DIAS;
 const porPat = PAT.map(p=>({p, q:RVS.filter(r=>patAtual(r)===p.id).length, v:PED.filter(o=>o.c===CIC&&o.p===p.id).reduce((t,o)=>t+o.v,0)}));
 return head(cicloTxt(CIC), titulo, "", '<button class="btn" data-go="apuracao">'+svg("apuracao")+'Conferência</button><button class="btn pri" data-csv="sup">'+svg("baixar")+'Arquivo Power BI</button>')
 +'<section class="hero"><div><div class="eyebrow">Faturamento do grupo no ciclo'+(atual?' · ao vivo':'')+'</div><div class="big" id="bigTot">'+brl(ap.tot)+'</div><div class="meta-l">Meta '+brl(meta)+(atual?' · projeção '+brl(proj):'')+'</div><div class="bar"><i style="width:'+Math.min(100,ap.tot/meta*100).toFixed(1)+'%"></i>'+(atual?'<b style="left:'+(ritmo*100).toFixed(1)+'%" title="ritmo esperado hoje"></b>':'')+'</div><div class="meta-l">'+(atual?'A linha branca marca onde o grupo deveria estar hoje para bater a meta.':bateram+' de 16 supervisores bateram a meta.')+'</div></div><div>'+chartBox(dia,meta,CIC,true)+'</div></section>'
 +(pend.length?'<div class="alerta"><span class="ic">'+svg("alerta")+'</span><div><b>'+pend.length+' revendedores mudaram de patente e seguem na carteira antiga</b>'+brl(emJogo)+' em vendas feitas já na patente nova. No jeito antigo esse valor cairia para o supervisor da carteira antiga; aqui ele vai para o supervisor da patente certa'+(SAVE.regra==="reter"?' quando a carteira for transferida':'')+'.</div><button class="btn sm" data-go="patentes">Ver e transferir</button></div>':'')
 +'<div class="kpis"><div class="kpi"><div class="l">'+(atual?'Vendido hoje':'Pedidos no ciclo')+'</div><div class="v num" id="kHoje">'+(atual?brl(ap.hoje):n(ap.ped))+'</div><div class="d">'+(atual?'<span id="kHojeN">'+n(PED.filter(o=>o.c===CIC&&o.d===DIA_HOJE).length)+'</span> pedidos desde 8h':'')+'</div></div>'
 +'<div class="kpi"><div class="l">Revendedores com pedido</div><div class="v num">'+n(ativos)+'</div><div class="d">de '+n(RVS.length)+' na base ('+pct(ativos/RVS.length)+')</div></div>'
 +'<div class="kpi"><div class="l">Supervisores no ritmo da meta</div><div class="v num">'+bateram+' de 16</div><div class="d">'+(atual?'pela projeção de fim de ciclo':'bateram a meta')+'</div></div>'
 +'<div class="kpi"><div class="l">Corrigido pela patente</div><div class="v num">'+brl(ap.errado)+'</div><div class="d">iria para o supervisor errado</div></div></div>'
 +'<div class="grid g21"><div class="card"><h2>Ranking dos supervisores</h2><p class="hint">Faturamento apurado pela patente contra a meta do ciclo. Toque para abrir a carteira.</p><div class="rank">'+rk.map((x,i)=>'<div class="rk" data-sup="'+x.s.id+'"><span class="n">'+(i+1)+'</span><div><div class="nm">'+esc(x.s.nome)+' '+patTag(x.s.seg)+'</div><div class="row">'+meter(x.p, x.pj>=1?"hit":x.pj<.85?"low":"")+'<span class="foot-note num">'+brlK(x.a.fat)+'</span></div></div><span class="pc">'+pct(x.p)+'</span></div>').join("")+'</div></div>'
 +'<div class="card"><h2>'+(atual?'Caindo agora':'Últimos pedidos do ciclo')+'</h2><p class="hint">Pedidos do VDI e do VD+ com o supervisor que recebe o crédito.</p><div class="feed" id="feed">'+feedHTML(PED.filter(o=>o.c===CIC).slice(0,14))+'</div></div></div>'
 +'<div class="card"><h2>Base por patente</h2><p class="hint">Revendedores em cada patente hoje e o que cada patente vendeu no ciclo.</p><div class="ladder">'+porPat.map(x=>'<div class="lv"><div class="h"><i style="background:'+x.p.c+'"></i>'+x.p.n+'</div><div class="q num">'+n(x.q)+'</div><div class="x">'+brlK(x.v)+' · '+porSeg(x.p.id).length+' supervisores</div></div>').join("")+'</div></div>';
}

function vInicioSup(ap){
 const s = SUP[USER], a = ap.A[USER], m = metaDe(s,CIC), atual = CIC===CICLO_ATUAL, ult = ultDia(CIC);
 const proj = atual ? a.fat/ult*CICLO_DIAS : a.fat;
 const cart = carteiraDe(USER), rc = rvCiclo(CIC);
 const sem = cart.filter(r=>!rc[r.id] && patAtual(r)===s.seg);
 const sairam = cart.filter(r=>pendente(r));
 const chegam = RVS.filter(r=>pendente(r) && r.resp[mudanca(r).para]===USER);
 const top = cart.filter(r=>rc[r.id]).sort((x,y)=>rc[y.id].v-rc[x.id].v).slice(0,8);
 const falta = Math.max(0,m-a.fat);
 return head(cicloTxt(CIC), atual ? (proj>=m?"Você está no ritmo para bater a meta de "+brlK(m):"Faltam "+brl(falta)+" para a sua meta, "+brl(falta/Math.max(1,CICLO_DIAS-ult))+" por dia") : "Você fechou o ciclo "+CIC+" em "+pct(a.fat/m)+" da meta", "Supervisão "+PAT[PI[s.seg]].n+". Aqui só conta o que seus revendedores venderam enquanto estavam na patente "+PAT[PI[s.seg]].n+".")
 +'<section class="hero"><div><div class="eyebrow">Seu faturamento no ciclo'+(atual?' · ao vivo':'')+'</div><div class="big" id="bigTot">'+brl(a.fat)+'</div><div class="meta-l">Meta '+brl(m)+(atual?' · projeção '+brl(proj):'')+'</div><div class="bar"><i style="width:'+Math.min(100,a.fat/m*100).toFixed(1)+'%"></i>'+(atual?'<b style="left:'+(ult/CICLO_DIAS*100).toFixed(1)+'%"></b>':'')+'</div><div class="meta-l">'+pct(a.fat/m)+' da meta · '+n(a.ped)+' pedidos de '+n(a.rvs.size)+' revendedores</div></div><div>'+chartBox(a.dia,m,CIC,true)+'</div></section>'
 +(sairam.length?'<div class="alerta"><span class="ic">'+svg("alerta")+'</span><div><b>'+sairam.length+' revendedores da sua carteira mudaram de patente</b>As vendas deles na patente nova contam para o supervisor dessa patente, não para você. Eles continuam aparecendo na sua carteira até a transferência.</div><button class="btn sm" data-go="patentes">Ver quem</button></div>':'')
 +'<div class="kpis"><div class="kpi"><div class="l">'+(atual?'Vendido hoje':'Pedidos')+'</div><div class="v num">'+(atual?brl(a.hoje):n(a.ped))+'</div></div><div class="kpi"><div class="l">Carteira</div><div class="v num">'+n(cart.length)+'</div><div class="d">'+n(cart.filter(r=>rc[r.id]).length)+' com pedido no ciclo</div></div><div class="kpi"><div class="l">Sem pedido no ciclo</div><div class="v num '+(sem.length>cart.length*.3?"dn":"")+'">'+n(sem.length)+'</div><div class="d">para chamar esta semana</div></div><div class="kpi"><div class="l">Chegando de outras carteiras</div><div class="v num">'+n(chegam.length)+'</div><div class="d">'+brl(a.entra)+' já creditados a você</div></div></div>'
 +'<div class="grid g2"><div class="card"><h2>Quem mais vendeu</h2><p class="hint">Top da sua carteira no ciclo.</p><div class="scroll"><table class="stack"><thead><tr><th>Revendedor</th><th>Patente</th><th class="r">Pedidos</th><th class="r">Vendido</th></tr></thead><tbody>'+top.map(r=>'<tr><td><b>'+esc(r.nome)+'</b></td><td>'+patTag(patAtual(r))+'</td><td class="r num">'+rc[r.id].n+'</td><td class="r num">'+brl(rc[r.id].v)+'</td></tr>').join("")+'</tbody></table></div></div>'
 +'<div class="card"><h2>'+(atual?'Caindo agora':'Últimos pedidos')+'</h2><p class="hint">Pedidos que contam para você.</p><div class="feed" id="feed">'+feedHTML(PED.filter(o=>o.c===CIC && credito(o)===USER).slice(0,12))+'</div></div></div>'
 +'<div class="card"><h2>Chamar esta semana</h2><p class="hint">Revendedores da sua patente que ainda não fizeram pedido no ciclo.</p><div class="scroll"><table class="stack"><thead><tr><th>Código</th><th>Revendedor</th><th>Região</th><th class="r">Vendeu no ciclo passado</th></tr></thead><tbody>'+sem.slice(0,10).map(r=>{const p=rvCicloCache(CIC-1)[r.id];return '<tr><td class="num">'+r.id+'</td><td><b>'+esc(r.nome)+'</b></td><td>'+esc(r.cid)+'</td><td class="r num">'+(p?brl(p.v):"nada")+'</td></tr>'}).join("")+'</tbody></table></div>'+(sem.length>10?'<p class="foot-note" style="margin-top:10px">E mais '+(sem.length-10)+'. A lista completa está em Revendedores.</p>':'')+'</div>';
}
const RVC = {};
function rvCicloCache(c){ if(!CICLOS.includes(c)) return {}; return RVC[c]||(RVC[c]=rvCiclo(c)) }

function vVendas(){
 const atual = CIC===CICLO_ATUAL;
 let L = PED.filter(o=>o.c===CIC);
 if(UI.vHoje && atual) L = L.filter(o=>o.d===DIA_HOJE);
 if(USER) L = L.filter(o=>credito(o)===USER || donoAt(RV[o.rv],o.c,o.d)===USER);
 if(UI.vSup) L = L.filter(o=>credito(o)===UI.vSup);
 if(UI.vSis) L = L.filter(o=>o.sis===UI.vSis);
 if(UI.vPat) L = L.filter(o=>o.p===UI.vPat);
 if(UI.vBusca){ const q=UI.vBusca.toLowerCase(); L = L.filter(o=>o.id.toLowerCase().includes(q)||o.rv.toLowerCase().includes(q)||RV[o.rv].nome.toLowerCase().includes(q)); }
 const tot = L.reduce((t,o)=>t+o.v,0);
 const pp = 40, pag = Math.min(UI.vPag, Math.max(0,Math.ceil(L.length/pp)-1));
 const pg = L.slice(pag*pp,(pag+1)*pp);
 return head(cicloTxt(CIC), (atual?"Vendas ao vivo":"Vendas do ciclo "+CIC), "Cada pedido do VDI e do VD+ entra aqui com a patente que o revendedor tinha no dia e o supervisor que recebe o crédito.", '<button class="btn" data-csv="ped">'+svg("baixar")+'Exportar pedidos</button>')
 +'<div class="card"><div class="filters">'
 +(atual?'<div class="seg"><button data-hoje="0" class="'+(UI.vHoje?"":"on")+'">Ciclo</button><button data-hoje="1" class="'+(UI.vHoje?"on":"")+'">Hoje</button></div>':'')
 +'<input type="search" id="vBusca" placeholder="Pedido, código ou nome" value="'+esc(UI.vBusca)+'">'
 +(USER?'':'<select id="vSup"><option value="">Todos os supervisores</option>'+SUPS.map(s=>'<option value="'+s.id+'"'+(UI.vSup===s.id?" selected":"")+'>'+esc(s.nome)+'</option>').join("")+'</select>')
 +'<select id="vSis"><option value="">VDI e VD+</option><option'+(UI.vSis==="VDI"?" selected":"")+'>VDI</option><option'+(UI.vSis==="VD+"?" selected":"")+'>VD+</option></select>'
 +'<select id="vPat"><option value="">Todas as patentes</option>'+PAT.map(p=>'<option value="'+p.id+'"'+(UI.vPat===p.id?" selected":"")+'>'+p.n+'</option>').join("")+'</select></div>'
 +'<p class="foot-note" style="margin:12px 0 4px">'+n(L.length)+' pedidos · '+brl(tot)+'</p>'
 +'<div class="scroll"><table class="stack" id="tbVendas"><thead><tr><th>Quando</th><th>Pedido</th><th>Revendedor</th><th>Patente no dia</th><th>Sistema</th><th>Crédito para</th><th class="r">Valor</th></tr></thead><tbody>'
 +pg.map(o=>{const r=RV[o.rv],cr=credito(o),dono=donoAt(r,o.c,o.d);return '<tr data-p="'+o.id+'"><td class="num">'+dtx(o.c,o.d)+' '+hm(o.m)+'</td><td class="num">'+o.id+'</td><td><b>'+esc(r.nome)+'</b><br><span class="foot-note">'+r.id+'</span></td><td>'+patTag(o.p)+'</td><td><span class="tag">'+o.sis+'</span></td><td>'+(cr?esc(SUP[cr].nome):'<span class="tag bad">Retido</span>')+(cr!==dono?'<br><span class="foot-note">carteira de '+esc(SUP[dono].nome.split(" ")[0])+'</span>':'')+'</td><td class="r num"><b>'+fBRL2.format(o.v)+'</b></td></tr>'}).join("")
 +'</tbody></table></div>'+(L.length?'':'<div class="empty">Nenhum pedido com esses filtros.</div>')
 +pager(pag, Math.ceil(L.length/pp), "v")+'</div>';
}
function pager(p,t,k){ if(t<=1) return ""; return '<div class="pager"><button class="btn sm" data-pg="'+k+'" data-to="'+(p-1)+'"'+(p<=0?" disabled":"")+'>Anterior</button><span>Página '+(p+1)+' de '+t+'</span><button class="btn sm" data-pg="'+k+'" data-to="'+(p+1)+'"'+(p>=t-1?" disabled":"")+'>Próxima</button></div>' }

function linhasSup(ap){
 const atual = CIC===CICLO_ATUAL, ult = ultDia(CIC);
 return SUPS.map(s=>{const a=ap.A[s.id],m=metaDe(s,CIC),cart=carteiraDe(s.id).length,pj=atual?a.fat/ult*CICLO_DIAS:a.fat;return {s,a,m,cart,pj,p:a.fat/m}});
}
function vSupervisores(){
 const ap = apurar(CIC), atual = CIC===CICLO_ATUAL, ult = ultDia(CIC);
 const L = linhasSup(ap);
 const meta = L.reduce((t,x)=>t+x.m,0), fat = L.reduce((t,x)=>t+x.a.fat,0);
 return head(cicloTxt(CIC), "Supervisores e metas", "Faturamento apurado pela patente. Entrou e Saiu mostram o que mudou de dono por causa de revendedor que trocou de patente.", '<button class="btn pri" data-csv="sup">'+svg("baixar")+'Arquivo Power BI</button>')
 +'<div class="kpis"><div class="kpi"><div class="l">Meta do grupo</div><div class="v num">'+brl(meta)+'</div></div><div class="kpi"><div class="l">Apurado</div><div class="v num">'+brl(fat)+'</div><div class="d">'+pct(fat/meta)+' da meta</div></div><div class="kpi"><div class="l">Retido aguardando transferência</div><div class="v num">'+brl(ap.retido)+'</div><div class="d">'+(SAVE.regra==="reter"?n(ap.retPed)+' pedidos':'regra atual credita direto')+'</div></div><div class="kpi"><div class="l">Supervisores</div><div class="v num">16</div><div class="d">em 6 patentes</div></div></div>'
 +PAT.map(p=>{const G=L.filter(x=>x.s.seg===p.id);return '<div class="card"><h2>'+patTag(p.id)+' Supervisão '+p.n+'</h2><p class="hint">'+G.length+' supervisores · meta padrão '+brl(META_SEG[p.id])+' por ciclo</p><div class="scroll"><table class="stack"><thead><tr><th>Supervisor</th><th class="r">Carteira</th><th class="r">Com pedido</th><th class="r">Apurado</th><th class="r">Meta</th><th>Atingido</th><th class="r">'+(atual?"Projeção":"Resultado")+'</th><th class="r">Entrou</th><th class="r">Saiu</th><th></th></tr></thead><tbody>'
  +G.map(x=>'<tr class="click" data-sup="'+x.s.id+'"><td><b>'+esc(x.s.nome)+'</b></td><td class="r num">'+n(x.cart)+'</td><td class="r num">'+n(x.a.rvs.size)+'</td><td class="r num"><b>'+brl(x.a.fat)+'</b></td><td class="r num">'+brl(x.m)+'</td><td><div style="display:flex;gap:8px;align-items:center">'+meter(x.p,x.pj>=x.m?"hit":x.pj<x.m*.85?"low":"")+'<span class="num">'+pct(x.p)+'</span></div></td><td class="r num '+(x.pj>=x.m?"up":"dn")+'">'+brl(x.pj)+'</td><td class="r num up">'+(x.a.entra?"+"+brl(x.a.entra):"")+'</td><td class="r num dn">'+(x.a.sai?"−"+brl(x.a.sai):"")+'</td><td class="r"><button class="btn sm" data-meta="'+x.s.id+'">Meta</button></td></tr>').join("")+'</tbody></table></div></div>'}).join("");
}

function vSupDetalhe(sid){
 const s = SUP[sid]; if(!s) return vSupervisores();
 const ap = apurar(CIC), a = ap.A[sid], m = metaDe(s,CIC), atual = CIC===CICLO_ATUAL, ult = ultDia(CIC);
 const cart = carteiraDe(sid), rc = rvCicloCache(CIC);
 const pj = atual ? a.fat/ult*CICLO_DIAS : a.fat;
 const sairam = cart.filter(r=>r.ev.length && patAtual(r)!==s.seg);
 const chegam = RVS.filter(r=>r.ev.length && r.resp[patAtual(r)]===sid && donoAtual(r)!==sid);
 const lista = cart.slice().sort((x,y)=>((rc[y.id]||{}).v||0)-((rc[x.id]||{}).v||0)).slice(0,25);
 return head('<a href="#supervisores">Supervisores</a> · '+cicloTxt(CIC), esc(s.nome)+" "+patTag(s.seg), "Supervisão "+PAT[PI[s.seg]].n+" com "+n(cart.length)+" revendedores na carteira.", '<button class="btn" data-meta="'+sid+'">Editar meta</button><button class="btn pri" data-csv="cart" data-s="'+sid+'">'+svg("baixar")+'Carteira em planilha</button>')
 +'<div class="kpis"><div class="kpi"><div class="l">Apurado</div><div class="v num">'+brl(a.fat)+'</div><div class="d">'+pct(a.fat/m)+' de '+brl(m)+'</div></div><div class="kpi"><div class="l">'+(atual?"Projeção":"Resultado")+'</div><div class="v num '+(pj>=m?"up":"dn")+'">'+brl(pj)+'</div><div class="d">'+(pj>=m?"bate a meta":"faltariam "+brl(m-pj))+'</div></div><div class="kpi"><div class="l">No jeito antigo</div><div class="v num">'+brl(a.antigo)+'</div><div class="d">diferença '+(a.fat-a.antigo>=0?"+":"−")+brl(Math.abs(a.fat-a.antigo))+'</div></div><div class="kpi"><div class="l">Pedidos</div><div class="v num">'+n(a.ped)+'</div><div class="d">'+n(a.rvs.size)+' revendedores</div></div></div>'
 +'<div class="card"><h2>Acumulado do ciclo</h2><p class="hint">Linha pontilhada: ritmo para bater a meta.</p>'+chartBox(a.dia,m,CIC,false)+'</div>'
 +'<div class="grid g2"><div class="card"><h2>Subiram ou caíram de patente</h2><p class="hint">Estão ou estavam na carteira dela, mas hoje são de outra patente.</p>'+movTabela(sairam,false)+'</div><div class="card"><h2>Vindos de outras carteiras</h2><p class="hint">A patente nova é de '+esc(s.nome.split(" ")[0])+'. As vendas deles nessa patente contam aqui.</p>'+movTabela(chegam,true)+'</div></div>'
 +'<div class="card"><h2>Carteira</h2><p class="hint">Os 25 que mais venderam no ciclo. A lista completa está em Carteiras.</p><div class="scroll"><table class="stack"><thead><tr><th>Código</th><th>Revendedor</th><th>Patente</th><th class="r">Pedidos</th><th class="r">Vendido</th><th>Último pedido</th></tr></thead><tbody>'+lista.map(r=>{const x=rc[r.id];return '<tr><td class="num">'+r.id+'</td><td><b>'+esc(r.nome)+'</b></td><td>'+patTag(patAtual(r))+'</td><td class="r num">'+(x?x.n:0)+'</td><td class="r num">'+(x?brl(x.v):"")+'</td><td>'+(x?dtx(x.ult.c,x.ult.d):'<span class="tag wn">sem pedido</span>')+'</td></tr>'}).join("")+'</tbody></table></div></div>';
}
function movTabela(L, entrando){
 if(!L.length) return '<div class="empty">Ninguém por aqui.</div>';
 return '<div class="scroll"><table class="stack"><thead><tr><th>Revendedor</th><th>Mudança</th><th>Data</th><th>'+(entrando?"Carteira hoje":"Patente nova com")+'</th><th>Situação</th></tr></thead><tbody>'+L.slice(0,12).map(r=>{const e=mudanca(r);return '<tr><td><b>'+esc(r.nome)+'</b></td><td>'+patTag(e.de)+' → '+patTag(e.para)+'</td><td class="num">'+dtx(e.c,e.d)+'</td><td>'+esc(SUP[entrando?donoAtual(r):r.resp[e.para]].nome)+'</td><td>'+(pendente(r)?'<span class="tag wn">transferir</span>':'<span class="tag ok">transferido</span>')+'</td></tr>'}).join("")+'</tbody></table></div>'+(L.length>12?'<p class="foot-note" style="margin-top:8px">E mais '+(L.length-12)+'.</p>':'');
}

function vCarteiras(){
 const rc = rvCicloCache(CIC);
 let L = RVS;
 if(USER) L = L.filter(r=>donoAtual(r)===USER);
 else if(UI.cSup) L = L.filter(r=>donoAtual(r)===UI.cSup);
 if(UI.cPat) L = L.filter(r=>patAtual(r)===UI.cPat);
 if(UI.cSit==="sem") L = L.filter(r=>!rc[r.id]);
 if(UI.cSit==="com") L = L.filter(r=>rc[r.id]);
 if(UI.cSit==="mud") L = L.filter(r=>r.ev.length);
 if(UI.cBusca){ const q=UI.cBusca.toLowerCase(); L = L.filter(r=>r.id.toLowerCase().includes(q)||r.nome.toLowerCase().includes(q)||r.cid.toLowerCase().includes(q)); }
 L = L.slice().sort((a,b)=>((rc[b.id]||{}).v||0)-((rc[a.id]||{}).v||0));
 const pp=40, pag=Math.min(UI.cPag,Math.max(0,Math.ceil(L.length/pp)-1)), pg=L.slice(pag*pp,(pag+1)*pp);
 const tot = L.reduce((t,r)=>t+((rc[r.id]||{}).v||0),0);
 return head(cicloTxt(CIC), USER?"Seus revendedores":"Carteiras", "Quem é de quem, em que patente está hoje e quanto vendeu no ciclo.", '<button class="btn" data-csv="cart" data-s="'+(USER||UI.cSup)+'">'+svg("baixar")+'Exportar</button>')
 +'<div class="card"><div class="filters"><input type="search" id="cBusca" placeholder="Código, nome ou região" value="'+esc(UI.cBusca)+'">'
 +(USER?'':'<select id="cSup"><option value="">Todas as carteiras</option>'+SUPS.map(s=>'<option value="'+s.id+'"'+(UI.cSup===s.id?" selected":"")+'>'+esc(s.nome)+' · '+PAT[PI[s.seg]].n+'</option>').join("")+'</select>')
 +'<select id="cPat"><option value="">Todas as patentes</option>'+PAT.map(p=>'<option value="'+p.id+'"'+(UI.cPat===p.id?" selected":"")+'>'+p.n+'</option>').join("")+'</select>'
 +'<select id="cSit"><option value="">Todas as situações</option><option value="com"'+(UI.cSit==="com"?" selected":"")+'>Com pedido no ciclo</option><option value="sem"'+(UI.cSit==="sem"?" selected":"")+'>Sem pedido no ciclo</option><option value="mud"'+(UI.cSit==="mud"?" selected":"")+'>Mudou de patente</option></select></div>'
 +'<p class="foot-note" style="margin:12px 0 4px">'+n(L.length)+' revendedores · '+brl(tot)+' no ciclo</p>'
 +'<div class="scroll"><table class="stack"><thead><tr><th>Código</th><th>Revendedor</th><th>Região</th><th>Patente hoje</th>'+(USER?'':'<th>Carteira</th>')+'<th class="r">Pedidos</th><th class="r">Vendido</th><th>Situação</th></tr></thead><tbody>'
 +pg.map(r=>{const x=rc[r.id],e=mudanca(r),pa=patAtual(r),dono=donoAtual(r);let sit=x?'<span class="tag ok">ativo</span>':'<span class="tag wn">sem pedido</span>';if(e&&pa!==SUP[dono].seg)sit='<span class="tag bad">'+(PI[e.para]>PI[e.de]?"subiu":"caiu")+' p/ '+PAT[PI[e.para]].n+', transferir</span>';else if(e)sit+=' <span class="tag">veio da '+PAT[PI[e.de]].n+'</span>';return '<tr><td class="num">'+r.id+'</td><td><b>'+esc(r.nome)+'</b></td><td>'+esc(r.cid)+'</td><td>'+patTag(pa)+'</td>'+(USER?'':'<td>'+esc(SUP[dono].nome)+'</td>')+'<td class="r num">'+(x?x.n:0)+'</td><td class="r num">'+(x?brl(x.v):"")+'</td><td>'+sit+'</td></tr>'}).join("")
 +'</tbody></table></div>'+(L.length?'':'<div class="empty">Ninguém com esses filtros.</div>')+pager(pag,Math.ceil(L.length/pp),"c")+'</div>';
}

function vPatentes(){
 let L = RVS.filter(r=>r.ev.length);
 if(USER) L = L.filter(r=>r.sup0===USER || r.resp[mudanca(r).para]===USER);
 const valorNova = r => { const e=mudanca(r); return PED.filter(o=>o.rv===r.id && o.p===e.para).reduce((t,o)=>t+o.v,0) };
 const sub = L.filter(r=>PI[mudanca(r).para]>PI[mudanca(r).de]).length;
 const pend = L.filter(pendente);
 const emJogo = pend.reduce((t,r)=>t+valorNova(r),0);
 let V = UI.mFiltro==="pend" ? pend : UI.mFiltro==="feito" ? L.filter(r=>!pendente(r)) : L;
 V = V.slice().sort((a,b)=>valorNova(b)-valorNova(a));
 const exemplo = pend.find(r=>PI[mudanca(r).para]>PI[mudanca(r).de]) || L[0];
 let fluxo = "";
 if(exemplo){ const e=mudanca(exemplo); const antes=PED.filter(o=>o.rv===exemplo.id&&o.p===e.de).reduce((t,o)=>t+o.v,0), depois=valorNova(exemplo);
  fluxo = '<div class="card"><h2>Como a conta é feita</h2><p class="hint">Exemplo real desta base: '+esc(exemplo.nome)+' '+(PI[e.para]>PI[e.de]?"subiu":"caiu")+' de '+PAT[PI[e.de]].n+' para '+PAT[PI[e.para]].n+' em '+dtx(e.c,e.d)+'.</p><div class="flow"><div class="box"><div class="l">Vendas até '+dtx(e.c,e.d-1>0?e.d-1:e.d)+', ainda '+PAT[PI[e.de]].n+'</div><b>'+brl(antes)+'</b><div class="foot-note">contam para '+esc(SUP[exemplo.sup0].nome)+'</div></div><span class="arr">→</span><div class="box" style="border-color:var(--coral)"><div class="l">Vendas a partir de '+dtx(e.c,e.d)+', já '+PAT[PI[e.para]].n+'</div><b>'+brl(depois)+'</b><div class="foot-note">contam para '+esc(SUP[exemplo.resp[e.para]].nome)+(SAVE.regra==="reter"&&pendente(exemplo)?' depois da transferência':'')+', mesmo com o revendedor ainda na carteira de '+esc(SUP[donoAtual(exemplo)].nome.split(" ")[0])+'</div></div></div></div>'; }
 return head(cicloTxt(CICLO_ATUAL), "Mudanças de patente", "Quem subiu ou caiu de patente nos ciclos 16 e 17. Transferir passa o revendedor para a carteira do supervisor da patente nova.", (!USER&&pend.length)?'<button class="btn pri" data-transf="todos">Transferir todos os '+pend.length+'</button>':'')
 +'<div class="kpis"><div class="kpi"><div class="l">Subiram</div><div class="v num up">'+n(sub)+'</div></div><div class="kpi"><div class="l">Caíram</div><div class="v num dn">'+n(L.length-sub)+'</div></div><div class="kpi"><div class="l">Ainda na carteira antiga</div><div class="v num wn">'+n(pend.length)+'</div></div><div class="kpi"><div class="l">Vendido já na patente nova</div><div class="v num">'+brl(emJogo)+'</div><div class="d">dos que faltam transferir</div></div></div>'
 +fluxo
 +'<div class="card"><div class="filters" style="margin-bottom:10px"><div class="seg"><button data-mf="pend" class="'+(UI.mFiltro==="pend"?"on":"")+'">A transferir</button><button data-mf="feito" class="'+(UI.mFiltro==="feito"?"on":"")+'">Transferidos</button><button data-mf="todos" class="'+(UI.mFiltro==="todos"?"on":"")+'">Todos</button></div></div>'
 +'<div class="scroll"><table class="stack"><thead><tr><th>Revendedor</th><th>Mudança</th><th>Desde</th><th>Carteira hoje</th><th>Supervisor da patente nova</th><th class="r">Vendido na patente nova</th><th></th></tr></thead><tbody>'
 +V.slice(0,80).map(r=>{const e=mudanca(r);return '<tr><td><b>'+esc(r.nome)+'</b><br><span class="foot-note">'+r.id+'</span></td><td>'+patTag(e.de)+' → '+patTag(e.para)+'</td><td class="num">'+dtx(e.c,e.d)+(e.c!==CICLO_ATUAL?' <span class="foot-note">ciclo '+e.c+'</span>':'')+'</td><td>'+esc(SUP[donoAtual(r)].nome)+'</td><td>'+esc(SUP[r.resp[e.para]].nome)+'</td><td class="r num"><b>'+brl(valorNova(r))+'</b></td><td class="r">'+(pendente(r)?(USER?'<span class="tag wn">aguarda gerente</span>':'<button class="btn sm" data-transf="'+r.id+'">Transferir</button>'):'<span class="tag ok">transferido</span>')+'</td></tr>'}).join("")
 +'</tbody></table></div>'+(V.length?'':'<div class="empty">Nada pendente. Todas as carteiras estão na patente certa.</div>')+(V.length>80?'<p class="foot-note" style="margin-top:8px">Mostrando 80 de '+V.length+'.</p>':'')+'</div>';
}

function vApuracao(){
 const ap = apurar(CIC);
 const L = linhasSup(ap).sort((a,b)=>Math.abs(b.a.fat-b.a.antigo)-Math.abs(a.a.fat-a.a.antigo));
 const maior = L[0];
 return head(cicloTxt(CIC), "No jeito antigo, "+brl(ap.errado)+" estariam na conta do supervisor errado", "O jeito antigo soma tudo pela carteira, como o Power BI atualizado à mão. Aqui cada pedido vai para o supervisor da patente que o revendedor tinha no dia.", '<button class="btn pri" data-csv="sup">'+svg("baixar")+'Arquivo Power BI</button>')
 +'<div class="kpis"><div class="kpi"><div class="l">Total do ciclo</div><div class="v num">'+brl(ap.tot)+'</div><div class="d">igual nos dois jeitos</div></div><div class="kpi"><div class="l">Mudou de supervisor</div><div class="v num wn">'+brl(ap.errado)+'</div><div class="d">'+pct(ap.errado/ap.tot)+' do total</div></div><div class="kpi"><div class="l">Maior diferença</div><div class="v num">'+brl(Math.abs(maior.a.fat-maior.a.antigo))+'</div><div class="d">'+esc(maior.s.nome)+'</div></div><div class="kpi"><div class="l">Retido</div><div class="v num">'+brl(ap.retido)+'</div><div class="d">'+(SAVE.regra==="reter"?"aguardando transferência":"nenhum, regra credita direto")+'</div></div></div>'
 +'<div class="card"><h2>Supervisor por supervisor</h2><p class="hint">Positivo: recebe vendas de revendedores que chegaram à patente dela. Negativo: deixava de ser dela porque o revendedor mudou de patente.</p><div class="scroll"><table class="stack"><thead><tr><th>Supervisor</th><th>Patente</th><th class="r">Jeito antigo</th><th class="r">Apurado por patente</th><th class="r">Diferença</th><th class="r">% da meta antes</th><th class="r">% da meta certo</th></tr></thead><tbody>'
 +L.map(x=>{const d=x.a.fat-x.a.antigo;return '<tr class="click" data-sup="'+x.s.id+'"><td><b>'+esc(x.s.nome)+'</b></td><td>'+patTag(x.s.seg)+'</td><td class="r num">'+brl(x.a.antigo)+'</td><td class="r num"><b>'+brl(x.a.fat)+'</b></td><td class="r num '+(d>0?"up":d<0?"dn":"")+'">'+(d>0?"+":d<0?"−":"")+brl(Math.abs(d))+'</td><td class="r num">'+pct(x.a.antigo/x.m)+'</td><td class="r num"><b>'+pct(x.a.fat/x.m)+'</b></td></tr>'}).join("")
 +'</tbody></table></div></div>';
}

function vIntegracoes(){
 const ap = apurar(CICLO_ATUAL);
 const agora = new Date(); const hh = agora.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
 const sistemas = [["VDI","#0f6b5b","Pedidos, revendedores e patente",ap.sis.VDI],["VD+","#2f5d8a","Pedidos e carteira por supervisor",ap.sis["VD+"]]];
 return head("Sistemas", "VDI e VD+ entram juntos, o Power BI sai pronto", "O painel junta os dois sistemas numa base só, aplica a regra da patente e entrega o arquivo para o Power BI sem ninguém copiar planilha.")
 +'<div class="grid g2">'+sistemas.map(s=>'<div class="sys"><span class="lg" style="background:'+s[1]+'">'+s[0]+'</span><div class="info"><b>'+s[0]+'</b><span>'+s[2]+' · ciclo atual '+brl(s[3])+'</span></div><span class="tag wn">demonstração</span></div>').join("")+'</div>'
 +'<div class="card"><h2>Como fica ligado de verdade</h2><p class="hint">Hoje esta prévia usa dados de exemplo. Para virar o painel do grupo:</p><div class="dl"><dt>1. Acesso</dt><dd>Usuário de consulta ou exportação do VDI e do VD+ (API, relatório agendado ou arquivo que o sistema já gera).</dd><dt>2. Leitura</dt><dd>Um robô busca os pedidos novos a cada poucos minutos e junta pelo código do revendedor.</dd><dt>3. Patente</dt><dd>Cada pedido recebe a patente do revendedor no dia, e o histórico de mudança fica guardado.</dd><dt>4. Crédito</dt><dd>A regra da patente define o supervisor e o painel atualiza meta, ranking e carteira.</dd><dt>5. Power BI</dt><dd>O Power BI lê um link fixo com a base apurada e atualiza sozinho, sem atualização manual.</dd></dl></div>'
 +'<div class="card"><h2>Arquivo para o Power BI</h2><p class="hint">Base apurada do ciclo atual, uma linha por supervisor. Atualizado às '+hh+'.</p><div class="acts" style="margin-bottom:10px"><button class="btn pri" data-csv="sup">'+svg("baixar")+'Baixar CSV</button><button class="btn" data-copy="csvBox">'+svg("copiar")+'Copiar</button><button class="btn" data-csv="ped">'+svg("baixar")+'Pedidos do ciclo</button></div><textarea class="csv" id="csvBox" readonly>'+esc(csvSup(CICLO_ATUAL))+'</textarea></div>';
}

function vRegras(){
 return head("Configuração", "Regras e patentes", "Ajuste aqui como o faturamento é apurado. Faixas e metas são exemplo até o grupo passar as oficiais.")
 +'<div class="card"><h2>Quando o revendedor muda de patente</h2><p class="hint">As vendas feitas antes da mudança ficam sempre com o supervisor da patente antiga. O que muda é o que acontece até a carteira ser transferida.</p><div class="seg" role="radiogroup"><button data-regra="patente" class="'+(SAVE.regra==="patente"?"on":"")+'">Creditar já ao supervisor da patente nova</button><button data-regra="reter" class="'+(SAVE.regra==="reter"?"on":"")+'">Reter até transferir</button></div><p class="foot-note" style="margin-top:10px">'+(SAVE.regra==="patente"?"Hoje: a venda na patente nova conta direto para o supervisor dessa patente, mesmo com o revendedor ainda na carteira antiga.":"Hoje: a venda na patente nova fica retida, sem contar para ninguém, até o gerente transferir a carteira.")+'</p></div>'
 +'<div class="card"><h2>Patentes</h2><p class="hint">Faturamento mínimo do revendedor nos últimos 3 ciclos para estar na patente.</p><div class="scroll"><table class="stack"><thead><tr><th>Patente</th><th>Mínimo em 3 ciclos</th><th class="r">Revendedores hoje</th><th class="r">Supervisores</th><th class="r">Meta padrão por ciclo</th></tr></thead><tbody>'
 +PAT.map(p=>'<tr><td>'+patTag(p.id)+'</td><td><input type="number" min="0" step="100" id="fx-'+p.id+'" data-faixa="'+p.id+'" value="'+p.min+'" style="max-width:150px" aria-label="Mínimo da patente '+p.n+'"></td><td class="r num">'+n(RVS.filter(r=>patAtual(r)===p.id).length)+'</td><td class="r num">'+porSeg(p.id).length+'</td><td class="r num">'+brl(META_SEG[p.id])+'</td></tr>').join("")+'</tbody></table></div></div>'
 +'<div class="card"><h2>Acessos</h2><p class="hint">Gerente vê o grupo todo e transfere carteiras. Cada supervisor entra e vê só a própria meta, carteira e vendas.</p><div class="acts"><button class="btn" id="resetDemo">Recomeçar a demonstração</button></div></div>';
}

/* ---------- CSV ---------- */
function csvSup(c){
 const ap = apurar(c);
 const rows = [["ciclo","supervisor","patente","meta","apurado_por_patente","jeito_antigo","diferenca","pedidos","revendedores_com_pedido","carteira","pct_meta"]];
 SUPS.forEach(s=>{const a=ap.A[s.id],m=metaDe(s,c);rows.push([c+"/"+ANO,s.nome,PAT[PI[s.seg]].n,m,a.fat.toFixed(2),a.antigo.toFixed(2),(a.fat-a.antigo).toFixed(2),a.ped,a.rvs.size,carteiraDe(s.id).length,(a.fat/m*100).toFixed(1)])});
 return rows.map(r=>r.map(x=>/[;"\n]/.test(String(x))?'"'+String(x).replace(/"/g,'""')+'"':x).join(";")).join("\n");
}
function csvPed(c){
 const rows=[["ciclo","data","hora","pedido","sistema","codigo_revendedor","revendedor","patente_no_dia","supervisor_creditado","supervisor_carteira","valor"]];
 PED.filter(o=>o.c===c && (!USER || credito(o)===USER)).forEach(o=>{const r=RV[o.rv],cr=credito(o);rows.push([c+"/"+ANO,dataDe(o.c,o.d).toLocaleDateString("pt-BR"),hm(o.m),o.id,o.sis,r.id,r.nome,PAT[PI[o.p]].n,cr?SUP[cr].nome:"RETIDO",SUP[donoAt(r,o.c,o.d)].nome,o.v.toFixed(2).replace(".",",")])});
 return rows.map(r=>r.map(x=>/[;"\n]/.test(String(x))?'"'+String(x).replace(/"/g,'""')+'"':x).join(";")).join("\n");
}
function csvCart(sid){
 const rc = rvCicloCache(CIC);
 const rows=[["codigo","revendedor","regiao","patente_hoje","supervisor","pedidos_ciclo","vendido_ciclo"]];
 RVS.filter(r=>!sid||donoAtual(r)===sid).forEach(r=>{const x=rc[r.id];rows.push([r.id,r.nome,r.cid,PAT[PI[patAtual(r)]].n,SUP[donoAtual(r)].nome,x?x.n:0,x?x.v.toFixed(2).replace(".",","):"0"])});
 return rows.map(r=>r.map(x=>/[;"\n]/.test(String(x))?'"'+String(x).replace(/"/g,'""')+'"':x).join(";")).join("\n");
}
function baixar(nome, txt){
 try{ const b=new Blob(["\ufeff"+txt],{type:"text/csv;charset=utf-8"}); const a=document.createElement("a"); a.href=URL.createObjectURL(b); a.download=nome; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500); }catch(e){}
 abrirTexto(nome, txt);
}
function abrirTexto(nome, txt){
 const f = $("#dlgForm");
 f.innerHTML = '<h2>'+esc(nome)+'</h2><p class="foot-note">Se o download não começar, copie o conteúdo abaixo e cole numa planilha ou no Power BI (separador ponto e vírgula).</p><textarea class="csv" id="dlgTxt" readonly>'+esc(txt.slice(0,200000))+'</textarea><div class="acts"><button type="button" class="btn pri" data-copy="dlgTxt">'+svg("copiar")+'Copiar</button><button class="btn" value="x">Fechar</button></div>';
 $("#dlg").showModal();
}
function toast(t){ const el=document.createElement("div"); el.className="toast"; el.textContent=t; document.body.appendChild(el); setTimeout(()=>el.remove(),2600) }

/* ---------- roteamento ---------- */
const TITULOS = {inicio:"Visão geral",vendas:"Vendas ao vivo",supervisores:"Supervisores e metas",carteiras:"Carteiras",patentes:"Mudanças de patente",apuracao:"Conferência de faturamento",integracoes:"VDI, VD+ e Power BI",regras:"Regras e patentes"};
function render(){
 const h = (location.hash||"").replace("#","") || "inicio";
 VIEW = TITULOS[h] || h.startsWith("sup-") ? h : "inicio";
 if(USER && ["supervisores","apuracao","integracoes","regras"].includes(VIEW)) VIEW="inicio";
 if(USER && VIEW.startsWith("sup-")) VIEW="inicio";
 Object.keys(CHARTS).forEach(k=>delete CHARTS[k]);
 let html;
 switch(true){
  case VIEW==="vendas": html=vVendas(); break;
  case VIEW==="supervisores": html=vSupervisores(); break;
  case VIEW.startsWith("sup-"): html=vSupDetalhe(VIEW.slice(4)); break;
  case VIEW==="carteiras": html=vCarteiras(); break;
  case VIEW==="patentes": html=vPatentes(); break;
  case VIEW==="apuracao": html=vApuracao(); break;
  case VIEW==="integracoes": html=vIntegracoes(); break;
  case VIEW==="regras": html=vRegras(); break;
  default: html=vInicio();
 }
 $("#main").innerHTML = html;
 $("#crumb").innerHTML = (USER?esc(SUP[USER].nome):GRUPO)+' · <b>'+(VIEW.startsWith("sup-")?esc((SUP[VIEW.slice(4)]||{nome:""}).nome):TITULOS[VIEW])+'</b>';
 desenhaNav();
 document.querySelectorAll("svg.chart").forEach(el=>roCharts.observe(el));
 drawCharts();
 fecharMenu();
}
function rerender(){ const y=window.scrollY; const foco=document.activeElement&&document.activeElement.id; render(); window.scrollTo(0,y); if(foco&&$("#"+foco)){const el=$("#"+foco); el.focus(); if(el.setSelectionRange&&el.type==="search"){const l=el.value.length;el.setSelectionRange(l,l)}} }

/* ---------- eventos ---------- */
function abrirMenu(){ $("#side").classList.add("open"); $("#scrim").classList.add("open") }
function fecharMenu(){ $("#side").classList.remove("open"); $("#scrim").classList.remove("open") }

document.addEventListener("click", e=>{
 const t = e.target.closest("[data-go],[data-sup],[data-csv],[data-copy],[data-transf],[data-meta],[data-hoje],[data-mf],[data-regra],[data-pg],#resetDemo,#burger,#scrim,#who");
 if(!t) return;
 if(t.id==="burger") return abrirMenu();
 if(t.id==="scrim") return fecharMenu();
 if(t.id==="who"){ SAVE.user=undefined; persist(); return entrarTela() }
 if(t.id==="resetDemo"){ try{localStorage.removeItem(KEY)}catch(x){} location.hash=""; location.reload(); return }
 if(t.dataset.meta){ e.stopPropagation(); return editarMeta(t.dataset.meta) }
 if(t.dataset.go){ location.hash = t.dataset.go; return }
 if(t.dataset.sup){ if(!USER) location.hash = "sup-"+t.dataset.sup; return }
 if(t.dataset.csv){
  const k=t.dataset.csv;
  if(k==="sup") return baixar("apuracao-ciclo-"+CIC+".csv", csvSup(CIC));
  if(k==="ped") return baixar("pedidos-ciclo-"+CIC+".csv", csvPed(CIC));
  if(k==="cart") return baixar("carteira"+(t.dataset.s?"-"+SUP[t.dataset.s].nome.toLowerCase().replace(/\s+/g,"-").normalize("NFD").replace(/[\u0300-\u036f]/g,""):"s")+".csv", csvCart(t.dataset.s));
 }
 if(t.dataset.copy){ const el=$("#"+t.dataset.copy); try{ navigator.clipboard.writeText(el.value).then(()=>toast("Copiado"),()=>{el.select();toast("Selecionado, use copiar")}) }catch(x){ el.select() } return }
 if(t.dataset.transf){
  const quando = {c:CICLO_ATUAL,d:DIA_HOJE};
  if(t.dataset.transf==="todos"){ const L=RVS.filter(pendente); L.forEach(r=>aplicaTransf(r,quando)); toast(L.length+" revendedores transferidos para a carteira da patente nova"); }
  else { const r=RV[t.dataset.transf]; aplicaTransf(r,quando); toast(r.nome+" agora está na carteira de "+SUP[donoAtual(r)].nome); }
  return rerender();
 }
 if(t.dataset.hoje){ UI.vHoje = t.dataset.hoje==="1"; UI.vPag=0; return rerender() }
 if(t.dataset.mf){ UI.mFiltro = t.dataset.mf; return rerender() }
 if(t.dataset.regra){ SAVE.regra = t.dataset.regra; persist(); toast(SAVE.regra==="patente"?"Vendas na patente nova creditadas direto":"Vendas na patente nova retidas até transferir"); return rerender() }
 if(t.dataset.pg){ UI[t.dataset.pg+"Pag"] = +t.dataset.to; render(); window.scrollTo(0,0); return }
});
document.addEventListener("input", e=>{
 const id = e.target.id;
 if(id==="vBusca"){ UI.vBusca=e.target.value; UI.vPag=0; return rerender() }
 if(id==="cBusca"){ UI.cBusca=e.target.value; UI.cPag=0; return rerender() }
});
document.addEventListener("change", e=>{
 const id = e.target.id, v = e.target.value;
 if(["vSup","vSis","vPat"].includes(id)){ UI[id]=v; UI.vPag=0; return rerender() }
 if(["cSup","cPat","cSit"].includes(id)){ UI[id]=v; UI.cPag=0; return rerender() }
 if(id==="ciclo"){ CIC=+v; return render() }
 if(e.target.dataset.faixa){ const p=PAT[PI[e.target.dataset.faixa]]; p.min=Math.max(0,+v||0); SAVE.faixas[p.id]=p.min; persist(); toast("Faixa da "+p.n+" salva") }
});
window.addEventListener("hashchange", ()=>{ render(); window.scrollTo(0,0) });

function editarMeta(sid){
 const s=SUP[sid], m=metaDe(s,CIC), f=$("#dlgForm");
 f.innerHTML = '<h2>Meta de '+esc(s.nome)+'</h2><p class="foot-note">Ciclo '+CIC+'/'+ANO+' · supervisão '+PAT[PI[s.seg]].n+'</p><label>Meta do ciclo (R$)<input type="number" id="metaVal" min="0" step="1000" value="'+m+'"></label><div class="acts"><button class="btn pri" value="ok">Salvar meta</button><button class="btn" value="x" formnovalidate>Cancelar</button></div>';
 $("#dlg").onclose = ()=>{ if($("#dlg").returnValue==="ok"){ const v=Math.max(0,+$("#metaVal").value||0); (SAVE.metas[sid]=SAVE.metas[sid]||{})[CIC]=v; persist(); toast("Meta salva: "+brl(v)); rerender(); } $("#dlg").onclose=null };
 $("#dlg").returnValue=""; $("#dlg").showModal();
}

/* ---------- ao vivo: pedidos novos chegando ---------- */
function tick(){
 if(document.hidden) return;
 const agora=new Date(), min=agora.getHours()*60+agora.getMinutes();
 const r = RVS[Math.floor(Math.random()*RVS.length)];
 const porRv = META_SEG[r.p0]/(TAM_SEG[r.p0]*ATIVO_SEG[r.p0])/2;
 const o = novoPedido(r, CICLO_ATUAL, DIA_HOJE, Math.min(min, 23*60+59), porRv);
 PED.splice(PED.indexOf(o),1); PED.unshift(o);
 delete RVC[CICLO_ATUAL];
 $("#liveTxt").textContent = "Último pedido "+hm(o.m)+" · "+o.sis;
 if(CIC!==CICLO_ATUAL || !["inicio","vendas"].includes(VIEW)) return;
 if(USER && credito(o)!==USER && donoAt(r,o.c,o.d)!==USER) return;
 const feed = $("#feed");
 if(VIEW==="inicio"){
  if(feed){ feed.insertAdjacentHTML("afterbegin", feedHTML([o])); const el=feed.firstElementChild; el.classList.add("flash"); while(feed.children.length>14) feed.lastElementChild.remove(); }
  const ap=apurar(CICLO_ATUAL);
  const big=$("#bigTot"); if(big) big.textContent = brl(USER?ap.A[USER].fat:ap.tot);
  const kh=$("#kHoje"); if(kh) kh.textContent = brl(ap.hoje);
  const kn=$("#kHojeN"); if(kn) kn.textContent = n(PED.filter(x=>x.c===CICLO_ATUAL&&x.d===DIA_HOJE).length);
 } else if(VIEW==="vendas" && UI.vPag===0 && !UI.vBusca && !UI.vSup && !UI.vSis && !UI.vPat){
  rerender(); const tr=document.querySelector('#tbVendas tr[data-p="'+o.id+'"]'); if(tr) tr.classList.add("flash");
 }
}

/* ---------- login ---------- */
function entrarTela(){
 $("#app").hidden = true; $("#login").hidden = false;
 $("#lgQuem").innerHTML = '<option value="">Gerente · grupo todo</option>'+PAT.map(p=>'<optgroup label="Supervisão '+p.n+'">'+porSeg(p.id).map(s=>'<option value="'+s.id+'">'+esc(s.nome)+'</option>').join("")+'</optgroup>').join("");
 $("#lgEscada").innerHTML = PAT.map((p,i)=>'<span style="height:'+(30+i*14)+'%;background:'+p.c+'">'+p.n+'</span>').join("");
}
function entrar(u){
 USER = u || null; SAVE.user = USER || ""; persist();
 $("#login").hidden = true; $("#app").hidden = false;
 $("#whoPic").textContent = USER ? iniciais(SUP[USER].nome) : "G";
 $("#whoNome").textContent = USER ? SUP[USER].nome : "Gerente";
 $("#ciclo").innerHTML = CICLOS.map(c=>'<option value="'+c+'"'+(c===CIC?" selected":"")+'>Ciclo '+c+(c===CICLO_ATUAL?" (atual)":"")+'</option>').join("");
 render();
}
$("#loginForm").addEventListener("submit", e=>{ e.preventDefault(); entrar($("#lgQuem").value) });
$("#lgNome").textContent = GRUPO; $("#sdNome").textContent = "Grupo Revendedor";

if(SAVE.user!==undefined && SAVE.user!==null && (SAVE.user==="" || SUP[SAVE.user])) entrar(SAVE.user); else entrarTela();
setInterval(tick, 6500);
}
