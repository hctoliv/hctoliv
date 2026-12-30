// Teste guiado na LOJA DE TESTES da Tray. Faz as chamadas que o Painel usa e monta as evidências da homologação.
// Uso: node src/homologar.js            tudo
//      node src/homologar.js consultas  só leitura: token, pedidos, produtos e variações
// (pede as chaves no terminal, sem mostrar nem gravar)
// Cria só dados fictícios e nunca escreve na loja real.
const readline = require("node:readline");
const LOJA_REAL = "1317908";

const SECRETO = /^(access_token|refresh_token|consumer_key|consumer_secret|code|session_id|access_code|token|adm_user)$/i;
const PESSOAL = /^(cpf|cnpj|rg|email|phone|cellphone|birth_date|name|company_name|address|number|complement|neighborhood|zip_code|customer_note|store_note|state_inscription)$/i;
// esconde segredos em tudo e dados pessoais no que é de cliente (a loja de testes é usada por outros parceiros)
function limpar(x, cliente = false, chave = "") {
  if (Array.isArray(x)) return x.map(i => limpar(i, cliente, chave));
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k,
    SECRETO.test(k) && typeof v !== "object" && !(k === "code" && typeof v === "number") ? "***"
      : cliente && PESSOAL.test(k) && typeof v !== "object" && v ? "***"
      : limpar(v, cliente || /^(Customer|CustomerAddress|CustomerAddresses|User)$/.test(k), k)]));
  return x;
}

function conferirEndereco(txt) {
  let u; try { u = new URL(String(txt).trim()); } catch { throw new Error("O api_address precisa ser um endereço completo, começando com https://"); }
  const local = u.hostname === "127.0.0.1";
  if (u.protocol !== "https:" && !local) throw new Error("O api_address precisa começar com https://");
  if (/inovelabor/i.test(u.hostname)) throw new Error("Este é o endereço da loja real. Use o api_address da loja de testes.");
  const p = u.pathname.replace(/\/+$/, "");
  if (!p.endsWith("/web_api")) throw new Error("O api_address precisa terminar em /web_api");
  return u.origin + p;
}

// CPF fictício com dígitos válidos (a Tray recusa CPF inválido)
function cpfFicticio(base = String(Math.floor(Math.random() * 1e9)).padStart(9, "0")) {
  let c = base;
  for (const peso of [10, 11]) { const s = [...c].reduce((t, d, i) => t + d * (peso - i), 0) * 10 % 11; c += s === 10 ? 0 : s; }
  return c;
}
// O que cada loja exige no cadastro varia. Se a Tray apontar campo em falta, completa com dado fictício e tenta de novo,
// para não ser preciso colar as chaves outra vez. As tentativas recusadas continuam no relatório.
const EXTRAS = {
  Order: { payment_form: "Boleto", session_id: () => "teste" + Date.now().toString(36) },
  Customer: { cellphone: "11900000000", phone: "1100000000", gender: "0", type: "0", nickname: "Teste", newsletter: "0", cpf: () => cpfFicticio(), email: () => `teste-${Date.now().toString(36)}@example.com` },
  CustomerAddress: { recipient: "Cliente Teste", complement: "Sala 1", type: "1", active: "1" },
  ProductsSold: { name: "Becker teste", reference: "TESTE", weight: "100", variant_id: "0" },
};
async function criarPedido(passo, passos, produtoId) {
  const Order = { point_sale: "PARTICULAR", shipment: "Sedex", shipment_value: "15.00", payment_form: "Boleto",
    Customer: { type: "0", name: "Cliente Teste", cpf: cpfFicticio(), email: EXTRAS.Customer.email(), rg: "000000000", birth_date: "1990-01-01", gender: "0", phone: "1100000000",
      CustomerAddress: [{ type: "1", address: "Rua de Teste", zip_code: "01001000", number: "100", neighborhood: "Centro", city: "São Paulo", state: "SP", country: "BRA" }] },
    ProductsSold: [{ product_id: produtoId, price: "10.00", original_price: "10.00", quantity: "2" }] };
  const partes = { Order, Customer: Order.Customer, CustomerAddress: Order.Customer.CustomerAddress[0], ProductsSold: Order.ProductsSold[0] };
  const tentados = new Set();
  for (let n = 1; n <= 5; n++) {
    const r = await passo("Criar pedido fictício" + (n > 1 ? ` (${n}ª tentativa)` : ""), "POST", "/orders", { Order });
    if (r) return r;
    const u = passos.at(-1), causas = u.status === 400 && u.retorno?.causes;
    let completou = false;
    if (causas && typeof causas === "object") (function ver(o, parte) {
      for (const [k, v] of Object.entries(o)) {
        if (partes[k]) { if (v && typeof v === "object") ver(v, k); continue; }
        const extra = EXTRAS[parte]?.[k];
        if (extra !== undefined && !tentados.has(parte + k)) { tentados.add(parte + k); partes[parte][k] = typeof extra === "function" ? extra() : extra; completou = true; }
        else if (/^\d+$/.test(k) && v && typeof v === "object") ver(v, parte);
      }
    })(causas, "Order");
    if (!completou) return null;
  }
  return null;
}

async function executar({ api, chave, segredo, code, soConsultas = false, avisar = () => {} }) {
  api = conferirEndereco(api);
  const passos = []; let token = "";
  const segredos = () => [chave, segredo, code, token].filter(Boolean);
  const apagar = t => segredos().reduce((s, v) => s.split(v).join("***"), t);
  async function passo(titulo, metodo, caminho, corpo, { formulario } = {}) {
    const url = api + caminho + (formulario || caminho.includes("refresh_token=") ? "" : (caminho.includes("?") ? "&" : "?") + "access_token=" + encodeURIComponent(token));
    let status = 0, ret;
    try {
      const r = await fetch(url, { method: metodo, redirect: "error", signal: AbortSignal.timeout(30000),
        headers: corpo && !formulario ? { "content-type": "application/json" } : {}, body: formulario ? new URLSearchParams(corpo) : corpo && JSON.stringify(corpo) });
      status = r.status; const t = await r.text();
      try { ret = JSON.parse(t); } catch { ret = { resposta_sem_json: t.slice(0, 200) }; }
    } catch (e) { ret = { falha: String(e.cause?.code || e.message) }; }
    const ok = status >= 200 && status < 300;
    passos.push({ titulo, metodo, status, ok, url: apagar(url).replace(/((?:access|refresh)_token=)[^&]+/g, "$1***"), corpo: corpo && limpar(corpo), retorno: limpar(ret) });
    avisar(`${ok ? "OK   " : "FALHA"} ${titulo} (${status || "sem resposta"})`);
    return ok ? ret : null;
  }
  const fim = (resumo, campos = []) => ({ passos, campos, resumo, texto: apagar(relatorio(passos, campos, resumo)) });

  const a = await passo("Gerar o token", "POST", "/auth", { consumer_key: chave, consumer_secret: segredo, code }, { formulario: true });
  if (!a?.access_token) return fim("A Tray recusou as chaves. Confira Consumer Key, Consumer Secret, code e api_address.");
  token = a.access_token;
  // trava: sem ter certeza de que é outra loja, não escreve nada
  if (!a.store_id || String(a.store_id) === LOJA_REAL) return fim(a.store_id ? "Estas chaves são da loja real. Nada foi criado nem alterado." : "A Tray não informou o número da loja, então parei antes de criar qualquer coisa.");
  if (a.refresh_token) { const b = await passo("Renovar o token", "GET", "/auth?refresh_token=" + encodeURIComponent(a.refresh_token)); if (b?.access_token) token = b.access_token; }

  await passo("Listar pedidos, mais novos primeiro", "GET", "/orders?sort=id_desc&limit=1&page=1");
  const st = await passo("Achar o código do status ENVIADO", "GET", "/orders/statuses?all_status=1&limit=150&status=ENVIADO");
  const enviado = (st?.OrderStatuses || []).map(i => i.OrderStatus || i).find(i => String(i.status).trim().toUpperCase() === "ENVIADO")?.id;

  const dia = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
  await passo("Listar produtos (primeira importação)", "GET", "/products?sort=id_asc&limit=1&page=1");
  await passo("Listar produtos alterados desde uma data", "GET", `/products?sort=id_asc&limit=1&page=1&modified=${dia(-1)}`);
  await passo("Listar variações (primeira importação)", "GET", "/variants?sort=id_asc&limit=1&page=1");
  await passo("Listar variações alteradas num período", "GET", `/variants?sort=id_asc&limit=1&page=1&modified=${dia(-1)},${dia(1)}`);
  if (soConsultas) return fim(`${passos.filter(p => p.ok).length} de ${passos.length} consultas deram certo. Nada foi criado nem alterado.`);
  const marca = "InoveLabor teste " + Date.now().toString(36);
  const cat = await passo("Criar categoria", "POST", "/categories", { Category: { name: marca, active: "1" } });
  if (cat?.id) await passo("Alterar categoria", "PUT", `/categories/${cat.id}`, { Category: { description: "Categoria de teste da integração" } });
  const novo = (nome, sku) => ({ Product: { name: nome, price: "10.00", stock: 50, reference: sku, weight: 100, length: 10, width: 10, height: 10, available: 1, ...(cat?.id ? { category_id: cat.id } : {}) } });
  const pr = await passo("Criar produto", "POST", "/products", novo(marca + " Becker", "TESTE-" + Date.now().toString(36)));
  if (pr?.id) await passo("Atualizar estoque do produto", "PUT", `/products/${pr.id}`, { Product: { stock: 48 } });
  const pv = await passo("Criar produto para a variação", "POST", "/products", novo(marca + " Proveta", "TESTEV-" + Date.now().toString(36)));
  const va = pv?.id && await passo("Criar variação", "POST", "/variants", { Variant: { product_id: String(pv.id), type_1: "Volume", value_1: "100 ml", stock: 10 } });
  if (va?.id) await passo("Atualizar estoque da variação", "PUT", `/variants/${va.id}`, { Variant: { stock: 9 } });

  let campos = [];
  const pe = pr?.id && await criarPedido(passo, passos, String(pr.id));
  if (pe?.order_id) {
    const c = await passo("Abrir o pedido completo", "GET", `/orders/${pe.order_id}/complete`);
    const o = c && (c.Order || c), cli = o?.Customer || {}, um = (x, k) => { const i = [].concat(x || [])[0] || {}; return i[k] || i; };
    const it = o ? um(o.ProductsSold, "ProductsSold") : {}, en = um(cli.CustomerAddresses, "CustomerAddress");
    if (o) campos = Object.entries({ "número": o.id, status: o.status, data: o.date, total: o.total, pagamento: o.payment_method ?? o.payment_form, "data do pagamento": o.payment_date, frete: o.shipment,
      cliente: cli.name, contato: cli.cellphone ?? cli.phone, cidade: cli.city || en.city, CEP: cli.zip_code || en.zip_code, item: it.name, quantidade: it.quantity, SKU: it.reference })
      .map(([k, v]) => [k, v === undefined ? "não veio" : v === "" || v === null ? "veio vazio" : "veio"]);
    if (enviado) await passo("Marcar o pedido como enviado, com rastreio", "PUT", `/orders/${pe.order_id}`, { Order: { status_id: String(enviado), sending_code: "TESTE123BR" } });
  }
  const falhas = passos.filter(p => !p.ok).length, n = (m, r) => passos.filter(p => p.ok && p.metodo === m && !p.url.includes("/auth")).length;
  const minimo = n("POST") >= 2 && n("PUT") >= 2;
  return fim(`${passos.length - falhas} de ${passos.length} chamadas deram certo. ${minimo ? "O mínimo pedido pela Tray (2 POST e 2 PUT) foi atingido." : "Ainda não atingiu o mínimo pedido pela Tray (2 POST e 2 PUT)."}`, campos);
}

function relatorio(passos, campos, resumo) {
  return ["Homologação - Loja InoveLabor - Pedidos, estoque e follow-up", new Date().toISOString(), resumo, "",
    ...passos.flatMap((p, i) => [`${i + 1}. ${p.titulo}`, `${p.metodo} ${p.url}`, ...(p.corpo ? ["Envio: " + JSON.stringify(p.corpo)] : []), `Retorno ${p.status}: ${JSON.stringify(p.retorno)}`, ""]),
    ...(campos.length ? ["Campos que o Painel usa:", ...campos.map(([k, v]) => `- ${k}: ${v}`)] : [])].join("\n");
}

function perguntar(texto) {
  return new Promise(ok => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let mostrou = false;
    rl._writeToOutput = s => { if (!mostrou && s.includes(texto)) { mostrou = true; rl.output.write(texto); } };
    rl.on("SIGINT", () => { console.log(); process.exit(130); });
    rl.question(texto, r => { rl.close(); console.log(r.trim() ? "  recebido" : "  vazio"); ok(r.trim()); });
  });
}

if (require.main === module) (async () => {
  console.log("Teste na loja de TESTES da Tray. O que você colar não aparece na tela e não fica gravado.\n");
  const api = await perguntar("api_address da loja de testes: "); conferirEndereco(api);
  const code = await perguntar("code: "), chave = await perguntar("Consumer Key: "), segredo = await perguntar("Consumer Secret: ");
  if (!code || !chave || !segredo) throw new Error("Faltou preencher algum campo. Rode de novo.");
  console.log();
  const r = await executar({ api, code, chave, segredo, soConsultas: process.argv[2] === "consultas", avisar: console.log });
  console.log(`\n${r.resumo}\n\n===== COPIE DAQUI =====\n${r.texto}\n===== ATÉ AQUI =====`);
})().catch(e => { console.error("\n" + e.message); process.exit(1); });

module.exports = { executar, conferirEndereco, cpfFicticio };
