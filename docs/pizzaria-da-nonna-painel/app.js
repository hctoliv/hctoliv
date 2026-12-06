(function(){
"use strict";
/* Painel Pizzaria Da Nonna · pizzas e marmitas no Centro de Diadema, desde 2003. Mesma base do painel Rosa França (e do da Hippo's), adaptada para pizzaria de delivery com forno a lenha. Sem comissão da agência. */
const LOJA={nome:"Pizzaria Da Nonna",curto:"Nonna",ig:"@pizzariadanonna",desde:2003,seguidores:1336,google:[3.6,227]};
const UNIDADES=[
 {id:"centro",nome:"Diadema · Centro",curto:"Centro",end:"Av. Sete de Setembro, 462 · Centro, Diadema",wa:"5511947968886",tel:"(11) 94796-8886",cor:"#C8282E",salao:false,horario:"Pizzas: dom a qui 18h às 23h15 · sex e sáb até meia-noite · marmitas no almoço (dias e horário a confirmar)"}];
const UMA=UNIDADES.length===1;
const unDe=id=>UNIDADES.find(u=>u.id===id)||UNIDADES[0];
const IC={
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 pedidos:'<path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z"/><path d="M3 12l9 9 9-9"/><circle cx="9" cy="9" r=".8"/><circle cx="14" cy="7.5" r=".8"/><circle cx="12" cy="15" r=".8"/>',
 entregas:'<circle cx="6.5" cy="17" r="2.5"/><circle cx="17.5" cy="17" r="2.5"/><path d="M9 17h6l-2-6h-3M14 7h3l3 7.5M4 13h5"/>',
 cardapio:'<path d="M12 3 3.5 19.5a1 1 0 0 0 .9 1.5h15.2a1 1 0 0 0 .9-1.5z"/><circle cx="11" cy="12" r="1.2"/><circle cx="14" cy="16.5" r="1.2"/><circle cx="9" cy="17" r="1"/>',
 estoque:'<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
 clientes:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>',
 cupons:'<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M10 7v10" stroke-dasharray="2 2"/>',
 avaliacoes:'<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>',
 marketing:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
 instagram:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".7"/>',
 equipe:'<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
 forno:'<path d="M3 20h18M5 20v-7a7 7 0 0 1 14 0v7"/><path d="M9 20v-3a3 3 0 0 1 6 0v3"/><path d="M12 3.5c-.8 1-.8 1.8 0 2.8M9 4.5c-.6.8-.6 1.4 0 2.2M15 4.5c-.6.8-.6 1.4 0 2.2"/>',
 caixa:'<rect x="3" y="10" width="18" height="10" rx="1.5"/><path d="M6 10V5h12v5M8 7.5h8M12 13.5v3M9.5 15h5"/>',
 robo:'<path d="M5 18.5 4 21l3-1.2A8.5 8.5 0 1 0 5 18.5z"/><circle cx="9" cy="11.5" r=".9"/><circle cx="15" cy="11.5" r=".9"/><path d="M9.5 14.8c1.4 1 3.6 1 5 0"/>',
 conexoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const GRUPOS=[
 ["Principal",[["inicio","Visão geral"]]],
 ["Operação",[["pedidos","Pedidos e forno"],["forno","Tela do forno"],["entregas","Entregas e motoboys"],["caixa","Caixa do dia"]]],
 ["Cardápio e custos",[["cardapio","Cardápio e CMV"],["estoque","Massa e estoque"]]],
 ["Clientes",[["clientes","Clientes e fidelidade"],["cupons","Cupons e promoções"],["avaliacoes","Avaliações"],["robo","Robô do WhatsApp"]]],
 ["Marketing",[["marketing","Canais e anúncios"],["instagram","Instagram"]]],
 ["Conta",[["equipe","Loja e equipe"],["conexoes","Integrações"]]]];
const VIEWS=GRUPOS.flatMap(g=>g[1].map(v=>[v[0],v[1],g[0]]));

/* caminho de um pedido: entra (iFood, WhatsApp, telefone, cardápio próprio) → aceito e no forno → pronto → saiu com o motoboy → entregue */
const ETAPAS=[["novo","Novo"],["preparo","No forno"],["pronto","Pronto"],["rota","Saiu p/ entrega"],["entregue","Entregue"]];
const CANAIS=["iFood","WhatsApp","Telefone","Cardápio próprio"];
const CANAL_COR={"iFood":"#D9252F","WhatsApp":"#2E8B57","Telefone":"#7A5236","Cardápio próprio":"#D9921E"};
/* comissão + taxa de pagamento de cada canal (exemplo: iFood Plano Básico 12% + 3,2% do pagamento online; confirmar no contrato) */
const TAXA={"iFood":.152,"WhatsApp":.02,"Telefone":.02,"Cardápio próprio":.035};
const TAXA_TXT={"iFood":"12% de comissão + 3,2% do pagamento online","WhatsApp":"taxa da maquininha ou do Pix","Telefone":"taxa da maquininha","Cardápio próprio":"só a taxa do cartão online (sem comissão)"};
const PAGAMENTOS=["Pix","Crédito","Débito","Dinheiro","Vale-refeição","Pago no app"];
const MOTIVOS_CANC=["Cliente desistiu","Demorou demais","Fora da área de entrega","Sabor acabou","Pagamento recusado","Pedido duplicado"];
const MOTIVOS_AVAL=["Atraso","Chegou fria","Massa crua ou queimada","Pouco recheio","Marmita","Faltou item","Pedido errado","Atendimento"];
const VARIANTES={"":"Grande","broto":"Broto"};
const META_PREP=20;   /* minutos da entrada até a pizza sair do forno */
const META_ENT=50;    /* minutos da entrada até a entrega no delivery */
const ACEITE_MIN=4;   /* pedido novo parado mais que isso vira alerta (o iFood cancela sozinho se ninguém aceitar) */
const CMV_META=.30;   /* CMV alvo: 25% a 32% é a faixa comum de pizzaria */
const FIDELIDADE=10;  /* a cada 10 pedidos fora do iFood, 1 pizza grande tradicional (regra de exemplo) */
const FORNO_POR_10=8; /* pizzas que a bancada e o forno a lenha entregam a cada 10 minutos no pico (exemplo, medir com o pizzaiolo) */
const MASSA_G=260,MASSA_B=140; /* gramas de massa por disco grande e broto */
/* bairros atendidos, com taxa de entrega e minutos de moto (exemplo, ajustar com a área real) */
const BAIRROS={
 centro:[["Centro",5,8],["Vila Nogueira",6,10],["Campanário",6,11],["Serraria",7,12],["Conceição",7,12],["Piraporinha",7,13],["Canhema",7,14],["Casa Grande",8,15],["Taboão",8,16],["Inamar",9,18],["Eldorado",10,22]]};
const bairroInfo=(un,b)=>(BAIRROS[un]||[]).find(x=>x[0]===b)||[b,8,18];
const S={pedidos:[],dias:[],produtos:[],insumos:[],movs:[],clientes:[],cupons:[],avaliacoes:[],motoboys:[],campanhas:[],instagram:[],config:{},loaded:false,db:null,dbState:"loading",periodo:"7",un:"todas",pedVer:"todos",cliFiltro:"Todos",cardFiltro:"Todos",avFiltro:"Sem resposta",estUn:"centro"};
const main=document.getElementById("main"),nav=document.getElementById("nav");
/* cardápio de EXEMPLO com os sabores das listagens da Nonna em Diadema e das fotos do Instagram (06/12/2026); fotos em img/menu vêm do Instagram da casa. Preços, descrições e a pizza da casa são sugestões até a Nonna passar o cardápio oficial.
   p = grande (8 fatias), b = broto (4 fatias). pz:true marca as categorias de pizza (entram na conta da massa, do forno e do meio a meio). */
const MENU=[
 {id:"tradicionais",n:"Pizzas tradicionais",pz:true,items:[
  {id:"mussarela",n:"Muçarela com tomate",d:"Molho da casa, muçarela, tomate, azeitona e orégano.",p:49.9,b:34.9,img:1},
  {id:"calabresa",n:"Calabresa",d:"Calabresa fatiada, cebola, azeitona e orégano.",p:49.9,b:34.9},
  {id:"marguerita",n:"Marguerita",d:"Muçarela, tomate, manjericão fresco e parmesão.",p:54.9,b:37.9,img:1},
  {id:"napolitana",n:"Napolitana",d:"Mussarela, tomate e parmesão.",p:54.9,b:37.9},
  {id:"portuguesa",n:"Portuguesa",d:"Mussarela, presunto, ovo, cebola, ervilha e azeitona.",p:56.9,b:38.9},
  {id:"frango",n:"Frango com catupiry",d:"Frango desfiado temperado e catupiry.",p:56.9,b:38.9},
  {id:"atum",n:"Atum",d:"Atum, cebola e azeitona.",p:59.9,b:39.9},
  {id:"brocolis",n:"Brócolis com bacon",d:"Brócolis, bacon, mussarela e catupiry.",p:59.9,b:39.9},
  {id:"milhobacon",n:"Milho com bacon",d:"Muçarela, milho e bacon.",p:54.9,b:37.9,img:1},
  {id:"batatapalha",n:"Batata palha",d:"Muçarela, frango ou calabresa e batata palha crocante (a confirmar).",p:56.9,b:38.9,img:1},
  {id:"siciliana",n:"Siciliana",d:"Mussarela, champignon e bacon.",p:59.9,b:39.9}]},
 {id:"especiais",n:"Pizzas especiais",pz:true,items:[
  {id:"pepperoni",n:"Pepperoni com pimentão",d:"Muçarela, pepperoni e pimentão.",p:64.9,b:42.9,img:1},
  {id:"cheddarbacon",n:"Cheddar com bacon",d:"Muçarela, cheddar cremoso e bacon.",p:62.9,b:41.9,img:1},
  {id:"nonna",n:"Da Nonna",d:"A da casa: calabresa, bacon, catupiry e mussarela gratinada (receita a confirmar).",p:66.9,b:44.9},
  {id:"quatroqueijos",n:"Quatro queijos",d:"Mussarela, provolone, catupiry e parmesão.",p:62.9,b:41.9},
  {id:"coracao",n:"Coração",d:"Coração de frango acebolado e mussarela.",p:64.9,b:42.9},
  {id:"strogonoff",n:"Strogonoff de carne",d:"Strogonoff de carne, champignon, mussarela e batata palha.",p:64.9,b:42.9},
  {id:"lombo",n:"Lombo com catupiry",d:"Lombo canadense, mussarela e catupiry.",p:62.9,b:41.9}]},
 {id:"doces",n:"Pizzas doces",pz:true,items:[
  {id:"prestigio",n:"Prestígio",d:"Chocolate ao leite, coco ralado e leite condensado.",p:52.9,b:36.9},
  {id:"morango",n:"Chocolate com morango",d:"Chocolate e morango fresco.",p:59.9,b:39.9,img:1},
  {id:"banana",n:"Banana nevada",d:"Banana, chocolate branco e canela.",p:49.9,b:34.9},
  {id:"charge",n:"Charge",d:"Chocolate, amendoim e leite condensado.",p:52.9,b:36.9}]},
 {id:"bordas",n:"Bordas recheadas",items:[
  {id:"bcatupiry",n:"Borda de catupiry",d:"Para pizza grande.",p:12},
  {id:"bcheddar",n:"Borda de cheddar",d:"Para pizza grande.",p:12},
  {id:"bchocolate",n:"Borda de chocolate",d:"Para pizza doce grande.",p:14}]},
 {id:"marmitas",n:"Marmitas do almoço",items:[
  {id:"mfrango",n:"Marmita frango grelhado",d:"Arroz, feijão, filé de frango grelhado, fritas e salada.",p:22.9},
  {id:"mbife",n:"Marmita bife acebolado",d:"Arroz, feijão, bife acebolado, fritas e salada.",p:26.9},
  {id:"mparmegiana",n:"Marmita parmegiana",d:"Arroz, fritas e filé de frango à parmegiana.",p:28.9},
  {id:"mstrogonoff",n:"Marmita strogonoff de frango",d:"Arroz, strogonoff de frango e batata palha.",p:24.9},
  {id:"mfeijoada",n:"Marmita feijoada",d:"Quarta e sábado: feijoada, arroz, couve, farofa e laranja.",p:29.9}]},
 {id:"bebidas",n:"Bebidas",items:[
  {id:"coca2",n:"Coca-Cola 2 L",d:"",p:15.9},
  {id:"guarana2",n:"Guaraná Antarctica 2 L",d:"",p:13.9},
  {id:"lata",n:"Refrigerante lata",d:"Coca-Cola, Coca Zero, Guaraná ou Fanta (350 ml).",p:6.9},
  {id:"agua",n:"Água",d:"Com ou sem gás.",p:4.5}]}];
const CAT_PZ=MENU.filter(c=>c.pz).map(c=>c.id);
/* ---------- utilidades ---------- */
const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const N=v=>{const n=Number(v);return isFinite(n)?n:0};
const brl=v=>N(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0});
const brl2=v=>N(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL",minimumFractionDigits:2,maximumFractionDigits:2});
const int=v=>Math.round(N(v)).toLocaleString("pt-BR");
const num1=v=>N(v).toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1});
const pct=(v,d=1)=>(N(v)*100).toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d})+"%";
const MESES=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const SEMANA=["dom","seg","ter","qua","qui","sex","sáb"];
const dt=iso=>{if(!iso)return "—";const d=new Date(iso);if(isNaN(d))return "—";return d.getDate()+" "+MESES[d.getMonth()]};
const hora=iso=>{const d=new Date(iso);return isNaN(d)?"—":String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
const daysAgo=iso=>{const d=new Date(iso);return isNaN(d)?Infinity:(Date.now()-d.getTime())/864e5};
const minDesde=iso=>{const d=new Date(iso);return isNaN(d)?0:Math.max(0,(Date.now()-d.getTime())/6e4)};
const minEntre=(a,b)=>a&&b?Math.max(0,(new Date(b)-new Date(a))/6e4):null;
const ago=iso=>{const x=daysAgo(iso);if(!isFinite(x))return "—";if(x<0){const f=-x;if(f<1)return "em "+Math.max(1,Math.round(f*24))+" h";if(f<2)return "amanhã";return "em "+Math.floor(f)+" dias"}if(x<1/1440)return "agora";if(x<1/24)return "há "+Math.round(x*1440)+" min";if(x<1)return "há "+Math.round(x*24)+" h";if(x<2)return "ontem";return "há "+Math.floor(x)+" dias"};
const mesKey=iso=>{const d=new Date(iso);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const mesNome=k=>{const [y,m]=String(k).split("-");return (MESES[Number(m)-1]||"?")+"/"+String(y).slice(2)};
const addDias=(iso,n)=>iso?new Date(new Date(iso).getTime()+n*864e5).toISOString():null;
const diaKey=iso=>{const d=new Date(iso);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
/* o dia de operação vai das 5h às 5h do dia seguinte: o delivery da madrugada conta no dia anterior */
const diaOp=iso=>diaKey(new Date(new Date(iso).getTime()-5*36e5).toISOString());
const hojeOp=()=>diaOp(new Date().toISOString());
const difDias=(a,b)=>{const [y1,m1,d1]=a.split("-").map(Number),[y2,m2,d2]=b.split("-").map(Number);return Math.round((Date.UTC(y2,m2-1,d2)-Date.UTC(y1,m1-1,d1))/864e5)};
const diaNome=k=>{const [y,m,d]=k.split("-").map(Number);const x=new Date(y,m-1,d);return SEMANA[x.getDay()]+" "+d};
const fmtMin=m=>m==null||!isFinite(m)?"—":m<60?Math.round(m)+" min":Math.floor(m/60)+" h "+String(Math.round(m%60)).padStart(2,"0");
const waLink=(tel,msg)=>{const n=String(tel||"").replace(/\D/g,"");if(!n)return "";return "https://wa.me/"+(n.length<=11?"55"+n:n)+(msg?"?text="+encodeURIComponent(msg):"")};
const primeiro=n=>String(n||"").split(" ")[0];
const iniciais=n=>String(n||"?").trim().split(/\s+/).slice(0,2).map(p=>p[0]||"").join("").toUpperCase()||"?";
const media=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const fmtCurto=v=>v>=1000?"R$ "+(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil":brl(v);
function toast(msg){const t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2600)}
const unOk=x=>S.un==="todas"||x.un===S.un;
const unTag=id=>{if(UMA)return "";const u=unDe(id);return '<span class="untag" style="--u:'+u.cor+'">'+esc(u.curto)+'</span>'};
const canalTag=c=>'<span class="canal" style="--c:'+(CANAL_COR[c]||"#898C8E")+'">'+esc(c)+'</span>';
const perNome=()=>({hoje:"hoje","7":"nos últimos 7 dias","30":"nos últimos 30 dias","90":"nos últimos 90 dias"})[S.periodo]||"";
const unNome=()=>UMA?"a loja":S.un==="todas"?"todas as unidades":unDe(S.un).nome;

/* ---------- cardápio, ficha técnica e custo ---------- */
const prodDe=id=>S.produtos.find(p=>p.id===id);
const insDe=id=>S.insumos.find(i=>i.id===id);
const insCusto=id=>N((insDe(id)||{}).custo);
const ehPizza=p=>!!p&&CAT_PZ.includes(p.cat);
/* toda pizza leva a base (massa, molho, lenha e caixa) e o recheio da ficha; broto leva metade do recheio; meio a meio leva metade de cada sabor */
const BASE_PZ={"":[["farinha",Math.round(MASSA_G*.62)],["fermento",3],["molho",110],["lenha",300],["caixa_g",1]],broto:[["farinha",Math.round(MASSA_B*.62)],["fermento",1.6],["molho",60],["lenha",160],["caixa_b",1]]};
const linhasDe=(p,v,m)=>{if(!p)return [];if(!ehPizza(p))return (p.ficha||[]).slice();
  const k=v==="broto"?"broto":"",q=m?prodDe(m):null;
  const doce=p.cat==="doces"&&(!q||q.cat==="doces");
  const l=BASE_PZ[k].filter(x=>!(x[0]==="molho"&&doce));
  if(q&&ehPizza(q))return l.concat((p.ficha||[]).map(([i,x])=>[i,x*.5]),(q.ficha||[]).map(([i,x])=>[i,x*.5]));
  return l.concat((p.ficha||[]).map(([i,x])=>[i,x*(k?.5:1)]))};
const custoDe=(pid,v,m)=>linhasDe(prodDe(pid),v,m).reduce((a,[i,q])=>a+insCusto(i)*N(q),0);
/* meio a meio cobra pelo sabor mais caro (regra de exemplo; algumas casas cobram a média) */
const precoDe=(p,v,canal,m)=>{if(!p)return 0;const pr=x=>N(v==="broto"?x.b:x.p)||N(x.p);let base=pr(p);const q=m?prodDe(m):null;if(q)base=Math.max(base,pr(q));return canal==="iFood"?Math.ceil(base*(1+N(p.acrIfood)/100))-.1:base};
const nomeItem=(pid,v,m)=>{const p=prodDe(pid);const n=p?p.n:pid;if(!ehPizza(p))return n;const q=m?prodDe(m):null;return (q?"½ "+n+" + ½ "+q.n:n)+" ("+(v==="broto"?"broto":"grande")+")"};
const itensTxt=o=>(o.itens||[]).map(i=>(N(i.q)>1?i.q+"× ":"")+nomeItem(i.p,i.v,i.m)).join(", ");
const variantesDe=p=>ehPizza(p)&&N(p.b)?["","broto"]:[""];
const itemKey=i=>i.p+"|"+(i.v||"")+"|"+(i.m||"");
/* quantas pizzas grandes e brotos há num mapa de itens vendidos */
function pizzasDe(itens){const o={g:0,b:0};Object.entries(itens||{}).forEach(([k,q])=>{const [pid,v]=k.split("|");if(ehPizza(prodDe(pid))){if(v==="broto")o.b+=N(q);else o.g+=N(q)}});return o}

/* ---------- números do período (histórico por dia + pedidos de hoje) ---------- */
function agreg(){
  const hj=hojeOp(),per=S.periodo==="hoje"?1:N(S.periodo)||7;
  const o={n:0,v:0,iv:0,canc:0,canal:{},itens:{},dia:{},prepS:0,prepN:0,entS:0,entN:0,hora:Array(24).fill(0)};
  const addC=(c,n,v)=>{const x=o.canal[c]=o.canal[c]||{n:0,v:0};x.n+=n;x.v+=v};
  const addD=(d,n,v)=>{const x=o.dia[d]=o.dia[d]||{n:0,v:0};x.n+=n;x.v+=v};
  S.dias.forEach(d=>{if(!unOk(d))return;const df=difDias(d.dia,hj);if(df<1||df>=per)return;
    o.n+=N(d.n);o.v+=N(d.v);o.iv+=N(d.iv);o.canc+=N(d.canc);addD(d.dia,N(d.n),N(d.v));
    Object.entries(d.canal||{}).forEach(([c,[n,v]])=>addC(c,N(n),N(v)));
    Object.entries(d.itens||{}).forEach(([k,q])=>o.itens[k]=(o.itens[k]||0)+N(q));
    o.prepS+=N(d.prep)*N(d.n);o.prepN+=N(d.n);o.entS+=N(d.ent)*N(d.entN);o.entN+=N(d.entN)});
  S.pedidos.filter(p=>unOk(p)&&diaOp(p.criadoEm)===hj).forEach(p=>{
    if(p.status==="cancelado"){o.canc++;return}
    o.n++;o.v+=N(p.total);o.iv+=N(p.subtotal)-N(p.desconto);addC(p.canal,1,N(p.total));addD(hj,1,N(p.total));o.hora[new Date(p.criadoEm).getHours()]++;
    (p.itens||[]).forEach(i=>{const k=itemKey(i);o.itens[k]=(o.itens[k]||0)+N(i.q)});
    const tp=minEntre(p.criadoEm,p.prontoEm);if(tp!=null){o.prepS+=tp;o.prepN++}
    if(p.tipo==="Delivery"&&p.entregueEm){o.entS+=minEntre(p.criadoEm,p.entregueEm);o.entN++}});
  o.cmv=Object.entries(o.itens).reduce((a,[k,q])=>{const [pid,v,m]=k.split("|");return a+custoDe(pid,v,m)*q},0);
  o.taxas=Object.entries(o.canal).reduce((a,[c,x])=>a+x.v*(TAXA[c]||0),0);
  o.ticket=o.n?o.v/o.n:0;o.prep=o.prepN?o.prepS/o.prepN:null;o.ent=o.entN?o.entS/o.entN:null;o.cmvPct=o.iv?o.cmv/o.iv:0;
  return o;
}
/* vendidos por produto (somando as versões) */
function vendidosPorProduto(ag){const m={};Object.entries(ag.itens).forEach(([k,q])=>{const [pid,,mm]=k.split("|");if(mm){m[pid]=(m[pid]||0)+q/2;m[mm]=(m[mm]||0)+q/2}else m[pid]=(m[pid]||0)+q});return m}
/* estoque: consumo médio por dia de cada insumo, pelos últimos 14 dias de vendas da unidade */
function consumoDia(un){
  const hj=hojeOp(),m={};let dias=0;
  S.dias.filter(d=>d.un===un&&difDias(d.dia,hj)>=1&&difDias(d.dia,hj)<=14).forEach(d=>{dias++;m.saco=(m.saco||0)+N(d.entN);
    Object.entries(d.itens||{}).forEach(([k,q])=>{const [pid,v,mm]=k.split("|");linhasDe(prodDe(pid),v,mm).forEach(([i,qq])=>m[i]=(m[i]||0)+N(qq)*N(q))})});
  Object.keys(m).forEach(i=>m[i]=m[i]/Math.max(dias,1));
  return m;
}
const saldoIns=(i,un)=>N((i.estoque||{})[un]);
const minIns=(i,un)=>N((i.minimo||{})[un]);
function statusIns(i,un,cons){const s=saldoIns(i,un),c=N((cons||{})[i.id]),dur=c?s/c:Infinity;
  if(s<=0)return {nivel:"bad",rot:"Acabou",dur};
  if(s<minIns(i,un)||dur<2)return {nivel:"bad",rot:"Comprar já",dur};
  if(dur<4)return {nivel:"mid",rot:"Comprar logo",dur};
  return {nivel:"good",rot:"Ok",dur}}
const fmtQtd=(q,un)=>{q=N(q);if(un==="g")return q>=1000?num1(q/1000)+" kg":int(q)+" g";if(un==="ml")return q>=1000?num1(q/1000)+" L":int(q)+" ml";return int(q)+" un"};
const fmtCustoIns=i=>i.un==="g"?brl2(N(i.custo)*1000)+"/kg":i.un==="ml"?brl2(N(i.custo)*1000)+"/L":brl2(i.custo)+"/un";

/* ---------- clientes ---------- */
const cliDe=id=>S.clientes.find(c=>c.id===id);
function segCli(c){const d=daysAgo(c.ultimo),n=N(c.pedidos);
  if(n>=5&&d>30)return "Fã sumido";if(n>=5)return "Fã";if(n>=2&&d>45)return "Sumido";if(n>=2)return "Voltou";return "Novo"}
const SEG_NIVEL={"Fã":"good","Voltou":"good","Novo":"neutral","Fã sumido":"bad","Sumido":"mid"};

/* ---------- regras de "deu bom ou ruim" ---------- */
function veredCanal(c){
  const ped=N(c.pedidos),inv=N(c.investimento);
  if(c.plataforma==="Instagram (sem anúncio)")return {nivel:"neutral",rot:"Sem custo",txt:"Post sem anúncio pago."};
  if(!ped)return {nivel:inv>0?"bad":"neutral",rot:inv>0?"Fraco":"Sem dados",txt:inv>0?"Gastou e ainda não trouxe pedido.":""};
  const cpp=inv/ped;
  if(cpp<=8)return {nivel:"good",rot:"Deu bom",txt:"Cada pedido custou "+brl2(cpp)+" de anúncio."};
  if(cpp<=15)return {nivel:"mid",rot:"Na média",txt:"Cada pedido custou "+brl2(cpp)+". Dá para melhorar."};
  return {nivel:"bad",rot:"Caro",txt:"Cada pedido custou "+brl2(cpp)+". Mais caro que a comissão do iFood."};
}
const cuponsUsos=cp=>S.pedidos.filter(p=>p.cupom===cp.codigo).length+N(cp.usosAntes);

/* ---------- navegação ---------- */
function curView(){const h=(location.hash||"").slice(1);return VIEWS.some(v=>v[0]===h)?h:"inicio"}
const pedHoje=()=>S.pedidos.filter(p=>unOk(p)&&diaOp(p.criadoEm)===hojeOp());
const pedAtivos=()=>S.pedidos.filter(p=>unOk(p)&&!["entregue","cancelado"].includes(p.status));
function renderNav(){
  const c=curView();
  const cons={};UNIDADES.forEach(u=>cons[u.id]=consumoDia(u.id));
  const badge={pedidos:pedAtivos().filter(p=>p.status==="novo").length,
    entregas:pedAtivos().filter(p=>p.status==="pronto"&&p.tipo==="Delivery").length,
    estoque:S.insumos.reduce((a,i)=>a+UNIDADES.filter(u=>unOk({un:u.id})&&statusIns(i,u.id,cons[u.id]).nivel==="bad").length,0),
    avaliacoes:S.avaliacoes.filter(a=>unOk(a)&&!a.resposta&&N(a.nota)<=3).length};
  nav.innerHTML=GRUPOS.map(([g,items])=>'<div class="grp">'+esc(g)+'</div>'+items.map(([k,l])=>'<a href="#'+k+'" class="'+(k===c?"on":"")+'"'+(k===c?' aria-current="page"':"")+'>'+svg(k)+'<span>'+esc(l)+'</span>'+(badge[k]?'<span class="badge">'+badge[k]+'</span>':"")+'</a>').join("")).join("");
  const v=VIEWS.find(x=>x[0]===c);document.getElementById("crumb").innerHTML=esc(v[2])+' / <b>'+esc(v[1])+'</b>';
}
window.addEventListener("hashchange",()=>{document.getElementById("app").classList.remove("open");renderNav();render();window.scrollTo(0,0)});
function head(eyebrow,title,sub,actions){
  return '<div class="top"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+title+'</h1>'+(sub?'<p class="sub">'+esc(sub)+'</p>':"")+'</div><div class="controls">'+(actions||"")+'</div></div>';
}
function alertas(){
  const al=[];
  pedAtivos().forEach(p=>{const m=minDesde(p.criadoEm),u=unDe(p.un).curto;
    if(p.status==="novo"&&m>ACEITE_MIN)al.push(["bad","Pedido #"+p.num+" ("+esc(p.canal)+(UMA?"":", "+u)+") esperando aceite há "+Math.round(m)+" min."+(p.canal==="iFood"?" O iFood cancela sozinho se ninguém aceitar.":""),"pedidos"]);
    if(p.status==="preparo"&&m>META_PREP+5)al.push(["mid","Pedido #"+p.num+(UMA?"":" ("+u+")")+" está no forno há "+Math.round(minDesde(p.preparoEm||p.criadoEm))+" min.","pedidos"]);
    if(p.status==="pronto"&&p.tipo==="Delivery"&&minDesde(p.prontoEm)>8)al.push(["bad","Pedido #"+p.num+(UMA?"":" ("+u+")")+" pronto há "+Math.round(minDesde(p.prontoEm))+" min esperando motoboy. A pizza está esfriando na caixa.","entregas"]);
    if(p.status==="rota"&&m>META_ENT)al.push(["mid","Pedido #"+p.num+" para "+esc(p.bairro||"")+" saiu "+esc(ago(p.saiuEm))+" e já passou de "+META_ENT+" min.","entregas"])});
  UNIDADES.filter(u=>unOk({un:u.id})).forEach(u=>{const cons=consumoDia(u.id);
    S.insumos.forEach(i=>{const st=statusIns(i,u.id,cons);if(st.nivel==="bad")al.push(["bad",esc(i.n)+(UMA?"":" na "+u.curto)+": "+(st.rot==="Acabou"?"acabou":"sobra "+fmtQtd(saldoIns(i,u.id),i.un)+(isFinite(st.dur)?", dá para uns "+num1(st.dur)+" dia"+(st.dur>=2?"s":""):""))+".","estoque"])})});
  S.produtos.forEach(p=>UNIDADES.filter(u=>unOk({un:u.id})).forEach(u=>{if((p.pausado||{})[u.id])al.push(["mid",esc(p.n)+" está pausado no cardápio"+(UMA?"":" da "+u.curto)+". Se já voltou, reative para não perder venda.","cardapio"])}));
  S.produtos.filter(p=>p.ativo!==false&&N(p.p)&&custoDe(p.id,"")/N(p.p)>.36).forEach(p=>al.push(["mid",esc(p.n)+" está com CMV de "+pct(custoDe(p.id,"")/N(p.p),0)+". Rever ficha técnica ou preço.","cardapio"]));
  S.avaliacoes.filter(a=>unOk(a)&&!a.resposta&&N(a.nota)<=3).forEach(a=>al.push(["bad","Avaliação "+a.nota+"★ de "+esc(a.cliente)+" no "+esc(a.origem)+" ("+esc(ago(a.data))+") sem resposta.","avaliacoes"]));
  S.clientes.filter(c=>unOk(c)&&segCli(c)==="Fã sumido"&&!c.chamadoEm).slice(0,3).forEach(c=>al.push(["mid",esc(c.nome)+" pedia sempre ("+int(c.pedidos)+" pedidos) e sumiu "+esc(ago(c.ultimo))+". Vale um cupom de volta.","clientes"]));
  return al;
}
function renderTop(){
  const al=alertas(),c=document.getElementById("sinoCnt");c.hidden=!al.length;c.textContent=al.length;
  document.getElementById("sinoPop").innerHTML='<div class="pop-h"><b>Avisos</b><span class="faint">'+al.length+' pendente'+(al.length===1?"":"s")+'</span></div>'+(al.length?'<ul>'+al.map(([n,t,v])=>'<li><a href="#'+v+'"><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span>'+t+'</span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:16px">Nada pendente.</p>');
  const sel=document.getElementById("periodo");
  sel.innerHTML=[["hoje","Hoje"],["7","7 dias"],["30","30 dias"],["90","90 dias"]].map(([v,l])=>'<option value="'+v+'"'+(S.periodo===v?" selected":"")+'>'+l+'</option>').join("");
  const su=document.getElementById("unidade");
  su.innerHTML=[["todas","Todas as lojas"],...UNIDADES.map(u=>[u.id,u.nome])].map(([v,l])=>'<option value="'+v+'"'+(S.un===v?" selected":"")+'>'+l+'</option>').join("");
}
function exemploBanner(extra){
  const tem=[...S.pedidos,...S.clientes,...S.avaliacoes].some(x=>x.exemplo);
  return tem?'<div class="banner"><b>Dados de exemplo.</b><span>'+(extra||"Pedidos, clientes, custos e números são ilustrativos. Endereço, WhatsApp, horário e Instagram são os reais. Sabores e preços são de exemplo até a Nonna passar o cardápio. Os exemplos saem quando iFood e WhatsApp forem conectados.")+'</span></div>':"";
}
function stateMsg(){
  if(S.dbState==="none")return '<div class="banner"><b>Sem acesso aos dados.</b><span>Entre com sua conta para ver e editar as informações do painel.</span></div>';
  if(S.dbState==="slow")return '<div class="banner"><b>Demorando para carregar.</b><span>Os dados ainda não chegaram. Confira a internet e abra a página de novo.</span></div>';
  if(S.dbState==="loading")return '<div class="banner"><b>Carregando dados…</b></div>';
  return "";
}
/* ---------- gráficos ---------- */
function barChart(items,fmt,semDestaque,cor){
  if(!items.length)return '<div class="empty">Ainda sem dados neste período.</div>';
  const W=560,H=200,pl=8,pb=26,pt=22,max=Math.max(...items.map(i=>i.v),1);
  const bw=(W-pl*2)/items.length;let s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Gráfico de barras">';
  for(let g=1;g<=3;g++){const y=pt+(H-pt-pb)*(1-g/3);s+='<line x1="'+pl+'" x2="'+(W-pl)+'" y1="'+y+'" y2="'+y+'" stroke="var(--line)" stroke-width="1"/>'}
  const mostrar=items.length<=12;
  items.forEach((it,i)=>{const h=(H-pt-pb)*(it.v/max),w=Math.min(bw*.62,64),x=pl+i*bw+(bw-w)/2,y=H-pb-h;const last=it.on||(!semDestaque&&i===items.length-1);
    s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+Math.max(h,1)+'" rx="4" fill="'+(last?"var(--lingua)":(cor||"rgba(20,17,18,.18)"))+'"/>';
    if(mostrar||last)s+='<text x="'+(x+w/2)+'" y="'+(y-6)+'" text-anchor="middle" style="font-weight:700;fill:var(--ink)">'+esc(fmt(it.v))+'</text>';
    s+='<text x="'+(x+w/2)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(it.l)+'</text>'});
  return '<div class="chart">'+s+'</svg></div>';
}
function barras(rows,fmt,cor){
  if(!rows.length)return '<div class="empty">Ainda sem dados neste período.</div>';
  const mx=Math.max(...rows.map(r=>r[1]),1);
  return '<div class="funnel">'+rows.map(([l,v,c,extra])=>'<div class="row"><span>'+esc(l)+'</span><div class="bar"><span style="width:'+(v/mx*100)+'%'+((c||cor)?';background:'+(String(c||cor).startsWith("#")?(c||cor):"var(--"+(c||cor)+")"):"")+'"></span></div><b class="num" style="text-align:right">'+esc((fmt||int)(v))+'</b></div>').join("")+'</div>';
}
function kpi(l,v,h,cls){return '<div class="kpi '+(cls||"")+'"><span class="l">'+esc(l)+'</span><span class="v">'+esc(v)+'</span><span class="h">'+esc(h)+'</span></div>'}
const thumb=(p,cls)=>p&&p.img?'<img class="'+(cls||"pthumb")+'" src="img/menu/'+esc(p.id)+'.webp" alt="" loading="lazy">':'<span class="'+(cls||"pthumb")+' ph0">'+esc(iniciais(p?p.n:"?"))+'</span>';
/* ---------- visões ---------- */
const relogio=(p)=>{if(p.status==="entregue"){const t=minEntre(p.criadoEm,p.entregueEm);const lim=p.tipo==="Delivery"?META_ENT:META_PREP+10;return '<span class="timer '+(t>lim?"bad":"good")+'" title="do pedido à entrega">em '+Math.round(t)+' min</span>'}const m=minDesde(p.criadoEm);const lim=p.status==="novo"?ACEITE_MIN:p.tipo==="Delivery"?META_ENT:META_PREP+10;const n=m>lim?"bad":m>lim*.7?"mid":"good";return '<span class="timer '+n+'">'+Math.round(m)+' min</span>'};
const tipoTxt=p=>p.tipo==="Salão"?"Salão"+(p.mesa?" · mesa "+p.mesa:""):p.tipo==="Retirada"?"Retirada no balcão":"Delivery"+(p.bairro?" · "+p.bairro:"");
const proxEtapa=p=>({novo:["preparo","Aceitar"],preparo:["pronto","Pronto"],pronto:p.tipo==="Delivery"?["rota","Saiu"]:["entregue","Entregue"],rota:["entregue","Entregou"]})[p.status];
/* fila do forno: quantas pizzas estão esperando ou assando e o prazo honesto para prometer a quem pede agora */
function pizzasPed(p){return (p.itens||[]).reduce((a,i)=>a+(ehPizza(prodDe(i.p))?N(i.q)*(i.v==="broto"?.6:1):0),0)}
function forno(){
  const at=pedAtivos();const fila=at.filter(p=>p.status==="novo"||p.status==="preparo");
  const pz=fila.reduce((a,p)=>a+pizzasPed(p),0);
  const traj=media(BAIRROS[UNIDADES[0].id].map(b=>b[2]))||15;
  const espera=media(pedHoje().filter(p=>p.saiuEm&&p.prontoEm).map(p=>minEntre(p.prontoEm,p.saiuEm)))||6;
  const min=12+Math.ceil(pz/FORNO_POR_10)*10+espera+traj;const a=Math.round(min/5)*5;
  return {fila:fila.length,pz:Math.round(pz*10)/10,prazo:[a,a+10],cheio:pz>FORNO_POR_10*1.2}}
const avisoPrazo=f=>"Oi! Recebemos seu pedido aqui na Pizzaria Da Nonna. Ele chega em "+f.prazo[0]+" a "+f.prazo[1]+" minutos. Qualquer coisa é só chamar. 🍕";
function cardPedido(p,compacto){
  const nx=proxEtapa(p);
  return '<div class="card ped" data-ped="'+esc(p.id)+'" title="Toque para ver a comanda">'
   +'<div class="meta"><b class="pnum">#'+esc(p.num)+'</b>'+relogio(p)+'</div>'
   +'<div class="meta" style="justify-content:flex-start">'+canalTag(p.canal)+(S.un==="todas"?unTag(p.un):"")+'</div>'
   +'<span class="t">'+esc(p.cliente||"Cliente")+'</span>'
   +'<span class="carro">'+esc(tipoTxt(p))+'</span>'
   +(compacto?"":'<span class="itens">'+esc(itensTxt(p))+'</span>')
   +(p.obs?'<span class="obs">'+esc(p.obs)+'</span>':"")
   +'<div class="meta"><b class="num">'+brl2(p.total)+'</b><span class="faint">'+esc(p.pagamento||"")+'</span></div>'
   +(p.status==="rota"&&p.motoboy?'<span class="faint">com '+esc(p.motoboy)+'</span>':"")
   +(nx?'<button class="btn sm pri" data-act="avancar" data-id="'+esc(p.id)+'">'+nx[1]+'</button>':"")+'</div>';
}
function vInicio(){
  const ag=agreg(),al=alertas(),at=pedAtivos();
  const hh=new Date().getHours();
  const canais=CANAIS.map(c=>[c,(ag.canal[c]||{}).v||0,CANAL_COR[c]]).filter(x=>x[1]);
  const vend=vendidosPorProduto(ag);
  const top=Object.entries(vend).filter(([k])=>!["bebidas","bordas"].includes((prodDe(k)||{}).cat)).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const hj=hojeOp();
  const porDia=S.periodo==="hoje"?(()=>{const o={};const sv=S.periodo;S.periodo="7";const a=agreg();S.periodo=sv;return a.dia})():ag.dia;
  const diasK=Object.keys(porDia).sort().slice(-14);
  const horas=[11,12,13,14,15,16,17,18,19,20,21,22,23,0];const fo=forno();
  const ph=pedHoje().filter(p=>p.status!=="cancelado");const hcnt={};ph.forEach(p=>{const h=new Date(p.criadoEm).getHours();hcnt[h]=(hcnt[h]||0)+1});
  const fila=ETAPAS.slice(0,4).map(([k,l])=>[l,at.filter(p=>p.status===k).length]);
  const atrasados=at.filter(p=>minDesde(p.criadoEm)>(p.status==="novo"?ACEITE_MIN:p.tipo==="Delivery"?META_ENT:META_PREP+10));
  const unRows=UNIDADES.map(u=>{const sv=S.un;S.un=u.id;const a=agreg();S.un=sv;return [u,a]});
  return head("Visão geral",(hh>=5&&hh<12?"Bom dia":hh>=12&&hh<18?"Boa tarde":"Boa noite")+", "+esc(LOJA.curto),"O que está no forno agora, quanto entrou, quanto ficou com os aplicativos e o que precisa de atenção na "+esc(LOJA.nome)+".")
   +stateMsg()+heroInicio()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Pedidos",int(ag.n),ag.canc?int(ag.canc)+" cancelado"+(ag.canc>1?"s":"")+" "+perNome():"nenhum cancelado "+perNome())
   +kpi("Ticket médio",brl2(ag.ticket),"por pedido, com taxa de entrega")
   +kpi("Forno médio",fmtMin(ag.prep),"da entrada à pizza pronta · meta "+META_PREP+" min")
   +kpi("Entrega média",fmtMin(ag.ent),"do pedido à porta · meta "+META_ENT+" min")
   +kpi("CMV",pct(ag.cmvPct,1),"custo dos ingredientes sobre a venda · alvo até "+pct(CMV_META,0))
   +kpi("Faturado",brl(ag.v),brl(ag.taxas)+" ficaram em comissões e taxas","accent")
   +'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Agora no forno</h2><a class="btn sm" href="#pedidos">Abrir pedidos</a></div><p class="prazo"><span>Prazo para prometer agora</span><b class="num">'+fo.prazo[0]+' a '+fo.prazo[1]+' min</b><span class="faint">'+num1(fo.pz).replace(",0","")+' pizza'+(fo.pz===1?"":"s")+' na fila</span></p>'
   +'<div class="fila">'+fila.map(([l,n])=>'<div><b class="num">'+n+'</b><span>'+esc(l)+'</span></div>').join("")+'</div>'
   +(at.length?'<ul class="agora">'+at.slice().sort((a,b)=>String(a.criadoEm).localeCompare(String(b.criadoEm))).slice(0,6).map(p=>'<li><b class="num">#'+esc(p.num)+'</b>'+canalTag(p.canal)+'<span class="nm">'+esc(p.cliente||"")+' · '+esc((ETAPAS.find(e=>e[0]===p.status)||["",""])[1])+'</span>'+relogio(p)+'</li>').join("")+'</ul>':"")
   +(atrasados.length?'<p class="atraso"><b>'+atrasados.length+' atrasado'+(atrasados.length>1?"s":"")+':</b> '+atrasados.slice(0,4).map(p=>'#'+esc(p.num)+' ('+Math.round(minDesde(p.criadoEm))+' min)').join(", ")+'</p>':'<p class="faint">'+(at.length?"Nenhum pedido passou do tempo.":"Nenhum pedido em andamento agora.")+'</p>')
   +'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Precisa de atenção</h2><p>'+al.length+(al.length===1?" item":" itens")+'</p></div>'
   +(al.length?'<ul class="alerts">'+al.slice(0,6).map(([n,t,v])=>'<li><i style="background:var(--'+(n==="bad"?"bad":"mid")+')"></i><span><a href="#'+v+'">'+t+'</a></span></li>').join("")+'</ul>':'<div class="empty">Tudo em dia.</div>')
   +'</section></div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Vendas por canal</h2><p>'+perNome()+'</p></div>'+barras(canais,brl)
   +'<p class="faint">'+(ag.canal.iFood?"O iFood trouxe "+pct((ag.canal.iFood.n||0)/Math.max(ag.n,1),0)+" dos pedidos e levou uns "+brl(ag.canal.iFood.v*TAXA.iFood)+" de comissão. Cada cliente que passa a pedir pelo cardápio próprio deixa essa parte na casa.":"")+'</p></section>'
   +(!UMA&&S.un==="todas"?'<section class="panel"><div class="panel-h"><h2>Por unidade</h2><p>'+perNome()+'</p></div><div class="tablewrap"><table><thead><tr><th>Unidade</th><th class="r">Pedidos</th><th class="r">Faturado</th><th class="r">Ticket</th><th class="r">Preparo</th><th class="r">CMV</th></tr></thead><tbody>'
     +unRows.map(([u,a])=>'<tr><td>'+unTag(u.id)+'</td><td class="r">'+int(a.n)+'</td><td class="r">'+brl(a.v)+'</td><td class="r">'+brl2(a.ticket)+'</td><td class="r">'+fmtMin(a.prep)+'</td><td class="r">'+pct(a.cmvPct,1)+'</td></tr>').join("")+'</tbody></table></div></section>'
    :painelPrevisao())
   +'</div><div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Mais vendidos</h2><p>'+perNome()+'</p></div>'
   +(top.length?'<ul class="tops">'+top.map(([pid,q],i)=>{const p=prodDe(pid);return '<li><span class="pos">'+(i+1)+'</span>'+thumb(p)+'<span class="nm"><b>'+esc(p?p.n:pid)+'</b><span class="faint">'+(p?pct(custoDe(pid,"")/N(p.p),0)+" de CMV":"")+'</span></span><b class="num">'+int(q)+'</b></li>'}).join("")+'</ul>':'<div class="empty">Sem vendas no período.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Faturado por dia</h2><p>'+(S.periodo==="hoje"?"últimos 7 dias":"no período")+'</p></div>'+barChart(diasK.map(k=>({l:diaNome(k),v:porDia[k].v,on:k===hj})),fmtCurto,true)+'</section>'
   +'</div>';
}

function vPedidos(){
  const hoje=pedHoje(),at=pedAtivos();
  const filt=p=>S.pedVer==="todos"||(S.pedVer==="delivery"?p.tipo==="Delivery":p.tipo!=="Delivery");
  const cols=ETAPAS.map(([k,l])=>{let it=(k==="entregue"?hoje.filter(p=>p.status==="entregue").sort((a,b)=>String(b.entregueEm).localeCompare(String(a.entregueEm))):at.filter(p=>p.status===k).sort((a,b)=>String(a.criadoEm).localeCompare(String(b.criadoEm)))).filter(filt);return {k,l,tot:it.length,it:k==="entregue"?it.slice(0,5):it}});
  const feitos=hoje.filter(p=>p.prontoEm);const prep=media(feitos.map(p=>minEntre(p.criadoEm,p.prontoEm)));
  const noPrazo=feitos.filter(p=>minEntre(p.criadoEm,p.prontoEm)<=META_PREP).length;
  const canc=hoje.filter(p=>p.status==="cancelado");
  const atras=at.filter(p=>minDesde(p.criadoEm)>(p.status==="novo"?ACEITE_MIN:p.tipo==="Delivery"?META_ENT:META_PREP+10)).length;
  const fo=forno();const pzHoje=hoje.filter(p=>p.status!=="cancelado").reduce((a,p)=>{(p.itens||[]).forEach(i=>{if(ehPizza(prodDe(i.p))){if(i.v==="broto")a.b+=N(i.q);else a.g+=N(i.q);if(i.m)a.mm+=N(i.q)}});return a},{g:0,b:0,mm:0});
  return head("Pedidos e forno","Todos os pedidos numa tela só","iFood, WhatsApp, telefone e cardápio próprio no mesmo quadro, com o relógio de cada pedido. Toque no botão do cartão para passar de etapa ou no cartão para ver a comanda.",'<button class="btn pri" data-act="novoPedido">Lançar pedido</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Na fila agora",int(at.length),int(at.filter(p=>p.status==="novo").length)+" esperando aceite")+kpi("Atrasados",int(atras),"passaram do tempo da etapa")+kpi("Forno médio hoje",fmtMin(prep),feitos.length?pct(noPrazo/feitos.length,0)+" dentro de "+META_PREP+" min":"meta "+META_PREP+" min")+kpi("Cancelados hoje",int(canc.length),canc.length?brl(canc.reduce((a,p)=>a+N(p.total),0))+" que não entraram":"nenhum")+kpi("Pedidos hoje",int(hoje.filter(p=>p.status!=="cancelado").length),brl(hoje.filter(p=>p.status!=="cancelado").reduce((a,p)=>a+N(p.total),0))+" faturados","accent")+'</div>'
   +'<section class="panel fornop'+(fo.cheio?" cheio":"")+'"><div class="fornop-g"><div><span class="eyebrow">Forno agora</span><b class="big num">'+num1(fo.pz).replace(",0","")+'</b><span class="faint">pizza'+(fo.pz===1?"":"s")+' esperando ou assando em '+fo.fila+' pedido'+(fo.fila===1?"":"s")+'</span></div>'
   +'<div><span class="eyebrow">Prometa para quem pede agora</span><b class="big num">'+fo.prazo[0]+'–'+fo.prazo[1]+' min</b><span class="faint">'+(fo.cheio?"Forno cheio: avise o prazo antes de aceitar, é o que evita a nota baixa por atraso.":"Fila tranquila. O prazo já soma forno, espera do motoboy e trajeto.")+'</span></div>'
   +'<div><span class="eyebrow">Pizzas hoje</span><b class="big num">'+int(pzHoje.g+pzHoje.b)+'</b><span class="faint">'+int(pzHoje.g)+' grandes, '+int(pzHoje.b)+' brotos, '+int(pzHoje.mm)+' meio a meio</span></div></div>'
   +'<div class="fornop-a"><button class="btn sm" data-act="copiarPedido" data-msg="'+esc(avisoPrazo(fo))+'" data-ok="Aviso copiado. Cole no WhatsApp do cliente.">Copiar aviso de prazo</button><span class="faint">O forno e a bancada fazem umas '+FORNO_POR_10+' pizzas a cada 10 min no pico (número de exemplo, medir com o pizzaiolo).</span></div></section>'
   +'<div class="chips-filter">'+[["todos","Todos"],["delivery","Delivery"],["balcao","Retirada"]].map(([v,l])=>'<button data-act="pedVer" data-v="'+v+'" class="'+(S.pedVer===v?"on":"")+'">'+l+'</button>').join("")+'</div>'
   +'<div class="board">'+cols.map(c=>'<div class="col" data-col="'+c.k+'"><div class="col-h"><b>'+esc(c.l)+' · '+c.tot+'</b><span>'+(c.k==="entregue"?"últimos":"")+'</span></div>'
     +(c.it.length?c.it.map(p=>cardPedido(p,c.k==="entregue")).join(""):'<p class="faint" style="padding:4px">Vazio</p>')+'</div>').join("")+'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Cancelados hoje</h2><p>'+canc.length+'</p></div>'+(canc.length?'<ul class="wlist">'+canc.map(p=>'<li><span><b>#'+esc(p.num)+'</b> '+esc(p.cliente||"")+' · '+canalTag(p.canal)+'<br><span class="faint">'+esc(p.motivo||"sem motivo anotado")+' · '+esc(hora(p.criadoEm))+'</span></span><b class="num">'+brl2(p.total)+'</b></li>').join("")+'</ul>':'<div class="empty">Nenhum cancelamento hoje.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Tempo por etapa</h2><p>pedidos de hoje</p></div>'
   +barras([["Até aceitar",media(hoje.filter(p=>p.preparoEm).map(p=>minEntre(p.criadoEm,p.preparoEm)))||0],["No forno",media(feitos.filter(p=>p.preparoEm).map(p=>minEntre(p.preparoEm,p.prontoEm)))||0],["Esperando motoboy",media(hoje.filter(p=>p.saiuEm&&p.prontoEm).map(p=>minEntre(p.prontoEm,p.saiuEm)))||0],["No caminho",media(hoje.filter(p=>p.saiuEm&&p.entregueEm).map(p=>minEntre(p.saiuEm,p.entregueEm)))||0]],v=>fmtMin(v),"petrol")
   +'<p class="faint">Pizza pronta parada na caixa esfria e amolece. Se o tempo esperando motoboy passar de 8 min, falta entregador no pico de sexta e sábado.</p></section></div>';
}

function vEntregas(){
  const casa=p=>p.canal!=="iFood"||p.entregaPropria!==false;
  const hoje=pedHoje().filter(p=>p.tipo==="Delivery"&&p.status!=="cancelado"&&casa(p));
  const prontos=pedAtivos().filter(p=>p.tipo==="Delivery"&&p.status==="pronto"&&casa(p));
  const rota=pedAtivos().filter(p=>p.status==="rota"&&casa(p));
  const ent=hoje.filter(p=>p.entregueEm);const tm=media(ent.map(p=>minEntre(p.criadoEm,p.entregueEm)));
  const proprio=hoje.filter(p=>p.canal!=="iFood"||p.entregaPropria);
  const taxaCob=hoje.reduce((a,p)=>a+N(p.taxaEntrega),0);
  const motos=S.motoboys.filter(unOk);
  const pagar=m=>{const e=hoje.filter(p=>p.motoboy===m.nome&&(p.saiuEm)).length;return N(m.diaria)+e*N(m.porEntrega)};
  const custoMot=motos.reduce((a,m)=>a+pagar(m),0);
  const bairros=UNIDADES.filter(u=>unOk({un:u.id})).flatMap(u=>BAIRROS[u.id].map(([b,tx,mi])=>{const ps=hoje.filter(p=>p.un===u.id&&p.bairro===b);const e=ps.filter(p=>p.entregueEm);return {u,b,tx,mi,n:ps.length,t:media(e.map(p=>minEntre(p.saiuEm||p.criadoEm,p.entregueEm)))}})).sort((a,b)=>b.n-a.n);
  const linha=p=>'<li class="entrega"><div><b>#'+esc(p.num)+' · '+esc(p.cliente||"")+'</b> '+canalTag(p.canal)+(S.un==="todas"?unTag(p.un):"")+'<br><span class="faint">'+esc(p.bairro||"")+(p.endereco?" · "+esc(p.endereco):"")+' · '+(p.status==="pronto"?"pronto há "+Math.round(minDesde(p.prontoEm))+" min":"saiu "+esc(ago(p.saiuEm))+(p.motoboy?" com "+esc(p.motoboy):""))+'</span></div>'
    +'<div class="acts">'+relogio(p)+(p.status==="pronto"?'<select data-act="motoboyPed" data-id="'+esc(p.id)+'" aria-label="Motoboy"><option value="">Motoboy…</option>'+S.motoboys.filter(m=>m.un===p.un).map(m=>'<option'+(m.nome===p.motoboy?" selected":"")+'>'+esc(m.nome)+'</option>').join("")+'</select>':"")+'<button class="btn sm pri" data-act="avancar" data-id="'+esc(p.id)+'">'+(p.status==="pronto"?"Saiu":"Entregou")+'</button></div></li>';
  return head("Entregas e motoboys","Do balcão até a porta","Quem está esperando motoboy, quem está na rua, quanto tempo leva cada bairro de Diadema e quanto pagar a cada entregador no fim da noite. Atraso é a reclamação nº 1 das avaliações.",'<button class="btn" data-act="novoMotoboy">Cadastrar motoboy</button>')
   +stateMsg()+exemploBanner("Motoboys, bairros, tempos e valores são de exemplo. As taxas de entrega por bairro precisam ser conferidas com a Nonna.")
   +'<div class="kpis">'+kpi("Esperando motoboy",int(prontos.length),prontos.length?"o mais antigo há "+Math.round(Math.max(...prontos.map(p=>minDesde(p.prontoEm))))+" min":"ninguém parado")+kpi("Na rua agora",int(rota.length),int(motos.filter(m=>rota.some(p=>p.motoboy===m.nome)).length)+" motoboys rodando")+kpi("Entrega média hoje",fmtMin(tm),ent.length?pct(ent.filter(p=>minEntre(p.criadoEm,p.entregueEm)<=META_ENT).length/ent.length,0)+" dentro de "+META_ENT+" min":"meta "+META_ENT+" min")+kpi("Taxa de entrega cobrada",brl(taxaCob),"hoje, "+int(proprio.length)+" entregas com motoboy da casa")+kpi("A pagar aos motoboys",brl(custoMot),"diária mais valor por entrega, hoje","accent")+'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Saindo agora</h2><p>'+(prontos.length+rota.length)+' pedido'+(prontos.length+rota.length===1?"":"s")+'</p></div>'+(prontos.length+rota.length?'<ul class="entregas">'+prontos.concat(rota).map(linha).join("")+'</ul>':'<div class="empty">Nenhuma entrega na rua agora.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Motoboys hoje</h2><p>fechamento da noite</p></div>'
   +(motos.length?'<div class="tablewrap"><table><thead><tr><th>Motoboy</th><th class="r">Entregas</th><th class="r">Na rua</th><th class="r">Tempo médio</th><th class="r">A pagar</th></tr></thead><tbody>'+motos.map(m=>{const ps=hoje.filter(p=>p.motoboy===m.nome);const e=ps.filter(p=>p.entregueEm);return '<tr><td><b>'+esc(m.nome)+'</b><div class="faint">'+esc(m.tipo)+(S.un==="todas"?" · "+esc(unDe(m.un).curto):"")+'</div></td><td class="r">'+int(ps.filter(p=>p.saiuEm).length)+'</td><td class="r">'+int(ps.filter(p=>p.status==="rota").length)+'</td><td class="r">'+fmtMin(media(e.map(p=>minEntre(p.saiuEm,p.entregueEm))))+'</td><td class="r"><b>'+brl(pagar(m))+'</b><div class="faint">'+brl(m.diaria)+' + '+brl2(m.porEntrega)+'/entrega</div></td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">Nenhum motoboy cadastrado.</div>')
   +'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Bairros atendidos</h2><p>taxa cobrada, tempo esperado e o real de hoje</p></div><div class="tablewrap"><table><thead><tr><th>Bairro</th><th class="r">Taxa</th><th class="r">Tempo de moto</th><th class="r">Pedidos hoje</th><th class="r">Trajeto real hoje</th></tr></thead><tbody>'
   +bairros.map(x=>'<tr><td><b>'+esc(x.b)+'</b>'+(S.un==="todas"?" "+unTag(x.u.id):"")+'</td><td class="r">'+brl2(x.tx)+'</td><td class="r">'+x.mi+' min</td><td class="r">'+int(x.n)+'</td><td class="r">'+(x.t!=null?'<span class="'+(x.t>x.mi*1.5?"txt-bad":"")+'">'+fmtMin(x.t)+'</span>':"—")+'</td></tr>').join("")+'</tbody></table></div>'
   +'<p class="faint">Pedido do iFood com entrega do iFood não aparece aqui: quem leva é o entregador do app. Juntar dois pedidos do mesmo bairro na mesma saída economiza motoboy no pico, desde que a primeira pizza não espere mais de 5 min.</p></section>';
}

function engClasse(mg,q,mgMed,qMed){return q>=qMed?(mg>=mgMed?"estrela":"burro"):(mg>=mgMed?"enigma":"cao")}
const ENG={estrela:["Estrelas","Vende muito e sobra bem. Manter, não mexer na receita.","good"],burro:["Burros de carga","Vende muito, mas sobra pouco. Rever ficha ou subir um pouco o preço.","mid"],enigma:["Quebra-cabeças","Sobra bem, mas vende pouco. Melhorar a foto, a descrição ou pôr em destaque.","neutral"],cao:["Para repensar","Vende pouco e sobra pouco. Refazer ou tirar do cardápio.","bad"]};
function vCardapio(){
  const ag=agreg(),vend=vendidosPorProduto(ag);
  const ps=S.produtos.filter(p=>p.ativo!==false);
  const cats=["Todos",...MENU.map(c=>c.n)];
  const linhas=ps.map(p=>{const c=custoDe(p.id,""),pr=N(p.p),pi=precoDe(p,"","iFood");return {p,c,pr,pi,cb:N(p.b)?custoDe(p.id,"broto"):0,cmv:pr?c/pr:0,mg:pr-c,mgI:pi*(1-TAXA.iFood)-c,q:vend[p.id]||0,cat:(MENU.find(m=>m.items.some(i=>i.id===p.id))||{}).n||""}});
  const comVenda=linhas.filter(l=>!["bebidas","bordas"].includes(l.p.cat));
  const qMed=media(comVenda.map(l=>l.q))||0,mgMed=media(comVenda.map(l=>l.mg))||0;
  comVenda.forEach(l=>l.eng=engClasse(l.mg,l.q,mgMed,qMed));
  const totQ=comVenda.reduce((a,l)=>a+l.q,0);
  const cmvMed=totQ?comVenda.reduce((a,l)=>a+l.cmv*l.q,0)/totQ:media(comVenda.map(l=>l.cmv));
  const pizzas=comVenda.filter(l=>ehPizza(l.p));
  const pausados=S.produtos.filter(p=>Object.values(p.pausado||{}).some(Boolean));
  const lista=linhas.filter(l=>S.cardFiltro==="Todos"||l.cat===S.cardFiltro);
  /* combinações de meio a meio mais pedidas */
  const mm={};let mmTot=0,pzTot=0;Object.entries(ag.itens).forEach(([k,q])=>{const [pid,v,m]=k.split("|");if(!ehPizza(prodDe(pid)))return;pzTot+=q;if(!m)return;mmTot+=q;const par=[pid,m].map(x=>(prodDe(x)||{}).n||x).sort().join(" + ");mm[par]=(mm[par]||0)+q});
  const mmTop=Object.entries(mm).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const pg=pizzasDe(ag.itens);
  return head("Cardápio e CMV","Quanto sobra em cada pizza","Cada sabor com a ficha técnica: quanto custa montar a grande e a broto (massa, molho, recheio, lenha e caixa), quanto sobra na loja e quanto sobra no iFood depois da comissão. Toque em “Ficha” para ajustar gramagem e preço.",'')
   +stateMsg()+exemploBanner("Os sabores vêm das listagens da Nonna em Diadema e das fotos do Instagram (fotos reais da casa). Preços, gramagens, custos dos insumos e o acréscimo no iFood são de exemplo até a Nonna passar o cardápio e as notas de compra.")
   +'<div class="kpis">'+kpi("Itens no cardápio",int(ps.length),int(pausados.length)+" pausado"+(pausados.length===1?"":"s")+" agora")+kpi("CMV do que vendeu",pct(cmvMed,1),"ponderado pelas vendas, alvo até "+pct(CMV_META,0))+kpi("Pizzas vendidas",int(pg.g+pg.b),int(pg.b)+" brotos "+perNome())+kpi("Meio a meio",pzTot?pct(mmTot/pzTot,0):"—","das pizzas vendidas "+perNome())+kpi("Sobra média por pizza",brl2(media(pizzas.map(l=>l.mg))),"grande, preço da loja menos insumos","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Engenharia de cardápio</h2><p>'+perNome()+' · vendas × quanto sobra</p></div><div class="eng">'
   +Object.keys(ENG).map(k=>{const it=comVenda.filter(l=>l.eng===k).sort((a,b)=>b.q-a.q);return '<div class="eng-q '+k+'"><div class="eng-h"><span class="chip '+ENG[k][2]+'">'+ENG[k][0]+' · '+it.length+'</span></div><p class="faint">'+ENG[k][1]+'</p><div class="eng-l">'+it.slice(0,6).map(l=>'<span>'+esc(l.p.n)+'</span>').join("")+(it.length>6?'<span class="faint">+'+(it.length-6)+'</span>':"")+'</div></div>'}).join("")
   +'</div></section>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Meio a meio mais pedido</h2><p>'+perNome()+'</p></div>'+barras(mmTop,int)+'<p class="faint">Meio a meio cobra o sabor mais caro e gasta metade de cada recheio, então sobra um pouco mais que a inteira. Combinação campeã é candidata a virar sabor fixo ou combo.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Grande ou broto</h2><p>quanto sobra em cada tamanho</p></div><div class="tablewrap"><table><thead><tr><th>Sabor</th><th class="r">Grande sobra</th><th class="r">Broto sobra</th></tr></thead><tbody>'
   +pizzas.slice().sort((a,b)=>b.q-a.q).slice(0,6).map(l=>'<tr><td><b>'+esc(l.p.n)+'</b></td><td class="r">'+brl2(l.mg)+'<div class="faint">'+pct(l.cmv,0)+' de CMV</div></td><td class="r">'+brl2(N(l.p.b)-l.cb)+'<div class="faint">'+pct(N(l.p.b)?l.cb/N(l.p.b):0,0)+' de CMV</div></td></tr>').join("")+'</tbody></table></div><p class="faint">A broto usa metade do recheio, mas a massa, a lenha e a caixa pesam mais no custo. Por isso o CMV dela costuma ser maior.</p></section></div>'
   +'<div class="chips-filter">'+cats.map(c=>'<button data-act="cardFiltro" data-v="'+esc(c)+'" class="'+(S.cardFiltro===c?"on":"")+'">'+esc(c)+'</button>').join("")+'</div>'
   +'<section class="panel"><div class="tablewrap"><table class="tcard"><thead><tr><th>Item</th><th class="r">Loja</th><th class="r">iFood</th><th class="r">Custo</th><th class="r">CMV</th><th class="r">Sobra loja</th><th class="r">Sobra iFood</th><th class="r">Vendidos</th><th>Ações</th></tr></thead><tbody>'
   +lista.map(l=>{const n=l.cmv>.35?"bad":l.cmv>CMV_META?"mid":"good";const pz=l.p.pausado||{};return '<tr><td><div class="mini">'+thumb(l.p)+'<span><b>'+esc(l.p.n)+'</b><br><span class="faint">'+esc(l.cat)+(l.eng?' · '+esc(ENG[l.eng][0].replace(/s( |$)/g,"$1").replace("Para repensar","Repensar")):"")+'</span></span></div></td>'
     +'<td class="r">'+brl2(l.pr)+(N(l.p.b)?'<div class="faint">broto '+brl2(l.p.b)+'</div>':"")+'</td><td class="r">'+brl2(l.pi)+'</td><td class="r">'+brl2(l.c)+'</td><td class="r"><span class="chip '+n+'">'+pct(l.cmv,0)+'</span></td><td class="r">'+brl2(l.mg)+'</td><td class="r">'+brl2(l.mgI)+'</td><td class="r">'+int(l.q)+'</td>'
     +'<td><div class="tacts"><button class="btn sm" data-act="ficha" data-id="'+esc(l.p.id)+'">Ficha</button>'+UNIDADES.map(u=>'<button class="btn sm tog '+(pz[u.id]?"off":"on")+'" data-act="pausar" data-id="'+esc(l.p.id)+'" data-un="'+u.id+'" aria-pressed="'+(pz[u.id]?"true":"false")+'" title="'+(pz[u.id]?"Pausado":"No ar")+'. Toque para '+(pz[u.id]?"reativar":"pausar")+'">'+(UMA?(pz[u.id]?"Pausado":"No ar"):esc(u.curto)+(pz[u.id]?" pausado":""))+'</button>').join("")+'</div></td></tr>'}).join("")
   +'</tbody></table></div><p class="faint">Preço e custo da pizza grande (8 fatias); o broto (4 fatias) aparece embaixo do preço. Toda pizza leva a base: '+MASSA_G+' g de massa, molho, lenha do forno e a caixa. Borda recheada entra como item à parte.</p></section>';
}

function vEstoque(){
  const un=S.un==="todas"?S.estUn:S.un;const u=unDe(un);
  const cons=consumoDia(un);
  const ins=S.insumos.slice().sort((a,b)=>{const o={bad:0,mid:1,good:2};return o[statusIns(a,un,cons).nivel]-o[statusIns(b,un,cons).nivel]||a.n.localeCompare(b.n)});
  const comprar=ins.filter(i=>statusIns(i,un,cons).nivel!=="good");
  const sugerido=i=>{const q=Math.max(0,N(cons[i.id])*7+minIns(i,un)-saldoIns(i,un));const e=N(i.emb)||1;return Math.ceil(q/e)*e};
  const forn={};comprar.forEach(i=>{(forn[i.forn||"Outros"]=forn[i.forn||"Outros"]||[]).push(i)});
  const valor=S.insumos.reduce((a,i)=>a+saldoIns(i,un)*N(i.custo),0);
  const per=S.periodo==="hoje"?1:N(S.periodo);
  const movs=S.movs.filter(m=>m.un===un&&daysAgo(m.data)<=per).sort((a,b)=>String(b.data).localeCompare(String(a.data)));
  const perdas=movs.filter(m=>m.tipo==="Perda").reduce((a,m)=>a+N(m.valor),0);
  const compras=movs.filter(m=>m.tipo==="Compra").reduce((a,m)=>a+N(m.valor),0);
  /* massa do dia: média do mesmo dia da semana nas últimas 4 semanas, mais 10% de folga */
  const hj=hojeOp(),[hy,hm,hd]=hj.split("-").map(Number),dowH=new Date(hy,hm-1,hd).getDay();
  const mesmos=S.dias.filter(d=>d.un===un&&difDias(d.dia,hj)>=1&&difDias(d.dia,hj)<=28&&difDias(d.dia,hj)%7===0).map(d=>pizzasDe(d.itens));
  const prevG=Math.ceil((media(mesmos.map(x=>x.g))||0)*1.1),prevB=Math.ceil((media(mesmos.map(x=>x.b))||0)*1.1);
  const vHoje=(()=>{const o={};pedHoje().filter(p=>p.status!=="cancelado"&&p.un===un).forEach(p=>(p.itens||[]).forEach(i=>{const k=itemKey(i);o[k]=(o[k]||0)+N(i.q)}));return pizzasDe(o)})();
  const farinhaKg=(prevG*MASSA_G+prevB*MASSA_B)*.62/1000;
  const sobraMassa=S.movs.filter(m=>m.un===un&&m.motivo==="Massa que sobrou"&&daysAgo(m.data)<=30).reduce((a,m)=>a+N(m.valor),0);
  return head("Massa, estoque e compras","A massa de hoje e o que pedir","A previsão de massa sai do movimento do mesmo dia da semana. O estoque baixa sozinho a cada pizza vendida, pela ficha técnica, e a lista de compras sai pronta por fornecedor.",(!UMA&&S.un==="todas"?'<div class="seg">'+UNIDADES.map(x=>'<button data-act="estUn" data-v="'+x.id+'" class="'+(un===x.id?"on":"")+'">'+esc(x.nome)+'</button>').join("")+'</div>':"")+'<button class="btn pri" data-act="entradaIns">Lançar compra</button>')
   +stateMsg()+exemploBanner("Insumos, saldos, consumo e fornecedores são de exemplo. Com as notas de compra e uma contagem inicial, o painel passa a mostrar o estoque real da Nonna.")
   +'<section class="panel massa"><div class="panel-h"><h2>Massa do dia · '+esc(SEMANA[dowH])+'</h2><p>média das últimas 4 '+esc(["domingos","segundas","terças","quartas","quintas","sextas","sábados"][dowH])+' + 10% de folga</p></div>'
   +'<div class="massa-g"><div><span class="eyebrow">Abrir discos grandes</span><b class="big num">'+int(prevG)+'</b><span class="faint">'+MASSA_G+' g cada · já saíram '+int(vHoje.g)+'</span></div><div><span class="eyebrow">Abrir discos broto</span><b class="big num">'+int(prevB)+'</b><span class="faint">'+MASSA_B+' g cada · já saíram '+int(vHoje.b)+'</span></div><div><span class="eyebrow">Farinha para a massa</span><b class="big num">'+num1(farinhaKg)+' kg</b><span class="faint">com '+int(Math.round(farinhaKg*1000*.019))+' g de fermento</span></div><div><span class="eyebrow">Massa jogada fora</span><b class="big num">'+brl(sobraMassa)+'</b><span class="faint">nos últimos 30 dias</span></div></div>'
   +'<p class="faint">Bolear até as 16h para a massa descansar antes das 18h. Se sobrar muito disco no fim da noite, baixe a folga; se faltar no sábado, suba.</p></section>'

   +'<div class="kpis">'+kpi("Para comprar",int(comprar.length),int(comprar.filter(i=>statusIns(i,un,cons).nivel==="bad").length)+" com urgência")+kpi("Valor em estoque",brl(valor),"pelo custo de compra")+kpi("Compras",brl(compras),perNome())+kpi("Perdas",brl(perdas),perNome()+(compras?", "+pct(perdas/compras,1)+" das compras":""))+kpi("Mussarela",fmtQtd(saldoIns(insDe("mussarela")||{},un),"g"),"dá para "+num1(saldoIns(insDe("mussarela")||{},un)/Math.max(N(cons.mussarela),1))+" dias de venda","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Lista de compras</h2><p>para uma semana de venda, por fornecedor</p></div>'
   +(Object.keys(forn).length?'<div class="forns">'+Object.entries(forn).map(([f,its])=>{const msg="Olá! Pedido da Pizzaria Da Nonna ("+u.end+"):\n"+its.map(i=>"- "+i.n+": "+fmtQtd(sugerido(i),i.un)).join("\n")+"\nPode entregar amanhã até as 15h?";      return '<div class="forn"><div class="panel-h"><b>'+esc(f)+'</b><span class="faint">'+its.length+' ite'+(its.length===1?"m":"ns")+' · '+brl(its.reduce((a,i)=>a+sugerido(i)*N(i.custo),0))+'</span></div><ul class="wlist">'+its.map(i=>'<li><span>'+esc(i.n)+'<br><span class="faint">tem '+fmtQtd(saldoIns(i,un),i.un)+'</span></span><b class="num">'+fmtQtd(sugerido(i),i.un)+'</b></li>').join("")+'</ul>'+'<button class="btn sm" data-act="copiarPedido" data-msg="'+esc(msg)+'">Copiar pedido</button></div>'}).join("")+'</div>':'<div class="empty">Nada abaixo do mínimo.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Insumos</h2><p>'+esc(u.nome)+' · consumo pela média dos últimos 14 dias</p></div><div class="tablewrap"><table><thead><tr><th>Insumo</th><th class="r">Tem</th><th class="r">Mínimo</th><th class="r">Sai por dia</th><th class="r">Dá para</th><th>Situação</th><th>Ações</th></tr></thead><tbody>'
   +ins.map(i=>{const st=statusIns(i,un,cons);return '<tr><td><b>'+esc(i.n)+'</b><div class="faint">'+esc(fmtCustoIns(i))+' · '+esc(i.forn||"")+'</div></td><td class="r">'+fmtQtd(saldoIns(i,un),i.un)+'</td><td class="r">'+fmtQtd(minIns(i,un),i.un)+'</td><td class="r">'+(cons[i.id]?fmtQtd(cons[i.id],i.un):"—")+'</td><td class="r">'+(isFinite(st.dur)?num1(st.dur)+" dias":"—")+'</td><td><span class="chip '+st.nivel+'">'+st.rot+'</span></td><td><div class="tacts"><button class="btn sm" data-act="contagem" data-id="'+esc(i.id)+'">Contagem</button><button class="btn sm" data-act="perda" data-id="'+esc(i.id)+'">Perda</button></div></td></tr>'}).join("")
   +'</tbody></table></div></section>'
   +'<section class="panel"><div class="panel-h"><h2>Compras, perdas e contagens</h2><p>'+perNome()+'</p></div>'+(movs.length?'<ul class="wlist">'+movs.slice(0,12).map(m=>{const i=insDe(m.ins)||{n:m.ins,un:"un"};return '<li><span><span class="tag'+(m.tipo==="Perda"?" bad":"")+'">'+esc(m.tipo)+'</span> <b>'+esc(i.n)+'</b> · '+fmtQtd(m.qtd,i.un)+'<br><span class="faint">'+esc(dt(m.data))+(m.motivo?" · "+esc(m.motivo):"")+'</span></span><b class="num">'+(m.valor?brl2(m.valor):"")+'</b></li>'}).join("")+'</ul>':'<div class="empty">Nada lançado no período.</div>')+'</section>';
}

function selos(c){const s=N(c.selos)%FIDELIDADE;return '<span class="selos" aria-label="'+s+' de '+FIDELIDADE+' selos">'+Array.from({length:FIDELIDADE},(_,i)=>'<i class="'+(i<s?"u":"")+'"></i>').join("")+'</span>'}
function vClientes(){
  const per=S.periodo==="hoje"?1:N(S.periodo);
  const cs=S.clientes.filter(unOk);
  const ativos=cs.filter(c=>daysAgo(c.ultimo)<=per);
  const novos=cs.filter(c=>daysAgo(c.primeiro)<=per);
  const volt=ativos.filter(c=>N(c.pedidos)>=2);
  const fas=cs.filter(c=>N(c.pedidos)>=5);const fsum=cs.filter(c=>segCli(c)==="Fã sumido");
  const segs=["Todos","Fã","Voltou","Novo","Fã sumido","Sumido"];
  const cont=k=>k==="Todos"?cs.length:cs.filter(c=>segCli(c)===k).length;
  let lista=cs.slice().sort((a,b)=>String(b.ultimo).localeCompare(String(a.ultimo)));
  if(S.cliFiltro!=="Todos")lista=lista.filter(c=>segCli(c)===S.cliFiltro);
  const premio=cs.filter(c=>N(c.selos)>=FIDELIDADE);
  const msgDe=c=>{const s=segCli(c),f=(prodDe(c.fav)||{}).n||"sua pizza";
    if(s==="Fã sumido"||s==="Sumido")return "Oi, "+primeiro(c.nome)+"! Aqui é da Pizzaria Da Nonna. Faz tempo que você não pede e a "+f+" tá com saudade. Pra voltar, use o cupom VOLTA15 aqui no WhatsApp: 15% off no próximo pedido, até domingo. 🍕";
    if(N(c.selos)>=FIDELIDADE)return "Oi, "+primeiro(c.nome)+"! Você completou "+FIDELIDADE+" selos na Pizzaria Da Nonna: a próxima pizza grande tradicional é por nossa conta. É só pedir aqui no WhatsApp e avisar. 🍕";
    if(s==="Novo")return "Oi, "+primeiro(c.nome)+"! Obrigada pelo primeiro pedido na Pizzaria Da Nonna. Pedindo direto aqui no WhatsApp você junta selos: a cada "+FIDELIDADE+" pedidos, uma pizza grande grátis. 🍕";
    return "Oi, "+primeiro(c.nome)+"! Obrigada por pedir de novo na Da Nonna. Você já tem "+(N(c.selos)%FIDELIDADE)+" de "+FIDELIDADE+" selos para a pizza grátis. 🍕"};
  return head("Clientes e fidelidade","Quem pede e quem sumiu","Cada cliente do WhatsApp, do telefone e do cardápio próprio, com quantas vezes pediu, o sabor favorito e os selos da fidelidade. Quem pedia sempre e parou recebe um cupom para voltar.",'<button class="btn pri" data-act="novoCliente">Cadastrar cliente</button>')
   +stateMsg()+exemploBanner("Clientes, pedidos e selos são de exemplo. A regra da fidelidade ("+FIDELIDADE+" pedidos = 1 pizza grande tradicional) é uma sugestão para a Nonna aprovar.")
   +'<div class="kpis">'+kpi("Pediram no período",int(ativos.length),int(novos.length)+" pela primeira vez")+kpi("Voltaram",ativos.length?pct(volt.length/ativos.length,0):"—","dos clientes do período já tinham pedido antes")+kpi("Fãs",int(fas.length),"5 pedidos ou mais")+kpi("Fãs sumidos",int(fsum.length),"pediam sempre e pararam há 30 dias")+kpi("Prêmio para resgatar",int(premio.length),"completaram "+FIDELIDADE+" selos","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Cliente do iFood é do iFood</h2></div><p class="muted">O iFood não passa o telefone de quem pede, e cada pedido leva '+pct(TAXA.iFood,1)+'. O caminho é trazer esse cliente para o WhatsApp: um adesivo na tampa da caixa com o QR code e o cupom <b>PRIMEIRAPIZZA</b>. A partir daí ele entra nesta lista e começa a juntar selos.</p>'
   +barras(CANAIS.map(k=>[k,cs.filter(c=>c.canal===k).length,CANAL_COR[k]]))+'<p class="faint">Por onde cada cliente pede mais vezes.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Sabor favorito dos fãs</h2><p>quem pediu 5 vezes ou mais</p></div>'+barras(Object.entries(fas.reduce((m,c)=>{const n=(prodDe(c.fav)||{}).n||"?";m[n]=(m[n]||0)+1;return m},{})).sort((a,b)=>b[1]-a[1]).slice(0,6))+'</section></div>'
   +'<div class="chips-filter">'+segs.map(f=>'<button data-act="cliFiltro" data-v="'+esc(f)+'" class="'+(S.cliFiltro===f?"on":"")+'">'+esc(f)+' · '+cont(f)+'</button>').join("")+'</div>'
   +(lista.length?'<div class="leadlist">'+lista.slice(0,30).map(c=>{const s=segCli(c);return '<article class="lead"><div><div class="who"><b>'+esc(c.nome)+'</b><span class="chip '+SEG_NIVEL[s]+'">'+esc(s)+'</span>'+(S.un==="todas"?unTag(c.un):"")+canalTag(c.canal)+'</div>'
      +'<div class="ficha" style="margin:8px 0 6px"><span>'+int(c.pedidos)+' pedido'+(N(c.pedidos)===1?"":"s")+'</span><span>'+brl(c.gasto)+' no total</span><span>ticket '+brl2(N(c.gasto)/Math.max(N(c.pedidos),1))+'</span><span>gosta de '+esc((prodDe(c.fav)||{}).n||"—")+'</span>'+(c.bairro?'<span>'+esc(c.bairro)+'</span>':"")+'</div>'
      +'<div class="faint">último pedido '+esc(ago(c.ultimo))+(c.aniver?' · aniversário '+esc(c.aniver):"")+(c.chamadoEm?' · chamado '+esc(ago(c.chamadoEm)):"")+'</div>'
      +(c.canal!=="iFood"?'<div class="fid">'+selos(c)+'<span class="faint">'+(N(c.selos)>=FIDELIDADE?"prêmio liberado":(N(c.selos)%FIDELIDADE)+" de "+FIDELIDADE+" selos")+'</span></div>':"")+'</div>'
      +'<div class="acts">'+(c.tel?'<a class="btn sm wa" target="_blank" rel="noopener" href="'+esc(waLink(c.tel,msgDe(c)))+'" data-act="chamouCli" data-id="'+esc(c.id)+'">WhatsApp</a>':'<span class="faint">sem telefone (iFood)</span>')+(N(c.selos)>=FIDELIDADE?'<button class="btn sm pri" data-act="resgatar" data-id="'+esc(c.id)+'">Resgatou</button>':"")+'<button class="btn sm" data-act="editarCli" data-id="'+esc(c.id)+'">Editar</button></div></article>'}).join("")+'</div>'+(lista.length>30?'<p class="faint">Mostrando 30 de '+lista.length+'. Use a busca no topo para achar alguém.</p>':""):'<div class="empty">Ninguém neste grupo.</div>');
}

function vCupons(){
  const cps=S.cupons.slice().sort((a,b)=>(b.ativo?1:0)-(a.ativo?1:0)||N(b.vendas)-N(a.vendas));
  const ativos=cps.filter(c=>c.ativo&&!(c.validade&&daysAgo(c.validade)>0));
  const usos=cps.reduce((a,c)=>a+cuponsUsos(c),0),desc=cps.reduce((a,c)=>a+N(c.descontoDado),0),vend=cps.reduce((a,c)=>a+N(c.vendas),0);
  return head("Cupons e promoções","Cupom que dá retorno","Cada cupom com quantas vezes foi usado, quanto de desconto saiu e quanto vendeu. Cupom bom traz cliente novo ou faz o sumido voltar, não dá desconto para quem já ia pedir.",'<button class="btn pri" data-act="novoCupom">Criar cupom</button>')
   +stateMsg()+exemploBanner("Cupons e números são de exemplo. As promoções de verdade da Nonna entram aqui quando o WhatsApp e o iFood forem conectados.")
   +'<div class="kpis">'+kpi("Cupons no ar",int(ativos.length),int(cps.length-ativos.length)+" pausados ou vencidos")+kpi("Usos",int(usos),"desde a criação")+kpi("Desconto dado",brl(desc),"somando todos os cupons")+kpi("Vendas com cupom",brl(vend),"pedidos que usaram cupom")+kpi("Retorno",desc?(vend/desc).toLocaleString("pt-BR",{maximumFractionDigits:1})+"x":"—","cada R$ 1 de desconto virou isso em venda","accent")+'</div>'
   +'<section class="panel"><div class="tablewrap"><table><thead><tr><th>Cupom</th><th>Para quê</th><th class="r">Usos</th><th class="r">Desconto dado</th><th class="r">Vendas</th><th class="r">Clientes novos</th><th>Situação</th><th></th></tr></thead><tbody>'
   +cps.map(c=>{const venc=c.validade&&daysAgo(c.validade)>0;const st=!c.ativo?["neutral","Pausado"]:venc?["neutral","Venceu"]:["good","No ar"];const r=N(c.descontoDado)?N(c.vendas)/N(c.descontoDado):0;
     return '<tr><td><b class="cod">'+esc(c.codigo)+'</b><div class="faint">'+esc(c.regra)+'</div></td><td>'+esc(c.objetivo)+'<div class="faint">'+esc(c.canal)+(c.validade?" · até "+esc(dt(c.validade)):"")+'</div></td><td class="r">'+int(cuponsUsos(c))+'</td><td class="r">'+brl(c.descontoDado)+'</td><td class="r">'+brl(c.vendas)+(r?'<div class="faint">'+r.toLocaleString("pt-BR",{maximumFractionDigits:1})+'x</div>':"")+'</td><td class="r">'+int(c.novos)+'</td><td><span class="chip '+st[0]+'">'+st[1]+'</span></td><td><div class="tacts"><button class="btn sm" data-act="editarCupom" data-id="'+esc(c.id)+'">Editar</button><button class="btn sm" data-act="toggleCupom" data-id="'+esc(c.id)+'">'+(c.ativo?"Pausar":"Ativar")+'</button></div></td></tr>'}).join("")
   +'</tbody></table></div><p class="faint">Cupom do iFood (pago pela loja) também entra aqui para comparar: ele vende, mas soma desconto com comissão.</p></section>';
}

const estrelas=n=>'<span class="stars" aria-label="'+n+' de 5">'+"★★★★★".slice(0,n)+'<i>'+"★★★★★".slice(n)+'</i></span>';
function vAvaliacoes(){
  const per=S.periodo==="hoje"?1:N(S.periodo);
  const av=S.avaliacoes.filter(unOk).sort((a,b)=>String(b.data).localeCompare(String(a.data)));
  const noPer=av.filter(a=>daysAgo(a.data)<=Math.max(per,30));
  const med=arr=>arr.length?media(arr.map(a=>N(a.nota))):null;
  const ruins=noPer.filter(a=>N(a.nota)<=3);
  const mot={};ruins.forEach(a=>(a.motivos||[]).forEach(m=>mot[m]=(mot[m]||0)+1));
  const filtros=["Sem resposta","Ruins","Todas"];
  let lista=av;if(S.avFiltro==="Sem resposta")lista=av.filter(a=>!a.resposta);if(S.avFiltro==="Ruins")lista=av.filter(a=>N(a.nota)<=3);
  return head("Avaliações","O que estão falando","As notas do iFood e do Google num lugar só. Responder rápido, com nome e sem desculpa pronta, segura a nota e o cliente.")
   +stateMsg()+exemploBanner("Avaliações de exemplo. Com o iFood e o Perfil da Empresa no Google conectados, as reais caem aqui sozinhas.")
   +'<div class="kpis">'+kpi("Nota média",med(noPer)!=null?num1(med(noPer))+" ★":"—",noPer.length+" avaliações nos últimos "+Math.max(per,30)+" dias")+kpi("iFood",med(noPer.filter(a=>a.origem==="iFood"))!=null?num1(med(noPer.filter(a=>a.origem==="iFood")))+" ★":"—","nota dos pedidos do app")+kpi("Google",med(noPer.filter(a=>a.origem==="Google"))!=null?num1(med(noPer.filter(a=>a.origem==="Google")))+" ★":"—","real hoje: "+num1(LOJA.google[0])+" ★ em "+int(LOJA.google[1])+" avaliações")+kpi("Sem resposta",int(av.filter(a=>!a.resposta).length),int(av.filter(a=>!a.resposta&&N(a.nota)<=3).length)+" delas são de 1 a 3 estrelas")+kpi("Reclamação nº 1",Object.keys(mot).length?Object.entries(mot).sort((a,b)=>b[1]-a[1])[0][0]:"—",Object.keys(mot).length?Object.entries(mot).sort((a,b)=>b[1]-a[1])[0][1]+" das notas baixas":"sem notas baixas","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Por que a nota caiu</h2><p>motivos nas avaliações de 1 a 3 estrelas</p></div>'+barras(Object.entries(mot).sort((a,b)=>b[1]-a[1]),null,"bad")+'<p class="faint">“Chegou fria” e “atraso” quase sempre vêm da fila do forno no pico e do tempo parado esperando motoboy. Veja em Pedidos e forno e em Entregas.</p></section>'
   +'<section class="panel gnota"><div class="panel-h"><h2>A nota no Google hoje</h2><p>dado real, 06/12/2026</p></div><div class="gnota-v"><b class="big num">'+num1(LOJA.google[0])+' ★</b><span class="faint">'+int(LOJA.google[1])+' avaliações no Maps</span></div>'
   +'<ul class="wlist"><li><span>Responder todas as notas baixas em até 24 h, com nome e solução</span></li><li><span>Avisar o prazo real antes de aceitar no pico (veja Pedidos e forno)</span></li><li><span>Pedir avaliação no WhatsApp a quem elogiou, no dia seguinte</span></li><li><span>Conferir meio a meio e observação na comanda antes de fechar a caixa</span></li></ul><p class="faint">Quem procura pizzaria em Diadema no Maps vê essa nota antes de tudo. Cada avaliação de 5 estrelas nova puxa a média para cima.</p></section></div>'
   +'<div class="chips-filter">'+filtros.map(f=>'<button data-act="avFiltro" data-v="'+esc(f)+'" class="'+(S.avFiltro===f?"on":"")+'">'+esc(f)+'</button>').join("")+'</div>'
   +(lista.length?'<div class="leadlist">'+lista.slice(0,20).map(a=>'<article class="lead aval"><div><div class="who"><b>'+esc(a.cliente)+'</b>'+estrelas(N(a.nota))+'<span class="tag">'+esc(a.origem)+'</span>'+(S.un==="todas"?unTag(a.un):"")+'</div>'
      +'<p class="txt">'+esc(a.texto)+'</p><div class="faint">'+esc(ago(a.data))+(a.pedido?' · pedido '+esc(a.pedido):"")+((a.motivos||[]).length?' · '+a.motivos.map(esc).join(", "):"")+'</div>'
      +(a.resposta?'<div class="ia"><b>Resposta:</b> '+esc(a.resposta)+'</div>':"")+'</div>'
      +'<div class="acts">'+(a.resposta?'<span class="chip good">Respondida</span>':'<button class="btn sm pri" data-act="responder" data-id="'+esc(a.id)+'">Responder</button>')+'</div></article>').join("")+'</div>':'<div class="empty">Nada aqui. Tudo respondido.</div>');
}

function vMarketing(){
  const ag=agreg();
  const camp=S.campanhas.filter(c=>{const k=c.mes;const lim=S.periodo==="90"?3:1;return daysAgo(k+"-28")<=lim*31+31}).sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const pagas=camp.filter(c=>c.plataforma!=="Instagram (sem anúncio)");
  const inv=pagas.reduce((a,c)=>a+N(c.investimento),0),pedA=pagas.reduce((a,c)=>a+N(c.pedidos),0),fatA=pagas.reduce((a,c)=>a+N(c.vendas),0);
  const linhas=CANAIS.map(c=>{const x=ag.canal[c]||{n:0,v:0};return {c,n:x.n,v:x.v,t:x.v*(TAXA[c]||0)}}).filter(x=>x.n);
  const ifd=ag.canal.iFood||{n:0,v:0};const migr=ifd.v*.2*(TAXA.iFood-TAXA["Cardápio próprio"]);
  const invMes={};S.campanhas.filter(c=>c.plataforma!=="Instagram (sem anúncio)").forEach(c=>invMes[c.mes]=(invMes[c.mes]||0)+N(c.investimento));
  return head("Canais e anúncios","Quanto fica na casa","Cada canal com o que vendeu e o que levou de comissão, e os anúncios com quanto custou cada pedido. O objetivo é depender menos do iFood sem perder pedido.",'<button class="btn pri" data-act="novaCampanha">Lançar números</button>')
   +stateMsg()+exemploBanner("Comissões, campanhas e números são de exemplo até o iFood, o WhatsApp e o Meta serem conectados.")
   +'<div class="kpis">'+kpi("Faturado",brl(ag.v),perNome())+kpi("Comissões e taxas",brl(ag.taxas),ag.v?pct(ag.taxas/ag.v,1)+" do faturado":"—")+kpi("Pedidos no iFood",ag.n?pct(ifd.n/ag.n,0):"—",brl(ifd.v*TAXA.iFood)+" de comissão")+kpi("Investido em anúncio",brl(inv),pedA?brl2(inv/pedA)+" por pedido":"no mês")+kpi("Se 20% do iFood viesse direto",brl(migr),"ficaria na casa "+perNome(),"accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Resultado por canal</h2><p>'+perNome()+'</p></div><div class="tablewrap"><table><thead><tr><th>Canal</th><th class="r">Pedidos</th><th class="r">Faturado</th><th class="r">Ticket</th><th class="r">Comissão e taxas</th><th class="r">Fica na casa</th></tr></thead><tbody>'
   +linhas.sort((a,b)=>b.v-a.v).map(x=>'<tr><td>'+canalTag(x.c)+'<div class="faint">'+esc(TAXA_TXT[x.c]||"")+'</div></td><td class="r">'+int(x.n)+'</td><td class="r">'+brl(x.v)+'</td><td class="r">'+brl2(x.v/Math.max(x.n,1))+'</td><td class="r">'+brl(x.t)+'</td><td class="r"><b>'+brl(x.v-x.t)+'</b></td></tr>').join("")
   +'</tbody></table></div></section>'
   +'<section class="panel"><div class="panel-h"><h2>Campanhas</h2><p>Bom: pedido até R$ 8 de anúncio · Na média: até R$ 15</p></div>'
   +(camp.length?'<div class="tablewrap"><table><thead><tr><th>Campanha</th><th>Mês</th><th class="r">Investido</th><th class="r">Alcance</th><th class="r">Cliques</th><th class="r">Pedidos</th><th class="r">Vendas</th><th>Resultado</th></tr></thead><tbody>'
    +camp.map(c=>{const v=veredCanal(c);return '<tr><td><b>'+esc(c.nome)+'</b><div class="faint">'+esc(c.plataforma)+(c.un?" · "+esc(unDe(c.un).curto):"")+'</div></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+brl(c.investimento)+'</td><td class="r">'+int(c.alcance)+'</td><td class="r">'+int(c.cliques)+'</td><td class="r">'+int(c.pedidos)+'</td><td class="r">'+brl(c.vendas)+'</td><td><span class="chip '+v.nivel+'">'+esc(v.rot)+'</span><div class="faint" style="margin-top:4px;max-width:28ch">'+esc(v.txt)+'</div></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhuma campanha neste período.</div>')+'</section>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Investimento por mês</h2><p>anúncios pagos</p></div>'+barChart(Object.keys(invMes).sort().slice(-6).map(k=>({l:mesNome(k),v:invMes[k]})),brl)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Para tirar pedido do iFood</h2></div><ul class="wlist"><li><span>Adesivo na tampa da caixa com QR code do WhatsApp e cupom PRIMEIRAPIZZA</span></li><li><span>Link do WhatsApp fixo na bio e nos stories, com o cardápio no catálogo</span></li><li><span>Anúncio no Meta para 4 km do Centro de Diadema, das 18h às 23h</span></li><li><span>Fidelidade só fora do iFood: '+FIDELIDADE+' pedidos, 1 pizza grande</span></li><li><span>Marmita no almoço para quem trabalha no Centro: cliente de todo dia</span></li></ul></section></div>';
}

function vInstagram(){
  const ig=S.instagram.slice().sort((a,b)=>String(a.mes).localeCompare(String(b.mes)));
  const u=ig[ig.length-1]||{},p=ig[ig.length-2]||{};
  const cresc=p.seguidores?N(u.seguidores)-N(p.seguidores):0;
  const org=S.campanhas.filter(c=>c.plataforma==="Instagram (sem anúncio)").sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const IDEIAS=[["Queijo puxando","A fatia saindo da Da Nonna em câmera lenta. É o vídeo que mais vende pizza."],["Forno a lenha aceso","A lenha estalando e a pizza entrando na pá. Mostra o que o iFood não mostra."],["Desde 2003","Foto antiga da casa ao lado de uma de hoje. Tradição de bairro gera comentário."],["Meio a meio do mês","A combinação mais pedida do mês, com enquete nos stories para a próxima."],["Marmita do dia","Stories às 10h30 com a marmita do dia e o link do WhatsApp."],["Bastidor da massa","O pizzaiolo boleando a massa às 16h. Mostra cuidado e frescor."],["Cliente da casa","Repost de quem marcou a Nonna, com o cupom VOLTA15 para quem sumiu."],["Sexta da pizza","Contagem regressiva às 17h30 de sexta: forno aceso, pedido pelo WhatsApp."]];
  return head("Instagram",esc(LOJA.ig),"Crescimento do perfil e o que os posts trouxeram de pedido. Vídeo de queijo puxando e de forno a lenha é o que mais vende pizza.")
   +stateMsg()+exemploBanner("O número de seguidores de hoje ("+int(LOJA.seguidores)+") é o real de 06/12. Alcance, cliques e pedidos por post são de exemplo até o Instagram ser conectado.")
   +'<div class="kpis">'+kpi("Seguidores",int(u.seguidores),(cresc>=0?"+":"")+int(cresc)+" no último mês")+kpi("Alcance no mês",int(u.alcance),"contas que viram algum post")+kpi("Cliques no link",int(u.cliques),"para o WhatsApp da bio")+kpi("Posts no mês",int(u.posts),"meta sugerida: 3 reels por semana")+kpi("Pedidos vindos do perfil",int(u.pedidos),"pelo link da bio e stories","accent")+'</div>'
   +postsReais()
   +'<section class="panel"><div class="panel-h"><h2>Ideias de post que vendem pizza</h2><p>para a Nonna gravar no celular</p></div><div class="ideias">'+IDEIAS.map(([t,d],i)=>'<div class="ideia"><span class="n">'+(i+1)+'</span><span><b>'+esc(t)+'</b>'+esc(d)+'</span></div>').join("")+'</div></section>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Seguidores</h2><p>ao fim de cada mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.seguidores)})),v=>v>=1000?(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:2})+" mil":int(v))+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Pedidos vindos do perfil</h2><p>por mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.pedidos)})),int)+'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Posts que trouxeram pedido</h2></div>'+(org.length?'<div class="tablewrap"><table><thead><tr><th>Post</th><th>Mês</th><th class="r">Alcance</th><th class="r">Pedidos</th></tr></thead><tbody>'+org.map(c=>'<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+int(c.alcance)+'</td><td class="r">'+int(c.pedidos)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Sem posts lançados.</div>')+'</section>';
}

function vEquipe(){
  const pessoas=[["Dono(a) da Nonna","Dono(a)","Administrador","Vê e edita tudo, inclusive custos, CMV e faturamento"],["Atendimento","WhatsApp e telefone","Pedidos","Lança e acompanha pedidos e clientes, avisa o prazo. Não vê custo nem faturamento"],["Pizzaiolo","Bancada e forno","Tela do forno","Só a fila de pizzas, as comandas e a massa do dia"],["Cozinha do almoço","Marmitas","Tela da cozinha","Só os pedidos de marmita"],["Motoboys","Entrega","Entregas","Os pedidos que vão levar e o endereço"],["Hector Oliveira","Marketing e tecnologia","Agência","Anúncios, Instagram, cupons, avaliações e integrações"]];
  return head("Loja e equipe","Uma casa, um painel","A loja do Centro de Diadema, com quem acessa o quê. Cada pessoa vê só o que precisa para o trabalho dela.")
   +'<div class="unis">'+UNIDADES.map(u=>'<section class="panel uni" style="--u:'+u.cor+'"><div class="panel-h"><h2>'+esc(LOJA.nome)+'</h2><span class="chip neutral">Delivery e retirada · desde '+LOJA.desde+'</span></div><ul class="wlist"><li><span>Endereço</span><b>'+esc(u.end)+'</b></li><li><span>WhatsApp e telefone</span><b>'+esc(u.tel)+'</b></li><li><span>Horário</span><b>'+esc(u.horario)+'</b></li><li><span>Bairros atendidos</span><b>'+BAIRROS[u.id].length+'</b></li><li><span>Motoboys</span><b>'+S.motoboys.filter(m=>m.un===u.id).length+'</b></li><li><span>Instagram</span><b>'+esc(LOJA.ig)+'</b></li></ul></section>').join("")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Quem acessa o quê</h2><p>perfis sugeridos</p></div><div class="tablewrap"><table><thead><tr><th>Pessoa</th><th>Função</th><th>Perfil</th><th>Pode</th></tr></thead><tbody>'
   +pessoas.map(([n,f,p,o])=>'<tr><td><div style="display:flex;align-items:center;gap:10px"><span class="avi">'+esc(iniciais(n))+'</span><b>'+esc(n)+'</b></div></td><td>'+esc(f)+'</td><td><span class="tag">'+esc(p)+'</span></td><td class="muted">'+esc(o)+'</td></tr>').join("")
   +'</tbody></table></div><p class="faint">A tela do forno pode ficar num tablet ao lado da bancada, só com a fila de pizzas. Peça ao Hector para criar os acessos.</p></section>';
}
function vConexoes(){
  const c=(nome,status,nivel,oque,precisa)=>'<section class="panel"><div class="panel-h"><h2>'+nome+'</h2><span class="chip '+nivel+'">'+status+'</span></div><p class="muted">'+oque+'</p><div><b style="font-size:.84rem">O que falta:</b><ul>'+precisa.map(p=>'<li>'+p+'</li>').join("")+'</ul></div></section>';
  return head("Integrações","De onde vêm os dados","Cada conexão abaixo troca os exemplos pelos números de verdade.")
   +'<section class="panel"><div class="panel-h"><h2>Caminho de um pedido</h2></div><div class="flow"><span class="n">iFood, WhatsApp, telefone ou cardápio</span><span class="a">→</span><span class="n">Aceito, prazo avisado</span><span class="a">→</span><span class="n">No forno</span><span class="a">→</span><span class="n">Pronto</span><span class="a">→</span><span class="n">Motoboy</span><span class="a">→</span><span class="n">Entregue</span><span class="a">→</span><span class="n">Avaliação e selo</span></div><p class="faint">Cada pizza vendida baixa a massa, o molho, o recheio, a lenha e a caixa pela ficha técnica. O cliente do WhatsApp ganha selo; o do iFood recebe o adesivo com cupom para pedir direto da próxima vez.</p></section>'
   +'<div class="conn">'
   +c("iFood","Aguardando acesso","neutral","Os pedidos do iFood caem no quadro sozinhos, com aceite, pronto e despacho daqui. Traz também a nota e as avaliações.",["Acesso ao Portal do Parceiro da loja “Pizzaria da Nonna, Forno a Lenha, Centro”","Ligar por um integrador homologado do iFood"])
   +c("WhatsApp","Em montagem","mid","Atendente que responde na hora, manda o cardápio, avisa o prazo e o “saiu para entrega” e pede avaliação no dia seguinte. Os pedidos entram direto no quadro.",["Ligar o número (11) 94796-8886 (WhatsApp Business)","Aprovar as mensagens automáticas"])
   +c("Cardápio digital próprio","A combinar","neutral","Link de pedido com fotos, meio a meio e borda, sem comissão. Pode ser o site novo da Nonna ou um cardápio digital ligado ao painel.",["Cardápio oficial com preços e fotos","Escolher onde o cliente vai pedir"])
   +c("Impressora e tela do forno","Pronto para ligar","mid","Comanda impressa ao aceitar o pedido, com o meio a meio em destaque, e a fila numa tela ao lado da bancada.",["Modelo da impressora térmica","Um tablet ou TV na cozinha"])
   +c("Caixa, Pix e nota fiscal","Aguardando","neutral","Fechamento do caixa por forma de pagamento e NFC-e de cada pedido.",["Qual maquininha e qual sistema fiscal a Nonna usa hoje"])
   +c("Google (Perfil da Empresa)","Aguardando acesso","neutral","Nota e avaliações do Maps (hoje "+num1(LOJA.google[0])+" ★ em "+int(LOJA.google[1])+"), com resposta direto daqui.",["Hector como administrador do perfil"])
   +c("Meta Ads e Instagram","Aguardando acesso","neutral","Investimento, alcance e cliques de cada campanha e os números do "+esc(LOJA.ig)+".",["Hector como parceiro no Gerenciador de Negócios"])
   +'</div>';
}
/* ---------- v2: telas novas de pizzaria (tela do forno, caixa do dia, robô do WhatsApp) e peças da visão geral ---------- */
const CHAMA='<svg class="chama" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21c-4 0-6.5-2.7-6.5-6.2 0-3.6 2.6-5.3 3.4-8.8 1.7 1.4 2.4 3 2.4 4.6 1-.8 1.6-2 1.7-3.6 2.6 2 4.5 4.6 4.5 7.8 0 3.5-2.5 6.2-5.5 6.2z"/><path d="M12 21c-1.6 0-2.7-1.1-2.7-2.6 0-1.6 1.3-2.4 1.8-4 1 .8 1.4 1.6 1.5 2.5.5-.4.8-1 .9-1.8 1.1.9 1.8 2.1 1.8 3.4 0 1.4-1.2 2.5-3.3 2.5z"/></svg>';
/* horário real (Google, 06/12/2026): pizzas dom a qui 18h às 23h15, sex e sáb até meia-noite; almoço de marmitas a confirmar (sex e sáb abre 10h30) */
function aberto(){
  const d=new Date(),dw=d.getDay(),m=d.getHours()*60+d.getMinutes();
  const fecha=dw===5||dw===6?24*60:23*60+15;
  if(m>=18*60&&m<fecha)return {on:true,txt:"Aberto · fecha às "+(fecha===1440?"meia-noite":"23h15")};
  if((dw===5||dw===6)&&m>=10*60+30&&m<15*60)return {on:true,txt:"Aberto no almoço · marmitas"};
  return {on:false,txt:"Fechado · abre às "+(m<18*60?"18h":"18h de amanhã")}}
const placa=()=>{const a=aberto();return '<span class="placa '+(a.on?"on":"off")+'"><i></i>'+esc(a.txt)+'</span>'};
function heroInicio(){
  const ph=pedHoje().filter(p=>p.status!=="cancelado"),f=forno(),a=aberto();
  const pz=ph.reduce((s,p)=>s+(p.itens||[]).reduce((t,i)=>t+(ehPizza(prodDe(i.p))?N(i.q):0),0),0);
  return '<section class="hero-n"><div class="txt">'+placa()
   +'<div class="neon">'+(a.on?'Forno tá <em>ON</em>':'Forno <em>descansando</em>')+' '+CHAMA+'</div>'
   +'<div class="stats"><span><b>'+int(ph.length)+'</b> pedidos hoje</span><span><b>'+int(pz)+'</b> pizzas</span><span><b>'+brl(ph.reduce((s,p)=>s+N(p.total),0))+'</b> faturado</span><span>prazo agora <b>'+f.prazo[0]+'–'+f.prazo[1]+' min</b></span></div></div>'
   +'<div class="ph"><img src="img/poster-queijo.webp" alt="Pizza de muçarela com tomate da Nonna" loading="lazy"></div></section>';
}
/* previsão da noite: média do mesmo dia da semana nas últimas 4 semanas, espalhada pelas horas de movimento */
function previsao(){
  const hj=hojeOp(),[y,m,d]=hj.split("-").map(Number),dw=new Date(y,m-1,d).getDay();
  const mesmos=S.dias.filter(x=>difDias(x.dia,hj)>=1&&difDias(x.dia,hj)<=28&&difDias(x.dia,hj)%7===0);
  const tot=media(mesmos.map(x=>N(x.n)))||0;
  const alm=dw===0?0:(dw===3||dw===6?30:22),noite=48*[1.35,.7,.75,.85,.9,1.45,1.55][dw];
  const fA=alm/(alm+noite);
  const horas=[];const add=(H,share)=>{const sw=H.reduce((a,h)=>a+h[1],0);H.forEach(([h,w])=>horas.push({h,prev:tot*share*w/sw}))};
  if(alm)add(HORAS_ALM,fA);add(HORAS_NOITE.concat(dw===5||dw===6?[[0,2]]:[]),1-fA);
  const real={};pedHoje().filter(p=>p.status!=="cancelado").forEach(p=>{const h=new Date(p.criadoEm).getHours();real[h]=(real[h]||0)+1});
  horas.forEach(x=>x.real=real[x.h]||0);
  const pico=horas.reduce((a,x)=>x.prev>a.prev?x:a,{prev:0,h:20});
  const motos=Math.max(1,Math.ceil(pico.prev*.88/2.5));
  return {tot:Math.round(tot),horas,pico,motos,dw};
}
function barChart2(items){
  if(!items.length)return '<div class="empty">Sem previsão para hoje.</div>';
  const W=560,H=200,pl=8,pb=26,pt=20,max=Math.max(...items.map(i=>Math.max(i.a,i.b)),1),bw=(W-pl*2)/items.length;
  let s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Previsto e real por hora">';
  for(let g=1;g<=3;g++){const y=pt+(H-pt-pb)*(1-g/3);s+='<line x1="'+pl+'" x2="'+(W-pl)+'" y1="'+y+'" y2="'+y+'" stroke="var(--line)"/>'}
  items.forEach((it,i)=>{const w=Math.min(bw*.34,26),x=pl+i*bw+bw/2;const ha=(H-pt-pb)*it.a/max,hb=(H-pt-pb)*it.b/max;
    s+='<rect x="'+(x-w-1)+'" y="'+(H-pb-ha)+'" width="'+w+'" height="'+Math.max(ha,1)+'" rx="3" fill="rgba(20,17,18,.16)" stroke="#141112" stroke-width="1.2"/>';
    s+='<rect x="'+(x+1)+'" y="'+(H-pb-hb)+'" width="'+w+'" height="'+Math.max(hb,1)+'" rx="3" fill="'+(it.on?"var(--lingua)":"var(--mostarda)")+'" stroke="#141112" stroke-width="1.2"/>';
    s+='<text x="'+x+'" y="'+(H-pb-Math.max(ha,hb)-6)+'" text-anchor="middle" style="font-weight:700;fill:var(--ink)">'+Math.round(it.a)+'</text>';
    s+='<text x="'+x+'" y="'+(H-8)+'" text-anchor="middle">'+esc(it.l)+'</text>'});
  return '<div class="chart">'+s+'</svg></div>';
}
function painelPrevisao(){
  const pv=previsao(),hh=new Date().getHours();
  return '<section class="panel"><div class="panel-h"><h2>Previsão de hoje</h2><p>'+int(pv.tot)+' pedidos esperados · média de 4 '+esc(["domingos","segundas","terças","quartas","quintas","sextas","sábados"][pv.dw])+'</p></div>'
   +'<div class="prev-leg"><span><i style="background:rgba(20,17,18,.16)"></i>Previsto</span><span><i style="background:var(--mostarda)"></i>Real hoje</span></div>'
   +barChart2(pv.horas.map(x=>({l:x.h+"h",a:x.prev,b:x.real,on:x.h===hh})))
   +'<p class="faint">Pico esperado às <b>'+pv.pico.h+'h</b>, com uns '+Math.round(pv.pico.prev)+' pedidos na hora: deixe <b>'+pv.motos+' motoboy'+(pv.motos>1?"s":"")+'</b> e a massa aberta antes disso. Cada motoboy faz umas 2 a 3 entregas por hora.</p></section>';
}

/* ---------- tela do forno (para um tablet ao lado da bancada) ---------- */
function vForno(){
  const fila=pedAtivos().filter(p=>p.status==="novo"||p.status==="preparo").sort((a,b)=>String(a.criadoEm).localeCompare(String(b.criadoEm)));
  const f=forno();
  const card=p=>{const pzs=(p.itens||[]).filter(i=>ehPizza(prodDe(i.p)));const out=(p.itens||[]).filter(i=>!ehPizza(prodDe(i.p)));
    const bordas=out.filter(i=>(prodDe(i.p)||{}).cat==="bordas"),resto=out.filter(i=>(prodDe(i.p)||{}).cat!=="bordas");
    const m=minDesde(p.criadoEm),atr=m>META_PREP;
    return '<article class="kcard'+(atr?" atraso":"")+'"><div class="kh"><b>#'+esc(p.num)+'</b>'+relogio(p)+'</div><div class="faint">'+canalTag(p.canal)+' '+esc(tipoTxt(p))+'</div>'
     +pzs.map(i=>{const pr=prodDe(i.p),q=i.m?prodDe(i.m):null;return '<div class="kpz"><span class="disco'+(q?" meio":"")+(i.v==="broto"?" broto":"")+'"></span><div><div class="tam">'+(N(i.q)>1?i.q+"× ":"")+(i.v==="broto"?"Broto · 4 fatias":"Grande · 8 fatias")+'</div><div class="sab">'+(q?"½ "+esc(pr.n)+"<br>½ "+esc(q.n):esc(pr?pr.n:i.p))+'</div></div></div>'}).join("")
     +(bordas.length?'<div>'+bordas.map(i=>'<span class="kpz-b bd" style="display:inline-block;font-size:.85rem;font-weight:800;background:var(--amarelo);border:1.5px solid var(--tinta);border-radius:6px;padding:1px 8px;margin-right:6px">'+(N(i.q)>1?i.q+"× ":"")+esc((prodDe(i.p)||{}).n||"")+'</span>').join("")+'</div>':"")
     +(p.obs?'<div class="obs">⚠ '+esc(p.obs)+'</div>':"")
     +(resto.length?'<div class="faint">Junto: '+esc(resto.map(i=>(N(i.q)>1?i.q+"× ":"")+nomeItem(i.p,i.v,i.m)).join(", "))+'</div>':"")
     +'<button class="btn '+(p.status==="novo"?"":"pri")+'" data-act="avancar" data-id="'+esc(p.id)+'">'+(p.status==="novo"?"Aceitar e montar":"Saiu do forno")+'</button></article>'};
  const novos=fila.filter(p=>p.status==="novo"),assando=fila.filter(p=>p.status==="preparo");
  return head("Tela do forno","O que montar e o que tirar do forno","Uma pizza por linha, com o meio a meio desenhado, o tamanho e a borda bem grandes, para o pizzaiolo ler de longe. Deixe aberta num tablet ao lado da bancada.",'<div class="kds-modo">'+placa()+'<button class="btn" data-act="telaCheia">Tela cheia</button></div>')
   +stateMsg()+exemploBanner("Os pedidos são de exemplo. Com o iFood e o WhatsApp conectados, cada pedido aceito aparece aqui na hora.")
   +'<section class="panel fornop'+(f.cheio?" cheio":"")+'"><div class="fornop-g"><div><span class="eyebrow">Na bancada e no forno</span><b class="big num">'+num1(f.pz).replace(",0","")+'</b><span class="faint">'+(f.pz>0&&f.pz<=1?"pizza":"pizzas")+' em '+f.fila+' pedido'+(f.fila===1?"":"s")+' · broto conta 0,6</span></div><div><span class="eyebrow">Para montar agora</span><b class="big num">'+int(novos.length)+'</b><span class="faint">pedidos esperando aceite</span></div><div><span class="eyebrow">Prazo para quem pede agora</span><b class="big num">'+f.prazo[0]+'–'+f.prazo[1]+' min</b><span class="faint">'+(f.cheio?"Forno cheio: segure promoções e avise o prazo.":"Ritmo normal.")+'</span></div></div></section>'
   +(novos.length?'<section class="panel"><div class="panel-h"><h2>Para montar · '+novos.length+'</h2><p>na ordem em que chegaram</p></div><div class="kds">'+novos.map(card).join("")+'</div></section>':"")
   +'<section class="panel"><div class="panel-h"><h2>No forno · '+assando.length+'</h2><p>tire na ordem, o mais antigo primeiro</p></div>'+(assando.length?'<div class="kds">'+assando.map(card).join("")+'</div>':'<div class="empty">Forno vazio agora.</div>')+'</section>';
}

/* ---------- caixa do dia ---------- */
const TAXA_PG={"Pix":0,"Crédito":.031,"Débito":.014,"Dinheiro":0,"Vale-refeição":.06,"Pago no app":TAXA.iFood};
function cxDados(){let o=null;try{o=JSON.parse(localStorage.getItem("dn_cx_"+hojeOp())||"null")}catch(_){}return o||{abertura:150,sangrias:[]}}
function cxSalvar(o){try{localStorage.setItem("dn_cx_"+hojeOp(),JSON.stringify(o))}catch(_){}}
function caixaCalc(){
  const ps=pedHoje().filter(p=>p.status!=="cancelado"),cx=cxDados();
  const pg={};ps.forEach(p=>{const k=p.pagamento||"Outro";const x=pg[k]=pg[k]||{n:0,v:0};x.n++;x.v+=N(p.total)});
  const taxas=Object.entries(pg).reduce((a,[k,x])=>a+x.v*(TAXA_PG[k]||0),0);
  const fat=ps.reduce((a,p)=>a+N(p.total),0),entregas=ps.reduce((a,p)=>a+N(p.taxaEntrega),0),desc=ps.reduce((a,p)=>a+N(p.desconto),0);
  const motos=S.motoboys.map(m=>{const e=ps.filter(p=>p.motoboy===m.nome&&p.saiuEm).length;return {m,e,v:e?N(m.diaria)+e*N(m.porEntrega):0}});
  const motoTot=motos.reduce((a,x)=>a+x.v,0),sang=cx.sangrias.reduce((a,s)=>a+N(s.v),0);
  const din=(pg.Dinheiro||{v:0}).v,gaveta=N(cx.abertura)+din-sang;
  const ifood=(pg["Pago no app"]||{v:0}).v;
  return {ps,pg,taxas,fat,entregas,desc,motos,motoTot,sang,gaveta,cx,ifood,liquido:fat-taxas-motoTot};
}
function vCaixa(){
  const c=caixaCalc(),hj=hojeOp();
  const ordem=["Pix","Crédito","Débito","Dinheiro","Vale-refeição","Pago no app"];
  return head("Caixa do dia","Quanto entrou e onde está","O fechamento da noite por forma de pagamento: o que está na gaveta, o que cai no banco, o que o iFood repassa e quanto pagar aos motoboys. No fim, copie o resumo e mande para o dono.",'<button class="btn" data-act="sangria">Lançar sangria</button><button class="btn pri" data-act="fecharCaixa">Copiar fechamento</button>')
   +stateMsg()+exemploBanner("Os valores vêm dos pedidos de exemplo de hoje. Taxas das maquininhas são médias de mercado até a Nonna informar as dela.")
   +'<div class="kpis">'+kpi("Faturado hoje",brl(c.fat),int(c.ps.length)+" pedidos")+kpi("Na gaveta",brl(c.gaveta),"troco "+brl(c.cx.abertura)+" + dinheiro − sangrias")+kpi("Repasse do iFood",brl(c.ifood*(1-TAXA.iFood)),"cai no repasse semanal, já sem comissão")+kpi("Taxas e comissões",brl(c.taxas),"maquininha, vale e iFood")+kpi("A pagar motoboys",brl(c.motoTot),"diária + por entrega")+kpi("Sobra do dia",brl(c.liquido),"antes dos insumos e contas fixas","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Por forma de pagamento</h2><p>'+esc(diaNome(hj))+'</p></div><div class="tablewrap"><table><thead><tr><th>Pagamento</th><th class="r">Pedidos</th><th class="r">Valor</th><th class="r">Taxa</th><th class="r">Líquido</th></tr></thead><tbody>'
   +ordem.filter(k=>c.pg[k]).map(k=>{const x=c.pg[k],t=x.v*(TAXA_PG[k]||0);return '<tr><td><b>'+esc(k)+'</b><div class="faint">'+({"Pix":"cai na hora","Crédito":"cai em 30 dias","Débito":"cai no dia seguinte","Dinheiro":"fica na gaveta","Vale-refeição":"cai em até 30 dias","Pago no app":"repasse semanal do iFood"})[k]+'</div></td><td class="r">'+int(x.n)+'</td><td class="r">'+brl2(x.v)+'</td><td class="r">'+brl2(t)+'</td><td class="r"><b>'+brl2(x.v-t)+'</b></td></tr>'}).join("")
   +'</tbody></table></div><div class="cx-total"><span>Total do dia</span><b class="num">'+brl2(c.fat)+'</b></div></section>'
   +'<section class="panel"><div class="panel-h"><h2>Gaveta e saídas</h2><p>dinheiro físico</p></div><ul class="wlist"><li><span>Troco de abertura</span><b class="num">'+brl2(c.cx.abertura)+'</b></li><li><span>Vendas em dinheiro</span><b class="num">'+brl2((c.pg.Dinheiro||{v:0}).v)+'</b></li>'
   +c.cx.sangrias.map(s=>'<li><span>Sangria · '+esc(s.m||"")+' <span class="faint">'+esc(hora(s.t))+'</span></span><b class="num">− '+brl2(s.v)+'</b></li>').join("")
   +'<li><span><button class="btn sm" data-act="troco">Mudar troco de abertura</button></span><span></span></li><li><b>Deve ter na gaveta</b><b class="num">'+brl2(c.gaveta)+'</b></li></ul>'
   +'<div class="panel-h" style="margin-top:6px"><h2>Motoboys</h2><p>acerto da noite</p></div><ul class="wlist">'+c.motos.map(x=>'<li><span>'+esc(x.m.nome)+' <span class="faint">'+int(x.e)+' entrega'+(x.e===1?"":"s")+'</span></span><b class="num">'+brl2(x.v)+'</b></li>').join("")+'</ul>'
   +'<p class="faint">Taxa de entrega cobrada hoje: '+brl2(c.entregas)+'. Descontos de cupom: '+brl2(c.desc)+'.</p></section></div>';
}
function textoFechamento(){
  const c=caixaCalc();
  return "Fechamento Pizzaria da Nonna · "+diaNome(hojeOp())+"\n"
   +"Pedidos: "+c.ps.length+" · Faturado: "+brl2(c.fat)+"\n"
   +Object.entries(c.pg).map(([k,x])=>"- "+k+": "+x.n+" · "+brl2(x.v)).join("\n")+"\n"
   +"Na gaveta: "+brl2(c.gaveta)+" (troco "+brl2(c.cx.abertura)+", sangrias "+brl2(c.sang)+")\n"
   +"Motoboys: "+brl2(c.motoTot)+" · Taxas: "+brl2(c.taxas)+"\n"
   +"Sobra do dia (antes dos insumos): "+brl2(c.liquido);
}

/* ---------- robô do WhatsApp ---------- */
const ROBO=[
 ["ola","👋","Boas-vindas e cardápio","Quando alguém manda mensagem","Oi! Aqui é a Pizzaria da Nonna 🍕\nNosso cardápio: (link)\nVai ser grande (8 fatias) ou broto (4)? Inteira ou meio a meio?","Responde na hora, até quando o atendente está no forno.",412,"conversas atendidas em 7 dias"],
 ["prazo","⏱️","Pedido recebido com prazo","Quando o pedido é aceito","Pedido confirmado! 🍕 Chega em {prazo} minutos. Qualquer coisa é só chamar.","O prazo vem da fila do forno, então é honesto até no sábado.",318,"pedidos com prazo avisado em 7 dias"],
 ["saiu","🛵","Saiu para entrega","Quando o motoboy sai","Sua pizza saiu com o {motoboy}! Chega em uns {min} minutos. 🛵","Corta o “cadê minha pizza?” no WhatsApp.",296,"avisos em 7 dias"],
 ["aval","⭐","Pedir avaliação no Google","No dia seguinte, só para quem não reclamou","Oi, {nome}! Gostou da pizza de ontem? Se puder, deixa 5 estrelinhas pra Nonna no Google, ajuda demais: (link)","É o que mais puxa a nota de "+num1(LOJA.google[0])+" para cima.",27,"avaliações novas em 30 dias"],
 ["sumido","💤","Cliente sumido","30 dias sem pedir, quem pedia sempre","Oi, {nome}! A Nonna tá com saudade 🥺 Pra voltar, cupom VOLTA15: 15% off até domingo.","Traz de volta quem já gostava da casa.",19,"pedidos de volta em 30 dias"],
 ["niver","🎂","Aniversário","Na semana do aniversário","Feliz aniversário, {nome}! 🎉 Esta semana o broto doce é por nossa conta. Cupom NIVERNONNA.","Vira pedido de família quase sempre.",6,"resgates em 30 dias"],
 ["marmita","🍱","Marmita do dia","10h30, para quem já pediu almoço","Bom dia! Hoje tem marmita de bife acebolado e de frango grelhado. Quer que separe a sua? 🍱","Enche o almoço sem gastar com anúncio.",64,"marmitas vendidas em 7 dias"],
 ["carrinho","🛒","Pedido não finalizado","Pediu o cardápio e não fechou em 20 min","Ainda com fome? 😄 Se quiser, fecho seu pedido por aqui. Hoje a borda recheada sai pela metade.","Recupera quem desistiu no meio.",22,"pedidos recuperados em 7 dias"]];
function roboEstado(){let o=null;try{o=JSON.parse(localStorage.getItem("dn_robo")||"null")}catch(_){}return o||{ola:1,prazo:1,saiu:1,aval:1,sumido:1,niver:1,marmita:0,carrinho:0}}
function vRobo(){
  const st=roboEstado(),f=forno(),on=ROBO.filter(r=>st[r[0]]).length;
  const tx=t=>t.replace("{prazo}",f.prazo[0]+" a "+f.prazo[1]).replace("{motoboy}",(S.motoboys[0]||{}).nome||"motoboy").replace("{min}","15").replace("{nome}","Ana");
  const conv=[["c","Boa noite! Tem pizza hoje?","19:42"],["r",tx(ROBO[0][4]),"19:42"],["c","Grande, meio calabresa meio portuguesa, com borda de catupiry","19:43"],["r","Anotado: ½ Calabresa + ½ Portuguesa (grande) com borda de catupiry. Meio a meio cobra o sabor mais caro: "+brl2(precoDe(prodDe("portuguesa"),"","WhatsApp","calabresa")+12)+". Endereço e pagamento?","19:43"],["c","Rua Graciosa, 210. Pix","19:44"],["r",tx(ROBO[1][4]),"19:44"],["r",tx(ROBO[2][4]),"20:21"]];
  return head("Robô do WhatsApp","Atendimento que não deixa ninguém esperando","Mensagens automáticas no WhatsApp da Nonna: cardápio na hora, prazo honesto, aviso de saída, pedido de avaliação e cupom para quem sumiu. Ligue ou desligue cada uma.",'')
   +stateMsg()+exemploBanner("Os números são de exemplo. As mensagens começam a sair quando o WhatsApp (11) 94796-8886 for conectado e a Nonna aprovar os textos.")
   +'<div class="kpis">'+kpi("Automações ligadas",on+" de "+ROBO.length,"toque para ligar ou desligar")+kpi("Tempo de resposta",st.ola?"na hora":"depende do atendente","reclamação comum nas avaliações")+kpi("Avaliações pedidas",st.aval?"todo dia":"desligado","só para quem não reclamou")+kpi("Pedidos recuperados",int((st.sumido?19:0)+(st.carrinho?22:0)),"sumidos e não finalizados, 30 dias","accent")+'</div>'
   +'<div class="robo"><section class="panel"><div class="panel-h"><h2>Automações</h2><p>'+on+' ligadas</p></div>'
   +ROBO.map(([k,ic,t,g,msg,por,n,u])=>'<div class="auto"><span class="ic" aria-hidden="true">'+ic+'</span><div class="tx"><b>'+esc(t)+'</b><span class="faint">'+esc(g)+'</span><div class="msg">'+esc(tx(msg))+'</div><div class="res">'+esc(por)+(st[k]?' · <b>'+int(n)+'</b> '+esc(u):"")+'</div></div><button class="sw'+(st[k]?" on":"")+'" data-act="robo" data-v="'+k+'" role="switch" aria-checked="'+(st[k]?"true":"false")+'" aria-label="'+esc(t)+'"></button></div>').join("")
   +'</section><div class="fone" aria-label="Exemplo de conversa"><div class="fh"><img src="img/nonna-logo.jpg" alt=""><div><b>Pizzaria da Nonna</b><small>conta comercial · responde na hora</small></div></div><div class="fb">'
   +conv.map(([w,t,h])=>'<div class="bal '+w+'">'+esc(t)+'<small>'+h+'</small></div>').join("")+'</div></div></div>';
}
const POSTS_IG=[["r4-queijo","Muçarela com tomate"],["r1-visao","Cheddar escorrendo"],["r7-forno","Pepperoni com pimentão"],["r6-fome","Batata palha"],["p3-carnaval","Nosso delivery tá ON"],["r2-marguerita","A montagem"],["p5-2021b","Direto do forno a lenha"],["r5-sinal","Você precisa de uma pizza"],["p1-universo","Não ignore os sinais"],["p4-2021a","Dia da pizza"],["r3-doce","Escolhe aí"],["p6-2021c","Forno e cardápio"]];
const postsReais=()=>'<section class="panel"><div class="panel-h"><h2>Posts do '+esc(LOJA.ig)+'</h2><p>reais, do perfil da casa</p></div><div class="igreal">'+POSTS_IG.map(([f,t])=>'<a href="https://www.instagram.com/pizzariadanonna/" target="_blank" rel="noopener"><img src="img/ig/'+f+'.webp" alt="'+esc(t)+'" loading="lazy"><span>'+esc(t)+'</span></a>').join("")+'</div><p class="faint">O que mais funciona aqui é pizza de perto com o queijo derretendo. Os posts de frase (“não ignore os sinais”) geram comentário, mas vendem menos.</p></section>';
/* ---------- render ---------- */
let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const v=curView();const fn={inicio:vInicio,pedidos:vPedidos,forno:vForno,caixa:vCaixa,robo:vRobo,entregas:vEntregas,cardapio:vCardapio,estoque:vEstoque,clientes:vClientes,cupons:vCupons,avaliacoes:vAvaliacoes,marketing:vMarketing,instagram:vInstagram,equipe:vEquipe,conexoes:vConexoes}[v];
  main.innerHTML=fn();
  main.querySelectorAll(".tablewrap table").forEach(t=>{const hs=[...t.querySelectorAll("thead th")].map(h=>h.textContent.trim());t.classList.add("rtable");t.querySelectorAll("tbody tr").forEach(tr=>[...tr.children].forEach((td,i)=>{if(hs[i])td.setAttribute("data-label",hs[i]);if(i>0)td.innerHTML='<div class="cv">'+td.innerHTML+'</div>'}))});
  renderNav();renderTop();})}
/* o relógio dos pedidos anda sozinho */
setInterval(()=>{if(!document.hidden&&!dlg.open&&["inicio","pedidos","forno","entregas"].includes(curView())&&!document.activeElement.closest("select,input"))render()},30000);

/* ---------- formulários ---------- */
const dlg=document.getElementById("dlg"),dlgForm=document.getElementById("dlgForm");
const dIn=iso=>iso?String(iso).slice(0,10):"";
const SIMNAO=[["1","Sim"],["","Não"]];
function openForm(title,fields,init,onSave,intro){
  init=init||{};
  let h='<h2>'+esc(title)+'</h2>'+(intro?'<p class="muted">'+intro+'</p>':"");
  const fld=f=>{let v=init[f.k]!=null?init[f.k]:(f.def!=null?f.def:"");if(f.bool)v=v?"1":"";const id="f_"+f.k;
    const opts=f.bool?SIMNAO:f.opts;
    if(opts)return '<label for="'+id+'">'+esc(f.l)+'<select id="'+id+'" name="'+f.k+'">'+opts.map(o=>{const [ov,ol]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(ov)+'"'+(String(ov)===String(v)?" selected":"")+'>'+esc(ol)+'</option>'}).join("")+'</select></label>';
    if(f.area)return '<label for="'+id+'">'+esc(f.l)+'<textarea id="'+id+'" name="'+f.k+'" rows="3">'+esc(v)+'</textarea></label>';
    return '<label for="'+id+'">'+esc(f.l)+'<input id="'+id+'" name="'+f.k+'" type="'+(f.t||"text")+'"'+(f.t==="number"?' step="any" min="0" inputmode="decimal"':"")+(f.t==="tel"?' inputmode="tel"':"")+' value="'+esc(v)+'"'+(f.req?" required":"")+'></label>'};
  for(let i=0;i<fields.length;i++){const f=fields[i];if(f.half&&fields[i+1]&&fields[i+1].half){h+='<div class="row2">'+fld(f)+fld(fields[i+1])+'</div>';i++}else h+=fld(f)}
  h+='<div class="acts"><button type="button" class="btn" id="dlgCancel">Cancelar</button><button type="submit" class="btn pri">Salvar</button></div>';
  dlgForm.innerHTML=h;
  dlgForm.onsubmit=async ev=>{ev.preventDefault();const fd=new FormData(dlgForm);const out={};
    fields.forEach(f=>{let v=fd.get(f.k);if(f.bool)v=!!v;else if(f.t==="number")v=N(v);else if(f.t==="date"&&v)v=new Date(v+"T12:00:00").toISOString();else if(f.t==="date")v=null;out[f.k]=v});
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
async function add(col,data,quieto){if(!needDb())return;const r=await S.db.collection(col).add(data);if(!quieto)toast("Salvo");return r}
async function upd(col,id,data,quieto){if(!needDb())return;await S.db.collection(col).doc(id).update(data);if(!quieto)toast("Salvo")}

/* ---------- pedidos ---------- */
const unAtual=()=>S.un==="todas"?UNIDADES[0].id:S.un;
const optsItens=()=>[["","—"],...S.produtos.filter(p=>p.ativo!==false).flatMap(p=>variantesDe(p).map(v=>[p.id+"|"+v,nomeItem(p.id,v)+" · "+brl2(precoDe(p,v,""))]))];
const optsMeio=()=>[["","Inteira"],...S.produtos.filter(p=>p.ativo!==false&&ehPizza(p)).map(p=>[p.id,"½ "+p.n])];
/* aceitar o pedido baixa os insumos da unidade pela ficha técnica */
async function baixarEstoque(p){
  const gasto={};(p.itens||[]).forEach(i=>linhasDe(prodDe(i.p),i.v,i.m).forEach(([ins,q])=>gasto[ins]=(gasto[ins]||0)+N(q)*N(i.q)));
  if(p.tipo==="Delivery")gasto.saco=(gasto.saco||0)+1;
  for(const [ins,q] of Object.entries(gasto)){const i=insDe(ins);if(!i)continue;const e=Object.assign({},i.estoque);e[p.un]=Math.max(0,N(e[p.un])-q);await upd("insumos",ins,{estoque:e},true)}
}
async function avancar(p,motoboy){
  const nx=proxEtapa(p);if(!nx)return;const d={status:nx[0]};
  if(nx[0]==="preparo")d.preparoEm=now();
  if(nx[0]==="pronto")d.prontoEm=now();
  if(nx[0]==="rota"){d.saiuEm=now();if(motoboy)d.motoboy=motoboy;
    if(!d.motoboy&&!p.motoboy&&!(p.canal==="iFood"&&!p.entregaPropria)){const ms=S.motoboys.filter(m=>m.un===p.un);if(ms.length){openForm("Quem leva o #"+p.num+"?",[{k:"motoboy",l:"Motoboy",opts:ms.map(m=>m.nome)}],{},x=>avancar(p,x.motoboy));return}}}
  if(nx[0]==="entregue"){d.entregueEm=now();if(!p.prontoEm)d.prontoEm=now()}
  await upd("pedidos",p.id,d,true);
  if(nx[0]==="preparo")await baixarEstoque(p);
  if(nx[0]==="entregue"&&p.clienteId){const c=cliDe(p.clienteId);if(c)await upd("clientes",c.id,{pedidos:N(c.pedidos)+1,gasto:N(c.gasto)+N(p.total),ultimo:now(),selos:p.canal==="iFood"?N(c.selos):N(c.selos)+1},true)}
  toast({preparo:"Aceito, foi para o forno",pronto:"Pronto",rota:"Saiu para entrega",entregue:"Entregue"}[nx[0]]);
}
function comanda(p){
  const u=unDe(p.un);
  let h='<div class="comanda"><div class="cm-h"><div><span class="cm-n">#'+esc(p.num)+'</span> '+canalTag(p.canal)+'</div><span class="faint">'+esc(UMA?LOJA.nome:u.nome)+' · '+esc(hora(p.criadoEm))+'</span></div>'
   +'<p><b>'+esc(p.cliente||"Cliente")+'</b>'+(p.tel?' · '+esc(p.tel):"")+'<br><span class="muted">'+esc(tipoTxt(p))+(p.endereco?" · "+esc(p.endereco):"")+'</span></p>'
   +'<ul class="wlist">'+(p.itens||[]).map(i=>'<li><span>'+(N(i.q)>1?i.q+"× ":"")+esc(nomeItem(i.p,i.v,i.m))+'</span><b class="num">'+brl2(N(i.preco)*N(i.q))+'</b></li>').join("")
   +(N(p.taxaEntrega)?'<li><span>Taxa de entrega</span><b class="num">'+brl2(p.taxaEntrega)+'</b></li>':"")
   +(N(p.desconto)?'<li><span>Desconto'+(p.cupom?" ("+esc(p.cupom)+")":"")+'</span><b class="num">− '+brl2(p.desconto)+'</b></li>':"")
   +'<li><b>Total · '+esc(p.pagamento||"")+'</b><b class="num">'+brl2(p.total)+'</b></li></ul>'
   +(p.obs?'<p class="obs">'+esc(p.obs)+'</p>':"")
   +'<p class="faint">'+[["Entrou",p.criadoEm],["Aceito",p.preparoEm],["Pronto",p.prontoEm],["Saiu",p.saiuEm],["Entregue",p.entregueEm]].filter(x=>x[1]).map(([l,t])=>l+" "+hora(t)).join(" · ")+(p.motoboy?" · motoboy "+esc(p.motoboy):"")+(p.status==="cancelado"?" · cancelado: "+esc(p.motivo||""):"")+'</p></div>';
  h+='<div class="acts">'+(!["entregue","cancelado"].includes(p.status)?'<button type="button" class="btn danger" id="cmCanc" style="margin-right:auto">Cancelar pedido</button>':"")+'<button type="button" class="btn" id="cmPrint">Imprimir</button><button type="button" class="btn pri" id="dlgCancel">Fechar</button></div>';
  dlgForm.innerHTML=h;dlgForm.onsubmit=e=>e.preventDefault();
  document.getElementById("dlgCancel").onclick=()=>dlg.close();document.getElementById("cmPrint").onclick=()=>window.print();
  const cc=document.getElementById("cmCanc");if(cc)cc.onclick=()=>{dlg.close();openForm("Cancelar o #"+p.num,[{k:"motivo",l:"Motivo",opts:MOTIVOS_CANC}],{},d=>upd("pedidos",p.id,{status:"cancelado",motivo:d.motivo,canceladoEm:now()}))};
  dlg.showModal();
}
function novoPedido(){
  const un=unAtual();const bs=BAIRROS[un].map(b=>b[0]);
  const itF=n=>[{k:"i"+n,l:"Item "+n,opts:optsItens(),half:1},{k:"m"+n,l:"Meio a meio com",opts:optsMeio(),half:1},{k:"q"+n,l:"Qtd. do item "+n,t:"number",def:1}];
  const f=(UMA?[]:[{k:"un",l:"Unidade",opts:UNIDADES.map(u=>[u.id,u.nome])}]).concat([{k:"canal",l:"Canal",opts:CANAIS,half:1},{k:"tipo",l:"Tipo",opts:["Delivery","Retirada"],half:1},{k:"cliente",l:"Cliente",half:1},{k:"tel",l:"WhatsApp",t:"tel",half:1},{k:"bairro",l:"Bairro",opts:["",...bs],half:1},{k:"endereco",l:"Endereço",half:1}],
    itF(1),itF(2),itF(3),[{k:"pagamento",l:"Pagamento",opts:PAGAMENTOS,half:1},{k:"cupom",l:"Cupom",half:1},{k:"obs",l:"Observação (sem cebola, bem assada, troco…)",area:1}]);
  openForm("Lançar pedido",f,{un,canal:"WhatsApp",tipo:"Delivery",pagamento:"Pix",bairro:bs[0]},async d=>{
    d.un=d.un||un;
    const itens=[1,2,3].map(n=>[d["i"+n],N(d["q"+n])||1,d["m"+n]]).filter(x=>x[0]).map(([k,q,m])=>{const [pid,v]=k.split("|");const p=prodDe(pid);const mm=m&&ehPizza(p)&&v!=="broto"&&m!==pid?m:"";return Object.assign({p:pid,v,q,preco:precoDe(p,v,d.canal,mm)},mm?{m:mm}:{})});
    if(!itens.length)throw new Error("Escolha pelo menos um item");
    const subtotal=itens.reduce((a,i)=>a+i.preco*i.q,0);
    const taxaEntrega=d.tipo==="Delivery"?bairroInfo(d.un,d.bairro)[1]:0;
    const cp=S.cupons.find(c=>c.ativo&&c.codigo.toUpperCase()===String(d.cupom||"").trim().toUpperCase());
    const desconto=cp?Math.min(subtotal,cp.tipo==="%"?subtotal*N(cp.valor)/100:N(cp.valor)):0;
    const num=Math.max(0,...S.pedidos.filter(p=>p.un===d.un).map(p=>N(p.num)))+1;
    const cli=d.tel?S.clientes.find(c=>String(c.tel).replace(/\D/g,"")===String(d.tel).replace(/\D/g,"")):null;
    await add("pedidos",{un:d.un,num,canal:d.canal,tipo:d.tipo,mesa:"",cliente:d.cliente||"Cliente",tel:d.tel,clienteId:cli?cli.id:"",bairro:d.tipo==="Delivery"?d.bairro:"",endereco:d.endereco,itens,subtotal,taxaEntrega,desconto:Math.round(desconto*100)/100,cupom:cp?cp.codigo:"",total:Math.round((subtotal+taxaEntrega-desconto)*100)/100,pagamento:d.pagamento,obs:d.obs,status:"novo",criadoEm:now()},true);
    toast("Pedido #"+num+" lançado")},"Meio a meio vale para pizza grande e cobra o sabor mais caro.");
}
/* ficha técnica: gramagem de cada insumo e preços */
function ficha(p){
  const l=p.ficha||[];
  const f=l.map(([i,q],n)=>{const x=insDe(i)||{n:i,un:""};return {k:"q"+n,l:x.n+" ("+x.un+")",t:"number",half:1}});
  f.push({k:"novoIns",l:"Acrescentar insumo",opts:[["","—"],...S.insumos.map(i=>[i.id,i.n+" ("+i.un+")"])],half:1},{k:"novoQ",l:"Quantidade",t:"number",half:1},{k:"p",l:"Preço na loja (R$)",t:"number",half:1},{k:"acrIfood",l:"Acréscimo no iFood (%)",t:"number",half:1});
  const init={p:p.p,acrIfood:p.acrIfood};l.forEach(([i,q],n)=>init["q"+n]=q);
  const c=custoDe(p.id,"");
  openForm("Ficha técnica · "+p.n,ehPizza(p)?f.concat([{k:"b",l:"Preço do broto (R$)",t:"number",half:1}]):f,Object.assign(init,{b:p.b}),d=>{const nl=l.map(([i],n)=>[i,N(d["q"+n])]).filter(x=>x[1]>0);if(d.novoIns&&N(d.novoQ))nl.push([d.novoIns,N(d.novoQ)]);return upd("produtos",p.id,Object.assign({ficha:nl,p:N(d.p),acrIfood:N(d.acrIfood)},ehPizza(p)?{b:N(d.b)}:{}))},
    "Hoje custa <b>"+brl2(c)+"</b> para montar ("+pct(N(p.p)?c/N(p.p):0,0)+" do preço)."+(ehPizza(p)?" As quantidades são do recheio da grande; a massa ("+MASSA_G+" g), o molho, a lenha e a caixa entram sozinhos, e o broto usa metade do recheio.":"")+" Quantidade zero tira o insumo da ficha.");
}

/* ---------- mudanças em selects ---------- */
main.addEventListener("change",async e=>{
  const t=e.target;const a=t.dataset.act,id=t.dataset.id;
  try{
    if(a==="motoboyPed")await upd("pedidos",id,{motoboy:t.value},true);
  }catch(err){toast("Não deu para salvar.");render()}
});

const cliFields=[{k:"nome",l:"Nome",req:1},{k:"tel",l:"WhatsApp",t:"tel",half:1},{k:"bairro",l:"Bairro",half:1},{k:"canal",l:"Pede mais por",opts:CANAIS,half:1},{k:"fav",l:"Sabor favorito",opts:[],half:1},{k:"aniver",l:"Aniversário (dia/mês)",half:1},{k:"selos",l:"Selos da fidelidade",t:"number",half:1}];
const cliF=()=>cliFields.map(f=>f.k==="fav"?Object.assign({},f,{opts:[["","—"],...S.produtos.map(p=>[p.id,p.n])]}):f);
const cupFields=[{k:"codigo",l:"Código",req:1,half:1},{k:"canal",l:"Onde vale",opts:["WhatsApp","Cardápio próprio","iFood","Todos"],half:1},{k:"tipo",l:"Tipo",opts:[["%","Porcentagem"],["R$","Valor em reais"]],half:1},{k:"valor",l:"Desconto",t:"number",half:1},{k:"regra",l:"Regra (pedido mínimo, 1 por cliente…)"},{k:"objetivo",l:"Para quê",opts:["Cliente novo","Trazer sumido de volta","Tirar do iFood","Dia fraco","Aniversário","Influenciador"],half:1},{k:"validade",l:"Vale até",t:"date",half:1}];
const campFields=[{k:"nome",l:"Nome da campanha",req:1},{k:"plataforma",l:"Onde",opts:["Meta Ads","Google Ads","iFood (anúncio)","Instagram (sem anúncio)"],half:1},{k:"mes",l:"Mês (AAAA-MM)",def:mesKey(now()),half:1},{k:"investimento",l:"Investido (R$)",t:"number",half:1},{k:"alcance",l:"Alcance",t:"number",half:1},{k:"cliques",l:"Cliques",t:"number",half:1},{k:"pedidos",l:"Pedidos",t:"number",half:1},{k:"vendas",l:"Vendas (R$)",t:"number",half:1}];
const insOpts=()=>S.insumos.map(i=>[i.id,i.n+" ("+i.un+")"]);
const estUnAtual=()=>S.un==="todas"?S.estUn:S.un;

/* ---------- cliques ---------- */
main.addEventListener("click",e=>{
  const card=e.target.closest(".card[data-ped]");
  if(card&&!e.target.closest("select,button,a")){const p=S.pedidos.find(x=>x.id===card.dataset.ped);if(p)comanda(p);return}
  const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT"||b.tagName==="INPUT")return;
  const a=b.dataset.act,id=b.dataset.id;
  const silencio=p=>p.catch(()=>toast("Não deu para salvar."));
  const filtro={pedVer:"pedVer",cardFiltro:"cardFiltro",cliFiltro:"cliFiltro",avFiltro:"avFiltro",estUn:"estUn"}[a];
  if(filtro){S[filtro]=b.dataset.v;render();return}
  if(a==="copiarPedido"){const m=b.dataset.msg;(navigator.clipboard?navigator.clipboard.writeText(m):Promise.reject()).then(()=>toast(b.dataset.ok||"Pedido copiado. Cole no WhatsApp do fornecedor.")).catch(()=>{openForm("Copie a mensagem",[{k:"m",l:"Texto",area:1}],{m},()=>{})});return}
  if(a==="chamouCli"){silencio(upd("clientes",id,{chamadoEm:now()},true));return}
  if(a==="avancar"){const p=S.pedidos.find(x=>x.id===id);if(p){b.disabled=true;avancar(p).catch(()=>{toast("Não deu para salvar.");render()})}return}
  if(a==="telaCheia"){document.body.classList.toggle("tela-forno");const on=document.body.classList.contains("tela-forno");b.textContent=on?"Sair da tela cheia":"Tela cheia";if(on&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});else if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});return}
  if(a==="sangria"){openForm("Lançar sangria",[{k:"v",l:"Valor tirado da gaveta (R$)",t:"number",req:1,half:1},{k:"m",l:"Para quê",opts:["Depósito no banco","Pagar motoboy","Compra do dia","Troco para outra gaveta","Outro"],half:1}],{m:"Depósito no banco"},async d=>{const o=cxDados();o.sangrias.push({v:N(d.v),m:d.m,t:now()});cxSalvar(o);render()});return}
  if(a==="troco"){openForm("Troco de abertura",[{k:"v",l:"Quanto tinha na gaveta ao abrir (R$)",t:"number",req:1}],{v:cxDados().abertura},async d=>{const o=cxDados();o.abertura=N(d.v);cxSalvar(o);render()});return}
  if(a==="fecharCaixa"){const m=textoFechamento();(navigator.clipboard?navigator.clipboard.writeText(m):Promise.reject()).then(()=>toast("Fechamento copiado. Cole no WhatsApp do dono.")).catch(()=>{openForm("Copie o fechamento",[{k:"m",l:"Texto",area:1}],{m},()=>{})});return}
  if(a==="robo"){const st=roboEstado();st[b.dataset.v]=st[b.dataset.v]?0:1;try{localStorage.setItem("dn_robo",JSON.stringify(st))}catch(_){}render();toast(st[b.dataset.v]?"Mensagem ligada":"Mensagem desligada");return}
  if(a==="novoPedido")novoPedido();
  if(a==="novoMotoboy")openForm("Cadastrar motoboy",[{k:"nome",l:"Nome",req:1},{k:"tipo",l:"Tipo",opts:["Fixo da casa","Freela"],half:1},{k:"tel",l:"WhatsApp",t:"tel",half:1},{k:"diaria",l:"Diária (R$)",t:"number",half:1},{k:"porEntrega",l:"Por entrega (R$)",t:"number",half:1}],{tipo:"Freela",diaria:35,porEntrega:6},d=>add("motoboys",Object.assign(d,{un:unAtual()})));
  if(a==="ficha"){const p=prodDe(id);if(p)ficha(p)}
  if(a==="pausar"){const p=prodDe(id);if(!p)return;const pz=Object.assign({},p.pausado);pz[b.dataset.un]=!pz[b.dataset.un];silencio(upd("produtos",id,{pausado:pz},true).then(()=>toast((pz[b.dataset.un]?"Pausado":"De volta")+(UMA?" no cardápio":" na "+unDe(b.dataset.un).curto))))}
  if(a==="entradaIns"){const un=estUnAtual();openForm("Lançar compra"+(UMA?"":" · "+unDe(un).nome),[{k:"ins",l:"Insumo",opts:insOpts()},{k:"qtd",l:"Quantidade (g, ml ou un)",t:"number",req:1,half:1},{k:"valor",l:"Valor pago (R$)",t:"number",half:1},{k:"nota",l:"Nota fiscal ou fornecedor"}],{},async d=>{const i=insDe(d.ins);if(!i)throw new Error("Escolha o insumo");const es=Object.assign({},i.estoque);es[un]=N(es[un])+N(d.qtd);const upC=N(d.valor)&&N(d.qtd)?{custo:Math.round(N(d.valor)/N(d.qtd)*10000)/10000}:{};await upd("insumos",i.id,Object.assign({estoque:es},upC),true);await add("movs",{un,ins:i.id,tipo:"Compra",qtd:N(d.qtd),valor:N(d.valor)||N(d.qtd)*N(i.custo),motivo:d.nota,data:now()})})}
  if(a==="contagem"){const i=insDe(id);if(!i)return;const un=estUnAtual();openForm("Contagem · "+i.n,[{k:"saldo",l:"Quanto tem de verdade ("+i.un+")",t:"number",req:1,half:1},{k:"minimo",l:"Mínimo ("+i.un+")",t:"number",half:1}],{saldo:Math.round(saldoIns(i,un)),minimo:minIns(i,un)},async d=>{const es=Object.assign({},i.estoque),mn=Object.assign({},i.minimo);const dif=N(d.saldo)-N(es[un]);es[un]=N(d.saldo);mn[un]=N(d.minimo);await upd("insumos",id,{estoque:es,minimo:mn},true);if(Math.round(dif))await add("movs",{un,ins:id,tipo:"Contagem",qtd:dif,valor:dif*N(i.custo),motivo:dif<0?"faltou na contagem":"sobrou na contagem",data:now()})},"O painel calculou "+fmtQtd(saldoIns(i,un),i.un)+". A diferença fica registrada.")}
  if(a==="perda"){const i=insDe(id);if(!i)return;const un=estUnAtual();openForm("Perda · "+i.n,[{k:"qtd",l:"Quantidade ("+i.un+")",t:"number",req:1,half:1},{k:"motivo",l:"Motivo",opts:["Venceu","Estragou","Queimou no forno","Massa que sobrou","Pedido refeito","Consumo da equipe"],half:1}],{},async d=>{const es=Object.assign({},i.estoque);es[un]=Math.max(0,N(es[un])-N(d.qtd));await upd("insumos",id,{estoque:es},true);await add("movs",{un,ins:id,tipo:"Perda",qtd:N(d.qtd),valor:N(d.qtd)*N(i.custo),motivo:d.motivo,data:now()})})}
  if(a==="novoCliente")openForm("Cadastrar cliente",cliF(),{canal:"WhatsApp",selos:0},d=>add("clientes",Object.assign(d,{un:unAtual(),pedidos:0,gasto:0,primeiro:now(),ultimo:now()})));
  if(a==="editarCli"){const c=cliDe(id);if(!c)return;openForm("Editar "+c.nome,cliF(),c,d=>upd("clientes",id,d));botaoExcluir("clientes",id,"Cliente removido")}
  if(a==="resgatar"){const c=cliDe(id);if(c)silencio(upd("clientes",id,{selos:N(c.selos)-FIDELIDADE,resgates:N(c.resgates)+1},true).then(()=>toast("Prêmio resgatado")))}
  if(a==="novoCupom")openForm("Criar cupom",cupFields,{canal:"Cardápio próprio",tipo:"%",valor:10,objetivo:"Cliente novo"},d=>add("cupons",Object.assign(d,{codigo:String(d.codigo).toUpperCase().replace(/\s/g,""),ativo:true,usosAntes:0,descontoDado:0,vendas:0,novos:0,criadoEm:now()})));
  if(a==="editarCupom"){const c=S.cupons.find(x=>x.id===id);if(!c)return;openForm("Editar "+c.codigo,cupFields,Object.assign({},c,{validade:dIn(c.validade)}),d=>upd("cupons",id,d));botaoExcluir("cupons",id)}
  if(a==="toggleCupom"){const c=S.cupons.find(x=>x.id===id);if(c)silencio(upd("cupons",id,{ativo:!c.ativo}))}
  if(a==="responder"){const r=S.avaliacoes.find(x=>x.id===id);if(!r)return;const bom=N(r.nota)>=4;
    const sug=bom?"Obrigada, "+primeiro(r.cliente)+"! A Nonna agradece o carinho. Na próxima, prove a Da Nonna, a pizza da casa. 🍕":"Oi, "+primeiro(r.cliente)+", aqui é da Pizzaria Da Nonna. Sentimos muito"+((r.motivos||[]).length?" ("+r.motivos[0].toLowerCase()+")":"")+". Já conversamos com o forno e com a entrega para não repetir. Chama a gente no WhatsApp "+unDe(r.un).tel+" que a próxima pizza é por nossa conta.";
    openForm("Responder "+r.cliente,[{k:"resposta",l:"Resposta ("+r.origem+")",area:1,req:1}],{resposta:sug},d=>upd("avaliacoes",id,{resposta:d.resposta,respondidaEm:now()}),'“'+esc(r.texto)+'”')}
  if(a==="novaCampanha")openForm("Lançar números de campanha",campFields,null,d=>add("campanhas",d));
});
/* ---------- topo: período, busca, avisos, conta ---------- */
const $=id=>document.getElementById(id);
const pops=["sinoPop","avPop","buscaPop"];
function closePops(except){pops.forEach(p=>{if(p!==except)$(p).hidden=true})}
$("periodo").addEventListener("change",e=>{S.periodo=e.target.value;try{localStorage.setItem("dn_periodo",S.periodo)}catch(_){}render()});
$("unidade").addEventListener("change",e=>{S.un=e.target.value;try{localStorage.setItem("dn_un",S.un)}catch(_){}render()});
$("sino").addEventListener("click",e=>{e.stopPropagation();closePops("sinoPop");$("sinoPop").hidden=!$("sinoPop").hidden});
$("avatarBtn").addEventListener("click",e=>{e.stopPropagation();closePops("avPop");$("avPop").hidden=!$("avPop").hidden});
document.addEventListener("click",e=>{if(!e.target.closest(".menuwrap,.search"))closePops()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closePops();$("app").classList.remove("open")}});
$("burger").addEventListener("click",()=>$("app").classList.add("open"));
$("scrim").addEventListener("click",()=>$("app").classList.remove("open"));
$("busca").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase().replace(/^#/,""),pop=$("buscaPop");if(q.length<2){pop.hidden=true;return}
  const r=[...S.pedidos.filter(p=>diaOp(p.criadoEm)===hojeOp()).map(p=>["#"+p.num+" · "+(p.cliente||""),"Pedido · "+unDe(p.un).curto+" · "+p.canal+" · "+(ETAPAS.find(x=>x[0]===p.status)||["","Cancelado"])[1]+" · "+itensTxt(p),"pedidos",String(p.num)]),...S.clientes.map(c=>[c.nome,"Cliente · "+segCli(c)+" · "+unDe(c.un).curto+" · "+(c.bairro||"")+" · "+(c.tel||""),"clientes"]),...S.produtos.map(p=>[p.n,"Cardápio · "+brl2(p.p)+" · CMV "+pct(N(p.p)?custoDe(p.id,"")/N(p.p):0,0),"cardapio"]),...S.insumos.map(i=>[i.n,"Insumo · "+(i.forn||""),"estoque"]),...S.cupons.map(c=>[c.codigo,"Cupom · "+c.objetivo,"cupons"])].filter(x=>String(x[0]+" "+x[1]+" "+(x[3]||"")).toLowerCase().includes(q)).slice(0,8);
  pop.innerHTML='<div class="pop-h"><b>Resultados</b><span class="faint">'+r.length+'</span></div>'+(r.length?'<ul>'+r.map(([n,d,v])=>'<li><a href="#'+v+'"><span><b>'+esc(n)+'</b><br><span class="faint">'+esc(d)+'</span></span></a></li>').join("")+'</ul>':'<p class="faint" style="padding:14px">Nada encontrado.</p>');
  closePops("buscaPop");pop.hidden=false});
$("buscaPop").addEventListener("click",()=>{$("buscaPop").hidden=true;$("busca").value=""});
$("sinoPop").addEventListener("click",e=>{if(e.target.closest("a"))$("sinoPop").hidden=true});

/* ---------- login ---------- */
const ME={name:"",avatarUrl:"",ok:false};
function picHtml(){return ME.avatarUrl&&/^(https:\/\/|img\/)/.test(ME.avatarUrl)?'<img alt="" src="'+esc(ME.avatarUrl)+'">':esc(iniciais(ME.name))}
function logado(){try{return sessionStorage.getItem("dn_login")==="1"}catch(_){return false}}
const MODO=["api","demo"].includes(window.DN_MODO)?window.DN_MODO:"artifact";
function showLogin(state,erro){
  $("app").hidden=true;$("login").hidden=false;drawGrain();
  const c=$("loginCard");
  let h='<div><h1>Entrar no painel</h1><p class="muted" style="margin-top:6px">Pedidos, forno, entregas, CMV, massa do dia e clientes da Pizzaria Da Nonna num lugar só.</p></div>';
  if(MODO==="demo"){
    h+='<div class="who"><div class="pic"><img src="img/nonna-logo.jpg" alt=""></div><div><div class="faint">Prévia para aprovação</div><b>Pizzaria Da Nonna · pedidos de exemplo</b></div></div>'
     +'<button class="btn pri" id="entrar">Entrar na prévia</button>'
     +'<p class="fine">Nesta prévia nada sai do seu aparelho. O que você editar fica salvo só neste navegador.</p>';
    c.innerHTML=h;$("entrar").onclick=()=>{ME.name="Nonna";ME.avatarUrl="img/nonna-logo.jpg";ME.ok=true;entrar()};return;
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
  else h+='<div class="banner"><span>Para entrar, acesse com sua conta. O acesso é liberado por convite da Pizzaria Da Nonna.</span></div>';
  c.innerHTML=h;const b=$("entrar");if(b){b.onclick=entrar}
}
function entrar(){try{sessionStorage.setItem("dn_login","1")}catch(_){}$("login").hidden=true;$("app").hidden=false;renderConta();render()}
async function sair(){try{sessionStorage.removeItem("dn_login")}catch(_){}closePops();if(MODO==="api"){try{await fetch("/api/logout",{method:"POST"})}catch(_){}if(apiTimer)clearInterval(apiTimer)}showLogin()}
function renderConta(){
  $("avPic").innerHTML=picHtml();$("avNome").textContent=ME.name||"Conta";
  $("avPop").innerHTML='<div class="pop-h"><span><b>'+esc(ME.name||"Usuário")+'</b><br><span class="faint">Centro · Diadema</span></span></div><ul><li><a href="#equipe">Equipe e acessos</a></li><li><a href="#conexoes">Integrações</a></li>'+(MODO==="demo"?'<li><button id="resetBtn">Voltar aos dados de exemplo</button></li>':"")+'<li><button id="sairBtn">Sair</button></li></ul>';
  if($("resetBtn"))$("resetBtn").onclick=()=>{closePops();S.db&&S.db._reset&&S.db._reset();toast("Exemplos restaurados")};
  $("sairBtn").onclick=sair;$("avPop").querySelectorAll("a").forEach(a=>a.onclick=()=>closePops());
}
/* fundo do login: a toalha xadrez de cantina em vermelho e creme, escurecida pelo marrom do forno */
function drawGrain(){
  const cv=$("grain");if(!cv||$("login").hidden)return;const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;
  const x=cv.getContext("2d");x.scale(dpr,dpr);x.clearRect(0,0,r.width,r.height);
  const M=Math.max(r.width,r.height)*1.7,q=46;x.save();x.translate(r.width*.7,r.height*.6);x.rotate(-.26);
  for(let k=-24;k<24;k++){x.fillStyle="rgba(217,43,30,.30)";x.fillRect(-M/2,k*q*2,M,q);x.fillRect(k*q*2,-M/2,q,M)}
  x.restore();
  const g=x.createLinearGradient(0,r.height,r.width*.9,0);g.addColorStop(0,"rgba(36,32,33,1)");g.addColorStop(.5,"rgba(36,32,33,.86)");g.addColorStop(1,"rgba(36,32,33,.4)");x.fillStyle=g;x.fillRect(0,0,r.width,r.height);
}
window.addEventListener("resize",drawGrain);

/* ---------- dados ---------- */
try{const p=localStorage.getItem("dn_periodo");if(p)S.periodo=p;const u=localStorage.getItem("dn_un");if(u)S.un=u}catch(_){}
const COLS=["pedidos","dias","produtos","insumos","movs","clientes","cupons","avaliacoes","motoboys","campanhas","instagram"];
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
  const KEY="dn_painel_demo_v1";let data=null;const subs={};
  try{data=JSON.parse(localStorage.getItem(KEY)||"null")}catch(_){}
  if(!data||!data.pedidos||data.v!==SEMENTE_V||data.dia!==hojeOp())data=semente();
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
}/* exemplos: pedidos, clientes, custos, motoboys e números são fictícios. Endereço, WhatsApp, horário, Instagram e a nota do Google (3,6 com 227 avaliações em 06/12/2026) são reais. Sabores e preços são de exemplo. */
const SEMENTE_V=2;
const INSUMOS=[
 ["farinha","Farinha de trigo (massa)","g",.0046,"Atacadista",25000],["fermento","Fermento biológico","g",.04,"Atacadista",500],["molho","Molho de tomate da casa","g",.011,"Atacadista",4000],["lenha","Lenha de eucalipto (forno)","g",.0009,"Lenha e carvão",20000],
 ["mussarela","Mussarela","g",.032,"Laticínios",4000],["catupiry","Catupiry original","g",.046,"Laticínios",1500],["cheddar","Cheddar cremoso","g",.04,"Laticínios",1500],["provolone","Provolone","g",.066,"Laticínios",1000],["parmesao","Parmesão ralado","g",.09,"Laticínios",1000],["creme","Creme de leite","g",.018,"Laticínios",1000],
 ["calabresa","Calabresa","g",.028,"Frios e carnes",2500],["pepperoni","Pepperoni","g",.07,"Frios e carnes",1000],["presunto","Presunto","g",.032,"Frios e carnes",1000],["bacon","Bacon em cubos","g",.045,"Frios e carnes",1000],["frango","Frango desfiado temperado","g",.03,"Frios e carnes",2000],["lombo","Lombo canadense","g",.056,"Frios e carnes",1000],["coracao","Coração de frango","g",.04,"Frios e carnes",1000],["carne","Carne para strogonoff","g",.046,"Frios e carnes",2000],["frango_file","Filé de frango (marmita)","g",.019,"Frios e carnes",2000],["bife","Contrafilé (marmita)","g",.042,"Frios e carnes",2000],["feijoada","Carnes da feijoada","g",.035,"Frios e carnes",3000],
 ["atum","Atum","g",.07,"Atacadista",1000],["azeitona","Azeitona","g",.035,"Atacadista",2000],["ervilha","Ervilha","g",.015,"Atacadista",2000],["champignon","Champignon","g",.05,"Atacadista",2000],["batata_palha","Batata palha","g",.04,"Atacadista",1000],["oregano","Orégano","g",.06,"Atacadista",500],["arroz","Arroz","g",.0062,"Atacadista",5000],["feijao","Feijão","g",.009,"Atacadista",5000],["fritas","Batata congelada","g",.016,"Atacadista",2500],
 ["pimentao","Pimentão","g",.012,"Hortifruti",1000],["milho","Milho","g",.014,"Atacadista",2000],["tomate","Tomate","g",.01,"Hortifruti",1000],["cebola","Cebola","g",.006,"Hortifruti",1000],["brocolis","Brócolis","g",.02,"Hortifruti",1000],["manjericao","Manjericão fresco","g",.12,"Hortifruti",100],["ovo","Ovo","un",.7,"Hortifruti",30],["salada","Salada (alface e tomate)","g",.02,"Hortifruti",1000],["morango","Morango","g",.03,"Hortifruti",1000],["banana","Banana","g",.008,"Hortifruti",1000],
 ["chocolate","Chocolate ao leite","g",.04,"Doces",2000],["choc_branco","Chocolate branco","g",.045,"Doces",2000],["leite_cond","Leite condensado","g",.02,"Doces",2000],["coco","Coco ralado","g",.05,"Doces",1000],["amendoim","Amendoim","g",.03,"Doces",1000],
 ["coca","Coca-Cola 2 L","un",8.2,"Bebidas",6],["guarana","Guaraná 2 L","un",6.4,"Bebidas",6],["lata","Refrigerante lata","un",3.1,"Bebidas",12],["agua","Água","un",1.3,"Bebidas",12],
 ["caixa_g","Caixa de pizza grande","un",1.9,"Embalagens",50],["caixa_b","Caixa de pizza broto","un",1.3,"Embalagens",50],["emb_marmita","Marmitex de alumínio","un",.9,"Embalagens",100],["saco","Sacola de delivery","un",.35,"Embalagens",100]];
/* recheio da pizza grande; a base (massa, molho, lenha e caixa) entra sozinha */
const FICHAS={
 mussarela:"mussarela280 tomate60 azeitona20 oregano1",calabresa:"calabresa200 cebola60 azeitona20 oregano1",marguerita:"mussarela280 tomate80 manjericao6 parmesao20",napolitana:"mussarela280 tomate80 parmesao30",
 portuguesa:"mussarela250 presunto100 ovo2 cebola40 ervilha40 azeitona20",frango:"frango200 catupiry120",atum:"atum150 cebola50 azeitona20",brocolis:"brocolis150 bacon80 mussarela250 catupiry60",milhobacon:"mussarela250 milho100 bacon70",batatapalha:"mussarela220 frango120 batata_palha50",pepperoni:"mussarela250 pepperoni90 pimentao50",cheddarbacon:"mussarela200 cheddar100 bacon80",siciliana:"mussarela260 champignon60 bacon80",
 nonna:"mussarela250 calabresa90 bacon60 catupiry90",quatroqueijos:"mussarela200 provolone60 catupiry80 parmesao40",coracao:"coracao200 mussarela200 cebola40",strogonoff:"carne180 creme80 champignon40 mussarela200 batata_palha30",lombo:"lombo150 mussarela250 catupiry70",
 prestigio:"chocolate150 coco40 leite_cond60",morango:"chocolate150 morango120",banana:"banana200 choc_branco120",charge:"chocolate130 amendoim50 leite_cond60",
 bcatupiry:"catupiry120",bcheddar:"cheddar120",bchocolate:"chocolate120",
 mfrango:"arroz200 feijao150 frango_file160 fritas100 salada50 emb_marmita1",mbife:"arroz200 feijao150 bife130 cebola40 fritas100 salada50 emb_marmita1",mparmegiana:"arroz200 fritas120 frango_file160 molho60 mussarela60 emb_marmita1",mstrogonoff:"arroz220 frango_file160 creme60 champignon20 batata_palha30 emb_marmita1",mfeijoada:"arroz200 feijao180 feijoada180 emb_marmita1",
 coca2:"coca1",guarana2:"guarana1",lata:"lata1",agua:"agua1"};
const fichaDe=id=>(FICHAS[id]||"").split(" ").filter(Boolean).map(s=>{const m=s.match(/^([a-z_0-9]+?)(\d+(?:\.\d+)?)$/);return [m[1],Number(m[2])]});
const POP={calabresa:16,mussarela:12,portuguesa:11,frango:10,nonna:8,marguerita:7,quatroqueijos:6,brocolis:5,strogonoff:5,napolitana:4,atum:3,siciliana:3,coracao:3,lombo:2,pepperoni:6,cheddarbacon:5,milhobacon:4,batatapalha:4};
const DOCE={prestigio:4,morango:4,charge:2,banana:2};
const BORDA={bcatupiry:6,bcheddar:3};
const MARM={mfrango:6,mbife:5,mparmegiana:4,mstrogonoff:3,mfeijoada:5};
const HORAS_ALM=[[11,5],[12,11],[13,7],[14,2]];
const HORAS_NOITE=[[18,4],[19,10],[20,14],[21,12],[22,7],[23,3]];
const RUAS=["Av. Antônio Piranga","R. Manoel da Nóbrega","Av. Alda","R. Graciosa","Av. Fábio Eduardo Ramos Esquivel","R. São José","Av. Sete de Setembro","R. Oriente Monti","R. Lucinda","Av. Piraporinha"];
function semente(){
  const ex={exemplo:true},R=rnd(Number(hojeOp().replace(/-/g,""))*7+SEMENTE_V);
  const pick=w=>{const e=Object.entries(w);const t=e.reduce((a,x)=>a+x[1],0);let r=R()*t;for(const [k,v] of e){r-=v;if(r<=0)return k}return e[0][0]};
  const ri=(a,b)=>a+Math.floor(R()*(b-a+1));
  const produtos=MENU.flatMap(c=>c.items.map(i=>Object.assign({},i,{cat:c.id,acrIfood:c.id==="bebidas"?10:15,ficha:fichaDe(i.id),pausado:{},ativo:true})));
  produtos.find(p=>p.id==="morango").pausado={centro:true};
  const pr=id=>produtos.find(p=>p.id===id);
  const preco=(p,v,canal,m)=>{const prx=x=>N(v==="broto"?x.b:x.p)||N(x.p);let base=prx(p);if(m)base=Math.max(base,prx(pr(m)));return canal==="iFood"?Math.ceil(base*(1+N(p.acrIfood)/100))-.1:base};
  const add=(itens,p,v,canal,m)=>{const ja=itens.find(i=>i.p===p.id&&i.v===v&&(i.m||"")===(m||""));if(ja)ja.q++;else itens.push(Object.assign({p:p.id,v,q:1,preco:preco(p,v,canal,m)},m?{m}:{}))};
  function montarNoite(canal){
    const itens=[];const nb=Number(pick({1:55,2:33,3:9,4:3}));
    for(let k=0;k<nb;k++){const p=pr(pick(POP));const v=R()<.15?"broto":"";let m="";
      if(!v&&R()<.32){let q=pick(POP);if(q===p.id)q=q==="calabresa"?"portuguesa":"calabresa";m=q}
      add(itens,p,v,canal,m);if(!v&&R()<.22)add(itens,pr(pick(BORDA)),"",canal)}
    if(nb>=2&&R()<.35)add(itens,pr(pick(DOCE)),R()<.5?"broto":"",canal);
    if(R()<.6)add(itens,pr(R()<.6?"coca2":"guarana2"),"",canal);else if(R()<.2)add(itens,pr("lata"),"",canal);
    return itens;
  }
  function montarAlmoco(canal,dow){
    const itens=[];const nb=Number(pick({1:62,2:26,3:9,4:3}));const w=Object.assign({},MARM);if(dow!==3&&dow!==6)delete w.mfeijoada;
    for(let k=0;k<nb;k++)add(itens,pr(pick(w)),"",canal);
    if(R()<.35)add(itens,pr("lata"),"",canal);
    return itens;
  }
  const MIX_N={"iFood":44,"WhatsApp":36,"Telefone":12,"Cardápio próprio":8},MIX_A={"WhatsApp":55,"iFood":30,"Telefone":15};
  const fator=d=>[1.35,.7,.75,.85,.9,1.45,1.55][d.getDay()];
  const almocoN=d=>d.getDay()===0?0:d.getDay()===3||d.getDay()===6?30:22;
  const hj=hojeOp(),[hy,hm,hd]=hj.split("-").map(Number);
  const un="centro",BS=BAIRROS.centro;
  /* histórico: 90 dias, somado por dia */
  const dias=[];
  for(let d=1;d<=90;d++){const dd=new Date(hy,hm-1,hd-d);const key=diaKey(dd.toISOString());const dow=dd.getDay();
    const cresc=1+(90-d)*.0012;
    const nN=Math.round(48*fator(dd)*(0.85+R()*.3)*cresc),nA=Math.round(almocoN(dd)*(0.85+R()*.3));
    const rec={id:"d"+un+key,un,dia:key,n:0,v:0,iv:0,canc:0,canal:{},itens:{},prep:0,ent:0,entN:0};let ps=0,es=0;
    for(let k=0;k<nN+nA;k++){const alm=k>=nN;const canal=pick(alm?MIX_A:MIX_N);if(R()<.03){rec.canc++;continue}
      const its=alm?montarAlmoco(canal,dow):montarNoite(canal);const sub=its.reduce((a,i)=>a+i.preco*i.q,0);const deliv=R()<.88;const tx=deliv?BS[Math.floor(R()*BS.length)][1]:0;
      rec.n++;rec.v+=sub+tx;rec.iv+=sub;const c=rec.canal[canal]=rec.canal[canal]||[0,0];c[0]++;c[1]+=sub+tx;
      its.forEach(i=>{const kk=itemKey(i);rec.itens[kk]=(rec.itens[kk]||0)+i.q});
      ps+=alm?6+R()*5:13+R()*11+(dow===5||dow===6?4:0);if(deliv){es+=alm?24+R()*12:38+R()*24+(dow===5||dow===6?8:0);rec.entN++}}
    rec.prep=Math.round(ps/Math.max(rec.n,1)*10)/10;rec.ent=Math.round(es/Math.max(rec.entN,1)*10)/10;rec.v=Math.round(rec.v*100)/100;rec.iv=Math.round(rec.iv*100)/100;
    dias.push(Object.assign(rec,ex))}
  /* clientes de WhatsApp, telefone e cardápio próprio (e alguns do iFood, sem telefone) */
  const clientes=NOMES.map((nome,k)=>{const canal=k%7===3?"iFood":pick({"WhatsApp":6,"Telefone":3,"Cardápio próprio":1});
    const ped=Number(pick({1:22,2:14,3:10,4:7,5:6,6:5,8:5,11:4,14:3,19:2}));const ult=k<6?ri(32,70):k<10?ri(46,90):ri(0,40);const prim=ult+ped*ri(6,14);
    return Object.assign({id:"cl"+k,nome,un,canal,bairro:BS[k%BS.length][0],pedidos:ped,gasto:Math.round(ped*(62+R()*34)),primeiro:addDias(now(),-prim),ultimo:addDias(now(),-ult-R()*.5),fav:k%6===1?pick(MARM):pick(POP),selos:canal==="iFood"?0:(k===8||k===15?FIDELIDADE:ped%FIDELIDADE),tel:canal==="iFood"?"":"(11) 9"+(8100+k*37)+"-"+String(1000+k*113).slice(-4),aniver:k%5===0?ri(1,28)+"/"+MESES[ri(0,11)]:""},ex)});
  clientes.slice(0,10).forEach(c=>{c.pedidos=Math.max(c.pedidos,ri(6,14));c.selos=c.canal==="iFood"?0:c.pedidos%FIDELIDADE});[15,22].forEach(k=>{const c=clientes[k];if(c.canal==="iFood")c.canal="WhatsApp",c.tel="(11) 98"+(300+k)+"-"+(4100+k);c.selos=FIDELIDADE;c.pedidos=Math.max(c.pedidos,FIDELIDADE);c.ultimo=addDias(now(),-1.5-k/10)});
  /* motoboys */
  const motoboys=[["Robson","Fixo da casa",50,4],["Cléber","Fixo da casa",50,4],["Nando","Freela",35,6]].map(([nome,tipo,diaria,porEntrega],i)=>Object.assign({id:"m"+i,nome,un,tipo,diaria,porEntrega},ex));
  /* pedidos de hoje: almoço (marmitas) e noite (pizzas) até agora */
  const pedidos=[];const agora=Date.now();const d0=new Date(hy,hm-1,hd,0,0,0,0).getTime();const hoje=new Date(hy,hm-1,hd);const dow=hoje.getDay();
  let num=1000+ri(0,60);
  [[HORAS_ALM,Math.round(almocoN(hoje)*(0.95+R()*.1)),true],[HORAS_NOITE.concat(dow===5||dow===6?[[0,2]]:[]),Math.round(48*fator(hoje)*(0.95+R()*.1)),false]].forEach(([HS,tot,alm])=>{
    const sw=HS.reduce((a,h)=>a+h[1],0);
    HS.forEach(([h,w])=>{const qn=Math.round(tot*w/sw*(0.8+R()*.4));const hb=d0+(h<5?24+h:h)*36e5;
      for(let k=0;k<qn;k++){const t0=hb+R()*36e5;if(t0>agora)continue;num++;
        const canal=pick(alm?MIX_A:MIX_N);const tipo=R()<.12?"Retirada":"Delivery";
        const its=alm?montarAlmoco(canal,dow):montarNoite(canal);const sub=Math.round(its.reduce((a,i)=>a+i.preco*i.q,0)*100)/100;
        const b=tipo==="Delivery"?BS[Math.floor(R()*BS.length)]:null;const tx=b?b[1]:0;
        const cli=canal!=="iFood"&&R()<.7?clientes.filter(c=>c.canal!=="iFood")[ri(0,15)]:null;
        const cupom=(canal==="WhatsApp"||canal==="Cardápio próprio")&&R()<.1?(R()<.6?"PRIMEIRAPIZZA":"VOLTA15"):"";const desc=cupom?Math.round(sub*(cupom==="VOLTA15"?.15:.1)*100)/100:0;
        const pico=!alm&&h>=19&&h<=21;
        const ta=t0+(.5+R()*2.5)*6e4,tp=ta+(alm?5+R()*5:12+R()*9+(pico?5:0))*6e4,ts=tp+(2+R()*(pico?14:8))*6e4,te=ts+(b?b[2]*(0.8+R()*.6):0)*6e4;
        const sorteado=()=>{const a=NOMES[ri(0,NOMES.length-1)].split(" ");return a[0]+" "+a[a.length-1][0]+"."};
        const p={id:"p"+un+num,un,num,canal,tipo,mesa:"",cliente:cli?cli.nome:canal==="iFood"?sorteado():NOMES[ri(0,NOMES.length-1)],clienteId:cli?cli.id:"",tel:cli?cli.tel:"",
          bairro:b?b[0]:"",endereco:b?RUAS[ri(0,RUAS.length-1)]+", "+ri(20,1900):"",itens:its,subtotal:sub,taxaEntrega:tx,desconto:desc,cupom,total:Math.round((sub+tx-desc)*100)/100,
          pagamento:canal==="iFood"?"Pago no app":pick({"Pix":5,"Crédito":3,"Débito":2,"Dinheiro":2,"Vale-refeição":alm?3:.5}),obs:R()<.14?(alm?["Sem salada","Feijão à parte","Mandar talher","Sem cebola"]:["Sem cebola","Bem assada","Cortar em 12 pedaços","Sem azeitona","Troco para 100","Tocar o interfone 21","Mandar orégano à parte"])[ri(0,alm?3:6)]:"",criadoEm:new Date(t0).toISOString(),entregaPropria:canal==="iFood"?R()<.7:true};
        if(R()<.025&&agora-t0>20*6e4){p.status="cancelado";p.motivo=MOTIVOS_CANC[ri(0,MOTIVOS_CANC.length-1)];pedidos.push(Object.assign(p,ex));continue}
        if(agora>=ta)p.preparoEm=new Date(ta).toISOString();if(agora>=tp)p.prontoEm=new Date(tp).toISOString();
        if(tipo==="Delivery"){if(agora>=ts){p.saiuEm=new Date(ts).toISOString();p.motoboy=p.entregaPropria?motoboys[ri(0,motoboys.length-1)].nome:"Entregador iFood"}if(agora>=te)p.entregueEm=new Date(te).toISOString()}
        else if(agora>=tp+3*6e4)p.entregueEm=new Date(tp+3*6e4).toISOString();
        p.status=p.entregueEm?"entregue":p.saiuEm?"rota":p.prontoEm?"pronto":p.preparoEm?"preparo":"novo";
        pedidos.push(Object.assign(p,ex))}})});
  /* um pedido do iFood parado sem aceite e um pronto esperando motoboy, para mostrar os avisos */
  const atv=pedidos.filter(p=>p.status==="novo");if(atv[0]){atv[0].criadoEm=new Date(agora-6*6e4).toISOString();atv[0].canal="iFood";atv[0].pagamento="Pago no app"}
  const pr0=pedidos.find(p=>p.status==="pronto"&&p.tipo==="Delivery");if(pr0)pr0.prontoEm=new Date(agora-11*6e4).toISOString();
  /* estoque: consumo dos últimos 14 dias, saldo para alguns dias e uns poucos em falta */
  const insumos=INSUMOS.map(([id,n,u,custo,forn,emb])=>({id,n,un:u,custo,forn,emb,estoque:{},minimo:{}}));
  {const m={};let nd=0;const lin=(p,v,mm)=>{if(!p)return [];if(!CAT_PZ.includes(p.cat))return p.ficha;const k=v==="broto"?"broto":"",q=mm?pr(mm):null;const base=BASE_PZ[k].filter(x=>!(x[0]==="molho"&&p.cat==="doces"&&(!q||q.cat==="doces")));return q?base.concat(p.ficha.map(([i,x])=>[i,x*.5]),q.ficha.map(([i,x])=>[i,x*.5])):base.concat(p.ficha.map(([i,x])=>[i,x*(k?.5:1)]))};
    dias.filter(d=>difDias(d.dia,hj)<=14).forEach(d=>{nd++;m.saco=(m.saco||0)+d.entN;Object.entries(d.itens).forEach(([k,q])=>{const [pid,v,mm]=k.split("|");lin(pr(pid),v,mm).forEach(([i,qq])=>m[i]=(m[i]||0)+qq*q)})});
    insumos.forEach(i=>{const c=(m[i.id]||0)/Math.max(nd,1);const mn=c?Math.max(1,Math.round(c*2)):(i.un==="un"?2:200);i.minimo[un]=mn;i.estoque[un]=c?Math.round(c*(4.2+R()*5)):mn*3})}
  [["mussarela",.9],["catupiry",1.2],["coca",1.6],["lenha",2.4]].forEach(([id,f])=>{const i=insumos.find(x=>x.id===id);i.estoque[un]=Math.round(i.minimo[un]/2*f)});
  insumos.find(i=>i.id==="morango").estoque[un]=0;
  const movs=[];for(let k=0;k<24;k++){const i=insumos[ri(0,insumos.length-1)];const compra=k%4!==1;const q=compra?(N(i.emb)||1)*ri(2,8):Math.max(1,Math.round((N(i.emb)||10)*(.05+R()*.2)));
    movs.push(Object.assign({id:"mv"+k,un,ins:i.id,tipo:compra?"Compra":"Perda",qtd:q,valor:Math.round(q*i.custo*100)/100,motivo:compra?i.forn:["Venceu","Estragou","Queimou no forno","Pedido refeito","Consumo da equipe"][ri(0,4)],data:addDias(now(),-R()*40)},ex))}
  [["mussarela",1500,"Pedido refeito"],["farinha",3200,"Massa que sobrou"],["tomate",1500,"Estragou"],["calabresa",600,"Queimou no forno"],["farinha",2400,"Massa que sobrou"],["mussarela",900,"Queimou no forno"],["frango_file",1200,"Venceu"],["morango",800,"Estragou"]].forEach(([id,q,mo],k)=>{const i=insumos.find(x=>x.id===id);movs.push(Object.assign({id:"mp"+k,un,ins:id,tipo:"Perda",qtd:q,valor:Math.round(q*i.custo*100)/100,motivo:mo,data:addDias(now(),-(k*3.3+R()))},ex))});
  movs.push(Object.assign({id:"mvx",un,ins:"mussarela",tipo:"Compra",qtd:20000,valor:720,motivo:"Laticínios",data:addDias(now(),-2)},ex));
  const cupons=[
    {codigo:"PRIMEIRAPIZZA",regra:"10% no primeiro pedido pelo WhatsApp ou cardápio próprio",tipo:"%",valor:10,canal:"WhatsApp",objetivo:"Tirar do iFood",ativo:true,usosAntes:96,descontoDado:571,vendas:6180,novos:91},
    {codigo:"VOLTA15",regra:"15% para quem não pede há 30 dias, 1 por cliente",tipo:"%",valor:15,canal:"WhatsApp",objetivo:"Trazer sumido de volta",ativo:true,usosAntes:41,descontoDado:402,vendas:2870,novos:0},
    {codigo:"SEGUNDANONNA",regra:"Segunda e terça: broto doce grátis na compra de uma grande",tipo:"R$",valor:34.9,canal:"Todos",objetivo:"Dia fraco",ativo:true,usosAntes:118,descontoDado:2140,vendas:9950,novos:22},
    {codigo:"BORDAGRATIS",regra:"Borda recheada grátis na pizza grande às quartas",tipo:"R$",valor:12,canal:"WhatsApp",objetivo:"Dia fraco",ativo:true,usosAntes:87,descontoDado:1044,vendas:6020,novos:14},
    {codigo:"NIVERNONNA",regra:"Broto doce grátis na semana do aniversário",tipo:"R$",valor:34.9,canal:"WhatsApp",objetivo:"Aniversário",ativo:true,usosAntes:19,descontoDado:663,vendas:1890,novos:3},
    {codigo:"IFOOD10",regra:"R$ 10 off acima de R$ 60 no iFood (pago pela loja)",tipo:"R$",valor:10,canal:"iFood",objetivo:"Cliente novo",ativo:true,usosAntes:152,descontoDado:1520,vendas:11340,novos:68,validade:addDias(now(),9)},
    {codigo:"MARMITA5",regra:"Marmita R$ 5 mais barata para quem trabalha no Centro",tipo:"R$",valor:5,canal:"WhatsApp",objetivo:"Cliente novo",ativo:false,usosAntes:64,descontoDado:320,vendas:1620,novos:29,validade:addDias(now(),-20)}].map((c,i)=>Object.assign({id:"cp"+i,un,criadoEm:addDias(now(),-60)},c,ex));
  const AV=[["Sandra R.",5,"Google","Pizza maravilhosa, massa fininha e o forno a lenha faz diferença. Peço desde que abriu.",[],1],["Leandro P.",2,"iFood","Demorou 1h20 para chegar e a pizza veio fria. O sabor é bom, pena a entrega.",["Atraso","Chegou fria"],0],["Cristiane M.",1,"Google","A marmita veio com pouca carne e fria.",["Marmita","Chegou fria"],0],["Rogério A.",5,"iFood","Portuguesa caprichada, chegou rápido.",[],1],["Taís F.",3,"Google","Pizza boa, mas o WhatsApp demora para responder no sábado.",["Atendimento"],0],["Wagner S.",2,"iFood","Pedi meio calabresa e meio portuguesa e veio inteira de calabresa.",["Pedido errado"],0],["Fabiana L.",4,"iFood","Gostei muito da de strogonoff, só a borda podia ter mais catupiry.",["Pouco recheio"],0],["Jorge N.",5,"Google","Tradição em Diadema. A Da Nonna é a melhor da casa.",[],1],["Michele C.",1,"Google","Esperei quase 2 horas numa sexta. Liguei e ninguém atendia.",["Atraso","Atendimento"],0],["Renan T.",4,"iFood","Massa boa e preço justo.",[],0],["Paula G.",2,"iFood","O fundo da pizza veio um pouco cru.",["Massa crua ou queimada"],1],["Edson B.",5,"Google","A marmita de feijoada de sábado é sensacional.",[],0],["Vanessa K.",3,"iFood","Chegou certinho, mas a caixa veio amassada.",["Chegou fria"],0],["Marcelo D.",5,"iFood","Melhor calabresa da região, chegou quentinha.",[],1]];
  const avaliacoes=AV.map(([cliente,nota,origem,texto,motivos,resp],i)=>Object.assign({id:"av"+i,un,cliente,nota,origem,texto,motivos,data:addDias(now(),-(i*1.9+R())),pedido:origem==="iFood"?"#"+ri(2000,9999):"",resposta:resp?(nota>=4?"Obrigada, "+cliente.split(" ")[0]+"! A Nonna agradece o carinho. Volte sempre. 🍕":"Oi, "+cliente.split(" ")[0]+", obrigada pelo aviso. Já ajustamos o forno e a próxima é por nossa conta, é só chamar no WhatsApp."):""},ex));
  const M=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n);return mesKey(d.toISOString())};
  const campanhas=[
    {nome:"Pizza no Centro de Diadema · raio 4 km, 18h às 23h",plataforma:"Meta Ads",mes:M(0),investimento:380,alcance:31200,cliques:910,pedidos:44,vendas:3260},
    {nome:"Pizza no Centro de Diadema · raio 4 km, 18h às 23h",plataforma:"Meta Ads",mes:M(1),investimento:400,alcance:29800,cliques:760,pedidos:31,vendas:2290},
    {nome:"Marmita do almoço para quem trabalha no Centro",plataforma:"Meta Ads",mes:M(0),investimento:150,alcance:12600,cliques:420,pedidos:27,vendas:810},
    {nome:"Destaque na busca do iFood",plataforma:"iFood (anúncio)",mes:M(0),investimento:250,alcance:14800,cliques:830,pedidos:38,vendas:2710},
    {nome:"Destaque na busca do iFood",plataforma:"iFood (anúncio)",mes:M(1),investimento:250,alcance:12100,cliques:540,pedidos:16,vendas:1150},
    {nome:"Reel: queijo puxando da pizza Da Nonna",plataforma:"Instagram (sem anúncio)",mes:M(0),investimento:0,alcance:9800,cliques:0,pedidos:14,vendas:1010},
    {nome:"Reel: forno a lenha aceso",plataforma:"Instagram (sem anúncio)",mes:M(1),investimento:0,alcance:6400,cliques:0,pedidos:8,vendas:560},
    {nome:"Post: o universo está mandando sinais",plataforma:"Instagram (sem anúncio)",mes:M(1),investimento:0,alcance:3100,cliques:0,pedidos:4,vendas:250}].map((c,i)=>Object.assign({id:"c"+i,un},c,ex));
  const instagram=[[5,1188,3900,38,4,5],[4,1206,4300,42,3,6],[3,1229,5100,51,5,8],[2,1262,6200,58,6,10],[1,1297,7400,66,5,12],[0,LOJA.seguidores,9800,84,7,16]].map(([m,s,a,c,p,pe])=>Object.assign({id:"ig"+m,mes:M(m),seguidores:s,alcance:a,cliques:c,posts:p,pedidos:pe},ex));
  return {v:SEMENTE_V,dia:hojeOp(),pedidos,dias,produtos,insumos,movs,clientes,cupons,avaliacoes,motoboys,campanhas,instagram,config:{}};
}
/* prévia viva: de tempos em tempos entra um pedido novo e o forno anda com os atrasados */
function simular(){
  if(MODO!=="demo"||!S.db||!S.loaded||document.hidden)return;
  const h=new Date().getHours();if(h>=3&&h<10)return;
  const R=Math.random;
  S.pedidos.filter(p=>!["entregue","cancelado"].includes(p.status)).forEach(p=>{const m=minDesde(p.criadoEm);
    const nx=p.status==="novo"&&m>9?{status:"preparo",preparoEm:now()}:p.status==="preparo"&&minDesde(p.preparoEm||p.criadoEm)>20?{status:"pronto",prontoEm:now()}:p.status==="pronto"&&minDesde(p.prontoEm)>14?(p.tipo==="Delivery"?{status:"rota",saiuEm:now(),motoboy:p.motoboy||((S.motoboys[0]||{}).nome||"")}:{status:"entregue",entregueEm:now()}):p.status==="rota"&&minDesde(p.saiuEm)>bairroInfo(p.un,p.bairro)[2]+6?{status:"entregue",entregueEm:now()}:null;
    if(nx)S.db.collection("pedidos").doc(p.id).update(nx).catch(()=>{})});
  if(R()<.6){const u=UNIDADES[0];const alm=h>=10&&h<15;const canal=R()<.45?"iFood":R()<.7?"WhatsApp":R()<.6?"Telefone":"Cardápio próprio";
    const ks=Object.keys(alm?MARM:POP);const p=prodDe(ks[Math.floor(R()*ks.length)]);if(!p)return;let v="",m="";
    if(!alm){if(R()<.15)v="broto";else if(R()<.35){const q=Object.keys(POP)[Math.floor(R()*5)];if(q!==p.id)m=q}}
    const itens=[Object.assign({p:p.id,v,q:alm&&R()<.3?2:1,preco:precoDe(p,v,canal,m)},m?{m}:{})];
    if(!alm&&R()<.55)itens.push({p:"coca2",v:"",q:1,preco:precoDe(prodDe("coca2"),"",canal)});
    const sub=itens.reduce((a,i)=>a+i.preco*i.q,0);const b=BAIRROS[u.id][Math.floor(R()*BAIRROS[u.id].length)];
    const num=Math.max(0,...S.pedidos.map(x=>N(x.num)))+1;
    S.db.collection("pedidos").add({un:u.id,num,canal,tipo:"Delivery",mesa:"",cliente:NOMES[Math.floor(R()*NOMES.length)],bairro:b[0],endereco:RUAS[Math.floor(R()*RUAS.length)]+", "+(20+Math.floor(R()*1500)),itens,subtotal:sub,taxaEntrega:b[1],desconto:0,total:Math.round((sub+b[1])*100)/100,pagamento:canal==="iFood"?"Pago no app":"Pix",status:"novo",criadoEm:now(),entregaPropria:canal!=="iFood"||R()<.7,exemplo:true}).then(()=>toast("Pedido novo #"+num+" ("+canal+")")).catch(()=>{});
  }
}
setInterval(simular,95000);
function rnd(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const NOMES=["Lucas Almeida","Gabriela Souza","Rafael Lima","Juliana Rocha","Thiago Martins","Camila Ferreira","Bruno Carvalho","Larissa Gomes","Felipe Ribeiro","Amanda Costa","Matheus Oliveira","Beatriz Santos","Gustavo Pereira","Isabela Rodrigues","Vinícius Barbosa","Letícia Mendes","Diego Araújo","Mariana Teixeira","Caio Nascimento","Natália Freitas","Leonardo Dias","Bianca Moreira","Rodrigo Cardoso","Aline Correia","Eduardo Pinto","Carolina Nunes","André Vieira","Fernanda Lopes","Henrique Castro","Patrícia Ramos","João Pedro Silva","Vitória Campos","Pedro Henrique Reis","Yasmin Duarte","Marcelo Fonseca","Daniela Prado","Igor Batista","Renata Cunha","Paulo Sérgio Melo","Tatiane Rezende","Murilo Andrade","Jéssica Farias","Danilo Moura","Priscila Viana","Otávio Queiroz","Sabrina Leal","Fábio Tavares","Elaine Bastos","Ricardo Peixoto","Lívia Marques","Wellington Cruz","Kelly Brito","Alexandre Sales","Débora Assis","Samuel Coelho","Raquel Toledo","Marcos Vinícius Paz","Luana Siqueira","César Antunes","Gisele Lacerda"];
const slow=setTimeout(()=>{if(!S.loaded){S.dbState="slow";render()}},10000);
if(MODO==="demo"){
  ligarDb(demoDb());
  if(logado()){ME.name="Nonna";ME.avatarUrl="img/nonna-logo.jpg";ME.ok=true;entrar()}else showLogin();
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
