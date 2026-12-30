const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { iniciar } = require("./tray-simulada");
const { executar, conferirEndereco, cpfFicticio } = require("../src/homologar");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "inovelabor-"));
let t, tray, db, api;
const chaves = { chave: "CHAVE-SECRETA", segredo: "SEGREDO-SECRETO", code: "CODE-SECRETO" };
before(async () => {
  t = await iniciar(); api = `http://127.0.0.1:${t.porta}/web_api`;
  Object.assign(process.env, { DB_PATH: path.join(dir, "t.db"), TRAY_API_ADDRESS: api, TRAY_CONSUMER_KEY: "k", TRAY_CONSUMER_SECRET: "s", TRAY_CODE: "c" });
  db = require("../src/db"); tray = require("../src/tray");
});
after(() => { t.fechar(); fs.rmSync(dir, { recursive: true, force: true }); });
beforeEach(() => { t.est.escritas.length = 0; t.est.loja = "999"; });

test("na loja de testes: todas as chamadas passam e o relatório não traz segredo nem dado de cliente", async () => {
  const r = await executar({ api, ...chaves });
  assert.deepEqual(r.passos.filter(p => !p.ok), []); assert.match(r.resumo, /mínimo pedido pela Tray \(2 POST e 2 PUT\) foi atingido/);
  for (const s of [...Object.values(chaves), t.est.token, "RENOVA-SECRETO", "Cliente Teste", "Cliente 9001", "Rua de Teste", "@example.com"]) assert.ok(!r.texto.includes(s), s);
  assert.deepEqual(r.campos.filter(c => c[1] !== "veio").map(c => c[0]), ["frete"]);
});
test("CPF fictício tem dígitos válidos", () => {
  assert.equal(cpfFicticio("529982247"), "52998224725"); assert.equal(cpfFicticio("111444777"), "11144477735");
});
test("se a loja exigir outro campo, completa e tenta de novo; se não souber completar, para", async () => {
  t.est.exige = ["cpf", "cellphone"];
  let r = await executar({ api, ...chaves });
  assert.deepEqual(r.passos.filter(p => /pedido fictício/.test(p.titulo)).map(p => p.status), [400, 201]);
  assert.equal(r.passos.at(-1).titulo, "Marcar o pedido como enviado, com rastreio"); assert.ok(r.passos.at(-1).ok);
  t.est.exige = ["campo_desconhecido"]; r = await executar({ api, ...chaves });
  assert.equal(r.passos.filter(p => /pedido fictício/.test(p.titulo)).length, 1);
  t.est.exige = null;
});
test("loja real ou loja não identificada: não escreve nada", async () => {
  for (const loja of ["1317908", undefined]) { t.est.loja = loja; await executar({ api, ...chaves }); }
  assert.equal(t.est.escritas.length, 0);
  assert.throws(() => conferirEndereco("https://www.inovelabor.com.br/web_api"), /loja real/);
  assert.throws(() => conferirEndereco("http://loja.com.br/web_api")); assert.throws(() => conferirEndereco("https://loja.com.br"));
});
test("enviado vai pelo código do status; variação pela rota /variants", async () => {
  await tray.marcarEnviado("7", "BR1"); await tray.estoqueVariacao("8", 3);
  assert.deepEqual(t.est.escritas, [["/orders/7", { Order: { status_id: "42", sending_code: "BR1" } }], ["/variants/8", { Variant: { stock: 3 } }]]);
});
test("token recusado é trocado sozinho, e trocar de loja não reaproveita o token antigo", async () => {
  t.est.token = "outro"; await tray.listarPedidos(); // 401 e nova tentativa
  const antes = t.est.nTok; await tray.listarPedidos(); assert.equal(t.est.nTok, antes);
  process.env.TRAY_CODE = "c2"; await tray.listarPedidos(); assert.equal(t.est.nTok, antes + 1);
});
test("modo consultas não escreve nada e cobre produtos e variações", async () => {
  const r = await executar({ api, ...chaves, soConsultas: true });
  assert.equal(t.est.escritas.length, 0); assert.ok(r.passos.every(p => p.ok));
  for (const rota of ["/products?", "/variants?"]) assert.equal(r.passos.filter(p => p.url.includes(rota)).length, 2);
});
test("limite: a chamada 171 espera completar um minuto, e o token é renovado uma vez só", async tst => {
  process.env.TRAY_CODE = "c3"; const n = t.est.nTok;
  await Promise.all([tray.listarPedidos(), tray.listarPedidos(), tray.listarPedidos()]); assert.equal(t.est.nTok, n + 1);
  tst.mock.timers.enable({ apis: ["setTimeout", "Date"], now: Date.now() + 120e3 });
  let feitas = 0; const inicio = Date.now();
  const todas = Promise.all(Array.from({ length: tray.LIMITE_POR_MINUTO + 1 }, () => tray.aguardarVaga().then(() => feitas++)));
  const girar = async () => { for (let i = 0; i < 50; i++) await new Promise(ok => setImmediate(ok)); };
  await girar(); assert.equal(feitas, 170);
  tst.mock.timers.tick(59e3); await girar(); assert.equal(feitas, 170);
  tst.mock.timers.tick(1e3); await girar(); assert.equal(feitas, 171); await todas; assert.equal(Date.now() - inicio, 60e3);
});
