# InoveLabor: serviço de integração

Liga a loja Tray, o painel interno, o VHSYS e o WhatsApp:

| Etapa | O que acontece |
|---|---|
| 1. Cliente compra no site (webhook Tray) | Pedido entra no painel e os itens ficam reservados |
| 2. Confirmação | WhatsApp para o cliente confirmando o pedido (`AVISO_CLIENTE`) |
| 3. Aviso interno | WhatsApp para a equipe com cliente, itens, pagamento e alertas |
| 4. Falta estoque | WhatsApp para o comprador (`AVISO_COMPRA_NUMEROS`) e o item aparece em Compras › Comprar para pedidos |
| 5. Compra chega | Recebimento por bip lança a entrada; o painel avisa quais pedidos podem ser separados (a nota entra no VHSYS pelo XML) |
| 6. Conferência por bip | Baixa o estoque no painel, lança a saída no VHSYS e manda o saldo para a Tray |
| 7. Frete | Expedição › Cotação de frete compara as transportadoras (Frenet; Melhor Envio como alternativa) e guarda a escolhida |
| 8. Enviado | Marca ENVIADO na Tray com o rastreio e manda o rastreio para o cliente |

O estoque "oficial" é o do painel. Cada integração só liga quando as chaves dela estão no `.env`;
sem chave, aquele passo é pulado e o resto funciona.

Tudo que fala com fora passa por uma fila com nova tentativa automática (15 s, 30 s, 1 min… até 1 h,
10 tentativas). Veja a fila em `GET /api/status` (logado).

## Homologar na loja de testes da Tray (antes de ligar na loja real)

A Tray só libera o app na loja real depois da homologação (até 120 dias após o envio das chaves). Ela pede as evidências
das chamadas feitas na loja de testes, com no mínimo 2 POST e 2 PUT em 2 recursos.

1. Entre na loja de testes (acesso no link de chaves da Tray), instale o app e copie o `code` e o `api_address`
   (aparecem na instalação e em *Meus Aplicativos*).
2. No terminal da VPS, que é o IP informado à Tray:
   ```sh
   git clone -b claude/tray-homologacao --depth 1 https://github.com/hctoliv/hctoliv.git ~/teste-tray
   docker run -it --rm -v ~/teste-tray/inovelabor-api:/app:ro -w /app node:24-alpine node src/homologar.js
   ```
   Ele pede os quatro dados sem mostrar nem gravar, cria só dados fictícios e para antes de escrever se a loja for a real.
   Com `consultas` no fim do comando, roda só as leituras (token, pedidos, produtos e variações), sem criar nada.
3. Copie o relatório que aparece no fim (segredos e dados de cliente já saem escondidos) e anexe ao chamado
   "Homologação - Loja InoveLabor - Pedidos, estoque e follow-up".

## Instalar na VPS (Hostinger, ao lado do projeto rosa-franca)

1. **Domínio**: no DNS do inovelabor.com.br, crie um registro `A` de `painel` apontando para `189.12.101.52`.
2. **Instalar** (no terminal da VPS):
   ```sh
   git clone -b claude/tray-homologacao https://github.com/hctoliv/hctoliv.git /opt/inovelabor
   cd /opt/inovelabor/inovelabor-api && ./instalar.sh
   ```
   Ele cria o `.env`, sobe o Painel, cria o primeiro usuário e, se você confirmar, acrescenta o endereço ao Caddy do rosa-franca.
   Antes de mexer no Caddy ele faz uma cópia e, se o Caddy recusar a mudança, volta o arquivo ao que era. Pode rodar de novo sem perder nada.
3. **Ligar a loja real, só leitura** (depois da aprovação da Tray e de instalar o app na loja): `./instalar.sh tray`.
   Pede `api_address`, `code` e as duas chaves, sem mostrar, e só grava se a Tray confirmar que é a loja 1317908.
   O webhook que a Tray cadastra por chamado (escopo `order`) é `https://painel.inovelabor.com.br/webhook/tray`. Ele é público: o aviso só faz o serviço consultar o pedido na Tray.
4. **Conferir** no Painel os pedidos, os produtos e o estoque.
5. **Liberar a escrita**: `./instalar.sh liberar`. A partir daí o Painel atualiza estoque e envio na loja; o que ficou na fila sai nessa hora.

`./instalar.sh estado` mostra a situação. As outras chaves (VHSYS, WhatsApp, frete) entram à mão no `.env`, seguidas de `docker compose up -d`.

## Pedidos da Tray: como entram sozinhos

- **Na hora**: o webhook avisa pedido novo, pago, enviado, cancelado ou excluído.
- **A cada 15 minutos**: o serviço confere os 100 pedidos mais novos e atualiza os que mudaram, para cobrir webhook perdido.
- **Na primeira vez**: importa todo o histórico, sem mandar WhatsApp. Pedido com mais de 24 h também não gera aviso de "pedido novo".
- Pedido sem pagamento e pedido cancelado sem pagamento aparecem em Vendas › Follow-up.
- Teste com a Tray simulada: `npm test`.

A conferir na loja real: o que a Tray responde ao consultar um pedido excluído (o serviço espera 400, 404 ou 410); se `reference` (SKU) vem nos itens do pedido e se a loja baixa o estoque na compra ou só no pagamento.

## Produtos e estoque da Tray

- **Na primeira vez**: traz o catálogo, com uma linha por variação, preço e estoque. Casa por SKU ou código de barras com o que já existe
  e não troca nome, preço B2B, mínimo nem estoque já movimentado no painel. Kits ficam de fora.
- **Depois**: a cada 15 minutos traz produto novo e preço alterado. O estoque passa a valer pelo painel.
- **Do painel para a loja**: cada movimento manda o disponível (estoque menos o reservado em pedidos abertos), para não vender de novo o que já saiu.
  Depois de ligar, ajuste estoque pelo painel: o que for digitado direto na Tray é substituído no próximo movimento do produto.

## Ligar produtos

- Tray: o serviço descobre o produto pelo SKU (`reference` na Tray = `sku` no painel) no primeiro pedido
  e guarda o `trayId`. Itens sem cadastro aparecem no aviso do WhatsApp.
- VHSYS: preencha `vhsysId` (id do produto no VHSYS) no cadastro do produto.

## Segurança

- **Captcha (Cloudflare Turnstile)**: crie o widget em dash.cloudflare.com > Turnstile > *Add widget*, com o domínio `painel.inovelabor.com.br`
  e o modo *Managed*. Depois rode `./instalar.sh captcha` na VPS e cole as duas chaves lá. Sem as duas chaves, o login funciona sem captcha.
  Para tirar: `./instalar.sh captcha desligar`. O webhook da Tray e o do WhatsApp não passam pelo captcha.
- **Código no celular**: cada pessoa liga em *sua conta > Verificação em duas etapas*. Aparelho perdido: `node src/cli.js 2fa-desligar EMAIL`.
- **Acessos**: `docker compose exec inovelabor-api node src/cli.js` mostra os comandos (criar, listar, remover, encerrar acessos).
  Senha de no mínimo 12 caracteres; trocar a senha encerra os acessos abertos.
- **Chute de senha**: em 15 minutos, trava com 8 erros da mesma conta no mesmo endereço, 30 do mesmo endereço ou 100 da mesma conta.
- **Página**: a CSP só deixa rodar os scripts da própria página (nonce) e o Turnstile. Ao incluir serviço de fora, ajuste `cspPainel` em `src/server.js`.
- **PDF**: o documento roda sem script, sem rede e sem acesso a arquivos do servidor.
- **Rede**: o Painel só divide rede com o Caddy (`inovelabor-caddy`). Ele não alcança o banco, o Redis nem a Evolution do rosa-franca; para ligar o WhatsApp é preciso abrir uma passagem só para a Evolution.
- **Container**: disco só leitura, sem privilégios, até 1 GB de memória. Só `/data` e `/tmp` aceitam escrita.

## Atualizar

```sh
cd /opt/inovelabor && git pull && cd inovelabor-api && ./instalar.sh
```
O banco fica no volume `dados` e não se perde ao atualizar.

## Orçamento B2B pelo WhatsApp

| Passo | Quem faz |
|---|---|
| Cliente clica em **Pedir orçamento** num produto da landing | landing (`docs/inovelabor-site`) |
| WhatsApp abre com `Quero um orçamento para o produto: "X" (cód. SKU)` e, se a landing for de campanha, `(campanha: nome)` | landing (`?utm_campaign=` ou `<body data-campanha>`) |
| Robô cumprimenta pelo nome do WhatsApp, pergunta quantidade (se faltar), e-mail e CNPJ (confere os dígitos) | `src/orcamento.js` |
| Monta a proposta com o **preço B2B** do produto (sem preço B2B usa o do site e marca ⚠️) e avisa quem aprova | `AVISO_APROVACAO_NUMEROS` |
| Luisa revisa em **Vendas › Propostas B2B** e clica em aprovar | painel |
| Cliente recebe no WhatsApp a mensagem formal + a **proposta comercial em PDF** (A4, papel timbrado, gerada pelo Chromium do container). Sem Chromium, vai o link `/orcamento/<código>` | `ORCAMENTO_INSTANCE` |
| Se o cliente responder, a resposta é repassada para quem aprova | robô |

Ligar: crie (ou use) uma instância da Evolution **só para orçamentos** e, no webhook dela, coloque
`https://painel.inovelabor.com.br/webhook/whatsapp/<WEBHOOK_SEGREDO>` com o evento `MESSAGES_UPSERT`.
A Evolution guarda um webhook por instância: não troque o webhook da "carol", que atende a IA da Rosa França.
Mensagens que não são pedido de orçamento ficam para o atendimento humano (o robô não responde).
