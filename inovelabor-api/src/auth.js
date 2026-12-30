// Login do painel: e-mail + senha (hash scrypt), código no celular (TOTP, opcional) e sessão em cookie HttpOnly.
const crypto = require("node:crypto");
const { promisify } = require("node:util");
const { db, kv } = require("./db");
const scrypt = promisify(crypto.scrypt);

const DIAS = 7, SENHA_MIN = 12;
const sha = t => crypto.createHash("sha256").update(t).digest("hex");
const limpo = e => String(e || "").toLowerCase().trim();

// ---------- senha ----------
// formato novo: s2:<sal>:<hash>. O antigo (<sal>:<hash>) continua valendo e é trocado no próximo login.
const S2 = { N: 2 ** 16, r: 8, p: 2, maxmem: 128 * 2 ** 20 };
// cada conta de hash usa 64 MB: no máximo 2 ao mesmo tempo, para um ataque não derrubar a VPS
let emUso = 0; const espera = [];
async function calcular(senha, sal, opcoes) {
  if (emUso >= 2) { if (espera.length >= 20) throw Object.assign(new Error("ocupado"), { status: 503 }); await new Promise(ok => espera.push(ok)); }
  else emUso++;
  try { return await scrypt(senha, sal, 64, opcoes); }
  finally { const prox = espera.shift(); if (prox) prox(); else emUso--; }
}
async function hash(senha, sal = crypto.randomBytes(16).toString("hex")) {
  return `s2:${sal}:${(await calcular(senha, sal, S2)).toString("hex")}`;
}
async function confere(senha, guardado) {
  const partes = String(guardado).split(":"), novo = partes[0] === "s2";
  const [sal, h] = novo ? partes.slice(1) : partes;
  const calc = await calcular(senha, sal, novo ? S2 : {}), esperado = Buffer.from(h, "hex");
  return esperado.length === calc.length && crypto.timingSafeEqual(calc, esperado);
}
// e-mail que não existe gasta o mesmo tempo que um que existe (não dá para descobrir quem tem conta)
const FALSO = "s2:" + "0".repeat(32) + ":" + "0".repeat(128);

async function criarUsuario(email, nome, senha) {
  email = limpo(email);
  if (String(senha).length < SENHA_MIN) throw new Error(`A senha precisa ter pelo menos ${SENHA_MIN} caracteres.`);
  const h = await hash(String(senha));
  db.prepare("INSERT INTO usuarios(email,nome,hash) VALUES(?,?,?) ON CONFLICT(email) DO UPDATE SET nome=excluded.nome, hash=excluded.hash").run(email, nome, h);
  sairDeTodos(email); // senha nova derruba quem estava dentro
}
const usuarios = () => db.prepare("SELECT email, nome FROM usuarios ORDER BY email").all().map(u => ({ ...u, doisFatores: !!kv.ler(chave2(u.email))?.ativo }));
function removerUsuario(email) {
  email = limpo(email); sairDeTodos(email); desligar2(email);
  return db.prepare("DELETE FROM usuarios WHERE email=?").run(email).changes > 0;
}

// ---------- trava contra chute ----------
// Conta erros por e-mail + IP, por IP e por e-mail. O limite por e-mail é alto: um estranho não consegue trancar o dono da conta com poucos erros.
const JANELA = 15 * 60e3, LIMITES = { par: 8, ip: 30, email: 100 };
const erros = new Map();
const chavesDe = (email, ip) => [["par", `p|${email}|${ip}`], ["ip", `i|${ip}`], ["email", `e|${email}`]];
const contagem = k => { const e = erros.get(k); if (e && Date.now() - e.desde > JANELA) { erros.delete(k); return 0; } return e ? e.n : 0; };
const travado = (email, ip) => chavesDe(email, ip).some(([t, k]) => contagem(k) >= LIMITES[t]);
function errou(email, ip) {
  if (erros.size > 20000) for (const k of erros.keys()) { contagem(k); if (erros.size > 20000) erros.delete(k); }
  for (const [, k] of chavesDe(email, ip)) { const n = contagem(k); if (n) erros.get(k).n++; else erros.set(k, { n: 1, desde: Date.now() }); }
}
// devolve só a tentativa que deu certo; os erros anteriores continuam contando (senão a senha certa zeraria os chutes do código)
const devolver = (email, ip) => { for (const [, k] of chavesDe(email, ip)) { const e = erros.get(k); if (e && --e.n <= 0) erros.delete(k); } };
const acertou = (email, ip) => { devolver(email, ip); erros.delete(`p|${email}|${ip}`); };

// ---------- login ----------
const MUITAS = { status: 429, erro: "Muitas tentativas. Espere 15 minutos." }, NAO = { status: 401, erro: "E-mail ou senha não conferem." };
const TESTE = { status: 401, erro: "Sua senha não confere." };
async function login(email, senha, codigo, ip = "") {
  email = limpo(email).slice(0, 200); senha = String(senha || "").slice(0, 200);
  if (travado(email, ip)) return MUITAS;
  errou(email, ip); // conta antes da conta demorada: pedidos simultâneos não passam do limite
  const u = db.prepare("SELECT * FROM usuarios WHERE email=?").get(email);
  const ok = await confere(senha, u ? u.hash : FALSO);
  if (!u || !ok) return NAO;
  const d2 = kv.ler(chave2(email));
  if (d2?.ativo) {
    if (!codigo) { devolver(email, ip); return { status: 401, precisaCodigo: true, erro: "Digite o código de 6 números do aplicativo." }; }
    if (!usarCodigo(email, codigo)) return { status: 401, precisaCodigo: true, erro: "Código não confere. Espere o próximo e tente de novo." };
  }
  acertou(email, ip);
  if (!u.hash.startsWith("s2:")) db.prepare("UPDATE usuarios SET hash=? WHERE email=?").run(await hash(senha), email);
  const token = crypto.randomBytes(32).toString("hex");
  db.prepare("DELETE FROM sessoes WHERE expira<?").run(new Date().toISOString());
  db.prepare("INSERT INTO sessoes(token,email,expira) VALUES(?,?,?)").run(sha(token), email, new Date(Date.now() + DIAS * 864e5).toISOString());
  return { token, email, nome: u.nome };
}
// confirma a senha de quem já está dentro (ligar ou desligar o código)
async function confirmarSenha(email, senha, ip) {
  if (travado(email, ip)) return MUITAS;
  errou(email, ip);
  const u = db.prepare("SELECT hash FROM usuarios WHERE email=?").get(email);
  if (!u || !(await confere(String(senha || "").slice(0, 200), u.hash))) return TESTE;
  devolver(email, ip); return null;
}

// ---------- código no celular (TOTP, RFC 6238) ----------
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567", chave2 = email => "2fa:" + email;
const base32 = b => [...b].map(x => x.toString(2).padStart(8, "0")).join("").match(/.{5}/g).map(x => B32[parseInt(x, 2)]).join("");
const deBase32 = s => Buffer.from([...s].map(c => B32.indexOf(c).toString(2).padStart(5, "0")).join("").match(/.{8}/g).map(x => parseInt(x, 2)));
function totp(segredo, passo) {
  const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(passo));
  const h = crypto.createHmac("sha1", deBase32(segredo)).update(b).digest(), o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, "0");
}
// aceita o código atual e os vizinhos (relógio adiantado ou atrasado); cada código vale uma vez
function passoValido(segredo, codigo, ultimo = 0) {
  const agora = Math.floor(Date.now() / 30e3);
  for (const p of [agora, agora - 1, agora + 1]) if (p > ultimo && crypto.timingSafeEqual(Buffer.from(totp(segredo, p)), Buffer.from(codigo))) return p;
  return 0;
}
function usarCodigo(email, codigo) {
  const d = kv.ler(chave2(email)); if (!d?.ativo) return false;
  const c = String(codigo || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (/^\d{6}$/.test(c)) { const p = passoValido(d.segredo, c, d.ultimo); if (!p) return false; kv.gravar(chave2(email), { ...d, ultimo: p }); return true; }
  const h = sha(c); if (!d.reserva.includes(h)) return false;
  kv.gravar(chave2(email), { ...d, reserva: d.reserva.filter(x => x !== h) }); return true;
}
function desligar2(email) { kv.apagar(chave2(limpo(email))); }
const pendentes = new Map(); // segredo ainda não confirmado, por usuário
const doisFatores = {
  estado: email => ({ ativo: !!kv.ler(chave2(email))?.ativo }),
  async iniciar(email, senha, ip) {
    if (kv.ler(chave2(email))?.ativo) return { status: 409, erro: "Já está ligada." };
    const e = await confirmarSenha(email, senha, ip); if (e) return e;
    const segredo = base32(crypto.randomBytes(20)); pendentes.set(email, { segredo, em: Date.now(), n: 0 });
    return { segredo, link: `otpauth://totp/InoveLabor:${encodeURIComponent(email)}?secret=${segredo}&issuer=InoveLabor` };
  },
  ativar(email, codigo, tokenAtual) {
    const p = pendentes.get(email);
    if (!p || Date.now() - p.em > 10 * 60e3 || ++p.n > 10) { pendentes.delete(email); return { status: 400, erro: "O tempo acabou. Feche e comece de novo." }; }
    const c = String(codigo || "").replace(/\D/g, ""), passo = c.length === 6 ? passoValido(p.segredo, c) : 0;
    if (!passo) return { status: 400, erro: "Código não confere. Espere o próximo e tente de novo." };
    const codigos = Array.from({ length: 8 }, () => crypto.randomBytes(5).toString("hex"));
    kv.gravar(chave2(email), { ativo: true, segredo: p.segredo, ultimo: passo, reserva: codigos.map(sha) }); pendentes.delete(email);
    db.prepare("DELETE FROM sessoes WHERE email=? AND token<>?").run(email, sha(tokenAtual || "")); // outros aparelhos entram de novo, já com código
    return { codigos: codigos.map(x => x.slice(0, 5) + "-" + x.slice(5)) };
  },
  async desativar(email, senha, codigo, ip) {
    const e = await confirmarSenha(email, senha, ip); if (e) return e;
    if (!usarCodigo(email, codigo)) { errou(email, ip); return { status: 401, erro: "Código não confere." }; }
    desligar2(email); return { ok: true };
  },
};

// ---------- sessão ----------
// O banco guarda só o hash do token: quem ler o banco não consegue entrar com ele.
const COOKIE = "__Host-sessao";
function cookieDe(req) {
  const m = /(?:^|;\s*)__Host-sessao=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || "");
  return m ? m[1] : null;
}
function usuario(req) {
  const t = cookieDe(req); if (!t) return null;
  const s = db.prepare("SELECT s.email, s.expira, u.nome FROM sessoes s JOIN usuarios u ON u.email=s.email WHERE s.token=?").get(sha(t));
  if (!s || s.expira < new Date().toISOString()) return null;
  return { email: s.email, nome: s.nome };
}
function sair(req) { const t = cookieDe(req); if (t) db.prepare("DELETE FROM sessoes WHERE token=?").run(sha(t)); }
function sairDeTodos(email) { return db.prepare("DELETE FROM sessoes WHERE email=?").run(limpo(email)).changes; }
const setCookie = token => `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${DIAS * 86400}`;
const limparCookie = `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

module.exports = { criarUsuario, usuarios, removerUsuario, login, usuario, sair, sairDeTodos, cookieDe, setCookie, limparCookie, doisFatores, desligar2, totp, SENHA_MIN };
