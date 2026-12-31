#!/usr/bin/env python3
"""Troca a prévia (docs/inovelabor-blog no github.io) por páginas que mandam
para https://blog.inovelabor.com.br, com canonical e noindex, para o Google
não indexar duas cópias do blog. Rodar só depois que o domínio estiver no ar."""
import shutil
from pathlib import Path

DESTINO = "https://blog.inovelabor.com.br"
PREVIA = Path(__file__).resolve().parent.parent / "docs" / "inovelabor-blog"

caminhos = sorted(p.parent.relative_to(PREVIA).as_posix() for p in PREVIA.rglob("index.html"))
shutil.rmtree(PREVIA)
for c in caminhos:
    url = DESTINO + "/" + ("" if c == "." else c + "/")
    pasta = PREVIA if c == "." else PREVIA / c
    pasta.mkdir(parents=True, exist_ok=True)
    (pasta / "index.html").write_text(f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<title>Blog InoveLabor mudou de endereço</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="{url}">
<meta http-equiv="refresh" content="0; url={url}">
<script>location.replace({url!r} + location.hash)</script>
</head><body><p>O blog mudou para <a href="{url}">{url}</a>.</p></body></html>
""", encoding="utf-8")
(PREVIA / "robots.txt").write_text("User-agent: *\nAllow: /\n")
print(len(caminhos), "páginas de redirecionamento ->", DESTINO)
