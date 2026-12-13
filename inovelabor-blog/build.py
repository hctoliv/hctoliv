#!/usr/bin/env python3
"""Gera o blog estático da InoveLabor.

Uso:  python3 inovelabor-blog/build.py   (ou BLOG_BASE=<url> python3 ...)
Lê    inovelabor-blog/artigos/*.md (front matter YAML + Markdown)
Grava docs/inovelabor-blog/ (index, uma pasta por artigo, sitemap, robots, CNAME).
Requer: pip install markdown pyyaml
"""
import datetime as dt
import html
import json
import re
import shutil
from pathlib import Path

import markdown
import yaml

AQUI = Path(__file__).resolve().parent
SAIDA = AQUI.parent / "docs" / "inovelabor-blog"
import os
# Endereço final do blog. Para a prévia no GitHub Pages: BLOG_BASE=https://hctoliv.github.io/hctoliv/inovelabor-blog
DOMINIO = os.environ.get("BLOG_BASE", "https://blog.inovelabor.com.br").rstrip("/")
LOJA = "https://www.inovelabor.com.br"
WHATS = "https://wa.me/551127912239"
CATEGORIAS = ["Guias de compra", "Como fazer", "Análises por setor", "Ensino", "Segurança no laboratório"]
MESES = "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split()


def slugify(txt):
    import unicodedata
    t = unicodedata.normalize("NFKD", txt).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def data_br(d):
    return f"{d.day} de {MESES[d.month - 1]} de {d.year}"


PRODUTOS = json.loads((AQUI / "produtos.json").read_text(encoding="utf-8"))
SITE_ORIGEM = AQUI.parent / "docs" / "inovelabor-site"


def utm(url, campanha, meio="artigo"):
    return f"{url}?utm_source=blog&amp;utm_medium={meio}&amp;utm_campaign={campanha}"


def ler_artigos():
    artigos = []
    for f in sorted((AQUI / "artigos").glob("*.md")):
        bruto = f.read_text(encoding="utf-8")
        _, fm, corpo = bruto.split("---", 2)
        meta = yaml.safe_load(fm)
        corpo = corpo.strip()
        m = re.match(r"#\s+(.+)\n", corpo)
        titulo = m.group(1).strip()
        corpo = corpo[m.end():].strip()
        slug = meta["url"].rstrip("/").split("/")[-1]
        d = dt.datetime.strptime(str(meta["publicacao"]), "%d/%m/%Y").date()
        # FAQ: pares "**Pergunta?** Resposta." na seção "Perguntas frequentes"
        faq = []
        if "## Perguntas frequentes" in corpo:
            trecho = corpo.split("## Perguntas frequentes", 1)[1]
            for q, a in re.findall(r"\*\*(.+?\?)\*\*\s+(.+)", trecho):
                faq.append((q.strip(), re.sub(r"\[(.+?)\]\(.+?\)", r"\1", a.strip())))
        palavras = len(re.findall(r"\w+", corpo))
        prods = [PRODUTOS[u] for u in meta.get("produtos", []) if u in PRODUTOS]
        faltando = [u for u in meta.get("produtos", []) if u not in PRODUTOS]
        if faltando:
            print("AVISO: produtos fora do catálogo:", faltando)
        capa = ("assets/" + prods[0]["imagem"].split("assets/", 1)[1]) if prods else None
        artigos.append(dict(meta=meta, titulo=titulo, corpo=corpo, slug=slug, data=d, faq=faq, prods=prods, capa=capa,
                            minutos=max(2, round(palavras / 200)), resumo=meta["descricao"]))
    artigos.sort(key=lambda a: a["data"], reverse=True)
    return artigos


def md_html(corpo):
    h = markdown.markdown(corpo, extensions=["tables", "sane_lists"])
    # tabelas roláveis no celular
    h = h.replace("<table>", '<div class="tabela"><table>').replace("</table>", "</table></div>")
    # links externos (loja, WhatsApp) abrem em nova aba
    h = re.sub(r'<a href="(https?://[^"]+)"', r'<a href="\1" target="_blank" rel="noopener"', h)
    # caixa de produtos
    h = re.sub(r"<h2>(Produtos usados neste guia)</h2>\s*<ul>(.*?)</ul>",
               r'<aside class="produtos"><h2>\1</h2><ul>\2</ul></aside>', h, flags=re.S)
    h = re.sub(r"<h2>", lambda m: "<h2>", h)
    return h


def cartoes_produtos(prods, campanha):
    itens = "".join(
        f'<li><a href="{utm(p["url"], campanha)}" target="_blank" rel="noopener">'
        f'<img src="../assets/{p["imagem"].split("assets/", 1)[1]}" alt="" width="160" height="160" loading="lazy">'
        f'<span class="marca">{html.escape(p.get("marca") or "InoveLabor")}</span>'
        f'<span class="nome">{html.escape(p["nome"])}</span><span class="ver">Ver na loja →</span></a></li>'
        for p in prods)
    return f'<ul class="vitrine">{itens}</ul>'


def sumario(h):
    itens = re.findall(r'<h2 id="([^"]+)">(.+?)</h2>', h)
    itens = [(i, t) for i, t in itens if "Produtos usados" not in t]
    if len(itens) < 3:
        return h
    lis = "".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in itens)
    caixa = f'<nav class="sumario" aria-label="Neste guia"><p>Neste guia</p><ol>{lis}</ol></nav>'
    return h.replace('<h2 id=', caixa + '<h2 id=', 1)


def ids_titulos(h):
    vistos = set()
    def troca(m):
        s = slugify(re.sub("<.+?>", "", m.group(1)))
        while s in vistos:
            s += "-2"
        vistos.add(s)
        return f'<h2 id="{s}">{m.group(1)}</h2>'
    return re.sub(r"<h2>(.+?)</h2>", troca, h)


ICONE_WHATS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M8.8 8.5c.3 2.6 2.1 4.5 4.6 5.4l1.3-1.3 2 1-.4 1.6c-3.8.2-7.6-3.4-7.6-7.3l1.6-.4 1 2z"/></svg>'


def pagina(titulo, descricao, canonical, corpo, raiz, jsonld, tipo="website", imagem=None):
    blocos_ld = "\n".join(
        f'<script type="application/ld+json">{json.dumps(j, ensure_ascii=False)}</script>' for j in jsonld)
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(titulo)}</title>
<meta name="description" content="{html.escape(descricao)}">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="{tipo}">
<meta property="og:title" content="{html.escape(titulo)}">
<meta property="og:description" content="{html.escape(descricao)}">
<meta property="og:url" content="{canonical}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Blog InoveLabor">
<meta property="og:image" content="{imagem or DOMINIO + "/assets/logo.png"}">
<meta name="theme-color" content="#003F3C">
<link rel="icon" href="{raiz}assets/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="{raiz}assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{raiz}assets/blog.css">
{blocos_ld}
</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <div class="wrap topo-barra">
    <a class="logo" href="{raiz}"><img src="{raiz}assets/logo.png" alt="InoveLabor" width="130" height="56"><span>Blog</span></a>
    <nav class="menu" aria-label="Principal">
      <a href="{raiz}">Artigos</a>
      <a href="{LOJA}/?utm_source=blog&amp;utm_medium=menu" target="_blank" rel="noopener">Loja</a>
      <a class="btn btn-menta" href="{WHATS}" target="_blank" rel="noopener">{ICONE_WHATS}<span>Cotar no WhatsApp</span></a>
    </nav>
  </div>
</header>
<main id="conteudo">
{corpo}
</main>
<footer class="rodape">
  <div class="wrap rodape-grid">
    <div>
      <img src="{raiz}assets/logo-escuro.png" alt="InoveLabor" width="130" height="56">
      <p>Materiais para laboratório, da vidraria ao equipamento. Envio para todo o Brasil.</p>
    </div>
    <div>
      <h2>Fale com a gente</h2>
      <p><a href="{WHATS}" target="_blank" rel="noopener">WhatsApp (11) 2791-2239</a><br>
      <a href="mailto:vendas@inovelabor.com.br">vendas@inovelabor.com.br</a><br>
      <a href="https://www.instagram.com/inovelabor/" target="_blank" rel="noopener">@inovelabor</a></p>
    </div>
    <div>
      <h2>Na loja</h2>
      <p>5% de desconto no Pix<br>Até 3x sem juros no cartão<br>Frete grátis na cidade de São Paulo acima de R$ 499</p>
    </div>
  </div>
  <p class="wrap copy">© {dt.date.today().year} InoveLabor · <a href="{LOJA}" target="_blank" rel="noopener">inovelabor.com.br</a></p>
</footer>
</body>
</html>
"""


def cartao(a, raiz):
    img = f'<img src="{raiz}{a["capa"]}" alt="" width="120" height="120" loading="lazy">' if a["capa"] else ""
    return f"""<article class="cartao" data-cat="{slugify(a['meta']['categoria'])}">
  <a href="{raiz}{a['slug']}/">
    {img}
    <p class="tag">{html.escape(a['meta']['categoria'])}</p>
    <h3>{html.escape(a['titulo'])}</h3>
    <p>{html.escape(a['resumo'])}</p>
    <p class="meta"><time datetime="{a['data'].isoformat()}">{data_br(a['data'])}</time> · {a['minutos']} min de leitura</p>
  </a>
</article>"""


def gerar():
    artigos = ler_artigos()
    if SAIDA.exists():
        shutil.rmtree(SAIDA)
    shutil.copytree(AQUI / "static", SAIDA)
    (SAIDA / ".nojekyll").write_text("")
    (SAIDA / "assets" / "produtos").mkdir(parents=True, exist_ok=True)
    for a in artigos:
        for p in a["prods"]:
            rel = p["imagem"]
            shutil.copy(SITE_ORIGEM / rel, SAIDA / "assets" / "produtos" / Path(rel).name)
    (SAIDA / "CNAME").write_text("blog.inovelabor.com.br\n")

    org = {"@type": "Organization", "name": "InoveLabor", "url": LOJA,
           "logo": f"{DOMINIO}/assets/logo.png",
           "contactPoint": {"@type": "ContactPoint", "telephone": "+55-11-2791-2239", "contactType": "sales",
                            "areaServed": "BR", "availableLanguage": "Portuguese"}}

    for a in artigos:
        url = f"{DOMINIO}/{a['slug']}/"
        corpo_html = sumario(ids_titulos(md_html(a["corpo"])))
        if a["prods"]:
            corpo_html = re.sub(r'(<aside class="produtos"><h2[^>]*>.*?</h2>)<ul>.*?</ul>',
                                lambda m: m.group(1) + cartoes_produtos(a["prods"], a["slug"]), corpo_html, flags=re.S)
        outros = [o for o in artigos if o is not a][:3]
        relacionados = ""
        if outros:
            relacionados = ('<section class="wrap relacionados"><h2>Leia também</h2><div class="grade">'
                            + "".join(cartao(o, "../") for o in outros) + "</div></section>")
        conteudo = f"""<article class="artigo">
  <header class="artigo-capa">
    <div class="wrap artigo-topo">
      <div>
        <nav class="trilha" aria-label="Você está em"><a href="../">Blog</a> <span>/</span> {html.escape(a['meta']['categoria'])}</nav>
        <p class="tag">{html.escape(a['meta']['categoria'])}</p>
        <h1>{html.escape(a['titulo'])}</h1>
        <p class="meta">Por {html.escape(a['meta'].get('autor', 'Equipe InoveLabor'))} · <time datetime="{a['data'].isoformat()}">{data_br(a['data'])}</time> · {a['minutos']} min de leitura</p>
      </div>
      {f'<img class="capa-img" src="../{a["capa"]}" alt="" width="320" height="320">' if a["capa"] else ''}
    </div>
  </header>
  <div class="wrap texto">
{corpo_html}
    <aside class="cta">
      <h2>Monte sua lista e receba a cotação</h2>
      <p>Mande os itens do seu laboratório pelo WhatsApp. Um vendedor especializado responde com preço, prazo e alternativas.</p>
      <a class="btn btn-menta" href="{WHATS}" target="_blank" rel="noopener">{ICONE_WHATS}<span>Cotar no WhatsApp</span></a>
      <a class="btn btn-linha" href="{LOJA}/?utm_source=blog&amp;utm_medium=artigo&amp;utm_campaign={a['slug']}" target="_blank" rel="noopener">Ver a loja</a>
    </aside>
  </div>
</article>
{relacionados}"""
        ld = [
            {"@context": "https://schema.org", "@type": "BlogPosting", "headline": a["titulo"],
             "description": a["resumo"], "datePublished": a["data"].isoformat(),
             "dateModified": a["data"].isoformat(), "inLanguage": "pt-BR",
             "mainEntityOfPage": url, "author": {"@type": "Organization", "name": "InoveLabor", "url": LOJA},
             "publisher": org, "image": f"{DOMINIO}/{a['capa']}" if a["capa"] else f"{DOMINIO}/assets/logo.png",
             "keywords": a["meta"]["termo_principal"], "articleSection": a["meta"]["categoria"]},
            {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Blog", "item": f"{DOMINIO}/"},
                {"@type": "ListItem", "position": 2, "name": a["titulo"], "item": url}]},
        ]
        if a["faq"]:
            ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}}
                for q, r in a["faq"]]})
        pasta = SAIDA / a["slug"]
        pasta.mkdir(parents=True)
        (pasta / "index.html").write_text(
            pagina(a["meta"]["titulo_seo"], a["resumo"], url, conteudo, "../", ld, "article",
                   f"{DOMINIO}/{a['capa']}" if a["capa"] else None), encoding="utf-8")

    filtros = '<li><button type="button" data-filtro="" aria-pressed="true">Todos <b>' + str(len(artigos)) + '</b></button></li>' + "".join(
        f'<li><button type="button" data-filtro="{slugify(c)}" aria-pressed="false">{html.escape(c)} <b>{sum(1 for a in artigos if a["meta"]["categoria"] == c)}</b></button></li>'
        for c in CATEGORIAS if any(a["meta"]["categoria"] == c for a in artigos))
    destaque, resto = artigos[0], artigos[1:]
    home = f"""<section class="capa">
  <div class="wrap">
    <p class="etiqueta">Blog InoveLabor</p>
    <h1>Guias práticos para quem trabalha no laboratório</h1>
    <p class="sub">Como escolher, usar e cuidar de vidrarias, equipamentos e reagentes. Respostas diretas, com o produto certo ao lado.</p>
    <ul class="categorias" aria-label="Categorias">{filtros}</ul>
  </div>
</section>
<section class="wrap lista">
  <article class="cartao destaque" data-cat="{slugify(destaque['meta']['categoria'])}">
    <a href="{destaque['slug']}/">
      {f'<img src="{destaque["capa"]}" alt="" width="260" height="260">' if destaque["capa"] else ''}
      <p class="tag">{html.escape(destaque['meta']['categoria'])}</p>
      <h2>{html.escape(destaque['titulo'])}</h2>
      <p>{html.escape(destaque['resumo'])}</p>
      <p class="meta"><time datetime="{destaque['data'].isoformat()}">{data_br(destaque['data'])}</time> · {destaque['minutos']} min de leitura</p>
    </a>
  </article>
  <div class="grade">{''.join(cartao(a, '') for a in resto)}</div>
</section>
<script>
document.querySelectorAll('[data-filtro]').forEach(function (b) {{
  b.addEventListener('click', function () {{
    var f = b.dataset.filtro;
    document.querySelectorAll('[data-filtro]').forEach(function (x) {{ x.setAttribute('aria-pressed', x === b); }});
    document.querySelectorAll('.lista .cartao').forEach(function (c) {{ c.hidden = f && c.dataset.cat !== f; }});
  }});
}});
</script>"""
    ld_home = [{"@context": "https://schema.org", "@type": "Blog", "name": "Blog InoveLabor",
                "url": f"{DOMINIO}/", "inLanguage": "pt-BR", "publisher": org,
                "blogPost": [{"@type": "BlogPosting", "headline": a["titulo"], "url": f"{DOMINIO}/{a['slug']}/",
                              "datePublished": a["data"].isoformat()} for a in artigos]}]
    (SAIDA / "index.html").write_text(
        pagina("Blog InoveLabor: guias práticos para o laboratório",
               "Guias para escolher, usar e cuidar de vidrarias, equipamentos e reagentes de laboratório. Conteúdo da InoveLabor.",
               f"{DOMINIO}/", home, "", ld_home), encoding="utf-8")

    hoje = dt.date.today().isoformat()
    urls = [f"<url><loc>{DOMINIO}/</loc><lastmod>{hoje}</lastmod></url>"] + [
        f"<url><loc>{DOMINIO}/{a['slug']}/</loc><lastmod>{a['data'].isoformat()}</lastmod></url>" for a in artigos]
    (SAIDA / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(urls) + "\n</urlset>\n", encoding="utf-8")
    (SAIDA / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {DOMINIO}/sitemap.xml\n")
    print(f"{len(artigos)} artigos -> {SAIDA}")


if __name__ == "__main__":
    gerar()
