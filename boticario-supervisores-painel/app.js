{
"use strict";
/* Painel de supervisores de um grupo revendedor (venda direta, VDI + VD+).
   Base visual dos painéis SaaS do Hector, refeito para a apuração de faturamento por segmentação.
   Modo demo: dados de exemplo gerados aqui; nada sai do navegador. */

const GRUPO = "Grupo Revendedor Boticário";
const CICLO_DIAS = 21, DIA_HOJE = 15, CICLO_ATUAL = 17, ANO = 2026;
const CICLOS = [17, 16, 15];

/* segmentações do grupo (as do Power BI). Faixas são exemplo e podem ser ajustadas em Regras. */
const PAT = [
 {id:"inicio",n:"Bom Início",c:"#8f86a6",min:0},
 {id:"cobre",n:"Cobre",c:"#b8733f",min:900},
 {id:"bronze",n:"Bronze",c:"#8a5a2e",min:1800},
 {id:"prata",n:"Prata",c:"#98a2ac",min:2600},
 {id:"ouro",n:"Ouro",c:"#d2a32a",min:4000},
 {id:"platina",n:"Platina",c:"#5d7e94",min:8000},
 {id:"rubi",n:"Rubi",c:"#b3123f",min:12000},
 {id:"diamante",n:"Diamante",c:"#38a6d6",min:16000},
 {id:"esmeralda",n:"Esmeralda",c:"#0f8f6a",min:24000}];
const PI = Object.fromEntries(PAT.map((p,i)=>[p.id,i]));
/* carteira de exemplo de cada estrutura e quanto dela compra no ciclo */
const TAM_SEG = {inicio:105,cobre:100,bronze:235,prata:295,ouro:280,platina:175,rubi:27,diamante:12,esmeralda:3};
const ATIVO_SEG = {inicio:.7,cobre:.68,bronze:.7,prata:.71,ouro:.72,platina:.73,rubi:.75,diamante:.78,esmeralda:.8};
const POR_ATIVO = {inicio:420,cobre:520,bronze:640,prata:780,ouro:980,platina:1400,rubi:2100,diamante:2900,esmeralda:4200};
const META_SEG = Object.fromEntries(PAT.map(p=>[p.id, Math.round(TAM_SEG[p.id]*ATIVO_SEG[p.id]*POR_ATIVO[p.id]*.92/1000)*1000]));

/* estruturas: uma por supervisora, como no Power BI. Nomes são de exemplo. */
const SUPS_BASE = [
 ["Wanda Ribeiro","inicio","Bom Início"],
 ["Laís Moreira","cobre","Cobre I"],["Marta Queiroz","cobre","Cobre II"],["Bruna Teles","cobre","Cobre III"],
 ["Mirela Costa","bronze","Bronze I"],["Carla Nogueira","bronze","Bronze II"],["Luana Prado","bronze","Bronze III"],
 ["Alice Campos","prata","Prata I"],["Giovana Reis","prata","Prata II"],
 ["Mônica Duarte","ouro","Ouro"],
 ["Flávia Rocha","platina","Platina"],
 ["Sílvia Andrade","rubi","Rubi"],["Sílvia Andrade","diamante","Diamante"],["Sílvia Andrade","esmeralda","Esmeralda"]];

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
const KEY = "gr-supervisores-v2";
let SAVE = {transf:{}, metas:{}, regra:"segmentação", faixas:{}, user:null};
try{Object.assign(SAVE, JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
const persist = () => {try{localStorage.setItem(KEY, JSON.stringify(SAVE))}catch(e){}};
PAT.forEach(p=>{if(SAVE.faixas[p.id]!=null)p.min=SAVE.faixas[p.id]});

/* ---------- dados de exemplo ---------- */
const SUPS = SUPS_BASE.map((s,i)=>({id:"s"+(i+1),nome:s[0],seg:s[1],est:s[2]}));
const SUP = Object.fromEntries(SUPS.map(s=>[s.id,s]));
const porSeg = p => SUPS.filter(s=>s.seg===p);
const metaDe = (s,c) => (SAVE.metas[s.id] && SAVE.metas[s.id][c]) || META_SEG[s.seg];

const RVS = [], PED = [];
let pedSeq = 480000;
let rvSeq = 104200;
const carga = {}; SUPS.forEach(s=>carga[s.id]=0);
function destino(pat, exceto){ /* supervisor da segmentação com a menor carteira */
 const op = porSeg(pat).filter(s=>s.id!==exceto);
 op.sort((a,b)=>carga[a.id]-carga[b.id]);
 return op[0] ? op[0].id : null;
}

SUPS.forEach(s=>{
 const tam = Math.max(2, Math.round(TAM_SEG[s.seg]*(.9+R()*.2)));
 for(let i=0;i<tam;i++){
  const nm = pick(NOMES)+" "+pick(SOBRE)+(R()<.35?" "+pick(SOBRE):"");
  RVS.push({id:"RV"+(rvSeq+=Math.floor(1+R()*7)), nome:nm, cid:pick(CIDADES), sup0:s.id, p0:s.seg,
   ativo:ATIVO_SEG[s.seg]+(R()-.5)*.2, ev:[], resp:{[s.seg]:s.id}, pend:{}, tr:[]});
  carga[s.id]++;
 }
});
const RV = Object.fromEntries(RVS.map(r=>[r.id,r]));

/* mudanças de segmentação: ciclo 16 (algumas já transferidas) e ciclo 17 (pendentes) */
RVS.forEach(r=>{
 const i = PI[r.p0], x = R();
 let ev = null;
 if(x<.03 && i<PAT.length-1) ev = {c:16, d:3+Math.floor(R()*17), de:r.p0, para:PAT[i+1].id};
 else if(x<.052 && i<PAT.length-1) ev = {c:17, d:1+Math.floor(R()*(DIA_HOJE-1)), de:r.p0, para:PAT[i+1].id};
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

/* projeção do fim do ciclo pelos dias fechados: hoje só tem VD+, o VDI de hoje chega amanhã */
function projF(fat,hoje,c){ const u=ultDia(c); if(c!==CICLO_ATUAL) return fat; return u>1 ? (fat-hoje)/(u-1)*CICLO_DIAS : fat/u*CICLO_DIAS }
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
 const porRv = POR_ATIVO[seg];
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
for(let i=PED.length-1;i>=0;i--){ const o=PED[i]; if(o.c===CICLO_ATUAL && o.d===DIA_HOJE && o.sis==="VDI") PED.splice(i,1); }
PED.sort((a,b)=>ord(b.c,b.d,b.m)-ord(a.c,a.d,a.m));

/* ---------- apuração ---------- */
/* Regra: o faturamento do pedido vai para o supervisor responsável pela segmentação que o revendedor tinha no dia do pedido.
   "segmentação": credita já ao supervisor da nova segmentação, mesmo antes de transferir a carteira.
   "reter": até a carteira ser transferida, o valor fica retido e não conta para ninguém. */
function credito(o){
 const r = RV[o.rv]; const s = r.resp[o.p];
 if(!s) return null;
 if(r.pend[o.p] && SAVE.regra==="reter") return null;
 return s;
}
function apurar(c){
 const A = {}; const Z=()=>new Array(CICLO_DIAS+1).fill(0); SUPS.forEach(s=>A[s.id]={fat:0,ped:0,antigo:0,entra:0,sai:0,hoje:0,rvs:new Set(),dia:Z(),vdi:Z(),vdp:Z(),hvdi:[],hvdp:[],pedDia:Z()});
 const G={vdi:Z(),vdp:Z(),hvdi:[],hvdp:[],pedDia:Z()};
 let tot=0, retido=0, retPed=0, hoje=0, ped=0, errado=0, sis={VDI:0,"VD+":0};
 for(const o of PED){
  if(o.c!==c) continue;
  const r = RV[o.rv];
  const dono = donoAt(r,o.c,o.d);
  const cr = credito(o);
  ped++; tot+=o.v; sis[o.sis]+=o.v; G[o.sis==='VDI'?'vdi':'vdp'][o.d]+=o.v; G.pedDia[o.d]++;
  const hj = c===CICLO_ATUAL && o.d===DIA_HOJE, hh = Math.floor(o.m/60);
  if(hj){ const k=o.sis==='VDI'?'hvdi':'hvdp'; G[k][hh]=(G[k][hh]||0)+o.v; }
  if(o.d===DIA_HOJE && c===CICLO_ATUAL) hoje+=o.v;
  A[dono].antigo += o.v;
  if(cr===null){ retido+=o.v; retPed++; A[dono].sai+=o.v; errado+=o.v; continue; }
  const a = A[cr];
  a.fat+=o.v; a.ped++; a.rvs.add(o.rv); a.dia[o.d]+=o.v; a[o.sis==='VDI'?'vdi':'vdp'][o.d]+=o.v; a.pedDia[o.d]++;
  if(hj){ const k=o.sis==='VDI'?'hvdi':'hvdp'; a[k][hh]=(a[k][hh]||0)+o.v; }
  if(o.d===DIA_HOJE && c===CICLO_ATUAL) a.hoje+=o.v;
  if(cr!==dono){ a.entra+=o.v; A[dono].sai+=o.v; errado+=o.v; }
 }
 return {A,G,tot,retido,retPed,hoje,ped,errado,sis};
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

const GERENTE = "Karina";
let USER = null; /* null = gerente, ou id de supervisor */
let CIC = CICLO_ATUAL;
let VIEW = "inicio";
const UI = {rkAtiv:false,rkHoje:false,rkTodos:false,mTodos:false,vSup:"",vSis:"",vPat:"",vBusca:"",vHoje:false,vPag:0, cSup:"",cPat:"",cSit:"",cBusca:"",cPag:0, mFiltro:"pend"};

function navItens(){
 const pend = RVS.filter(r=>pendente(r) && (!USER || donoAtual(r)===USER || r.resp[mudanca(r).para]===USER)).length;
 if(USER) return [["Meu painel",[["inicio","Visão geral"],["vendas","Vendas"]]],["Minha carteira",[["carteiras","Revendedores"],["patentes","Mudanças de segmentação",pend]]]];
 return [
  ["Painel",[["inicio","Visão geral"],["vendas","Vendas"],["supervisores","Supervisores"],["carteiras","Carteiras"],["patentes","Mudanças de segmentação",pend]]],
  ["Mais",[["apuracao","Conferência"],["integracoes","VDI, VD+ e Power BI"],["regras","Regras"]]]];
}
function desenhaNav(){
 $("#nav").innerHTML = navItens().map(g=>'<div class="grp">'+g[0]+'</div>'+g[1].map(v=>'<a href="#'+v[0]+'" class="'+(VIEW===v[0]||(v[0]==="supervisores"&&VIEW.startsWith("sup-"))?"on":"")+'">'+svg(v[0])+'<span>'+v[1]+'</span>'+(v[2]?'<span class="badge">'+v[2]+'</span>':'')+'</a>').join("")).join("");
}

function head(eyebrow,h,sub,acts){
 return '<div class="head"><div><div class="eyebrow">'+eyebrow+'</div><h1>'+h+'</h1>'+(sub?'<p class="sub">'+sub+'</p>':'')+'</div>'+(acts?'<div class="acts">'+acts+'</div>':'')+'</div>';
}
const cicloTxt = c => "Ciclo "+c+"/"+ANO+" · "+dtx(c,1)+" a "+dtx(c,CICLO_DIAS)+(c===CICLO_ATUAL?" · dia "+DIA_HOJE+" de "+CICLO_DIAS+" · VDI até "+dtx(c,DIA_HOJE-1):" · fechado");

/* ---------- gráficos ---------- */
/* cores das séries: verde e rosa passam no teste de daltonismo; ameixa só para destaque */
const COR = {VDI:"#00875f","VD+":"#d6399f",acc:"#1d1424",meta:"#6b6274",ok:"#00875f",wn:"#c27a00",bad:"#c8223f"};
const CHARTS = {};
let chartSeq = 0;
function chartBox(cfg, h){
 const id = "ch"+(++chartSeq);
 CHARTS[id] = cfg;
 return '<svg id="'+id+'" class="chart" style="height:'+(h||260)+'px" role="img" aria-label="'+esc(cfg.label||"Gráfico")+'"></svg>';
}
const kfmt = v => v>=1e6 ? (v/1e6).toFixed(1).replace(".",",")+" mi" : v>=1e3 ? Math.round(v/1e3)+" mil" : String(Math.round(v));
function niceStep(v){ const p=Math.pow(10,Math.floor(Math.log10(v||1))); const f=v/p; return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p; }
function niceMax(v){ if(v<=0) return 1; const p=Math.pow(10,Math.floor(Math.log10(v))); const f=v/p; return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p; }
function drawCharts(){
 document.querySelectorAll("svg.chart").forEach(el=>{
  const cfg = CHARTS[el.id]; if(!cfg) return;
  const W = Math.max(280, el.clientWidth), H = el.clientHeight||260;
  el.setAttribute("viewBox","0 0 "+W+" "+H);
  if(cfg.t0==null) cfg.t0 = performance.now();
  const primeira = performance.now()-cfg.t0 < 400;
  el.classList.toggle("entra", primeira);
  el.innerHTML = cfg.t==="combo" ? combo(cfg,W,H) : cfg.t==="horas" ? horas(cfg,W,H) : cfg.t==="acum" ? acum(cfg,W,H) : "";
 });
}
/* barras diárias empilhadas (VDI e VD+) no eixo da esquerda; acumulado, ritmo da meta e projeção no eixo da direita */
function combo(cfg,W,H){
 const mob = W<520, pl = mob?38:48, pr = 12, pt = 16, pb = 26;
 const ult = ultDia(cfg.c), N = CICLO_DIAS, md = cfg.meta/N;
 const tot = d => (cfg.vdi[d]||0)+(cfg.vdp[d]||0);
 const top = Math.max(md,...Array.from({length:ult},(_,i)=>tot(i+1)))*1.1, st = niceStep(top/4), nT = Math.ceil(top/st), yM = st*nT;
 const iw = W-pl-pr, ih = H-pt-pb, bw = iw/N;
 const x = d => pl+bw*(d-.5), y = v => pt+ih*(1-v/yM);
 let s = "";
 for(let i=0;i<=nT;i++){ const v=st*i, yy=y(v); s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+yy+'" y2="'+yy+'" stroke="#eee9f0"/><text x="'+(pl-6)+'" y="'+(yy+4)+'" text-anchor="end" font-size="11.5" fill="#6b6274">'+kfmt(v)+'</text>'; }
 for(let d=1; d<=N; d++){
  const bx = pl+bw*(d-1)+bw*.16, w = bw*.68;
  if(d>ult){ s+='<rect x="'+bx+'" y="'+(pt+ih-3)+'" width="'+w+'" height="3" rx="1" fill="#e9e5ec"/>'; continue; }
  const a = cfg.vdi[d]||0, b = cfg.vdp[d]||0, ya = y(a), yb = y(a+b), hoje = d===ult&&cfg.c===CICLO_ATUAL;
  s+='<g><title>'+dtx(cfg.c,d)+(hoje?' (hoje, só VD+)':'')+' · VDI '+brl(a)+' · VD+ '+brl(b)+' · total '+brl(a+b)+'</title>';
  s+='<rect x="'+bx+'" y="'+ya+'" width="'+w+'" height="'+Math.max(0,pt+ih-ya)+'" fill="'+COR.VDI+'"/>';
  s+='<rect x="'+bx+'" y="'+yb+'" width="'+w+'" height="'+Math.max(0,ya-yb-(a?2:0))+'" fill="'+COR["VD+"]+'"/></g>';
 }
 s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y(md)+'" y2="'+y(md)+'" stroke="#1d1424" stroke-width="1.6" stroke-dasharray="4 4" opacity=".7"/>';
 s+='<text x="'+(W-pr)+'" y="'+(y(md)-7)+'" text-anchor="end" font-size="11.5" font-weight="600" fill="#1d1424" paint-order="stroke" stroke="#fff" stroke-width="4">meta do dia '+esc(brlK(md))+'</text>';
 const ticks = mob?[1,8,15,21]:[1,4,7,10,13,16,19,21];
 ticks.forEach(d=>{ const h=d===ult&&cfg.c===CICLO_ATUAL; s+='<text x="'+x(d)+'" y="'+(H-7)+'" text-anchor="middle" font-size="11.5" fill="'+(h?"#1d1424":"#6b6274")+'" font-weight="'+(h?600:400)+'">'+(h?"hoje":dtx(cfg.c,d))+'</text>' });
 return s;
}
/* pedidos de hoje por hora, VDI e VD+ */
function horas(cfg,W,H){
 const pl=40, pr=10, pt=14, pb=24, iw=W-pl-pr, ih=H-pt-pb;
 const hs=[]; for(let h=8; h<=21; h++) hs.push(h);
 const val = h => (cfg.vdi[h]||0)+(cfg.vdp[h]||0);
 const yM = niceMax(Math.max(1,...hs.map(val))*1.12), bw = iw/hs.length;
 const y = v => pt+ih*(1-v/yM);
 let s="";
 for(let i=0;i<=3;i++){ const v=yM*i/3, yy=y(v); s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+yy+'" y2="'+yy+'" stroke="#eee9f0"/><text x="'+(pl-6)+'" y="'+(yy+4)+'" text-anchor="end" font-size="11.5" fill="#6b6274">'+kfmt(v)+'</text>'; }
 hs.forEach((h,i)=>{ const a=cfg.vdi[h]||0,b=cfg.vdp[h]||0, bx=pl+bw*i+bw*.2, w=bw*.6, ya=y(a), yb=y(a+b);
  if(h>cfg.agora){ s+='<rect x="'+bx+'" y="'+(pt+ih-3)+'" width="'+w+'" height="3" fill="#e9e5ec"/>'; }
  else { s+='<rect x="'+bx+'" y="'+ya+'" width="'+w+'" height="'+(pt+ih-ya)+'" fill="'+COR.VDI+'"><title>'+h+'h · VDI '+brl(a)+'</title></rect><rect x="'+bx+'" y="'+yb+'" width="'+w+'" height="'+(ya-yb)+'" fill="'+COR["VD+"]+'"><title>'+h+'h · VD+ '+brl(b)+'</title></rect>'; }
  if(W>520||i%2===0) s+='<text x="'+(bx+w/2)+'" y="'+(H-7)+'" text-anchor="middle" font-size="11.5" fill="#6b6274">'+h+'h</text>'; });
 return s;
}

/* acompanhamento simples: acumulado do ciclo contra o ritmo da meta, um eixo só */
function acum(cfg,W,H){
 const mob=W<520, pl=mob?36:46, pr=mob?12:18, pt=22, pb=26, N=CICLO_DIAS, ult=ultDia(cfg.c);
 let acc=0; const cum=[0]; for(let d=1; d<=ult; d++){ acc+=cfg.dia[d]||0; cum.push(acc); }
 const proj = ult<N ? (ult>1&&cfg.c===CICLO_ATUAL ? cum[ult-1]/(ult-1)*N : acc/ult*N) : acc;
 const top = Math.max(cfg.meta,proj)*1.08, st = niceStep(top/4), nT = Math.ceil(top/st), yM = st*nT, iw=W-pl-pr, ih=H-pt-pb;
 const x = d => pl+iw*d/N, y = v => pt+ih*(1-v/yM);
 let s='';
 for(let i=0;i<=nT;i++){ const v=st*i, yy=y(v); s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+yy+'" y2="'+yy+'" stroke="#eee9f0"/><text x="'+(pl-6)+'" y="'+(yy+4)+'" text-anchor="end" font-size="11.5" fill="#6b6274">'+kfmt(v)+'</text>'; }
 s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y(cfg.meta)+'" y2="'+y(cfg.meta)+'" stroke="'+COR.meta+'" stroke-width="1.4"/>';
 s+='<text x="'+(pl+6)+'" y="'+(y(cfg.meta)-7)+'" font-size="11" font-weight="600" fill="#4c4354" paint-order="stroke" stroke="#fff" stroke-width="4">meta '+esc(brlK(cfg.meta))+'</text>';
 s+='<line x1="'+x(0)+'" y1="'+y(0)+'" x2="'+x(N)+'" y2="'+y(cfg.meta)+'" stroke="'+COR.meta+'" stroke-width="1.6" stroke-dasharray="3 4"/>';
 const pts = cum.map((v,d)=>x(d).toFixed(1)+' '+y(v).toFixed(1));
 s+='<path d="M'+pts.join(' L')+' L'+x(ult).toFixed(1)+' '+y(0)+' L'+x(0)+' '+y(0)+'Z" fill="'+COR.VDI+'" opacity=".14"/>';
 s+='<path d="M'+pts.join(' L')+'" fill="none" stroke="'+COR.VDI+'" stroke-width="3" stroke-linejoin="round" pathLength="1"'+' class="desenha"'+'/>';
 if(ult<N) s+='<line x1="'+x(ult)+'" y1="'+y(acc)+'" x2="'+x(N)+'" y2="'+y(proj)+'" stroke="'+COR.VDI+'" stroke-width="2" stroke-dasharray="6 4" opacity=".7"/>';
 const deve = cfg.meta*ult/N, ok = acc>=deve;
 s+='<circle cx="'+x(ult)+'" cy="'+y(deve)+'" r="3.5" fill="#fff" stroke="'+COR.meta+'" stroke-width="2"/>';
 s+='<circle cx="'+x(ult)+'" cy="'+y(acc)+'" r="5.5" fill="'+COR.VDI+'" stroke="#fff" stroke-width="2"><title>Vendido até '+dtx(cfg.c,ult)+': '+brl(acc)+'</title></circle>';
 const ticks = mob?[1,8,15,21]:[1,4,7,10,13,16,19,21];
 ticks.forEach(d=>{ const h=d===ult&&cfg.c===CICLO_ATUAL; s+='<text x="'+x(d)+'" y="'+(H-7)+'" text-anchor="middle" font-size="11.5" fill="'+(h?"#1d1424":"#6b6274")+'" font-weight="'+(h?600:400)+'">'+(h?"hoje":dtx(cfg.c,d))+'</text>' });
 return s;
}
function acumRes(dia,meta,c){ const u=ultDia(c); let acc=0; for(let d=1;d<=u;d++) acc+=dia[d]||0; const at=c===CICLO_ATUAL, deve=meta*u/CICLO_DIAS, proj=at?projF(acc,dia[u]||0,c):acc;
 return '<div class="ares"><div><span><i style="background:'+COR.VDI+'"></i>Vendido</span><b>'+brlK(acc)+'</b></div>'+(at?'<div><span><i class="dash"></i>Deveria ter hoje</span><b>'+brlK(deve)+'</b></div><div><span>Fecha em</span><b class="'+(proj>=meta?'up':'dn')+'">'+brlK(proj)+'</b></div>':'<div><span>Meta</span><b>'+brlK(meta)+'</b></div>')+'</div>' }
const APC = {};
function apurarC(c){ return c===CICLO_ATUAL ? apurar(c) : (APC[c]||(APC[c]=apurar(c))) }
function ciclosBar(sid){
 const s=SUP[sid];
 return '<div class="cic">'+CICLOS.slice().reverse().map(c=>{const a=apurarC(c).A[sid], m=metaDe(s,c), at=c===CICLO_ATUAL, v=at?projF(a.fat,a.hoje,c):a.fat, p=v/m, f=farol(p);
  return '<div class="cic-c"><div class="cic-b"><i style="height:'+Math.min(100,p/1.3*100).toFixed(1)+'%;background:'+FAROL_COR[f]+(at?';opacity:.55':'')+'"></i><u style="bottom:'+(100/1.3).toFixed(1)+'%"></u></div><b>'+pct(p)+'</b><span>Ciclo '+c+(at?'<br>projeção':'<br>fechado')+'</span></div>'}).join("")+'</div><p class="foot-note">O risco marca 100% da meta.</p>';
}

const ST_TXT = {wn:'! Perto da meta', bad:'↓ Atrasado'};
/* ranking: quanto cada um vendeu, uma barra por pessoa, valor na ponta */
function ranking(rows, o){
 o=o||{}; const mx = Math.max(1,...rows.map(r=>Math.max(r.v, r.meta||0)));
 const lim = o.lim && !UI.rkTodos ? rows.slice(0,o.lim) : rows;
 const comSt = o.st!==false && rows.some(r=>'st' in r && r.st);
 return '<div class="rk'+(comSt?' rk-st':'')+'">'+lim.map((r,i)=>'<'+(r.go?'button data-go="'+r.go+'"':'div')+' class="rk-r'+(r.eu?' eu':'')+'"><span class="rk-n"><em>'+(i+1)+'</em><b>'+esc(r.nome)+'</b>'+(r.pat?'<small><i style="background:'+PAT[PI[r.pat]].c+'"></i>'+(r.est||PAT[PI[r.pat]].n)+'</small>':'')+'</span><span class="rk-b"><i style="width:'+((r.v-(r.h||0))/mx*100).toFixed(1)+'%;background:'+(r.cor||COR.VDI)+'"></i>'+(r.h?'<i class="hj" title="VD+ de hoje" style="width:'+(r.h/mx*100).toFixed(1)+'%;background:'+(r.cor||COR.VDI)+'"></i>':'')+''+(r.meta?'<u style="left:'+(r.meta/mx*100).toFixed(1)+'%" title="meta '+esc(brl(r.meta))+'"></u>':'')+'</span><span class="rk-v num">'+(r.fmt||(r.v?brl(r.v):'nada'))+(r.sub?'<small>'+r.sub+'</small>':'')+'</span>'+(comSt?(ST_TXT[r.st]?'<span class="rk-s chip '+r.st+'" title="Pela projeção do fim do ciclo">'+ST_TXT[r.st]+'</span>':'<span class="rk-s"></span>'):'')+'</'+(r.go?'button':'div')+'>').join("")+'</div>'
 +(o.lim && rows.length>o.lim?'<button class="btn sm rk-mais" data-rk="todos">'+(UI.rkTodos?'Mostrar só as '+o.lim+' primeiras':'Ver todos os '+n(rows.length))+'</button>':'');
}
function rkSeg(){ return CIC===CICLO_ATUAL?'<div class="seg"><button data-rk="ciclo" class="'+(UI.rkHoje?"":"on")+'">Ciclo</button><button data-rk="hoje" class="'+(UI.rkHoje?"on":"")+'">Hoje</button></div>':'' }
function rkAtiv(){
 const hj = UI.rkHoje && CIC===CICLO_ATUAL, A={};
 for(const o of PED){ if(o.c!==CIC || (hj && o.d!==DIA_HOJE)) continue; const sid=credito(o); if(!sid) continue; (A[sid]=A[sid]||new Set()).add(o.rv); }
 return SUPS.map(s=>{const c=carteiraDe(s.id).length, v=A[s.id]?A[s.id].size:0; return {nome:s.nome, pat:s.seg, est:s.est, v, fmt:n(v), sub:c?pct(v/c)+' de '+n(c)+' ativos':'', go:'sup-'+s.id}}).sort((a,b)=>b.v-a.v);
}
function rkMetSeg(){ return '<div class="seg"><button data-rk="fat" class="'+(UI.rkAtiv?"":"on")+'">Vendas</button><button data-rk="ativ" class="'+(UI.rkAtiv?"on":"")+'">Atividade</button></div>' }
function rkSup(ap, eu){
 const hj = UI.rkHoje && CIC===CICLO_ATUAL;
 return linhasSup(ap).map(x=>({nome:x.s.nome, pat:x.s.seg, est:x.s.est, v:hj?x.a.hoje:x.a.fat, h:hj?0:x.a.hoje, meta:hj?0:x.m, sub:hj?'':pct(x.a.fat/x.m)+' da meta', st:hj?'':farol(x.pj/x.m), go:eu?'':'sup-'+x.s.id, eu:x.s.id===eu, cor:x.s.id===eu?COR["VD+"]:COR.VDI})).sort((a,b)=>b.v-a.v);
}
function rkRev(sid){
 const hj = UI.rkHoje && CIC===CICLO_ATUAL, M={};
 for(const o of PED){ if(o.c!==CIC || (hj && o.d!==DIA_HOJE) || credito(o)!==sid) continue; (M[o.rv]=M[o.rv]||{v:0,n:0,h:0}); M[o.rv].v+=o.v; M[o.rv].n++; if(!hj && o.c===CICLO_ATUAL && o.d===DIA_HOJE) M[o.rv].h+=o.v; }
 const ids = new Set([...carteiraDe(sid).map(r=>r.id), ...Object.keys(M)]);
 return [...ids].map(id=>{const r=RV[id], m=M[id]; return {nome:r.nome, pat:patAtual(r), v:m?m.v:0, h:m?m.h:0, sub:m?m.n+(m.n>1?' pedidos':' pedido'):''}}).sort((a,b)=>b.v-a.v);
}
const roCharts = new ResizeObserver(()=>drawCharts());
function legendaCombo(){ return '<div class="legend"><span><i style="background:'+COR.VDI+'"></i>VDI</span><span><i style="background:'+COR["VD+"]+'"></i>VD+</span><span><i class="dash"></i>Meta do dia</span></div>' }

function spark(vals, cor, claro){
 if(!vals.length) return "";
 const mx = Math.max(...vals,1), n = vals.length;
 const pts = vals.map((v,i)=>(i/(n-1||1)*100).toFixed(1)+","+(30-v/mx*26).toFixed(1)).join(" ");
 return '<svg class="spark" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,32 '+pts+' 100,32" fill="'+(claro?"rgba(255,255,255,.18)":cor+"22")+'" stroke="none"/><polyline points="'+pts+'" fill="none" stroke="'+(claro?"#fff":cor)+'" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg>';
}
/* semáforo: projeção do fim do ciclo contra a meta */
const farol = r => r>=1 ? "ok" : r>=.9 ? "wn" : "bad";
const FAROL_TXT = {ok:"no ritmo",wn:"atenção",bad:"abaixo"};
const FAROL_COR = {ok:COR.ok, wn:COR.wn, bad:COR.bad};
/* meta x realizado por supervisor (gráfico de bala) */
function bullets(L, atual){
 const mx = Math.max(...L.map(x=>Math.max(x.m, x.pj, x.a.fat)))*1.04;
 const rt = atual ? ultDia(CIC)/CICLO_DIAS : 1;
 return '<div class="bul">'+L.map(x=>{ const f=farol(x.pj/x.m);
  return '<div class="bl" data-sup="'+x.s.id+'"><div class="nm">'+esc(x.s.nome)+'<small>'+x.s.est+' · meta '+brlK(x.m)+'</small></div><div class="tr" title="Realizado '+brl(x.a.fat)+' · projeção '+brl(x.pj)+' · meta '+brl(x.m)+'">'+(atual?'<span class="pj" style="width:'+(x.pj/mx*100).toFixed(1)+'%;background:'+FAROL_COR[f]+'"></span>':'')+'<span class="rl" style="width:'+(x.a.fat/mx*100).toFixed(1)+'%;background:'+FAROL_COR[f]+'"></span>'+(atual?'<span class="rt" style="left:'+(x.m*rt/mx*100).toFixed(1)+'%"></span>':'')+'<span class="mt" style="left:'+(x.m/mx*100).toFixed(1)+'%"></span></div><div class="pc">'+pct(x.a.fat/x.m)+'<small>'+(atual?"proj. "+(x.pj<x.m?Math.min(99,Math.round(x.pj/x.m*100)):Math.round(x.pj/x.m*100))+"%":FAROL_TXT[f])+'</small></div></div>' }).join("")+'</div>'
 +'<div class="legend"><span><i style="background:'+COR.ok+'"></i>Vai bater</span><span><i style="background:'+COR.wn+'"></i>De 90% a 99%</span><span><i style="background:'+COR.bad+'"></i>Abaixo de 90%</span>'+(atual?'<span><i style="background:'+COR.ok+';opacity:.3"></i>Projeção até o fim</span><span><i class="dash" style="border-color:#6b6274"></i>Onde deveria estar hoje</span>':'')+'<span><i style="background:#1d1424;width:2px"></i>Meta</span></div>';
}
/* mapa de calor: vendido no dia contra a meta diária */
function heatmap(L, c){
 const ult = ultDia(c);
 const cor = r => r<=0 ? "#f1eef3" : r<.6 ? "#f6d5e7" : r<.9 ? "#e796c4" : r<1.15 ? "#9d4e8f" : "#5b2c5a";
 return '<div class="heat"><div class="hr hd"><span></span>'+Array.from({length:CICLO_DIAS},(_,i)=>'<span>'+(i+1)+'</span>').join("")+'</div>'
 +L.map(x=>{ const md = x.m/CICLO_DIAS; return '<div class="hr"><span title="'+esc(x.s.nome)+'">'+esc(x.s.nome.split(" ")[0])+'</span>'+Array.from({length:CICLO_DIAS},(_,i)=>{const d=i+1; if(d>ult) return '<span class="c fut"></span>'; const v=x.a.dia[d]||0; return '<span class="c" style="background:'+cor(v/md)+'" title="'+esc(x.s.nome)+' · '+dtx(c,d)+' · '+brl(v)+' ('+pct(v/md)+' da meta do dia)"></span>'}).join("")+'</div>' }).join("")
 +'</div><div class="legend"><span><i style="background:#f6d5e7"></i>menos de 60% da meta do dia</span><span><i style="background:#e796c4"></i>60 a 89%</span><span><i style="background:#9d4e8f"></i>90 a 114%</span><span><i style="background:#5b2c5a"></i>115% ou mais</span></div>';
}
function donut(parts){
 const tot = parts.reduce((t,p)=>t+p[1],0)||1; let a0 = -Math.PI/2, s="";
 parts.forEach(p=>{ const a1 = a0 + p[1]/tot*Math.PI*2; const r=54, cx=66, cy=66; const large = a1-a0>Math.PI?1:0;
  s+='<path d="M'+(cx+r*Math.cos(a0))+' '+(cy+r*Math.sin(a0))+' A'+r+' '+r+' 0 '+large+' 1 '+(cx+r*Math.cos(a1-0.001))+' '+(cy+r*Math.sin(a1-0.001))+'" fill="none" stroke="'+p[2]+'" stroke-width="18"/>'; a0=a1; });
 return '<div class="donut"><svg viewBox="0 0 132 132" role="img" aria-label="Divisão por sistema">'+s+'<text x="66" y="62" text-anchor="middle" font-size="11" fill="#6b6274">total</text><text x="66" y="80" text-anchor="middle" font-size="15" font-weight="600" fill="#1d1424">'+esc(brlK(tot))+'</text></svg><div class="ls">'+parts.map(p=>'<div><i style="background:'+p[2]+'"></i>'+p[0]+'<b>'+pct(p[1]/tot)+'</b></div><div class="foot-note" style="margin:-6px 0 0 18px">'+brl(p[1])+(p[3]?' · '+p[3]:'')+'</div>').join("")+'</div></div>';
}
function funil(rows){
 const top = rows[0][1]||1;
 return '<div class="funil">'+rows.map((r,i)=>'<div class="fn"><span>'+r[0]+(i?'<small>'+pct(r[1]/(rows[i-1][1]||1))+'</small>':'')+'</span><div class="b"><i style="width:'+(r[1]/top*100).toFixed(1)+'%"></i></div><span class="q">'+n(r[1])+'</span></div>').join("")+'</div><p class="foot-note" style="margin-top:10px">O número pequeno é quanto passou da etapa anterior.</p>';
}
/* diferença por supervisor: jeito antigo contra apurado por segmentação */
function divergente(L){
 const mx = Math.max(1,...L.map(x=>Math.abs(x.a.fat-x.a.antigo)));
 return '<div class="bul">'+L.map(x=>{const d=x.a.fat-x.a.antigo,w=Math.abs(d)/mx*50;return '<div class="bl" data-sup="'+x.s.id+'"><div class="nm">'+esc(x.s.nome)+'<small>'+x.s.est+'</small></div><div class="tr" style="background:none"><span style="position:absolute;left:50%;top:-3px;bottom:-3px;width:1px;background:#cfc8d4"></span><span class="rl" style="'+(d>=0?'left:50%':'left:'+(50-w)+'%')+';width:'+w.toFixed(1)+'%;background:'+(d>=0?COR.ok:COR.bad)+'"></span></div><div class="pc '+(d>0?"up":d<0?"dn":"")+'">'+(d>0?"+":d<0?"−":"")+brlK(Math.abs(d))+'</div></div>'}).join("")+'</div><div class="legend"><span><i style="background:'+COR.ok+'"></i>Recebe vendas de quem chegou à segmentação dela</span><span><i style="background:'+COR.bad+'"></i>Perde vendas de quem saiu da segmentação dela</span></div>';
}


/* ---------- telas ---------- */
function feedHTML(lista){
 if(!lista.length) return '<div class="empty">Nenhum pedido ainda.</div>';
 return lista.map(o=>{ const r=RV[o.rv], cr=credito(o), dono=donoAt(r,o.c,o.d);
  const desvio = cr!==dono;
  return '<div class="fd" data-p="'+o.id+'"><span class="t">'+(o.c===CICLO_ATUAL&&o.d===DIA_HOJE?hm(o.m):dtx(o.c,o.d))+'</span><div><div class="w">'+esc(r.nome)+'</div><div class="s">'+o.sis+' · '+PAT[PI[o.p]].n+' · '+(cr?esc(SUP[cr].nome.split(" ")[0]):"retido")+(desvio?' <span class="tag '+(cr?"wn":"bad")+'">'+(cr?"de outra carteira":"aguarda transferência")+'</span>':'')+'</div></div><span class="v">'+brl(o.v)+'</span></div>' }).join("");
}
const hm = m => String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");

function saudacao(){ const h=new Date().getHours(); return h<12?"Bom dia":h<18?"Boa tarde":"Boa noite" }
const ICA = {
 troca:'<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
 baixo:'<path d="M4 6l6 6 4-4 6 6"/><path d="M20 10v4h-4"/>',
 sono:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
 bi:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'};
Object.assign(IC, ICA);
function atalho(ic, q, t, s, go){ return '<button class="at" data-go="'+go+'"><span class="ic">'+svg(ic)+'</span><span><b class="num">'+q+'</b><span>'+t+'</span><small>'+s+'</small></span><span class="go">›</span></button>' }
function kpi(l, v, d, extra, chip){ return '<div class="kpi"><div class="l"><span>'+l+'</span>'+(chip||"")+'</div><div class="v">'+v+'</div><div class="d">'+d+'</div>'+(extra||"")+'</div>' }
function kpiHL(l, fat, meta, atual, proj){ const r=ultDia(CIC)/CICLO_DIAS; return '<div class="kpi hl"><div class="l"><span>'+l+(atual?' · VD+ ao vivo, VDI até ontem':'')+'</span><span class="chip">'+pct(fat/meta)+'</span></div><div class="v" id="bigTot">'+brl(fat)+'</div><div class="d">meta '+brl(meta)+(atual?' · projeção '+brlK(proj):'')+'</div><div class="bar"><i style="width:'+Math.min(100,fat/meta*100).toFixed(1)+'%"></i>'+(atual?'<b style="left:'+(r*100).toFixed(1)+'%" title="onde deveria estar hoje"></b>':'')+'</div></div>' }

function vInicio(){
 const ap = apurar(CIC), atual = CIC===CICLO_ATUAL, ult = ultDia(CIC);
 if(USER) return vInicioSup(ap);
 const meta = SUPS.reduce((t,s)=>t+metaDe(s,CIC),0);
 const proj = atual ? projF(ap.tot,ap.hoje,CIC) : ap.tot;
 const pend = RVS.filter(pendente);
 const emJogo = pend.reduce((t,r)=>{ const e=mudanca(r); return t+PED.filter(o=>o.rv===r.id && o.p===e.para).reduce((a,o)=>a+o.v,0) },0);
 const rc = rvCicloCache(CIC);
 const ativos = Object.keys(rc).length, dois = Object.values(rc).filter(x=>x.n>=2).length;
 const L = linhasSup(ap).sort((a,b)=>b.pj/b.m-a.pj/a.m);
 const abaixo = L.filter(x=>farol(x.pj/x.m)==="bad");
 const noRitmo = L.filter(x=>x.pj>=x.m).length;
 const diaTot = d => ap.G.vdi[d]+ap.G.vdp[d];
 const ontem = atual ? ap.G.vdp[DIA_HOJE-1] : 0;
 const hojeTot = ap.hoje;
 const agoraH = new Date().getHours();
 const sparkDias = Array.from({length:ult},(_,i)=>diaTot(i+1));
 const sparkPed = Array.from({length:ult},(_,i)=>ap.G.pedDia[i+1]);
 const altos = RVS.filter(r=>PI[patAtual(r)]>=PI.platina && !rc[r.id]);
 const titulo = atual ? "O grupo está em "+pct(ap.tot/meta)+" da meta e "+(proj>=meta?"deve fechar acima dela":"precisa de "+brlK((meta-ap.tot)/(CICLO_DIAS-ult))+" por dia para bater") : "O ciclo "+CIC+" fechou em "+pct(ap.tot/meta)+" da meta";
 /* precisa de atenção */
 const att = [];
 if(pend.length) att.push(["bad","patentes",pend.length+" revendedores mudaram de segmentação e seguem na carteira antiga, com "+brl(emJogo)+" já vendidos na segmentação nova."]);
 abaixo.slice(0,3).forEach(x=>att.push(["bad","sup-"+x.s.id,esc(x.s.nome)+" ("+x.s.est+") deve fechar em "+pct(x.pj/x.m)+" da meta. Faltam "+brl(Math.max(0,x.m-x.a.fat))+"."]));
 L.filter(x=>farol(x.pj/x.m)==="wn").slice(0,2).forEach(x=>att.push(["wn","sup-"+x.s.id,esc(x.s.nome)+" está perto, mas não bate no ritmo atual: faltariam "+brl(x.m-x.pj)+" no fim do ciclo."]));
 if(altos.length) att.push(["wn","carteiras",altos.length+" revendedores de Platina para cima ainda não fizeram pedido neste ciclo."]);
 return head(cicloTxt(CIC), saudacao()+", "+GERENTE, titulo+".", '<button class="btn" data-go="apuracao">'+svg("apuracao")+'Conferência</button><button class="btn pri" data-csv="sup">'+svg("baixar")+'Arquivo Power BI</button>')
 +'<div class="demo"><b>Dados de exemplo.</b> Nomes, metas e vendas são ilustrativos e serão trocados pelos dados reais quando o VDI e o VD+ forem conectados.</div>'
 +'<div class="kpis k3">'
 +kpiHL("Faturamento do ciclo", ap.tot, meta, atual, proj)
 +kpi(atual?"Vendido hoje no VD+":"Pedidos no ciclo", '<span id="kHoje">'+(atual?brl(hojeTot):n(ap.ped))+'</span>', atual?'<span id="kHojeN">'+n(ap.G.pedDia[DIA_HOJE])+'</span> pedidos até '+agoraH+'h · VDI chega amanhã':"em "+CICLO_DIAS+" dias", spark(sparkDias,COR.VDI), atual&&ontem?'<span class="chip '+(hojeTot>=ontem*agoraH/21?"ok":"wn")+'">VD+ ontem '+brlK(ontem)+'</span>':'')
 +kpi("Supervisores no ritmo", noRitmo+" de "+SUPS.length, abaixo.length+" abaixo de 90% da meta", '<div style="display:flex;gap:3px;margin-top:12px">'+L.map(x=>'<span title="'+esc(x.s.nome)+'" style="flex:1;height:8px;border-radius:2px;background:'+FAROL_COR[farol(x.pj/x.m)]+'"></span>').join("")+'</div>')
 +'</div>'
 +'<div class="card"><div class="card-h"><div><h2>Quanto cada supervisor vendeu</h2><p class="hint">'+(UI.rkHoje&&atual?'Hoje':'No ciclo, com o risco da meta de cada um. A ponta clara é o VD+ de hoje')+'. Toque para abrir a carteira.</p></div>'+rkSeg()+'</div>'+ranking(rkSup(ap,''),{lim:8})+'</div>'
 +'<div class="grid g21"><div class="card"><div class="card-h"><div><h2>Acompanhamento do ciclo</h2></div></div>'+acumRes(Array.from({length:CICLO_DIAS+1},(_,d)=>ap.G.vdi[d]+ap.G.vdp[d]),meta,CIC)+chartBox({t:"acum",dia:Array.from({length:CICLO_DIAS+1},(_,d)=>ap.G.vdi[d]+ap.G.vdp[d]),meta,c:CIC,label:"Acumulado do grupo contra a meta"},280)+'</div>'
 +'<div class="card"><div class="card-h"><h2>Precisa de atenção</h2><span class="r">'+(att.length>3?'3 de '+att.length:att.length+(att.length>1?' itens':' item'))+'</span></div><div class="att">'+(att.length?att.slice(0,3).map(a=>'<button data-go="'+a[1]+'"><i style="background:'+FAROL_COR[a[0]]+'"></i><span>'+a[2]+'</span></button>').join(""):'<div class="empty">Tudo em dia.</div>')+'</div></div></div>'
 +'<details class="mais"><summary>Ver mais análises</summary>'
 +'<div class="card"><div class="card-h"><div><h2>Faturamento por dia</h2><p class="hint">Vendido em cada dia, por sistema, contra a meta do dia.</p></div><span class="r">'+cicloTxt(CIC).split(" · ")[1]+'</span></div>'+chartBox({t:"combo",vdi:ap.G.vdi,vdp:ap.G.vdp,meta,c:CIC,label:"Faturamento por dia do grupo"},290)+legendaCombo()+'</div>'
 +'<div class="grid g21"><div class="card"><div class="card-h"><div><h2>Ritmo diário de cada supervisor</h2><p class="hint">Cada quadrado é o vendido no dia contra a meta do dia (meta do ciclo dividida por '+CICLO_DIAS+').</p></div></div>'+heatmap(L.slice().sort((a,b)=>PI[a.s.seg]-PI[b.s.seg]), CIC)+'</div>'
 +'<div class="grid"><div class="card"><div class="card-h"><h2>VDI e VD+</h2><span class="r">no ciclo</span></div>'+donut([["VDI",ap.sis.VDI,COR.VDI],["VD+",ap.sis["VD+"],COR["VD+"]]])+'</div>'
 +'<div class="card"><div class="card-h"><h2>Da base ao pedido</h2><span class="r">no ciclo</span></div>'+funil([["Revendedores na base",RVS.length],["Fizeram pedido",ativos],["Dois pedidos ou mais",dois],["Mudaram de segmentação",RVS.filter(r=>r.ev.length).length]])+'</div></div></div>'
 +'<div class="grid g12"><div class="card"><div class="card-h"><h2>Base por segmentação</h2><span class="r">revendedores hoje</span></div><div class="ladder" style="grid-template-columns:repeat(2,minmax(0,1fr))">'+PAT.map(p=>{const q=RVS.filter(r=>patAtual(r)===p.id).length, v=PED.filter(o=>o.c===CIC&&o.p===p.id).reduce((t,o)=>t+o.v,0);return '<div class="lv"><div class="h"><i style="background:'+p.c+'"></i>'+p.n+'</div><div class="q num">'+n(q)+'</div><div class="x">'+brlK(v)+' · '+porSeg(p.id).length+' sup.</div><div class="mb"><i style="width:'+(v/ap.tot*100*2.2).toFixed(1)+'%;background:'+p.c+'"></i></div></div>'}).join("")+'</div></div>'
 +'<div class="card"><div class="card-h"><div><h2>'+(atual?'Caindo agora':'Últimos pedidos do ciclo')+'</h2><p class="hint">Pedidos do VDI e do VD+ com o supervisor que recebe o crédito.</p></div><button class="btn sm" data-go="vendas">Ver todas</button></div><div class="feed" id="feed">'+feedHTML(PED.filter(o=>o.c===CIC).slice(0,14))+'</div></div></div>'
 +'</details>';
}
function vInicioSup(ap){
 const s = SUP[USER], a = ap.A[USER], m = metaDe(s,CIC), atual = CIC===CICLO_ATUAL, ult = ultDia(CIC);
 const proj = atual ? projF(a.fat,a.hoje,CIC) : a.fat;
 const cart = carteiraDe(USER), rc = rvCicloCache(CIC);
 const sem = cart.filter(r=>!rc[r.id] && patAtual(r)===s.seg);
 const sairam = cart.filter(r=>pendente(r));
 const chegam = RVS.filter(r=>pendente(r) && r.resp[mudanca(r).para]===USER);
 const top = cart.filter(r=>rc[r.id]).sort((x,y)=>rc[y.id].v-rc[x.id].v).slice(0,8);
 const falta = Math.max(0,m-a.fat);
 const pares = linhasSup(ap).filter(x=>x.s.seg===s.seg).sort((x,y)=>y.pj/y.m-x.pj/x.m);
 const rv = rkRev(USER), comPed = rv.filter(r=>r.v>0).length;
 const hj = UI.rkHoje && atual;
 return head(cicloTxt(CIC), saudacao()+", "+esc(s.nome.split(" ")[0]), (atual ? (proj>=m?"Você está no ritmo para bater a meta de "+brlK(m):"Faltam "+brl(falta)+" para a sua meta, "+brl(falta/Math.max(1,CICLO_DIAS-ult))+" por dia") : "Você fechou o ciclo "+CIC+" em "+pct(a.fat/m)+" da meta")+".")
 +'<div class="kpis k3">'
 +kpiHL("Seu faturamento", a.fat, m, atual, proj)
 +kpi(atual?"Vendido hoje no VD+":"Pedidos", atual?brl(a.hoje):n(a.ped), atual?n(a.pedDia[DIA_HOJE])+" pedidos · VDI chega amanhã":"no ciclo")
 +kpi("Sem pedido no ciclo", '<span class="'+(sem.length>cart.length*.3?"dn":"")+'">'+n(sem.length)+'</span>', "de "+n(cart.length)+" na sua carteira")
 +'</div>'
 +'<div class="grid g21"><div class="card"><div class="card-h"><div><h2>Seu acompanhamento no ciclo</h2></div></div>'+acumRes(a.dia,m,CIC)+chartBox({t:"acum",dia:a.dia,meta:m,c:CIC,label:"Acumulado do ciclo contra a meta"},280)+'</div>'
 +'<div class="card"><div class="card-h"><div><h2>Ciclo a ciclo</h2><p class="hint">Quanto da meta você bateu.</p></div></div>'+ciclosBar(USER)+'</div></div>'
 +'<div class="card"><div class="card-h"><div><h2>Quanto cada revendedor vendeu</h2><p class="hint">'+(hj?'Hoje':'No ciclo')+', só o que conta para você. '+n(comPed)+' de '+n(rv.length)+' fizeram pedido.</p></div>'+rkSeg()+'</div>'+ranking(rv,{lim:5})+'</div>'
 +'<details class="mais"><summary>Ver detalhes do ciclo</summary>'
 +'<div class="card"><div class="card-h"><div><h2>Onde você está entre os supervisores</h2><p class="hint">'+(hj?'Hoje':'No ciclo, com o risco da meta de cada um. A ponta clara é o VD+ de hoje')+'. Você está em rosa.</p></div>'+rkSeg()+'</div>'+ranking(rkSup(ap,USER))+'</div>'
 +(sairam.length?'<div class="att"><button data-go="patentes"><i style="background:'+COR.bad+'"></i><span><b>'+sairam.length+' revendedores da sua carteira mudaram de segmentação.</b> As vendas deles na segmentação nova contam para o supervisor dessa segmentação. Eles continuam na sua carteira até a transferência.</span></button></div>':'')
 +'<div class="grid g21"><div class="card"><div class="card-h"><div><h2>Seu faturamento por dia</h2><p class="hint">Vendido em cada dia, por sistema, contra a sua meta do dia.</p></div></div>'+chartBox({t:"combo",vdi:a.vdi,vdp:a.vdp,meta:m,c:CIC,label:"Seu faturamento por dia"},280)+legendaCombo()+'</div>'
 +'<div class="card"><div class="card-h"><div><h2>Supervisão '+s.est+'</h2><p class="hint">Você e os colegas da mesma segmentação. '+n(chegam.length)+' revendedores de outras carteiras somam '+brl(a.entra)+' para você.</p></div></div>'+bullets(pares, atual)+'</div></div>'
 +'<div class="grid g2"><div class="card"><div class="card-h"><h2>Quem mais vendeu</h2><span class="r">top 8</span></div><div class="scroll"><table class="stack"><thead><tr><th>Revendedor</th><th>Segmentação</th><th class="r">Pedidos</th><th class="r">Vendido</th></tr></thead><tbody>'+top.map(r=>'<tr><td><b>'+esc(r.nome)+'</b></td><td>'+patTag(patAtual(r))+'</td><td class="r num">'+rc[r.id].n+'</td><td class="r num">'+brl(rc[r.id].v)+'</td></tr>').join("")+'</tbody></table></div></div>'
 +'<div class="card"><div class="card-h"><h2>'+(atual?'Caindo agora':'Últimos pedidos')+'</h2><span class="r">contam para você</span></div><div class="feed" id="feed">'+feedHTML(PED.filter(o=>o.c===CIC && credito(o)===USER).slice(0,12))+'</div></div></div>'
 +'<div class="card"><div class="card-h"><div><h2>Chamar esta semana</h2><p class="hint">Revendedores da sua segmentação que ainda não fizeram pedido no ciclo.</p></div><span class="r">'+n(sem.length)+'</span></div><div class="scroll"><table class="stack"><thead><tr><th>Código</th><th>Revendedor</th><th>Região</th><th class="r">Vendeu no ciclo passado</th></tr></thead><tbody>'+sem.slice(0,10).map(r=>{const p=rvCicloCache(CIC-1)[r.id];return '<tr><td class="num">'+r.id+'</td><td><b>'+esc(r.nome)+'</b></td><td>'+esc(r.cid)+'</td><td class="r num">'+(p?brl(p.v):"nada")+'</td></tr>'}).join("")+'</tbody></table></div>'+(sem.length>10?'<p class="foot-note" style="margin-top:10px">E mais '+(sem.length-10)+'. A lista completa está em Revendedores.</p>':'')+'</div>'
 +'</details>';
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
 const pp = 15, pag = Math.min(UI.vPag, Math.max(0,Math.ceil(L.length/pp)-1));
 const pg = L.slice(pag*pp,(pag+1)*pp);
 return head(cicloTxt(CIC), (atual?"Vendas":"Vendas do ciclo "+CIC), "Cada pedido do VDI e do VD+ entra aqui com a segmentação que o revendedor tinha no dia e o supervisor que recebe o crédito. O VD+ chega durante o dia; o VDI de hoje entra amanhã cedo.", '<button class="btn" data-csv="ped">'+svg("baixar")+'Exportar pedidos</button>')
 +(USER?'':'<div class="card"><div class="card-h"><div><h2>Ranking das supervisoras</h2><p class="hint">'+(UI.rkAtiv?'Atividade: revendedores que fizeram pedido '+(UI.rkHoje&&atual?'hoje no VD+':'no ciclo'):(UI.rkHoje&&atual?'Vendido hoje no VD+. O VDI de hoje entra amanhã cedo':'Vendido no ciclo, com o risco da meta de cada uma. A ponta clara é o VD+ de hoje'))+'. Toque para abrir a carteira.</p></div><div class="rk-ctl">'+rkMetSeg()+rkSeg()+'</div></div>'+ranking(UI.rkAtiv?rkAtiv():rkSup(apurar(CIC),''))+'</div>')
 +'<div class="card"><div class="filters">'
 +(atual?'<div class="seg"><button data-hoje="0" class="'+(UI.vHoje?"":"on")+'">Ciclo</button><button data-hoje="1" class="'+(UI.vHoje?"on":"")+'">Hoje</button></div>':'')
 +'<input type="search" id="vBusca" placeholder="Pedido, código ou nome" value="'+esc(UI.vBusca)+'">'
 +(USER?'':'<select id="vSup"><option value="">Todos os supervisores</option>'+SUPS.map(s=>'<option value="'+s.id+'"'+(UI.vSup===s.id?" selected":"")+'>'+esc(s.nome)+'</option>').join("")+'</select>')
 +'<select id="vSis"><option value="">VDI e VD+</option><option'+(UI.vSis==="VDI"?" selected":"")+'>VDI</option><option'+(UI.vSis==="VD+"?" selected":"")+'>VD+</option></select>'
 +'<select id="vPat"><option value="">Todas as segmentações</option>'+PAT.map(p=>'<option value="'+p.id+'"'+(UI.vPat===p.id?" selected":"")+'>'+p.n+'</option>').join("")+'</select></div>'
 +'<p class="foot-note" style="margin:12px 0 4px">'+n(L.length)+' pedidos · '+brl(tot)+'</p>'
 +'<div class="scroll"><table class="stack" id="tbVendas"><thead><tr><th>Quando</th><th>Pedido</th><th>Revendedor</th><th>Segmentação no dia</th><th>Sistema</th><th>Crédito para</th><th class="r">Valor</th></tr></thead><tbody>'
 +pg.map(o=>{const r=RV[o.rv],cr=credito(o),dono=donoAt(r,o.c,o.d);return '<tr data-p="'+o.id+'"><td class="num">'+dtx(o.c,o.d)+' '+hm(o.m)+'</td><td class="num">'+o.id+'</td><td><b>'+esc(r.nome)+'</b><br><span class="foot-note">'+r.id+'</span></td><td>'+patTag(o.p)+'</td><td><span class="tag">'+o.sis+'</span></td><td>'+(cr?esc(SUP[cr].nome):'<span class="tag bad">Retido</span>')+(cr!==dono?'<br><span class="foot-note">carteira de '+esc(SUP[dono].nome.split(" ")[0])+'</span>':'')+'</td><td class="r num"><b>'+fBRL2.format(o.v)+'</b></td></tr>'}).join("")
 +'</tbody></table></div>'+(L.length?'':'<div class="empty">Nenhum pedido com esses filtros.</div>')
 +pager(pag, Math.ceil(L.length/pp), "v")+'</div>';
}
function pager(p,t,k){ if(t<=1) return ""; return '<div class="pager"><button class="btn sm" data-pg="'+k+'" data-to="'+(p-1)+'"'+(p<=0?" disabled":"")+'>Anterior</button><span>Página '+(p+1)+' de '+t+'</span><button class="btn sm" data-pg="'+k+'" data-to="'+(p+1)+'"'+(p>=t-1?" disabled":"")+'>Próxima</button></div>' }

function linhasSup(ap){
 const atual = CIC===CICLO_ATUAL, ult = ultDia(CIC);
 return SUPS.map(s=>{const a=ap.A[s.id],m=metaDe(s,CIC),cart=carteiraDe(s.id).length,pj=atual?projF(a.fat,a.hoje,CIC):a.fat;return {s,a,m,cart,pj,p:a.fat/m}});
}
function vSupervisores(){
 const ap = apurar(CIC), atual = CIC===CICLO_ATUAL, ult = ultDia(CIC);
 const L = linhasSup(ap);
 const meta = L.reduce((t,x)=>t+x.m,0), fat = L.reduce((t,x)=>t+x.a.fat,0);
 return head(cicloTxt(CIC), "Supervisores e metas", "Faturamento apurado pela segmentação. Entrou e Saiu mostram o que mudou de dono por causa de revendedor que trocou de segmentação.", '<button class="btn pri" data-csv="sup">'+svg("baixar")+'Arquivo Power BI</button>')
 +'<div class="card"><div class="card-h"><div><h2>Meta x realizado</h2><p class="hint">Todos os supervisores na mesma régua, ordenados pela projeção.</p></div></div>'+bullets(L.slice().sort((a,b)=>b.pj/b.m-a.pj/a.m), atual)+'</div>'
 +'<div class="kpis k4"><div class="kpi"><div class="l">Meta do grupo</div><div class="v num">'+brl(meta)+'</div></div><div class="kpi"><div class="l">Apurado</div><div class="v num">'+brl(fat)+'</div><div class="d">'+pct(fat/meta)+' da meta</div></div><div class="kpi"><div class="l">Retido aguardando transferência</div><div class="v num">'+brl(ap.retido)+'</div><div class="d">'+(SAVE.regra==="reter"?n(ap.retPed)+' pedidos':'regra atual credita direto')+'</div></div><div class="kpi"><div class="l">Supervisores</div><div class="v num">'+SUPS.length+'</div><div class="d">estruturas em '+PAT.length+' segmentações</div></div></div>'
 +PAT.map(p=>{const G=L.filter(x=>x.s.seg===p.id);return '<div class="card"><h2>'+patTag(p.id)+' Supervisão '+p.n+'</h2><p class="hint">'+G.length+' supervisores · meta padrão '+brl(META_SEG[p.id])+' por ciclo</p><div class="scroll"><table class="stack"><thead><tr><th>Supervisor</th><th class="r">Carteira</th><th class="r">Com pedido</th><th class="r">Apurado</th><th class="r">Meta</th><th>Atingido</th><th class="r">'+(atual?"Projeção":"Resultado")+'</th><th class="r">Entrou</th><th class="r">Saiu</th><th></th></tr></thead><tbody>'
  +G.map(x=>'<tr class="click" data-sup="'+x.s.id+'"><td><b>'+esc(x.s.nome)+'</b></td><td class="r num">'+n(x.cart)+'</td><td class="r num">'+n(x.a.rvs.size)+'</td><td class="r num"><b>'+brl(x.a.fat)+'</b></td><td class="r num">'+brl(x.m)+'</td><td><div style="display:flex;gap:8px;align-items:center">'+meter(x.p,x.pj>=x.m?"hit":x.pj<x.m*.85?"low":"")+'<span class="num">'+pct(x.p)+'</span></div></td><td class="r num '+(x.pj>=x.m?"up":"dn")+'">'+brl(x.pj)+'</td><td class="r num up">'+(x.a.entra?"+"+brl(x.a.entra):"")+'</td><td class="r num dn">'+(x.a.sai?"−"+brl(x.a.sai):"")+'</td><td class="r"><button class="btn sm" data-meta="'+x.s.id+'">Meta</button></td></tr>').join("")+'</tbody></table></div></div>'}).join("");
}

function vSupDetalhe(sid){
 const s = SUP[sid]; if(!s) return vSupervisores();
 const ap = apurar(CIC), a = ap.A[sid], m = metaDe(s,CIC), atual = CIC===CICLO_ATUAL, ult = ultDia(CIC);
 const cart = carteiraDe(sid), rc = rvCicloCache(CIC);
 const pj = atual ? projF(a.fat,a.hoje,CIC) : a.fat;
 const sairam = cart.filter(r=>r.ev.length && patAtual(r)!==s.seg);
 const chegam = RVS.filter(r=>r.ev.length && r.resp[patAtual(r)]===sid && donoAtual(r)!==sid);
 const lista = cart.slice().sort((x,y)=>((rc[y.id]||{}).v||0)-((rc[x.id]||{}).v||0)).slice(0,25);
 return head('<a href="#supervisores">Supervisores</a> · '+cicloTxt(CIC), esc(s.nome)+" "+patTag(s.seg), "Supervisão "+s.est+" com "+n(cart.length)+" revendedores na carteira.", '<button class="btn" data-meta="'+sid+'">Editar meta</button><button class="btn pri" data-csv="cart" data-s="'+sid+'">'+svg("baixar")+'Carteira em planilha</button>')
 +'<div class="kpis k4"><div class="kpi"><div class="l">Apurado</div><div class="v num">'+brl(a.fat)+'</div><div class="d">'+pct(a.fat/m)+' de '+brl(m)+'</div></div><div class="kpi"><div class="l">'+(atual?"Projeção":"Resultado")+'</div><div class="v num '+(pj>=m?"up":"dn")+'">'+brl(pj)+'</div><div class="d">'+(pj>=m?"bate a meta":"faltariam "+brl(m-pj))+'</div></div><div class="kpi"><div class="l">No jeito antigo</div><div class="v num">'+brl(a.antigo)+'</div><div class="d">diferença '+(a.fat-a.antigo>=0?"+":"−")+brl(Math.abs(a.fat-a.antigo))+'</div></div><div class="kpi"><div class="l">Pedidos</div><div class="v num">'+n(a.ped)+'</div><div class="d">'+n(a.rvs.size)+' revendedores</div></div></div>'
 +'<div class="grid g21"><div class="card"><div class="card-h"><div><h2>Faturamento por dia</h2><p class="hint">Barras por sistema e linha acumulada contra o ritmo da meta.</p></div></div>'+chartBox({t:"combo",vdi:a.vdi,vdp:a.vdp,meta:m,c:CIC,label:"Faturamento por dia de "+s.nome},280)+legendaCombo()+'</div><div class="card"><div class="card-h"><h2>VDI e VD+</h2><span class="r">no ciclo</span></div>'+donut([["VDI",a.vdi.reduce((t,v)=>t+v,0),COR.VDI],["VD+",a.vdp.reduce((t,v)=>t+v,0),COR["VD+"]]])+'<div style="margin-top:18px">'+funil([["Carteira",cart.length],["Fizeram pedido",cart.filter(r=>rc[r.id]).length],["Dois pedidos ou mais",cart.filter(r=>rc[r.id]&&rc[r.id].n>=2).length]])+'</div></div></div>'
 +'<div class="grid g2"><div class="card"><h2>Subiram ou caíram de segmentação</h2><p class="hint">Estão ou estavam na carteira dela, mas hoje são de outra segmentação.</p>'+movTabela(sairam,false)+'</div><div class="card"><h2>Vindos de outras carteiras</h2><p class="hint">A segmentação nova é de '+esc(s.nome.split(" ")[0])+'. As vendas deles nessa segmentação contam aqui.</p>'+movTabela(chegam,true)+'</div></div>'
 +'<div class="card"><h2>Carteira</h2><p class="hint">Os 25 que mais venderam no ciclo. A lista completa está em Carteiras.</p><div class="scroll"><table class="stack"><thead><tr><th>Código</th><th>Revendedor</th><th>Segmentação</th><th class="r">Pedidos</th><th class="r">Vendido</th><th>Último pedido</th></tr></thead><tbody>'+lista.map(r=>{const x=rc[r.id];return '<tr><td class="num">'+r.id+'</td><td><b>'+esc(r.nome)+'</b></td><td>'+patTag(patAtual(r))+'</td><td class="r num">'+(x?x.n:0)+'</td><td class="r num">'+(x?brl(x.v):"")+'</td><td>'+(x?dtx(x.ult.c,x.ult.d):'<span class="tag wn">sem pedido</span>')+'</td></tr>'}).join("")+'</tbody></table></div></div>';
}
function movTabela(L, entrando){
 if(!L.length) return '<div class="empty">Ninguém por aqui.</div>';
 return '<div class="scroll"><table class="stack"><thead><tr><th>Revendedor</th><th>Mudança</th><th>Data</th><th>'+(entrando?"Carteira hoje":"Segmentação nova com")+'</th><th>Situação</th></tr></thead><tbody>'+L.slice(0,12).map(r=>{const e=mudanca(r);return '<tr><td><b>'+esc(r.nome)+'</b></td><td>'+patTag(e.de)+' → '+patTag(e.para)+'</td><td class="num">'+dtx(e.c,e.d)+'</td><td>'+esc(SUP[entrando?donoAtual(r):r.resp[e.para]].nome)+'</td><td>'+(pendente(r)?'<span class="tag wn">transferir</span>':'<span class="tag ok">transferido</span>')+'</td></tr>'}).join("")+'</tbody></table></div>'+(L.length>12?'<p class="foot-note" style="margin-top:8px">E mais '+(L.length-12)+'.</p>':'');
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
 const pp=15, pag=Math.min(UI.cPag,Math.max(0,Math.ceil(L.length/pp)-1)), pg=L.slice(pag*pp,(pag+1)*pp);
 const tot = L.reduce((t,r)=>t+((rc[r.id]||{}).v||0),0);
 return head(cicloTxt(CIC), USER?"Seus revendedores":"Carteiras", "Quem é de quem, em que segmentação está hoje e quanto vendeu no ciclo.", '<button class="btn" data-csv="cart" data-s="'+(USER||UI.cSup)+'">'+svg("baixar")+'Exportar</button>')
 +'<div class="card"><div class="filters"><input type="search" id="cBusca" placeholder="Código, nome ou região" value="'+esc(UI.cBusca)+'">'
 +(USER?'':'<select id="cSup"><option value="">Todas as carteiras</option>'+SUPS.map(s=>'<option value="'+s.id+'"'+(UI.cSup===s.id?" selected":"")+'>'+esc(s.nome)+' · '+s.est+'</option>').join("")+'</select>')
 +'<select id="cPat"><option value="">Todas as segmentações</option>'+PAT.map(p=>'<option value="'+p.id+'"'+(UI.cPat===p.id?" selected":"")+'>'+p.n+'</option>').join("")+'</select>'
 +'<select id="cSit"><option value="">Todas as situações</option><option value="com"'+(UI.cSit==="com"?" selected":"")+'>Com pedido no ciclo</option><option value="sem"'+(UI.cSit==="sem"?" selected":"")+'>Sem pedido no ciclo</option><option value="mud"'+(UI.cSit==="mud"?" selected":"")+'>Mudou de segmentação</option></select></div>'
 +'<p class="foot-note" style="margin:12px 0 4px">'+n(L.length)+' revendedores · '+brl(tot)+' no ciclo</p>'
 +'<div class="scroll"><table class="stack"><thead><tr><th>Código</th><th>Revendedor</th><th>Região</th><th>Segmentação hoje</th>'+(USER?'':'<th>Carteira</th>')+'<th class="r">Pedidos</th><th class="r">Vendido</th><th>Situação</th></tr></thead><tbody>'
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
 return head(cicloTxt(CICLO_ATUAL), "Mudanças de segmentação", "Quem subiu ou caiu de segmentação nos ciclos 16 e 17. Transferir passa o revendedor para a carteira do supervisor da segmentação nova.", (!USER&&pend.length)?'<button class="btn pri" data-transf="todos">Transferir todos os '+pend.length+'</button>':'')
 +'<div class="kpis k4"><div class="kpi"><div class="l">Subiram</div><div class="v num up">'+n(sub)+'</div></div><div class="kpi"><div class="l">Caíram</div><div class="v num dn">'+n(L.length-sub)+'</div></div><div class="kpi"><div class="l">Ainda na carteira antiga</div><div class="v num wn">'+n(pend.length)+'</div></div><div class="kpi"><div class="l">Vendido já na segmentação nova</div><div class="v num">'+brl(emJogo)+'</div><div class="d">dos que faltam transferir</div></div></div>'
 +fluxo
 +'<div class="card"><div class="filters" style="margin-bottom:10px"><div class="seg"><button data-mf="pend" class="'+(UI.mFiltro==="pend"?"on":"")+'">A transferir</button><button data-mf="feito" class="'+(UI.mFiltro==="feito"?"on":"")+'">Transferidos</button><button data-mf="todos" class="'+(UI.mFiltro==="todos"?"on":"")+'">Todos</button></div></div>'
 +'<div class="scroll"><table class="stack"><thead><tr><th>Revendedor</th><th>Mudança</th><th>Desde</th><th>Carteira hoje</th><th>Supervisor da segmentação nova</th><th class="r">Vendido na segmentação nova</th><th></th></tr></thead><tbody>'
 +V.slice(0,UI.mTodos?V.length:10).map(r=>{const e=mudanca(r);return '<tr><td><b>'+esc(r.nome)+'</b><br><span class="foot-note">'+r.id+'</span></td><td>'+patTag(e.de)+' → '+patTag(e.para)+'</td><td class="num">'+dtx(e.c,e.d)+(e.c!==CICLO_ATUAL?' <span class="foot-note">ciclo '+e.c+'</span>':'')+'</td><td>'+esc(SUP[donoAtual(r)].nome)+'</td><td>'+esc(SUP[r.resp[e.para]].nome)+'</td><td class="r num"><b>'+brl(valorNova(r))+'</b></td><td class="r">'+(pendente(r)?(USER?'<span class="tag wn">aguarda gerente</span>':'<button class="btn sm" data-transf="'+r.id+'">Transferir</button>'):'<span class="tag ok">transferido</span>')+'</td></tr>'}).join("")
 +'</tbody></table></div>'+(V.length?'':'<div class="empty">Nada pendente. Todas as carteiras estão na segmentação certa.</div>')+(V.length>10?'<button class="btn sm rk-mais" data-rk="mtodos">'+(UI.mTodos?'Mostrar só os 10 primeiros':'Ver todos os '+n(V.length))+'</button>':'')+'</div>';
}

function vApuracao(){
 const ap = apurar(CIC);
 const L = linhasSup(ap).sort((a,b)=>Math.abs(b.a.fat-b.a.antigo)-Math.abs(a.a.fat-a.a.antigo));
 const maior = L[0];
 return head(cicloTxt(CIC), "No jeito antigo, "+brl(ap.errado)+" estariam na conta do supervisor errado", "O jeito antigo soma tudo pela carteira, como o Power BI atualizado à mão. Aqui cada pedido vai para o supervisor da segmentação que o revendedor tinha no dia.", '<button class="btn pri" data-csv="sup">'+svg("baixar")+'Arquivo Power BI</button>')
 +'<div class="kpis k4"><div class="kpi"><div class="l">Total do ciclo</div><div class="v num">'+brl(ap.tot)+'</div><div class="d">igual nos dois jeitos</div></div><div class="kpi"><div class="l">Mudou de supervisor</div><div class="v num wn">'+brl(ap.errado)+'</div><div class="d">'+pct(ap.errado/ap.tot)+' do total</div></div><div class="kpi"><div class="l">Maior diferença</div><div class="v num">'+brl(Math.abs(maior.a.fat-maior.a.antigo))+'</div><div class="d">'+esc(maior.s.nome)+'</div></div><div class="kpi"><div class="l">Retido</div><div class="v num">'+brl(ap.retido)+'</div><div class="d">'+(SAVE.regra==="reter"?"aguardando transferência":"nenhum, regra credita direto")+'</div></div></div>'
 +'<div class="card"><div class="card-h"><div><h2>Diferença por supervisor</h2><p class="hint">Quanto cada um ganha ou perde quando a venda é apurada pela segmentação do dia.</p></div></div>'+divergente(L)+'</div>'
 +'<div class="card"><h2>Supervisor por supervisor</h2><p class="hint">Positivo: recebe vendas de revendedores que chegaram à segmentação dela. Negativo: deixava de ser dela porque o revendedor mudou de segmentação.</p><div class="scroll"><table class="stack"><thead><tr><th>Supervisor</th><th>Segmentação</th><th class="r">Jeito antigo</th><th class="r">Apurado por segmentação</th><th class="r">Diferença</th><th class="r">% da meta antes</th><th class="r">% da meta certo</th></tr></thead><tbody>'
 +L.map(x=>{const d=x.a.fat-x.a.antigo;return '<tr class="click" data-sup="'+x.s.id+'"><td><b>'+esc(x.s.nome)+'</b></td><td>'+patTag(x.s.seg)+'</td><td class="r num">'+brl(x.a.antigo)+'</td><td class="r num"><b>'+brl(x.a.fat)+'</b></td><td class="r num '+(d>0?"up":d<0?"dn":"")+'">'+(d>0?"+":d<0?"−":"")+brl(Math.abs(d))+'</td><td class="r num">'+pct(x.a.antigo/x.m)+'</td><td class="r num"><b>'+pct(x.a.fat/x.m)+'</b></td></tr>'}).join("")
 +'</tbody></table></div></div>';
}

function vIntegracoes(){
 const ap = apurar(CICLO_ATUAL);
 const agora = new Date(); const hh = agora.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
 const sistemas = [["VDI","#0f6b5b","Pedidos, revendedores e segmentação",ap.sis.VDI],["VD+","#2f5d8a","Pedidos e carteira por supervisor",ap.sis["VD+"]]];
 return head("Sistemas", "VDI e VD+ entram juntos, o Power BI sai pronto", "O painel junta os dois sistemas numa base só, aplica a regra da segmentação e entrega o arquivo para o Power BI sem ninguém copiar planilha.")
 +'<div class="grid g2">'+sistemas.map(s=>'<div class="sys"><span class="lg" style="background:'+s[1]+'">'+s[0]+'</span><div class="info"><b>'+s[0]+'</b><span>'+s[2]+' · ciclo atual '+brl(s[3])+'</span></div><span class="tag wn">demonstração</span></div>').join("")+'</div>'
 +'<div class="card"><h2>Como fica ligado de verdade</h2><p class="hint">Hoje esta prévia usa dados de exemplo. Para virar o painel do grupo:</p><div class="dl"><dt>1. Acesso</dt><dd>Usuário de consulta ou exportação do VDI e do VD+ (API, relatório agendado ou arquivo que o sistema já gera).</dd><dt>2. Leitura</dt><dd>O VD+ é lido durante o dia, a cada poucos minutos. O VDI é lido uma vez por dia, de madrugada, com o fechamento do dia anterior. Os dois se juntam pelo código do revendedor.</dd><dt>3. Segmentação</dt><dd>Cada pedido recebe a segmentação do revendedor no dia, e o histórico de mudança fica guardado.</dd><dt>4. Crédito</dt><dd>A regra da segmentação define o supervisor e o painel atualiza meta, ranking e carteira.</dd><dt>5. Power BI</dt><dd>O Power BI lê um link fixo com a base apurada e atualiza sozinho, sem atualização manual.</dd></dl></div>'
 +'<div class="card"><h2>Arquivo para o Power BI</h2><p class="hint">Base apurada do ciclo atual, uma linha por supervisor. Atualizado às '+hh+'.</p><div class="acts" style="margin-bottom:10px"><button class="btn pri" data-csv="sup">'+svg("baixar")+'Baixar CSV</button><button class="btn" data-copy="csvBox">'+svg("copiar")+'Copiar</button><button class="btn" data-csv="ped">'+svg("baixar")+'Pedidos do ciclo</button></div><textarea class="csv" id="csvBox" readonly>'+esc(csvSup(CICLO_ATUAL))+'</textarea></div>';
}

function vRegras(){
 return head("Configuração", "Regras e segmentações", "Ajuste aqui como o faturamento é apurado. Faixas e metas são exemplo até o grupo passar as oficiais.")
 +'<div class="card"><h2>Quando o revendedor muda de segmentação</h2><p class="hint">As vendas feitas antes da mudança ficam sempre com o supervisor da segmentação antiga. O que muda é o que acontece até a carteira ser transferida.</p><div class="seg" role="radiogroup"><button data-regra="segmentação" class="'+(SAVE.regra==="segmentação"?"on":"")+'">Creditar já ao supervisor da segmentação nova</button><button data-regra="reter" class="'+(SAVE.regra==="reter"?"on":"")+'">Reter até transferir</button></div><p class="foot-note" style="margin-top:10px">'+(SAVE.regra==="segmentação"?"Hoje: a venda na segmentação nova conta direto para o supervisor dessa segmentação, mesmo com o revendedor ainda na carteira antiga.":"Hoje: a venda na segmentação nova fica retida, sem contar para ninguém, até o gerente transferir a carteira.")+'</p></div>'
 +'<div class="card"><h2>Segmentações</h2><p class="hint">Faturamento mínimo do revendedor nos últimos 3 ciclos para estar na segmentação.</p><div class="scroll"><table class="stack"><thead><tr><th>Segmentação</th><th>Mínimo em 3 ciclos</th><th class="r">Revendedores hoje</th><th class="r">Supervisores</th><th class="r">Meta padrão por ciclo</th></tr></thead><tbody>'
 +PAT.map(p=>'<tr><td>'+patTag(p.id)+'</td><td><input type="number" min="0" step="100" id="fx-'+p.id+'" data-faixa="'+p.id+'" value="'+p.min+'" style="max-width:150px" aria-label="Mínimo da segmentação '+p.n+'"></td><td class="r num">'+n(RVS.filter(r=>patAtual(r)===p.id).length)+'</td><td class="r num">'+porSeg(p.id).length+'</td><td class="r num">'+brl(META_SEG[p.id])+'</td></tr>').join("")+'</tbody></table></div></div>'
 +'<div class="card"><h2>Acessos</h2><p class="hint">Gerente vê o grupo todo e transfere carteiras. Cada supervisor entra e vê só a própria meta, carteira e vendas.</p><div class="acts"><button class="btn" id="resetDemo">Recomeçar a demonstração</button></div></div>';
}

/* ---------- CSV ---------- */
function csvSup(c){
 const ap = apurar(c);
 const rows = [["ciclo","supervisor","segmentação","meta","apurado_por_segmentacao","jeito_antigo","diferenca","pedidos","revendedores_com_pedido","carteira","pct_meta"]];
 SUPS.forEach(s=>{const a=ap.A[s.id],m=metaDe(s,c);rows.push([c+"/"+ANO,s.nome,s.est,m,a.fat.toFixed(2),a.antigo.toFixed(2),(a.fat-a.antigo).toFixed(2),a.ped,a.rvs.size,carteiraDe(s.id).length,(a.fat/m*100).toFixed(1)])});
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
const TITULOS = {inicio:"Visão geral",vendas:"Vendas",supervisores:"Supervisores e metas",carteiras:"Carteiras",patentes:"Mudanças de segmentação",apuracao:"Conferência de faturamento",integracoes:"VDI, VD+ e Power BI",regras:"Regras e segmentações"};
let ULTIMA_VIEW = "", T_NOVO = -1e9, QUIETO = false; /* QUIETO: refaz a tela sem animar (pedido novo chegando) */
const MOV = !matchMedia("(prefers-reduced-motion: reduce)").matches;
/* números contando do zero ao valor, só quando a tela abre */
function contar(root){
 if(!MOV) return;
 root.querySelectorAll('.kpi .v, .ares b').forEach(el=>{
  if(el.children.length>1) return;
  const alvo = el.children.length===1 ? el.children[0] : el;
  const txt = alvo.textContent, m = txt.match(/^(R\$\s?)?([\d.]+)(,\d+)?(\s?(mi|mil))?$/);
  if(!m) return;
  const ini = performance.now(), dur = 900, num = parseFloat((m[2]+(m[3]||'')).replace(/\./g,'').replace(',','.')), dec = m[3]?m[3].length-1:0;
  const fmt = v => (m[1]||'')+v.toLocaleString('pt-BR',{minimumFractionDigits:dec,maximumFractionDigits:dec})+(m[4]||'');
  const passo = t => { const k=Math.max(0,Math.min(1,(t-ini)/dur)), e=1-Math.pow(1-k,3); alvo.textContent = k<1 ? fmt(num*e) : txt; if(k<1) requestAnimationFrame(passo) };
  requestAnimationFrame(passo);
 });
}
function render(){ for(const k in APC) delete APC[k];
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
 if(VIEW!==ULTIMA_VIEW){ ULTIMA_VIEW = VIEW; T_NOVO = performance.now(); }
 const novo = !QUIETO && performance.now()-T_NOVO<800;
 $("#main").classList.toggle("anim", novo); $("#main").classList.toggle("quieto", QUIETO); QUIETO = false;
 $("#main").innerHTML = html;
 $("#crumb").innerHTML = (USER?esc(SUP[USER].nome):GRUPO)+' · <b>'+(VIEW.startsWith("sup-")?esc((SUP[VIEW.slice(4)]||{nome:""}).nome):TITULOS[VIEW])+'</b>';
 desenhaNav();
 document.querySelectorAll("svg.chart").forEach(el=>roCharts.observe(el));
 drawCharts();
 if(novo && !$("#main").classList.contains("quieto")) contar($("#main"));
 fecharMenu();
}
function rerender(){ const y=window.scrollY; const foco=document.activeElement&&document.activeElement.id; render(); window.scrollTo(0,y); if(foco&&$("#"+foco)){const el=$("#"+foco); el.focus(); if(el.setSelectionRange&&el.type==="search"){const l=el.value.length;el.setSelectionRange(l,l)}} }

/* ---------- eventos ---------- */
function abrirMenu(){ $("#side").classList.add("open"); $("#scrim").classList.add("open") }
function fecharMenu(){ $("#side").classList.remove("open"); $("#scrim").classList.remove("open") }

document.addEventListener("click", e=>{
 const t = e.target.closest("[data-go],[data-sup],[data-csv],[data-copy],[data-transf],[data-meta],[data-hoje],[data-rk],[data-mf],[data-regra],[data-pg],#resetDemo,#burger,#scrim,#who,#verIntro,#dlgIntro,[data-abrir]");
 if(!t) return;
 if(t.id==="burger") return abrirMenu();
 if(t.id==="scrim") return fecharMenu();
 if(t.id==="who") return trocarVisao();
 if(t.id==="verIntro"||t.id==="dlgIntro"){ if(t.id==="dlgIntro"){ $("#dlg").close() } return entrarTela() }
 if(t.dataset.abrir){ const q = t.dataset.quem ? $("#inQuem").value : ""; /* a apresentação abre como gerente; supervisor se escolhe no fim ou no topo */ location.hash = t.dataset.abrir; if($("#app").hidden) entrar(q); return }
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
  if(t.dataset.transf==="todos"){ const L=RVS.filter(pendente); L.forEach(r=>aplicaTransf(r,quando)); toast(L.length+" revendedores transferidos para a carteira da segmentação nova"); }
  else { const r=RV[t.dataset.transf]; aplicaTransf(r,quando); toast(r.nome+" agora está na carteira de "+SUP[donoAtual(r)].nome); }
  return rerender();
 }
 if(t.dataset.rk){ if(t.dataset.rk==="fat"||t.dataset.rk==="ativ"){ UI.rkAtiv=t.dataset.rk==="ativ"; return rerender() } if(t.dataset.rk==="todos") UI.rkTodos=!UI.rkTodos; else if(t.dataset.rk==="mtodos") UI.mTodos=!UI.mTodos; else UI.rkHoje=t.dataset.rk==="hoje"; return rerender() }
 if(t.dataset.hoje){ UI.vHoje = t.dataset.hoje==="1"; UI.vPag=0; return rerender() }
 if(t.dataset.mf){ UI.mFiltro = t.dataset.mf; return rerender() }
 if(t.dataset.regra){ SAVE.regra = t.dataset.regra; persist(); toast(SAVE.regra==="segmentação"?"Vendas na segmentação nova creditadas direto":"Vendas na segmentação nova retidas até transferir"); return rerender() }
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
window.addEventListener("hashchange", ()=>{ if($("#app").hidden) return; render(); window.scrollTo(0,0) });

function editarMeta(sid){
 const s=SUP[sid], m=metaDe(s,CIC), f=$("#dlgForm");
 f.innerHTML = '<h2>Meta de '+esc(s.nome)+'</h2><p class="foot-note">Ciclo '+CIC+'/'+ANO+' · supervisão '+s.est+'</p><label>Meta do ciclo (R$)<input type="number" id="metaVal" min="0" step="1000" value="'+m+'"></label><div class="acts"><button class="btn pri" value="ok">Salvar meta</button><button class="btn" value="x" formnovalidate>Cancelar</button></div>';
 $("#dlg").onclose = ()=>{ if($("#dlg").returnValue==="ok"){ const v=Math.max(0,+$("#metaVal").value||0); (SAVE.metas[sid]=SAVE.metas[sid]||{})[CIC]=v; persist(); toast("Meta salva: "+brl(v)); rerender(); } $("#dlg").onclose=null };
 $("#dlg").returnValue=""; $("#dlg").showModal();
}

/* ---------- ao vivo: pedidos novos chegando ---------- */
function tick(){
 if(document.hidden) return;
 const agora=new Date(), min=agora.getHours()*60+agora.getMinutes();
 const r = RVS[Math.floor(Math.random()*RVS.length)];
 const porRv = POR_ATIVO[r.p0]/2;
 const o = novoPedido(r, CICLO_ATUAL, DIA_HOJE, Math.min(min, 23*60+59), porRv); o.sis = "VD+";
 PED.splice(PED.indexOf(o),1); PED.unshift(o);
 delete RVC[CICLO_ATUAL];
 $("#liveTxt").textContent = "VD+ até "+hm(o.m)+" · VDI até ontem";
 if(!$("#intro").hidden) return;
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
  QUIETO = true; rerender(); const tr=document.querySelector('#tbVendas tr[data-p="'+o.id+'"]'); if(tr) tr.classList.add("flash");
 }
}

/* ---------- demonstração animada (tipo vídeo) ---------- */
const DEMO = {i:0, t0:0, play:true, raf:0, dur:[4000,6500,7000,8000,6500,6500,5500,4500]};
function demoHTML(){
 const ap = apurar(CICLO_ATUAL);
 const meta = SUPS.reduce((t,s)=>t+metaDe(s,CICLO_ATUAL),0);
 const L = linhasSup(ap).sort((a,b)=>b.pj/b.m-a.pj/a.m);
 const pend = RVS.filter(pendente);
 const ex = pend.find(r=>PI[mudanca(r).para]>PI[mudanca(r).de] && PI[mudanca(r).de]>=1 && PED.some(o=>o.rv===r.id&&o.p===mudanca(r).para)) || pend[0];
 const e = mudanca(ex), i0 = PI[e.de], i1 = PI[e.para];
 const antes = PED.filter(o=>o.rv===ex.id&&o.p===e.de).reduce((t,o)=>t+o.v,0), depois = PED.filter(o=>o.rv===ex.id&&o.p===e.para).reduce((t,o)=>t+o.v,0);
 const sA = SUP[ex.sup0], sB = SUP[ex.resp[e.para]];
 const chips = Array.from({length:10},(_,k)=>{const o=PED[k*7]; const vdi=o.sis==="VDI"; return '<span class="chip" style="background:'+COR[o.sis]+';--d:'+(.4+k*.42).toFixed(2)+'s;--fx:-52cqw;--fy:'+(vdi?-11:11)+'cqw">'+o.sis+' · '+brl(o.v)+'</span>'}).join("");
 const H = i => 30+i*12;
 const dv = L.slice().sort((a,b)=>Math.abs(b.a.fat-b.a.antigo)-Math.abs(a.a.fat-a.a.antigo)).slice(0,5);
 const mxd = Math.max(...dv.map(x=>Math.abs(x.a.fat-x.a.antigo)),1);
 const top5 = L.slice(0,5), mxb = Math.max(...top5.map(x=>Math.max(x.m,x.a.fat)))*1.05;
 const sc = [
  ['s1','<span class="selo pop"><i></i><i></i><i></i><i></i></span><div class="tt fu" style="--d:.4s">Painel de supervisores</div><div class="st fu" style="--d:.8s">'+esc(GRUPO)+' · VDI + VD+</div>', "Um painel para ver o faturamento de cada supervisor do jeito certo: VD+ durante o dia, VDI todo dia de manhã."],
  ['s2','<div class="tt fu">VDI e VD+ numa base só</div><div class="rio"><div class="src pop" style="top:12%;background:'+COR.VDI+'">VDI<small>pedidos e segmentação</small></div><div class="src pop" style="top:58%;background:'+COR["VD+"]+';--d:.2s">VD+<small>pedidos e carteira</small></div><div class="base pop" style="--d:.3s"><b id="dvCnt">0</b><span>pedidos no ciclo</span></div>'+chips+'</div>', "O VD+ entra durante o dia. O VDI entra toda manhã com o dia anterior. Os dois se juntam pelo código do revendedor."],
  ['s3','<div class="tt fu">A segmentação do dia de cada pedido</div><div class="lad">'+PAT.map((p,i)=>'<div class="stp gh" style="height:'+H(i)+'%;background:'+p.c+';--d:'+(i*.08)+'s">'+p.n+'</div>').join("")+'<span class="rv" style="--b0:calc('+H(i0)+'% + 1cqw);--b1:calc('+H(i1)+'% + 1cqw);--l0:'+((i0+.5)/PAT.length*100).toFixed(1)+'%;--l1:'+((i1+.5)/PAT.length*100).toFixed(1)+'%;left:'+((i0+.5)/PAT.length*100).toFixed(1)+'%;bottom:calc('+H(i0)+'% + 1cqw)">'+esc(iniciais(ex.nome))+'</span><span class="dt"><span class="a">'+esc(ex.nome.split(" ")[0])+' · '+PAT[i0].n+'</span><span class="b">'+dtx(e.c,e.d)+' · subiu para '+PAT[i1].n+'</span></span></div>', esc(ex.nome)+" era "+PAT[i0].n+" e em "+dtx(e.c,e.d)+" subiu para "+PAT[i1].n+". Cada pedido guarda a segmentação daquele dia."],
  ['s4','<div class="tt fu">A venda vai para o supervisor certo</div><div class="row"><span class="rvc fu" style="--d:.3s">'+esc(ex.nome)+'</span><div class="sup fu" style="--d:.2s"><div class="pt">Supervisão '+PAT[i0].n+' · carteira atual</div><div class="nm">'+esc(sA.nome)+'</div><div class="vl"><span class="fu" style="--d:1.9s">'+brl(antes)+'</span></div><div class="pt fu" style="--d:2s">vendas até '+dtx(e.c,Math.max(1,e.d-1))+'</div></div><div class="sup fu" style="--d:.35s;border-color:'+COR["VD+"]+'"><div class="pt">Supervisão '+PAT[i1].n+'</div><div class="nm">'+esc(sB.nome)+'</div><div class="vl"><span class="fu" style="--d:4.4s">'+brl(depois)+'</span></div><div class="pt fu" style="--d:4.5s">vendas a partir de '+dtx(e.c,e.d)+'</div></div><span class="mv" style="background:'+COR.VDI+';--d:.7s;--tx:-22cqw;--ty:11cqw">'+PAT[i0].n+'</span><span class="mv" style="background:'+COR["VD+"]+';--d:3.2s;--tx:22cqw;--ty:11cqw">'+PAT[i1].n+'</span></div>', "Antes da subida, conta para "+esc(sA.nome)+". Depois, para "+esc(sB.nome)+", mesmo com o revendedor ainda na carteira antiga."],
  ['s5','<div class="tt fu">Meta, projeção e ranking do dia</div><div class="bars">'+top5.map((x,k)=>{const f=farol(x.pj/x.m);return '<div class="br fu" style="--d:'+(.2+k*.15)+'s"><span>'+esc(x.s.nome)+'</span><div class="tr"><i class="gw" style="width:'+(x.a.fat/mxb*100).toFixed(1)+'%;background:'+FAROL_COR[f]+';--d:'+(.4+k*.15)+'s"></i><b style="left:'+(x.m/mxb*100).toFixed(1)+'%"></b></div><span class="pc">'+pct(x.a.fat/x.m)+'</span></div>'}).join("")+'</div>', "Cada supervisora contra a própria meta. Quem precisa de atenção recebe um aviso escrito: perto da meta ou atrasada."],
  ['s6','<div class="tt fu">O que o jeito antigo errava</div><div class="st fu big" style="--d:.3s">'+brl(ap.errado)+' iriam para o supervisor errado</div><div class="dv2">'+dv.map((x,k)=>{const d=x.a.fat-x.a.antigo,w=Math.abs(d)/mxd*50;return '<div class="dr fu" style="--d:'+(.5+k*.15)+'s"><span>'+esc(x.s.nome)+'</span><div class="tr"><i class="gw" style="'+(d>=0?'left:50%':'right:50%')+';width:'+w.toFixed(1)+'%;background:'+(d>=0?COR.ok:COR.bad)+';--d:'+(.7+k*.15)+'s"></i></div><span class="v '+(d>=0?"up":"dn")+'">'+(d>=0?"+":"−")+brlK(Math.abs(d))+'</span></div>'}).join("")+'</div>', "A conferência mostra, supervisor por supervisor, quanto o Power BI feito à mão contava errado."],
  ['s7','<div class="tt fu">E o Power BI recebe tudo pronto</div><div class="pipe"><div class="file pop" style="--d:.3s">CSV</div><div class="arr fu" style="--d:.8s">→</div><div class="bi pop" style="--d:1.1s">'+[45,70,55,85,65,95].map((h,k)=>'<i class="gh" style="height:'+h+'%;background:'+(k%2?COR["VD+"]:COR.VDI)+';--d:'+(1.4+k*.12)+'s"></i>').join("")+'</div></div>', "A base apurada sai num arquivo que o Power BI lê sozinho. Sem planilha e sem atualização manual."],
  ['s8','<div class="tt fu">Veja com os seus números</div><div class="st fu" style="--d:.3s">Dados de exemplo nesta demonstração</div><div class="cta pop" style="--d:.7s">Abrir o painel</div>', "Ligando o VDI e o VD+, o painel passa a mostrar os números reais do grupo."]];
 DEMO.caps = sc.map(x=>x[2]);
 DEMO.total = ap.ped;
 return '<div class="dv"><div class="dv-st" id="dvSt">'+sc.map((x,k)=>'<div class="sc '+x[0]+'" data-k="'+k+'">'+x[1]+'</div>').join("")+'<div class="dv-cap" id="dvCap" aria-live="polite"></div></div>'
 +'<div class="dv-bar"><button type="button" id="dvPlay" aria-label="Pausar">'+svgPP(true)+'</button><div class="dv-dots">'+sc.map((x,k)=>'<button type="button" data-dv="'+k+'" aria-label="Cena '+(k+1)+'"><i></i></button>').join("")+'</div><span class="dv-time" id="dvTime"></span></div></div>';
}
const svgPP = p => p ? '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
function demoCena(k){
 const st = $("#dvSt"); if(!st) return;
 DEMO.i = k; DEMO.t0 = performance.now();
 st.querySelectorAll(".sc").forEach(el=>el.classList.remove("on"));
 const el = st.querySelector('.sc[data-k="'+k+'"]'); void el.offsetWidth; el.classList.add("on");
 $("#dvCap").textContent = DEMO.caps[k];
 if(k===1){ const c=$("#dvCnt"); const t0=performance.now(); const go=now=>{ const p=Math.min(1,(now-t0)/4500); c.textContent=n(Math.round(DEMO.total*p)); if(p<1 && DEMO.i===1) requestAnimationFrame(go) }; requestAnimationFrame(go) }
}
function demoLoop(now){
 if(!$("#dvSt")){ DEMO.raf=0; return }
 const tot = DEMO.dur.reduce((a,b)=>a+b,0);
 let el = DEMO.play ? now-DEMO.t0 : DEMO.paused;
 if(DEMO.play && el>=DEMO.dur[DEMO.i]){ demoCena((DEMO.i+1)%DEMO.dur.length); el=0; }
 document.querySelectorAll(".dv-dots button").forEach((b,k)=>{ b.firstChild.style.width = (k<DEMO.i?100:k>DEMO.i?0:Math.min(100,el/DEMO.dur[k]*100))+"%" });
 const past = DEMO.dur.slice(0,DEMO.i).reduce((a,b)=>a+b,0)+el;
 const mm = s => Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
 $("#dvTime").textContent = mm(past/1000)+" / "+mm(tot/1000);
 DEMO.raf = requestAnimationFrame(demoLoop);
}
function demoStart(){
 DEMO.play = !matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(!DEMO.play){ DEMO.paused=0; $("#dvPlay").innerHTML=svgPP(false); $("#dvPlay").setAttribute("aria-label","Tocar") }
 demoCena(0);
 if(!DEMO.raf) DEMO.raf = requestAnimationFrame(demoLoop);
}
document.addEventListener("click", e=>{
 const b = e.target.closest("#dvPlay,[data-dv]"); if(!b) return;
 if(b.id==="dvPlay"){
  if(DEMO.play){ DEMO.paused = performance.now()-DEMO.t0; DEMO.play=false; document.querySelectorAll("#dvSt *").forEach(x=>x.style.animationPlayState="paused"); }
  else { DEMO.t0 = performance.now()-(DEMO.paused||0); DEMO.play=true; document.querySelectorAll("#dvSt *").forEach(x=>x.style.animationPlayState=""); }
  b.innerHTML = svgPP(DEMO.play); b.setAttribute("aria-label", DEMO.play?"Pausar":"Tocar"); return;
 }
 const k = +b.dataset.dv; DEMO.paused=0; demoCena(k); if(!DEMO.play){ DEMO.play=true; $("#dvPlay").innerHTML=svgPP(true); document.querySelectorAll("#dvSt *").forEach(x=>x.style.animationPlayState="") }
});
/* ---------- apresentação (abre antes do painel) ---------- */
function introHTML(){
 const ap = apurar(CICLO_ATUAL), ult = ultDia(CICLO_ATUAL);
 const meta = SUPS.reduce((t,s)=>t+metaDe(s,CICLO_ATUAL),0);
 const L = linhasSup(ap).sort((a,b)=>b.pj/b.m-a.pj/a.m);
 const pend = RVS.filter(pendente);
 const ex = pend.find(r=>PI[mudanca(r).para]>PI[mudanca(r).de] && PED.some(o=>o.rv===r.id&&o.p===mudanca(r).para)) || pend[0];
 const e = ex && mudanca(ex);
 const antes = ex ? PED.filter(o=>o.rv===ex.id&&o.p===e.de).reduce((t,o)=>t+o.v,0) : 0;
 const depois = ex ? PED.filter(o=>o.rv===ex.id&&o.p===e.para).reduce((t,o)=>t+o.v,0) : 0;
 const tiles = [
  ["inicio","Visão geral","Faturamento do grupo, meta, projeção, farol de cada supervisor e o que precisa de atenção hoje."],
  ["vendas","Vendas","Cada pedido do VDI e do VD+ com a segmentação do dia e o supervisor que recebe o crédito. VD+ durante o dia, VDI no dia seguinte."],
  ["supervisores","Supervisores e metas","As 14 estruturas na mesma régua de meta x realizado, com projeção e meta editável por ciclo."],
  ["carteiras","Carteiras","Quem é de quem, em que segmentação está hoje, quanto vendeu e quem está sem pedido no ciclo."],
  ["patentes","Mudanças de segmentação","Quem subiu ou caiu, quanto já vendeu na segmentação nova e o botão para transferir a carteira."],
  ["apuracao","Conferência e Power BI","Jeito antigo contra apurado por segmentação, supervisor por supervisor, e o arquivo pronto para o Power BI."]];
 const maxQ = Math.max(...PAT.map(p=>RVS.filter(r=>patAtual(r)===p.id).length));
 return '<header class="in-hero"><div class="in-wrap"><div class="in-top"><span class="selo"><i></i><i></i><i></i><i></i></span><span>'+esc(GRUPO)+'</span><span class="sp"></span><button class="btn sm" data-abrir="inicio">Abrir o painel</button></div>'
 +'<div class="in-grid"><div><h1>Cada supervisor com o faturamento que é dele</h1><p class="lead">Um painel só para as vendas do VDI e do VD+, com meta, carteira e ranking de cada supervisor, atualizado todo dia. Quando um revendedor muda de segmentação, a venda vai para o supervisor certo, sem ninguém atualizar o Power BI à mão.</p><div class="in-cta"><button class="btn big wh" data-abrir="inicio">Abrir o painel</button><a class="btn big gh" href="#como">Ver como funciona</a></div><p class="in-note"><a href="video/demonstracao-painel.mp4" download style="color:#fff">Baixar a demonstração em vídeo (MP4, 48 s)</a><br>Demonstração com dados de exemplo: '+n(RVS.length)+' revendedores, '+SUPS.length+' estruturas e '+PAT.length+' segmentações.</p></div>'
 +demoHTML()+'</div></div></header>'
 +'<section class="in-sec" id="como"><div class="in-wrap"><h2>O problema de hoje</h2><p class="lead2">A empresa trabalha por segmentação: cada supervisor cuida de revendedores de uma segmentação. Quando um revendedor cresce e muda de segmentação, a conta se perde.</p><div class="in-cards">'
 +'<div class="in-card"><div class="ic" style="background:#8b1a3a">'+svg("alerta")+'</div><div class="k">'+brl(ap.errado)+'</div><h3>na conta do supervisor errado</h3><p>Neste ciclo de exemplo, é o que iria para quem não cuida mais da segmentação do revendedor.</p></div>'
 +'<div class="in-card"><div class="ic" style="background:#d6399f">'+svg("troca")+'</div><div class="k">'+n(pend.length)+'</div><h3>revendedores mudaram de segmentação</h3><p>Continuam na carteira antiga, mas as vendas na segmentação nova são de outro supervisor.</p></div>'
 +'<div class="in-card"><div class="ic" style="background:#00875f">'+svg("bi")+'</div><div class="k">2 sistemas</div><h3>VDI e VD+ separados</h3><p>Hoje os números são juntados à mão para o Power BI. Aqui eles entram juntos e o arquivo sai pronto.</p></div>'
 +'</div></div></section>'
 +'<section class="in-sec alt"><div class="in-wrap"><h2>Como o painel faz a conta</h2><p class="lead2">Cada pedido conta para o supervisor da segmentação que o revendedor tinha no dia do pedido.</p><div class="steps">'
 +'<div class="step"><b>1</b><h3>Os pedidos entram</h3><p>O VD+ entra durante o dia e o VDI toda manhã, com o dia anterior. Os dois se juntam pelo código do revendedor.</p></div>'
 +'<div class="step"><b>2</b><h3>A segmentação do dia</h3><p>Cada pedido recebe a segmentação que o revendedor tinha naquele dia, com o histórico guardado.</p></div>'
 +'<div class="step"><b>3</b><h3>O supervisor certo</h3><p>A venda vai para o supervisor dessa segmentação, mesmo que o revendedor ainda esteja na carteira antiga.</p></div>'
 +'<div class="step"><b>4</b><h3>Meta e Power BI</h3><p>Meta, projeção, ranking e carteira se atualizam sozinhos, e o Power BI lê a base apurada.</p></div></div>'
 +(ex?'<div class="ex"><div class="bx"><div class="l">'+esc(ex.nome)+' até '+dtx(e.c,Math.max(1,e.d-1))+', ainda '+PAT[PI[e.de]].n+'</div><div class="v">'+brl(antes)+'</div><p>contam para '+esc(SUP[ex.sup0].nome)+', da supervisão '+PAT[PI[e.de]].n+'.</p></div><div class="ar">→</div><div class="bx n"><div class="l">A partir de '+dtx(e.c,e.d)+', já '+PAT[PI[e.para]].n+'</div><div class="v">'+brl(depois)+'</div><p>contam para '+esc(SUP[ex.resp[e.para]].nome)+', da supervisão '+PAT[PI[e.para]].n+', mesmo com o revendedor ainda na carteira antiga.</p></div></div>':'')
 +'</div></section>'
 +'<section class="in-sec"><div class="in-wrap"><h2>O que tem dentro</h2><p class="lead2">Toque numa parte para abrir direto nela.</p><div class="tiles">'+tiles.map(t=>'<button class="tile" data-abrir="'+t[0]+'"><span class="ic">'+svg(t[0])+'</span><h3>'+t[1]+'</h3><p>'+t[2]+'</p><span class="go">Abrir →</span></button>').join("")+'</div></div></section>'
 +'<section class="in-sec alt"><div class="in-wrap"><h2>Nove segmentações, uma régua só</h2><p class="lead2">Do Bom Início à Esmeralda, cada segmentação com a sua estrutura. Nomes e faixas são ajustáveis.</p><div class="in-lad">'+PAT.map((p,i)=>{const q=RVS.filter(r=>patAtual(r)===p.id).length;return '<div style="background:'+p.c+';height:'+(34+i*13)+'%;--w:'+(55+i*9)+'%"><b>'+p.n+'</b>'+n(q)+' rev. · '+porSeg(p.id).length+' sup.</div>'}).join("")+'</div></div></section>'
 +'<section class="in-sec"><div class="in-wrap"><div class="in-end"><div><h2>Ver o painel</h2><p style="color:rgba(255,255,255,.85);margin-top:8px">Como gerente, com o grupo todo, ou do jeito que um supervisor vê só a carteira dele.</p></div><div class="ver"><select id="inQuem" aria-label="Ver como">'+opcoesQuem()+'</select><button class="btn big wh" data-abrir="inicio" data-quem="1">Abrir o painel</button></div></div></div></section>'
 +'<footer class="in-foot">Demonstração com dados de exemplo · Tecnologia por Hector Oliveira</footer>';
}
function opcoesQuem(sel){ return '<option value="">'+GERENTE+' · gerente, grupo todo</option>'+PAT.map(p=>'<optgroup label="Supervisão '+p.n+'">'+porSeg(p.id).map(s=>'<option value="'+s.id+'"'+(sel===s.id?" selected":"")+'>'+esc(s.est)+' · '+esc(s.nome)+'</option>').join("")+'</optgroup>').join("") }
function entrarTela(){
 $("#app").hidden = true; $("#intro").hidden = false;
 $("#intro").innerHTML = introHTML();
 demoStart();
 if(location.hash && location.hash!=="#como") history.replaceState(null,"",location.pathname+location.search);
 window.scrollTo(0,0);
}
function trocarVisao(){
 const f=$("#dlgForm");
 f.innerHTML='<h2>Ver o painel como</h2><label>Quem<select id="dlgQuem">'+opcoesQuem(USER||"")+'</select></label><p class="foot-note">O gerente vê o grupo todo. Cada supervisor vê só a própria meta, carteira e vendas.</p><div class="acts"><button class="btn pri" value="ok">Trocar</button><button class="btn" value="x" formnovalidate>Cancelar</button><button class="btn" type="button" id="dlgIntro">Ver a apresentação</button></div>';
 $("#dlg").returnValue="";
 $("#dlg").onclose=()=>{ if($("#dlg").returnValue==="ok"){ location.hash="inicio"; entrar($("#dlgQuem").value) } $("#dlg").onclose=null };
 $("#dlg").showModal();
}
function entrar(u){
 USER = u || null; SAVE.user = USER || ""; persist();
 $("#intro").hidden = true; $("#app").hidden = false; $("#intro").innerHTML = "";
 $("#whoPic").textContent = USER ? iniciais(SUP[USER].nome) : "K";
 $("#whoNome").textContent = USER ? SUP[USER].nome : GERENTE;
 $("#ciclo").innerHTML = CICLOS.map(c=>'<option value="'+c+'"'+(c===CIC?" selected":"")+'>Ciclo '+c+(c===CICLO_ATUAL?" (atual)":"")+'</option>').join("");
 render();
}
$("#sdNome").textContent = "Grupo Revendedor";

/* abre sempre na apresentação; um link direto para uma tela abre o painel */
const h0 = (location.hash||"").replace("#","");
if(h0 && h0!=="como" && (TITULOS[h0]||h0.startsWith("sup-"))) entrar(SUP[SAVE.user]?SAVE.user:""); else entrarTela();
setInterval(tick, 6500);
}
