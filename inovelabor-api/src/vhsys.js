// API do VHSYS v2. Tokens do app "Integração via API" vêm do .env.
const BASE = process.env.VHSYS_BASE || "https://api.vhsys.com/v2";
const ligado = () => !!(process.env.VHSYS_ACCESS_TOKEN && process.env.VHSYS_SECRET_TOKEN);

async function chamar(metodo, caminho, corpo) {
  const r = await fetch(BASE + caminho, {
    method: metodo,
    headers: {
      "access-token": process.env.VHSYS_ACCESS_TOKEN,
      "secret-access-token": process.env.VHSYS_SECRET_TOKEN,
      "User-Agent": "InoveLabor-Painel/1.0",
      "Cache-Control": "no-cache",
      "Content-Type": "application/json",
    },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 429) throw new Error("VHSYS: muitas chamadas (429), tentando mais tarde");
  if (!r.ok || (j.code && j.code >= 400)) throw new Error(`VHSYS ${metodo} ${caminho} ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
  return j;
}

module.exports = {
  ligado,
  // tipo: "Entrada" ou "Saida"
  lancarEstoque: (idProduto, tipo, qtd, obs, identificacao) =>
    chamar("POST", `/produtos/${encodeURIComponent(idProduto)}/estoque`, {
      tipo_estoque: tipo, qtde_estoque: Number(qtd).toFixed(2), obs_estoque: obs || "", identificacao: identificacao || "Painel",
    }),
};
