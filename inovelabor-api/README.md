# InoveLabor: serviço de integração

Liga a loja Tray, o painel interno, o VHSYS e o WhatsApp:

| Quando | O que acontece |
|---|---|
| Pedido cai na Tray (webhook) | Cria/atualiza o pedido no painel, reserva os itens e manda WhatsApp para a equipe |
| Pagamento confirmado na Tray | Pedido vai para "Separação" (a fase nunca volta se o painel já avançou) |
| Conferência por bip no painel | Baixa o estoque no painel, lança a saída no VHSYS e manda o saldo novo para a Tray |
| Recebimento de compra / contagem | Lança a entrada ou ajuste no VHSYS e atualiza o saldo na Tray |
| Pedido passa para "Em trânsito" | Marca como ENVIADO na Tray (com rastreio) e avisa a equipe no WhatsApp; o cliente só com `AVISO_CLIENTE=1` |

O estoque "oficial" é o do painel. Cada integração só liga quando as chaves dela estão no `.env`;
sem chave, aquele passo é pulado e o resto funciona.

Tudo que fala com fora passa por uma fila com nova tentativa automática (15 s, 30 s, 1 min… até 1 h,
10 tentativas). Veja a fila em `GET /api/status` (logado).

## Instalar na VPS (Hostinger, ao lado do projeto rosa-franca)

1. **Domínio**: no DNS do inovelabor.com.br, crie um registro `A` de `painel` apontando para `189.12.101.52`.
2. **Baixar o código** (pelo terminal da VPS):
   ```sh
   cd /opt && git clone -b claude/inovelabor-website-analysis-t3qv52 --depth 1 https://github.com/hctoliv/hctoliv.git inovelabor
   cd /opt/inovelabor/inovelabor-api && cp .env.example .env && nano .env
   ```
   Preencha o `.env` (as chaves ficam só aqui).
3. **Rede do rosa-franca**: `docker network ls | grep rosa` mostra o nome da rede. Se não for
   `rosa-franca_default`, escreva `REDE_ROSA=<nome>` no `.env`.
4. **Subir**: `docker compose up -d --build` e confira com `docker compose logs -f`.
5. **Primeiro usuário**: `docker compose exec inovelabor-api node src/cli.js usuario seu@email "Seu nome"`
   (a senha é pedida no terminal).
6. **HTTPS pelo Caddy do rosa-franca**: no `Caddyfile` desse projeto, acrescente
   ```
   painel.inovelabor.com.br {
       reverse_proxy inovelabor-api:3100
   }
   ```
   e recarregue: `docker exec rosa-franca-caddy-1 caddy reload --config /etc/caddy/Caddyfile`.
7. **Webhook da Tray**: peça ao suporte da Tray para mandar os eventos de pedido (`order`) para
   `https://painel.inovelabor.com.br/webhook/tray/<WEBHOOK_SEGREDO>`.

## Ligar produtos

- Tray: o serviço descobre o produto pelo SKU (`reference` na Tray = `sku` no painel) no primeiro pedido
  e guarda o `trayId`. Itens sem cadastro aparecem no aviso do WhatsApp.
- VHSYS: preencha `vhsysId` (id do produto no VHSYS) no cadastro do produto.

## Atualizar

```sh
cd /opt/inovelabor && git pull && cd inovelabor-api && docker compose up -d --build
```
O banco fica no volume `dados` e não se perde ao atualizar.
