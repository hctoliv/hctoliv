// Login do painel: e-mail + senha (hash scrypt) e sessão em cookie HttpOnly.
const crypto = require("node:crypto");
const { db } = require("./db");

const DIAS = 7;
function hash(senha, sal = crypto.randomBytes(16).toString("hex")) {
  return sal + ":" + crypto.scryptSync(senha, sal, 64).toString("hex");
}
function confere(senha, guardado) {
  const [sal, h] = String(guardado).split(":");
  const calc = crypto.scryptSync(senha, sal, 64);
  const esperado = Buffer.from(h, "hex");
  return esperado.length === calc.length && crypto.timingSafeEqual(calc, esperado);
}
function criarUsuario(email, nome, senha) {
  db.prepare("INSERT INTO usuarios(email,nome,hash) VALUES(?,?,?) ON CONFLICT(email) DO UPDATE SET nome=excluded.nome, hash=excluded.hash")
    .run(email.toLowerCase().trim(), nome, hash(senha));
}
// trava simples contra chute de senha: 8 erros por e-mail em 15 min
const erros = new Map();
function login(email, senha) {
  email = String(email || "").toLowerCase().trim();
  const e = erros.get(email) || { n: 0, desde: Date.now() };
  if (Date.now() - e.desde > 15 * 60e3) { e.n = 0; e.desde = Date.now(); }
  if (e.n >= 8) return { erro: "Muitas tentativas. Espere 15 minutos." };
  const u = db.prepare("SELECT * FROM usuarios WHERE email=?").get(email);
  if (!u || !confere(String(senha || ""), u.hash)) { e.n++; erros.set(email, e); return { erro: "E-mail ou senha não conferem." }; }
  erros.delete(email);
  const token = crypto.randomBytes(32).toString("hex");
  db.prepare("INSERT INTO sessoes(token,email,expira) VALUES(?,?,?)").run(token, email, new Date(Date.now() + DIAS * 864e5).toISOString());
  return { token, email, nome: u.nome };
}
function cookieDe(req) {
  const m = /(?:^|;\s*)sessao=([a-f0-9]{64})/.exec(req.headers.cookie || "");
  return m ? m[1] : null;
}
function usuario(req) {
  const t = cookieDe(req); if (!t) return null;
  const s = db.prepare("SELECT s.email, s.expira, u.nome FROM sessoes s JOIN usuarios u ON u.email=s.email WHERE s.token=?").get(t);
  if (!s || s.expira < new Date().toISOString()) return null;
  return { email: s.email, nome: s.nome };
}
function sair(req) { const t = cookieDe(req); if (t) db.prepare("DELETE FROM sessoes WHERE token=?").run(t); }
const setCookie = token => `sessao=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${DIAS * 86400}`;
const limparCookie = "sessao=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";

module.exports = { criarUsuario, login, usuario, sair, setCookie, limparCookie };
