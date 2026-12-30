// Cloudflare Turnstile no login. Só liga com as DUAS chaves no .env; sem elas o login funciona sem captcha.
const URL_CONFERE = () => process.env.TURNSTILE_VERIFY_URL || "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const chaveSite = () => { const k = String(process.env.TURNSTILE_SITE_KEY || "").trim(); return /^[\w-]{10,100}$/.test(k) ? k : ""; };
const segredo = () => String(process.env.TURNSTILE_SECRET || "").trim();
const ligado = () => !!(chaveSite() && segredo());
const incompleto = () => !ligado() && !!(process.env.TURNSTILE_SITE_KEY || process.env.TURNSTILE_SECRET);
const dominio = () => { try { return new URL(process.env.PAINEL_URL).hostname; } catch { return ""; } };

// null = passou; senão { status, erro, motivo }
async function conferir(token, ip) {
  if (!ligado()) return null;
  if (typeof token !== "string" || !token || token.length > 2048) return { status: 400, erro: "Confirme que você não é um robô e tente de novo.", motivo: "sem_token" };
  let j;
  try {
    const r = await fetch(URL_CONFERE(), { method: "POST", body: new URLSearchParams({ secret: segredo(), response: token, ...(ip ? { remoteip: ip } : {}) }), signal: AbortSignal.timeout(8000) });
    j = await r.json();
  } catch { return { status: 503, erro: "A verificação da Cloudflare não respondeu. Tente de novo em instantes.", motivo: "sem_resposta" }; }
  const codigos = (j["error-codes"] || []).join(",");
  if (/secret/.test(codigos)) return { status: 503, erro: "A verificação contra robôs está mal configurada. Avise o Hector.", motivo: codigos };
  // as chaves de teste da Cloudflare não informam o domínio nem a ação de verdade
  const certo = j.success && (j.metadata?.result_with_testing_key || (j.action === "login" && (!dominio() || j.hostname === dominio())));
  return certo ? null : { status: 400, erro: "Não deu para confirmar que você não é um robô. Tente de novo.", motivo: codigos || "dominio_ou_acao" };
}
module.exports = { ligado, incompleto, chaveSite, conferir };
