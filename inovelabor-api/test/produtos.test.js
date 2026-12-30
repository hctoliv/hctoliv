const { test, before, after } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { iniciar } = require("./tray-simulada");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "inovelabor-"));
let t, fluxo, db;
const hoje = new Date().toISOString().slice(0, 10) + " 10:00:00", antigo = "2025-01-01 10:00:00";
const prod = (id, o = {}) => ({ id: String(id), name: "Produto " + id, reference: "SKU-" + id, ean: "", brand: "KASVI", stock: "10", price: "20.00", has_variation: "0", is_kit: "0", modified: antigo, ...o });
const um = id => db.docs.um("produtos", id);
const buscar = () => fluxo.sincronizarTray({ pausa: 0 });
const rodarFila = async () => { db.db.exec("UPDATE fila SET proxima='2000-01-01' WHERE status='pendente'"); await fluxo.processarFila(); };
before(async () => {
  t = await iniciar();
  Object.assign(process.env, { DB_PATH: path.join(dir, "t.db"), TRAY_API_ADDRESS: `http://127.0.0.1:${t.porta}/web_api`, TRAY_CONSUMER_KEY: "k", TRAY_CONSUMER_SECRET: "s", TRAY_CODE: "c" });
  db = require("../src/db"); fluxo = require("../src/fluxo");
  db.docs.gravar("produtos", "b2b", { nome: "Meu nome", sku: "sku-2", precoB2B: 15, estoque: 0, minimo: 3 });
  db.docs.gravar("produtos", "contado", { nome: "Contado", sku: "SKU-3", estoque: 7 });
  db.docs.gravar("movimentos", "m0", { produtoId: "contado", tipo: "ajuste", qtd: 7 });
  t.est.produtos.push(...Array.from({ length: 60 }, (_, i) => prod(i + 1)), prod(900, { is_kit: "1" }), prod(901, { name: "Pipeta", has_variation: "1" }));
  t.est.produtos[8].reference = "VID-BK250"; // id 9, o item vendido nos pedidos de teste (2 unidades)
  t.est.variacoes.push({ id: "51", product_id: "901", reference: "P-1", stock: "4", price: "5.00", Sku: [{ type: "Volume", value: "1 ml" }], modified: antigo }, { id: "52", product_id: "901", reference: "P-2", stock: "6", price: "6.00", Sku: [{ type: "Volume", value: "2 ml" }], modified: antigo });
  t.est.pedido(1, "A ENVIAR", { pago: true, diasAtras: 3 }); t.est.pedido(2, "FINALIZADO", { pago: true, diasAtras: 30 });
});
after(() => { t.fechar(); fs.rmSync(dir, { recursive: true, force: true }); });

test("primeira vez: traz catálogo e estoque, sem duplicar nem apagar o que a equipe já fez", async () => {
  await buscar();
  assert.equal(db.docs.todos("produtos").length, 62); // 60 simples + 2 variações; kit fica de fora
  const b = um("b2b"); assert.deepEqual([b.nome, b.precoB2B, b.minimo, b.estoque, b.trayId, b.preco], ["Meu nome", 15, 3, 10, "2", 20]);
  assert.equal(um("contado").estoque, 7);
  assert.equal(um("tray-901-52").nome, "Pipeta · 2 ml"); assert.equal(um("tray-901-52").estoque, 6);
  assert.equal(um("tray-9").estoque, 12); // 10 na loja + 2 vendidos que ainda estão na prateleira
  assert.equal(db.docs.um("pedidos", "tray-1").itensLista[0].produtoId, "tray-9");
});
test("depois: preço novo entra, estoque do painel não é sobrescrito e nada duplica", async () => {
  Object.assign(t.est.produtos[8], { price: "33.00", stock: "99", modified: hoje }); t.est.produtos.push(prod(777, { modified: hoje, stock: "5" }));
  await buscar(); await buscar();
  assert.deepEqual([um("tray-9").preco, um("tray-9").estoque], [33, 12]); assert.equal(um("tray-777").estoque, 5);
  assert.equal(db.docs.todos("produtos").length, 63);
});
test("movimento no painel manda para a loja o disponível, sem o que já foi vendido", async () => {
  db.docs.mesclar("produtos", "tray-9", { estoque: 17 });
  db.docs.gravar("movimentos", "m1", { produtoId: "tray-9", tipo: "entrada", qtd: 5 });
  fluxo.depoisDeGravar("movimentos", { id: "m1", produtoId: "tray-9", tipo: "entrada", qtd: 5 }); await rodarFila();
  assert.deepEqual(t.est.escritas.pop(), ["/products/9", { Product: { stock: 15 } }]);
});
test("só leitura: nada vai para a loja, e ao liberar sai o saldo do momento", async () => {
  process.env.TRAY_SO_LEITURA = "1"; t.est.escritas.length = 0;
  fluxo.depoisDeGravar("movimentos", { id: "m2", produtoId: "tray-9", tipo: "saida", qtd: 1 }); await rodarFila(); await rodarFila();
  assert.equal(t.est.escritas.length, 0);
  db.docs.mesclar("produtos", "tray-9", { estoque: 12 }); process.env.TRAY_SO_LEITURA = "0"; await rodarFila();
  assert.deepEqual(t.est.escritas, [["/products/9", { Product: { stock: 10 } }]]);
});
