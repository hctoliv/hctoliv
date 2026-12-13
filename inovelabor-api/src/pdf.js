// Transforma o HTML da proposta em PDF (A4) com o Chromium em modo headless.
// Sem JavaScript (removido + CSP) e sem rede (proxy inválido): fontes e logo são lidos do disco (pasta do painel).
const { execFile } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const PAINEL_DIR = process.env.PAINEL_DIR || "/painel";
const CANDIDATOS = [process.env.CHROME_BIN, "/usr/bin/chromium-browser", "/usr/bin/chromium", "/usr/bin/google-chrome"].filter(Boolean);
const chrome = () => CANDIDATOS.find(c => fs.existsSync(c));
const ligado = () => !!chrome();

// troca os endereços do painel (https://.../fontes/..., logo) por arquivos locais
// e tira qualquer script/evento (o HTML vem do painel, mas o PDF não precisa de JavaScript)
const limpar = html => String(html).replace(/<script[\s\S]*?<\/script>/gi, "").replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/<button[\s\S]*?<\/button>/gi, "")
  .replace(/<head>/i, `<head><meta http-equiv="Content-Security-Policy" content="script-src 'none'; connect-src 'none'; frame-src 'none'">`);
const localizar = html => limpar(html).replace(/https?:\/\/[^"')\s]+?\/(fontes\/poppins-\d{3}\.woff2|logo-inovelabor\.png)/g, (_, f) => "file://" + path.join(PAINEL_DIR, f));

let fila = Promise.resolve(); // um PDF por vez (2 CPUs na VPS)
function gerar(html) {
  const tarefa = fila.then(() => new Promise((ok, falha) => {
    const bin = chrome(); if (!bin) return falha(new Error("Chromium não instalado"));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "prop-"));
    fs.writeFileSync(path.join(dir, "p.html"), localizar(html));
    execFile(bin, ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--no-pdf-header-footer",
      "--proxy-server=127.0.0.1:9", "--allow-file-access-from-files",
      "--user-data-dir=" + path.join(dir, "perfil"), "--print-to-pdf=" + path.join(dir, "p.pdf"), "file://" + path.join(dir, "p.html")],
      { timeout: 60000 }, (erro) => {
        try {
          const arq = path.join(dir, "p.pdf");
          if (!fs.existsSync(arq)) throw erro || new Error("PDF não gerado");
          ok(fs.readFileSync(arq));
        } catch (e) { falha(e); }
        finally { fs.rmSync(dir, { recursive: true, force: true }); }
      });
  }));
  fila = tarefa.catch(() => {});
  return tarefa;
}
const nomeArquivo = p => `Proposta-InoveLabor-${p.numero || "rascunho"}.pdf`;
module.exports = { gerar, ligado, nomeArquivo };
