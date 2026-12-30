// API da Tray. As chaves vêm do .env (nunca do código).
// Fluxo: code (gerado ao instalar o app na loja) -> access_token (vale ~3h) -> refresh.
const crypto = require("node:crypto");
const { kv } = require("./db");

const API = () => String(process.env.TRAY_API_ADDRESS || "").replace(/\/$/, ""); // ex.: https://www.inovelabor.com.br/web_api
const ligado = () => !!(process.env.TRAY_CONSUMER_KEY && process.env.TRAY_CONSUMER_SECRET && process.env.TRAY_CODE && API());

// o token guardado só vale para a loja e o app que o geraram (ex.: troca da loja de testes pela loja real)
const dono = () => crypto.createHash("sha256").update([API(), process.env.TRAY_CONSUMER_KEY, process.env.TRAY_CODE].join("|")).digest("hex").slice(0, 16);
const lerDaLoja = k => { const v = kv.ler(k); return v && v.dono === dono() ? v : null; };

// Limite da Tray: 180 requisições por minuto. Toda chamada passa por aqui e espera a vez; usamos 170 para ter folga.
const LIMITE_POR_MINUTO = 170, JANELA = 60e3;
const ultimas = []; // horário das chamadas do último minuto
let pausadoAte = 0, vez = Promise.resolve();
const dormir = ms => new Promise(ok => setTimeout(ok, ms));
function aguardarVaga() {
  vez = vez.then(async () => {
    for (;;) {
      const agora = Date.now();
      while (ultimas.length && agora - ultimas[0] >= JANELA) ultimas.shift();
      const falta = Math.max(pausadoAte - agora, ultimas.length >= LIMITE_POR_MINUTO ? ultimas[0] + JANELA - agora : 0);
      if (falta <= 0) break;
      await dormir(falta);
    }
    ultimas.push(Date.now());
  });
  return vez;
}
async function requisitar(url, opcoes) {
  await aguardarVaga();
  const r = await fetch(url, opcoes);
  if (r.status === 429) pausadoAte = Date.now() + JANELA; // a Tray avisou que passou do limite: ninguém chama por 1 minuto
  return r;
}

// o access_token vale 3 horas: renova 5 minutos antes de vencer, uma renovação por vez
let renovando = null;
const pedirToken = () => (renovando ||= obterToken().finally(() => { renovando = null; }));
async function obterToken() {
  const atual = lerDaLoja("tray_token");
  if (atual && atual.expira && new Date(atual.expira).getTime() - Date.now() > 5 * 60e3) return atual.access_token;
  let r;
  if (atual && atual.refresh_token) {
    r = await requisitar(`${API()}/auth?refresh_token=${encodeURIComponent(atual.refresh_token)}`);
  }
  if (!r || !r.ok) {
    const corpo = new URLSearchParams({ consumer_key: process.env.TRAY_CONSUMER_KEY, consumer_secret: process.env.TRAY_CONSUMER_SECRET, code: process.env.TRAY_CODE });
    r = await requisitar(`${API()}/auth`, { method: "POST", body: corpo });
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(`Tray auth ${r.status}: ${JSON.stringify(j).slice(0, 200)}`);
  // a Tray devolve a data como "AAAA-MM-DD HH:MM:SS" no horário de Brasília
  const exp = j.date_expiration_access_token ? new Date(j.date_expiration_access_token.replace(" ", "T") + "-03:00").toISOString() : new Date(Date.now() + 2.5 * 3600e3).toISOString();
  kv.gravar("tray_token", { dono: dono(), access_token: j.access_token, refresh_token: j.refresh_token, expira: exp });
  return j.access_token;
}

async function chamar(metodo, caminho, corpo, repetindo = false) {
  if (metodo !== "GET" && soLeitura()) throw new Error("Tray em modo só leitura");
  const tk = await pedirToken();
  const sep = caminho.includes("?") ? "&" : "?";
  const r = await requisitar(`${API()}${caminho}${sep}access_token=${encodeURIComponent(tk)}`, {
    method: metodo,
    headers: corpo ? { "content-type": "application/json" } : {},
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && !repetindo) { // token recusado: marca como vencido, renova e tenta uma vez
    const t = lerDaLoja("tray_token"); if (t && t.access_token === tk) kv.gravar("tray_token", { ...t, expira: null });
    return chamar(metodo, caminho, corpo, true);
  }
  if (r.status === 429) throw new Error("Tray: muitas chamadas (429), tentando mais tarde");
  if (!r.ok) throw Object.assign(new Error(`Tray ${metodo} ${caminho} ${r.status}: ${JSON.stringify(j).slice(0, 300)}`), { status: r.status });
  return j;
}

// a Tray só aceita o código do status (status_id), que muda de loja para loja
async function idDoStatus(nome) {
  const g = lerDaLoja("tray_status") || { dono: dono(), ids: {} };
  if (g.ids[nome]) return g.ids[nome];
  const j = await chamar("GET", `/orders/statuses?all_status=1&limit=150&status=${encodeURIComponent(nome)}`);
  const st = (j.OrderStatuses || []).map(i => i.OrderStatus || i).find(i => String(i.status || "").trim().toUpperCase() === nome);
  if (!st) throw new Error(`Tray: status ${nome} não encontrado na loja`);
  g.ids[nome] = String(st.id); kv.gravar("tray_status", g);
  return g.ids[nome];
}

const amanha = () => new Date(Date.now() + 864e5).toISOString().slice(0, 10);

// TRAY_SO_LEITURA=1: a loja só é lida. Estoque e "enviado" ficam guardados na fila e saem quando a trava for tirada.
const soLeitura = () => process.env.TRAY_SO_LEITURA === "1";

module.exports = {
  ligado, soLeitura, aguardarVaga, LIMITE_POR_MINUTO,
  pedidoCompleto: id => chamar("GET", `/orders/${encodeURIComponent(id)}/complete`),
  // mais novos primeiro; a lista traz só o resumo (id, status, modified), o resto vem do pedidoCompleto
  listarPedidos: (pagina = 1, limite = 50) => chamar("GET", `/orders?sort=id_desc&limit=${limite}&page=${pagina}`),
  // desde: AAAA-MM-DD (só o que mudou a partir desse dia)
  listarProdutos: (pagina, desde) => chamar("GET", `/products?sort=id_asc&limit=50&page=${pagina}${desde ? "&modified=" + desde : ""}`),
  listarVariacoes: (pagina, desde) => chamar("GET", `/variants?sort=id_asc&limit=50&page=${pagina}${desde ? `&modified=${desde},${amanha()}` : ""}`),
  estoqueProduto: (id, qtd) => chamar("PUT", `/products/${encodeURIComponent(id)}`, { Product: { stock: qtd } }),
  estoqueVariacao: (id, qtd) => chamar("PUT", `/variants/${encodeURIComponent(id)}`, { Variant: { stock: qtd } }),
  marcarEnviado: async (id, rastreio) => chamar("PUT", `/orders/${encodeURIComponent(id)}`, { Order: { status_id: await idDoStatus("ENVIADO"), ...(rastreio ? { sending_code: rastreio } : {}) } }),
};
