# Jarvis do Hector (online)

Sistema pessoal privado: tarefas, pendências, dinheiro, plano, projetos e agentes.

- `src/worker.js`: Cloudflare Worker (API, login, D1, fila dos agentes, checagem diária às 6h30).
- `public/`: o painel (mesmo visual do Jarvis no Claude, com login).
- `vps/agentes.mjs` + `vps/jarvis-agentes.service`: roda na VPS e responde os agentes com o Claude Code já logado (assinatura, sem API).

## Publicar (uma vez)
```
npx wrangler login
npx wrangler d1 create jarvis-hector        # copie o database_id para o wrangler.toml
npx wrangler d1 execute jarvis-hector --remote --file schema.sql
for s in JARVIS_EMAIL JARVIS_SENHA SESSION_SECRET SYNC_TOKEN LEADS_TOKEN; do npx wrangler secret put $s; done
npx wrangler deploy
```

## VPS (agentes)
```
mkdir -p /opt/projetos/jarvis-agentes && cp vps/agentes.mjs /opt/projetos/jarvis-agentes/
printf 'JARVIS_URL=https://...workers.dev\nSYNC_TOKEN=...\n' > /etc/jarvis-agentes.env && chmod 600 /etc/jarvis-agentes.env
cp vps/jarvis-agentes.service /etc/systemd/system/ && systemctl daemon-reload && systemctl enable --now jarvis-agentes
```

## n8n (leads)
POST `https://.../api/leads` com header `Authorization: Bearer <LEADS_TOKEN>` e corpo `{"leads":[{"nome","nicho","cidade","telefone","site","link","ideia"}]}`.
