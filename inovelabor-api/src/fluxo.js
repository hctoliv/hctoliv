// Regras do fluxo automático: pedido da Tray -> painel -> aviso no WhatsApp;
// movimento de estoque no painel -> Tray e VHSYS; pedido enviado -> status na Tray.
const { docs, fila, kv, agora } = require("./db");
const tray = require("./tray");
const vhsys = require("./vhsys");
const zap = require("./whatsapp");
const msg = require("./mensagens");

const ORDEM = ["pagamento", "separacao", "faturado", "transito", "entregue"];
// status padrão da Tray -> fase do painel (status personalizados caem em "pagamento" ou ficam como estão)
function faseDoStatus(st) {
  const s = String(st || "").toUpperCase();
  if (/ENTREGUE|FINALIZADO|CONCLU/.test(s)) return "entregue";
  if (/ENVIADO|TRANSPORTE|TR[AÂ]NSITO/.test(s)) return "transito";
  if (/FATURADO|NOTA/.test(s)) return "faturado";
  if (/A ENVIAR|AGUARDANDO ENVIO|\bPAGO\b|APROVADO|SEPARA|PRONTO/.test(s)) return "separacao";
  return "pagamento";
}
const cancelado = st => /CANCEL/i.test(String(st || ""));
const lista = (x, k) => (Array.isArray(x) ? x : x ? [x] : []).map(i => (k && i[k]) || i);

// quanto do produto já está prometido a outros pedidos ainda não conferidos
function reservadoOutros(produtoId, excetoId) {
  return docs.todos("pedidos").filter(p => p.id !== excetoId && !p.conferidoEm && !p.cancelado && p.fase !== "transito" && p.fase !== "entregue")
    .reduce((a, p) => a + (p.itensLista || []).filter(i => i.produtoId === produtoId).reduce((b, i) => b + (Number(i.qtd) || 0), 0), 0);
}

function acharProduto(item) {
  const produtos = docs.todos("produtos");
  const tid = String(item.product_id || ""), vid = String(item.variant_id || "");
  return produtos.find(p => vid && vid !== "0" && String(p.trayVariacaoId || "") === vid)
    || produtos.find(p => tid && String(p.trayId || "") === tid && !p.trayVariacaoId)
    || produtos.find(p => item.reference && String(p.sku || "").toLowerCase() === String(item.reference).toLowerCase())
    || null;
}

// a Tray manda datas sem fuso ("AAAA-MM-DD" ou "AAAA-MM-DD HH:MM:SS", horário de Brasília) e "0000-00-00" quando vazio
function dataTray(d, h) {
  const m = String(d || "").match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}:\d{2}))?/);
  if (!m || m[1].startsWith("0000")) return null;
  const x = new Date(`${m[1]}T${m[2] || h || "12:00:00"}-03:00`);
  return isNaN(x) ? null : x.toISOString();
}
const NOVO_ATE_H = 24; // pedido mais velho que isso entra sem disparar "pedido novo" (ex.: histórico, ou edição de pedido antigo)

async function pedidoTray(idTray, { silencioso = false, modificado = "" } = {}) {
  const j = await tray.pedidoCompleto(idTray);
  const o = j.Order || j;
  const cli = o.Customer || {};
  const end = lista(cli.CustomerAddresses, "CustomerAddress")[0] || {}; // a Tray pode mandar o endereço só aqui dentro
  const vendidos = lista(o.ProductsSold, "ProductsSold");
  const itensLista = [], semCadastro = [], itensDetalhe = [];
  const idPed = "tray-" + o.id;
  for (const it of vendidos) {
    const p = acharProduto(it);
    const qtd = Number(it.quantity) || 1;
    const det = { qtd, nome: it.name, sku: it.reference || "" };
    if (p) {
      const disponivel = (Number(p.estoque) || 0) - reservadoOutros(p.id, idPed);
      if (disponivel < qtd) Object.assign(det, { falta: true, disponivel: Math.max(0, disponivel), comprar: qtd - Math.max(0, disponivel), fornecedor: p.fornecedor || p.marca || "" });
    }
    itensDetalhe.push(det);
    if (p) {
      itensLista.push({ produtoId: p.id, qtd });
      // guarda o id da Tray no produto para os próximos pedidos e para mandar o estoque de volta
      const ext = {};
      if (!p.trayId && it.product_id) ext.trayId = String(it.product_id);
      if (!p.trayVariacaoId && it.variant_id && String(it.variant_id) !== "0") ext.trayVariacaoId = String(it.variant_id);
      if (Object.keys(ext).length) docs.mesclar("produtos", p.id, ext);
    } else semCadastro.push(`${it.quantity}× ${it.name} (${it.reference || "sem SKU"})`);
  }
  const id = idPed;
  const antes = docs.um("pedidos", id);
  const fase = faseDoStatus(o.status);
  // nunca volta a fase: se a equipe já avançou no painel, vale o painel
  const faseFinal = antes && ORDEM.indexOf(antes.fase) > ORDEM.indexOf(fase) ? antes.fase : fase;
  const resumo = vendidos.map(i => `${Number(i.quantity) || 1}× ${i.name}`).join("; ");
  const dados = {
    origem: "Tray", trayId: String(o.id), numero: String(o.id),
    cliente: cli.company_name || cli.name || "Cliente da loja",
    contato: cli.name || "", cidade: cli.city || end.city || "", uf: cli.state || end.state || "",
    cep: String(cli.zip_code || end.zip_code || o.zip_code || "").replace(/\D/g, ""),
    frete: o.shipment || "", freteValor: Number(o.shipment_value) || 0,
    obsCliente: o.customer_note || "", itensDetalhe,
    telefone: cli.cellphone || cli.phone || "", email: cli.email || "",
    itens: resumo.length > 140 ? resumo.slice(0, 137) + "…" : resumo,
    valor: Number(o.total) || 0, pagamento: o.payment_method || o.payment_form || "",
    statusTray: o.status || "", fase: faseFinal,
    criadoEm: antes?.criadoEm || dataTray(o.date, o.hour) || agora(),
    trayModificado: modificado || o.modified || "",
    atualizadoEm: agora(),
  };
  if (semCadastro.length) dados.semCadastro = semCadastro;
  const pagoEm = dataTray(o.payment_date);
  const recente = Date.now() - new Date(dados.criadoEm).getTime() < NOVO_ATE_H * 3600e3;
  // sem a data na Tray: agora, se acompanhamos a mudança; a data do pedido, se ele já chegou pago no histórico
  if (!antes?.dataPagamento && (pagoEm || fase !== "pagamento")) dados.dataPagamento = pagoEm || (antes || recente ? agora() : dados.criadoEm);
  // itens só entram enquanto o pedido não foi conferido no bip (a conferência é quem baixa o estoque)
  if (!antes?.conferidoEm) dados.itensLista = cancelado(o.status) ? [] : itensLista;
  dados.cancelado = cancelado(o.status); // volta a false se a loja reativar o pedido
  if (dados.cancelado && !antes?.canceladoEm) dados.canceladoEm = antes || recente ? agora() : dataTray(modificado || o.modified) || dados.criadoEm;
  if (!dados.cancelado && antes?.canceladoEm) dados.canceladoEm = null;
  if (o.sending_code && !antes?.rastreio) dados.rastreio = o.sending_code;
  docs.mesclar("pedidos", id, dados);

  if (!antes && !silencioso && recente && !dados.cancelado && zap.ligado()) {
    const painel = (process.env.PAINEL_URL || "").replace(/\/$/, "");
    // 1) equipe
    const txt = msg.pedidoNovo({ ...dados, link: painel ? `${painel}/#pedidos` : "" });
    for (const n of zap.numeros()) fila.pôr("whatsapp", { numero: n, texto: txt, marcar: { pedidoId: id, campo: "avisoEquipeEm" } }, `aviso-pedido-${o.id}-${n}`);
    // 2) cliente: confirmação do pedido
    paraCliente({ ...dados, id }, msg.pedidoConfirmado(dados), `cliente-confirma-${o.id}`, "msgConfirmacaoEm");
    // 3) comprador: itens sem estoque
    const faltas = itensDetalhe.filter(i => i.falta);
    if (faltas.length) {
      const t = msg.compraNecessaria({ ...dados, linkCompras: painel ? `${painel}/#compras` : "" }, faltas);
      for (const n of zap.numeros("AVISO_COMPRA_NUMEROS")) fila.pôr("whatsapp", { numero: n, texto: t }, `aviso-compra-${o.id}-${n}`);
    }
  }
}

// Busca automática: na primeira vez traz todo o histórico (sem avisar ninguém); depois confere os 100 pedidos
// mais novos e só abre os que mudaram. Cobre webhook perdido, serviço fora do ar e mudança feita dentro da Tray.
const espera = ms => new Promise(ok => setTimeout(ok, ms));
let sincronizando = false;

async function todasPaginas(buscar, grupo, item, pausa) {
  const vistos = new Map();
  for (let pag = 1; pag <= 1000; pag++) {
    const novos = lista((await buscar(pag))[grupo], item).filter(i => i.id && !vistos.has(String(i.id)));
    if (!novos.length) break;
    novos.forEach(i => vistos.set(String(i.id), i));
    if (novos.length < 50) break;
    await espera(pausa);
  }
  return [...vistos.values()];
}
const txt = x => String(x ?? "").trim();
// Catálogo da loja -> Produtos do painel. Na primeira vez traz tudo; depois, só o que mudou desde o dia anterior.
// O estoque da Tray só entra na primeira vez que o produto aparece: daí em diante vale o do painel.
async function sincronizarProdutos(pausa) {
  const sit = kv.ler("tray_produtos") || {};
  const inicio = agora();
  const desde = sit.ultima ? new Date(new Date(sit.ultima).getTime() - 864e5).toISOString().slice(0, 10) : null;
  const produtos = await todasPaginas(p => tray.listarProdutos(p, desde), "Products", "Product", pausa);
  const variacoes = await todasPaginas(p => tray.listarVariacoes(p, desde), "Variants", "Variant", pausa);
  const painel = docs.todos("produtos"), movidos = new Set(docs.todos("movimentos").map(m => m.produtoId));
  const nomes = new Map(produtos.map(p => [String(p.id), p]));
  const linhas = produtos.filter(p => String(p.is_kit) !== "1" && String(p.has_variation) !== "1").map(p => ({ trayId: String(p.id), varId: "", nome: txt(p.name), o: p, marca: txt(p.brand) }));
  for (const v of variacoes) {
    const pai = nomes.get(String(v.product_id)), irmao = painel.find(x => String(x.trayId || "") === String(v.product_id));
    if (String(pai?.is_kit) === "1") continue;
    const op = lista(v.Sku).map(s => txt(s.value)).filter(Boolean).join(" / ");
    linhas.push({ trayId: String(v.product_id), varId: String(v.id), nome: [txt(pai?.name) || txt(irmao?.trayNome) || "Produto " + v.product_id, op].filter(Boolean).join(" · "), pai: txt(pai?.name), o: v, marca: txt(pai?.brand) || txt(irmao?.marca) });
  }
  let novos = 0;
  for (const { trayId, varId, nome, pai, o, marca } of linhas) {
    const sku = txt(o.reference), ean = txt(o.ean);
    const livre = x => !x.trayVariacaoId && (!x.trayId || String(x.trayId) === trayId); // ainda não ligado a outro item da loja
    const x = painel.find(x => varId ? String(x.trayVariacaoId || "") === varId : String(x.trayId || "") === trayId && !x.trayVariacaoId)
      || (sku && painel.find(x => livre(x) && txt(x.sku).toLowerCase() === sku.toLowerCase()))
      || (ean && painel.find(x => livre(x) && txt(x.codigoBarras) === ean));
    const estoque = Math.max(0, Math.floor(Number(o.stock) || 0)), preco = Number(o.price) || 0;
    const d = { trayId, ...(varId ? { trayVariacaoId: varId } : {}), ...(pai ? { trayNome: pai } : {}), ...(preco ? { preco } : {}) };
    if (!x?.trayEstoqueEm) {
      d.trayEstoqueEm = inicio;
      if (!x || !movidos.has(x.id)) Object.assign(d, { estoque, trayInicial: true }); // já contado no painel: não mexe
    }
    if (!x) {
      const id = `tray-${trayId}${varId ? "-" + varId : ""}`;
      painel.push(docs.gravar("produtos", id, { nome, sku, codigoBarras: ean, marca, minimo: 0, criadoEm: inicio, ...d })); novos++;
      continue;
    }
    if (!x.marca && marca) d.marca = marca;
    if (!x.codigoBarras && ean) d.codigoBarras = ean;
    if (!x.sku && sku) d.sku = sku;
    if (Object.keys(d).some(k => x[k] !== d[k])) Object.assign(x, docs.mesclar("produtos", x.id, d));
  }
  kv.gravar("tray_produtos", { ultima: inicio });
  return novos;
}
// O saldo da Tray já vem sem os pedidos em aberto. O painel guarda o que está na prateleira, então eles voltam para a conta uma vez.
function fecharEstoqueInicial() {
  for (const p of docs.todos("produtos").filter(p => p.trayInicial)) docs.mesclar("produtos", p.id, { estoque: (Number(p.estoque) || 0) + reservadoOutros(p.id, null), trayInicial: false });
}
async function sincronizarTray({ pausa = 400 } = {}) { // 400 ms entre pedidos: fica abaixo de 180 chamadas por minuto
  if (sincronizando || !tray.ligado()) return null;
  sincronizando = true;
  const sit = kv.ler("tray_sync") || {}; const primeira = !sit.importado;
  let vistos = 0, gravados = 0, falhas = 0, produtosNovos = 0, erroProdutos = null;
  try {
    // produtos antes dos pedidos, para cada item já achar o seu cadastro
    try { produtosNovos = await sincronizarProdutos(pausa); }
    catch (e) { if (primeira) throw e; erroProdutos = String(e.message || e).slice(0, 200); }
    const ids = new Set();
    for (let pag = 1; pag <= (primeira ? 200 : 2); pag++) {
      const itens = lista((await tray.listarPedidos(pag)).Orders, "Order").filter(o => o.id && !ids.has(String(o.id)));
      if (!itens.length) break; // acabou (ou a página repetiu)
      for (const o of itens) {
        ids.add(String(o.id)); vistos++;
        const tem = docs.um("pedidos", "tray-" + o.id);
        if (tem && (!o.status || tem.statusTray === o.status) && (!o.modified || tem.trayModificado === o.modified)) continue;
        const d = { id: o.id, silencioso: primeira, modificado: o.modified || "" };
        try { await pedidoTray(o.id, d); gravados++; }
        catch { falhas++; fila.pôr("tray_pedido", d, `tray-pedido-${o.id}-${o.modified || o.status || ""}`, 60); } // a fila tenta de novo
        await espera(pausa);
      }
    }
    fecharEstoqueInicial();
    kv.gravar("tray_sync", { importado: sit.importado || (vistos ? agora() : null), ultima: agora(), vistos, gravados, erro: erroProdutos });
  } catch (e) {
    kv.gravar("tray_sync", { ...sit, erro: String(e.message || e).slice(0, 200) });
    throw e;
  } finally { sincronizando = false; }
  return { vistos, gravados, falhas, produtosNovos };
}
const situacaoTray = () => { const s = kv.ler("tray_sync") || {}; return { ligado: tray.ligado(), importado: s.importado || null, ultima: s.ultima || null, erro: s.erro ? "A última busca na Tray falhou" : null }; };

// aviso de envio com rastreio, para o CLIENTE.
// AVISO_CLIENTE=1 manda ao cliente; =teste manda o mesmo texto só para a equipe; outro valor: desligado.
function paraCliente(p, txt, chave, campo) {
  const marcar = campo && p.id ? { pedidoId: p.id, campo } : undefined;
  const modo = process.env.AVISO_CLIENTE;
  if (modo === "teste") {
    for (const n of zap.numeros()) fila.pôr("whatsapp", { numero: n, texto: "(TESTE: o cliente receberia)\n\n" + txt, marcar }, `teste-${chave}-${n}`);
    return;
  }
  if (modo !== "1") return;
  const tel = String(p.telefone || "").replace(/\D/g, "");
  if (tel.length < 10) return;
  const numCli = tel.startsWith("55") && tel.length >= 12 ? tel : "55" + tel;
  fila.pôr("whatsapp", { numero: numCli, texto: txt, instancia: process.env.EVOLUTION_INSTANCE_CLIENTE || undefined, marcar }, chave);
}
function avisoEnvio(p) {
  paraCliente(p, msg.pedidoEnviado(p), `cliente-envio-${p.id}`, "msgRastreioEm");
}

// chamado pelo servidor quando o painel grava algo
function depoisDeGravar(col, doc, antes) {
  if (col === "propostas") return require("./orcamento").depoisDeGravar(doc, antes);
  if (col === "movimentos" && doc.produtoId && ["entrada", "saida", "ajuste"].includes(doc.tipo)) {
    fila.pôr("estoque_tray", { produtoId: doc.produtoId }, null, 3); // manda o saldo atual (absoluto)
    fila.pôr("estoque_vhsys", { movId: doc.id }, `vhsys-mov-${doc.id}`);
  }
  if (col === "pedidos" && doc.fase === "transito" && antes?.fase !== "transito") {
    if (doc.trayId) fila.pôr("pedido_enviado", { pedidoId: doc.id }, `enviado-${doc.id}`);
    if (zap.ligado()) avisoEnvio(doc);
  }
}

const tarefas = {
  async tray_evento(d) {
    if (!/^order$/i.test(d.scope_name || "") || !d.scope_id) return;
    try { await pedidoTray(d.scope_id); }
    catch (e) {
      if (![400, 404, 410].includes(e.status)) throw e; // Tray fora do ar: a fila tenta de novo
      // o pedido não existe mais na Tray: só vira cancelado se o aviso for de exclusão
      if (/delete/i.test(d.act || "") && docs.um("pedidos", "tray-" + d.scope_id)) docs.mesclar("pedidos", "tray-" + d.scope_id, { cancelado: true, canceladoEm: agora() });
    }
  },
  async tray_pedido(d) { await pedidoTray(d.id, d); },
  async whatsapp(d) {
    await zap.enviar(d.numero, d.texto, d.instancia);
    if (d.marcar && docs.um("pedidos", d.marcar.pedidoId)) docs.mesclar("pedidos", d.marcar.pedidoId, { [d.marcar.campo]: agora() });
  },
  async orcamento_cliente(d) { await require("./orcamento").enviarAoCliente(d); },
  async estoque_tray(d) {
    const p = docs.um("produtos", d.produtoId); if (!p || !tray.ligado()) return;
    if (!kv.ler("tray_sync")?.importado || p.trayInicial) throw new Error("aguardando a primeira importação da Tray");
    // manda o disponível: a Tray já desconta na venda o que ainda está na prateleira esperando envio
    const qtd = Math.max(0, Math.floor((Number(p.estoque) || 0) - reservadoOutros(p.id, null)));
    if (p.trayVariacaoId) await tray.estoqueVariacao(p.trayVariacaoId, qtd);
    else if (p.trayId) await tray.estoqueProduto(p.trayId, qtd);
  },
  async estoque_vhsys(d) {
    const m = docs.um("movimentos", d.movId); if (!m || !vhsys.ligado()) return;
    if (m.vhsys === "xml") return; // compra: a entrada no VHSYS é feita pelo XML da nota do fornecedor
    const p = docs.um("produtos", m.produtoId); if (!p || !p.vhsysId) return;
    const q = Number(m.qtd) || 0; if (!q) return;
    const tipo = m.tipo === "entrada" || (m.tipo === "ajuste" && q > 0) ? "Entrada" : "Saida";
    await vhsys.lancarEstoque(p.vhsysId, tipo, Math.abs(q), `Painel: ${m.origem || m.tipo}${m.cliente ? " · " + m.cliente : ""}`, m.pedidoId ? `Ped_${m.pedidoId}` : "Painel");
  },
  async pedido_enviado(d) {
    const p = docs.um("pedidos", d.pedidoId); if (!p || !p.trayId || !tray.ligado()) return;
    await tray.marcarEnviado(p.trayId, p.rastreio);
  },
};

let rodando = false;
async function processarFila() {
  if (rodando) return; rodando = true;
  try {
    for (const t of fila.proximas(10, tray.soLeitura() ? ["estoque_tray", "pedido_enviado"] : [])) {
      try { await tarefas[t.tipo](t.dados); fila.feita(t.id); }
      catch (e) { console.error(JSON.stringify({ nivel: "erro", tarefa: t.tipo, id: t.id, tentativa: t.tentativas + 1, erro: String(e.message || e) })); fila.falhou(t.id, t.tentativas, e.message || e); }
    }
  } finally { rodando = false; }
}

module.exports = { depoisDeGravar, processarFila, faseDoStatus, pedidoTray, sincronizarTray, situacaoTray };
