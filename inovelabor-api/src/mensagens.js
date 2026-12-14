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


// ORÇAMENTO B2B (robô do WhatsApp)
const totalProp = p => { const sub = (p.itens || []).reduce((a, i) => a + (Number(i.qtd) || 0) * (Number(i.preco) || 0), 0); return sub - sub * (Number(p.descontoPct) || 0) / 100 + (Number(p.frete) || 0); };
const listaItens = p => (p.itens || []).map(i => `• ${i.qtd ? i.qtd + "× " : ""}${i.nome}${i.sku ? ` _(${i.sku})_` : ""}`).join("\n");
const orc = {
  ola: c => junta([`Olá${primeiroNome(c.nome) ? ", " + primeiroNome(c.nome) : ""}! 👋 Aqui é da *InoveLabor*.`, "", "Vamos montar o seu orçamento para empresa:", listaItens(c)]),
  perguntaQtd: () => "Quantas unidades você precisa?",
  qtdInvalida: () => "Não entendi a quantidade. Me manda só o número, por exemplo: *10*",
  perguntaEmail: () => "Qual é o seu *e-mail*? Mandamos o orçamento por lá também.",
  emailInvalido: () => "Esse e-mail parece incompleto. Pode mandar de novo? Exemplo: *compras@empresa.com.br*",
  perguntaCnpj: () => "E o *CNPJ* da empresa ou instituição? O preço para empresa é calculado em cima dele.",
  cnpjInvalido: () => "Esse CNPJ não confere. Pode conferir e mandar de novo? São 14 números.",
  recebido: p => junta([`Pronto! Seu pedido de orçamento é o *nº ${p.numero}*. ✅`, "", "Nossa equipe confere os preços e o prazo e te manda o documento aqui mesmo, ainda hoje em horário comercial.", "", "_Quer incluir mais itens? É só escrever aqui que a equipe ajusta._"]),
  cancelado: () => "Tudo bem, cancelei. Quando quiser, é só chamar.",
  paraAprovar: (p, painel) => junta([
    `📝 *ORÇAMENTO B2B PARA APROVAR · nº ${p.numero}*`, "",
    "*Cliente*", p.cliente && p.cliente !== p.contato ? p.cliente : null, p.contato || "—", p.cnpj ? `CNPJ ${p.cnpj}` : "⚠️ CNPJ não conferiu", p.email || null, `📞 ${p.telefone}`, "",
    "*Itens*", ...(p.itens || []).map(i => `• ${i.qtd}× ${i.nome}${i.sku ? ` _(${i.sku})_` : ""} · ${brl(i.preco)}${i.semB2B ? "  ⚠️ _sem preço B2B_" : ""}${i.semCadastro ? "  ⚠️ _sem cadastro_" : ""}`), "",
    `*Total:* ${brl(totalProp(p))}`, p.campanha ? `Campanha: ${p.campanha}` : null,
    painel ? `\n👉 Revisar e aprovar: ${painel}/#propostas` : null,
  ]),
  envioCliente: p => junta([
    `Olá${primeiroNome(p.contato) ? ", " + primeiroNome(p.contato) : ""}. Conforme solicitado, segue a *Proposta Comercial nº ${p.numero}* da InoveLabor${p.link ? "" : " em PDF"}.`, "",
    `*Valor total:* ${brl(totalProp(p))}`, `*Validade:* ${Number(p.validadeDias) || 10} dias`, "",
    p.link ? `Acesse a proposta (pode salvar em PDF): ${p.link}\n` : null,
    "Permanecemos à disposição para quaisquer esclarecimentos. Para aprovar esta proposta, basta responder pelo WhatsApp ou pelo e-mail vendas@inovelabor.com.br.", "",
    "Atenciosamente,", "_Departamento Comercial · InoveLabor_",
  ]),
};
function clienteRespondeu(p, texto, painel) {
  return junta([`💬 *Cliente respondeu ao orçamento nº ${p.numero}*`, `${p.contato || p.cliente} · 📞 ${p.telefone}`, "", `_"${String(texto).slice(0, 500)}"_`, painel ? `\n👉 ${painel}/#propostas` : null]);
}

module.exports = { orc, clienteRespondeu, pedidoNovo, pedidoEnviado, pedidoConfirmado, compraNecessaria, linkRastreio };
