// Cotação de frete: Frenet (o que a equipe usa; inclui Correios e transportadoras) ou, se não houver, Melhor Envio.
const BASE = () => process.env.MELHOR_ENVIO_BASE || "https://melhorenvio.com.br";
const FRENET = () => process.env.FRENET_BASE || "https://api.frenet.com.br";
const usaFrenet = () => !!process.env.FRENET_TOKEN;
const ligado = () => !!((process.env.FRENET_TOKEN || process.env.MELHOR_ENVIO_TOKEN) && process.env.ORIGEM_CEP);
const soDigitos = s => String(s || "").replace(/\D/g, "");

async function cotar({ cep, volumes, valor }) {
  const to = soDigitos(cep);
  if (to.length !== 8) throw new Error("CEP de destino inválido.");
  const vols = (volumes || []).map(v => ({
    width: Math.max(11, Number(v.largura) || 11), height: Math.max(2, Number(v.altura) || 2),
    length: Math.max(16, Number(v.comprimento) || 16), weight: Math.max(0.1, Number(v.peso) || 0.3),
    insurance: Number(v.valor) || 0,
  }));
  if (!vols.length) throw new Error("Informe ao menos um volume.");
  if (valor && vols.length === 1 && !vols[0].insurance) vols[0].insurance = Number(valor);
  if (usaFrenet()) return cotarFrenet(to, vols, Number(valor) || vols.reduce((a, v) => a + v.insurance, 0));
  const r = await fetch(`${BASE()}/api/v2/me/shipment/calculate`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.MELHOR_ENVIO_TOKEN}`, Accept: "application/json", "Content-Type": "application/json", "User-Agent": process.env.MELHOR_ENVIO_USER_AGENT || "InoveLabor Painel" },
    body: JSON.stringify({ from: { postal_code: soDigitos(process.env.ORIGEM_CEP) }, to: { postal_code: to }, volumes: vols, options: { receipt: false, own_hand: false } }),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok || !Array.isArray(j)) throw new Error(`Melhor Envio ${r.status}: ${JSON.stringify(j).slice(0, 200)}`);
  return j.filter(o => !o.error && (o.custom_price || o.price)).map(o => ({
    id: o.id, servico: o.name, transportadora: (o.company && o.company.name) || "",
    preco: Number(o.custom_price || o.price), prazo: Number(o.custom_delivery_time || o.delivery_time) || null,
  })).sort((a, b) => a.preco - b.preco || (a.prazo || 99) - (b.prazo || 99));
}
// Frenet: POST /shipping/quote, header "token"; resposta em ShippingSevicesArray (sic)
async function cotarFrenet(to, vols, valor) {
  const r = await fetch(`${FRENET()}/shipping/quote`, {
    method: "POST",
    headers: { token: process.env.FRENET_TOKEN, Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      SellerCEP: soDigitos(process.env.ORIGEM_CEP), RecipientCEP: to, RecipientCountry: "BR", ShipmentInvoiceValue: valor || 0,
      ShippingItemArray: vols.map((v, i) => ({ Height: v.height, Length: v.length, Width: v.width, Weight: v.weight, Quantity: 1, SKU: "vol-" + (i + 1), isFragile: true })),
    }),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j) throw new Error(`Frenet ${r.status}: ${JSON.stringify(j).slice(0, 200)}`);
  const lista = Array.isArray(j.ShippingSevicesArray) ? j.ShippingSevicesArray : [];
  const ok = lista.filter(o => !o.Error && o.ShippingPrice != null);
  if (!ok.length) throw new Error("Frenet não trouxe opções: " + (lista.map(o => o.Msg).filter(Boolean).join("; ") || "sem resposta das transportadoras"));
  return ok.map(o => ({
    id: o.ServiceCode, servico: o.ServiceDescription || o.ServiceCode, transportadora: o.Carrier || o.CarrierCode || "",
    preco: Number(String(o.ShippingPrice).replace(",", ".")), prazo: Number(o.DeliveryTime) || null,
  })).sort((a, b) => a.preco - b.preco || (a.prazo || 99) - (b.prazo || 99));
}
module.exports = { ligado, cotar };
