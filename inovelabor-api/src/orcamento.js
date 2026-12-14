// Orçamento B2B pelo WhatsApp: o cliente clica em "Pedir orçamento" na landing,
// a mensagem chega aqui (webhook da Evolution), o robô pergunta e-mail e CNPJ
// (o nome vem do próprio WhatsApp), monta a proposta com o preço B2B e avisa a Luisa.
// Quando ela aprova no painel, o cliente recebe o link do documento.
const crypto = require("node:crypto");
const { docs, fila, kv, agora, novoId } = require("./db");
const zap = require("./whatsapp");
const msg = require("./mensagens");
const pdf = require("./pdf");

const VALIDADE_CONVERSA_H = 24;
const PAGAMENTO_PADRAO = "Boleto 28 dias para CNPJ, ou Pix com 5% de desconto";
const PRAZO_PADRAO = "Até 5 dias úteis após a aprovação (itens em estoque)";
const painel = () => (process.env.PAINEL_URL || "").replace(/\/$/, "");
const so = s => String(s || "").replace(/\D/g, "");

// ---------- leitura da mensagem da landing ----------
// 'Quero um orçamento para o produto: "Béquer 250 mL" (cód. VID-BQ250)'  e a lista "• 2x nome (cód. SKU)"
function lerPedido(texto) {
  const t = String(texto || "");
  if (!/or[çc]amento|cota[çc][ãa]o/i.test(t)) return null;
  const itens = [];
  const um = t.match(/produto:\s*["“]([^"”]+)["”](?:\s*\(c[óo]d\.?\s*([^)]+)\))?/i);
  if (um) itens.push({ nome: um[1].trim(), sku: (um[2] || "").trim(), qtd: 0 });
  for (const l of t.split(/\n/)) {
    const m = l.match(/^\s*[•\-*]\s*(\d+)\s*[x×]\s*(.+?)(?:\s*\(c[óo]d\.?\s*([^)]+)\))?\s*$/i);
    if (m) itens.push({ nome: m[2].trim(), sku: (m[3] || "").trim(), qtd: Number(m[1]) });
  }
  const camp = t.match(/\(campanha:\s*([^)]+)\)/i);
  const emp = t.match(/Empresa\/Institui[çc][ãa]o:\s*(.+)/i), nome = t.match(/^Nome:\s*(.+)$/im);
  return { itens, campanha: camp ? camp[1].trim() : "", empresa: emp ? emp[1].trim() : "", nome: nome ? nome[1].trim() : "" };
}
function cnpjValido(c) {
  c = so(c); if (c.length !== 14 || /^(\d)\1+$/.test(c)) return false;
  const dv = n => { let s = 0, p = n - 7; for (let i = 0; i < n; i++) { s += Number(c[i]) * p--; if (p < 2) p = 9; } const r = s % 11; return r < 2 ? 0 : 11 - r; };
  return dv(12) === Number(c[12]) && dv(13) === Number(c[13]);
}
const fmtCnpj = c => so(c).replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
const emailValido = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || "").trim());

function acharProduto(it) {
  const ps = docs.todos("produtos");
  const sku = it.sku.toLowerCase(), nome = it.nome.toLowerCase();
  return (sku && ps.find(p => String(p.sku || "").toLowerCase() === sku)) || ps.find(p => String(p.nome || "").toLowerCase() === nome) || null;
}

// ---------- proposta ----------
function criarProposta(c) {
  const numero = docs.todos("propostas").reduce((a, x) => Math.max(a, Number(x.numero) || 0), 2000) + 1;
  const itens = c.itens.map(it => {
    const p = acharProduto(it);
    const b2b = Number(p?.precoB2B) || 0;
    return { produtoId: p?.id || "", nome: p?.nome || it.nome, sku: p?.sku || it.sku, marca: p?.marca || "", qtd: it.qtd || 1, preco: b2b || Number(p?.preco) || 0, semB2B: !b2b, semCadastro: !p || undefined };
  });
  const id = novoId();
  const d = {
    numero, cliente: c.empresa || c.nome || "", contato: c.nome || "", telefone: c.numero, email: c.email || "", cnpj: c.cnpj ? fmtCnpj(c.cnpj) : "",
    itens, descontoPct: 0, frete: 0, validadeDias: 10, pagamento: PAGAMENTO_PADRAO, prazoEntrega: PRAZO_PADRAO,
    status: "aprovacao", criadoEm: agora(), origem: "WhatsApp · landing" + (c.campanha ? " · " + c.campanha : ""), campanha: c.campanha || "",
    obsInterna: c.cnpjInvalido ? `CNPJ informado não confere: ${c.cnpjInvalido}` : "",
  };
  docs.gravar("propostas", id, d);
  return { id, ...d };
}

// ---------- conversa ----------
const chave = n => "orc:" + n;
function responder(numero, texto) { fila.pôr("whatsapp", { numero, texto, instancia: process.env.ORCAMENTO_INSTANCE || undefined }); }

async function mensagemRecebida(ev) {
  const inst = process.env.ORCAMENTO_INSTANCE;
  if (!inst || ev.instance !== inst) return "outra_instancia";
  const d = ev.data || {}; const k = d.key || {};
  if (k.fromMe || !/@s\.whatsapp\.net$/.test(k.remoteJid || "")) return "ignorado";
  const numero = so(k.remoteJid.split("@")[0]);
  const texto = (d.message?.conversation || d.message?.extendedTextMessage?.text || "").trim();
  if (!texto) return "sem_texto";
  let c = kv.ler(chave(numero));
  if (c && Date.now() - new Date(c.em).getTime() > VALIDADE_CONVERSA_H * 3600e3) c = null;

  const novo = lerPedido(texto);
  if (!c && !(novo && novo.itens.length)) {
    // cliente respondendo a um orçamento já enviado: repassa para a equipe
    const env = docs.todos("propostas").filter(p => p.status === "enviada" && so(p.telefone).endsWith(numero.slice(-10)) && Date.now() - new Date(p.enviadaEm || p.criadoEm).getTime() < 30 * 864e5)
      .sort((a, b) => String(b.enviadaEm).localeCompare(String(a.enviadaEm)))[0];
    if (env) { for (const n of zap.numeros("AVISO_APROVACAO_NUMEROS")) fila.pôr("whatsapp", { numero: n, texto: msg.clienteRespondeu(env, texto, painel()) }); return "repassado"; }
    return "fora_do_fluxo"; // conversa comum: fica para o atendimento humano
  }
  if (/^(cancelar|sair|parar)$/i.test(texto)) { kv.gravar(chave(numero), null); responder(numero, msg.orc.cancelado()); return "cancelado"; }

  if (novo && novo.itens.length) { // começo (ou recomeço com outro produto)
    c = { numero, nome: d.pushName || novo.nome || "", empresa: novo.empresa, itens: novo.itens, campanha: novo.campanha, em: agora(), etapa: "" };
    c.etapa = c.itens.some(i => !i.qtd) ? "qtd" : "email";
    kv.gravar(chave(numero), c);
    responder(numero, msg.orc.ola(c));
    responder(numero, c.etapa === "qtd" ? msg.orc.perguntaQtd(c) : msg.orc.perguntaEmail(c));
    return "iniciado";
  }
  if (c.etapa === "qtd") {
    const q = parseInt(so(texto), 10);
    if (!q || q > 100000) { responder(numero, msg.orc.qtdInvalida()); return "qtd_invalida"; }
    c.itens = c.itens.map(i => i.qtd ? i : { ...i, qtd: q }); c.etapa = "email";
    kv.gravar(chave(numero), c); responder(numero, msg.orc.perguntaEmail(c)); return "qtd";
  }
  if (c.etapa === "email") {
    const e = (texto.match(/[^\s@]+@[^\s@]+\.[^\s@]{2,}/) || [])[0];
    if (!e || !emailValido(e)) { responder(numero, msg.orc.emailInvalido()); return "email_invalido"; }
    c.email = e.toLowerCase(); c.etapa = "cnpj"; c.tentCnpj = 0;
    kv.gravar(chave(numero), c); responder(numero, msg.orc.perguntaCnpj(c)); return "email";
  }
  if (c.etapa === "cnpj") {
    if (!cnpjValido(texto)) {
      c.tentCnpj = (c.tentCnpj || 0) + 1;
      if (c.tentCnpj < 2) { kv.gravar(chave(numero), c); responder(numero, msg.orc.cnpjInvalido()); return "cnpj_invalido"; }
      c.cnpjInvalido = texto.slice(0, 40); // segue assim mesmo: a Luisa confere
    } else c.cnpj = so(texto);
    const pr = criarProposta(c);
    kv.gravar(chave(numero), null);
    responder(numero, msg.orc.recebido(pr));
    for (const n of zap.numeros("AVISO_APROVACAO_NUMEROS")) fila.pôr("whatsapp", { numero: n, texto: msg.orc.paraAprovar(pr, painel()) }, `aprovar-${pr.id}-${n}`);
    return "proposta_criada";
  }
  return "nada";
}

// ---------- aprovada no painel: manda o link ao cliente ----------
function depoisDeGravar(doc, antes) {
  if (doc.status !== "enviada" || antes?.status === "enviada") return;
  let token = doc.token;
  if (!token) { token = crypto.randomBytes(16).toString("hex"); docs.mesclar("propostas", doc.id, { token }); }
  if (!zap.ligado() || !doc.telefone) return;
  const instancia = process.env.ORCAMENTO_INSTANCE || undefined;
  const modo = process.env.AVISO_CLIENTE;
  let destinos = [];
  if (modo === "teste") destinos = zap.numeros("AVISO_APROVACAO_NUMEROS");
  else if (modo === "1") { const tel = so(doc.telefone); if (tel.length >= 10) destinos = [tel.startsWith("55") && tel.length >= 12 ? tel : "55" + tel]; }
  for (const n of destinos) fila.pôr("orcamento_cliente", { propostaId: doc.id, numero: n, teste: modo === "teste", instancia }, `orc-cliente-${doc.id}-${n}`);
}
// tarefa da fila: mensagem formal + PDF da proposta (sem Chromium, manda o link)
async function enviarAoCliente(d) {
  const p = docs.um("propostas", d.propostaId); if (!p) return;
  const link = p.token ? `${painel()}/orcamento/${p.token}` : "";
  const comPdf = pdf.ligado() && p.html;
  let txt = msg.orc.envioCliente({ ...p, link: comPdf ? "" : link });
  if (d.teste) txt = "(TESTE: o cliente receberia)\n\n" + txt;
  if (comPdf) {
    const arq = await pdf.gerar(p.html);
    await zap.enviar(d.numero, txt, d.instancia);
    await zap.enviarDocumento(d.numero, arq, pdf.nomeArquivo(p), `Proposta comercial nº ${p.numero}`, d.instancia);
  } else await zap.enviar(d.numero, txt, d.instancia);
  if (!d.teste) docs.mesclar("propostas", p.id, { pdfEnviadoEm: agora() });
}
const porToken = t => /^[a-f0-9]{32}$/.test(t || "") ? docs.todos("propostas").find(p => p.token === t) || null : null;

module.exports = { enviarAoCliente, mensagemRecebida, depoisDeGravar, porToken, lerPedido, cnpjValido, criarProposta };
