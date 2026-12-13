// Envio de WhatsApp pela Evolution API que já roda na VPS (projeto rosa-franca).
const ligado = () => !!(process.env.EVOLUTION_URL && process.env.EVOLUTION_API_KEY && process.env.EVOLUTION_INSTANCE);
const numeros = (v = "AVISO_PEDIDO_NUMEROS") => String(process.env[v] || process.env.AVISO_PEDIDO_NUMEROS || "").split(",").map(s => s.replace(/\D/g, "")).filter(Boolean);

async function enviar(numero, texto, instancia) {
  const url = `${process.env.EVOLUTION_URL.replace(/\/$/, "")}/message/sendText/${encodeURIComponent(instancia || process.env.EVOLUTION_INSTANCE)}`;
  const r = await fetch(url, { method: "POST", headers: { apikey: process.env.EVOLUTION_API_KEY, "content-type": "application/json" }, body: JSON.stringify({ number: numero, text: texto }) });
  if (!r.ok) throw new Error(`WhatsApp ${r.status}: ${(await r.text()).slice(0, 200)}`);
}
module.exports = { ligado, numeros, enviar };
