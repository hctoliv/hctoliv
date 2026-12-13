// Regras do fluxo automático: pedido da Tray -> painel -> aviso no WhatsApp;
// movimento de estoque no painel -> Tray e VHSYS; pedido enviado -> status na Tray.
const { docs, fila, agora } = require("./db");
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
  if (/A ENVIAR|PAGO|APROVADO|SEPARA|PRONTO/.test(s)) return "separacao";
  return "pagamento";
}
const cancelado = st => /CANCEL/i.test(String(st || ""));
const lista = (x, k) => (Array.isArray(x) ? x : x ? [x] : []).map(i => (k && i[k]) || i);

// quanto do produto já está prometido a outros pedidos ainda não conferidos
function reservadoOutros(produtoId, excetoId) {
  return docs.todos("pedidos").filter(p => p.id !== excetoId && !p.conferidoEm && !p.cancelado && p.fase !== "entregue")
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

async function pedidoTray(idTray) {
  const j = await tray.pedidoCompleto(idTray);
  const o = j.Order || j;
  const cli = o.Customer || {};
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
    contato: cli.name || "", cidade: cli.city || "", uf: cli.state || "",
    cep: String(cli.zip_code || o.zip_code || "").replace(/\D/g, ""),
    frete: o.shipment || "", freteValor: Number(o.shipment_value) || 0,
    obsCliente: o.customer_note || "", itensDetalhe,
    telefone: cli.cellphone || cli.phone || "", email: cli.email || "",
    itens: resumo.length > 140 ? resumo.slice(0, 137) + "…" : resumo,
    valor: Number(o.total) || 0, pagamento: o.payment_form || "",
    statusTray: o.status || "", fase: faseFinal,
    criadoEm: antes?.criadoEm || (o.date ? new Date(`${o.date}T${o.hour || "00:00:00"}-03:00`).toISOString() : agora()),
    atualizadoEm: agora(),
  };
  if (semCadastro.length) dados.semCadastro = semCadastro;
  if (fase !== "pagamento" && !antes?.dataPagamento) dados.dataPagamento = agora();
  // itens só entram enquanto o pedido não foi conferido no bip (a conferência é quem baixa o estoque)
  if (!antes?.conferidoEm) dados.itensLista = cancelado(o.status) ? [] : itensLista;
  if (cancelado(o.status)) dados.cancelado = true;
  if (o.sending_code && !antes?.rastreio) dados.rastreio = o.sending_code;
  docs.mesclar("pedidos", id, dados);

  if (!antes && !cancelado(o.status) && zap.ligado()) {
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
  async tray_evento(d) { if (/order/i.test(d.scope_name || "") && d.scope_id) await pedidoTray(d.scope_id); },
  async whatsapp(d) {
    await zap.enviar(d.numero, d.texto, d.instancia);
    if (d.marcar && docs.um("pedidos", d.marcar.pedidoId)) docs.mesclar("pedidos", d.marcar.pedidoId, { [d.marcar.campo]: agora() });
  },
  async orcamento_cliente(d) { await require("./orcamento").enviarAoCliente(d); },
  async estoque_tray(d) {
    const p = docs.um("produtos", d.produtoId); if (!p || !tray.ligado()) return;
    const qtd = Math.max(0, Math.floor(Number(p.estoque) || 0));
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
    for (const t of fila.proximas(10)) {
      try { await tarefas[t.tipo](t.dados); fila.feita(t.id); }
      catch (e) { console.error(JSON.stringify({ nivel: "erro", tarefa: t.tipo, id: t.id, tentativa: t.tentativas + 1, erro: String(e.message || e) })); fila.falhou(t.id, t.tentativas, e.message || e); }
    }
  } finally { rodando = false; }
}

module.exports = { depoisDeGravar, processarFila, faseDoStatus, pedidoTray };
