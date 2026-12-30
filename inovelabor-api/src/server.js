// Servidor da InoveLabor: painel (modo API), banco, webhook da Tray e fila de integrações.
const http = require("node:http");
const fs = require("node:fs");
const { docs, fila, novoId, agora } = require("./db");
const auth = require("./auth");
const fluxo = require("./fluxo");
const tray = require("./tray");
const vhsys = require("./vhsys");
const zap = require("./whatsapp");
const frete = require("./frete");
const orcamento = require("./orcamento");
const pdf = require("./pdf");

const PORTA = Number(process.env.PORT || 3100);
const COLECOES = ["leads", "negocios", "pedidos", "envios", "campanhas", "instagram", "produtos", "movimentos", "clientes", "compras", "propostas", "conteudos", "influenciadores", "parcerias", "config"];
const log = (o) => console.log(JSON.stringify({ em: agora(), ...o }));

const PAINEL_DIR = process.env.PAINEL_DIR || "/painel";
const ARQUIVOS = { "favicon.png": "image/png", "apple-touch-icon.png": "image/png", "logo-inovelabor.png": "image/png", "logo-inovelabor-branco.png": "image/png" };
function painelHtml() {
  return fs.readFileSync(PAINEL_DIR + "/index.html", "utf8").replace('window.RF_MODO="demo"', 'window.RF_MODO="api"');
}
function json(res, status, corpo, extra = {}) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra });
  res.end(JSON.stringify(corpo));
}
function lerCorpo(req, limite = 1e6) {
  return new Promise((ok, falha) => {
    let t = "", n = 0;
    req.on("data", c => { n += c.length; if (n > limite) { falha(new Error("grande")); req.destroy(); } else t += c; });
    req.on("end", () => ok(t)); req.on("error", falha);
  });
}

async function api(req, res, partes) {
  const [, , rota, id] = partes; // ["", "api", rota, id]
  if (rota === "login" && req.method === "POST") {
    const b = JSON.parse((await lerCorpo(req)) || "{}");
    const r = auth.login(b.email, b.senha);
    if (r.erro) { log({ evento: "login_falhou", email: b.email }); return json(res, 401, { erro: r.erro }); }
    log({ evento: "login", email: r.email });
    return json(res, 200, { email: r.email, nome: r.nome }, { "set-cookie": auth.setCookie(r.token) });
  }
  const u = auth.usuario(req);
  if (!u) return json(res, 401, { erro: "Entre de novo." });
  if (rota === "logout") { auth.sair(req); return json(res, 200, { ok: true }, { "set-cookie": auth.limparCookie }); }
  if (rota === "me") return json(res, 200, u);
  if (rota === "2fa") return json(res, req.method === "GET" ? 200 : 501, req.method === "GET" ? { ativo: false } : { erro: "Código no celular ainda não está ligado neste servidor." });
  if (rota === "rd") return json(res, 501, { erro: "O RD Station ainda não está ligado neste servidor." });
  if (rota === "all") {
    const tudo = {}; for (const c of COLECOES) tudo[c] = docs.todos(c);
    return json(res, 200, { ...tudo, rd: null, tray: fluxo.situacaoTray() });
  }
  if (rota === "frete" && id === "cotar" && req.method === "POST") {
    if (!frete.ligado()) return json(res, 501, { erro: "A cotação de frete ainda não está ligada (falta o token da Frenet e o CEP de origem)." });
    const b = JSON.parse((await lerCorpo(req)) || "{}");
    try { return json(res, 200, { opcoes: await frete.cotar(b) }); }
    catch (e) { log({ nivel: "erro", rota: "frete", erro: String(e.message) }); return json(res, 502, { erro: "Não deu para cotar agora: " + e.message }); }
  }
  // PDF da proposta (o painel manda o HTML do documento; o Chromium roda sem rede e sem JavaScript)
  if (rota === "pdf" && req.method === "POST") {
    if (!pdf.ligado()) return json(res, 501, { erro: "O gerador de PDF não está instalado neste servidor." });
    if (!/application\/json/.test(req.headers["content-type"] || "")) return json(res, 415, { erro: "Formato inválido." });
    const b = JSON.parse((await lerCorpo(req, 3e6)) || "{}");
    const arq = await pdf.gerar(String(b.html || ""));
    res.writeHead(200, { "content-type": "application/pdf", "content-disposition": `inline; filename="${pdf.nomeArquivo({ numero: String(b.numero || "").replace(/\D/g, "") })}"`, "cache-control": "no-store" });
    return res.end(arq);
  }
  if (rota === "status") {
    return json(res, 200, { integracoes: { pdf: pdf.ligado(), tray: tray.ligado(), vhsys: vhsys.ligado(), whatsapp: zap.ligado(), frete: frete.ligado() }, tray: fluxo.situacaoTray(), fila: fila.resumo(), erros: fila.erros() });
  }
  if (!COLECOES.includes(rota)) return json(res, 404, { erro: "Não encontrado." });
  // escrita só com JSON (barra formulário de outro site)
  if (req.method !== "GET" && req.method !== "DELETE" && !/application\/json/.test(req.headers["content-type"] || "")) return json(res, 415, { erro: "Formato inválido." });
  const corpo = req.method === "GET" || req.method === "DELETE" ? {} : JSON.parse((await lerCorpo(req)) || "{}");
  if (req.method === "POST" && !id) {
    const nid = novoId(); const d = docs.gravar(rota, nid, corpo); fluxo.depoisDeGravar(rota, d, null);
    return json(res, 200, { id: nid });
  }
  if (!id) return json(res, 405, { erro: "Método não aceito." });
  const did = decodeURIComponent(id); const antes = docs.um(rota, did);
  if (req.method === "PUT") { const d = docs.gravar(rota, did, corpo); fluxo.depoisDeGravar(rota, d, antes); return json(res, 200, { id: did }); }
  if (req.method === "PATCH") { const d = docs.mesclar(rota, did, corpo); fluxo.depoisDeGravar(rota, d, antes); return json(res, 200, { id: did }); }
  if (req.method === "DELETE") { docs.apagar(rota, did); log({ evento: "apagou", col: rota, id: did, por: u.email }); return json(res, 200, { ok: true }); }
  return json(res, 405, { erro: "Método não aceito." });
}

// O endereço é fixo e público: qualquer um pode chamar. Por isso o aviso só diz "olhe o pedido N" e nada dele é gravado:
// os dados vêm sempre da Tray. Aviso repetido ou em excesso é descartado (a busca de 15 minutos cobre o que faltar).
const MAX_AVISOS_HORA = 300; let avisos = { hora: 0, n: 0 };
async function webhookTray(req, res) {
  const p = Object.fromEntries(new URLSearchParams(await lerCorpo(req, 1e4)));
  json(res, 200, { ok: true }); // a Tray quer resposta rápida; o trabalho vai para a fila
  if (!tray.ligado() || !process.env.TRAY_STORE_ID || String(p.seller_id) !== String(process.env.TRAY_STORE_ID)) return;
  if (!/^order$/i.test(p.scope_name || "") || !/^\d{1,12}$/.test(p.scope_id || "") || !/^(insert|update|delete)$/i.test(p.act || "")) return;
  const dados = { scope_name: "order", scope_id: p.scope_id, act: p.act.toLowerCase() };
  if (fila.pendente("tray_evento", dados)) return;
  const hora = Math.floor(Date.now() / 36e5); if (avisos.hora !== hora) avisos = { hora, n: 0 };
  if (++avisos.n > MAX_AVISOS_HORA) { if (avisos.n === MAX_AVISOS_HORA + 1) log({ nivel: "erro", evento: "webhook_tray_excesso" }); return; }
  fila.pôr("tray_evento", dados);
  log({ evento: "webhook_tray", scope: "order", id: p.scope_id, act: dados.act });
}

// mensagens que chegam no número de orçamento (Evolution > Webhook, evento MESSAGES_UPSERT)
async function webhookWhatsapp(req, res, segredo) {
  if (!process.env.WEBHOOK_SEGREDO || segredo !== process.env.WEBHOOK_SEGREDO) return json(res, 404, { erro: "Não encontrado." });
  const ev = JSON.parse((await lerCorpo(req, 2e6)) || "{}");
  json(res, 200, { ok: true });
  if (!/messages[._]upsert/i.test(ev.event || "")) return;
  try { const r = await orcamento.mensagemRecebida(ev); if (r !== "outra_instancia") log({ evento: "whatsapp_recebido", resultado: r }); }
  catch (e) { log({ nivel: "erro", rota: "webhook_whatsapp", erro: String(e.message || e) }); }
}
// documento do orçamento para o cliente (link com token, sem login)
function paginaOrcamento(res, token) {
  const p = orcamento.porToken(token);
  if (!p || !p.html) { res.writeHead(404, { "content-type": "text/html; charset=utf-8" }); return res.end("<p style=\"font-family:sans-serif\">Orçamento não encontrado. Fale com a InoveLabor: (11) 2791-2239.</p>"); }
  res.writeHead(200, {
    "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer", "x-robots-tag": "noindex",
    // página isolada: sem cookies do painel, sem chamadas para fora
    "content-security-policy": "sandbox allow-scripts allow-modals; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https:; img-src https: data:",
  });
  if (!p.vistoEm) docs.mesclar("propostas", p.id, { vistoEm: agora() });
  res.end(p.html);
}

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const partes = url.pathname.split("/");
  try {
    if (url.pathname === "/saude") return json(res, 200, { ok: true });
    if (partes[1] === "api") return await api(req, res, partes);
    if (url.pathname === "/webhook/tray") return req.method === "POST" ? await webhookTray(req, res) : json(res, 200, { ok: true });
    if (partes[1] === "webhook" && partes[2] === "whatsapp" && req.method === "POST") return await webhookWhatsapp(req, res, partes[3]);
    if (partes[1] === "orcamento" && req.method === "GET" && partes.length === 3) return paginaOrcamento(res, partes[2]);
    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache", "x-frame-options": "DENY", "referrer-policy": "same-origin" });
      return res.end(painelHtml());
    }
    if (req.method === "GET" && partes[1] === "fontes" && /^poppins-\d{3}\.woff2$/.test(partes[2] || "") && fs.existsSync(PAINEL_DIR + "/fontes/" + partes[2])) {
      res.writeHead(200, { "content-type": "font/woff2", "cache-control": "public, max-age=604800", "access-control-allow-origin": "*" });
      return res.end(fs.readFileSync(PAINEL_DIR + "/fontes/" + partes[2]));
    }
    const nome = partes[1];
    if (req.method === "GET" && partes.length === 2 && ARQUIVOS[nome] && fs.existsSync(PAINEL_DIR + "/" + nome)) {
      res.writeHead(200, { "content-type": ARQUIVOS[nome], "cache-control": "public, max-age=86400" });
      return res.end(fs.readFileSync(PAINEL_DIR + "/" + nome));
    }
    json(res, 404, { erro: "Não encontrado." });
  } catch (e) {
    log({ nivel: "erro", rota: url.pathname, erro: String(e.message || e) });
    if (!res.headersSent) json(res, e instanceof SyntaxError ? 400 : 500, { erro: "Algo deu errado. Tente de novo." });
  }
});

servidor.listen(PORTA, () => log({ evento: "no_ar", porta: PORTA, tray: tray.ligado(), vhsys: vhsys.ligado(), whatsapp: zap.ligado() }));
setInterval(() => fluxo.processarFila().catch(e => log({ nivel: "erro", erro: String(e) })), 5000);
// o webhook traz na hora; esta busca confere tudo ao ligar e a cada 15 minutos
const buscarTray = () => fluxo.sincronizarTray().then(r => r && log({ evento: "tray_sync", ...r })).catch(e => log({ nivel: "erro", evento: "tray_sync", erro: String(e.message || e) }));
setTimeout(buscarTray, 5000);
setInterval(buscarTray, 15 * 60e3);
