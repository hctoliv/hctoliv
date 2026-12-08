// Jarvis: responde os agentes usando o Claude Code já logado nesta VPS (assinatura, sem API).
// Busca pedidos na fila do site, roda `claude -p` e devolve a resposta.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const URL_BASE = process.env.JARVIS_URL;            // ex.: https://jarvis-hector.SEU.workers.dev
const TOKEN = process.env.SYNC_TOKEN;
const CLAUDE = process.env.CLAUDE_BIN || 'claude';
const PASTA = process.env.JARVIS_PASTA || '/opt/projetos/jarvis-agentes/trabalho'; // pasta vazia, só para os agentes
if (!URL_BASE || !TOKEN) { console.error('Defina JARVIS_URL e SYNC_TOKEN'); process.exit(1); }
mkdirSync(PASTA, { recursive: true });

const api = (path, body) => fetch(URL_BASE + path, {
  method: 'POST', headers: { authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json' }, body: JSON.stringify(body || {}),
}).then(r => r.json());

function rodar(prompt) {
  return new Promise((ok, falha) => {
    // Pesquisa na web e, se JARVIS_LER estiver definido, só LEITURA dessas pastas. Nada de terminal nem edição.
    const ler = (process.env.JARVIS_LER || '').split(':').filter(Boolean);
    const args = ['-p', '--output-format', 'text', '--allowedTools', ler.length ? 'WebSearch,WebFetch,Read,Glob,Grep,Skill' : 'WebSearch,WebFetch,Read,Glob,Grep,Skill', '--disallowedTools', 'Bash,Edit,Write,MultiEdit,NotebookEdit'];
    for (const d of ler) args.push('--add-dir', d);
    const c = spawn(CLAUDE, args, { cwd: PASTA, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '';
    const t = setTimeout(() => { c.kill('SIGTERM'); falha(new Error('demorou demais')); }, 240000);
    c.stdout.on('data', d => (out += d));
    c.stderr.on('data', d => (err += d));
    c.on('close', code => { clearTimeout(t); code === 0 && out.trim() ? ok(out.trim()) : falha(new Error(err.slice(-300) || 'saiu com código ' + code)); });
    c.stdin.end(prompt);
  });
}

let espera = 3000;
async function loop() {
  for (;;) {
    try {
      const { job } = await api('/api/fila/proximo');
      if (job) {
        console.log(new Date().toISOString(), 'pedido', job.id, job.agente);
        try { await api('/api/fila/' + job.id, { resposta: await rodar(job.prompt) }); }
        catch (e) { console.error('falhou', e.message); await api('/api/fila/' + job.id, { erro: 'Não consegui responder agora.' }); }
        espera = 1000;
      } else espera = Math.min(espera + 500, 4000);
    } catch (e) { console.error('sem conexão', e.message); espera = 15000; }
    await new Promise(r => setTimeout(r, espera));
  }
}
loop();
