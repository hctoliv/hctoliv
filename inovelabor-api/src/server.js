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
const captcha = require("./captcha");
const crypto = require("node:crypto");

const PORTA = Number(process.env.PORT || 3100);
const COLECOES = ["leads", "negocios", "pedidos", "envios", "campanhas", "instagram", "produtos", "movimentos", "clientes", "compras", "propostas", "conteudos", "influenciadores", "parcerias", "config"];
const log = (o) => console.log(JSON.stringify({ em: agora(), ...o }));

const PAINEL_DIR = process.env.PAINEL_DIR || "/painel";
const ARQUIVOS = { "favicon.png": "image/png", "apple-touch-icon.png": "image/png", "logo-inovelabor.png": "image/png", "logo-inovelabor-branco.png": "image/png" };
// Cada <script> da página recebe um nonce novo: script injetado em nome de cliente, produto ou mensagem não roda.
function painelHtml(nonce) {
  return fs.readFileSync(PAINEL_DIR + "/index.html", "utf8")
    .replace('window.RF_MODO="demo"', () => `window.RF_MODO="api";window.CAPTCHA_SITE=${JSON.stringify(captcha.ligado() ? captcha.chaveSite() : "")}`)
    .replace(/<script(?=>)/g, `<script nonce="${nonce}"`);
}
const cspPainel = nonce => ["default-src 'none'", `script-src 'nonce-${nonce}' 'self' https://challenges.cloudflare.com`, "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data: blob:", "media-src 'self' blob:", "connect-src 'self' https://challenges.cloudflare.com", "frame-src https://challenges.cloudflare.com blob:", "object-src blob:",
  "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'"].join("; ");
// valem para toda resposta; cada rota pode trocar a CSP pela sua
const CABECALHOS = {
  "strict-transport-security": "max-age=31536000", "x-content-type-options": "nosniff", "x-frame-options": "DENY", "referrer-policy": "no-referrer", "x-robots-tag": "noindex, nofollow",
  "permissions-policy": "camera=(self), microphone=(), geolocation=(), payment=(), usb=()", "cross-origin-opener-policy": "same-origin-allow-popups",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};
// O Caddy descarta o X-Forwarded-For que vem de fora e escreve o IP real; vale o último da lista.
const ipDe = req => String(req.headers["x-forwarded-for"] || "").split(",").pop().trim().slice(0, 45) || req.socket.remoteAddress || "";
const igual = (a, b) => { const h = x => crypto.createHash("sha256").update(String(x)).digest(); return crypto.timingSafeEqual(h(a), h(b)); };
// escrita só a partir do próprio Painel
function outroSite(req) {
  const s = req.headers["sec-fetch-site"]; if (s && s !== "same-origin") return true;
  const o = req.headers.origin; if (!o) return false;
  try { return new URL(o).host !== req.headers.host; } catch { return true; }
}
function json(res, status, corpo, extra = {}) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra });
  res.end(JSON.stringify(corpo));
}
function lerCorpo(req, limite = 1e6) {
  return new Promise((ok, falha) => {
    const t = []; let n = 0;
    req.on("data", c => { n += c.length; if (n > limite) { t.length = 0; falha(Object.assign(new Error("grande"), { status: 413 })); } else t.push(c); });
    req.on("end", () => ok(Buffer.concat(t).toString("utf8"))); req.on("error", falha);
  });
}

// corpo JSON que é sempre um objeto
async function lerJson(req, limite) {
  if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) throw Object.assign(new Error("tipo"), { status: 415 });
  const b = JSON.parse((await lerCorpo(req, limite)) || "{}");
  if (!b || typeof b !== "object" || Array.isArray(b)) throw Object.assign(new Error("corpo"), { status: 400 });
  return b;
}
const enviar = (res, r, extra) => { const { status, ...corpo } = r; return json(res, status || 200, corpo, extra); };

async function api(req, res, partes) {
  const [, , rota, id] = partes; // ["", "api", rota, id]
  if (req.method !== "GET" && outroSite(req)) return json(res, 403, { erro: "Pedido recusado." });
  const ip = ipDe(req);
  if (rota === "login" && req.method === "POST") {
    const b = await lerJson(req, 1e4), quem = String(b.email || "").slice(0, 100);
    const robo = await captcha.conferir(b.captcha, ip);
    if (robo) { log({ evento: "captcha_recusou", ip, motivo: robo.motivo }); return json(res, robo.status, { erro: robo.erro }); }
    const r = await auth.login(b.email, b.senha, b.codigo, ip);
    if (r.erro) { log({ evento: r.precisaCodigo ? "login_codigo" : "login_falhou", email: quem, ip, status: r.status }); return enviar(res, r); }
    log({ evento: "login", email: r.email, ip });
    return json(res, 200, { email: r.email, nome: r.nome }, { "set-cookie": auth.setCookie(r.token) });
  }
  const u = auth.usuario(req);
  if (!u) return json(res, 401, { erro: "Entre de novo." });
  if (rota === "logout" && req.method === "POST") { auth.sair(req); return json(res, 200, { ok: true }, { "set-cookie": auth.limparCookie }); }
  if (rota === "me") return json(res, 200, u);
  if (rota === "2fa") {
    if (req.method === "GET") return json(res, 200, auth.doisFatores.estado(u.email));
    if (req.method !== "POST") return json(res, 405, { erro: "Método não aceito." });
    const b = await lerJson(req, 1e4); let r;
    if (id === "iniciar") r = await auth.doisFatores.iniciar(u.email, b.senha, ip);
    else if (id === "ativar") r = auth.doisFatores.ativar(u.email, b.codigo, auth.cookieDe(req));
    else if (id === "desativar") r = await auth.doisFatores.desativar(u.email, b.senha, b.codigo, ip);
    else return json(res, 404, { erro: "Não encontrado." });
    log({ evento: "2fa_" + id, email: u.email, ip, ok: !r.erro }); return enviar(res, r);
  }
  if (rota === "rd") return json(res, 501, { erro: "O RD Station ainda não está ligado neste servidor." });
  if (rota === "all") {
    const tudo = {}; for (const c of COLECOES) tudo[c] = docs.todos(c);
    return json(res, 200, { ...tudo, rd: null, tray: fluxo.situacaoTray() });
  }
  if (rota === "frete" && id === "cotar" && req.method === "POST") {
    if (!frete.ligado()) return json(res, 501, { erro: "A cotação de frete ainda não está ligada (falta o token da Frenet e o CEP de origem)." });
    const b = await lerJson(req, 1e5);
    try { return json(res, 200, { opcoes: await frete.cotar(b) }); }
    catch (e) { log({ nivel: "erro", rota: "frete", erro: String(e.message) }); return json(res, 502, { erro: "Não deu para cotar agora: " + e.message }); }
  }
  // PDF da proposta (o painel manda o HTML do documento; o Chromium roda sem rede e sem JavaScript)
  if (rota === "pdf" && req.method === "POST") {
    if (!pdf.ligado()) return json(res, 501, { erro: "O gerador de PDF não está instalado neste servidor." });
    const b = await lerJson(req, 3e6);
    const arq = await pdf.gerar(String(b.html || ""));
    res.writeHead(200, { "content-type": "application/pdf", "content-disposition": `inline; filename="${pdf.nomeArquivo({ numero: String(b.numero || "").replace(/\D/g, "") })}"`, "cache-control": "no-store" });
    return res.end(arq);
  }
  if (rota === "status") {
    return json(res, 200, { integracoes: { captcha: captcha.ligado(), pdf: pdf.ligado(), tray: tray.ligado(), vhsys: vhsys.ligado(), whatsapp: zap.ligado(), frete: frete.ligado() }, tray: fluxo.situacaoTray(), fila: fila.resumo(), erros: fila.erros() });
  }
  if (!COLECOES.includes(rota)) return json(res, 404, { erro: "Não encontrado." });
  // escrita só com JSON (barra formulário de outro site)
  const corpo = req.method === "GET" || req.method === "DELETE" ? {} : await lerJson(req, 1e6);
  if (req.method === "POST" && !id) {
    const nid = novoId(); const d = docs.gravar(rota, nid, corpo); fluxo.depoisDeGravar(rota, d, null); log({ evento: "criou", col: rota, id: nid, por: u.email });
    return json(res, 200, { id: nid });
  }
  if (!id) return json(res, 405, { erro: "Método não aceito." });
  const did = decodeURIComponent(id); if (did.length > 120) return json(res, 400, { erro: "Código inválido." });
  const antes = docs.um(rota, did);
  if (req.method === "PUT") { const d = docs.gravar(rota, did, corpo); fluxo.depoisDeGravar(rota, d, antes); log({ evento: "alterou", col: rota, id: did, por: u.email }); return json(res, 200, { id: did }); }
  if (req.method === "PATCH") { const d = docs.mesclar(rota, did, corpo); fluxo.depoisDeGravar(rota, d, antes); log({ evento: "alterou", col: rota, id: did, por: u.email }); return json(res, 200, { id: did }); }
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
  if (!process.env.WEBHOOK_SEGREDO || !igual(segredo, process.env.WEBHOOK_SEGREDO)) return json(res, 404, { erro: "Não encontrado." });
  const ev = JSON.parse((await lerCorpo(req, 2e6)) || "{}");
  json(res, 200, { ok: true });
  if (!/messages[._]upsert/i.test(ev.event || "")) return;
  try { const r = await orcamento.mensagemRecebida(ev); if (r !== "outra_instancia") log({ evento: "whatsapp_recebido", resultado: r }); }
  catch (e) { log({ nivel: "erro", rota: "webhook_whatsapp", erro: String(e.message || e) }); }
}
// documento do orçamento para o cliente (link com token, sem login)
function paginaOrcamento(res, token) {
  const p = orcamento.porToken(token);
  if (!p || !p.html) { res.writeHead(404, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }); return res.end("<p style=\"font-family:sans-serif\">Orçamento não encontrado. Fale com a InoveLabor: (11) 2791-2239.</p>"); }
  res.writeHead(200, {
    "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer", "x-robots-tag": "noindex",
    // página isolada: sem cookies do painel, sem chamadas para fora
    "content-security-policy": "sandbox allow-scripts allow-modals; default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https:; img-src https: data:",
  });
  if (!p.vistoEm) docs.mesclar("propostas", p.id, { vistoEm: agora() });
  res.end(p.html);
}

const servidor = http.createServer(async (req, res) => {
  for (const [k, v] of Object.entries(CABECALHOS)) res.setHeader(k, v);
  let rota = "?"; // nunca vai para o log o caminho inteiro: o do WhatsApp e o do orçamento têm segredo
  try {
    // endereço malformado (ex.: "//") vira 400; antes derrubava o serviço
    if (!URL.canParse(req.url, "http://x")) return json(res, 400, { erro: "Endereço inválido." });
    const url = new URL(req.url, "http://x"), partes = url.pathname.split("/");
    rota = "/" + partes.slice(1, 3).map((p, i) => i && partes[1] === "orcamento" ? "*" : p.slice(0, 40)).join("/");
    if (url.pathname === "/saude") return json(res, 200, { ok: true });
    if (partes[1] === "api") return await api(req, res, partes);
    if (url.pathname === "/webhook/tray") return req.method === "POST" ? await webhookTray(req, res) : json(res, 200, { ok: true });
    if (partes[1] === "webhook" && partes[2] === "whatsapp" && req.method === "POST") return await webhookWhatsapp(req, res, partes[3]);
    if (partes[1] === "orcamento" && req.method === "GET" && partes.length === 3) return paginaOrcamento(res, partes[2]);
    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      const nonce = crypto.randomBytes(16).toString("base64");
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "strict-origin-when-cross-origin", "content-security-policy": cspPainel(nonce) });
      return res.end(painelHtml(nonce));
    }
    if (req.method === "GET" && partes[1] === "fontes" && /^poppins-\d{3}\.woff2$/.test(partes[2] || "") && fs.existsSync(PAINEL_DIR + "/fontes/" + partes[2])) {
      res.writeHead(200, { "content-type": "font/woff2", "cache-control": "public, max-age=604800", "access-control-allow-origin": "*" });
      return res.end(fs.readFileSync(PAINEL_DIR + "/fontes/" + partes[2]));
    }
    if (req.method === "GET" && url.pathname === "/vendor/zxing-browser.min.js") {
      res.writeHead(200, { "content-type": "text/javascript; charset=utf-8", "cache-control": "public, max-age=604800" });
      return res.end(fs.readFileSync(PAINEL_DIR + "/vendor/zxing-browser.min.js"));
    }
    const nome = partes[1];
    if (req.method === "GET" && partes.length === 2 && Object.hasOwn(ARQUIVOS, nome) && fs.existsSync(PAINEL_DIR + "/" + nome)) {
      res.writeHead(200, { "content-type": ARQUIVOS[nome], "cache-control": "public, max-age=86400" });
      return res.end(fs.readFileSync(PAINEL_DIR + "/" + nome));
    }
    json(res, 404, { erro: "Não encontrado." });
  } catch (e) {
    const status = e.status || (e instanceof SyntaxError || e instanceof URIError ? 400 : 500);
    log({ nivel: status < 500 ? "aviso" : "erro", rota, status, erro: e instanceof SyntaxError ? "json inválido" : String(e.message || e).slice(0, 300) });
    if (status === 413) { res.setHeader("connection", "close"); res.on("finish", () => req.destroy()); }
    if (!res.headersSent) json(res, status, { erro: { 413: "Conteúdo grande demais.", 415: "Formato inválido.", 503: "Servidor ocupado. Tente de novo em instantes." }[status] || "Algo deu errado. Tente de novo." });
  }
});

servidor.headersTimeout = 15e3; servidor.requestTimeout = 60e3; // conexão lenta de propósito não fica presa
if (captcha.incompleto()) log({ nivel: "aviso", evento: "captcha_incompleto", erro: "falta uma das chaves do Turnstile (ou a chave do site é inválida); o login segue sem captcha" });
servidor.listen(PORTA, () => log({ evento: "no_ar", porta: PORTA, captcha: captcha.ligado(), tray: tray.ligado(), vhsys: vhsys.ligado(), whatsapp: zap.ligado() }));
setInterval(() => fluxo.processarFila().catch(e => log({ nivel: "erro", erro: String(e) })), 5000);
// o webhook traz na hora; esta busca confere tudo ao ligar e a cada 15 minutos
const buscarTray = () => fluxo.sincronizarTray().then(r => r && log({ evento: "tray_sync", ...r })).catch(e => log({ nivel: "erro", evento: "tray_sync", erro: String(e.message || e) }));
setTimeout(buscarTray, 5000);
setInterval(buscarTray, 15 * 60e3);
