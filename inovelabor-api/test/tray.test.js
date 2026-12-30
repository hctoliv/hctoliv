const { test, before, after } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { iniciar } = require("./tray-simulada");

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "inovelabor-"));
let t, fluxo, db;
const ped = id => db.docs.um("pedidos", "tray-" + id);
const buscar = () => fluxo.sincronizarTray({ pausa: 0 });
const webhook = async (id, act = "update") => { db.fila.pôr("tray_evento", { scope_name: "order", scope_id: String(id), act }); await fluxo.processarFila(); await fluxo.processarFila(); };

before(async () => {
  t = await iniciar();
  Object.assign(process.env, { DB_PATH: path.join(dir, "t.db"), TRAY_API_ADDRESS: `http://127.0.0.1:${t.porta}/web_api`, TRAY_CONSUMER_KEY: "k", TRAY_CONSUMER_SECRET: "s", TRAY_CODE: "c",
    EVOLUTION_URL: `http://127.0.0.1:${t.porta}`, EVOLUTION_API_KEY: "x", EVOLUTION_INSTANCE: "teste", AVISO_PEDIDO_NUMEROS: "5511900000001" });
  db = require("../src/db"); fluxo = require("../src/fluxo");
  db.docs.gravar("produtos", "p1", { nome: "Becker", sku: "VID-BK250", estoque: 50 });
});
after(() => { t.fechar(); fs.rmSync(dir, { recursive: true, force: true }); });

test("Tray fora do ar: registra o erro e não dá o histórico por importado", async () => {
  t.est.foraDoAr = true;
  await assert.rejects(buscar());
  assert.equal(fluxo.situacaoTray().importado, null); assert.ok(fluxo.situacaoTray().erro);
  t.est.foraDoAr = false;
});

test("primeira busca traz todo o histórico, sem mandar WhatsApp", async () => {
  for (let i = 1; i <= 120; i++) t.est.pedido(i, "Finalizado", { diasAtras: 200 - i, pago: true });
  t.est.pedido(121, "Cancelado", { diasAtras: 10 });
  t.est.pedido(122, "Aguardando pagamento", { diasAtras: 0 });
  t.est.pedido(123, "A enviar vindi", { diasAtras: 2, pago: true });
  t.est.pedido(124, "Aguardando envio", { diasAtras: 1.5, pago: true });
  t.est.quebrados.add("50"); // um pedido com erro não pode travar os outros
  const r = await buscar();
  assert.deepEqual([r.vistos, r.falhas], [124, 1]);
  assert.equal(db.docs.todos("pedidos").length, 123);
  assert.ok(ped(121).cancelado && ped(121).canceladoEm && !ped(121).dataPagamento);
  assert.equal(ped(122).fase, "pagamento"); assert.ok(!ped(122).dataPagamento);
  assert.equal(ped(123).fase, "separacao"); assert.equal(ped(124).fase, "separacao"); assert.equal(ped(1).fase, "entregue");
  t.est.quebrados.clear(); db.db.exec("UPDATE fila SET proxima='2000-01-01'");
  await fluxo.processarFila(); await fluxo.processarFila();
  assert.ok(ped(50)); assert.equal(t.est.whats.length, 0);
  assert.ok(fluxo.situacaoTray().importado); assert.equal(fluxo.situacaoTray().erro, null);
});

test("sem mudança, a busca só lê a lista", async () => {
  t.est.chamadas.length = 0;
  assert.equal((await buscar()).gravados, 0);
  assert.deepEqual(new Set(t.est.chamadas), new Set(["GET /web_api/orders", "GET /web_api/products", "GET /web_api/variants"])); assert.equal(t.est.chamadas.length, 4);
});

test("pedido novo pelo webhook avisa a equipe uma vez; depois pago e enviado", async () => {
  t.est.pedido(200, "Aguardando pagamento");
  await webhook(200, "insert"); await webhook(200); await buscar(); await fluxo.processarFila();
  assert.equal(t.est.whats.length, 1); assert.ok(!ped(200).dataPagamento);
  t.est.pedido(200, "A enviar vindi", { pago: true }); await webhook(200);
  assert.equal(ped(200).fase, "separacao"); assert.ok(ped(200).dataPagamento);
  t.est.pedido(200, "Enviado", { pago: true }); await webhook(200);
  assert.equal(ped(200).fase, "transito"); assert.equal(t.est.whats.length, 1);
});

test("webhook perdido: a busca recupera pedido novo, pagamento e cancelamento", async () => {
  t.est.pedido(201, "Aguardando pagamento"); await buscar(); await fluxo.processarFila();
  assert.equal(ped(201).fase, "pagamento"); assert.equal(t.est.whats.length, 2);
  t.est.pedido(122, "A enviar vindi", { pago: true }); t.est.pedido(201, "Cancelado"); await buscar();
  assert.equal(ped(122).fase, "separacao"); assert.ok(ped(201).cancelado && ped(201).canceladoEm && !ped(201).dataPagamento);
  assert.equal(db.docs.todos("pedidos").length, 126);
});

test("pedido reativado deixa de ser cancelado e mantém o que a equipe anotou", async () => {
  db.docs.mesclar("pedidos", "tray-201", { fups: [{ em: "x", como: "WhatsApp" }] });
  t.est.pedido(201, "Aguardando pagamento"); await webhook(201);
  assert.equal(ped(201).cancelado, false); assert.equal(ped(201).canceladoEm, null); assert.equal(ped(201).fups.length, 1);
  await webhook(201, "delete"); assert.equal(ped(201).cancelado, false); // aviso falso: o pedido ainda existe na Tray
  t.est.pedidos.delete("201"); await webhook(201); assert.equal(ped(201).cancelado, false);
  await webhook(201, "delete"); assert.ok(ped(201).cancelado);
});
