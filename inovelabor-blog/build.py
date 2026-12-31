#!/usr/bin/env python3
"""Gera o blog estático da InoveLabor.

Uso:  python3 inovelabor-blog/build.py                       (domínio final)
      BLOG_BASE=https://hctoliv.github.io/hctoliv/inovelabor-blog python3 inovelabor-blog/build.py
Lê    inovelabor-blog/artigos/*.md (front matter YAML + Markdown)
Grava docs/inovelabor-blog/: home, páginas de trilha, um diretório por artigo,
      busca.json, feed.xml, sitemap, robots, CNAME.
Requer: pip install markdown pyyaml
"""
import datetime as dt
import html
import json
import os
import re
import shutil
import unicodedata
from pathlib import Path

import markdown
import yaml

AQUI = Path(__file__).resolve().parent
SAIDA = Path(os.environ["BLOG_SAIDA"]) if os.environ.get("BLOG_SAIDA") else AQUI.parent / "docs" / "inovelabor-blog"
SITE_ORIGEM = AQUI.parent / "docs" / "inovelabor-site"
DOMINIO = os.environ.get("BLOG_BASE", "https://blog.inovelabor.com.br").rstrip("/")
PREVIA = "github.io" in DOMINIO
HOJE_SP = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(hours=3)).date()
LOJA = "https://www.inovelabor.com.br"
WHATS = "https://wa.me/551127912239"
MESES = "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split()
MESES_CURTO = "jan fev mar abr mai jun jul ago set out nov dez".split()

# Trilhas: cada uma vira um "elemento" da tabela periódica da InoveLabor
TRILHAS = [
    {"nome": "Guias de compra", "sim": "Gc", "n": 1, "cor": "menta",
     "desc": "Qual escolher: comparativos de membranas, ponteiras, balanças e equipamentos."},
    {"nome": "Como fazer", "sim": "Cf", "n": 2, "cor": "verde",
     "desc": "Procedimentos passo a passo: calibração, titulação, centrifugação e rotina."},
    {"nome": "Análises por setor", "sim": "As", "n": 3, "cor": "petroleo",
     "desc": "Alimentos, água, bebidas e agro: o que medir e com o quê."},
    {"nome": "Ensino", "sim": "En", "n": 4, "cor": "porcelana",
     "desc": "Laboratório escolar e universitário: listas, vidrarias e aulas práticas."},
    {"nome": "Segurança no laboratório", "sim": "Sg", "n": 5, "cor": "preto",
     "desc": "EPIs, lava-olhos, armazenamento e o que fazer em um acidente."},
]
TRILHA = {t["nome"]: t for t in TRILHAS}

PRODUTOS = json.loads((AQUI / "produtos.json").read_text(encoding="utf-8"))

ICONES = {
    "whats": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M8.8 8.5c.3 2.6 2.1 4.5 4.6 5.4l1.3-1.3 2 1-.4 1.6c-3.8.2-7.6-3.4-7.6-7.3l1.6-.4 1 2z"/></svg>',
    "busca": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    "seta": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    "link": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    "linkedin": '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>',
    "relogio": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
}


def slugify(txt):
    t = unicodedata.normalize("NFKD", txt).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def data_br(d):
    return f"{d.day} de {MESES[d.month - 1]} de {d.year}"


def e(t):
    return html.escape(str(t))


def utm(url, campanha, meio="artigo"):
    return f"{url}?utm_source=blog&amp;utm_medium={meio}&amp;utm_campaign={campanha}"


def img_prod(p):
    return "assets/produtos/" + Path(p["imagem"]).name


# ---------------------------------------------------------------- leitura
def ler_artigos():
    artigos = []
    for f in sorted((AQUI / "artigos").glob("*.md")):
        _, fm, corpo = f.read_text(encoding="utf-8").split("---", 2)
        meta = yaml.safe_load(fm)
        corpo = corpo.strip()
        m = re.match(r"#\s+(.+)\n", corpo)
        titulo, corpo = m.group(1).strip(), corpo[m.end():].strip()
        # o primeiro parágrafo vira a "resposta rápida"
        partes = corpo.split("\n\n", 1)
        resposta, corpo = partes[0], (partes[1] if len(partes) > 1 else "")
        slug = meta["url"].rstrip("/").split("/")[-1]
        d = dt.datetime.strptime(str(meta["publicacao"]), "%d/%m/%Y").date()
        if os.environ.get("BLOG_SO_PUBLICADOS") and d > HOJE_SP:
            continue  # artigo agendado: entra no ar na data dele
        faq = []
        if "## Perguntas frequentes" in corpo:
            corpo, trecho = corpo.split("## Perguntas frequentes", 1)
            for q, a in re.findall(r"\*\*(.+?\?)\*\*\s+(.+)", trecho):
                faq.append((q.strip(), a.strip()))
        prods = [PRODUTOS[u] for u in meta.get("produtos", []) if u in PRODUTOS]
        for u in meta.get("produtos", []):
            if u not in PRODUTOS:
                print("AVISO: produto fora do catálogo:", u)
        palavras = len(re.findall(r"\w+", resposta + corpo + " ".join(q + a for q, a in faq)))
        artigos.append(dict(
            meta=meta, titulo=titulo, resposta=resposta, corpo=corpo, slug=slug, data=d, faq=faq,
            prods=prods, capa=img_prod(prods[0]) if prods else None, trilha=TRILHA[meta["categoria"]],
            minutos=max(2, round(palavras / 200)), resumo=meta["descricao"]))
    artigos.sort(key=lambda a: a["data"], reverse=True)
    return artigos


# ---------------------------------------------------------------- markdown
def md(txt):
    h = markdown.markdown(txt, extensions=["tables", "sane_lists"])
    h = h.replace("<table>", '<div class="tabela"><table>').replace("</table>", "</table></div>")
    h = re.sub(r'<a href="(https?://[^"]+)"', r'<a href="\1" target="_blank" rel="noopener"', h)
    h = re.sub(r"<li>\[ \] ", '<li class="check">', h)
    h = re.sub(r"<p>(RCF = .+?)</p>", r'<p class="formula">\1</p>', h)
    return h


def corpo_artigo(a):
    h = md(a["corpo"])
    toc = []

    def troca(m):
        txt = re.sub("<.+?>", "", m.group(1))
        s = slugify(txt)
        toc.append((s, txt))
        return f'<h2 id="{s}">{m.group(1)}</h2>'
    h = re.sub(r"<h2>(.+?)</h2>", troca, h)
    # vitrine de produtos no lugar da lista de links
    if a["prods"]:
        vitrine = "".join(
            f'<li><a href="{utm(p["url"], a["slug"])}" target="_blank" rel="noopener">'
            f'<span class="vit-img"><img src="../{img_prod(p)}" alt="" width="200" height="200" loading="lazy"></span>'
            f'<span class="marca">{e(p.get("marca") or "InoveLabor")}</span>'
            f'<span class="nome">{e(p["nome"])}</span><span class="ver">Ver na loja {ICONES["seta"]}</span></a></li>'
            for p in a["prods"])
        h = re.sub(r'<h2 id="([^"]+)">(Produtos usados neste guia)</h2>\s*<ul>.*?</ul>',
                   lambda m: f'<section class="produtos" id="{m.group(1)}"><div class="produtos-topo"><h2>{m.group(2)}</h2>'
                             f'<a href="{utm(LOJA + "/", a["slug"])}" target="_blank" rel="noopener">Ver a loja toda</a></div>'
                             f'<ul class="vitrine">{vitrine}</ul></section>', h, flags=re.S)
    # chamada de WhatsApp em destaque
    h = re.sub(r'<p><strong>([^<]+?)</strong>([^<]*?<a [^>]*wa\.me[^>]*>.*?</a>.*?)</p>',
               lambda m: f'<div class="nota-whats">{ICONES["whats"]}<p><strong>{m.group(1)}</strong>{m.group(2)}</p></div>', h)
    if a["faq"]:
        toc.append(("perguntas-frequentes", "Perguntas frequentes"))
        itens = "".join(f"<details><summary>{e(q)}</summary>{md(r)}</details>" for q, r in a["faq"])
        h += f'<section class="faq" id="perguntas-frequentes"><h2>Perguntas frequentes</h2>{itens}</section>'
    return h, toc


# ---------------------------------------------------------------- blocos
def elemento(t, tam=""):
    return (f'<span class="el el-{t["cor"]} {tam}" aria-hidden="true"><i>{t["n"]}</i>'
            f'<b>{t["sim"]}</b><small>{e(t["nome"].split()[0])}</small></span>')


def cartao(a, raiz, grande=False):
    t = a["trilha"]
    img = f'<span class="c-img"><img src="{raiz}{a["capa"]}" alt="" width="240" height="240" loading="lazy"></span>' if a["capa"] else ""
    h = "h2" if grande else "h3"
    return f"""<article class="cartao{' cartao-grande' if grande else ''}" data-trilha="{slugify(t['nome'])}">
  <a href="{raiz}{a['slug']}/">
    {img}
    <span class="c-txt">
      <span class="tag tag-{t['cor']}">{t['sim']} · {e(t['nome'])}</span>
      <{h}>{e(a['titulo'])}</{h}>
      <span class="c-resumo">{e(a['resumo'])}</span>
      <span class="c-meta"><time datetime="{a['data'].isoformat()}">{a['data'].day} {MESES_CURTO[a['data'].month - 1]} {a['data'].year}</time> · {a['minutos']} min de leitura</span>
    </span>
  </a>
</article>"""


def faixa_newsletter():
    msg = "Quero receber os guias técnicos do blog da InoveLabor".replace(" ", "%20")
    return f"""<section class="news">
  <div class="wrap news-grid">
    <div>
      <p class="etiqueta">Um guia por semana</p>
      <h2>Receba os próximos guias no seu WhatsApp</h2>
      <p>Toda terça sai um guia novo. Mande uma mensagem e entre na lista. Sem spam, e você sai quando quiser.</p>
    </div>
    <a class="btn btn-menta btn-grande" href="{WHATS}?text={msg}" target="_blank" rel="noopener">{ICONES['whats']}<span>Quero receber</span></a>
  </div>
</section>"""


def pagina(titulo, descricao, canonical, corpo, raiz, jsonld, tipo="website", imagem=None, classe=""):
    ld = "\n".join(f'<script type="application/ld+json">{json.dumps(j, ensure_ascii=False)}</script>' for j in jsonld)
    aviso = ('<div class="previa">Prévia do blog: guias programados de janeiro a março de 2027. Endereço final: blog.inovelabor.com.br</div>'
             if PREVIA else "")
    trilhas_menu = "".join(f'<a href="{raiz}trilha/{slugify(t["nome"])}/">{elemento(t, "el-mini")}<span>{e(t["nome"])}</span></a>' for t in TRILHAS)
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titulo)}</title>
<meta name="description" content="{e(descricao)}">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="{tipo}">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(descricao)}">
<meta property="og:url" content="{canonical}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Blog InoveLabor">
<meta property="og:image" content="{imagem or DOMINIO + '/assets/logo.png'}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#003F3C">
<link rel="icon" href="{raiz}assets/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="{raiz}assets/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="Blog InoveLabor" href="{DOMINIO}/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{raiz}assets/blog.css">
<script>document.documentElement.classList.add("js");</script>
{ld}
</head>
<body class="{classe}" data-raiz="{raiz}">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
{aviso}
<header class="topo">
  <div class="wrap topo-barra">
    <a class="logo" href="{raiz}"><img src="{raiz}assets/logo.png" alt="InoveLabor" width="130" height="56"><span>Blog</span></a>
    <nav class="menu" aria-label="Principal">
      <div class="menu-drop">
        <button type="button" class="menu-link" aria-expanded="false">Trilhas <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
        <div class="drop">{trilhas_menu}</div>
      </div>
      <a class="menu-link" href="{raiz}#guias">Todos os guias</a>
      <a class="menu-link" href="{utm(LOJA + '/', 'menu', 'menu')}" target="_blank" rel="noopener">Loja</a>
      <button type="button" class="btn-busca" data-abrir-busca aria-label="Buscar no blog">{ICONES['busca']}</button>
      <a class="btn btn-menta btn-topo" href="{WHATS}" target="_blank" rel="noopener">{ICONES['whats']}<span>Cotar no WhatsApp</span></a>
    </nav>
  </div>
</header>
<div class="busca-modal" hidden>
  <div class="busca-caixa" role="dialog" aria-modal="true" aria-label="Buscar no blog">
    <label class="busca-campo">{ICONES['busca']}<input type="search" placeholder="Buscar: pHmetro, filtro, centrífuga..." data-busca-input></label>
    <ul class="busca-res" data-busca-res></ul>
    <p class="busca-dica">Esc para fechar</p>
  </div>
</div>
<main id="conteudo">
{corpo}
</main>
<footer class="rodape">
  <div class="wrap rodape-grid">
    <div>
      <img src="{raiz}assets/logo-escuro.png" alt="InoveLabor" width="140" height="60">
      <p>Materiais para laboratório, da vidraria ao equipamento. Envio para todo o Brasil.</p>
    </div>
    <div>
      <h2>Trilhas</h2>
      <ul>{''.join(f'<li><a href="{raiz}trilha/{slugify(t["nome"])}/">{e(t["nome"])}</a></li>' for t in TRILHAS)}</ul>
    </div>
    <div>
      <h2>Fale com a gente</h2>
      <ul><li><a href="{WHATS}" target="_blank" rel="noopener">WhatsApp (11) 2791-2239</a></li>
      <li><a href="mailto:vendas@inovelabor.com.br">vendas@inovelabor.com.br</a></li>
      <li><a href="https://www.instagram.com/inovelabor/" target="_blank" rel="noopener">Instagram @inovelabor</a></li></ul>
    </div>
    <div>
      <h2>Na loja</h2>
      <ul><li>5% de desconto no Pix</li><li>Até 3x sem juros no cartão</li><li>Frete grátis na cidade de São Paulo acima de R$ 499</li></ul>
    </div>
  </div>
  <p class="wrap copy">© {dt.date.today().year} InoveLabor · <a href="{LOJA}" target="_blank" rel="noopener">inovelabor.com.br</a> · <a href="{raiz}feed.xml">RSS</a></p>
</footer>
<script src="{raiz}assets/blog.js" defer></script>
</body>
</html>
"""


ORG = {"@type": "Organization", "name": "InoveLabor", "url": LOJA, "logo": f"{DOMINIO}/assets/logo.png",
       "contactPoint": {"@type": "ContactPoint", "telephone": "+55-11-2791-2239", "contactType": "sales",
                        "areaServed": "BR", "availableLanguage": "Portuguese"}}


# ---------------------------------------------------------------- páginas
def gerar_artigo(a, artigos):
    url = f"{DOMINIO}/{a['slug']}/"
    t = a["trilha"]
    corpo, toc = corpo_artigo(a)
    mesma = [o for o in artigos if o is not a and o["trilha"] is t]
    outros = (mesma + [o for o in artigos if o is not a and o not in mesma])[:3]
    toc_html = "".join(f'<li><a href="#{s}">{e(x)}</a></li>' for s, x in toc)
    share_txt = f"{a['titulo']} {url}".replace(" ", "%20")
    capa = (f'<div class="art-capa"><img src="../{a["capa"]}" alt="" width="420" height="420"></div>' if a["capa"] else "")
    html_corpo = f"""<div class="progresso" aria-hidden="true"><span></span></div>
<article class="artigo">
  <header class="art-topo trilha-{t['cor']}">
    <div class="wrap art-topo-grid">
      <div class="art-titulo">
        <nav class="trilha-nav" aria-label="Você está em"><a href="../">Blog</a><span>/</span><a href="../trilha/{slugify(t['nome'])}/">{e(t['nome'])}</a></nav>
        <div class="art-el">{elemento(t)}<span class="tag tag-{t['cor']}">{e(t['nome'])}</span></div>
        <h1>{e(a['titulo'])}</h1>
        <p class="art-meta">Por {e(a['meta'].get('autor', 'Equipe InoveLabor'))} <span>·</span> <time datetime="{a['data'].isoformat()}">{data_br(a['data'])}</time> <span>·</span> {ICONES['relogio']} {a['minutos']} min de leitura</p>
      </div>
      {capa}
    </div>
  </header>
  <div class="wrap art-grid">
    <aside class="art-lado">
      <nav class="sumario" aria-label="Neste guia">
        <p>Neste guia</p>
        <ol>{toc_html}</ol>
      </nav>
      <div class="compartilhe">
        <p>Compartilhe</p>
        <a href="https://wa.me/?text={share_txt}" target="_blank" rel="noopener" aria-label="Enviar pelo WhatsApp">{ICONES['whats']}</a>
        <a href="https://www.linkedin.com/sharing/share-offsite/?url={url}" target="_blank" rel="noopener" aria-label="Compartilhar no LinkedIn">{ICONES['linkedin']}</a>
        <button type="button" data-copiar="{url}" aria-label="Copiar link">{ICONES['link']}</button>
      </div>
    </aside>
    <div class="texto">
      <div class="resposta"><p class="resposta-rotulo">Resposta rápida</p>{md(a['resposta'])}</div>
      {corpo}
      <div class="autor">
        <img src="../assets/favicon.png" alt="" width="56" height="56">
        <div><p><strong>Equipe InoveLabor</strong></p><p>Vendedores e técnicos que atendem universidades, indústrias, escolas e laboratórios de análise em todo o Brasil, a partir de São Paulo.</p></div>
      </div>
      <aside class="cta">
        <div>
          <h2>Monte sua lista e receba a cotação</h2>
          <p>Mande os itens do seu laboratório pelo WhatsApp. Um vendedor especializado responde com preço, prazo e alternativas, inclusive para itens fora do site.</p>
        </div>
        <div class="cta-botoes">
          <a class="btn btn-menta btn-grande" href="{WHATS}" target="_blank" rel="noopener">{ICONES['whats']}<span>Cotar no WhatsApp</span></a>
          <a class="btn btn-linha-claro" href="{utm(LOJA + '/', a['slug'])}" target="_blank" rel="noopener">Ver a loja</a>
        </div>
      </aside>
    </div>
  </div>
</article>
<section class="wrap relacionados">
  <div class="secao-topo"><h2>Continue lendo</h2><a class="ver-todos" href="../#guias">Todos os guias {ICONES['seta']}</a></div>
  <div class="grade">{''.join(cartao(o, '../') for o in outros)}</div>
</section>
{faixa_newsletter()}"""
    imagem = f"{DOMINIO}/{a['capa']}" if a["capa"] else None
    ld = [
        {"@context": "https://schema.org", "@type": "BlogPosting", "headline": a["titulo"], "description": a["resumo"],
         "datePublished": a["data"].isoformat(), "dateModified": a["data"].isoformat(), "inLanguage": "pt-BR",
         "mainEntityOfPage": url, "author": {"@type": "Organization", "name": "InoveLabor", "url": LOJA},
         "publisher": ORG, "image": imagem or f"{DOMINIO}/assets/logo.png",
         "keywords": a["meta"]["termo_principal"], "articleSection": t["nome"], "timeRequired": f"PT{a['minutos']}M"},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Blog", "item": f"{DOMINIO}/"},
            {"@type": "ListItem", "position": 2, "name": t["nome"], "item": f"{DOMINIO}/trilha/{slugify(t['nome'])}/"},
            {"@type": "ListItem", "position": 3, "name": a["titulo"], "item": url}]},
    ]
    if a["faq"]:
        ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"[*\[\]]|\(http\S+\)", "", r)}}
            for q, r in a["faq"]]})
    if a["prods"]:
        ld.append({"@context": "https://schema.org", "@type": "ItemList", "name": "Produtos usados neste guia",
                   "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": p["nome"], "url": p["url"]}
                                       for i, p in enumerate(a["prods"])]})
    pasta = SAIDA / a["slug"]
    pasta.mkdir(parents=True)
    (pasta / "index.html").write_text(pagina(a["meta"]["titulo_seo"], a["resumo"], url, html_corpo, "../", ld,
                                             "article", imagem, "pg-artigo"), encoding="utf-8")


def tiles(artigos, raiz):
    return "".join(
        f'<a class="tile tile-{t["cor"]}" href="{raiz}trilha/{slugify(t["nome"])}/">'
        f'<i>{t["n"]}</i><b>{t["sim"]}</b><strong>{e(t["nome"])}</strong>'
        f'<span>{e(t["desc"])}</span><em>{sum(1 for a in artigos if a["trilha"] is t)} guias {ICONES["seta"]}</em></a>'
        for t in TRILHAS)


def gerar_home(artigos):
    destaque, resto = artigos[0], artigos[1:]
    filtros = '<button type="button" data-filtro="" aria-pressed="true">Todos</button>' + "".join(
        f'<button type="button" data-filtro="{slugify(t["nome"])}" aria-pressed="false">{e(t["nome"])}</button>' for t in TRILHAS)
    n_prod = len({p["url"] for a in artigos for p in a["prods"]})
    corpo = f"""<section class="hero">
  <div class="hero-grade" aria-hidden="true"></div>
  <div class="wrap hero-grid">
    <div class="hero-txt">
      <p class="etiqueta"><span class="ponto"></span>Blog InoveLabor</p>
      <h1>Guias práticos para quem vive <span class="grifo">a bancada</span>.</h1>
      <p class="sub">Como escolher, usar e cuidar de vidrarias, equipamentos e reagentes. Respostas diretas, com o produto certo ao lado.</p>
      <button type="button" class="hero-busca" data-abrir-busca>{ICONES['busca']}<span>O que você quer resolver hoje?</span><kbd>/</kbd></button>
      <div class="hero-numeros">
        <p><b>{len(artigos)}</b> guias técnicos</p>
        <p><b>{len(TRILHAS)}</b> trilhas</p>
        <p><b>{n_prod}</b> produtos citados</p>
      </div>
    </div>
    <div class="hero-tabela">
      <div class="hero-els">{''.join(f'<a href="trilha/{slugify(t["nome"])}/" class="hero-el" aria-label="{e(t["nome"])}">{elemento(t, "el-hero")}</a>' for t in TRILHAS)}</div>
      <p class="hero-legenda">A tabela periódica da InoveLabor: escolha uma trilha</p>
    </div>
  </div>
</section>

<section class="wrap destaque-sec">
  <div class="secao-topo"><div><p class="etiqueta">Em destaque</p><h2>O guia mais recente</h2></div></div>
  {cartao(destaque, '', grande=True)}
</section>

<section class="trilhas-sec">
  <div class="wrap">
    <div class="secao-topo"><div><p class="etiqueta etiqueta-clara">Trilhas</p><h2>Comece pelo que você precisa</h2></div></div>
    <div class="tiles">{tiles(artigos, '')}</div>
  </div>
</section>

<section class="wrap lista" id="guias">
  <div class="secao-topo"><div><p class="etiqueta">Biblioteca</p><h2>Todos os guias</h2></div></div>
  <div class="filtros" role="group" aria-label="Filtrar por trilha">{filtros}</div>
  <div class="grade">{''.join(cartao(a, '') for a in resto)}</div>
</section>

<section class="wrap cotacao">
  <div>
    <p class="etiqueta etiqueta-clara">Cotação rápida</p>
    <h2>Tem uma lista de materiais? Mande para a gente.</h2>
    <p>Um vendedor especializado responde com preço, prazo e alternativas. Cotamos entre mais de 50 mil itens, inclusive os que não estão no site.</p>
  </div>
  <a class="btn btn-menta btn-grande" href="{WHATS}" target="_blank" rel="noopener">{ICONES['whats']}<span>Enviar lista no WhatsApp</span></a>
</section>
{faixa_newsletter()}"""
    ld = [{"@context": "https://schema.org", "@type": "Blog", "name": "Blog InoveLabor", "url": f"{DOMINIO}/",
           "inLanguage": "pt-BR", "publisher": ORG,
           "blogPost": [{"@type": "BlogPosting", "headline": a["titulo"], "url": f"{DOMINIO}/{a['slug']}/",
                         "datePublished": a["data"].isoformat()} for a in artigos]},
          {"@context": "https://schema.org", "@type": "WebSite", "name": "Blog InoveLabor", "url": f"{DOMINIO}/"}]
    (SAIDA / "index.html").write_text(pagina(
        "Blog InoveLabor: guias práticos para o laboratório",
        "Guias para escolher, usar e cuidar de vidrarias, equipamentos e reagentes de laboratório: calibração, filtração, microbiologia, segurança e mais.",
        f"{DOMINIO}/", corpo, "", ld, classe="pg-home"), encoding="utf-8")


def gerar_trilhas(artigos):
    for t in TRILHAS:
        s = slugify(t["nome"])
        lista = [a for a in artigos if a["trilha"] is t]
        outras = "".join(f'<a href="../{slugify(o["nome"])}/">{elemento(o, "el-mini")}<span>{e(o["nome"])}</span></a>' for o in TRILHAS if o is not t)
        grade = "".join(cartao(a, "../../") for a in lista) or '<p class="vazio">Os primeiros guias desta trilha estão a caminho.</p>'
        corpo = f"""<section class="trilha-topo trilha-{t['cor']}">
  <div class="hero-grade" aria-hidden="true"></div>
  <div class="wrap trilha-topo-grid">
    {elemento(t, 'el-grande')}
    <div>
      <nav class="trilha-nav" aria-label="Você está em"><a href="../../">Blog</a><span>/</span>Trilha</nav>
      <h1>{e(t['nome'])}</h1>
      <p class="sub">{e(t['desc'])}</p>
      <p class="trilha-n">{len(lista)} guias nesta trilha</p>
    </div>
  </div>
</section>
<section class="wrap lista"><div class="grade">{grade}</div></section>
<section class="wrap outras-trilhas"><h2>Outras trilhas</h2><div class="outras">{outras}</div></section>
{faixa_newsletter()}"""
        url = f"{DOMINIO}/trilha/{s}/"
        ld = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": t["nome"], "url": url,
               "isPartOf": {"@type": "Blog", "name": "Blog InoveLabor", "url": f"{DOMINIO}/"}}]
        pasta = SAIDA / "trilha" / s
        pasta.mkdir(parents=True)
        (pasta / "index.html").write_text(pagina(
            f"{t['nome']} | Blog InoveLabor", f"Guias da trilha {t['nome']}: {t['desc']}", url, corpo, "../../", ld,
            classe="pg-trilha"), encoding="utf-8")


def gerar():
    artigos = ler_artigos()
    if SAIDA.exists():
        shutil.rmtree(SAIDA)
    shutil.copytree(AQUI / "static", SAIDA)
    (SAIDA / ".nojekyll").write_text("")
    (SAIDA / "CNAME").write_text("blog.inovelabor.com.br\n")
    (SAIDA / "assets" / "produtos").mkdir(parents=True, exist_ok=True)
    for a in artigos:
        for p in a["prods"]:
            shutil.copy(SITE_ORIGEM / p["imagem"], SAIDA / img_prod(p))
    for a in artigos:
        gerar_artigo(a, artigos)
    gerar_home(artigos)
    gerar_trilhas(artigos)

    busca = [{"t": a["titulo"], "d": a["resumo"], "k": a["meta"]["termo_principal"], "u": a["slug"] + "/",
              "c": a["trilha"]["nome"], "i": a["capa"]} for a in artigos]
    (SAIDA / "busca.json").write_text(json.dumps(busca, ensure_ascii=False), encoding="utf-8")

    hoje = dt.date.today().isoformat()
    urls = [f"{DOMINIO}/", *[f"{DOMINIO}/trilha/{slugify(t['nome'])}/" for t in TRILHAS]]
    linhas = [f"<url><loc>{u}</loc><lastmod>{hoje}</lastmod></url>" for u in urls] + [
        f"<url><loc>{DOMINIO}/{a['slug']}/</loc><lastmod>{a['data'].isoformat()}</lastmod></url>" for a in artigos]
    (SAIDA / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                      + "\n".join(linhas) + "\n</urlset>\n", encoding="utf-8")
    (SAIDA / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {DOMINIO}/sitemap.xml\n")
    dias = "Mon Tue Wed Thu Fri Sat Sun".split()
    meses_en = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
    itens = "".join(
        f"<item><title>{e(a['titulo'])}</title><link>{DOMINIO}/{a['slug']}/</link><guid>{DOMINIO}/{a['slug']}/</guid>"
        f"<pubDate>{dias[a['data'].weekday()]}, {a['data'].day:02d} {meses_en[a['data'].month - 1]} {a['data'].year} 09:00:00 -0300</pubDate>"
        f"<description>{e(a['resumo'])}</description></item>"
        for a in artigos)
    (SAIDA / "feed.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Blog InoveLabor</title>'
        f'<link>{DOMINIO}/</link><description>Guias práticos para o laboratório</description><language>pt-BR</language>{itens}</channel></rss>',
        encoding="utf-8")
    print(f"{len(artigos)} artigos, {len(TRILHAS)} trilhas -> {SAIDA} ({DOMINIO})")


if __name__ == "__main__":
    gerar()
