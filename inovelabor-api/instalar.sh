#!/usr/bin/env bash
# Instala o Painel na VPS, ao lado do projeto rosa-franca. Pode rodar de novo sem perder nada.
#   ./instalar.sh          instala ou atualiza o Painel (sem ligar a loja)
#   ./instalar.sh tray     liga a loja real em modo só leitura (depois da aprovação da Tray)
#   ./instalar.sh liberar  deixa o Painel atualizar estoque e envio na loja
#   ./instalar.sh captcha  liga o Turnstile da Cloudflare no login (use "captcha desligar" para tirar)
#   ./instalar.sh estado   mostra se está tudo no ar
set -euo pipefail
cd "$(dirname "$0")"
DOMINIO="${DOMINIO:-painel.inovelabor.com.br}"
CADDY="${CADDY:-rosa-franca-caddy-1}"
REDE=inovelabor-caddy
LOJA=1317908

erro() { echo "ERRO: $*" >&2; exit 1; }
sim() { local r; read -rp "$1 [s/N] " r; [[ "$r" =~ ^[sS]$ ]]; }
ler() { sed -n "s/^$1=//p" .env | tail -1; }
# grava no .env sem passar o valor pela linha de comando (não aparece em "ps")
gravar() {
  local tmp; tmp=$(mktemp .env.XXXXXX); chmod 600 "$tmp"
  grep -v "^$1=" .env > "$tmp" || true
  printf '%s=%s\n' "$1" "$2" >> "$tmp"; mv "$tmp" .env
}
secreto() { local v; read -rsp "$2: " v; echo; v="$(printf %s "$v" | tr -d '[:space:]')"; [ -n "$v" ] || erro "$2 ficou vazio. Nada foi ligado; rode de novo."; RESP="$v"; }
no_ar() { docker compose exec -T inovelabor-api wget -qO- http://127.0.0.1:3100/saude 2>/dev/null | grep -q '"ok":true'; }
subir() {
  docker compose up -d "$@"
  for _ in $(seq 30); do no_ar && { echo "Painel respondendo."; return; }; sleep 2; done
  docker compose logs --tail 20; erro "o Painel não respondeu"
}
estado() {
  if no_ar; then echo "Painel: no ar"; else echo "Painel: parado"; fi
  if [ -n "$(ler TRAY_CONSUMER_KEY)" ]; then
    if [ "$(ler TRAY_SO_LEITURA)" = 0 ]; then echo "Loja: ligada, lendo e atualizando"; else echo "Loja: ligada, só leitura"; fi
  else echo "Loja: desligada"; fi
  if [ -n "$(ler TURNSTILE_SITE_KEY)" ] && [ -n "$(ler TURNSTILE_SECRET)" ]; then echo "Captcha no login: ligado"; else echo "Captcha no login: desligado"; fi
  docker compose logs --no-log-prefix --tail 300 2>/dev/null | grep '"tray_sync"' | tail -1 || true
}

command -v docker >/dev/null || erro "o Docker não está instalado"
docker compose version >/dev/null 2>&1 || erro "falta o docker compose"

case "${1:-instalar}" in
instalar)
  if [ ! -f .env ]; then cp .env.example .env; chmod 600 .env; echo "Criei o .env."; fi
  [ -n "$(ler WEBHOOK_SEGREDO)" ] || gravar WEBHOOK_SEGREDO "$(openssl rand -hex 16)"
  gravar PAINEL_URL "https://$DOMINIO"
  docker inspect "$CADDY" >/dev/null 2>&1 || erro "não achei o container $CADDY. Rode com CADDY=nome ./instalar.sh"
  # rede só entre o Caddy e o Painel: o Painel não enxerga os outros serviços da Rosa França
  docker network inspect "$REDE" >/dev/null 2>&1 || docker network create --internal "$REDE" >/dev/null
  docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}}{{"\n"}}{{end}}' "$CADDY" | grep -qx "$REDE" || {
    sim "Ligar o $CADDY à rede $REDE? Ele não reinicia" || erro "sem isso o endereço do Painel não abre"
    docker network connect "$REDE" "$CADDY"; echo "Para continuar assim se o Caddy for recriado, inclua a rede $REDE no compose dele."; }
  subir --build
  if sim "Criar um usuário do Painel agora?"; then
    read -rp "E-mail: " email; read -rp "Nome: " nome
    docker compose exec inovelabor-api node src/cli.js usuario "$email" "$nome"
  fi
  arq="$(docker inspect -f '{{range .Mounts}}{{if eq .Destination "/etc/caddy/Caddyfile"}}{{.Source}}{{end}}{{end}}' "$CADDY")"
  [ -n "$arq" ] || arq="$(docker inspect -f '{{range .Mounts}}{{if eq .Destination "/etc/caddy"}}{{.Source}}/Caddyfile{{end}}{{end}}' "$CADDY")"
  if [ ! -f "$arq" ]; then echo "Não achei o Caddyfile. Faça o passo 6 do README à mão."
  elif grep -qF "$DOMINIO" "$arq"; then echo "O endereço $DOMINIO já está no Caddy."
  else
    ip="$(getent ahostsv4 "$DOMINIO" | awk 'NR==1{print $1}')" || true
    if [ -z "$ip" ]; then echo "O domínio $DOMINIO ainda não existe no DNS. Crie o registro A e rode de novo."
    elif sim "Acrescentar $DOMINIO ($ip) ao Caddy, que também atende a Rosa França? Faço cópia antes"; then
      copia="$arq.antes-inovelabor-$(date +%Y%m%d%H%M%S)"; cp -p "$arq" "$copia"
      # escreve no mesmo arquivo: o container enxerga por bind mount
      printf '\n%s {\n    reverse_proxy inovelabor-api:3100\n}\n' "$DOMINIO" >> "$arq"
      if docker exec "$CADDY" caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1 \
        && docker exec "$CADDY" caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile; then echo "Pronto: https://$DOMINIO"
      else cat "$copia" > "$arq"; erro "o Caddy recusou a mudança. Voltei o arquivo ao que era; a Rosa França não foi afetada."; fi
    fi
  fi
  estado ;;
tray)
  [ -f .env ] || erro "rode ./instalar.sh primeiro"
  echo "Loja REAL ($LOJA), só leitura. Use o code e o api_address gerados ao instalar o app nela, não os da loja de testes."
  read -rp "api_address da loja real: " api; api="${api%/}"
  [[ "$api" =~ ^https://[A-Za-z0-9.-]+/web_api$ ]] || erro "o api_address precisa começar com https:// e terminar em /web_api"
  secreto _ "code"; code="$RESP"; secreto _ "Consumer Key"; chave="$RESP"; secreto _ "Consumer Secret"; segredo="$RESP"
  # confere a loja antes de gravar: as chaves entram por variável de ambiente e não ficam no histórico
  loja="$(A="$api" C="$code" K="$chave" S="$segredo" docker compose exec -T -e A -e C -e K -e S inovelabor-api node -e '
    fetch(process.env.A+"/auth",{method:"POST",body:new URLSearchParams({consumer_key:process.env.K,consumer_secret:process.env.S,code:process.env.C})})
      .then(r=>r.json()).then(j=>console.log(j.access_token?j.store_id:"recusado")).catch(()=>console.log("sem resposta"))')"
  [ "$loja" = "$LOJA" ] || erro "a Tray respondeu \"$loja\", e não a loja $LOJA. Não gravei nada."
  gravar TRAY_SO_LEITURA 1; gravar TRAY_STORE_ID "$LOJA"; gravar TRAY_API_ADDRESS "$api"
  gravar TRAY_CODE "$code"; gravar TRAY_CONSUMER_KEY "$chave"; gravar TRAY_CONSUMER_SECRET "$segredo"
  subir; echo "Loja ligada em só leitura. A primeira importação leva alguns minutos."
  echo "Para pedir o webhook à Tray: https://$DOMINIO/webhook/tray" ;;
liberar)
  [ -n "$(ler TRAY_CONSUMER_KEY)" ] || erro "a loja ainda não está ligada"
  sim "Já conferiu o estoque no Painel? A partir de agora ele muda o estoque do site" || exit 0
  gravar TRAY_SO_LEITURA 0; subir; estado ;;
captcha)
  [ -f .env ] || erro "rode ./instalar.sh primeiro"
  if [ "${2:-}" = desligar ]; then gravar TURNSTILE_SITE_KEY ""; gravar TURNSTILE_SECRET ""; subir; estado; exit 0; fi
  echo "Chaves do widget do Turnstile (Cloudflare > Turnstile), criado para o domínio $DOMINIO."
  read -rp "Site key (chave do site, pública): " site; site="$(printf %s "$site" | tr -d '[:space:]')"
  [[ "$site" =~ ^[A-Za-z0-9_-]{10,100}$ ]] || erro "a site key não parece válida. Não gravei nada."
  secreto _ "Secret key (chave secreta)"; segredo="$RESP"
  [ "$site" != "$segredo" ] || erro "você colou a mesma chave duas vezes. Não gravei nada."
  # pergunta à Cloudflare se a secret existe antes de gravar: chave errada trancaria o login
  resp="$(S="$segredo" docker compose exec -T -e S inovelabor-api node -e '
    fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:new URLSearchParams({secret:process.env.S,response:"teste"})})
      .then(r=>r.json()).then(j=>console.log((j["error-codes"]||[]).join(","))).catch(()=>console.log("sem resposta"))')"
  [ "$resp" = "invalid-input-response" ] || erro "a Cloudflare não reconheceu a secret key ($resp). Não gravei nada."
  gravar TURNSTILE_SITE_KEY "$site"; gravar TURNSTILE_SECRET "$segredo"
  subir; estado
  echo "Abra https://$DOMINIO e entre. Se algo der errado: ./instalar.sh captcha desligar" ;;
estado) [ -f .env ] || erro "ainda não instalado"; estado ;;
*) erro "use: ./instalar.sh [tray|liberar|captcha|estado]" ;;
esac
