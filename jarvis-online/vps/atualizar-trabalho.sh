#!/bin/bash
# Atualiza na VPS o manual, as skills e a base de conhecimento dos agentes do Jarvis.
# Roda no Mac do Hector. A base vem da memória do Claude (cofre Obsidian) e é só leitura para os agentes.
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
VPS=root@189.12.101.52; KEY="$HOME/.ssh/noren-vps"
DEST=/opt/projetos/jarvis-agentes/trabalho
TMP="$(mktemp -d)"
mkdir -p "$TMP/conhecimento/memoria" "$TMP/conhecimento/cofre"
cp -L "$HOME/.claude/projects/-Users-oliveirvv-Documents-noren-site/memory/"*.md "$TMP/conhecimento/memoria/"
rsync -a --include='*/' --include='*.md' --exclude='Memoria sites/' --exclude='*' "$HOME/Documents/brain/brain-oliveirvv/Claude/" "$TMP/conhecimento/cofre/"
rsync -a "$AQUI/trabalho/" "$TMP/"
rsync -a --delete -e "ssh -i $KEY" "$TMP/" "$VPS:$DEST/"
ssh -i "$KEY" "$VPS" "chmod -R go-rwx $DEST"
echo "Atualizado em $DEST"
