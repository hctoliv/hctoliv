# Blog InoveLabor

Fonte do blog que vai para **blog.inovelabor.com.br**.

- `artigos/*.md`: um arquivo por artigo (front matter com título SEO, descrição, URL, categoria, data de publicação).
- `static/`: CSS e imagens.
- `build.py`: gera o site em `docs/inovelabor-blog/` (index, uma pasta por artigo, sitemap, robots, CNAME).

```
pip install markdown pyyaml
python3 inovelabor-blog/build.py            # domínio final
BLOG_BASE=https://hctoliv.github.io/hctoliv/inovelabor-blog python3 inovelabor-blog/build.py  # prévia atual
```

Para publicar no domínio: o conteúdo de `docs/inovelabor-blog/` vai para a raiz de um repositório próprio com GitHub Pages (o arquivo CNAME já está lá) e o DNS ganha um CNAME `blog` apontando para `hctoliv.github.io`.
