const { test, before, after } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { spawn } = require("node:child_process"), { DatabaseSync } = require("node:sqlite");
const { iniciar } = require("./tray-simulada");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "inovelabor-")), procs = [];
let t;
async function subir(porta, extra) {
  const db = path.join(dir, porta + ".db");
  procs.push(spawn(process.execPath, [path.join(__dirname, "../src/server.js")], { stdio: "ignore", env: { PATH: process.env.PATH, PORT: String(porta), DB_PATH: db, PAINEL_DIR: dir, ...extra } }));
  const url = `http://127.0.0.1:${porta}`;
  for (let i = 0; i < 50; i++) { if (await fetch(url + "/saude").then(r => r.ok, () => false)) break; await new Promise(ok => setTimeout(ok, 100)); }
  const eventos = () => { const d = new DatabaseSync(db); const r = d.prepare("SELECT dados FROM fila WHERE tipo='tray_evento'").all().map(x => JSON.parse(x.dados)); d.close(); return r; };
  const avisar = c => fetch(url + "/webhook/tray", { method: "POST", body: new URLSearchParams({ seller_id: "1317908", scope_name: "order", scope_id: "7", act: "insert", ...c }) }).then(r => r.status);
  return { url, eventos, avisar };
}
before(async () => { t = await iniciar(); });
after(() => { procs.forEach(p => p.kill()); t.fechar(); fs.rmSync(dir, { recursive: true, force: true }); });

test("antes de ligar a loja, o endereço responde 200 e não guarda nada", async () => {
  const s = await subir(3911, {});
  assert.equal((await fetch(s.url + "/webhook/tray")).status, 200);
  assert.equal(await s.avisar({}), 200); assert.deepEqual(s.eventos(), []);
});
test("loja ligada: aceita o aviso certo uma vez e descarta o resto", async () => {
  const s = await subir(3912, { TRAY_API_ADDRESS: `http://127.0.0.1:${t.porta}/web_api`, TRAY_CONSUMER_KEY: "k", TRAY_CONSUMER_SECRET: "s", TRAY_CODE: "c", TRAY_STORE_ID: "1317908", TRAY_SO_LEITURA: "1" });
  for (const c of [{}, {}, { seller_id: "1" }, { scope_name: "product" }, { scope_id: "../auth" }, { act: "x" }]) assert.equal(await s.avisar(c), 200);
  assert.deepEqual(s.eventos(), [{ scope_name: "order", scope_id: "7", act: "insert" }]);
  for (let i = 100; i < 420; i++) await s.avisar({ scope_id: String(i) });
  assert.equal(s.eventos().length, 300);
});
