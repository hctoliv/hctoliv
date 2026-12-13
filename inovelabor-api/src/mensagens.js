// Textos do WhatsApp. Formatação do WhatsApp: *negrito*, _itálico_.
const brl = v => Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dataBR = d => { if (!d) return ""; const x = new Date(d); return isNaN(x) ? String(d) : x.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit" }); };
const primeiroNome = n => String(n || "").trim().split(/\s+/)[0] || "";
const junta = linhas => linhas.filter(l => l !== null && l !== undefined && l !== false).join("\n").replace(/\n{3,}/g, "\n\n").trim();

function linkRastreio(cod, transportadora) {
  // Correios (formato AA123456789BR); outras transportadoras: link em p.linkRastreio, se houver
  if (/^[A-Z]{2}\d{9}[A-Z]{2}$/i.test(cod || "")) return `https://rastreamento.correios.com.br/app/index.php?objeto=${cod}`;
  return "";
}

// INTERNO: equipe (Hector e Luisa)
function pedidoNovo(p) {
  const itens = (p.itensDetalhe || []).map(i => `• ${i.qtd}× ${i.nome}${i.sku ? ` _(${i.sku})_` : ""}${i.falta ? `  ⚠️ _disponível: ${i.disponivel}_` : ""}`);
  const alertas = [
    ...(p.semCadastro || []).map(s => `• Sem cadastro no painel: ${s}`),
    (p.itensDetalhe || []).some(i => i.falta) ? "• Tem item sem estoque suficiente: ver compras" : null,
  ].filter(Boolean);
  return junta([
    `🛒 *PEDIDO NOVO NA LOJA · #${p.numero}*`,
    `_${p.statusTray || "Novo"}_`,
    "",
    "*Cliente*",
    p.cliente,
    p.contato && p.contato !== p.cliente ? p.contato : null,
    [p.cidade, p.uf].filter(Boolean).join("/") || null,
    p.telefone ? `📞 ${p.telefone}` : null,
    "",
    `*Itens (${(p.itensDetalhe || []).reduce((a, i) => a + i.qtd, 0)})*`,
    ...itens,
    "",
    "*Pagamento*",
    `${brl(p.valor)}${p.pagamento ? ` · ${p.pagamento}` : ""}`,
    p.frete || p.freteValor ? `Frete: ${p.frete || ""}${p.freteValor ? ` (${brl(p.freteValor)})` : ""}` : null,
    p.obsCliente ? `\n*Observação do cliente*\n_${p.obsCliente}_` : null,
    alertas.length ? `\n*Atenção*\n${alertas.join("\n")}` : null,
    p.link ? `\n👉 Abrir no painel: ${p.link}` : null,
  ]);
}

// CLIENTE: aviso de envio com rastreio
function pedidoEnviado(p) {
  const nome = primeiroNome(p.contato || p.cliente);
  const link = p.linkRastreio || linkRastreio(p.rastreio, p.transportadora);
  return junta([
    `Olá${nome ? `, ${nome}` : ""}! 👋`,
    "",
    `Seu pedido${p.numero ? ` *#${p.numero}*` : ""} da *InoveLabor* já está a caminho. 🚚`,
    "",
    p.transportadora ? `*Transportadora:* ${p.transportadora}` : null,
    p.rastreio ? `*Código de rastreio:* ${p.rastreio}` : null,
    p.previsaoEntrega ? `*Previsão de entrega:* ${dataBR(p.previsaoEntrega)}` : null,
    p.nf ? `*Nota fiscal:* ${p.nf}` : null,
    link ? `\n📦 Acompanhe a entrega:\n${link}` : null,
    "",
    "Qualquer dúvida, é só responder esta mensagem.",
    "Obrigado por comprar com a gente!",
    "_Equipe InoveLabor_",
  ]);
}

// CLIENTE: confirmação logo depois da compra no site
function pedidoConfirmado(p) {
  const nome = primeiroNome(p.contato || p.cliente);
  const pago = p.fase && p.fase !== "pagamento";
  return junta([
    `Olá${nome ? `, ${nome}` : ""}! 👋`,
    "",
    `Recebemos o seu pedido${p.numero ? ` *#${p.numero}*` : ""} na *InoveLabor*. Obrigado pela compra!`,
    "",
    "*Resumo*",
    ...(p.itensDetalhe || []).map(i => `• ${i.qtd}× ${i.nome}`),
    `*Total:* ${brl(p.valor)}${p.pagamento ? ` · ${p.pagamento}` : ""}`,
    "",
    pago ? "✅ Pagamento confirmado. Agora vamos separar e conferir os seus itens."
         : "⏳ Assim que o pagamento for confirmado, começamos a separar os seus itens.",
    "Quando o pedido sair, você recebe aqui o código de rastreio.",
    "",
    "Qualquer dúvida, é só responder esta mensagem.",
    "_Equipe InoveLabor_",
  ]);
}

// INTERNO: comprador (Igor) quando falta item para um pedido
function compraNecessaria(p, faltas) {
  return junta([
    `📦 *COMPRAR PARA O PEDIDO #${p.numero}*`,
    `Cliente: ${p.cliente}`,
    "",
    ...faltas.map(f => `• ${f.comprar}× ${f.nome}${f.sku ? ` _(${f.sku})_` : ""}${f.fornecedor ? ` · ${f.fornecedor}` : ""}`),
    "",
    p.linkCompras ? `👉 Gerar a ordem de compra: ${p.linkCompras}` : null,
  ]);
}

module.exports = { pedidoNovo, pedidoEnviado, pedidoConfirmado, compraNecessaria, linkRastreio };
