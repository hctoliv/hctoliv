const { test, before, after } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path"), http = require("node:http"), net = require("node:net");
const { spawn, execFileSync } = require("node:child_process"), { DatabaseSync } = require("node:sqlite");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "inovelabor-")), procs = [], PAINEL = path.join(__dirname, "../../docs/inovelabor"), SENHA = "senha-de-teste-123";
let cf, pedidos = [];
before(async () => { // Cloudflare simulada
  cf = http.createServer((req, res) => { let t = ""; req.on("data", c => t += c).on("end", () => { const p = Object.fromEntries(new URLSearchParams(t)); pedidos.push(p);
    const r = { bom: { success: true, action: "login", hostname: "painel.exemplo" }, outro: { success: true, action: "login", hostname: "outro.site" }, acao: { success: true, action: "x", hostname: "painel.exemplo" } }[p.response] || { success: false, "error-codes": ["invalid-input-response"] };
    res.end(JSON.stringify(r)); }); });
  await new Promise(ok => cf.listen(0, "127.0.0.1", ok));
});
after(() => { procs.forEach(p => p.kill()); cf.close(); fs.rmSync(dir, { recursive: true, force: true }); });

async function subir(porta, extra = {}) {
  const env = { PATH: process.env.PATH, NODE_NO_WARNINGS: "1", PORT: String(porta), DB_PATH: path.join(dir, porta + ".db"), PAINEL_DIR: PAINEL, ...extra };
  execFileSync(process.execPath, ["-e", `require(${JSON.stringify(path.join(__dirname, "../src/auth.js"))}).criarUsuario("Ana@x.com","Ana",${JSON.stringify(SENHA)})`], { env });
  const p = spawn(process.execPath, [path.join(__dirname, "../src/server.js")], { stdio: ["ignore", "pipe", "pipe"], env }); procs.push(p);
  const s = { url: `http://127.0.0.1:${porta}`, db: env.DB_PATH, log: "" }; p.stdout.on("data", d => s.log += d); p.stderr.on("data", d => s.log += d);
  for (let i = 0; i < 50; i++) { if (await fetch(s.url + "/saude").then(r => r.ok, () => false)) break; await new Promise(ok => setTimeout(ok, 100)); }
  s.pedir = (m, rota, corpo, h = {}) => fetch(s.url + rota, { method: m, headers: { ...(corpo === undefined ? {} : { "content-type": "application/json" }), ...h }, body: corpo === undefined ? undefined : typeof corpo === "string" ? corpo : JSON.stringify(corpo) });
  s.login = async (c = {}, h) => { const r = await s.pedir("POST", "/api/login", { email: "ana@x.com", senha: SENHA, ...c }, h); return { status: r.status, j: await r.json(), cookie: (r.headers.get("set-cookie") || "").split(";")[0], set: r.headers.get("set-cookie") }; };
  return s;
}
const cru = (porta, texto) => new Promise(ok => { let t = ""; const c = net.connect(porta, "127.0.0.1", () => c.write(texto)); c.on("data", d => t += d).on("close", () => ok(t)).on("error", () => ok(t)); setTimeout(() => c.destroy(), 1500); });

test("sessão, cabeçalhos, pedidos de fora e endereço malformado", async () => {
  const s = await subir(3921, { WEBHOOK_SEGREDO: "segredo-do-webhook" });
  assert.match(await cru(3921, "GET // HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n"), /^HTTP\/1.1 400/);
  assert.equal((await fetch(s.url + "/saude")).status, 200);
  const pag = await fetch(s.url + "/"), html = await pag.text(), nonce = /'nonce-([^']+)'/.exec(pag.headers.get("content-security-policy"))[1];
  assert.equal(html.match(/<script nonce="/g).length, 4); assert.ok(html.includes(`<script nonce="${nonce}">`) && !html.includes("<script>")); assert.ok(html.includes('window.CAPTCHA_SITE=""'));
  assert.ok(pag.headers.get("strict-transport-security") && pag.headers.get("x-content-type-options") === "nosniff");
  assert.equal((await fetch(s.url + "/api/all")).status, 401);
  const l = await s.login(); assert.equal(l.status, 200); assert.match(l.set, /^__Host-sessao=.*HttpOnly; Secure; SameSite=Strict/);
  const c = { cookie: l.cookie };
  assert.equal((await s.pedir("GET", "/api/me", undefined, c)).status, 200);
  const d = new DatabaseSync(s.db); assert.notEqual(d.prepare("SELECT token FROM sessoes").get().token, l.cookie.split("=")[1]); d.close();
  assert.equal((await s.pedir("POST", "/api/leads", { nome: "a" }, { ...c, origin: "https://mau.site" })).status, 403);
  assert.equal((await s.pedir("DELETE", "/api/leads/1", undefined, { ...c, "sec-fetch-site": "same-site" })).status, 403);
  assert.equal((await s.pedir("POST", "/api/leads", { nome: "ação" }, { ...c, origin: s.url })).status, 200);
  assert.equal((await s.pedir("POST", "/api/leads", "null", c)).status, 400);
  assert.equal((await s.pedir("PUT", "/api/leads/%zz", {}, c)).status, 400);
  assert.equal((await s.pedir("POST", "/api/leads", { x: "a".repeat(1.1e6) }, c)).status, 413);
  assert.equal((await s.pedir("POST", "/webhook/whatsapp/errado", {})).status, 404);
  assert.equal((await s.pedir("POST", "/webhook/whatsapp/segredo-do-webhook", "{ruim")).status, 400);
  assert.ok(!s.log.includes("segredo-do-webhook"));
  await s.pedir("GET", "/api/logout", undefined, c); assert.equal((await s.pedir("GET", "/api/me", undefined, c)).status, 200);
  await s.pedir("POST", "/api/logout", undefined, c); assert.equal((await s.pedir("GET", "/api/me", undefined, c)).status, 401);
});
test("trava contra chute não tranca o dono em outro endereço", async () => {
  const s = await subir(3922), de = ip => ({ "x-forwarded-for": "9.9.9.9, " + ip });
  for (let i = 0; i < 8; i++) assert.equal((await s.login({ senha: "x" }, de("1.1.1.1"))).status, 401);
  assert.equal((await s.login({}, de("1.1.1.1"))).status, 429);
  assert.equal((await s.login({}, de("2.2.2.2"))).status, 200);
});
test("código no celular: ligar, entrar, não repetir, reserva e desligar", async () => {
  process.env.DB_PATH = path.join(dir, "aux.db"); const { totp } = require("../src/auth");
  const s = await subir(3923), a = await s.login(), c = { cookie: a.cookie }, outro = { cookie: (await s.login()).cookie };
  assert.equal((await s.pedir("POST", "/api/2fa/iniciar", { senha: "errada" }, c)).status, 401);
  const ini = await (await s.pedir("POST", "/api/2fa/iniciar", { senha: SENHA }, c)).json(), passo = () => Math.floor(Date.now() / 30e3);
  assert.match(ini.link, /^otpauth:\/\/totp\//);
  const usado = totp(ini.segredo, passo()), at = await (await s.pedir("POST", "/api/2fa/ativar", { codigo: usado }, c)).json();
  assert.equal(at.codigos.length, 8);
  assert.equal((await s.pedir("GET", "/api/me", undefined, outro)).status, 401); assert.equal((await s.pedir("GET", "/api/me", undefined, c)).status, 200);
  let l = await s.login(); assert.ok(l.status === 401 && l.j.precisaCodigo);
  assert.equal((await s.login({ codigo: usado })).status, 401); // repetido
  assert.equal((await s.login({ codigo: totp(ini.segredo, passo() + 1) })).status, 200);
  assert.equal((await s.login({ codigo: at.codigos[0] })).status, 200); assert.equal((await s.login({ codigo: at.codigos[0] })).status, 401);
  // a senha certa sem código não zera os chutes do código
  let travou = false; for (let i = 0; i < 12 && !travou; i++) { await s.login(); travou = (await s.login({ codigo: "zzzzzzzzzz" })).status === 429; } assert.ok(travou);
  assert.equal((await (await s.pedir("GET", "/api/2fa", undefined, c)).json()).ativo, true);
});
test("captcha: barra sem token, token ruim, domínio e ação errados; webhook fica livre", async () => {
  const s = await subir(3924, { PAINEL_URL: "https://painel.exemplo", TURNSTILE_SITE_KEY: "0x4AAAAAAAteste", TURNSTILE_SECRET: "s3", TURNSTILE_VERIFY_URL: `http://127.0.0.1:${cf.address().port}/` });
  assert.ok((await (await fetch(s.url + "/")).text()).includes('window.CAPTCHA_SITE="0x4AAAAAAAteste"'));
  for (const captcha of [undefined, "ruim", "outro", "acao", { a: 1 }]) assert.equal((await s.login({ captcha })).status, 400);
  assert.equal((await s.login({ captcha: "bom" }, { "x-forwarded-for": "5.5.5.5" })).status, 200);
  assert.deepEqual(pedidos.at(-1), { secret: "s3", response: "bom", remoteip: "5.5.5.5" });
  const w = await fetch(s.url + "/webhook/tray", { method: "POST", body: new URLSearchParams({ seller_id: "1" }) }); assert.equal(w.status, 200); assert.equal(await w.text(), '{"ok":true}');
});
test("captcha: Cloudflare fora do ar avisa; só uma chave não tranca o login", async () => {
  const a = await subir(3925, { TURNSTILE_SITE_KEY: "0x4AAAAAAAteste", TURNSTILE_SECRET: "s", TURNSTILE_VERIFY_URL: "http://127.0.0.1:9/" });
  assert.equal((await a.login({ captcha: "bom" })).status, 503);
  const b = await subir(3926, { TURNSTILE_SITE_KEY: "0x4AAAAAAAteste" });
  assert.equal((await b.login()).status, 200); assert.match(b.log, /captcha_incompleto/);
});
