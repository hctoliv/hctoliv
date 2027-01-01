# Gera as 3 páginas. Uso: python3 gera.py [publicar|artefato]
# publicar = indexável e URLs limpas; artefato = prévia privada, 3 arquivos na raiz de ../artefato
import sys,json,re,html,os
from urllib.parse import quote
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from textos import T
PUB='publicar' in sys.argv; ART='artefato' in sys.argv; SITE=os.environ.get('SITE','https://fsn360studio.com/'); V='4'; HOJE='2027-01-01'
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site')
DIR={'pt':'','es':'es/','en':'en/'}; IDX='' if PUB else 'index.html'
ARQ={'pt':'index.html','es':'es.html','en':'en.html'}
TROCA='''<script>addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('.lg a');if(!a)return;e.preventDefault();fetch(a.getAttribute('href')).then(r=>r.ok?r.text():Promise.reject()).then(t=>{document.open();document.write(t);document.close();scrollTo(0,0)}).catch(()=>{location.href=a.href})})</script>'''
BUSCA='<meta name="claude:search" content="Website for a relocation service covering Spain, Portugal and the United States, in Portuguese, Spanish and English. Visitors see the destinations, estimate move-in money from the rent, and build a WhatsApp message with their moving plan. White, navy and gold, with a three-loop figure that opens photos on scroll.">'
W='34690262730'
wa=lambda t,n=W:f'https://wa.me/{n}?text={quote(t)}'
limpa=lambda s:html.unescape(re.sub(r'<[^>]+>','',s))
ZAP='<svg class="zi" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.600 15L2 22l5.100-1.300A10 10 0 1 0 12 2Zm0 18.200c-1.500 0-3-.4-4.300-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.1-.6.8-.8 1-.3.200-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.7-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.900 2.900 0 0 0-.9 2.200 5 5 0 0 0 1.100 2.700 11.500 11.500 0 0 0 4.400 3.900c1.600.7 2.300.8 3.100.6a2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .2-1.200c-.1-.1-.3-.2-.8-.4Z"/></svg>'
_f='<svg viewBox="0 0 28 20" aria-hidden="true">'
BAND={'pt':_f+'<path fill="#009739" d="M0 0h28v20H0z"/><path fill="#fedd00" d="M14 2.300 25.500 10 14 17.700 2.500 10z"/><circle cx="14" cy="10" r="4.700" fill="#012169"/><path d="M9.600 8.700c3.300-.5 6.500.5 8.900 2.700" stroke="#fff" stroke-width="1.100" fill="none"/></svg>',
'es':_f+'<path fill="#aa151b" d="M0 0h28v20H0z"/><path fill="#f1bf00" d="M0 5h28v10H0z"/><path fill="#aa151b" d="M7 7.500h4v3.200a2 2 0 0 1-4 0z"/><path fill="#aa151b" d="M7.300 6h3.400v1H7.300z"/></svg>',
'en':_f+'<path fill="#fff" d="M0 0h28v20H0z"/><path stroke="#b31942" stroke-width="1.540" d="M0 .77h28M0 3.850h28M0 6.920h28M0 10h28M0 13.080h28M0 16.150h28M0 19.230h28"/><path fill="#0a3161" d="M0 0h12.500v10.770H0z"/><g fill="#fff">'+''.join(f'<circle cx="{1.900+x*2.150:.2f}" cy="{1.800+y*2.350:.2f}" r=".55"/>' for y in range(4) for x in range(5))+'</g></svg>'}
FONES=[('+34 690 26 27 30',0),('+351 912 114 516',1),('+1 650 201 8427',2),('+39 351 731 4300',3)]
CID=[('Madrid',23.5),('Vigo',12.4),('A Coruña',11.6),('Pontevedra',10.2),('Ourense',8.5)]
def eur(v,l,dec=0):
    s=f'{v:,.{dec}f}'
    if l!='en': s=s.replace(',','_').replace('.',',').replace('_','.')
    return f'{s} €' if l=='es' else (f'€{s}' if l=='en' else f'€ {s}')
def schema(k,t):
    u=SITE+DIR[k]; org=SITE+'#empresa'
    g=[{'@type':'ProfessionalService','@id':org,'name':'FSN 360 Studio','url':SITE,'description':t['pe'],'email':'info@fsn360studio.com','telephone':'+34690262730','image':SITE+'img/og.jpg','logo':SITE+'img/icone.png',
        'address':{'@type':'PostalAddress','streetAddress':'Rúa do Concello, 14','postalCode':'32003','addressLocality':'Ourense','addressRegion':'Galicia','addressCountry':'ES'},
        'areaServed':[{'@type':'Country','name':n} for n in t['paises'][:3]],
        'contactPoint':[{'@type':'ContactPoint','contactType':'customer service','telephone':f.replace(' ',''),'areaServed':c,'availableLanguage':'pt-BR'} for (f,_),c in zip(FONES[:3],['ES','PT','US'])],
        'employee':[{'@type':'Person','name':n,'jobTitle':c} for n,c in zip(['Fábio Serra','Adriana Alonso','William Santos'],t['eq'])]},
       {'@type':'WebSite','@id':SITE+'#site','url':SITE,'name':'FSN 360 Studio','publisher':{'@id':org},'inLanguage':['pt-BR','es','en']},
       {'@type':'WebPage','@id':u+'#pagina','url':u,'name':t['title'],'description':t['desc'],'inLanguage':t['lang'],'isPartOf':{'@id':SITE+'#site'},'about':{'@id':u+'#servico'},'datePublished':HOJE,'dateModified':HOJE},
       {'@type':'Service','@id':u+'#servico','name':t['svc'],'serviceType':'Relocation','description':limpa(t['oq'][0]),'provider':{'@id':org},'areaServed':[{'@type':'Country','name':n} for n in t['paises'][:3]],
        'hasOfferCatalog':{'@type':'OfferCatalog','name':t['sv_h'],'itemListElement':[{'@type':'Offer','itemOffered':{'@type':'Service','name':i}} for s in t['sv'] for i in s[2]]},
        'offers':[{'@type':'Offer','name':c[0],'description':c[2],'price':p,'priceCurrency':'EUR'} for c,p in zip(t['co'],['100','200'])]},
       {'@type':'FAQPage','@id':u+'#faq','inLanguage':t['lang'],'mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':limpa(r)}} for q,r in t['fq']]}]
    return json.dumps({'@context':'https://schema.org','@graph':g},ensure_ascii=False).replace('</','<\\/')
def pag(k):
    t=T[k]; r='' if k=='pt' or ART else '../'; e=html.escape
    lang=lambda cls:f'<div class="{cls}" role="group" aria-label="{t["idioma"]}">'+''.join(f'<a href="{ARQ[j] if ART else (r+DIR[j]+IDX) or "./"}" lang="{T[j]["lang"]}" hreflang="{T[j]["lang"]}" title="{n}" aria-label="{n}"{" aria-current=page" if j==k else ""}>{BAND[j]}</a>' for j,n in [('pt','Português'),('es','Español'),('en','English')])+'</div>'
    ids=['destinos','servicos','como','custos','duvidas']
    links=''.join(f'<a href="#{i}">{n}</a>' for i,n in zip(ids,t['nav']))
    im=['espanha','portugal','eua']
    lobos='<div class="flor">'+''.join(f'<div class="lobo" style="--g:{n*120}deg"><img class="lc" src="{r}img/laco.svg" alt="" width="1400" height="1250"><div class="ft"><img src="{r}img/{i}-g.webp" srcset="{r}img/{i}-m.webp 560w, {r}img/{i}-g.webp 860w" sizes="(max-width:860px) 280px, 680px" alt="{e(d[2])}" width="860" height="860"></div></div>' for n,(i,d) in enumerate(zip(im,t['dest'])))+'</div>'
    cenas=''.join(f'<div class="cena dst"><h2>{d[0]}</h2><p>{d[1]}</p><a class="bt" href="{wa(t["wa"]+" "+d[3]+".")}">{ZAP}{d[3]}</a></div>' for d in t['dest'])
    pins=''.join(f'<button type="button" data-k="{n+1}">{d[0]}</button>' for n,d in enumerate(t['dest']))
    linhas=''.join(f'<tr><th scope="row">{a}</th><td data-c="{t["cmp_c"][0]}">{b}</td><td data-c="{t["cmp_c"][1]}">{c}</td></tr>' for a,b,c in t['cmp'])
    serv=''.join(f'<article><img src="{r}img/{i}.webp" alt="{e(s[1])}" width="900" height="675" loading="lazy"><h3>{s[0]}</h3><ul>{"".join(f"<li>{x}</li>" for x in s[2])}</ul></article>' for i,s in zip(['antes','casa','chegada'],t['sv']))
    passos=''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a,b in t['cf'])
    def pais(c,i,mi,ma):
        return f'<article data-min="{mi}" data-max="{ma}"><h3>{c[0]}</h3><p class="val"><span>{t["cu_de"]}</span> <b class="mi">{eur(900*mi,k)}</b> <span>{t["cu_a"]}</span> <b class="ma">{eur(900*ma,k)}</b></p><div class="bar" aria-hidden="true">{i}</div><dl>{"".join(f"<div><dt>{x}</dt><dd>{y}</dd></div>" for x,y in zip(c[1],c[2]))}</dl></article>'
    cid=''.join(f'<tr><th scope="row"><span>{n}</span><i style="--w:{v/23.5:.3f}"></i></th><td>{eur(v,k,1)}</td><td>{eur(v*80,k)}</td></tr>' for n,v in CID)
    ops=lambda nome,l,tp:''.join(f'<label><input type="{tp}" name="{nome}" value="{e(x)}"{" checked" if n==0 else ""}><span>{x}</span></label>' for n,x in enumerate(l))
    eq=''
    for n,(nome,cargo,foto,fone,mail) in enumerate([('Fábio Serra',t['eq'][0],'fabio','+34 690 26 27 30','fabioserra'),('Adriana Alonso',t['eq'][1],'adriana','+34 646 06 16 87','adrianaalonso'),('William Santos',t['eq'][2],'','+1 650 201 8427','williamsantos')]):
        f=f'<img src="{r}img/{foto}.webp" alt="{nome}" width="640" height="794" loading="lazy">' if foto else '<div class="sem" aria-hidden="true">WS</div>'
        eq+=f'<article>{f}<div><h3>{nome}</h3><p>{cargo}</p><a href="tel:{fone.replace(" ","")}">{fone}</a><a href="mailto:{mail}@fsn360studio.com">{mail}<wbr>@fsn360studio.com</a></div></article>'
    co=''.join(f'<article><div><h3>{c[0]}</h3><p>{c[2]}</p></div><p class="pr"><b>{eur(p,k)}</b><span>{c[1]}</span></p><a class="bt cl" href="{wa(c[3])}">{t["co_b"]}</a></article>' for c,p in zip(t['co'],[100,200]))
    fq=''.join(f'<details{" open" if n==0 else ""}><summary><h3>{q}</h3></summary><p>{a}</p></details>' for n,(q,a) in enumerate(t['fq']))
    fones=''.join(f'<li><span>{t["paises"][i]}</span><a href="tel:{f.replace(" ","")}">{f}</a></li>' for f,i in FONES)
    alt=''.join(f'<link rel="alternate" hreflang="{T[j]["lang"]}" href="{SITE+DIR[j]}">' for j in DIR)+f'<link rel="alternate" hreflang="x-default" href="{SITE}">'
    rob='<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large">' if PUB else '<meta name="robots" content="noindex">'
    return f'''<!doctype html>
<html lang="{t['lang']}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<title>{t['title']}</title>{BUSCA if ART else ''}<meta name="description" content="{e(t['desc'])}">{rob}
<link rel="canonical" href="{SITE+DIR[k]}">{alt}
<meta property="og:type" content="website"><meta property="og:site_name" content="FSN 360 Studio"><meta property="og:locale" content="{t['og']}"><meta property="og:title" content="{t['title']}"><meta property="og:description" content="{e(t['desc'])}"><meta property="og:url" content="{SITE+DIR[k]}"><meta property="og:image" content="{SITE}img/og.jpg"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#ffffff">
<link rel="icon" href="{r}img/icone.png"><link rel="preload" href="{r}fonts/rhd.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="{r}css/estilo.css?v={V}">
<script>if(!matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.classList.add('js')</script>
<script type="application/ld+json">{schema(k,t)}</script></head>
<body><a class="pular" href="#conteudo">{t['pular']}</a>
<header class="topo"><a class="marca" href="#conteudo"><img src="{r}img/simbolo.webp" alt="" width="240" height="218"><span>FSN 360 <small>Studio</small></span></a><nav>{links}</nav>{lang('lg')}<a class="bt cta" href="{wa(t['wa'])}">{t['cta']}</a><button class="abre" type="button" aria-label="{t['menu']}" aria-expanded="false" aria-controls="menu"><i></i><i></i></button></header>
<div class="menu" id="menu" hidden>{links}<a class="bt" href="{wa(t['wa'])}">{ZAP}{t['cta']}</a></div>
<main id="conteudo">
<section class="giro" id="destinos"><div class="palco"><div class="fig">{lobos}</div>
<div class="cena ini on"><h1>{t['h1']}</h1><p>{t['lead']}</p><div class="ac"><a class="bt" href="#plano">{t['plano']}</a><a class="bt cl" href="{wa(t['wa'])}" aria-label="{t['cta']}">{ZAP}WhatsApp</a></div></div>
{cenas}<div class="pinos" role="group" aria-label="{t['nav'][0]}">{pins}</div><p class="role" aria-hidden="true">{t['role']}</p></div></section>

<section class="sec oque"><div class="lim duo"><div><h2>{t['oq_h']}</h2>{''.join(f'<p class="g">{p}</p>' for p in t['oq'])}<dl class="fatos">{''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in t['fatos'])}</dl></div><img src="{r}img/familia.webp" alt="{t['fam_alt']}" width="1100" height="1000" loading="lazy"></div>
<div class="lim comp"><div class="cab"><h2 class="m">{t['cmp_h']}</h2><p>{t['cmp_p']}</p></div><table><thead><tr><td></td><th scope="col">{t['cmp_c'][0]}</th><th scope="col">{t['cmp_c'][1]}</th></tr></thead><tbody>{linhas}</tbody></table></div></section>

<section class="sec serv" id="servicos"><div class="lim"><div class="cab"><h2>{t['sv_h']}</h2><p>{t['sv_p']}</p></div><div class="tres">{serv}</div></div></section>

<section class="sec como" id="como"><div class="lim"><h2>{t['cf_h']}</h2><div class="roda"><div class="dial" aria-hidden="true"><svg viewBox="0 0 200 200"><circle class="tr" cx="100" cy="100" r="92"/><circle class="an" cx="100" cy="100" r="92" pathLength="360"/></svg><b>72°</b></div><ol>{passos}</ol></div></div></section>

<section class="sec custos" id="custos"><div class="lim"><div class="cab"><h2>{t['cu_h']}</h2><p>{t['cu_p']}</p></div>
<div class="calc"><label for="al">{t['cu_r']}</label><output for="al">{eur(900,k)}</output><input id="al" type="range" min="400" max="3000" step="50" value="900"></div>
<div class="paises">{pais(t['cu_es'],'<i></i><i></i><i class="t"></i><i class="t"></i>',2,4)}{pais(t['cu_pt'],'<i class="t"></i><i class="t"></i><i class="t"></i><i class="t"></i>',1,4)}</div><p class="nt">{t['cu_n']}</p></div></section>

<section class="sec cid"><div class="lim duo"><div><h2 class="m">{t['ci_h']}</h2><p class="g">{t['ci_p']}</p><p class="nt">{t['ci_n']}</p></div><table><thead><tr>{''.join(f'<th scope="col">{c}</th>' for c in t['ci_c'])}</tr></thead><tbody>{cid}</tbody></table></div></section>

<section class="sec plano" id="plano"><div class="lim duo"><form><h2>{t['pl_h']}</h2><p class="g">{t['pl_p']}</p>
<fieldset><legend>{t['pl_d']}</legend>{ops('d',t['pl_dx'],'radio')}</fieldset><fieldset><legend>{t['pl_q']}</legend>{ops('q',t['pl_qx'],'radio')}</fieldset><fieldset><legend>{t['pl_c']}</legend>{ops('c',t['pl_cx'],'radio')}</fieldset><fieldset><legend>{t['pl_i']}</legend>{ops('i',t['pl_ix'],'checkbox')}</fieldset></form>
<div class="carta"><h3>{t['pl_v']}</h3><p class="msg" aria-live="polite">{t['pl_m'][1]} {t['pl_m'][2]}</p><label>{t['pl_n']}<input name="nome" autocomplete="name"></label><a class="bt" href="{wa(t['wa'])}">{ZAP}{t['pl_b']}</a><small>{t['pl_s']}</small></div></div></section>

<section class="sec equipe"><div class="lim"><h2>{t['eq_h']}</h2><div class="tres">{eq}</div></div>
<div class="lim cons"><div class="cab"><h2 class="m">{t['co_h']}</h2><p>{t['co_p']}</p></div>{co}</div></section>

<section class="sec duv" id="duvidas"><div class="lim duo"><h2>{t['fq_h']}</h2><div>{fq}</div></div></section>

<section class="sec cont" id="contato"><div class="lim duo"><div><h2>{t['ct_h']}</h2><p class="g">{t['ct_p']}</p><a class="bt" href="{wa(t['wa'])}">{ZAP}{t['cta']}</a></div><div><ul>{fones}</ul><p><a href="mailto:info@fsn360studio.com">info@fsn360studio.com</a></p><address>Rúa do Concello, 14<br>32003 Ourense, {t['paises'][0]}<br><a href="https://maps.google.com/?q=R%C3%BAa+do+Concello+14+32003+Ourense" rel="noopener">{t['mapa']}</a></address></div></div></section>
</main>
<footer><div class="lim"><div><b>FSN 360 Studio</b><p>{t['pe']}</p></div>{lang('lg')}<p class="at">{t['at']}</p></div></footer>
<a class="zap" href="{wa(t['wa'])}" aria-label="{t['cta']}">{ZAP}</a>
<script type="application/json" id="cfg">{json.dumps(dict(l=k,w=W,m=t['pl_m']),ensure_ascii=False)}</script><script src="{r}js/app.js?v={V}" defer></script>{TROCA if ART else ''}</body></html>'''
if ART:
    import shutil
    D=os.path.join(OUT,'..','artefato');shutil.rmtree(D,ignore_errors=True);shutil.copytree(OUT,D,ignore=shutil.ignore_patterns('es','en','*.html','*.txt','*.xml'))
    for k in T: open(os.path.join(D,ARQ[k]),'w',encoding='utf8').write(pag(k))
    sys.exit()
for k in T:
    os.makedirs(os.path.join(OUT,DIR[k]),exist_ok=True); open(os.path.join(OUT,DIR[k],'index.html'),'w',encoding='utf8').write(pag(k))
L=['# FSN 360 Studio','','> Realocação internacional para brasileiros / Relocation service: Spain, Portugal, United States.','','Contact: info@fsn360studio.com, WhatsApp +34 690 26 27 30. Rúa do Concello 14, 32003 Ourense, Spain.']
for k,n in [('pt','Português'),('es','Español'),('en','English')]:
    t=T[k];L+=['',f'## {n}: {SITE+DIR[k]}','',limpa(t['oq'][0])]
    for q,r in t['fq']: L+=['',f'### {q}',limpa(r)]
open(os.path.join(OUT,'llms.txt'),'w',encoding='utf8').write('\n'.join(L)+'\n')
open(os.path.join(OUT,'robots.txt'),'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n')
alt=''.join(f'<xhtml:link rel="alternate" hreflang="{T[j]["lang"]}" href="{SITE+DIR[j]}"/>' for j in DIR)
open(os.path.join(OUT,'sitemap.xml'),'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+''.join(f'<url><loc>{SITE+DIR[j]}</loc><lastmod>{HOJE}</lastmod>{alt}</url>' for j in DIR)+'</urlset>\n')
