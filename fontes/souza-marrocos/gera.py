# -*- coding: utf-8 -*-
# Gera o site (pt, es, en): python3 fonte/gera.py   |  subir V a cada publicacao
import os,html,json,math
from urllib.parse import quote
from dados import P,I,R
V='1';BASE='https://hctoliv.github.io/hctoliv/souza-marrocos/';WA='351910066840';MAIL='contactsouzamaroccos@gmail.com'
AQ=os.path.dirname(os.path.abspath(__file__));S=os.path.join(AQ,'..','site')
L=['pt','es','en'];PASTA=['','es/','en/'];ROT=['roteiros','rutas','tours'];HL=['pt-BR','es','en']
costa=open(AQ+'/costa.txt').read().strip()
e=html.escape
def xy(k): lo,la,_=P[k]; return round((lo+10.6)*84.3,1),round((36.1-la)*100,1)
def nome(k,l): n=P[k][2]; return n if isinstance(n,str) else n[l]
def wa(m): return f'https://wa.me/{WA}?text='+quote(m)
T={
'titulo':('Souza Marrocos | Viagens ao deserto do Saara e roteiros pelo Marrocos','Souza Marrocos | Viajes al desierto del Sahara y rutas por Marruecos','Souza Marrocos | Sahara desert trips and Morocco tours'),
'desc':('Roteiros de 1 a 6 dias pelo Marrocos com guia em português: Saara, Marrakech, Fez, Chefchaouen e Atlas. Fale com a Souza Marrocos no WhatsApp.','Rutas de 1 a 6 días por Marruecos con guía en español: Sahara, Marrakech, Fez, Chefchaouen y Atlas. Habla con Souza Marrocos por WhatsApp.','1 to 6-day Morocco tours with English-speaking guides: Sahara, Marrakech, Fes, Chefchaouen and the Atlas. Chat with Souza Marrocos on WhatsApp.'),
'pular':('Ir para o conteúdo','Ir al contenido','Skip to content'),
'nav':(('Mapa','Roteiros','Cledina','Dúvidas'),('Mapa','Rutas','Cledina','Dudas'),('Map','Tours','Cledina','FAQ')),
'falar':('Falar no WhatsApp','Hablar por WhatsApp','Chat on WhatsApp'),'oi':('Oi! Vim pelo site e quero saber sobre viagens ao Marrocos.','¡Hola! Vengo de la web y quiero información sobre viajes a Marruecos.','Hi! I found you on your website and would like to know about trips to Morocco.'),
'dia':(
 (('Amanhecer','Acorde no Saara','Roteiros de 1 a 6 dias pelo Marrocos, com guia em português, noite no deserto e alguém esperando você no aeroporto.'),
  ('Meio-dia','Cruze o Atlas a 2.260 metros','A estrada sobe o passo Tizi n’Tichka e desce para Aït Ben Haddou, a cidade de barro onde filmaram Gladiador.'),
  ('Pôr do sol','Chegue de camelo','É cerca de uma hora pelas dunas de Merzouga, com parada para ver o sol sumir na areia.'),
  ('Noite','Durma debaixo disso tudo','Jantar, música berbere na fogueira e uma tenda no meio do Erg Chebbi.')),
 (('Amanecer','Despierta en el Sahara','Rutas de 1 a 6 días por Marruecos, con guía en español, noche en el desierto y alguien esperándote en el aeropuerto.'),
  ('Mediodía','Cruza el Atlas a 2.260 metros','La carretera sube el puerto Tizi n’Tichka y baja hasta Aït Ben Haddou, la ciudad de barro donde se rodó Gladiator.'),
  ('Atardecer','Llega en camello','Es cerca de una hora por las dunas de Merzouga, con parada para ver cómo el sol se pierde en la arena.'),
  ('Noche','Duerme bajo todo esto','Cena, música bereber junto a la hoguera y una haima en medio del Erg Chebbi.')),
 (('Sunrise','Wake up in the Sahara','1 to 6-day trips across Morocco with an English-speaking guide, a night in the desert and someone waiting for you at the airport.'),
  ('Midday','Cross the Atlas at 2,260 metres','The road climbs the Tizi n’Tichka pass and drops to Aït Ben Haddou, the mud-brick town where Gladiator was filmed.'),
  ('Sunset','Arrive by camel','It takes about an hour across the Merzouga dunes, with a stop to watch the sun sink into the sand.'),
  ('Night','Sleep under all of this','Dinner, Berber music by the fire and a tent in the middle of Erg Chebbi.'))),
'ver':('Escolher meu roteiro','Elegir mi ruta','Choose my tour'),'role':('Role para o dia passar','Desliza y deja pasar el día','Scroll to let the day pass'),
'mapa_t':('Siga as estrelas até o deserto','Sigue las estrellas hasta el desierto','Follow the stars to the desert'),
'mapa_p':('Toque em uma cidade de saída e veja cada roteiro se desenhar no mapa.','Toca una ciudad de salida y mira cómo se dibuja cada ruta en el mapa.','Tap a starting city and watch each tour draw itself on the map.'),
'saida':('Saindo de','Saliendo de','Starting in'),'ant':('Roteiro anterior','Ruta anterior','Previous tour'),'prox':('Próximo roteiro','Ruta siguiente','Next tour'),'verdia':('Ver dia a dia','Ver día a día','See day by day'),
'atl':('Oceano Atlântico','Océano Atlántico','Atlantic Ocean'),'med':('Mediterrâneo','Mediterráneo','Mediterranean'),
'rot_t':('Quantos dias você tem?','¿Cuántos días tienes?','How many days do you have?'),'rot_p':('Todos os roteiros podem ser ajustados. Datas de 2027 já abertas.','Todas las rutas se pueden ajustar. Fechas de 2027 ya abiertas.','Every tour can be adjusted. 2027 dates are open.'),
'todos':('Todos','Todos','All'),'dias':(('dia','dias'),('día','días'),('day','days')),'noites':(('noite','noites'),('noche','noches'),('night','nights')),
'inc_t':('No deserto, isso já vem junto','En el desierto, esto ya viene incluido','In the desert, this comes with the trip'),'inc_p':('O que você vive nos roteiros que passam por Merzouga. Cada página mostra o que está incluso e o que não está.','Lo que vives en las rutas que pasan por Merzouga. Cada página muestra lo que está incluido y lo que no.','What you experience on tours through Merzouga. Each page lists what is included and what is not.'),
'exp':((('camelo','Camelo nas dunas','Cerca de uma hora até o acampamento, na hora em que a areia fica vermelha.'),('trajes','Trajes típicos','Vestido, turbante e lenço emprestados para você fotografar no palmeiral.'),('henna','Tatuagem de henna','Feita à mão. Sai da pele sozinha depois de alguns dias.'),('jantar','Mesa cheia','Jantar marroquino na tenda, com o grupo todo junto.'),('fogueira','Fogueira e tambores','Música berbere ao vivo depois do jantar, sob o céu do acampamento.'),('gargantas','Gargantas do Todra','Paredões de pedra laranja com um rio passando no meio.')),
 (('camelo','Camello por las dunas','Cerca de una hora hasta el campamento, cuando la arena se vuelve roja.'),('trajes','Trajes típicos','Vestido, turbante y pañuelo prestados para tus fotos en el palmeral.'),('henna','Tatuaje de henna','Hecho a mano. Se va solo de la piel a los pocos días.'),('jantar','Mesa llena','Cena marroquí en la haima, con todo el grupo junto.'),('fogueira','Hoguera y tambores','Música bereber en vivo después de la cena, bajo el cielo del campamento.'),('gargantas','Gargantas del Todra','Paredes de piedra naranja con un río en medio.')),
 (('camelo','Camels on the dunes','About an hour to camp, just as the sand turns red.'),('trajes','Traditional clothing','Dress, turban and scarf on loan for your photos in the palm grove.'),('henna','Henna tattoo','Drawn by hand. It fades on its own after a few days.'),('jantar','A full table','Moroccan dinner in the tent, with the whole group together.'),('fogueira','Fire and drums','Live Berber music after dinner, under the camp sky.'),('gargantas','Todra Gorge','Orange rock walls with a river running between them.'))),
'cle_t':('Quem leva você é a Cledina','Quien te lleva es Cledina','Cledina takes you there'),
'cle_p':(('Cledina Souza está à frente da Souza Marrocos. Ela mostra cada grupo no Instagram, dia após dia: dá para ver quem viajou, onde dormiu e como foi.','No caminho, guias locais e motoristas que conhecem a estrada. No WhatsApp, atendimento em português, espanhol e inglês.'),('Cledina Souza está al frente de Souza Marrocos. Muestra cada grupo en Instagram, día tras día: puedes ver quién viajó, dónde durmió y cómo fue.','En el camino, guías locales y conductores que conocen la carretera. En WhatsApp, atención en español, portugués e inglés.'),('Cledina Souza runs Souza Marrocos. She shares every group on Instagram, day after day, so you can see who travelled, where they slept and how it went.','On the road, local guides and drivers who know the way. On WhatsApp, support in English, Portuguese and Spanish.')),
'seg':('56 mil pessoas acompanham em @souza_marrocos','56 mil personas siguen @souza_marrocos','56,000 people follow @souza_marrocos'),'insta':('Ver as viagens no Instagram','Ver los viajes en Instagram','See the trips on Instagram'),
'gal_t':('Gente que já atravessou o deserto com a gente','Gente que ya cruzó el desierto con nosotros','People who have crossed the desert with us'),'pausa':('Pausar fotos','Pausar fotos','Pause photos'),'toca':('Mover fotos','Mover fotos','Play photos'),'foto':('Viajantes da Souza Marrocos','Viajeros de Souza Marrocos','Souza Marrocos travellers'),
'mon_t':('Monte sua viagem','Arma tu viaje','Build your trip'),'mon_p':('Quatro toques e a mensagem sai pronta para a Cledina.','Cuatro toques y el mensaje sale listo para Cledina.','Four taps and your message is ready to send to Cledina.'),
'q1':('De onde você sai?','¿Desde dónde sales?','Where do you start?'),'q2':('Quantos dias?','¿Cuántos días?','How many days?'),'q3':('Quem vai?','¿Quién viaja?','Who is going?'),'q4':('Quando?','¿Cuándo?','When?'),
'naosei':('Ainda não sei','Aún no lo sé','Not sure yet'),'quem':(('Só eu','Casal','Família','Amigos'),('Solo yo','Pareja','Familia','Amigos'),('Just me','Couple','Family','Friends')),
'meses':(('Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'),('Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'),('Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec')),
'bil_t':('Roteiro que combina','Ruta que encaja','Your best match'),'bil_n':('Vamos montar um sob medida','Armamos uno a tu medida','We will tailor one for you'),'enviar':('Enviar no WhatsApp','Enviar por WhatsApp','Send on WhatsApp'),
'msg':('Oi, Cledina! Quero viajar para o Marrocos.','¡Hola, Cledina! Quiero viajar a Marruecos.','Hi Cledina! I want to travel to Morocco.'),'mk':(('Saída','Duração','Quem vai','Quando','Roteiro'),('Salida','Duración','Quién viaja','Cuándo','Ruta'),('Start','Length','Who','When','Tour')),
'faq_t':('Antes de fazer a mala','Antes de hacer la maleta','Before you pack'),
'faq':((('Preciso de visto?','Brasileiros, portugueses e espanhóis entram no Marrocos a turismo por até 90 dias sem visto. Leve um passaporte com pelo menos 6 meses de validade e confirme as regras no consulado antes de viajar.'),('O guia fala português?','Há guias em português, espanhol e inglês. Diga o idioma que você prefere na hora de reservar.'),('É viagem privada ou em grupo?','Existem as duas opções: tours privados e grupos pequenos. Conte quantas pessoas vão e a Cledina indica o melhor formato.'),('A passagem aérea está inclusa?','Não está inclusa nos roteiros. A equipe também reserva voos, hotéis e riads, com orçamento à parte.'),('Faz frio no deserto?','No inverno, a noite no Saara é fria mesmo depois de um dia quente. Leve casaco, gorro e uma muda confortável para dormir.'),('E se eu não quiser subir no camelo?','Na volta do acampamento dá para ir de 4x4, com custo extra em alguns roteiros. Avise antes para deixar combinado.')),
 (('¿Necesito visado?','Los ciudadanos españoles, portugueses y brasileños entran en Marruecos como turistas hasta 90 días sin visado. Lleva un pasaporte con al menos 6 meses de validez y confirma las normas en el consulado antes de viajar.'),('¿El guía habla español?','Hay guías en español, portugués e inglés. Di qué idioma prefieres al reservar.'),('¿Es un viaje privado o en grupo?','Hay dos opciones: tours privados y grupos pequeños. Cuéntanos cuántas personas sois y Cledina te indica el mejor formato.'),('¿El vuelo está incluido?','No está incluido en las rutas. El equipo también reserva vuelos, hoteles y riads, con presupuesto aparte.'),('¿Hace frío en el desierto?','En invierno la noche en el Sahara es fría incluso después de un día de calor. Lleva abrigo, gorro y ropa cómoda para dormir.'),('¿Y si no quiero subir al camello?','Para volver del campamento se puede ir en 4x4, con coste extra en algunas rutas. Avisa antes para dejarlo acordado.')),
 (('Do I need a visa?','Citizens of the UK, the US, Canada and EU countries can visit Morocco as tourists for up to 90 days without a visa. Carry a passport with at least 6 months of validity and check the rules with the consulate before you travel.'),('Does the guide speak English?','Guides are available in English, Spanish and Portuguese. Tell us your preference when you book.'),('Is it a private or a group trip?','Both are available: private tours and small groups. Tell us how many of you are going and Cledina will suggest the best format.'),('Are flights included?','They are not included in the tours. The team can also book flights, hotels and riads, quoted separately.'),('Is it cold in the desert?','In winter, Sahara nights are cold even after a warm day. Bring a coat, a hat and something comfortable to sleep in.'),('What if I would rather not ride a camel?','You can return from camp by 4x4, at extra cost on some tours. Let us know in advance so it is arranged.'))),
'mais_t':('Também cuidamos de','También nos ocupamos de','We also take care of'),'mais':(('Voos','Hotéis e riads','Transfers','Lua de mel','Viagem em família','Grupos'),('Vuelos','Hoteles y riads','Traslados','Luna de miel','Viajes en familia','Grupos'),('Flights','Hotels and riads','Transfers','Honeymoons','Family trips','Groups')),
'fim':('O sol nasce de novo amanhã','Mañana vuelve a salir el sol','The sun rises again tomorrow'),'hor':('Domingo a sexta, das 8h às 18h','De domingo a viernes, de 8:00 a 18:00','Sunday to Friday, 8 am to 6 pm'),'cont':('Contato','Contacto','Contact'),'redes':('Redes','Redes','Social'),
'dd':('Dia a dia','Día a día','Day by day'),'inclui':('Incluso','Incluido','Included'),'naoinc':('Não incluso','No incluido','Not included'),'dur':('Duração','Duración','Length'),'sai':('Saída','Salida','Start'),'che':('Chegada','Llegada','Finish'),'idi':('Idiomas','Idiomas','Languages'),'idv':('Português, espanhol e inglês','Español, portugués e inglés','English, Spanish and Portuguese'),
'valor':('Pedir valor e datas','Pedir precio y fechas','Ask for price and dates'),'valm':('Oi, Cledina! Quero saber valor e datas do roteiro','¡Hola, Cledina! Quiero saber precio y fechas de la ruta','Hi Cledina! I would like the price and dates for the tour'),'outros':('Outros caminhos','Otros caminos','Other routes'),'inicio':('Início','Inicio','Home'),'menu':('Menu','Menú','Menu'),'idioma':('Idioma','Idioma','Language'),
}
def t(k,l): return T[k][l]
def dur(r,l):
    D=t('dias',l);s=f"{r['d']} {D[r['d']>1]}"
    if r['n']: N=t('noites',l); s+=f" / {r['n']} {N[r['n']>1]}"
    return s
def rurl(r,l): return f"{PASTA[l]}{ROT[l]}/{r['slug']}/"
ZAP='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.700-1.300.1-.2 0-.3 0-.4l-.8-1.900c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.300-.2.300-.9.900-.9 2.200s.9 2.500 1.100 2.700c.1.200 1.800 2.800 4.400 3.900 1.600.7 2.300.7 3.100.6.5-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.1-.3-.2-.5-.3Z"/></svg>'
SETA='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6"/></svg>'
def topo(l,b,alt,classe):
    N=t('nav',l);h=b+PASTA[l]
    lang=''.join(f'<a href="{b}{alt[i]}" lang="{HL[i]}" hreflang="{HL[i]}"{" aria-current=true" if i==l else ""}>{x.upper()}</a>' for i,x in enumerate(L))
    links=''.join(f'<a href="{h or "./"}#{a}">{n}</a>' for a,n in zip(['mapa','roteiros','cledina','duvidas'],N))
    return f'''<a class="pular" href="#conteudo">{t('pular',l)}</a>
<header class="topo {classe}"><a class="marca" href="{h or './'}"><img src="{b}img/emblema.webp" width="52" height="38" alt=""><span>Souza Marrocos</span></a>
<nav class="links" aria-label="{t('menu',l)}">{links}</nav><div class="lang" role="group" aria-label="{t('idioma',l)}">{lang}</div>
<a class="bt bt-p" href="{wa(t('oi',l))}">{ZAP}<span>WhatsApp</span></a>
<button class="ham" aria-expanded="false" aria-controls="gaveta" aria-label="{t('menu',l)}"><i></i><i></i></button></header>
<div class="gaveta" id="gaveta" hidden><nav>{links}</nav><div class="lang">{lang}</div><a class="bt" href="{wa(t('oi',l))}">{ZAP}{t('falar',l)}</a></div>'''
def rodape(l,b):
    return f'''<footer class="fim"><div class="sol" aria-hidden="true"></div><div class="c"><p class="fim-t">{t('fim',l)}</p><a class="bt" href="{wa(t('oi',l))}">{ZAP}{t('falar',l)}</a>
<div class="fim-g"><div class="marca"><img src="{b}img/emblema.webp" width="84" height="61" alt=""><span>Souza Marrocos</span></div>
<div><h3>{t('cont',l)}</h3><a href="tel:+{WA}">+351 910 066 840</a><a href="mailto:{MAIL}">{MAIL}</a><span>{t('hor',l)}</span></div>
<div><h3>{t('redes',l)}</h3><a href="https://www.instagram.com/souza_marrocos/">Instagram</a><a href="https://www.tiktok.com/@souza.marrocos">TikTok</a><a href="https://www.facebook.com/cledina.souza.Marrocos/">Facebook</a></div></div>
<p class="fim-c">© 2027 Souza Marrocos</p></div></footer>'''
def pagina(l,b,cam,alt,tit,desc,corpo,classe,extra='',img='img/og.jpg'):
    hl=''.join(f'<link rel="alternate" hreflang="{HL[i]}" href="{BASE}{alt[i]}">' for i in range(3))+f'<link rel="canonical" href="{BASE}{cam}">'
    return f'''<!doctype html><html lang="{HL[l]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>{e(tit)}</title><meta name="description" content="{e(desc)}"><meta name="claude:search" content="{e(desc)}"><meta name="robots" content="noindex"><meta name="theme-color" content="#12122b">
<meta property="og:title" content="{e(tit)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{BASE}{img}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
{hl}<link rel="icon" href="{b}img/favicon.png"><link rel="apple-touch-icon" href="{b}img/apple-touch-icon.png">
<link rel="preload" href="{b}fonts/kufam.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="{b}css/estilo.css?v={V}">{extra}</head>
<body class="{classe}">{topo(l,b,alt,classe)}<main id="conteudo">{corpo}</main>{rodape(l,b)}<script src="{b}js/app.js?v={V}" defer></script></body></html>'''
def cartao(r,l,b,c=''):
    return f'''<a class="cartao {c}" href="{b}{rurl(r,l)}" data-d="{r['d']}"><img src="{b}img/r-{r['id']}.webp" width="800" height="1000" loading="lazy" alt=""><span class="cd"><b>{r['d']}</b> {t('dias',l)[r['d']>1]}</span><span class="ct"><strong>{e(r['t'][l])}</strong><span>{e(t('saida',l))} {nome(r['f'],l)}</span></span></a>'''
def traco(r): return 'M'+'L'.join(f'{x} {y}' for x,y in map(xy,r['st']))
LB={'rak':(-14,-12,'end'),'fez':(-14,5,'end'),'cas':(14,-10,'start'),'aga':(14,18,'start'),'che':(14,5,'start'),'mer':(0,30,'middle'),'oua':(4,36,'middle'),'ait':(-17,10,'end'),'dad':(-6,-14,'end'),'tod':(0,-16,'middle'),'ifr':(-14,24,'end'),'mid':(14,5,'start'),'agf':(-13,14,'end'),'our':(12,14,'start'),'ouz':(12,-8,'start'),'agd':(4,26,'middle'),'ris':(12,-10,'start')}
def estrelas(l,ks):
    o=''
    for k in ks:
        x,y=xy(k);a,c,an=LB[k];g=k in('rak','fez','cas','aga')
        o+=f'<g class="est{" g" if g else ""}" data-k="{k}" transform="translate({x} {y})"><circle class="h" r="18"/><path d="M0-9 2-2 9 0 2 2 0 9-2 2-9 0-2-2Z"/><text x="{a}" y="{c}" text-anchor="{an}">{nome(k,l)}</text></g>'
    return o
def mapa(l,ks,d='',vb='-20 20 690 650'):
    import random;random.seed(4)
    pts=''.join(f'<circle cx="{random.uniform(-20,670):.0f}" cy="{random.uniform(20,670):.0f}" r="{random.choice([.7,.9,1.3])}"/>' for _ in range(150))
    return f'''<svg viewBox="{vb}" role="img" aria-label="{t('nav',l)[0]}"><defs><linearGradient id="cg" x1="0" x2="1"><stop offset="0" stop-color="#ffb98c" stop-opacity=".0"/><stop offset=".25" stop-color="#ffb98c" stop-opacity=".6"/><stop offset=".85" stop-color="#ffb98c" stop-opacity=".5"/><stop offset="1" stop-color="#ffb98c" stop-opacity="0"/></linearGradient></defs><g class="po">{pts}</g><path class="costa" d="{costa}"/>
<text class="mar" x="30" y="235">{t('atl',l)}</text><text class="mar" x="560" y="62" text-anchor="middle">{t('med',l)}</text><path class="rota" pathLength="1" d="{d}"/>{estrelas(l,ks)}</svg>'''
def home(l):
    b='../' if l else '';alt=PASTA
    D=t('dia',l)
    et=''.join(f'''<div class="hora{' on' if i==0 else ''}" data-i="{i}"><{'h1' if i==0 else 'h2'} class="gt">{h}</{'h1' if i==0 else 'h2'}><p>{p}</p>{f'<div class="acts"><a class="bt" href="#mapa">{t("ver",l)}</a><a class="bt bt-v" href="{wa(t("oi",l))}">{ZAP}{t("falar",l)}</a></div>' if i==0 else ''}</div>''' for i,(k,h,p) in enumerate(D))
    hs=''.join(f'<button data-i="{i}"{" aria-current=true" if i==0 else ""}>{k}</button>' for i,(k,_,_) in enumerate(D))
    dados=json.dumps([dict(id=r['id'],f=r['f'],d=r['d'],t=r['t'][l],i=r['i'][l],du=dur(r,l),u=b+rurl(r,l),m=b+f"img/r-{r['id']}.webp",p=traco(r),s=list(dict.fromkeys(r['st'])),n=' · '.join(nome(k,l) for k in dict.fromkeys(r['st']))) for r in R],ensure_ascii=False)
    tx=json.dumps({k:t(k,l) for k in('msg','mk','bil_t','bil_n','naosei','pausa','toca','dias')},ensure_ascii=False)
    cid=''.join(f'<button data-f="{k}"{" aria-pressed=true" if k=="rak" else " aria-pressed=false"}>{nome(k,l)}</button>' for k in('rak','fez','cas','aga'))
    ds=sorted({r['d'] for r in R})
    fil=f'<button data-d="0" aria-pressed="true">{t("todos",l)}</button>'+''.join(f'<button data-d="{d}" aria-pressed="false"><b>{d}</b> {t("dias",l)[d>1]}</button>' for d in ds)
    exp=''.join(f'<li class="{"on" if i==0 else ""}"><button aria-expanded="{"true" if i==0 else "false"}"><img src="{b}img/e-{k}.webp" class="e-{k}" width="900" height="1200" loading="lazy" alt=""><span class="ex"><strong>{h}</strong><span>{p}</span></span></button></li>' for i,(k,h,p) in enumerate(t('exp',l)))
    gal=''.join(f'<img src="{b}img/g{i}.webp" height="560" loading="lazy" alt="{t("foto",l)}">' for i in range(1,13))
    gal2=gal.replace(f'alt="{t("foto",l)}"','alt=""')
    def op(n,q,os): return f'<fieldset><legend>{q}</legend><div class="ops">'+''.join(f'<label><input type="radio" name="{n}" value="{v}"><span>{x}</span></label>' for v,x in os)+'</div></fieldset>'
    ns=('0',t('naosei',l))
    form=op('f',t('q1',l),[(k,nome(k,l)) for k in('rak','fez','cas','aga')]+[ns])+op('d',t('q2',l),[(d,d) for d in ds]+[ns])+op('q',t('q3',l),[(x,x) for x in t('quem',l)])+op('m',t('q4',l),[(x,x) for x in t('meses',l)]+[ns])
    faq=''.join(f'<details{" open" if i==0 else ""}><summary>{q}</summary><p>{a}</p></details>' for i,(q,a) in enumerate(t('faq',l)))
    ld={"@context":"https://schema.org","@type":"TravelAgency","name":"Souza Marrocos","url":"https://souzamarrocos.com/","telephone":"+351910066840","email":MAIL,"areaServed":"Morocco","knowsLanguage":["pt","es","en"],"sameAs":["https://www.instagram.com/souza_marrocos/","https://www.facebook.com/cledina.souza.Marrocos/"]}
    corpo=f'''<section id="dia"><div class="palco"><canvas id="deserto" data-caravana="{b}img/caravana.png" aria-hidden="true"></canvas><div class="horas c">{et}</div>
<div class="relogio"><div class="arco"><i></i></div><div class="hs">{hs}</div><span class="role">{t('role',l)}</span></div></div></section>
<section id="mapa" class="noite"><div class="c mapa-g"><div class="mapa-h"><h2>{t('mapa_t',l)}</h2><p>{t('mapa_p',l)}</p><div class="chips" role="group" aria-label="{t('saida',l)}">{cid}</div></div>
<div class="ceu">{mapa(l,P.keys())}</div>
<div class="ficha" aria-live="polite"><a class="fi-a"><img alt="" width="800" height="1000"></a><div class="fi-b"><span class="fi-d"></span><h3></h3><p class="fi-i"></p><p class="fi-n"></p><div class="fi-c"><a class="bt fi-u">{t('verdia',l)}</a><button class="se" data-v="-1" aria-label="{t('ant',l)}">{SETA}</button><span class="fi-k"></span><button class="se" data-v="1" aria-label="{t('prox',l)}">{SETA}</button></div></div></div></div></section>
<section id="roteiros" class="aurora"><div class="c"><div class="cab"><h2>{t('rot_t',l)}</h2><p>{t('rot_p',l)}</p></div><div class="chips dias" role="group">{fil}</div><div class="grade">{''.join(cartao(r,l,b) for r in R)}</div></div></section>
<section id="incluso" class="duna"><div class="c"><div class="cab"><h2>{t('inc_t',l)}</h2><p>{t('inc_p',l)}</p></div></div><ul class="leque">{exp}</ul></section>
<section id="cledina" class="azul"><div class="c cle"><div class="arcof"><img src="{b}img/cledina.webp" width="1100" height="1467" loading="lazy" alt="Cledina Souza"></div><div><h2>{t('cle_t',l)}</h2>{''.join(f'<p>{x}</p>' for x in t('cle_p',l))}<p class="seg">{t('seg',l)}</p><a class="bt" href="https://www.instagram.com/souza_marrocos/">{t('insta',l)}</a></div></div>
<div class="gal-h c"><h2>{t('gal_t',l)}</h2><button class="pausa" aria-pressed="false">{t('pausa',l)}</button></div><div class="fita"><div class="tr">{gal}<span aria-hidden="true">{gal2}</span></div></div></section>
<section id="montar" class="poente"><div class="c mon"><div><h2>{t('mon_t',l)}</h2><p class="lead">{t('mon_p',l)}</p><form id="form">{form}</form></div>
<div class="bilhete"><div class="bi-s" aria-hidden="true"><img src="{b}img/caravana.png" alt="" loading="lazy" width="1024" height="461"></div><div class="bi-c"><span class="bi-k">{t('bil_t',l)}</span><strong class="bi-t"></strong><dl></dl><a class="bt bi-u" href="{wa(t('msg',l))}">{ZAP}{t('enviar',l)}</a></div></div></div></section>
<section id="duvidas" class="aurora"><div class="c fq"><div><h2>{t('faq_t',l)}</h2><h3>{t('mais_t',l)}</h3><ul class="mais">{''.join(f'<li><a href="{wa(t("oi",l)+" ("+x+")")}">{x}{SETA}</a></li>' for x in t('mais',l))}</ul></div><div>{faq}</div></div></section>
<script>window.SM={{r:{dados},t:{tx},wa:"{WA}"}}</script><script src="{b}js/deserto.js?v={V}" defer></script>'''
    return pagina(l,b,PASTA[l],alt,t('titulo',l),t('desc',l),corpo,'home',f'<script type="application/ld+json">{json.dumps(ld)}</script>')
def rota(r,l):
    b='../../../' if l else '../../';alt=[rurl(r,i) for i in range(3)]
    st=list(dict.fromkeys(r['st']));xs=[xy(k)[0] for k in st];ys=[xy(k)[1] for k in st]
    cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2;w=max(max(xs)-min(xs),max(ys)-min(ys),150)+215
    vb=f'{cx-w/2:.0f} {cy-w/2:.0f} {w:.0f} {w:.0f}'
    dd=''.join(f'<li><span class="dn">{i+1}</span><div><h3>{e(a[l])}</h3><p>{e(x[l])}</p></div></li>' for i,(a,x) in enumerate(r['days']))
    li=lambda ks:''.join(f'<li>{I[k][l]}</li>' for k in ks)
    m=wa(f"{t('valm',l)} {r['t'][l]} ({dur(r,l)}).")
    k=R.index(r);ou=[R[(k+j)%len(R)] for j in(1,2,3)]
    corpo=f'''<section class="rh"><img src="{b}img/h-{r['id']}.webp" alt="" fetchpriority="high"><div class="c"><a class="volta" href="{b}{PASTA[l] or './'}#roteiros">{SETA}{t('nav',l)[1]}</a><h1>{e(r['t'][l])}</h1><p>{e(r['i'][l])}</p><a class="bt" href="{m}">{ZAP}{t('valor',l)}</a></div></section>
<section class="noite rf"><div class="c"><dl><div><dt>{t('dur',l)}</dt><dd>{dur(r,l)}</dd></div><div><dt>{t('sai',l)}</dt><dd>{nome(r['st'][0],l)}</dd></div><div><dt>{t('che',l)}</dt><dd>{nome(r['st'][-1],l)}</dd></div><div><dt>{t('idi',l)}</dt><dd>{t('idv',l)}</dd></div></dl></div></section>
<section class="aurora rd"><div class="c rd-g"><div><h2>{t('dd',l)}</h2><ol class="dd">{dd}</ol></div><aside><div class="ceu mini on">{mapa(l,st,traco(r),vb)}</div></aside></div></section>
<section class="duna ri"><div class="c ri-g"><div><h2>{t('inclui',l)}</h2><ul class="sim">{li(r['inc'])}</ul></div><div><h2>{t('naoinc',l)}</h2><ul class="nao">{li(r['no'])}</ul></div></div>
<div class="c trio">{''.join(f'<img src="{b}img/{g}.webp" loading="lazy" alt="">' for g in r['g'])}</div></section>
<section class="aurora"><div class="c"><h2>{t('outros',l)}</h2><div class="grade tres">{''.join(cartao(x,l,b) for x in ou)}</div></div></section>
<div class="barra"><span><b>{e(r['t'][l])}</b>{dur(r,l)}</span><a class="bt" href="{m}">{ZAP}{t('valor',l).split(' ')[0] if l!=2 else 'Ask'}</a></div>'''
    return pagina(l,b,rurl(r,l),alt,f"{r['t'][l]}, {dur(r,l)} | Souza Marrocos",r['i'][l],corpo,'rota-p',img=f"img/h-{r['id']}.webp")
def grava(p,x): os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'w').write(x)
for l in range(3):
    grava(f'{S}/{PASTA[l]}index.html',home(l))
    for r in R: grava(f'{S}/{rurl(r,l)}index.html',rota(r,l))
open(S+'/llms.txt','w').write('# Souza Marrocos\nAgencia de viagens no Marrocos. WhatsApp +351 910 066 840.\n\n'+'\n'.join(f"- {r['t'][0]} ({dur(r,0)}): {r['i'][0]}" for r in R))
print('ok',1+len(R),'x 3')
