// Transforma o HTML da proposta em PDF (A4) com o Chromium em modo headless.
// O HTML é tratado como não confiável: ele é servido por um endereço local de uso único, com CSP "sandbox".
// Assim não roda script, não busca nada fora, não abre arquivo do servidor (file://) e o Chromium não recebe as chaves do .env.
const { execFile } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");

const PAINEL_DIR = process.env.PAINEL_DIR || "/painel";
const CANDIDATOS = [process.env.CHROME_BIN, "/usr/bin/chromium-browser", "/usr/bin/chromium", "/usr/bin/google-chrome"].filter(Boolean);
const chrome = () => CANDIDATOS.find(c => fs.existsSync(c));
const ligado = () => !!chrome();
const CSP = "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'";

// fontes e logo do painel entram no próprio documento
const embutir = html => String(html).replace(/<button[\s\S]*?<\/button>/gi, "").replace(/https?:\/\/[^"')\s]+?\/(fontes\/poppins-\d{3}\.woff2|logo-inovelabor\.png)/g, (tudo, f) => {
  try { return `data:${f.endsWith(".png") ? "image/png" : "font/woff2"};base64,${fs.readFileSync(path.join(PAINEL_DIR, f)).toString("base64")}`; } catch { return tudo; }
});

async function gerarUm(html) {
  const bin = chrome(); if (!bin) throw new Error("Chromium não instalado");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "prop-")), caminho = "/" + crypto.randomBytes(16).toString("hex"), corpo = embutir(html);
  const srv = http.createServer((req, res) => {
    if (req.url !== caminho) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "content-security-policy": CSP, "referrer-policy": "no-referrer" }); res.end(corpo);
  });
  try {
    await new Promise((ok, falha) => { srv.once("error", falha); srv.listen(0, "127.0.0.1", ok); });
    const arq = path.join(dir, "p.pdf");
    const erro = await new Promise(ok => execFile(bin, ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--no-pdf-header-footer",
      "--proxy-server=127.0.0.1:9", "--user-data-dir=" + path.join(dir, "perfil"), "--print-to-pdf=" + arq, `http://127.0.0.1:${srv.address().port}${caminho}`],
      { timeout: 60000, killSignal: "SIGKILL", env: { PATH: process.env.PATH, HOME: dir, TMPDIR: dir, XDG_CONFIG_HOME: dir, XDG_CACHE_HOME: dir } }, e => ok(e)));
    if (!fs.existsSync(arq)) throw new Error("PDF não gerado" + (erro?.killed ? " (demorou demais)" : ""));
    return fs.readFileSync(arq);
  } finally { srv.close(); srv.closeAllConnections(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); }
}
let fila = Promise.resolve(), naFila = 0; // um PDF por vez (2 CPUs na VPS)
function gerar(html) {
  if (naFila >= 10) return Promise.reject(Object.assign(new Error("fila de PDF cheia"), { status: 503 }));
  naFila++;
  const tarefa = fila.then(() => gerarUm(html)).finally(() => { naFila--; });
  fila = tarefa.catch(() => {});
  return tarefa;
}
const nomeArquivo = p => `Proposta-InoveLabor-${String(p.numero || "").replace(/\D/g, "") || "rascunho"}.pdf`;
module.exports = { gerar, ligado, nomeArquivo };
