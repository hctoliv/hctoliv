(function(){
"use strict";
/* Painel Hippo's Burger · hamburgueria na Vila Carrão e na Mooca (São Paulo). Mesma base do painel Rosa França, adaptada para restaurante com salão e delivery. Sem comissão da agência. */
const LOJA={nome:"Hippo's Burger",curto:"Hippo's",ig:"@hipposburger",site:"hctoliv.github.io/hctoliv/hippos-burger"};
const UNIDADES=[
 {id:"carrao",nome:"Vila Carrão",curto:"Carrão",end:"R. Xiririca, 554",wa:"551126590333",tel:"(11) 2659-0333",cor:"#D79A2B",salao:true,horario:"Salão 10h às 23h (sex e sáb até meia-noite) · delivery todo dia 11h às 4h"},
 {id:"mooca",nome:"Mooca",curto:"Mooca",end:"R. Conde Prates, 388 · Parque da Mooca",wa:"551123640558",tel:"(11) 2364-0558",cor:"#3B8FA6",salao:false,horario:"Delivery e retirada (horário a confirmar)"}];
const unDe=id=>UNIDADES.find(u=>u.id===id)||UNIDADES[0];
const IC={
 inicio:'<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 pedidos:'<path d="M5 9h14l-1 10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/>',
 entregas:'<circle cx="6.5" cy="17" r="2.5"/><circle cx="17.5" cy="17" r="2.5"/><path d="M9 17h6l-2-6h-3M14 7h3l3 7.5M4 13h5"/>',
 cardapio:'<path d="M4 12h16"/><path d="M5 9a7 4 0 0 1 14 0z"/><path d="M5 15h14a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/>',
 estoque:'<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
 clientes:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/><path d="M16 5.5a3 3 0 0 1 0 6M18 14.8c1.5.6 2.6 2 3 4.2"/>',
 cupons:'<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M10 7v10" stroke-dasharray="2 2"/>',
 avaliacoes:'<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>',
 marketing:'<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
 instagram:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".7"/>',
 equipe:'<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
 conexoes:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
const GRUPOS=[
 ["Principal",[["inicio","Visão geral"]]],
 ["Operação",[["pedidos","Pedidos e cozinha"],["entregas","Entregas e motoboys"]]],
 ["Cardápio e custos",[["cardapio","Cardápio e CMV"],["estoque","Estoque e compras"]]],
 ["Clientes",[["clientes","Clientes e fidelidade"],["cupons","Cupons e promoções"],["avaliacoes","Avaliações"]]],
 ["Marketing",[["marketing","Canais e anúncios"],["instagram","Instagram"]]],
 ["Conta",[["equipe","Unidades e equipe"],["conexoes","Integrações"]]]];
const VIEWS=GRUPOS.flatMap(g=>g[1].map(v=>[v[0],v[1],g[0]]));

/* caminho de um pedido: entra (iFood, cardápio próprio, WhatsApp, salão) → aceito e na chapa → pronto → saiu com o motoboy → entregue */
const ETAPAS=[["novo","Novo"],["preparo","Na chapa"],["pronto","Pronto"],["rota","Saiu p/ entrega"],["entregue","Entregue"]];
const CANAIS=["iFood","Cardápio próprio","WhatsApp","Salão"];
const CANAL_COR={"iFood":"#CF3339","Cardápio próprio":"#D79A2B","WhatsApp":"#2E8B57","Salão":"#013342"};
/* comissão + taxa de pagamento de cada canal (exemplo: iFood Plano Básico 12% + 3,2% do pagamento online; confirmar no contrato) */
const TAXA={"iFood":.152,"Cardápio próprio":.035,"WhatsApp":.02,"Salão":.02};
const TAXA_TXT={"iFood":"12% de comissão + 3,2% do pagamento online","Cardápio próprio":"só a taxa do cartão online (sem comissão)","WhatsApp":"taxa da maquininha","Salão":"taxa da maquininha"};
const PAGAMENTOS=["Pix","Crédito","Débito","Dinheiro","Vale-refeição","Pago no app"];
const MOTIVOS_CANC=["Cliente desistiu","Demorou demais","Fora da área de entrega","Item acabou","Pagamento recusado","Pedido duplicado"];
const MOTIVOS_AVAL=["Atraso","Chegou frio","Faltou item","Pedido errado","Embalagem","Ponto da carne","Atendimento"];
const VARIANTES={"":"","duplo":"Duplo","box":"Box","duplobox":"Duplo Box"};
const META_PREP=15;   /* minutos da entrada até o pronto */
const META_ENT=45;    /* minutos da entrada até a entrega no delivery */
const ACEITE_MIN=4;   /* pedido novo parado mais que isso vira alerta (o iFood cancela sozinho se ninguém aceitar) */
const CMV_META=.32;   /* CMV alvo: 28% a 35% é a faixa comum de hamburgueria */
const FIDELIDADE=10;  /* a cada 10 pedidos no cardápio próprio, 1 burger 554 Traduca (regra de exemplo) */
/* bairros atendidos por unidade, com taxa de entrega e minutos de moto (exemplo, ajustar com a área real) */
const BAIRROS={
 carrao:[["Vila Carrão",5,8],["Carrão",5,9],["Vila Formosa",6,12],["Chácara Califórnia",6,10],["Tatuapé",7,14],["Anália Franco",7,13],["Água Rasa",7,14],["Aricanduva",7,15],["Vila Matilde",8,16],["Penha",9,20],["Sapopemba",10,22]],
 mooca:[["Parque da Mooca",5,8],["Mooca",6,10],["Alto da Mooca",6,11],["Vila Prudente",7,14],["Belém",7,13],["Água Rasa",7,15],["Brás",8,15],["Cambuci",9,18],["Ipiranga",10,20],["Tatuapé",9,18]]};
const bairroInfo=(un,b)=>(BAIRROS[un]||[]).find(x=>x[0]===b)||[b,8,18];
const S={pedidos:[],dias:[],produtos:[],insumos:[],movs:[],clientes:[],cupons:[],avaliacoes:[],motoboys:[],campanhas:[],instagram:[],config:{},loaded:false,db:null,dbState:"loading",periodo:"7",un:"todas",pedVer:"todos",cliFiltro:"Todos",cardFiltro:"Todos",avFiltro:"Sem resposta",estUn:"carrao"};
const main=document.getElementById("main"),nav=document.getElementById("nav");
/* cardápio real do delivery (Cardápio Web, lido em 06/12/2026 pelo site novo) */
const MENU=[{"id":"burgers","n":"Burgers angus","items":[{"id":"traduca","n":"554 Traduca","d":"Angus 120g, queijo especial da Hippo's e maionese da casa. O nome vem do número da casa.","p":29.9,"b":51.9,"dp":40.9,"db":62.9,"img":1},{"id":"hippos","n":"Hippo's Burger","d":"O lanche da casa: angus 120g, queijo especial, abacaxi empanado e bacon crocante.","p":37.9,"b":59.9,"dp":48.9,"db":70.9,"img":1},{"id":"cheese","n":"Hippo's Cheese","d":"Angus 120g, o queijo especial da casa empanado, alface americana e maionese temperada.","p":44.9,"img":1},{"id":"xbacon","n":"X Bacon","d":"Angus 120g, queijo especial, bacon e maionese da casa.","p":35.9,"b":57.9,"dp":46.9,"db":68.9,"img":1},{"id":"crispy","n":"Hippo's Crispy","d":"Angus 120g, queijo prato, cebola crispy e maionese da casa.","p":34.9,"b":56.9,"dp":45.9,"db":67.9,"img":1},{"id":"baconzippos","n":"Baconzippo's","d":"Angus 120g, picles e cebola roxa gratinados na manteiga, queijo especial, barbecue e farofa de bacon.","p":33.9,"b":54.9,"dp":44.9,"db":65.9,"img":1},{"id":"cheddar","n":"Hippo's Cheddar","d":"Pão australiano, angus 120g, molho de queijo especial e cebola caramelizada.","p":33.9,"b":55.9,"dp":44.9,"db":66.9,"img":1},{"id":"esquinao","n":"Esquinão","d":"Angus 120g, queijo especial, cebola roxa picada, picles, ketchup e mostarda.","p":33.9,"b":55.9,"dp":44.9,"db":66.9,"img":1},{"id":"saladao","n":"Saladão","d":"Angus 120g, queijo especial, alface, tomate, cebola roxa e maionese da casa.","p":34.9,"b":55.9,"dp":44.9,"db":66.9,"img":1},{"id":"guys","n":"Hippo's Guys","d":"Angus 120g, dois queijos (especial da casa e prato), cebola grelhada, picles e maionese verde.","p":34.9,"img":1},{"id":"pcq","n":"PCQ","d":"Pão, carne e queijo. Angus 120g, brioche e queijo prato.","p":29.9,"b":51.9,"img":1}]},{"id":"smash","n":"Smash","items":[{"id":"monster","n":"Smash Monster","d":"Quatro carnes smash de 50g e queijo especial.","p":38.9,"img":1},{"id":"smash","n":"Smash Burger","d":"Duas carnes smash de 50g e queijo especial.","p":28.9,"img":1},{"id":"melted","n":"Smash Melted","d":"Duas carnes smash de 50g, bacon fatiado e muito queijo derretido.","p":34.9,"img":1},{"id":"smashbacon","n":"Smash Bacon","d":"Duas carnes smash de 50g, bacon fatiado e queijo especial.","p":33.9,"img":1},{"id":"smashcrispy","n":"Smash Crispy","d":"Duas carnes smash, molho de queijo e cebola crispy.","p":32.9,"img":1},{"id":"smashesquinao","n":"Smash Esquinão","d":"Duas carnes smash, ketchup, mostarda, cebola roxa, picles e molho de queijo.","p":32.9,"img":1},{"id":"smashsaladao","n":"Smash Saladão","d":"Duas carnes smash, alface americana, cebola roxa, tomate e molho de queijo.","p":32.9,"img":1}]},{"id":"chicken","n":"Frango e veggie","items":[{"id":"canes","n":"Chicken Burger Cane's","d":"Tiras de frango crocantes, queijo especial e molho Cane's.","p":35.9,"img":1},{"id":"signature","n":"Chicken Signature","d":"Pão com gergelim, burger de frango, maionese da casa e alface americana.","p":32.9,"img":1},{"id":"veggie","n":"Veggie Burger","d":"Hambúrguer vegetariano empanado de abobrinha, berinjela e shimeji (cerca de 150g), queijo especial, alface e tomate.","p":35.9,"b":57.9,"img":1},{"id":"cheeseveggie","n":"Hippo's Cheese Veggie","d":"O queijo especial da casa empanado e maionese temperada.","p":35.9,"img":1}]},{"id":"porcoes","n":"Porções","items":[{"id":"fritasqb","n":"Fritas com queijo e bacon","d":"Fritas com o queijo da casa e bacon crocante, em potinhos separados.","p":27.9,"img":1},{"id":"fingerfritas","n":"Chicken finger Cane's + fritas","d":"Fritas crinkle e tiras de frango crocantes com molho Cane's.","p":38.9,"img":1},{"id":"finger","n":"Chicken finger Cane's","d":"Tiras de frango crocantes com molho Cane's.","p":27.9,"img":1},{"id":"chickenippos","n":"Chickenippos","d":"9 nuggets com molho barbecue.","p":24.9,"img":1},{"id":"onion","n":"Onion rings","d":"Cebola empanada com maionese.","p":23.9,"img":1},{"id":"coxinha","n":"Coxinha Hippo's","d":"5 coxinhas sem massa com o queijo especial.","p":28.9,"img":1},{"id":"crinkle","n":"Batata crinkle","d":"150g de fritas onduladas.","p":16.9,"img":1},{"id":"palito","n":"Batata palito","d":"160g de batata palito sequinha, que não murcha.","p":16.9,"img":1},{"id":"canescopo","n":"Copão de molho Cane's","d":"330 ml do molho rosé artesanal da casa.","p":23.9,"img":1}]},{"id":"doces","n":"Shakes e doces","items":[{"id":"shakenutella","n":"Milk shake Nutella","d":"Também tem Ninho com Nutella, Kinder Bueno, Ferrero Rocher, Ovomaltine, Raffaello e morango.","p":24.9,"img":1},{"id":"shakekinder","n":"Milk shake Kinder Bueno","d":"","p":24.9,"img":1},{"id":"shakeferrero","n":"Milk shake Ferrero Rocher","d":"","p":24.9,"img":1},{"id":"browcookie","n":"Browcookie de Nutella","d":"Brownie com camada de cookie crocante recheado com Nutella.","p":14.9,"img":1},{"id":"brownieoreo","n":"Brownie Oreo com Nutella","d":"","p":14.9,"img":1},{"id":"browniechurros","n":"Brownie de churros","d":"Com cobertura e recheio de doce de leite.","p":14.9,"img":1},{"id":"tortinha","n":"Tortinha Hippo's","d":"Escolha o sabor.","p":13.9,"img":1}]},{"id":"bebidas","n":"Bebidas","items":[{"id":"refri","n":"Refrigerante lata","d":"Coca-Cola, Coca Zero, Guaraná, Guaraná Zero ou Fanta Laranja (350 ml).","p":7.9},{"id":"suco","n":"Suco Del Valle","d":"Goiaba, manga ou pêssego (290 ml).","p":7.9},{"id":"agua","n":"Água","d":"Com ou sem gás.","p":5.9}]}];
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
const unTag=id=>{const u=unDe(id);return '<span class="untag" style="--u:'+u.cor+'">'+esc(u.curto)+'</span>'};
const canalTag=c=>'<span class="canal" style="--c:'+(CANAL_COR[c]||"#898C8E")+'">'+esc(c)+'</span>';
const perNome=()=>({hoje:"hoje","7":"nos últimos 7 dias","30":"nos últimos 30 dias","90":"nos últimos 90 dias"})[S.periodo]||"";
const unNome=()=>S.un==="todas"?"as duas unidades":unDe(S.un).nome;

/* ---------- cardápio, ficha técnica e custo ---------- */
const prodDe=id=>S.produtos.find(p=>p.id===id);
const insDe=id=>S.insumos.find(i=>i.id===id);
const insCusto=id=>N((insDe(id)||{}).custo);
/* o Duplo leva mais uma carne de 120 g e mais queijo; o Box leva batata palito, refri e a caixa de porção */
const EXTRA={duplo:[["blend",120],["qesp",25]],box:[["palito",150],["refri",1],["emb_porcao",1]]};
const linhasDe=(p,v)=>{if(!p)return [];let l=(p.ficha||[]).slice();if(v==="duplo"||v==="duplobox")l=l.concat(EXTRA.duplo);if(v==="box"||v==="duplobox")l=l.concat(EXTRA.box);return l};
const custoDe=(pid,v)=>linhasDe(prodDe(pid),v).reduce((a,[i,q])=>a+insCusto(i)*N(q),0);
const precoDe=(p,v,canal)=>{if(!p)return 0;const base=N(v==="box"?p.b:v==="duplo"?p.dp:v==="duplobox"?p.db:p.p)||N(p.p);return canal==="iFood"?Math.ceil(base*(1+N(p.acrIfood)/100))-.1:base};
const nomeItem=(pid,v)=>{const p=prodDe(pid);return (p?p.n:pid)+(v&&VARIANTES[v]?" "+VARIANTES[v]:"")};
const itensTxt=o=>(o.itens||[]).map(i=>(N(i.q)>1?i.q+"× ":"")+nomeItem(i.p,i.v)).join(", ");
const variantesDe=p=>[""].concat(p.b?["box"]:[]).concat(p.dp?["duplo"]:[]).concat(p.db?["duplobox"]:[]);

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
    (p.itens||[]).forEach(i=>{const k=i.p+"|"+(i.v||"");o.itens[k]=(o.itens[k]||0)+N(i.q)});
    const tp=minEntre(p.criadoEm,p.prontoEm);if(tp!=null){o.prepS+=tp;o.prepN++}
    if(p.tipo==="Delivery"&&p.entregueEm){o.entS+=minEntre(p.criadoEm,p.entregueEm);o.entN++}});
  o.cmv=Object.entries(o.itens).reduce((a,[k,q])=>{const [pid,v]=k.split("|");return a+custoDe(pid,v)*q},0);
  o.taxas=Object.entries(o.canal).reduce((a,[c,x])=>a+x.v*(TAXA[c]||0),0);
  o.ticket=o.n?o.v/o.n:0;o.prep=o.prepN?o.prepS/o.prepN:null;o.ent=o.entN?o.entS/o.entN:null;o.cmvPct=o.iv?o.cmv/o.iv:0;
  return o;
}
/* vendidos por produto (somando as versões) */
function vendidosPorProduto(ag){const m={};Object.entries(ag.itens).forEach(([k,q])=>{const pid=k.split("|")[0];m[pid]=(m[pid]||0)+q});return m}
/* estoque: consumo médio por dia de cada insumo, pelos últimos 14 dias de vendas da unidade */
function consumoDia(un){
  const hj=hojeOp(),m={};let dias=0;
  S.dias.filter(d=>d.un===un&&difDias(d.dia,hj)>=1&&difDias(d.dia,hj)<=14).forEach(d=>{dias++;m.saco=(m.saco||0)+N(d.entN);
    Object.entries(d.itens||{}).forEach(([k,q])=>{const [pid,v]=k.split("|");linhasDe(prodDe(pid),v).forEach(([i,qq])=>m[i]=(m[i]||0)+N(qq)*N(q))})});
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
  const cons={carrao:consumoDia("carrao"),mooca:consumoDia("mooca")};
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
    if(p.status==="novo"&&m>ACEITE_MIN)al.push(["bad","Pedido #"+p.num+" ("+esc(p.canal)+", "+u+") esperando aceite há "+Math.round(m)+" min."+(p.canal==="iFood"?" O iFood cancela sozinho se ninguém aceitar.":""),"pedidos"]);
    if(p.status==="preparo"&&m>META_PREP+5)al.push(["mid","Pedido #"+p.num+" ("+u+") está na chapa há "+Math.round(minDesde(p.preparoEm||p.criadoEm))+" min.","pedidos"]);
    if(p.status==="pronto"&&p.tipo==="Delivery"&&minDesde(p.prontoEm)>8)al.push(["bad","Pedido #"+p.num+" ("+u+") pronto há "+Math.round(minDesde(p.prontoEm))+" min esperando motoboy. Está esfriando.","entregas"]);
    if(p.status==="rota"&&m>META_ENT)al.push(["mid","Pedido #"+p.num+" para "+esc(p.bairro||"")+" saiu "+esc(ago(p.saiuEm))+" e já passou de "+META_ENT+" min.","entregas"])});
  UNIDADES.filter(u=>unOk({un:u.id})).forEach(u=>{const cons=consumoDia(u.id);
    S.insumos.forEach(i=>{const st=statusIns(i,u.id,cons);if(st.nivel==="bad")al.push(["bad",esc(i.n)+" na "+u.curto+": "+(st.rot==="Acabou"?"acabou":"sobra "+fmtQtd(saldoIns(i,u.id),i.un)+(isFinite(st.dur)?", dá para uns "+num1(st.dur)+" dia"+(st.dur>=2?"s":""):""))+".","estoque"])})});
  S.produtos.forEach(p=>UNIDADES.filter(u=>unOk({un:u.id})).forEach(u=>{if((p.pausado||{})[u.id])al.push(["mid",esc(p.n)+" está pausado no cardápio da "+u.curto+". Se já voltou, reative para não perder venda.","cardapio"])}));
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
  su.innerHTML=[["todas","As duas lojas"],...UNIDADES.map(u=>[u.id,u.nome])].map(([v,l])=>'<option value="'+v+'"'+(S.un===v?" selected":"")+'>'+l+'</option>').join("");
}
function exemploBanner(extra){
  const tem=[...S.pedidos,...S.clientes,...S.avaliacoes].some(x=>x.exemplo);
  return tem?'<div class="banner"><b>Dados de exemplo.</b><span>'+(extra||"Pedidos, clientes, custos e números são ilustrativos. Cardápio, preços do delivery, fotos e endereços são reais. Os exemplos saem quando iFood, Cardápio Web e WhatsApp forem conectados.")+'</span></div>':"";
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
    s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+Math.max(h,1)+'" rx="4" fill="'+(last?"var(--mostarda)":(cor||"rgba(1,51,66,.26)"))+'"/>';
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
  const top=Object.entries(vend).filter(([k])=>(prodDe(k)||{}).cat!=="bebidas").sort((a,b)=>b[1]-a[1]).slice(0,6);
  const hj=hojeOp();
  const porDia=S.periodo==="hoje"?(()=>{const o={};const sv=S.periodo;S.periodo="7";const a=agreg();S.periodo=sv;return a.dia})():ag.dia;
  const diasK=Object.keys(porDia).sort().slice(-14);
  const horas=[11,12,13,14,15,16,17,18,19,20,21,22,23,0,1,2,3];
  const ph=pedHoje().filter(p=>p.status!=="cancelado");const hcnt={};ph.forEach(p=>{const h=new Date(p.criadoEm).getHours();hcnt[h]=(hcnt[h]||0)+1});
  const fila=ETAPAS.slice(0,4).map(([k,l])=>[l,at.filter(p=>p.status===k).length]);
  const atrasados=at.filter(p=>minDesde(p.criadoEm)>(p.status==="novo"?ACEITE_MIN:p.tipo==="Delivery"?META_ENT:META_PREP+10));
  const unRows=UNIDADES.map(u=>{const sv=S.un;S.un=u.id;const a=agreg();S.un=sv;return [u,a]});
  return head("Visão geral",(hh>=5&&hh<12?"Bom dia":hh>=12&&hh<18?"Boa tarde":"Boa noite")+", "+esc(LOJA.curto),"O que está na chapa agora, quanto entrou, quanto ficou com os aplicativos e o que precisa de atenção em "+unNome()+".")
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'
   +kpi("Pedidos",int(ag.n),ag.canc?int(ag.canc)+" cancelado"+(ag.canc>1?"s":"")+" "+perNome():"nenhum cancelado "+perNome())
   +kpi("Ticket médio",brl2(ag.ticket),"por pedido, com taxa de entrega")
   +kpi("Preparo médio",fmtMin(ag.prep),"da entrada ao pronto · meta "+META_PREP+" min")
   +kpi("Entrega média",fmtMin(ag.ent),"do pedido à porta · meta "+META_ENT+" min")
   +kpi("CMV",pct(ag.cmvPct,1),"custo dos ingredientes sobre a venda · alvo até "+pct(CMV_META,0))
   +kpi("Faturado",brl(ag.v),brl(ag.taxas)+" ficaram em comissões e taxas","accent")
   +'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Agora na cozinha</h2><a class="btn sm" href="#pedidos">Abrir pedidos</a></div>'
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
   +(S.un==="todas"?'<section class="panel"><div class="panel-h"><h2>Por unidade</h2><p>'+perNome()+'</p></div><div class="tablewrap"><table><thead><tr><th>Unidade</th><th class="r">Pedidos</th><th class="r">Faturado</th><th class="r">Ticket</th><th class="r">Preparo</th><th class="r">CMV</th></tr></thead><tbody>'
     +unRows.map(([u,a])=>'<tr><td>'+unTag(u.id)+'</td><td class="r">'+int(a.n)+'</td><td class="r">'+brl(a.v)+'</td><td class="r">'+brl2(a.ticket)+'</td><td class="r">'+fmtMin(a.prep)+'</td><td class="r">'+pct(a.cmvPct,1)+'</td></tr>').join("")+'</tbody></table></div></section>'
    :'<section class="panel"><div class="panel-h"><h2>Pedidos por hora hoje</h2><p>'+esc(unDe(S.un).nome)+'</p></div>'+barChart(horas.map(h=>({l:h+"h",v:hcnt[h]||0,on:h===hh})),int,true)+'</section>')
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
  return head("Pedidos e cozinha","Todos os pedidos numa tela só","iFood, cardápio próprio, WhatsApp e salão no mesmo quadro, com o relógio de cada pedido. Toque no botão do cartão para passar de etapa ou no cartão para ver a comanda.",'<button class="btn pri" data-act="novoPedido">Lançar pedido</button>')
   +stateMsg()+exemploBanner()
   +'<div class="kpis">'+kpi("Na fila agora",int(at.length),int(at.filter(p=>p.status==="novo").length)+" esperando aceite")+kpi("Atrasados",int(atras),"passaram do tempo da etapa")+kpi("Preparo médio hoje",fmtMin(prep),feitos.length?pct(noPrazo/feitos.length,0)+" dentro de "+META_PREP+" min":"meta "+META_PREP+" min")+kpi("Cancelados hoje",int(canc.length),canc.length?brl(canc.reduce((a,p)=>a+N(p.total),0))+" que não entraram":"nenhum")+kpi("Pedidos hoje",int(hoje.filter(p=>p.status!=="cancelado").length),brl(hoje.filter(p=>p.status!=="cancelado").reduce((a,p)=>a+N(p.total),0))+" faturados","accent")+'</div>'
   +'<div class="chips-filter">'+[["todos","Todos"],["delivery","Delivery"],["balcao","Salão e retirada"]].map(([v,l])=>'<button data-act="pedVer" data-v="'+v+'" class="'+(S.pedVer===v?"on":"")+'">'+l+'</button>').join("")+'</div>'
   +'<div class="board">'+cols.map(c=>'<div class="col" data-col="'+c.k+'"><div class="col-h"><b>'+esc(c.l)+' · '+c.tot+'</b><span>'+(c.k==="entregue"?"últimos":"")+'</span></div>'
     +(c.it.length?c.it.map(p=>cardPedido(p,c.k==="entregue")).join(""):'<p class="faint" style="padding:4px">Vazio</p>')+'</div>').join("")+'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Cancelados hoje</h2><p>'+canc.length+'</p></div>'+(canc.length?'<ul class="wlist">'+canc.map(p=>'<li><span><b>#'+esc(p.num)+'</b> '+esc(p.cliente||"")+' · '+canalTag(p.canal)+'<br><span class="faint">'+esc(p.motivo||"sem motivo anotado")+' · '+esc(hora(p.criadoEm))+'</span></span><b class="num">'+brl2(p.total)+'</b></li>').join("")+'</ul>':'<div class="empty">Nenhum cancelamento hoje.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Tempo por etapa</h2><p>pedidos de hoje</p></div>'
   +barras([["Até aceitar",media(hoje.filter(p=>p.preparoEm).map(p=>minEntre(p.criadoEm,p.preparoEm)))||0],["Na chapa",media(feitos.filter(p=>p.preparoEm).map(p=>minEntre(p.preparoEm,p.prontoEm)))||0],["Esperando motoboy",media(hoje.filter(p=>p.saiuEm&&p.prontoEm).map(p=>minEntre(p.prontoEm,p.saiuEm)))||0],["No caminho",media(hoje.filter(p=>p.saiuEm&&p.entregueEm).map(p=>minEntre(p.saiuEm,p.entregueEm)))||0]],v=>fmtMin(v),"petrol")
   +'<p class="faint">O tempo parado entre o pronto e a saída é o que mais esfria o lanche. Se ele subir, falta motoboy no horário de pico.</p></section></div>';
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
  return head("Entregas e motoboys","Do balcão até a porta","Quem está esperando motoboy, quem está na rua, quanto tempo leva cada bairro e quanto pagar a cada entregador no fim da noite.",'<button class="btn" data-act="novoMotoboy">Cadastrar motoboy</button>')
   +stateMsg()+exemploBanner("Motoboys, bairros, tempos e valores são de exemplo. As taxas de entrega por bairro precisam ser conferidas com a Hippo's.")
   +'<div class="kpis">'+kpi("Esperando motoboy",int(prontos.length),prontos.length?"o mais antigo há "+Math.round(Math.max(...prontos.map(p=>minDesde(p.prontoEm))))+" min":"ninguém parado")+kpi("Na rua agora",int(rota.length),int(motos.filter(m=>rota.some(p=>p.motoboy===m.nome)).length)+" motoboys rodando")+kpi("Entrega média hoje",fmtMin(tm),ent.length?pct(ent.filter(p=>minEntre(p.criadoEm,p.entregueEm)<=META_ENT).length/ent.length,0)+" dentro de "+META_ENT+" min":"meta "+META_ENT+" min")+kpi("Taxa de entrega cobrada",brl(taxaCob),"hoje, "+int(proprio.length)+" entregas com motoboy da casa")+kpi("A pagar aos motoboys",brl(custoMot),"diária mais valor por entrega, hoje","accent")+'</div>'
   +'<div class="grid2">'
   +'<section class="panel"><div class="panel-h"><h2>Saindo agora</h2><p>'+(prontos.length+rota.length)+' pedido'+(prontos.length+rota.length===1?"":"s")+'</p></div>'+(prontos.length+rota.length?'<ul class="entregas">'+prontos.concat(rota).map(linha).join("")+'</ul>':'<div class="empty">Nenhuma entrega na rua agora.</div>')+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Motoboys hoje</h2><p>fechamento da noite</p></div>'
   +(motos.length?'<div class="tablewrap"><table><thead><tr><th>Motoboy</th><th class="r">Entregas</th><th class="r">Na rua</th><th class="r">Tempo médio</th><th class="r">A pagar</th></tr></thead><tbody>'+motos.map(m=>{const ps=hoje.filter(p=>p.motoboy===m.nome);const e=ps.filter(p=>p.entregueEm);return '<tr><td><b>'+esc(m.nome)+'</b><div class="faint">'+esc(m.tipo)+(S.un==="todas"?" · "+esc(unDe(m.un).curto):"")+'</div></td><td class="r">'+int(ps.filter(p=>p.saiuEm).length)+'</td><td class="r">'+int(ps.filter(p=>p.status==="rota").length)+'</td><td class="r">'+fmtMin(media(e.map(p=>minEntre(p.saiuEm,p.entregueEm))))+'</td><td class="r"><b>'+brl(pagar(m))+'</b><div class="faint">'+brl(m.diaria)+' + '+brl2(m.porEntrega)+'/entrega</div></td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">Nenhum motoboy cadastrado.</div>')
   +'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Bairros atendidos</h2><p>taxa cobrada, tempo esperado e o real de hoje</p></div><div class="tablewrap"><table><thead><tr><th>Bairro</th><th class="r">Taxa</th><th class="r">Tempo de moto</th><th class="r">Pedidos hoje</th><th class="r">Trajeto real hoje</th></tr></thead><tbody>'
   +bairros.map(x=>'<tr><td><b>'+esc(x.b)+'</b>'+(S.un==="todas"?" "+unTag(x.u.id):"")+'</td><td class="r">'+brl2(x.tx)+'</td><td class="r">'+x.mi+' min</td><td class="r">'+int(x.n)+'</td><td class="r">'+(x.t!=null?'<span class="'+(x.t>x.mi*1.5?"txt-bad":"")+'">'+fmtMin(x.t)+'</span>':"—")+'</td></tr>').join("")+'</tbody></table></div>'
   +'<p class="faint">Pedido do iFood com entrega do iFood não aparece aqui: quem leva é o entregador do app. Juntar dois pedidos do mesmo bairro na mesma saída economiza motoboy no pico.</p></section>';
}

function engClasse(mg,q,mgMed,qMed){return q>=qMed?(mg>=mgMed?"estrela":"burro"):(mg>=mgMed?"enigma":"cao")}
const ENG={estrela:["Estrelas","Vende muito e sobra bem. Manter, não mexer na receita.","good"],burro:["Burros de carga","Vende muito, mas sobra pouco. Rever ficha ou subir um pouco o preço.","mid"],enigma:["Quebra-cabeças","Sobra bem, mas vende pouco. Melhorar a foto, a descrição ou pôr em destaque.","neutral"],cao:["Para repensar","Vende pouco e sobra pouco. Refazer ou tirar do cardápio.","bad"]};
function vCardapio(){
  const ag=agreg(),vend=vendidosPorProduto(ag);
  const ps=S.produtos.filter(p=>p.ativo!==false);
  const cats=["Todos",...MENU.map(c=>c.n)];
  const linhas=ps.map(p=>{const c=custoDe(p.id,""),pr=N(p.p),pi=precoDe(p,"","iFood");return {p,c,pr,pi,cmv:pr?c/pr:0,mg:pr-c,mgI:pi*(1-TAXA.iFood)-c,q:vend[p.id]||0,cat:(MENU.find(m=>m.items.some(i=>i.id===p.id))||{}).n||""}});
  const comVenda=linhas.filter(l=>l.cat!=="Bebidas");
  const qMed=media(comVenda.map(l=>l.q))||0,mgMed=media(comVenda.map(l=>l.mg))||0;
  comVenda.forEach(l=>l.eng=engClasse(l.mg,l.q,mgMed,qMed));
  const totQ=comVenda.reduce((a,l)=>a+l.q,0);
  const cmvMed=totQ?comVenda.reduce((a,l)=>a+l.cmv*l.q,0)/totQ:media(comVenda.map(l=>l.cmv));
  const pausados=S.produtos.filter(p=>Object.values(p.pausado||{}).some(Boolean));
  const lista=linhas.filter(l=>S.cardFiltro==="Todos"||l.cat===S.cardFiltro);
  return head("Cardápio e CMV","Quanto sobra em cada lanche","O cardápio real do delivery com a ficha técnica de cada item: quanto custa montar, quanto sobra na loja e quanto sobra no iFood depois da comissão. Toque em “Ficha” para ajustar gramagem e custo.",'')
   +stateMsg()+exemploBanner("Nomes, fotos e preços da loja são os do cardápio real (Cardápio Web, 06/12). Gramagens, custos dos insumos e o acréscimo no iFood são de exemplo até a Hippo's passar as fichas e as notas de compra.")
   +'<div class="kpis">'+kpi("Itens no cardápio",int(ps.length),int(pausados.length)+" pausado"+(pausados.length===1?"":"s")+" agora")+kpi("CMV do que vendeu",pct(cmvMed,1),"ponderado pelas vendas, alvo até "+pct(CMV_META,0))+kpi("Acima de 35%",int(comVenda.filter(l=>l.cmv>.35).length),"itens com custo alto para o preço")+kpi("Sobra média por lanche",brl2(mgMed),"preço da loja menos ingredientes")+kpi("No iFood sobra",brl2(media(comVenda.map(l=>l.mgI))),"por item, depois de "+pct(TAXA.iFood,1)+" de comissão","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Engenharia de cardápio</h2><p>'+perNome()+' · vendas × quanto sobra</p></div><div class="eng">'
   +Object.keys(ENG).map(k=>{const it=comVenda.filter(l=>l.eng===k).sort((a,b)=>b.q-a.q);return '<div class="eng-q '+k+'"><div class="eng-h"><span class="chip '+ENG[k][2]+'">'+ENG[k][0]+' · '+it.length+'</span></div><p class="faint">'+ENG[k][1]+'</p><div class="eng-l">'+it.slice(0,6).map(l=>'<span>'+esc(l.p.n)+'</span>').join("")+(it.length>6?'<span class="faint">+'+(it.length-6)+'</span>':"")+'</div></div>'}).join("")
   +'</div></section>'
   +'<div class="chips-filter">'+cats.map(c=>'<button data-act="cardFiltro" data-v="'+esc(c)+'" class="'+(S.cardFiltro===c?"on":"")+'">'+esc(c)+'</button>').join("")+'</div>'
   +'<section class="panel"><div class="tablewrap"><table class="tcard"><thead><tr><th>Item</th><th class="r">Loja</th><th class="r">iFood</th><th class="r">Custo</th><th class="r">CMV</th><th class="r">Sobra loja</th><th class="r">Sobra iFood</th><th class="r">Vendidos</th><th>Ações</th></tr></thead><tbody>'
   +lista.map(l=>{const n=l.cmv>.35?"bad":l.cmv>CMV_META?"mid":"good";const pz=l.p.pausado||{};return '<tr><td><div class="mini">'+thumb(l.p)+'<span><b>'+esc(l.p.n)+'</b><br><span class="faint">'+esc(l.cat)+(l.eng?' · '+esc(ENG[l.eng][0].replace(/s( |$)/g,"$1").replace("Para repensar","Repensar")):"")+'</span></span></div></td>'
     +'<td class="r">'+brl2(l.pr)+'</td><td class="r">'+brl2(l.pi)+'</td><td class="r">'+brl2(l.c)+'</td><td class="r"><span class="chip '+n+'">'+pct(l.cmv,0)+'</span></td><td class="r">'+brl2(l.mg)+'</td><td class="r">'+brl2(l.mgI)+'</td><td class="r">'+int(l.q)+'</td>'
     +'<td><div class="tacts"><button class="btn sm" data-act="ficha" data-id="'+esc(l.p.id)+'">Ficha</button>'+UNIDADES.map(u=>'<button class="btn sm tog '+(pz[u.id]?"off":"on")+'" data-act="pausar" data-id="'+esc(l.p.id)+'" data-un="'+u.id+'" aria-pressed="'+(pz[u.id]?"true":"false")+'" title="'+(pz[u.id]?"Pausado na ":"No ar na ")+esc(u.nome)+'. Toque para '+(pz[u.id]?"reativar":"pausar")+'">'+esc(u.curto)+(pz[u.id]?" pausado":"")+'</button>').join("")+'</div></td></tr>'}).join("")
   +'</tbody></table></div><p class="faint">Box = burger + batata palito + refri. Duplo = mais uma carne de 120 g e mais queijo. O custo dessas versões entra no CMV do período pelas vendas de cada uma.</p></section>';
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
  return head("Estoque e compras","O que tem na "+esc(u.curto)+" e o que pedir","O estoque baixa sozinho a cada lanche vendido, pela ficha técnica. A lista de compras sai pronta por fornecedor, com quanto pedir para uma semana.",(S.un==="todas"?'<div class="seg">'+UNIDADES.map(x=>'<button data-act="estUn" data-v="'+x.id+'" class="'+(un===x.id?"on":"")+'">'+esc(x.nome)+'</button>').join("")+'</div>':"")+'<button class="btn pri" data-act="entradaIns">Lançar compra</button>')
   +stateMsg()+exemploBanner("Insumos, saldos, consumo e fornecedores são de exemplo. Com as notas de compra e uma contagem inicial, o painel passa a mostrar o estoque real de cada unidade.")
   +'<div class="kpis">'+kpi("Para comprar",int(comprar.length),int(comprar.filter(i=>statusIns(i,un,cons).nivel==="bad").length)+" com urgência")+kpi("Valor em estoque",brl(valor),"pelo custo de compra")+kpi("Compras",brl(compras),perNome())+kpi("Perdas",brl(perdas),perNome()+(compras?", "+pct(perdas/compras,1)+" das compras":""))+kpi("Carne angus",fmtQtd(saldoIns(insDe("blend")||{},un),"g"),"dá para "+num1(saldoIns(insDe("blend")||{},un)/Math.max(N(cons.blend),1))+" dias de venda","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Lista de compras</h2><p>para uma semana de venda, por fornecedor</p></div>'
   +(Object.keys(forn).length?'<div class="forns">'+Object.entries(forn).map(([f,its])=>{const msg="Olá! Pedido da Hippo's Burger "+u.nome+" ("+u.end+"):\n"+its.map(i=>"- "+i.n+": "+fmtQtd(sugerido(i),i.un)).join("\n")+"\nPode entregar amanhã até as 10h?";      return '<div class="forn"><div class="panel-h"><b>'+esc(f)+'</b><span class="faint">'+its.length+' ite'+(its.length===1?"m":"ns")+' · '+brl(its.reduce((a,i)=>a+sugerido(i)*N(i.custo),0))+'</span></div><ul class="wlist">'+its.map(i=>'<li><span>'+esc(i.n)+'<br><span class="faint">tem '+fmtQtd(saldoIns(i,un),i.un)+'</span></span><b class="num">'+fmtQtd(sugerido(i),i.un)+'</b></li>').join("")+'</ul>'+'<button class="btn sm" data-act="copiarPedido" data-msg="'+esc(msg)+'">Copiar pedido</button></div>'}).join("")+'</div>':'<div class="empty">Nada abaixo do mínimo.</div>')+'</section>'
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
  const msgDe=c=>{const s=segCli(c),f=(prodDe(c.fav)||{}).n||"seu lanche";
    if(s==="Fã sumido"||s==="Sumido")return "Oi, "+primeiro(c.nome)+"! Faz tempo que você não pede na Hippo's e o "+f+" tá com saudade. Pra voltar, use o cupom VOLTA15 no nosso cardápio: 15% off no seu próximo pedido, até domingo. 🦛🍔";
    if(N(c.selos)>=FIDELIDADE)return "Oi, "+primeiro(c.nome)+"! Você completou "+FIDELIDADE+" selos na Hippo's: o próximo 554 Traduca é por nossa conta. É só pedir pelo cardápio e avisar na observação. 🦛";
    if(s==="Novo")return "Oi, "+primeiro(c.nome)+"! Obrigado pelo primeiro pedido na Hippo's. Pedindo direto pelo nosso cardápio você junta selos: a cada "+FIDELIDADE+" pedidos, um burger grátis. 🍔";
    return "Oi, "+primeiro(c.nome)+"! Valeu por pedir de novo na Hippo's. Você já tem "+(N(c.selos)%FIDELIDADE)+" de "+FIDELIDADE+" selos para o burger grátis. 🦛"};
  return head("Clientes e fidelidade","Quem pede e quem sumiu","Cada cliente do cardápio próprio, do WhatsApp e do salão, com quantas vezes pediu, o lanche favorito e os selos da fidelidade. Quem pedia sempre e parou recebe um cupom para voltar.",'<button class="btn pri" data-act="novoCliente">Cadastrar cliente</button>')
   +stateMsg()+exemploBanner("Clientes, pedidos e selos são de exemplo. A regra da fidelidade ("+FIDELIDADE+" pedidos = 1 Traduca) é uma sugestão para a Hippo's aprovar.")
   +'<div class="kpis">'+kpi("Pediram no período",int(ativos.length),int(novos.length)+" pela primeira vez")+kpi("Voltaram",ativos.length?pct(volt.length/ativos.length,0):"—","dos clientes do período já tinham pedido antes")+kpi("Fãs",int(fas.length),"5 pedidos ou mais")+kpi("Fãs sumidos",int(fsum.length),"pediam sempre e pararam há 30 dias")+kpi("Prêmio para resgatar",int(premio.length),"completaram "+FIDELIDADE+" selos","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Cliente do iFood é do iFood</h2></div><p class="muted">O iFood não passa o telefone de quem pede, e cada pedido leva '+pct(TAXA.iFood,1)+'. O caminho é trazer esse cliente para o cardápio próprio: um cartão no saquinho com o QR code e o cupom <b>PRIMEIRA10</b>. A partir daí ele entra nesta lista e começa a juntar selos.</p>'
   +barras([["iFood",cs.filter(c=>c.canal==="iFood").length,CANAL_COR.iFood],["Cardápio próprio",cs.filter(c=>c.canal==="Cardápio próprio").length,CANAL_COR["Cardápio próprio"]],["WhatsApp",cs.filter(c=>c.canal==="WhatsApp").length,CANAL_COR.WhatsApp],["Salão",cs.filter(c=>c.canal==="Salão").length,CANAL_COR["Salão"]]])+'<p class="faint">Por onde cada cliente pede mais vezes.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Lanche favorito dos fãs</h2><p>quem pediu 5 vezes ou mais</p></div>'+barras(Object.entries(fas.reduce((m,c)=>{const n=(prodDe(c.fav)||{}).n||"?";m[n]=(m[n]||0)+1;return m},{})).sort((a,b)=>b[1]-a[1]).slice(0,6))+'</section></div>'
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
   +stateMsg()+exemploBanner("Cupons e números são de exemplo. As promoções de verdade da Hippo's entram aqui quando o Cardápio Web for conectado.")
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
  return head("Avaliações","O que estão falando","As notas do iFood e do Google das duas unidades num lugar só. Responder rápido, com nome e sem desculpa pronta, segura a nota e o cliente.")
   +stateMsg()+exemploBanner("Avaliações de exemplo. Com o iFood e o Perfil da Empresa no Google conectados, as reais caem aqui sozinhas.")
   +'<div class="kpis">'+kpi("Nota média",med(noPer)!=null?num1(med(noPer))+" ★":"—",noPer.length+" avaliações nos últimos "+Math.max(per,30)+" dias")+kpi("iFood",med(noPer.filter(a=>a.origem==="iFood"))!=null?num1(med(noPer.filter(a=>a.origem==="iFood")))+" ★":"—","nota dos pedidos do app")+kpi("Google",med(noPer.filter(a=>a.origem==="Google"))!=null?num1(med(noPer.filter(a=>a.origem==="Google")))+" ★":"—","quem procura hamburgueria no Maps vê esta")+kpi("Sem resposta",int(av.filter(a=>!a.resposta).length),int(av.filter(a=>!a.resposta&&N(a.nota)<=3).length)+" delas são de 1 a 3 estrelas")+kpi("Reclamação nº 1",Object.keys(mot).length?Object.entries(mot).sort((a,b)=>b[1]-a[1])[0][0]:"—",Object.keys(mot).length?Object.entries(mot).sort((a,b)=>b[1]-a[1])[0][1]+" das notas baixas":"sem notas baixas","accent")+'</div>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Por que a nota caiu</h2><p>motivos nas avaliações de 1 a 3 estrelas</p></div>'+barras(Object.entries(mot).sort((a,b)=>b[1]-a[1]),null,"bad")+'<p class="faint">“Chegou frio” e “atraso” quase sempre vêm do tempo parado esperando motoboy. Veja em Entregas.</p></section>'
   +'<section class="panel"><div class="panel-h"><h2>Por unidade</h2></div>'+barras(UNIDADES.map(u=>{const a=noPer.filter(x=>x.un===u.id);return [u.nome+" · "+a.length,med(a)||0,u.cor]}),v=>num1(v)+" ★")+'</section></div>'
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
   +stateMsg()+exemploBanner("Comissões, campanhas e números são de exemplo até o iFood, o Cardápio Web e o Meta serem conectados.")
   +'<div class="kpis">'+kpi("Faturado",brl(ag.v),perNome())+kpi("Comissões e taxas",brl(ag.taxas),ag.v?pct(ag.taxas/ag.v,1)+" do faturado":"—")+kpi("Pedidos no iFood",ag.n?pct(ifd.n/ag.n,0):"—",brl(ifd.v*TAXA.iFood)+" de comissão")+kpi("Investido em anúncio",brl(inv),pedA?brl2(inv/pedA)+" por pedido":"no mês")+kpi("Se 20% do iFood viesse direto",brl(migr),"ficaria na casa "+perNome(),"accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Resultado por canal</h2><p>'+perNome()+'</p></div><div class="tablewrap"><table><thead><tr><th>Canal</th><th class="r">Pedidos</th><th class="r">Faturado</th><th class="r">Ticket</th><th class="r">Comissão e taxas</th><th class="r">Fica na casa</th></tr></thead><tbody>'
   +linhas.sort((a,b)=>b.v-a.v).map(x=>'<tr><td>'+canalTag(x.c)+'<div class="faint">'+esc(TAXA_TXT[x.c]||"")+'</div></td><td class="r">'+int(x.n)+'</td><td class="r">'+brl(x.v)+'</td><td class="r">'+brl2(x.v/Math.max(x.n,1))+'</td><td class="r">'+brl(x.t)+'</td><td class="r"><b>'+brl(x.v-x.t)+'</b></td></tr>').join("")
   +'</tbody></table></div></section>'
   +'<section class="panel"><div class="panel-h"><h2>Campanhas</h2><p>Bom: pedido até R$ 8 de anúncio · Na média: até R$ 15</p></div>'
   +(camp.length?'<div class="tablewrap"><table><thead><tr><th>Campanha</th><th>Mês</th><th class="r">Investido</th><th class="r">Alcance</th><th class="r">Cliques</th><th class="r">Pedidos</th><th class="r">Vendas</th><th>Resultado</th></tr></thead><tbody>'
    +camp.map(c=>{const v=veredCanal(c);return '<tr><td><b>'+esc(c.nome)+'</b><div class="faint">'+esc(c.plataforma)+(c.un?" · "+esc(unDe(c.un).curto):"")+'</div></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+brl(c.investimento)+'</td><td class="r">'+int(c.alcance)+'</td><td class="r">'+int(c.cliques)+'</td><td class="r">'+int(c.pedidos)+'</td><td class="r">'+brl(c.vendas)+'</td><td><span class="chip '+v.nivel+'">'+esc(v.rot)+'</span><div class="faint" style="margin-top:4px;max-width:28ch">'+esc(v.txt)+'</div></td></tr>'}).join("")
    +'</tbody></table></div>':'<div class="empty">Nenhuma campanha neste período.</div>')+'</section>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Investimento por mês</h2><p>anúncios pagos</p></div>'+barChart(Object.keys(invMes).sort().slice(-6).map(k=>({l:mesNome(k),v:invMes[k]})),brl)+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Para tirar pedido do iFood</h2></div><ul class="wlist"><li><span>Cartão no saquinho com QR code do cardápio e cupom PRIMEIRA10</span></li><li><span>Link do cardápio próprio fixo na bio e nos stories</span></li><li><span>Anúncio no Meta para 3 km de cada unidade, das 18h às 23h</span></li><li><span>Fidelidade só no cardápio próprio: '+FIDELIDADE+' pedidos, 1 Traduca</span></li><li><span>Delivery da madrugada (até 4h) em destaque: pouca concorrência nesse horário</span></li></ul></section></div>';
}

function vInstagram(){
  const ig=S.instagram.slice().sort((a,b)=>String(a.mes).localeCompare(String(b.mes)));
  const u=ig[ig.length-1]||{},p=ig[ig.length-2]||{};
  const cresc=p.seguidores?N(u.seguidores)-N(p.seguidores):0;
  const org=S.campanhas.filter(c=>c.plataforma==="Instagram (sem anúncio)").sort((a,b)=>String(b.mes).localeCompare(String(a.mes)));
  const FOTOS=[["hippos","O lanche da casa: abacaxi empanado e bacon"],["cheese","Queijo especial empanado, o puxa-queijo"],["monster","Quatro carnes smash: desafio da semana"],["cheddar","Pão australiano e cebola caramelizada"],["canes","Frango crocante com molho Cane's"],["fritasqb","Fritas com queijo e bacon para dividir"],["shakenutella","Shake de Nutella, 330 ml"],["browniechurros","Brownie de churros: 10 segundos no micro-ondas"]];
  return head("Instagram",esc(LOJA.ig),"Crescimento do perfil e o que os posts trouxeram de pedido. Vídeo de queijo escorrendo e de carne na chapa é o que mais vende hamburgueria.")
   +stateMsg()+exemploBanner("Seguidores, alcance e pedidos por post são de exemplo até o Instagram ser conectado. As fotos abaixo são do cardápio real, prontas para virar post.")
   +'<div class="kpis">'+kpi("Seguidores",int(u.seguidores),(cresc>=0?"+":"")+int(cresc)+" no último mês")+kpi("Alcance no mês",int(u.alcance),"contas que viram algum post")+kpi("Cliques no link",int(u.cliques),"para o cardápio próprio")+kpi("Posts no mês",int(u.posts),"meta sugerida: 4 reels por semana")+kpi("Pedidos vindos do perfil",int(u.pedidos),"pelo link da bio e stories","accent")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Fotos do cardápio para postar</h2><p>do Cardápio Web da Hippo\'s</p></div><div class="igrid">'+FOTOS.map(([f,t])=>{const pr=prodDe(f);return '<div class="igp"><img src="img/menu/'+f+'.webp" alt="" loading="lazy"><span><b>'+esc(pr?pr.n:"")+'</b>'+esc(t)+'</span></div>'}).join("")+'</div></section>'
   +'<div class="grid2"><section class="panel"><div class="panel-h"><h2>Seguidores</h2><p>ao fim de cada mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.seguidores)})),v=>v>=1000?(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil":int(v))+'</section>'
   +'<section class="panel"><div class="panel-h"><h2>Pedidos vindos do perfil</h2><p>por mês</p></div>'+barChart(ig.slice(-6).map(i=>({l:mesNome(i.mes),v:N(i.pedidos)})),int)+'</section></div>'
   +'<section class="panel"><div class="panel-h"><h2>Posts que trouxeram pedido</h2></div>'+(org.length?'<div class="tablewrap"><table><thead><tr><th>Post</th><th>Mês</th><th class="r">Alcance</th><th class="r">Pedidos</th></tr></thead><tbody>'+org.map(c=>'<tr><td><b>'+esc(c.nome)+'</b></td><td>'+esc(mesNome(c.mes))+'</td><td class="r">'+int(c.alcance)+'</td><td class="r">'+int(c.pedidos)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Sem posts lançados.</div>')+'</section>';
}

function vEquipe(){
  const pessoas=[["Dono da Hippo's","Sócio","Administrador","Vê e edita tudo nas duas unidades, inclusive custos e faturamento"],["Gerente Vila Carrão","Gerente","Unidade","Pedidos, estoque, motoboys e caixa só da Vila Carrão"],["Gerente Mooca","Gerente","Unidade","Pedidos, estoque, motoboys e caixa só da Mooca"],["Atendimento e caixa","Balcão e WhatsApp","Pedidos","Lança e acompanha pedidos e clientes. Não vê custo nem faturamento"],["Cozinha","Chapa e montagem","Tela da cozinha","Só a fila de pedidos e as comandas"],["Hector Oliveira","Marketing e tecnologia","Agência","Anúncios, Instagram, cupons, avaliações e integrações"]];
  return head("Unidades e equipe","Duas casas, um painel","Cada unidade com o próprio estoque, motoboys e caixa. Gerente vê só a sua; o dono vê as duas lado a lado.")
   +'<div class="unis">'+UNIDADES.map(u=>'<section class="panel uni" style="--u:'+u.cor+'"><div class="panel-h"><h2>'+esc(u.nome)+'</h2><span class="chip '+(u.salao?"good":"neutral")+'">'+(u.salao?"Salão e delivery":"Delivery e retirada")+'</span></div><ul class="wlist"><li><span>Endereço</span><b>'+esc(u.end)+'</b></li><li><span>WhatsApp</span><b>'+esc(u.tel)+'</b></li><li><span>Horário</span><b>'+esc(u.horario)+'</b></li><li><span>Bairros atendidos</span><b>'+BAIRROS[u.id].length+'</b></li><li><span>Motoboys</span><b>'+S.motoboys.filter(m=>m.un===u.id).length+'</b></li></ul></section>').join("")+'</div>'
   +'<section class="panel"><div class="panel-h"><h2>Quem acessa o quê</h2><p>perfis sugeridos</p></div><div class="tablewrap"><table><thead><tr><th>Pessoa</th><th>Função</th><th>Perfil</th><th>Pode</th></tr></thead><tbody>'
   +pessoas.map(([n,f,p,o])=>'<tr><td><div style="display:flex;align-items:center;gap:10px"><span class="avi">'+esc(iniciais(n))+'</span><b>'+esc(n)+'</b></div></td><td>'+esc(f)+'</td><td><span class="tag">'+esc(p)+'</span></td><td class="muted">'+esc(o)+'</td></tr>').join("")
   +'</tbody></table></div><p class="faint">A tela da cozinha pode ficar num tablet ao lado da chapa, só com a fila de pedidos. Peça ao Hector para criar os acessos.</p></section>';
}
function vConexoes(){
  const c=(nome,status,nivel,oque,precisa)=>'<section class="panel"><div class="panel-h"><h2>'+nome+'</h2><span class="chip '+nivel+'">'+status+'</span></div><p class="muted">'+oque+'</p><div><b style="font-size:.84rem">O que falta:</b><ul>'+precisa.map(p=>'<li>'+p+'</li>').join("")+'</ul></div></section>';
  return head("Integrações","De onde vêm os dados","Cada conexão abaixo troca os exemplos pelos números de verdade.")
   +'<section class="panel"><div class="panel-h"><h2>Caminho de um pedido</h2></div><div class="flow"><span class="n">iFood, cardápio, WhatsApp ou salão</span><span class="a">→</span><span class="n">Aceito e na chapa</span><span class="a">→</span><span class="n">Pronto</span><span class="a">→</span><span class="n">Motoboy</span><span class="a">→</span><span class="n">Entregue</span><span class="a">→</span><span class="n">Avaliação e selo</span></div><p class="faint">Cada lanche vendido baixa os insumos pela ficha técnica. O cliente do cardápio próprio ganha selo; o do iFood recebe o cartão com cupom para pedir direto da próxima vez.</p></section>'
   +'<div class="conn">'
   +c("iFood","Aguardando acesso","neutral","Os pedidos do iFood caem no quadro sozinhos, com aceite, pronto e despacho daqui. Traz também a nota e as avaliações.",["Acesso ao Portal do Parceiro das duas lojas","Ligar por um integrador homologado do iFood"])
   +c("Cardápio Web (delivery próprio)","Pronto para ligar","mid","O cardápio real já é lido daqui (preços e fotos). Com a integração, os pedidos, clientes e cupons entram no painel.",["Token de integração do Cardápio Web da Hippo's","Confirmar se a Mooca usa a mesma conta"])
   +c("WhatsApp","Em montagem","mid","Atendente que responde na hora, manda o link do cardápio, avisa “saiu para entrega” e pede avaliação no dia seguinte.",["Ligar os números (11) 2659-0333 e (11) 2364-0558","Aprovar as mensagens automáticas"])
   +c("Impressora e tela da cozinha","Pronto para ligar","mid","Comanda impressa ao aceitar o pedido e a fila numa tela ao lado da chapa.",["Modelo da impressora térmica de cada unidade","Um tablet ou TV por cozinha"])
   +c("Caixa, Pix e nota fiscal","Aguardando","neutral","Fechamento do caixa por forma de pagamento e NFC-e de cada pedido.",["Qual maquininha e qual sistema fiscal a Hippo's usa hoje"])
   +c("Google (Perfil da Empresa)","Aguardando acesso","neutral","Nota e avaliações do Maps das duas unidades, com resposta direto daqui.",["Hector como administrador dos dois perfis"])
   +c("Meta Ads e Instagram","Aguardando acesso","neutral","Investimento, alcance e cliques de cada campanha e os números do "+esc(LOJA.ig)+".",["Hector como parceiro no Gerenciador de Negócios"])
   +'</div>';
}
/* ---------- render ---------- */
let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const v=curView();const fn={inicio:vInicio,pedidos:vPedidos,entregas:vEntregas,cardapio:vCardapio,estoque:vEstoque,clientes:vClientes,cupons:vCupons,avaliacoes:vAvaliacoes,marketing:vMarketing,instagram:vInstagram,equipe:vEquipe,conexoes:vConexoes}[v];
  main.innerHTML=fn();
  main.querySelectorAll(".tablewrap table").forEach(t=>{const hs=[...t.querySelectorAll("thead th")].map(h=>h.textContent.trim());t.classList.add("rtable");t.querySelectorAll("tbody tr").forEach(tr=>[...tr.children].forEach((td,i)=>{if(hs[i])td.setAttribute("data-label",hs[i]);if(i>0)td.innerHTML='<div class="cv">'+td.innerHTML+'</div>'}))});
  renderNav();renderTop();})}
/* o relógio dos pedidos anda sozinho */
setInterval(()=>{if(!document.hidden&&!dlg.open&&["inicio","pedidos","entregas"].includes(curView())&&!document.activeElement.closest("select,input"))render()},30000);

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
const unAtual=()=>S.un==="todas"?"carrao":S.un;
const optsItens=()=>[["","—"],...S.produtos.filter(p=>p.ativo!==false).flatMap(p=>variantesDe(p).map(v=>[p.id+"|"+v,nomeItem(p.id,v)+" · "+brl2(precoDe(p,v,""))]))];
/* aceitar o pedido baixa os insumos da unidade pela ficha técnica */
async function baixarEstoque(p){
  const gasto={};(p.itens||[]).forEach(i=>linhasDe(prodDe(i.p),i.v).forEach(([ins,q])=>gasto[ins]=(gasto[ins]||0)+N(q)*N(i.q)));
  if(p.tipo!=="Salão")gasto.saco=(gasto.saco||0)+1;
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
  toast({preparo:"Aceito, foi para a chapa",pronto:"Pronto",rota:"Saiu para entrega",entregue:"Entregue"}[nx[0]]);
}
function comanda(p){
  const u=unDe(p.un);
  let h='<div class="comanda"><div class="cm-h"><div><span class="cm-n">#'+esc(p.num)+'</span> '+canalTag(p.canal)+'</div><span class="faint">'+esc(u.nome)+' · '+esc(hora(p.criadoEm))+'</span></div>'
   +'<p><b>'+esc(p.cliente||"Cliente")+'</b>'+(p.tel?' · '+esc(p.tel):"")+'<br><span class="muted">'+esc(tipoTxt(p))+(p.endereco?" · "+esc(p.endereco):"")+'</span></p>'
   +'<ul class="wlist">'+(p.itens||[]).map(i=>'<li><span>'+(N(i.q)>1?i.q+"× ":"")+esc(nomeItem(i.p,i.v))+'</span><b class="num">'+brl2(N(i.preco)*N(i.q))+'</b></li>').join("")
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
  const f=[{k:"un",l:"Unidade",opts:UNIDADES.map(u=>[u.id,u.nome]),half:1},{k:"canal",l:"Canal",opts:CANAIS,half:1},{k:"tipo",l:"Tipo",opts:["Delivery","Retirada","Salão"],half:1},{k:"mesa",l:"Mesa (salão)",half:1},{k:"cliente",l:"Cliente",half:1},{k:"tel",l:"WhatsApp",t:"tel",half:1},{k:"bairro",l:"Bairro",opts:["",...bs],half:1},{k:"endereco",l:"Endereço",half:1},
    {k:"i1",l:"Item 1",opts:optsItens(),half:1},{k:"q1",l:"Qtd.",t:"number",def:1,half:1},{k:"i2",l:"Item 2",opts:optsItens(),half:1},{k:"q2",l:"Qtd.",t:"number",def:1,half:1},{k:"i3",l:"Item 3",opts:optsItens(),half:1},{k:"q3",l:"Qtd.",t:"number",def:1,half:1},
    {k:"pagamento",l:"Pagamento",opts:PAGAMENTOS,half:1},{k:"cupom",l:"Cupom",half:1},{k:"obs",l:"Observação (sem cebola, ponto da carne…)",area:1}];
  openForm("Lançar pedido",f,{un,canal:"WhatsApp",tipo:"Delivery",pagamento:"Pix",bairro:bs[0]},async d=>{
    const itens=[1,2,3].map(n=>[d["i"+n],N(d["q"+n])||1]).filter(x=>x[0]).map(([k,q])=>{const [pid,v]=k.split("|");return {p:pid,v,q,preco:precoDe(prodDe(pid),v,d.canal)}});
    if(!itens.length)throw new Error("Escolha pelo menos um item");
    const subtotal=itens.reduce((a,i)=>a+i.preco*i.q,0);
    const taxaEntrega=d.tipo==="Delivery"?bairroInfo(d.un,d.bairro)[1]:0;
    const cp=S.cupons.find(c=>c.ativo&&c.codigo.toUpperCase()===String(d.cupom||"").trim().toUpperCase());
    const desconto=cp?(cp.tipo==="%"?subtotal*N(cp.valor)/100:N(cp.valor)):0;
    const num=Math.max(0,...S.pedidos.filter(p=>p.un===d.un).map(p=>N(p.num)))+1;
    const cli=d.tel?S.clientes.find(c=>String(c.tel).replace(/\D/g,"")===String(d.tel).replace(/\D/g,"")):null;
    await add("pedidos",{un:d.un,num,canal:d.canal,tipo:d.tipo,mesa:d.tipo==="Salão"?d.mesa:"",cliente:d.cliente||(d.tipo==="Salão"?"Mesa "+(d.mesa||"?"):"Cliente"),tel:d.tel,clienteId:cli?cli.id:"",bairro:d.tipo==="Delivery"?d.bairro:"",endereco:d.endereco,itens,subtotal,taxaEntrega,desconto:Math.round(desconto*100)/100,cupom:cp?cp.codigo:"",total:Math.round((subtotal+taxaEntrega-desconto)*100)/100,pagamento:d.pagamento,obs:d.obs,status:"novo",criadoEm:now()},true);
    toast("Pedido #"+num+" lançado")});
}
/* ficha técnica: gramagem de cada insumo e preços */
function ficha(p){
  const l=p.ficha||[];
  const f=l.map(([i,q],n)=>{const x=insDe(i)||{n:i,un:""};return {k:"q"+n,l:x.n+" ("+x.un+")",t:"number",half:1}});
  f.push({k:"novoIns",l:"Acrescentar insumo",opts:[["","—"],...S.insumos.map(i=>[i.id,i.n+" ("+i.un+")"])],half:1},{k:"novoQ",l:"Quantidade",t:"number",half:1},{k:"p",l:"Preço na loja (R$)",t:"number",half:1},{k:"acrIfood",l:"Acréscimo no iFood (%)",t:"number",half:1});
  const init={p:p.p,acrIfood:p.acrIfood};l.forEach(([i,q],n)=>init["q"+n]=q);
  const c=custoDe(p.id,"");
  openForm("Ficha técnica · "+p.n,f,init,d=>{const nl=l.map(([i],n)=>[i,N(d["q"+n])]).filter(x=>x[1]>0);if(d.novoIns&&N(d.novoQ))nl.push([d.novoIns,N(d.novoQ)]);return upd("produtos",p.id,{ficha:nl,p:N(d.p),acrIfood:N(d.acrIfood)})},
    "Hoje custa <b>"+brl2(c)+"</b> para montar ("+pct(N(p.p)?c/N(p.p):0,0)+" do preço). Quantidade zero tira o insumo da ficha.");
}

/* ---------- mudanças em selects ---------- */
main.addEventListener("change",async e=>{
  const t=e.target;const a=t.dataset.act,id=t.dataset.id;
  try{
    if(a==="motoboyPed")await upd("pedidos",id,{motoboy:t.value},true);
  }catch(err){toast("Não deu para salvar.");render()}
});

const cliFields=[{k:"nome",l:"Nome",req:1},{k:"tel",l:"WhatsApp",t:"tel",half:1},{k:"un",l:"Unidade",opts:UNIDADES.map(u=>[u.id,u.nome]),half:1},{k:"bairro",l:"Bairro",half:1},{k:"canal",l:"Pede mais por",opts:CANAIS,half:1},{k:"fav",l:"Lanche favorito",opts:[]},{k:"aniver",l:"Aniversário (dia/mês)",half:1},{k:"selos",l:"Selos da fidelidade",t:"number",half:1}];
const cliF=()=>cliFields.map(f=>f.k==="fav"?Object.assign({},f,{opts:[["","—"],...S.produtos.map(p=>[p.id,p.n])]}):f);
const cupFields=[{k:"codigo",l:"Código",req:1,half:1},{k:"canal",l:"Onde vale",opts:["Cardápio próprio","WhatsApp","iFood","Todos"],half:1},{k:"tipo",l:"Tipo",opts:[["%","Porcentagem"],["R$","Valor em reais"]],half:1},{k:"valor",l:"Desconto",t:"number",half:1},{k:"regra",l:"Regra (pedido mínimo, 1 por cliente…)"},{k:"objetivo",l:"Para quê",opts:["Cliente novo","Trazer sumido de volta","Tirar do iFood","Dia fraco","Aniversário","Influenciador"],half:1},{k:"validade",l:"Vale até",t:"date",half:1}];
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
  if(a==="copiarPedido"){const m=b.dataset.msg;(navigator.clipboard?navigator.clipboard.writeText(m):Promise.reject()).then(()=>toast("Pedido copiado. Cole no WhatsApp do fornecedor.")).catch(()=>{openForm("Pedido para o fornecedor",[{k:"m",l:"Copie o texto",area:1}],{m},()=>{})});return}
  if(a==="chamouCli"){silencio(upd("clientes",id,{chamadoEm:now()},true));return}
  if(a==="avancar"){const p=S.pedidos.find(x=>x.id===id);if(p){b.disabled=true;avancar(p).catch(()=>{toast("Não deu para salvar.");render()})}return}
  if(a==="novoPedido")novoPedido();
  if(a==="novoMotoboy")openForm("Cadastrar motoboy",[{k:"nome",l:"Nome",req:1},{k:"un",l:"Unidade",opts:UNIDADES.map(u=>[u.id,u.nome]),half:1},{k:"tipo",l:"Tipo",opts:["Fixo da casa","Freela"],half:1},{k:"diaria",l:"Diária (R$)",t:"number",half:1},{k:"porEntrega",l:"Por entrega (R$)",t:"number",half:1},{k:"tel",l:"WhatsApp",t:"tel"}],{un:unAtual(),tipo:"Freela",diaria:50,porEntrega:6},d=>add("motoboys",d));
  if(a==="ficha"){const p=prodDe(id);if(p)ficha(p)}
  if(a==="pausar"){const p=prodDe(id);if(!p)return;const pz=Object.assign({},p.pausado);pz[b.dataset.un]=!pz[b.dataset.un];silencio(upd("produtos",id,{pausado:pz},true).then(()=>toast((pz[b.dataset.un]?"Pausado":"De volta")+" na "+unDe(b.dataset.un).curto)))}
  if(a==="entradaIns"){const un=estUnAtual();openForm("Lançar compra · "+unDe(un).nome,[{k:"ins",l:"Insumo",opts:insOpts()},{k:"qtd",l:"Quantidade (g, ml ou un)",t:"number",req:1,half:1},{k:"valor",l:"Valor pago (R$)",t:"number",half:1},{k:"nota",l:"Nota fiscal ou fornecedor"}],{},async d=>{const i=insDe(d.ins);if(!i)throw new Error("Escolha o insumo");const es=Object.assign({},i.estoque);es[un]=N(es[un])+N(d.qtd);const upC=N(d.valor)&&N(d.qtd)?{custo:Math.round(N(d.valor)/N(d.qtd)*10000)/10000}:{};await upd("insumos",i.id,Object.assign({estoque:es},upC),true);await add("movs",{un,ins:i.id,tipo:"Compra",qtd:N(d.qtd),valor:N(d.valor)||N(d.qtd)*N(i.custo),motivo:d.nota,data:now()})})}
  if(a==="contagem"){const i=insDe(id);if(!i)return;const un=estUnAtual();openForm("Contagem · "+i.n,[{k:"saldo",l:"Quanto tem de verdade ("+i.un+")",t:"number",req:1,half:1},{k:"minimo",l:"Mínimo ("+i.un+")",t:"number",half:1}],{saldo:Math.round(saldoIns(i,un)),minimo:minIns(i,un)},async d=>{const es=Object.assign({},i.estoque),mn=Object.assign({},i.minimo);const dif=N(d.saldo)-N(es[un]);es[un]=N(d.saldo);mn[un]=N(d.minimo);await upd("insumos",id,{estoque:es,minimo:mn},true);if(Math.round(dif))await add("movs",{un,ins:id,tipo:"Contagem",qtd:dif,valor:dif*N(i.custo),motivo:dif<0?"faltou na contagem":"sobrou na contagem",data:now()})},"O painel calculou "+fmtQtd(saldoIns(i,un),i.un)+" na "+unDe(un).curto+". A diferença fica registrada.")}
  if(a==="perda"){const i=insDe(id);if(!i)return;const un=estUnAtual();openForm("Perda · "+i.n,[{k:"qtd",l:"Quantidade ("+i.un+")",t:"number",req:1,half:1},{k:"motivo",l:"Motivo",opts:["Venceu","Estragou","Caiu ou queimou","Pedido refeito","Consumo da equipe"],half:1}],{},async d=>{const es=Object.assign({},i.estoque);es[un]=Math.max(0,N(es[un])-N(d.qtd));await upd("insumos",id,{estoque:es},true);await add("movs",{un,ins:id,tipo:"Perda",qtd:N(d.qtd),valor:N(d.qtd)*N(i.custo),motivo:d.motivo,data:now()})})}
  if(a==="novoCliente")openForm("Cadastrar cliente",cliF(),{un:unAtual(),canal:"Cardápio próprio",selos:0},d=>add("clientes",Object.assign(d,{pedidos:0,gasto:0,primeiro:now(),ultimo:now()})));
  if(a==="editarCli"){const c=cliDe(id);if(!c)return;openForm("Editar "+c.nome,cliF(),c,d=>upd("clientes",id,d));botaoExcluir("clientes",id,"Cliente removido")}
  if(a==="resgatar"){const c=cliDe(id);if(c)silencio(upd("clientes",id,{selos:N(c.selos)-FIDELIDADE,resgates:N(c.resgates)+1},true).then(()=>toast("Prêmio resgatado")))}
  if(a==="novoCupom")openForm("Criar cupom",cupFields,{canal:"Cardápio próprio",tipo:"%",valor:10,objetivo:"Cliente novo"},d=>add("cupons",Object.assign(d,{codigo:String(d.codigo).toUpperCase().replace(/\s/g,""),ativo:true,usosAntes:0,descontoDado:0,vendas:0,novos:0,criadoEm:now()})));
  if(a==="editarCupom"){const c=S.cupons.find(x=>x.id===id);if(!c)return;openForm("Editar "+c.codigo,cupFields,Object.assign({},c,{validade:dIn(c.validade)}),d=>upd("cupons",id,d));botaoExcluir("cupons",id)}
  if(a==="toggleCupom"){const c=S.cupons.find(x=>x.id===id);if(c)silencio(upd("cupons",id,{ativo:!c.ativo}))}
  if(a==="responder"){const r=S.avaliacoes.find(x=>x.id===id);if(!r)return;const bom=N(r.nota)>=4;
    const sug=bom?"Valeu demais, "+primeiro(r.cliente)+"! Fica o convite para voltar e provar o Hippo's Cheese. 🦛🍔":"Oi, "+primeiro(r.cliente)+", aqui é da Hippo's "+unDe(r.un).curto+". Sentimos muito"+((r.motivos||[]).length?" pelo "+r.motivos[0].toLowerCase():"")+". Já conversamos com a equipe da cozinha e da entrega. Chama a gente no WhatsApp "+unDe(r.un).tel+" que o próximo é por nossa conta.";
    openForm("Responder "+r.cliente,[{k:"resposta",l:"Resposta ("+r.origem+")",area:1,req:1}],{resposta:sug},d=>upd("avaliacoes",id,{resposta:d.resposta,respondidaEm:now()}),'“'+esc(r.texto)+'”')}
  if(a==="novaCampanha")openForm("Lançar números de campanha",campFields,null,d=>add("campanhas",d));
});
/* ---------- topo: período, busca, avisos, conta ---------- */
const $=id=>document.getElementById(id);
const pops=["sinoPop","avPop","buscaPop"];
function closePops(except){pops.forEach(p=>{if(p!==except)$(p).hidden=true})}
$("periodo").addEventListener("change",e=>{S.periodo=e.target.value;try{localStorage.setItem("hb_periodo",S.periodo)}catch(_){}render()});
$("unidade").addEventListener("change",e=>{S.un=e.target.value;try{localStorage.setItem("hb_un",S.un)}catch(_){}render()});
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
function logado(){try{return sessionStorage.getItem("hb_login")==="1"}catch(_){return false}}
const MODO=["api","demo"].includes(window.HB_MODO)?window.HB_MODO:"artifact";
function showLogin(state,erro){
  $("app").hidden=true;$("login").hidden=false;drawGrain();
  const c=$("loginCard");
  let h='<div><h1>Entrar no painel</h1><p class="muted" style="margin-top:6px">Pedidos, cozinha, entregas, CMV, estoque e clientes das duas unidades num lugar só.</p></div>';
  if(MODO==="demo"){
    h+='<div class="who"><div class="pic"><img src="img/hipo-avatar.png" alt=""></div><div><div class="faint">Prévia para aprovação</div><b>Hippo\'s Burger · pedidos de exemplo</b></div></div>'
     +'<button class="btn pri" id="entrar">Entrar na prévia</button>'
     +'<p class="fine">Nesta prévia nada sai do seu aparelho. O que você editar fica salvo só neste navegador.</p>';
    c.innerHTML=h;$("entrar").onclick=()=>{ME.name="Hippo\'s";ME.avatarUrl="img/hipo-avatar.png";ME.ok=true;entrar()};return;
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
  else h+='<div class="banner"><span>Para entrar, acesse com sua conta. O acesso é liberado por convite do dono da Hippo\'s.</span></div>';
  c.innerHTML=h;const b=$("entrar");if(b){b.onclick=entrar}
}
function entrar(){try{sessionStorage.setItem("hb_login","1")}catch(_){}$("login").hidden=true;$("app").hidden=false;renderConta();render()}
async function sair(){try{sessionStorage.removeItem("hb_login")}catch(_){}closePops();if(MODO==="api"){try{await fetch("/api/logout",{method:"POST"})}catch(_){}if(apiTimer)clearInterval(apiTimer)}showLogin()}
function renderConta(){
  $("avPic").innerHTML=picHtml();$("avNome").textContent=ME.name||"Conta";
  $("avPop").innerHTML='<div class="pop-h"><span><b>'+esc(ME.name||"Usuário")+'</b><br><span class="faint">Vila Carrão e Mooca · São Paulo</span></span></div><ul><li><a href="#equipe">Equipe e acessos</a></li><li><a href="#conexoes">Integrações</a></li>'+(MODO==="demo"?'<li><button id="resetBtn">Voltar aos dados de exemplo</button></li>':"")+'<li><button id="sairBtn">Sair</button></li></ul>';
  if($("resetBtn"))$("resetBtn").onclick=()=>{closePops();S.db&&S.db._reset&&S.db._reset();toast("Exemplos restaurados")};
  $("sairBtn").onclick=sair;$("avPop").querySelectorAll("a").forEach(a=>a.onclick=()=>closePops());
}
/* fundo do login: faixas diagonais em petróleo, com um traço mostarda e um vermelho como a língua do hipopótamo */
function drawGrain(){
  const cv=$("grain");if(!cv||$("login").hidden)return;const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;
  const x=cv.getContext("2d");x.scale(dpr,dpr);x.clearRect(0,0,r.width,r.height);
  const M=Math.max(r.width,r.height)*1.6;x.save();x.translate(r.width*.78,r.height*.58);x.rotate(-.21);
  for(let k=-14;k<14;k++){const y=k*34;x.fillStyle=k===2?"rgba(215,154,43,.55)":k===4?"rgba(207,51,57,.5)":"rgba(255,255,255,"+(k%2?.025:.045)+")";x.fillRect(-M/2,y,M,k===2||k===4?7:16)}
  x.restore();
  const g=x.createLinearGradient(0,r.height,r.width,0);g.addColorStop(0,"rgba(1,51,66,1)");g.addColorStop(.55,"rgba(1,51,66,.8)");g.addColorStop(1,"rgba(1,51,66,.1)");x.fillStyle=g;x.fillRect(0,0,r.width,r.height);
}
window.addEventListener("resize",drawGrain);

/* ---------- dados ---------- */
try{const p=localStorage.getItem("hb_periodo");if(p)S.periodo=p;const u=localStorage.getItem("hb_un");if(u)S.un=u}catch(_){}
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
  const KEY="hb_painel_demo_v1";let data=null;const subs={};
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
}/* exemplos: pedidos, clientes, custos, motoboys e números são fictícios; cardápio, preços da loja, fotos, endereços e telefones das unidades são reais */
const SEMENTE_V=4;
function rnd(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const INSUMOS=[
 ["blend","Blend angus (carne)","g",.046,"Frigorífico Zona Leste",1000],["pao","Pão brioche","un",1.2,"Padaria parceira",12],["pao_aus","Pão australiano","un",1.55,"Padaria parceira",12],
 ["qesp","Queijo especial da casa","g",.05,"Laticínios",1000],["qprato","Queijo prato fatiado","g",.042,"Laticínios",1000],["molho_queijo","Molho de queijo","g",.03,"Laticínios",1000],
 ["bacon","Bacon fatiado","g",.05,"Frigorífico Zona Leste",1000],["farofa_bacon","Farofa de bacon","g",.045,"Frigorífico Zona Leste",1000],
 ["frango","Filé de frango empanado","un",2.9,"Frigorífico Zona Leste",20],["tiras","Tiras de frango (finger)","un",.8,"Frigorífico Zona Leste",50],["chickenippos","Bolinho de frango","un",.75,"Frigorífico Zona Leste",50],
 ["veggie","Burger veggie empanado","un",3.6,"Distribuidora de congelados",20],["palito","Batata palito congelada","g",.016,"Distribuidora de congelados",2500],["crinkle","Batata crinkle congelada","g",.019,"Distribuidora de congelados",2500],
 ["onion","Onion rings congelado","g",.034,"Distribuidora de congelados",1000],["coxinha","Mini coxinha","un",.55,"Distribuidora de congelados",100],
 ["abacaxi","Abacaxi (fatia para empanar)","un",.9,"Hortifruti",1],["alface","Alface americana","g",.02,"Hortifruti",500],["tomate","Tomate","g",.01,"Hortifruti",1000],["cebola","Cebola","g",.006,"Hortifruti",1000],["cebola_roxa","Cebola roxa","g",.009,"Hortifruti",1000],["caramel","Cebola caramelizada (preparo)","g",.018,"Hortifruti",1000],
 ["maio","Maionese da casa","g",.018,"Mercearia e molhos",1000],["maio_verde","Maionese verde","g",.022,"Mercearia e molhos",1000],["barbecue","Barbecue","g",.022,"Mercearia e molhos",1000],["ketchup","Ketchup","g",.013,"Mercearia e molhos",1000],["mostarda","Mostarda","g",.013,"Mercearia e molhos",1000],["picles","Picles","g",.03,"Mercearia e molhos",1000],["crispy","Cebola crispy","g",.04,"Mercearia e molhos",1000],["molho_canes","Molho Cane's","g",.026,"Mercearia e molhos",1000],
 ["sorvete","Sorvete de creme","ml",.018,"Sorvetes e doces",5000],["nutella","Nutella","g",.06,"Sorvetes e doces",3000],["kinder","Kinder Bueno","un",2.3,"Sorvetes e doces",30],["ferrero","Ferrero Rocher","un",2.9,"Sorvetes e doces",24],["brownie","Brownie","un",3.2,"Sorvetes e doces",20],["tortinha","Tortinha","un",2.8,"Sorvetes e doces",20],
 ["refri","Refrigerante lata","un",3.1,"Bebidas",12],["suco","Suco Del Valle","un",3.3,"Bebidas",12],["agua","Água","un",1.3,"Bebidas",12],
 ["caixa","Caixa de burger","un",.65,"Embalagens",100],["emb_porcao","Embalagem de porção","un",.55,"Embalagens",100],["copo_shake","Copo de shake com tampa","un",.7,"Embalagens",50],["saco","Saco kraft de delivery","un",.38,"Embalagens",100]];
const FICHAS={
 traduca:"pao1 blend120 qesp30 maio20 caixa1",hippos:"pao1 blend120 qesp30 abacaxi1 bacon30 maio15 caixa1",cheese:"pao1 blend120 qesp60 alface15 maio20 caixa1",xbacon:"pao1 blend120 qesp30 bacon35 maio20 caixa1",
 crispy:"pao1 blend120 qprato25 crispy20 maio20 caixa1",baconzippos:"pao1 blend120 picles15 cebola_roxa20 qesp30 barbecue20 farofa_bacon20 caixa1",cheddar:"pao_aus1 blend120 molho_queijo40 caramel30 caixa1",
 esquinao:"pao1 blend120 qesp30 cebola_roxa15 picles15 ketchup10 mostarda10 caixa1",saladao:"pao1 blend120 qesp30 alface20 tomate30 cebola_roxa10 maio20 caixa1",guys:"pao1 blend120 qesp25 qprato20 cebola30 picles15 maio_verde20 caixa1",pcq:"pao1 blend120 qprato25 caixa1",
 monster:"pao1 blend200 qesp50 caixa1",smash:"pao1 blend100 qesp30 caixa1",melted:"pao1 blend100 bacon25 qesp50 caixa1",smashbacon:"pao1 blend100 qesp30 bacon30 maio15 caixa1",smashcrispy:"pao1 blend100 qprato25 crispy20 maio15 caixa1",
 smashesquinao:"pao1 blend100 qesp30 cebola_roxa15 picles15 ketchup10 mostarda10 caixa1",smashsaladao:"pao1 blend100 qesp30 alface20 tomate30 maio15 caixa1",
 canes:"pao1 frango1 molho_canes30 alface15 caixa1",signature:"pao1 frango1 qprato25 maio20 caixa1",veggie:"pao1 veggie1 qesp30 alface15 tomate25 maio15 caixa1",cheeseveggie:"pao1 veggie1 qesp60 maio15 caixa1",
 fritasqb:"palito300 molho_queijo60 bacon30 emb_porcao1",fingerfritas:"tiras6 palito200 molho_canes40 emb_porcao1",finger:"tiras6 molho_canes40 emb_porcao1",chickenippos:"chickenippos8 emb_porcao1",onion:"onion250 emb_porcao1",coxinha:"coxinha12 emb_porcao1",
 crinkle:"crinkle250 emb_porcao1",palito:"palito250 emb_porcao1",canescopo:"molho_canes300 copo_shake1",
 shakenutella:"sorvete300 nutella40 copo_shake1",shakekinder:"sorvete300 kinder1 nutella15 copo_shake1",shakeferrero:"sorvete300 ferrero1 nutella20 copo_shake1",browcookie:"brownie1 nutella25",brownieoreo:"brownie1 nutella20",browniechurros:"brownie1",tortinha:"tortinha1",
 refri:"refri1",suco:"suco1",agua:"agua1"};
const fichaDe=id=>(FICHAS[id]||"").split(" ").filter(Boolean).map(s=>{const m=s.match(/^([a-z_]+?)(\d+(?:\.\d+)?)$/);return [m[1],Number(m[2])]});
const POP={hippos:14,traduca:12,cheese:10,smash:9,xbacon:8,melted:7,cheddar:6,crispy:5,baconzippos:5,monster:4,pcq:4,smashbacon:4,canes:4,guys:3,esquinao:3,saladao:2,smashcrispy:2,signature:2,veggie:1.5,cheeseveggie:1,smashesquinao:1,smashsaladao:1};
const PORC={fritasqb:5,palito:4,crinkle:3,onion:3,finger:2,fingerfritas:2,chickenippos:2,coxinha:2,canescopo:1};
const DOCE={shakenutella:4,shakekinder:2,shakeferrero:2,browcookie:2,brownieoreo:2,browniechurros:2,tortinha:1};
const BEB={refri:7,suco:2,agua:2};
const HORAS=[[11,3],[12,6],[13,5],[14,3],[15,2],[16,2],[17,3],[18,7],[19,11],[20,13],[21,12],[22,9],[23,6],[0,4],[1,3],[2,2],[3,1]];
const NOMES=["Lucas Almeida","Gabriela Souza","Rafael Lima","Juliana Rocha","Thiago Martins","Camila Ferreira","Bruno Carvalho","Larissa Gomes","Felipe Ribeiro","Amanda Costa","Matheus Oliveira","Beatriz Santos","Gustavo Pereira","Isabela Rodrigues","Vinícius Barbosa","Letícia Mendes","Diego Araújo","Mariana Teixeira","Caio Nascimento","Natália Freitas","Leonardo Dias","Bianca Moreira","Rodrigo Cardoso","Aline Correia","Eduardo Pinto","Carolina Nunes","André Vieira","Fernanda Lopes","Henrique Castro","Patrícia Ramos","João Pedro Silva","Vitória Campos","Pedro Henrique Reis","Yasmin Duarte","Marcelo Fonseca","Daniela Prado","Igor Batista","Renata Cunha","Paulo Sérgio Melo","Tatiane Rezende","Murilo Andrade","Jéssica Farias","Danilo Moura","Priscila Viana","Otávio Queiroz","Sabrina Leal","Fábio Tavares","Elaine Bastos","Ricardo Peixoto","Lívia Marques","Wellington Cruz","Kelly Brito","Alexandre Sales","Débora Assis","Samuel Coelho","Raquel Toledo","Marcos Vinícius Paz","Luana Siqueira","César Antunes","Gisele Lacerda"];
function semente(){
  const ex={exemplo:true},R=rnd(Number(hojeOp().replace(/-/g,""))*7+SEMENTE_V);
  const pick=w=>{const e=Object.entries(w);const t=e.reduce((a,x)=>a+x[1],0);let r=R()*t;for(const [k,v] of e){r-=v;if(r<=0)return k}return e[0][0]};
  const ri=(a,b)=>a+Math.floor(R()*(b-a+1));
  const produtos=MENU.flatMap(c=>c.items.map(i=>Object.assign({},i,{cat:c.id,acrIfood:c.id==="bebidas"?10:15,ficha:fichaDe(i.id),pausado:{},ativo:true})));
  produtos.find(p=>p.id==="shakeferrero").pausado={mooca:true};
  const pr=id=>produtos.find(p=>p.id===id);
  const insumos=INSUMOS.map(([id,n,un,custo,forn,emb])=>({id,n,un,custo,forn,emb,estoque:{},minimo:{}}));
  const MIX={carrao:{"iFood":46,"Cardápio próprio":24,"WhatsApp":10,"Salão":20},mooca:{"iFood":58,"Cardápio próprio":28,"WhatsApp":14}};
  const BASE={carrao:92,mooca:54};
  const fator=d=>[1.3,.85,.8,.95,1.05,1.5,1.55][d.getDay()];
  const preco=(p,v,canal)=>{const base=N(v==="box"?p.b:v==="duplo"?p.dp:v==="duplobox"?p.db:p.p)||N(p.p);return canal==="iFood"?Math.ceil(base*(1+N(p.acrIfood)/100))-.1:base};
  function montar(un,canal){
    const itens=[];const nb=pick({1:45,2:38,3:12,4:5});let boxes=0;
    for(let k=0;k<nb;k++){const p=pr(pick(POP));let v="";const r=R();if(p.db&&r<.1)v="duplobox";else if(p.b&&r<.3)v="box";else if(p.dp&&r<.45)v="duplo";if(v.includes("box"))boxes++;
      const ja=itens.find(i=>i.p===p.id&&i.v===v);if(ja)ja.q++;else itens.push({p:p.id,v,q:1,preco:preco(p,v,canal)})}
    if(R()<.45){const p=pr(pick(PORC));itens.push({p:p.id,v:"",q:1,preco:preco(p,"",canal)})}
    if(R()<.18){const p=pr(pick(DOCE));itens.push({p:p.id,v:"",q:1,preco:preco(p,"",canal)})}
    if(nb>boxes&&R()<.5){const p=pr(pick(BEB));itens.push({p:p.id,v:"",q:Math.max(1,nb-boxes-(R()<.5?1:0)),preco:preco(p,"",canal)})}
    return itens;
  }
  /* histórico: 90 dias por unidade, somado por dia */
  const hj=hojeOp(),[hy,hm,hd]=hj.split("-").map(Number);
  const dias=[];
  UNIDADES.forEach(u=>{for(let d=1;d<=90;d++){const dd=new Date(hy,hm-1,hd-d);const key=diaKey(dd.toISOString());
    const n=Math.round(BASE[u.id]*fator(dd)*(0.85+R()*.3)*(1+(90-d)*.0015));
    const rec={id:"d"+u.id+key,un:u.id,dia:key,n:0,v:0,iv:0,canc:0,canal:{},itens:{},prep:0,ent:0,entN:0};let ps=0,es=0;
    for(let k=0;k<n;k++){const canal=pick(MIX[u.id]);if(R()<.025){rec.canc++;continue}
      const its=montar(u.id,canal);const sub=its.reduce((a,i)=>a+i.preco*i.q,0);const deliv=canal!=="Salão"&&R()<.9;const tx=deliv?bairroInfo(u.id,BAIRROS[u.id][Math.floor(R()*BAIRROS[u.id].length)][0])[1]:0;
      rec.n++;rec.v+=sub+tx;rec.iv+=sub;const c=rec.canal[canal]=rec.canal[canal]||[0,0];c[0]++;c[1]+=sub+tx;
      its.forEach(i=>{const kk=i.p+"|"+i.v;rec.itens[kk]=(rec.itens[kk]||0)+i.q});
      ps+=10+R()*9+(dd.getDay()===5||dd.getDay()===6?2:0);if(deliv){es+=30+R()*18;rec.entN++}}
    rec.prep=Math.round(ps/Math.max(rec.n,1)*10)/10;rec.ent=Math.round(es/Math.max(rec.entN,1)*10)/10;rec.v=Math.round(rec.v*100)/100;rec.iv=Math.round(rec.iv*100)/100;
    dias.push(Object.assign(rec,ex))}});
  /* clientes do cardápio próprio, WhatsApp e salão (e alguns do iFood, sem telefone) */
  const clientes=NOMES.map((nome,k)=>{const un=k%3===2?"mooca":"carrao";const canal=k%7===3?"iFood":pick(un==="carrao"?{"Cardápio próprio":5,"WhatsApp":2,"Salão":3}:{"Cardápio próprio":6,"WhatsApp":3});
    const ped=pick({1:22,2:14,3:10,4:7,5:6,6:5,8:5,11:4,14:3,19:2});const ult=k<6?ri(32,70):k<10?ri(46,90):ri(0,40);const prim=ult+ped*ri(6,14);
    return Object.assign({id:"cl"+k,nome,un,canal,bairro:BAIRROS[un][k%BAIRROS[un].length][0],pedidos:ped,gasto:Math.round(ped*(58+R()*30)),primeiro:addDias(now(),-prim),ultimo:addDias(now(),-ult-R()*.5),fav:pick(POP),selos:canal==="iFood"?0:(k===8||k===15?FIDELIDADE:ped%FIDELIDADE),tel:canal==="iFood"?"":"(11) 9"+(8100+k*37)+"-"+String(1000+k*113).slice(-4),aniver:k%5===0?ri(1,28)+"/"+MESES[ri(0,11)]:""},ex)});
  clientes.slice(0,10).forEach(c=>{c.pedidos=Math.max(c.pedidos,ri(6,14));c.selos=c.canal==="iFood"?0:c.pedidos%FIDELIDADE});[15,22].forEach(k=>{const c=clientes[k];if(c.canal==="iFood")c.canal="Cardápio próprio",c.tel="(11) 98"+(300+k)+"-"+(4100+k);c.selos=FIDELIDADE;c.pedidos=Math.max(c.pedidos,FIDELIDADE);c.ultimo=addDias(now(),-1.5-k/10)});
  /* motoboys */
  const motoboys=[["Diego","carrao","Fixo da casa",60,5],["Rafa","carrao","Fixo da casa",60,5],["Juninho","carrao","Freela",40,7],["Thiago","mooca","Fixo da casa",60,5],["Wesley","mooca","Freela",40,7]].map(([nome,un,tipo,diaria,porEntrega],i)=>Object.assign({id:"m"+i,nome,un,tipo,diaria,porEntrega},ex));
  /* pedidos de hoje, das 11h até agora */
  const pedidos=[];const agora=Date.now();const d0=new Date(hy,hm-1,hd,0,0,0,0).getTime();
  UNIDADES.forEach(u=>{const tot=Math.round(BASE[u.id]*fator(new Date(hy,hm-1,hd))*(0.95+R()*.1));const sw=HORAS.reduce((a,h)=>a+h[1],0);let num=(u.id==="mooca"?600:100)+ri(0,40);
    HORAS.forEach(([h,w])=>{const qn=Math.round(tot*w/sw*(0.8+R()*.4));const hb=d0+(h<5?24+h:h)*36e5;
      for(let k=0;k<qn;k++){const t0=hb+R()*36e5;if(t0>agora)continue;num++;
        const canal=pick(MIX[u.id]);const tipo=canal==="Salão"?"Salão":R()<.08?"Retirada":"Delivery";
        const its=montar(u.id,canal);const sub=Math.round(its.reduce((a,i)=>a+i.preco*i.q,0)*100)/100;
        const b=tipo==="Delivery"?BAIRROS[u.id][Math.floor(R()*BAIRROS[u.id].length)]:null;const tx=b?b[1]:0;
        const cli=canal!=="iFood"&&canal!=="Salão"&&R()<.7?clientes.filter(c=>c.un===u.id&&c.canal!=="iFood")[ri(0,15)]:null;
        const cupom=canal==="Cardápio próprio"&&R()<.12?(R()<.6?"PRIMEIRA10":"VOLTA15"):"";const desc=cupom?Math.round(sub*(cupom==="VOLTA15"?.15:.1)*100)/100:0;
        const ta=t0+(.5+R()*2.5)*6e4,tp=ta+(9+R()*8+(h>=19&&h<=22?3:0))*6e4,ts=tp+(2+R()*8)*6e4,te=ts+(b?b[2]*(0.8+R()*.6):0)*6e4;
        const p={id:"p"+u.id+num,un:u.id,num,canal,tipo,mesa:tipo==="Salão"?String(ri(1,14)):"",cliente:cli?cli.nome:tipo==="Salão"?"Mesa "+ri(1,14):canal==="iFood"?NOMES[ri(0,NOMES.length-1)].split(" ")[0]+" "+NOMES[ri(0,NOMES.length-1)].split(" ")[1][0]+".":NOMES[ri(0,NOMES.length-1)],clienteId:cli?cli.id:"",tel:cli?cli.tel:"",
          bairro:b?b[0]:"",endereco:b?["R. Itinguçu","R. Dr. Pedro de Castro","Av. Conselheiro Carrão","R. Tuiuti","R. Taquari","R. da Mooca","R. Javari","R. Odorico Mendes"][ri(0,7)]+", "+ri(20,1900):"",itens:its,subtotal:sub,taxaEntrega:tx,desconto:desc,cupom,total:Math.round((sub+tx-desc)*100)/100,
          pagamento:canal==="iFood"?"Pago no app":pick({"Pix":5,"Crédito":4,"Débito":2,"Dinheiro":1,"Vale-refeição":1}),obs:R()<.12?["Sem cebola","Carne ao ponto","Sem picles","Mandar sachê de ketchup","Tocar o interfone 12","Troco para 100"][ri(0,5)]:"",criadoEm:new Date(t0).toISOString(),entregaPropria:canal==="iFood"?R()<.6:true};
        if(R()<.022&&agora-t0>20*6e4){p.status="cancelado";p.motivo=MOTIVOS_CANC[ri(0,MOTIVOS_CANC.length-1)];pedidos.push(Object.assign(p,ex));continue}
        const motos=motoboys.filter(m=>m.un===u.id);
        if(agora>=ta)p.preparoEm=new Date(ta).toISOString();if(agora>=tp)p.prontoEm=new Date(tp).toISOString();
        if(tipo==="Delivery"){if(agora>=ts){p.saiuEm=new Date(ts).toISOString();p.motoboy=p.entregaPropria?motos[ri(0,motos.length-1)].nome:"Entregador iFood"}if(agora>=te)p.entregueEm=new Date(te).toISOString()}
        else if(agora>=tp+3*6e4)p.entregueEm=new Date(tp+3*6e4).toISOString();
        p.status=p.entregueEm?"entregue":p.saiuEm?"rota":p.prontoEm?"pronto":p.preparoEm?"preparo":"novo";
        pedidos.push(Object.assign(p,ex))}}) });
  /* um pedido do iFood parado sem aceite e um pronto esperando motoboy, para mostrar os avisos */
  const atv=pedidos.filter(p=>p.status==="novo");if(atv[0]){atv[0].criadoEm=new Date(agora-6*6e4).toISOString();atv[0].canal="iFood";atv[0].pagamento="Pago no app"}
  const pr0=pedidos.find(p=>p.status==="pronto"&&p.tipo==="Delivery");if(pr0)pr0.prontoEm=new Date(agora-11*6e4).toISOString();
  /* estoque: consumo dos últimos 14 dias, saldo para alguns dias e uns poucos em falta */
  UNIDADES.forEach(u=>{const m={};let nd=0;dias.filter(d=>d.un===u.id&&difDias(d.dia,hj)<=14).forEach(d=>{nd++;m.saco=(m.saco||0)+d.entN;Object.entries(d.itens).forEach(([k,q])=>{const [pid,v]=k.split("|");const p=pr(pid);let l=p.ficha.slice();if(v==="duplo"||v==="duplobox")l=l.concat(EXTRA.duplo);if(v==="box"||v==="duplobox")l=l.concat(EXTRA.box);l.forEach(([i,qq])=>m[i]=(m[i]||0)+qq*q)})});
    insumos.forEach(i=>{const c=(m[i.id]||0)/Math.max(nd,1);const emb=N(i.emb)||1;const mn=c?Math.max(1,Math.round(c*2)):(i.un==="un"?2:200);i.minimo[u.id]=mn;i.estoque[u.id]=c?Math.round(c*(4.2+R()*5)):mn*3})});
  const falta=[["pao_aus","carrao",.9],["molho_canes","carrao",1.2],["sorvete","mooca",.6],["refri","mooca",1.6],["bacon","carrao",2.6]];
  falta.forEach(([id,un,f])=>{const i=insumos.find(x=>x.id===id);i.estoque[un]=Math.round(i.minimo[un]/2*f)});
  insumos.find(i=>i.id==="ferrero").estoque.mooca=0;
  const movs=[];for(let k=0;k<26;k++){const i=insumos[ri(0,insumos.length-1)];const un=k%3?"carrao":"mooca";const compra=k%4!==1;const q=compra?(N(i.emb)||1)*ri(2,10):Math.max(1,Math.round((N(i.emb)||10)*(.05+R()*.2)));
    movs.push(Object.assign({id:"mv"+k,un,ins:i.id,tipo:compra?"Compra":"Perda",qtd:q,valor:Math.round(q*i.custo*100)/100,motivo:compra?i.forn:["Venceu","Estragou","Caiu ou queimou","Pedido refeito","Consumo da equipe"][ri(0,4)],data:addDias(now(),-R()*40)},ex))}
  [["blend",1800,"Caiu ou queimou"],["pao",24,"Venceu"],["alface",1500,"Estragou"],["tomate",2000,"Estragou"],["palito",2500,"Pedido refeito"],["blend",960,"Pedido refeito"],["pao",12,"Consumo da equipe"],["sorvete",2000,"Estragou"]].forEach(([id,q,mo],k)=>{const i=insumos.find(x=>x.id===id);movs.push(Object.assign({id:"mp"+k,un:k%3?"carrao":"mooca",ins:id,tipo:"Perda",qtd:q,valor:Math.round(q*i.custo*100)/100,motivo:mo,data:addDias(now(),-(k*3.3+R()))},ex))});
  movs.push(Object.assign({id:"mvx",un:"carrao",ins:"blend",tipo:"Compra",qtd:30000,valor:1380,motivo:"Frigorífico Zona Leste",data:addDias(now(),-2)},ex));
  const cupons=[
    {codigo:"PRIMEIRA10",regra:"10% no primeiro pedido pelo cardápio próprio",tipo:"%",valor:10,canal:"Cardápio próprio",objetivo:"Tirar do iFood",ativo:true,usosAntes:184,descontoDado:1912,vendas:17630,novos:171},
    {codigo:"VOLTA15",regra:"15% para quem não pede há 30 dias, 1 por cliente",tipo:"%",valor:15,canal:"Cardápio próprio",objetivo:"Trazer sumido de volta",ativo:true,usosAntes:63,descontoDado:842,vendas:5980,novos:0},
    {codigo:"TERCASMASH",regra:"Smash Burger R$ 5 mais barato às terças",tipo:"R$",valor:5,canal:"Todos",objetivo:"Dia fraco",ativo:true,usosAntes:212,descontoDado:1060,vendas:9840,novos:38},
    {codigo:"NIVERHIPPO",regra:"554 Traduca grátis na semana do aniversário",tipo:"R$",valor:29.9,canal:"WhatsApp",objetivo:"Aniversário",ativo:true,usosAntes:29,descontoDado:867,vendas:3120,novos:4},
    {codigo:"IFOOD8",regra:"R$ 8 off acima de R$ 50 no iFood (pago pela loja)",tipo:"R$",valor:8,canal:"iFood",objetivo:"Cliente novo",ativo:true,usosAntes:241,descontoDado:1928,vendas:16290,novos:96,validade:addDias(now(),9)},
    {codigo:"HIPPOXFOOD",regra:"20% para seguidores de um influenciador da ZL",tipo:"%",valor:20,canal:"Cardápio próprio",objetivo:"Influenciador",ativo:false,usosAntes:47,descontoDado:690,vendas:2950,novos:41,validade:addDias(now(),-20)}].map((c,i)=>Object.assign({id:"cp"+i,criadoEm:addDias(now(),-60)},c,ex));
  const AV=[["Ricardo M.",5,"iFood","carrao","Melhor burger da zona leste. Chegou quentinho e o queijo escorrendo.",[] ,1],["Paula S.",2,"iFood","carrao","Demorou quase 1h e o lanche chegou frio. Uma pena porque o sabor é ótimo.",["Atraso","Chegou frio"],0],["Fernando A.",5,"Google","carrao","Salão gostoso, pude levar meu cachorro e o Open Cheddar vale muito.",[],1],["Karina L.",4,"iFood","mooca","Smash Melted muito bom, só achei a batata um pouco murcha.",["Embalagem"],0],["Marcos T.",1,"iFood","mooca","Veio sem a batata do Box. Paguei por uma coisa e recebi outra.",["Faltou item"],0],["Aline R.",5,"Google","carrao","Hippo's Cheese é surreal. Atendimento rápido.",[],1],["Gustavo P.",3,"iFood","carrao","Pedi sem cebola e veio com cebola.",["Pedido errado"],0],["Juliana C.",5,"iFood","mooca","Chegou rápido, tudo bem embalado. Virei cliente.",[],0],["Bruno F.",2,"Google","carrao","Carne passou do ponto e demoraram para atender no salão.",["Ponto da carne","Atendimento"],0],["Tatiane O.",5,"iFood","carrao","Shake de Nutella maravilhoso!",[],1],["Leandro V.",4,"Google","mooca","Bom custo-benefício, pena que não tem salão na Mooca.",[],0],["Camila D.",1,"iFood","carrao","Mais de 1h10 de espera às 21h de sábado. Cancelaria se pudesse.",["Atraso"],0],["Rogério N.",5,"iFood","carrao","Pedido da madrugada chegou certinho às 2h. Salvou a noite.",[],1],["Isabela G.",3,"iFood","mooca","Lanche bom mas chegou morno.",["Chegou frio"],0],["Pedro H.",5,"Google","carrao","Lugar raiz, burger de verdade. Baconzippo's é o melhor.",[],1],["Vanessa K.",4,"iFood","carrao","Gostei, mas o molho veio pouco.",[],1],["Diego S.",2,"iFood","carrao","Faltou o refri do combo.",["Faltou item"],0],["Mariana B.",5,"iFood","mooca","Chicken Cane's top demais.",[],0]];
  const avaliacoes=AV.map(([cliente,nota,origem,un,texto,motivos,resp],i)=>Object.assign({id:"av"+i,cliente,nota,origem,un,texto,motivos,data:addDias(now(),-(i*1.7+R())),pedido:origem==="iFood"?"#"+ri(2000,9999):"",resposta:resp?(nota>=4?"Valeu demais, "+cliente.split(" ")[0]+"! Volte sempre. 🦛":""):""},ex));
  const M=n=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n);return mesKey(d.toISOString())};
  const campanhas=[
    {nome:"Delivery até 4h · raio 3 km",plataforma:"Meta Ads",un:"carrao",mes:M(0),investimento:620,alcance:58200,cliques:1840,pedidos:96,vendas:7340},
    {nome:"Delivery até 4h · raio 3 km",plataforma:"Meta Ads",un:"carrao",mes:M(1),investimento:700,alcance:61500,cliques:1710,pedidos:88,vendas:6610},
    {nome:"Hippo's chegou na Mooca",plataforma:"Meta Ads",un:"mooca",mes:M(0),investimento:480,alcance:39800,cliques:1210,pedidos:41,vendas:2980},
    {nome:"Hippo's chegou na Mooca",plataforma:"Meta Ads",un:"mooca",mes:M(1),investimento:520,alcance:42100,cliques:980,pedidos:26,vendas:1890},
    {nome:"Destaque na busca do iFood",plataforma:"iFood (anúncio)",un:"carrao",mes:M(0),investimento:350,alcance:22400,cliques:1350,pedidos:71,vendas:4950},
    {nome:"Destaque na busca do iFood",plataforma:"iFood (anúncio)",un:"mooca",mes:M(1),investimento:300,alcance:15100,cliques:640,pedidos:17,vendas:1180},
    {nome:"Reel: queijo especial escorrendo",plataforma:"Instagram (sem anúncio)",mes:M(0),investimento:0,alcance:84200,cliques:0,pedidos:58,vendas:4200},
    {nome:"Reel: smash na chapa em câmera lenta",plataforma:"Instagram (sem anúncio)",mes:M(1),investimento:0,alcance:51300,cliques:0,pedidos:33,vendas:2350},
    {nome:"Stories: cupom PRIMEIRA10",plataforma:"Instagram (sem anúncio)",mes:M(1),investimento:0,alcance:12400,cliques:0,pedidos:21,vendas:1480}].map((c,i)=>Object.assign({id:"c"+i},c,ex));
  const instagram=[[5,11200,48200,610,12,74],[4,11650,52900,700,13,81],[3,12280,61800,820,15,96],[2,12940,70400,930,14,104],[1,13710,88600,1180,16,131],[0,14820,121500,1530,18,162]].map(([m,s,a,c,p,pe])=>Object.assign({id:"ig"+m,mes:M(m),seguidores:s,alcance:a,cliques:c,posts:p,pedidos:pe},ex));
  return {v:SEMENTE_V,dia:hojeOp(),pedidos,dias,produtos,insumos,movs,clientes,cupons,avaliacoes,motoboys,campanhas,instagram,config:{}};
}
/* prévia viva: de tempos em tempos entra um pedido novo e a cozinha anda com os atrasados */
function simular(){
  if(MODO!=="demo"||!S.db||!S.loaded||document.hidden)return;
  const h=new Date().getHours();if(h>=5&&h<11)return;
  const R=Math.random;
  S.pedidos.filter(p=>!["entregue","cancelado"].includes(p.status)).forEach(p=>{const m=minDesde(p.criadoEm);
    const nx=p.status==="novo"&&m>9?{status:"preparo",preparoEm:now()}:p.status==="preparo"&&minDesde(p.preparoEm||p.criadoEm)>18?{status:"pronto",prontoEm:now()}:p.status==="pronto"&&minDesde(p.prontoEm)>14?(p.tipo==="Delivery"?{status:"rota",saiuEm:now(),motoboy:p.motoboy||((S.motoboys.find(x=>x.un===p.un)||{}).nome||"")}:{status:"entregue",entregueEm:now()}):p.status==="rota"&&minDesde(p.saiuEm)>bairroInfo(p.un,p.bairro)[2]+6?{status:"entregue",entregueEm:now()}:null;
    if(nx)S.db.collection("pedidos").doc(p.id).update(nx).catch(()=>{})});
  if(R()<.6){const u=UNIDADES[R()<.62?0:1];const canal=R()<.5?"iFood":R()<.6?"Cardápio próprio":u.salao&&R()<.5?"Salão":"WhatsApp";
    const ks=Object.keys(POP);const p=prodDe(ks[Math.floor(R()*ks.length)]);if(!p)return;const v=p.b&&R()<.3?"box":"";
    const itens=[{p:p.id,v,q:R()<.3?2:1,preco:precoDe(p,v,canal)}];if(R()<.4)itens.push({p:"fritasqb",v:"",q:1,preco:precoDe(prodDe("fritasqb"),"",canal)});
    const sub=itens.reduce((a,i)=>a+i.preco*i.q,0);const tipo=canal==="Salão"?"Salão":"Delivery";const b=tipo==="Delivery"?BAIRROS[u.id][Math.floor(R()*BAIRROS[u.id].length)]:null;
    const num=Math.max(0,...S.pedidos.filter(x=>x.un===u.id).map(x=>N(x.num)))+1;
    S.db.collection("pedidos").add({un:u.id,num,canal,tipo,mesa:tipo==="Salão"?String(1+Math.floor(R()*14)):"",cliente:tipo==="Salão"?"Mesa":NOMES[Math.floor(R()*NOMES.length)],bairro:b?b[0]:"",itens,subtotal:sub,taxaEntrega:b?b[1]:0,desconto:0,total:Math.round((sub+(b?b[1]:0))*100)/100,pagamento:canal==="iFood"?"Pago no app":"Pix",status:"novo",criadoEm:now(),entregaPropria:canal!=="iFood"||R()<.6,exemplo:true}).then(()=>toast("Pedido novo #"+num+" ("+canal+", "+u.curto+")")).catch(()=>{});
  }
}
setInterval(simular,95000);
const slow=setTimeout(()=>{if(!S.loaded){S.dbState="slow";render()}},10000);
if(MODO==="demo"){
  ligarDb(demoDb());
  if(logado()){ME.name="Hippo's";ME.avatarUrl="img/hipo-avatar.png";ME.ok=true;entrar()}else showLogin();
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
