// Tray e WhatsApp de mentira para os testes (dados fictícios).
const http = require("node:http");

function iniciar() {
  const est = { pedidos: new Map(), whats: [], chamadas: [], quebrados: new Set(), foraDoAr: false };
  const dia = d => new Date(Date.now() - d * 864e5 - 3 * 3600e3).toISOString();
  // diasAtras: idade do pedido; pago: preenche payment_date
  est.pedido = (id, status, { diasAtras = 0, pago = false, total = "100.00", cliente = "Cliente " + id } = {}) => {
    const d = dia(diasAtras), antes = est.pedidos.get(String(id));
    est.pedidos.set(String(id), {
      id: String(id), status, date: antes?.date || d.slice(0, 10), hour: antes?.hour || d.slice(11, 19), total, payment_form: "Boleto",
      payment_date: pago ? d.slice(0, 10) : "0000-00-00", modified: dia(diasAtras).slice(0, 19).replace("T", " ") + "." + est.pedidos.size + status.length,
      Customer: { name: cliente, cellphone: "119" + String(id).padStart(8, "0"), city: "São Paulo", state: "SP" },
      ProductsSold: [{ ProductsSold: { product_id: "9", name: "Becker 250 ml", reference: "VID-BK250", quantity: "2" } }],
    });
  };
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, "http://x"); est.chamadas.push(req.method + " " + u.pathname);
    const ok = (o, s = 200) => { res.writeHead(s, { "content-type": "application/json" }); res.end(JSON.stringify(o)); };
    let corpo = ""; req.on("data", c => corpo += c).on("end", () => {
      if (u.pathname.startsWith("/message/")) { est.whats.push(JSON.parse(corpo)); return ok({}, 201); }
      if (est.foraDoAr) return ok({ message: "fora do ar" }, 503);
      if (u.pathname === "/web_api/auth") return ok({ access_token: "t", refresh_token: "r" });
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
