// Tray e WhatsApp de mentira para os testes (dados fictícios).
const http = require("node:http");

function iniciar() {
  const est = { pedidos: new Map(), whats: [], chamadas: [], quebrados: new Set(), foraDoAr: false, token: "", nTok: 0, loja: "999", escritas: [], produtos: [], variacoes: [] };
  // regras da documentação da Tray: campo fora da lista bloqueia o pedido e status só entra por status_id
  const ORDER_PUT = ["status_id", "taxes", "shipment", "shipment_value", "discount", "sending_code", "sending_date", "tracking_url", "store_note", "customer_note", "partner_id"];
  const escrever = (cam, c, ok) => {
    est.escritas.push([cam, c]);
    const [, rec, id] = cam.split("/"), chave = { orders: "Order", products: "Product", variants: "Variant", categories: "Category" }[rec];
    if (!chave || !c[chave] || cam.split("/").length > 3) return ok({ message: "rota ou corpo inválido" }, 404);
    if (rec === "orders" && id) {
      if (Object.keys(c.Order).some(k => !ORDER_PUT.includes(k))) return ok({ message: "Order blocked." }, 400);
      return ok({ message: "Saved", id, code: 200 });
    }
    if (rec === "orders") {
      const cli = c.Order.Customer, falta = Object.fromEntries((est.exige || ["cpf"]).filter(k => !cli[k]).map(k => [k, ["Este campo não pode ser deixado em branco."]]));
      if (Object.keys(falta).length) return ok({ code: 400, url: "/orders", name: "Bad Request", causes: { Customer: falta } }, 400);
      est.pedido(9001, "AGUARDANDO PAGAMENTO"); return ok({ message: "Created", order_id: "9001", customer_id: "5", code: 201 }, 201); }
    ok({ message: id ? "Saved" : "Created", id: id || "31", code: id ? 200 : 201 }, id ? 200 : 201);
  };
  const dia = d => new Date(Date.now() - d * 864e5 - 3 * 3600e3).toISOString();
  // diasAtras: idade do pedido; pago: preenche payment_date
  est.pedido = (id, status, { diasAtras = 0, pago = false, total = "100.00", cliente = "Cliente " + id } = {}) => {
    const d = dia(diasAtras), antes = est.pedidos.get(String(id));
    est.pedidos.set(String(id), {
      id: String(id), status, date: antes?.date || d.slice(0, 10), hour: antes?.hour || d.slice(11, 19), total, payment_method: "Boleto",
      payment_date: pago ? d.slice(0, 10) : "0000-00-00", modified: dia(diasAtras).slice(0, 19).replace("T", " ") + "." + est.pedidos.size + status.length,
      Customer: { name: cliente, cellphone: "119" + String(id).padStart(8, "0"), CustomerAddresses: [{ CustomerAddress: { city: "São Paulo", state: "SP", zip_code: "01001-000" } }] },
      ProductsSold: [{ ProductsSold: { product_id: "9", name: "Becker 250 ml", reference: "VID-BK250", quantity: "2" } }],
    });
  };
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, "http://x"); est.chamadas.push(req.method + " " + u.pathname);
    const ok = (o, s = 200) => { res.writeHead(s, { "content-type": "application/json" }); res.end(JSON.stringify(o)); };
    let corpo = ""; req.on("data", c => corpo += c).on("end", () => {
      if (u.pathname.startsWith("/message/")) { est.whats.push(JSON.parse(corpo)); return ok({}, 201); }
      if (est.foraDoAr) return ok({ message: "fora do ar" }, 503);
      if (u.pathname === "/web_api/auth") { est.token = "tok" + ++est.nTok; return ok({ access_token: est.token, refresh_token: "RENOVA-SECRETO", store_id: est.loja }); }
      if (u.searchParams.get("access_token") !== est.token) return ok({ error_code: 1099 }, 401);
      if (req.method !== "GET") return escrever(u.pathname.replace("/web_api", ""), JSON.parse(corpo || "{}"), ok);
      if (u.pathname === "/web_api/orders/statuses") return ok({ OrderStatuses: [{ OrderStatus: { id: "77", status: "ENVIADO VINDI" } }, { OrderStatus: { id: "42", status: "ENVIADO" } }] });
      const cat = { "/web_api/products": ["Products", "Product", est.produtos], "/web_api/variants": ["Variants", "Variant", est.variacoes] }[u.pathname];
      if (cat) {
        const lim = Number(u.searchParams.get("limit")), pag = Number(u.searchParams.get("page")), desde = u.searchParams.get("modified")?.split(",")[0];
        return ok({ [cat[0]]: cat[2].filter(p => !desde || p.modified >= desde).slice((pag - 1) * lim, pag * lim).map(p => ({ [cat[1]]: p })) });
      }
      if (u.pathname === "/web_api/orders") {
        const lim = Number(u.searchParams.get("limit")), pag = Number(u.searchParams.get("page"));
        const todos = [...est.pedidos.values()].sort((a, b) => b.id - a.id);
        return ok({ paging: { total: todos.length, page: pag, limit: lim }, Orders: todos.slice((pag - 1) * lim, pag * lim).map(({ id, status, modified }) => ({ Order: { id, status, modified } })) });
      }
      const m = u.pathname.match(/^\/web_api\/orders\/(\d+)\/complete$/), o = m && est.pedidos.get(m[1]);
      if (!o || est.quebrados.has(m[1])) return ok({ message: "erro" }, o ? 500 : 404);
      ok({ Order: o });
    });
  });
  return new Promise(r => srv.listen(0, "127.0.0.1", () => r({ ...est, est, porta: srv.address().port, fechar: () => srv.close() })));
}
module.exports = { iniciar };
