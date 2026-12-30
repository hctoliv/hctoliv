// Banco local (SQLite embutido no Node). Guarda as coleções do painel,
// a fila de tarefas (outbox) e pequenos valores (tokens da Tray, etc.).
const { DatabaseSync } = require("node:sqlite");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const ARQ = process.env.DB_PATH || "/data/inovelabor.db";
fs.mkdirSync(path.dirname(ARQ), { recursive: true });
const db = new DatabaseSync(ARQ);
db.exec(`
PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS docs (col TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, atualizado TEXT NOT NULL, PRIMARY KEY (col, id));
CREATE TABLE IF NOT EXISTS fila (id INTEGER PRIMARY KEY AUTOINCREMENT, tipo TEXT NOT NULL, chave TEXT UNIQUE, dados TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendente', tentativas INTEGER NOT NULL DEFAULT 0, proxima TEXT NOT NULL, erro TEXT, criado TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS fila_pend ON fila(status, proxima);
CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS usuarios (email TEXT PRIMARY KEY, nome TEXT NOT NULL, hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessoes (token TEXT PRIMARY KEY, email TEXT NOT NULL, expira TEXT NOT NULL);
`);

const agora = () => new Date().toISOString();
const novoId = () => crypto.randomBytes(10).toString("hex");

const docs = {
  todos(col) { return db.prepare("SELECT id, data FROM docs WHERE col=?").all(col).map(r => ({ id: r.id, ...JSON.parse(r.data) })); },
  um(col, id) { const r = db.prepare("SELECT data FROM docs WHERE col=? AND id=?").get(col, id); return r ? { id, ...JSON.parse(r.data) } : null; },
  gravar(col, id, data) { const d = { ...data }; delete d.id; db.prepare("INSERT INTO docs(col,id,data,atualizado) VALUES(?,?,?,?) ON CONFLICT(col,id) DO UPDATE SET data=excluded.data, atualizado=excluded.atualizado").run(col, id, JSON.stringify(d), agora()); return { id, ...d }; },
  mesclar(col, id, parcial) { const atual = docs.um(col, id) || {}; delete atual.id; return docs.gravar(col, id, { ...atual, ...parcial }); },
  apagar(col, id) { db.prepare("DELETE FROM docs WHERE col=? AND id=?").run(col, id); },
};

const fila = {
  // chave única evita tarefa repetida (ex.: o mesmo aviso de pedido duas vezes)
  pôr(tipo, dados, chave = null, emSegundos = 0) {
    const prox = new Date(Date.now() + emSegundos * 1000).toISOString();
    db.prepare("INSERT OR IGNORE INTO fila(tipo,chave,dados,proxima,criado) VALUES(?,?,?,?,?)").run(tipo, chave, JSON.stringify(dados), prox, agora());
  },
  pendente(tipo, dados) { return !!db.prepare("SELECT 1 FROM fila WHERE status='pendente' AND tipo=? AND dados=?").get(tipo, JSON.stringify(dados)); },
  // segurar: tipos que esperam na fila sem gastar tentativa (ex.: Tray em modo só leitura)
  proximas(n = 10, segurar = []) { return db.prepare(`SELECT * FROM fila WHERE status='pendente' AND proxima<=? ${segurar.length ? `AND tipo NOT IN (${segurar.map(() => "?").join(",")})` : ""} ORDER BY id LIMIT ?`).all(agora(), ...segurar, n).map(r => ({ ...r, dados: JSON.parse(r.dados) })); },
  feita(id) { db.prepare("UPDATE fila SET status='feita', erro=NULL WHERE id=?").run(id); },
  falhou(id, tentativas, erro) {
    const max = 10;
    if (tentativas + 1 >= max) { db.prepare("UPDATE fila SET status='erro', tentativas=?, erro=? WHERE id=?").run(tentativas + 1, String(erro).slice(0, 500), id); return; }
    const espera = Math.min(3600, 15 * 2 ** tentativas); // 15s, 30s, 1min... até 1h
    db.prepare("UPDATE fila SET tentativas=?, erro=?, proxima=? WHERE id=?").run(tentativas + 1, String(erro).slice(0, 500), new Date(Date.now() + espera * 1000).toISOString(), id);
  },
  resumo() { return db.prepare("SELECT status, COUNT(*) n FROM fila GROUP BY status").all(); },
  erros(n = 20) { return db.prepare("SELECT id,tipo,chave,tentativas,erro,criado FROM fila WHERE status='erro' ORDER BY id DESC LIMIT ?").all(n); },
};

const kv = {
  ler(k) { const r = db.prepare("SELECT v FROM kv WHERE k=?").get(k); return r ? JSON.parse(r.v) : null; },
  gravar(k, v) { db.prepare("INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(k, JSON.stringify(v)); },
  apagar(k) { db.prepare("DELETE FROM kv WHERE k=?").run(k); },
};

module.exports = { db, docs, fila, kv, agora, novoId };
