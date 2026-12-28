// API da Tray. As chaves vêm do .env (nunca do código).
// Fluxo: code (gerado ao instalar o app na loja) -> access_token (vale ~3h) -> refresh.
const { kv } = require("./db");

const API = () => String(process.env.TRAY_API_ADDRESS || "").replace(/\/$/, ""); // ex.: https://www.inovelabor.com.br/web_api
const ligado = () => !!(process.env.TRAY_CONSUMER_KEY && process.env.TRAY_CONSUMER_SECRET && process.env.TRAY_CODE && API());

async function pedirToken() {
  const atual = kv.ler("tray_token");
  if (atual && atual.expira && new Date(atual.expira).getTime() - Date.now() > 5 * 60e3) return atual.access_token;
  let r;
  if (atual && atual.refresh_token) {
    r = await fetch(`${API()}/auth?refresh_token=${encodeURIComponent(atual.refresh_token)}`);
  }
  if (!r || !r.ok) {
    const corpo = new URLSearchParams({ consumer_key: process.env.TRAY_CONSUMER_KEY, consumer_secret: process.env.TRAY_CONSUMER_SECRET, code: process.env.TRAY_CODE });
    r = await fetch(`${API()}/auth`, { method: "POST", body: corpo });
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(`Tray auth ${r.status}: ${JSON.stringify(j).slice(0, 200)}`);
  // a Tray devolve a data como "AAAA-MM-DD HH:MM:SS" no horário de Brasília
  const exp = j.date_expiration_access_token ? new Date(j.date_expiration_access_token.replace(" ", "T") + "-03:00").toISOString() : new Date(Date.now() + 2.5 * 3600e3).toISOString();
  kv.gravar("tray_token", { access_token: j.access_token, refresh_token: j.refresh_token, expira: exp });
  return j.access_token;
}

async function chamar(metodo, caminho, corpo) {
  const tk = await pedirToken();
  const sep = caminho.includes("?") ? "&" : "?";
  const r = await fetch(`${API()}${caminho}${sep}access_token=${encodeURIComponent(tk)}`, {
    method: metodo,
    headers: corpo ? { "content-type": "application/json" } : {},
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 429) throw new Error("Tray: muitas chamadas (429), tentando mais tarde");
  if (!r.ok) throw new Error(`Tray ${metodo} ${caminho} ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
  return j;
}

module.exports = {
  ligado,
  pedidoCompleto: id => chamar("GET", `/orders/${encodeURIComponent(id)}/complete`),
  // mais novos primeiro; a lista traz só o resumo (id, status, modified), o resto vem do pedidoCompleto
  listarPedidos: (pagina = 1, limite = 50) => chamar("GET", `/orders?sort=id_desc&limit=${limite}&page=${pagina}`),
  estoqueProduto: (id, qtd) => chamar("PUT", `/products/${encodeURIComponent(id)}`, { Product: { stock: qtd } }),
  estoqueVariacao: (id, qtd) => chamar("PUT", `/products/variants/${encodeURIComponent(id)}`, { Variant: { stock: qtd } }),
  marcarEnviado: (id, rastreio) => chamar("PUT", `/orders/${encodeURIComponent(id)}`, { Order: { status: "ENVIADO", ...(rastreio ? { sending_code: rastreio } : {}) } }),
};
