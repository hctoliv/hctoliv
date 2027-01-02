# -*- coding: utf-8 -*-
# Gera o site (pt, es, en): python3 fonte/gera.py   |  subir V a cada publicacao
import os,html,json,math
from urllib.parse import quote
from dados import P,I,R
V='2';BASE='https://hctoliv.github.io/hctoliv/souza-marrocos/';WA='351910066840';MAIL='contactsouzamaroccos@gmail.com'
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
T.update({
'aviso':(('Datas de 2027 abertas','Guia em português, espanhol e inglês','Noite no deserto do Saara','Tours privados e em grupo','Atendimento no WhatsApp'),('Fechas de 2027 abiertas','Guía en español, portugués e inglés','Noche en el desierto del Sahara','Tours privados y en grupo','Atención por WhatsApp'),('2027 dates now open','Guides in English, Spanish and Portuguese','A night in the Sahara desert','Private and group tours','Support on WhatsApp')),
'nav2':(('Roteiros','Destinos','Como funciona','Cledina','Dúvidas'),('Rutas','Destinos','Cómo funciona','Cledina','Dudas'),('Tours','Destinations','How it works','Cledina','FAQ')),
'ban':(
 (('saara','SAARA','Sua noite no deserto','Camelo ao pôr do sol, jantar com música berbere e acampamento nas dunas de Merzouga.','Ver roteiros do deserto','#roteiros'),('grupo','MARROCOS','Roteiros de 1 a 6 dias','Saia de Marrakech, Fez, Casablanca ou Agadir, em grupo ou só com os seus.','Escolher meu roteiro','#roteiros'),('chefchaouen','CHEFCHAOUEN','Dois dias na cidade azul','Saída de Fez em carro privado, hotel e tempo livre para fotografar cada rua.','Ver Fez a Chefchaouen','chefchaouen'),('camelos','5 DIAS','Marrakech ao deserto','Transfer, hotéis, acampamento de luxo, camelo, sandboard, henna e trajes para as fotos.','Ver o que está incluso','deserto-5')),
 (('saara','SAHARA','Tu noche en el desierto','Camello al atardecer, cena con música bereber y campamento en las dunas de Merzouga.','Ver rutas del desierto','#roteiros'),('grupo','MARRUECOS','Rutas de 1 a 6 días','Sal de Marrakech, Fez, Casablanca o Agadir, en grupo o solo con los tuyos.','Elegir mi ruta','#roteiros'),('chefchaouen','CHEFCHAOUEN','Dos días en la ciudad azul','Salida de Fez en coche privado, hotel y tiempo libre para fotografiar cada calle.','Ver Fez a Chefchaouen','chefchaouen'),('camelos','5 DÍAS','De Marrakech al desierto','Traslados, hoteles, campamento de lujo, camello, sandboard, henna y trajes para las fotos.','Ver qué está incluido','deserto-5')),
 (('saara','SAHARA','Your night in the desert','A sunset camel ride, dinner with Berber music and a camp in the Merzouga dunes.','See desert tours','#roteiros'),('grupo','MOROCCO','1 to 6-day tours','Start in Marrakech, Fes, Casablanca or Agadir, in a group or just with your people.','Choose my tour','#roteiros'),('chefchaouen','CHEFCHAOUEN','Two days in the Blue City','Leave Fes by private car, stay overnight and take your time photographing every street.','See Fes to Chefchaouen','chefchaouen'),('camelos','5 DAYS','Marrakech to the desert','Transfers, hotels, luxury camp, camels, sandboarding, henna and clothing for photos.','See what is included','deserto-5'))),
'qq':('Qualquer cidade','Cualquier ciudad','Any city'),'qd':('Qualquer duração','Cualquier duración','Any length'),'bus':('Ver roteiros','Ver rutas','See tours'),
'rk':('Roteiros pelo Marrocos','Rutas por Marruecos','Morocco tours'),'rt':('Escolha o seu e peça as datas','Elige la tuya y pide las fechas','Pick yours and ask for dates'),
'tabs':(('Todos','Deserto','Cidades','1 dia'),('Todas','Desierto','Ciudades','1 día'),('All','Desert','Cities','1 day')),'nada':('Nenhum roteiro pronto com essa combinação. Montamos um para você no WhatsApp.','No hay ruta lista con esa combinación. Te armamos una por WhatsApp.','No ready-made tour matches that. We can build one for you on WhatsApp.'),
'verr':('Ver roteiro','Ver ruta','View tour'),'pv':('Pedir valor','Pedir precio','Ask price'),
'b5k':('O roteiro completo','La ruta completa','The full route'),'b5t':('5 dias, 4 noites e o Saara no meio','5 días, 4 noches y el Sahara en medio','5 days, 4 nights and the Sahara in between'),
'dk':('Destinos','Destinos','Destinations'),'dt':('Lugares que entram na sua viagem','Lugares que entran en tu viaje','Places your trip can include'),
'des':((('Merzouga','Dunas do Erg Chebbi'),('Chefchaouen','A cidade azul'),('Marrakech','Medina e Jemaa el-Fna'),('Gargantas do Todra','Paredões de pedra laranja'),('Vale de Ourika','Montanha e cachoeiras'),('Ouzoud','Quedas d’água e macacos')),(('Merzouga','Dunas de Erg Chebbi'),('Chefchaouen','La ciudad azul'),('Marrakech','Medina y Jemaa el-Fna'),('Gargantas del Todra','Paredes de piedra naranja'),('Valle de Ourika','Montaña y cascadas'),('Ouzoud','Cascadas y monos')),(('Merzouga','Erg Chebbi dunes'),('Chefchaouen','The Blue City'),('Marrakech','Medina and Jemaa el-Fna'),('Todra Gorge','Orange rock walls'),('Ourika Valley','Mountains and waterfalls'),('Ouzoud','Waterfalls and monkeys'))),
'ik':('Na viagem ao deserto','En el viaje al desierto','On the desert trip'),'it':('O que você vai viver lá','Lo que vas a vivir allí','What you will experience'),
'ck':('Como funciona','Cómo funciona','How it works'),'ctt':('Do WhatsApp até a duna','Del WhatsApp a la duna','From WhatsApp to the dune'),
'passos':((('Conte sua ideia','Datas, quantas pessoas e de onde você sai.'),('Receba o roteiro','A Cledina manda o dia a dia e o valor.'),('Chegue no Marrocos','O motorista espera no aeroporto com o seu nome.'),('Só aproveite','Estrada, hotéis e deserto já estão combinados.')),(('Cuenta tu idea','Fechas, cuántas personas y desde dónde sales.'),('Recibe la ruta','Cledina te manda el día a día y el precio.'),('Llega a Marruecos','El conductor te espera en el aeropuerto con tu nombre.'),('Solo disfruta','Carretera, hoteles y desierto ya están organizados.')),(('Share your idea','Dates, how many people and where you start.'),('Get your itinerary','Cledina sends the day-by-day plan and the price.'),('Land in Morocco','Your driver waits at the airport with your name.'),('Just enjoy it','Road, hotels and desert are already arranged.'))),
'clk':('Quem recebe você','Quien te recibe','Your host'),'gk':('Viajantes da Souza Marrocos','Viajeros de Souza Marrocos','Souza Marrocos travellers'),
'ba2':((('casal','A dois','Viagem para casal','Pôr do sol nas dunas e riad em Marrakech. Conte a data e montamos.'),('amigas','Em grupo','Amigos e família','Van com ar-condicionado e roteiro no ritmo de vocês.')),(('casal','En pareja','Viaje para dos','Atardecer en las dunas y riad en Marrakech. Dinos la fecha y lo armamos.'),('amigas','En grupo','Amigos y familia','Furgoneta con aire acondicionado y una ruta a vuestro ritmo.')),(('casal','For two','A trip for couples','Sunset on the dunes and a riad in Marrakech. Tell us the date and we plan it.'),('amigas','Together','Friends and family','An air-conditioned van and a route at your pace.'))),
'fk':('Dúvidas','Dudas','FAQ'),'fik':('Próxima parada','Próxima parada','Next stop'),'fit':('Sua noite no Saara começa com uma mensagem','Tu noche en el Sahara empieza con un mensaje','Your night in the Sahara starts with a message'),
'cn':('Monte sua viagem','Arma tu viaje','Plan your trip'),'co':('Oi! Respondo em 4 toques e você fala com a Cledina no WhatsApp.','¡Hola! Son 4 toques y hablas con Cledina por WhatsApp.','Hi! Four taps and you are talking to Cledina on WhatsApp.'),'cf':('Pronto! É só enviar.','¡Listo! Solo falta enviarlo.','All set! Just send it.'),'cr':('Recomeçar','Empezar de nuevo','Start over'),'fec':('Fechar','Cerrar','Close'),'aj':('Ajuda para escolher','Ayuda para elegir','Help me choose'),
'hdk':('Roteiro','Ruta','Tour'),
})
def t(k,l): return T[k][l]
def dur(r,l):
    D=t('dias',l);s=f"{r['d']} {D[r['d']>1]}"
    if r['n']: N=t('noites',l); s+=f" / {r['n']} {N[r['n']>1]}"
    return s
def rurl(r,l): return f"{PASTA[l]}{ROT[l]}/{r['slug']}/"
ZAP='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.700-1.300.1-.2 0-.3 0-.4l-.8-1.900c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.300-.2.300-.9.900-.9 2.200s.9 2.500 1.100 2.700c.1.200 1.800 2.800 4.400 3.900 1.600.7 2.300.7 3.100.6.5-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.1-.3-.2-.5-.3Z"/></svg>'
SETA='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6"/></svg>'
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
    return f'''<svg viewBox="{vb}" role="img" aria-label="{t('nav',l)[0]}"><defs><linearGradient id="cg" x1="0" x2="1"><stop offset="0" stop-color="#ffb98c" stop-opacity=".0"/><stop offset=".25" stop-color="#ffb98c" stop-opacity=".6"/><stop offset=".85" stop-color="#ffb98c" stop-opacity=".5"/><stop offset="1" stop-color="#ffb98c" stop-opacity="0"/></linearGradient></defs><g class="po">{pts}</g><path class="costa" d="{costa}L2000 33L2000 2000L-146 2000Z"/>
<text class="mar" x="30" y="235">{t('atl',l)}</text><text class="mar" x="560" y="62" text-anchor="middle">{t('med',l)}</text><path class="rota" pathLength="1" d="{d}"/>{estrelas(l,ks)}</svg>'''
BAND=['<svg viewBox="0 0 30 21"><path fill="#009b3a" d="M0 0h30v21H0z"/><path fill="#fedf00" d="M15 2.5 27 10.5 15 18.500 3 10.5z"/><circle cx="15" cy="10.500" r="4.600" fill="#002776"/></svg>','<svg viewBox="0 0 30 21"><path fill="#aa151b" d="M0 0h30v21H0z"/><path fill="#f1bf00" d="M0 5.250h30v10.500H0z"/></svg>','<svg viewBox="0 0 30 21"><path fill="#fff" d="M0 0h30v21H0z"/><path stroke="#b22234" stroke-width="1.620" d="M0 .8h30M0 4h30M0 7.300h30M0 10.500h30M0 13.700h30M0 17h30M0 20.200h30"/><path fill="#3c3b6e" d="M0 0h13v11.300H0z"/><path stroke="#fff" stroke-width="1.100" stroke-dasharray="1.100 1.500" d="M1.300 2.200h11M2.600 4.400h9M1.300 6.600h11M2.600 8.800h9"/></svg>']
NL=['Português','Español','English'];ANC=['roteiros','destinos','como','cledina','duvidas']
ID={r['id']:r for r in R}
def topo(l,b,alt,classe):
    N=t('nav2',l);h=b+PASTA[l]
    lang=''.join(f'<a href="{b}{alt[i]}" lang="{HL[i]}" aria-label="{NL[i]}" title="{NL[i]}"{" aria-current=true" if i==l else ""}>{BAND[i]}</a>' for i in range(3))
    links=''.join(f'<a href="{h or "./"}#{a}">{n}</a>' for a,n in zip(ANC,N))
    av=''.join(f'<span>{x}</span>' for x in t('aviso',l))
    return f'''<a class="pular" href="#conteudo">{t('pular',l)}</a>
<div class="aviso"><div class="corre">{av}{av}<i aria-hidden="true">{av}{av}</i></div></div>
<header class="topo"><a class="marca" href="{h or './'}"><img src="{b}img/emblema.webp" width="60" height="43" alt=""><span>Souza Marrocos<small>{('Viagens e turismo','Viajes y turismo','Travel and tours')[l]}</small></span></a>
<nav class="links" aria-label="{t('menu',l)}">{links}</nav><div class="lang">{lang}</div>
<a class="bt bt-p" href="{wa(t('oi',l))}">{ZAP}<span>WhatsApp</span></a>
<button class="ham" aria-expanded="false" aria-controls="gaveta" aria-label="{t('menu',l)}"><i></i><i></i></button></header>
<div class="gaveta" id="gaveta" hidden><nav>{links}</nav><a class="bt" href="{wa(t('oi',l))}">{ZAP}{t('falar',l)}</a></div>'''
def chat(l):
    return f'''<button class="abre-chat" aria-expanded="false" aria-controls="chat">{ZAP}<span>{t('aj',l)}</span></button>
<div class="chat" id="chat" role="dialog" aria-label="{t('cn',l)}" hidden><div class="ch-t"><strong>{t('cn',l)}</strong><button class="ch-x" aria-label="{t('fec',l)}">×</button></div><div class="ch-c" aria-live="polite"></div></div>'''
def rodape(l,b):
    return f'''<footer class="fim"><div class="zel" aria-hidden="true"></div><div class="c fim-g"><div><div class="marca"><img src="{b}img/emblema.webp" width="90" height="65" alt=""><span>Souza Marrocos</span></div></div>
<div><h3>{t('nav2',l)[0]}</h3>{''.join(f'<a href="{b}{rurl(ID[k],l)}">{ID[k]["t"][l]}</a>' for k in('deserto-5','saara-3','casablanca','chefchaouen'))}</div>
<div><h3>{t('cont',l)}</h3><a href="tel:+{WA}">+351 910 066 840</a><a href="mailto:{MAIL}">{MAIL}</a><span>{t('hor',l)}</span></div>
<div><h3>{t('redes',l)}</h3><a href="https://www.instagram.com/souza_marrocos/">Instagram</a><a href="https://www.tiktok.com/@souza.marrocos">TikTok</a><a href="https://www.facebook.com/cledina.souza.Marrocos/">Facebook</a></div></div>
<p class="c fim-c">© 2027 Souza Marrocos</p></footer>'''
def sc(l,b):
    dados=json.dumps([dict(id=r['id'],f=r['f'],d=r['d'],t=r['t'][l],du=dur(r,l)) for r in R],ensure_ascii=False)
    op=dict(f=[[k,nome(k,l)] for k in('rak','fez','cas','aga')]+[['0',t('naosei',l)]],d=[[str(d),f"{d} {t('dias',l)[d>1]}"] for d in(1,2,3,5,6)]+[['0',t('naosei',l)]],q=[[x,x] for x in t('quem',l)],m=[[x,x] for x in t('meses',l)]+[['0',t('naosei',l)]])
    tx={k:t(k,l) for k in('msg','mk','co','cf','cr','q1','q2','q3','q4','enviar','bil_t')}
    return f'<script>window.SM={{r:{dados},o:{json.dumps(op,ensure_ascii=False)},t:{json.dumps(tx,ensure_ascii=False)},wa:"{WA}"}}</script>'
def pagina(l,b,cam,alt,tit,desc,corpo,classe,extra='',img='img/og.jpg'):
    hl=''.join(f'<link rel="alternate" hreflang="{HL[i]}" href="{BASE}{alt[i]}">' for i in range(3))+f'<link rel="canonical" href="{BASE}{cam}">'
    return f'''<!doctype html><html lang="{HL[l]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>{e(tit)}</title><meta name="description" content="{e(desc)}"><meta name="robots" content="noindex"><meta name="theme-color" content="#a3150f">
<meta property="og:title" content="{e(tit)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{BASE}{img}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
{hl}<link rel="icon" href="{b}img/favicon.png"><link rel="apple-touch-icon" href="{b}img/apple-touch-icon.png">
<link rel="preload" href="{b}fonts/anybody.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="{b}css/v2.css?v={V}">{extra}</head>
<body class="{classe}">{topo(l,b,alt,classe)}<main id="conteudo">{corpo}</main>{rodape(l,b)}{chat(l)}{sc(l,b)}<script src="{b}js/v2.js?v={V}" defer></script></body></html>'''
def tipo(r): return 'um' if r['d']==1 else 'cidade' if r['id'] in('chefchaouen',) else 'deserto cidade' if r['id'] in('casablanca','marrakech-fez','agafay') else 'deserto'
def pvalor(r,l): return wa(f"{t('valm',l)} {r['t'][l]} ({dur(r,l)}).")
def cartao(r,l,b):
    inc=''.join(f'<li>{I[k][l]}</li>' for k in [k for k in r['inc'] if k in('luxo','haima','camelo','camelo1','azul','privado','trilha','ape','motorista','show','noites5','argan','guialocal')][:3])
    st=' · '.join(nome(k,l) for k in dict.fromkeys(r['st']))
    return f'''<article class="cartao" data-d="{r['d']}" data-f="{r['f']}" data-t="{tipo(r)}"><a class="ca-f" href="{b}{rurl(r,l)}" tabindex="-1" aria-hidden="true"><img src="{b}img/r-{r['id']}.webp" width="800" height="1000" loading="lazy" alt=""><span class="cd">{dur(r,l)}</span></a>
<div class="ca-c"><span class="ca-s">{t('saida',l)} {nome(r['f'],l)}</span><h3><a href="{b}{rurl(r,l)}">{e(r['t'][l])}</a></h3><p>{st}</p><ul>{inc}</ul><div class="ca-b"><a class="bt" href="{b}{rurl(r,l)}">{t('verr',l)}</a><a class="lk" href="{pvalor(r,l)}">{t('pv',l)}</a></div></div></article>'''
SET=f'<div class="setas"><button data-v="-1" aria-label="&lt;">{SETA}</button><button data-v="1" aria-label="&gt;">{SETA}</button></div>'
def home(l):
    b='../' if l else '';alt=PASTA
    sl=''
    for i,(k,w,h,p,c,u) in enumerate(t('ban',l)):
        u=u if u[0]=='#' else b+rurl(ID[u],l)
        H='h1' if i==0 else 'h2'
        if k=='camelos': art=f'<div class="cor"></div><span class="pal" style="--n:{len(w)}" aria-hidden="true">{w}</span><img class="rec" src="{b}img/c-camelos.webp" alt="" loading="lazy">'
        else:
            pic=lambda x,a:f'<picture><source media="(max-width:800px)" srcset="{b}img/{x}-{k}-m.webp"><img class="{a}" src="{b}img/{x}-{k}.webp" alt=""{"" if i==0 else " loading=lazy"}></picture>'
            art=pic('b','fu')+f'<span class="pal" style="--n:{len(w)}" aria-hidden="true">{w}</span>'+pic('f','fr')
        sl+=f'<div class="slide s-{k}{" on" if i==0 else ""}"{"" if i==0 else " aria-hidden=true inert"}><div class="arte">{art}</div><div class="c tx"><{H}>{h}</{H}><p>{p}</p><a class="bt" href="{u}">{c}</a></div></div>'
    dots=''.join(f'<button aria-label="{x[2]}"{" aria-current=true" if i==0 else ""}><i></i></button>' for i,x in enumerate(t('ban',l)))
    sel=lambda n,q,os:f'<label><span>{q}</span><select name="{n}">{"".join(f"<option value={v}>{x}</option>" for v,x in os)}</select></label>'
    busca=f'<form class="busca" id="busca">{sel("f",t("q1",l),[("0",t("qq",l))]+[(k,nome(k,l)) for k in("rak","fez","cas","aga")])}{sel("d",t("q2",l),[("0",t("qd",l))]+[(d,str(d)+" "+t("dias",l)[d>1]) for d in(1,2,3,5,6)])}<button class="bt">{t("bus",l)}</button></form>'
    tabs=''.join(f'<button data-t="{k}" aria-pressed="{"true" if k=="" else "false"}">{x}</button>' for k,x in zip(['','deserto','cidade','um'],t('tabs',l)))
    dk=['casablanca','chefchaouen','marrakech','agadir','ourika','ouzoud'];du=['saara-3','chefchaouen','marrakech','marrakech-fez','ourika','ouzoud']
    des=''.join(f'<a href="{b}{rurl(ID[u],l)}"><img src="{b}img/{"h" if i in(0,3) else "r"}-{k}.webp" loading="lazy" alt=""><span><strong>{x}</strong>{y}</span></a>' for i,(k,u,(x,y)) in enumerate(zip(dk,du,t('des',l))))
    exp=''.join(f'<li><img src="{b}img/e-{k}.webp" class="e-{k}" loading="lazy" alt=""><strong>{h}</strong><p>{p}</p></li>' for k,h,p in t('exp',l))
    pas=''.join(f'<li><b>{i+1}</b><strong>{h}</strong><p>{p}</p></li>' for i,(h,p) in enumerate(t('passos',l)))
    gal=''.join(f'<img src="{b}img/g{i}.webp" height="560" loading="lazy" alt="{t("foto",l)}">' for i in range(1,13));gal2=gal.replace(f'alt="{t("foto",l)}"','alt=""')
    ba2=''.join(f'<a class="mb mb-{k}" href="{wa(t("msg",l)+" "+h+".")}"><img src="{b}img/c-{k}.webp" loading="lazy" alt=""><span><em>{kk}</em><strong>{h}</strong><span>{p}</span><u>{t("falar",l)}</u></span></a>' for k,kk,h,p in t('ba2',l))
    faq=''.join(f'<details{" open" if i==0 else ""}><summary>{q}</summary><p>{a}</p></details>' for i,(q,a) in enumerate(t('faq',l)))
    r5=ID['deserto-5']
    ld={"@context":"https://schema.org","@type":"TravelAgency","name":"Souza Marrocos","url":"https://souzamarrocos.com/","telephone":"+351910066840","email":MAIL,"areaServed":"Morocco","knowsLanguage":["pt","es","en"],"sameAs":["https://www.instagram.com/souza_marrocos/","https://www.facebook.com/cledina.souza.Marrocos/"]}
    corpo=f'''<section class="hero" aria-roledescription="carousel">{sl}<div class="dots">{dots}</div></section><div class="c">{busca}</div>
<section id="roteiros"><div class="c cab"><div><p class="k">{t('rk',l)}</p><h2>{t('rt',l)}</h2></div><div class="tabs">{tabs}</div>{SET}</div><div class="trilho lista">{''.join(cartao(r,l,b) for r in R)}</div><div class="c nada" hidden><p>{t('nada',l)}</p><a class="bt" href="{wa(t('msg',l))}">{ZAP}{t('falar',l)}</a></div></section>
<section class="c"><div class="b5"><img src="{b}img/h-deserto-5.webp" loading="lazy" alt=""><div><p class="k">{t('b5k',l)}</p><h2>{t('b5t',l)}</h2><ul>{''.join(f'<li>{I[k][l]}</li>' for k in('transfer','luxo','camelo','sand','henna','trajes'))}</ul><a class="bt" href="{b}{rurl(r5,l)}">{t('verr',l)}</a></div></div></section>
<section id="destinos"><div class="c"><p class="k">{t('dk',l)}</p><h2>{t('dt',l)}</h2><div class="mos">{des}</div></div></section>
<section class="viver"><div class="zel" aria-hidden="true"></div><div class="c cab"><div><p class="k">{t('ik',l)}</p><h2>{t('it',l)}</h2></div>{SET}</div><ul class="trilho exp">{exp}</ul></section>
<section id="como"><div class="c"><p class="k">{t('ck',l)}</p><h2>{t('ctt',l)}</h2><ol class="passos">{pas}</ol></div></section>
<section id="cledina" class="cle"><div class="zel" aria-hidden="true"></div><div class="c"><img src="{b}img/c-cledina.webp" loading="lazy" alt="Cledina Souza"><div><p class="k">{t('clk',l)}</p><h2>{t('cle_t',l)}</h2>{''.join(f'<p>{x}</p>' for x in t('cle_p',l))}<p class="seg">{t('seg',l)}</p><a class="bt" href="https://www.instagram.com/souza_marrocos/">{t('insta',l)}</a></div></div></section>
<section class="gente"><div class="c cab"><div><p class="k">{t('gk',l)}</p><h2>{t('gal_t',l)}</h2></div><button class="pausa" data-a="{t('pausa',l)}" data-b="{t('toca',l)}">{t('pausa',l)}</button></div><div class="fita"><div class="tr">{gal}<span aria-hidden="true">{gal2}</span></div></div></section>
<section class="c duo">{ba2}</section>
<section id="duvidas"><div class="c fq"><div><p class="k">{t('fk',l)}</p><h2>{t('faq_t',l)}</h2><h3>{t('mais_t',l)}</h3><p class="mais">{''.join(f'<a href="{wa(t("oi",l)+" ("+x+")")}">{x}</a>' for x in t('mais',l))}</p></div><div>{faq}</div></div></section>
<section class="final"><img src="{b}img/noite.webp" loading="lazy" alt=""><div class="c"><p class="k">{t('fik',l)}</p><h2>{t('fit',l)}</h2><a class="bt" href="{wa(t('oi',l))}">{ZAP}{t('falar',l)}</a></div></section>'''
    return pagina(l,b,PASTA[l],alt,t('titulo',l),t('desc',l),corpo,'home',f'<script type="application/ld+json">{json.dumps(ld)}</script>')
def rota(r,l):
    b='../../../' if l else '../../';alt=[rurl(r,i) for i in range(3)]
    st=list(dict.fromkeys(r['st']));xs=[xy(k)[0] for k in st];ys=[xy(k)[1] for k in st]
    cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2;w=max(max(xs)-min(xs),max(ys)-min(ys),150)+215
    vb=f'{cx-w/2:.0f} {cy-w*.37:.0f} {w:.0f} {w*.74:.0f}'
    dd=''.join(f'<details{" open" if i<2 else ""}><summary><b>{i+1}</b>{e(a[l])}</summary><p>{e(x[l])}</p></details>' for i,(a,x) in enumerate(r['days']))
    li=lambda ks:''.join(f'<li>{I[k][l]}</li>' for k in ks)
    k=R.index(r);ou=[R[(k+j)%len(R)] for j in range(1,6)];m=pvalor(r,l)
    corpo=f'''<section class="c rh"><div class="rh-t"><a class="volta" href="{b}{PASTA[l] or './'}#roteiros">{SETA}{t('nav2',l)[0]}</a><h1>{e(r['t'][l])}</h1><p>{e(r['i'][l])}</p></div>
<div class="rg"><img src="{b}img/h-{r['id']}.webp" alt="" fetchpriority="high">{''.join(f'<img src="{b}img/{g}.webp" alt="" class="{g}">' for g in r['g'][:2])}</div></section>
<section class="c rb"><div><h2>{t('dd',l)}</h2><div class="dd">{dd}</div><div class="ri"><div><h2>{t('inclui',l)}</h2><ul class="sim">{li(r['inc'])}</ul></div><div><h2>{t('naoinc',l)}</h2><ul class="nao">{li(r['no'])}</ul></div></div></div>
<aside><div class="caixa"><div class="ceu">{mapa(l,st,traco(r),vb)}</div><dl><div><dt>{t('dur',l)}</dt><dd>{dur(r,l)}</dd></div><div><dt>{t('sai',l)}</dt><dd>{nome(r['st'][0],l)}</dd></div><div><dt>{t('che',l)}</dt><dd>{nome(r['st'][-1],l)}</dd></div><div><dt>{t('idi',l)}</dt><dd>{t('idv',l)}</dd></div></dl><a class="bt" href="{m}">{ZAP}{t('valor',l)}</a></div></aside></section>
<section><div class="c cab"><h2>{t('outros',l)}</h2>{SET}</div><div class="trilho">{''.join(cartao(x,l,b) for x in ou)}</div></section>
<div class="barra"><span><b>{e(r['t'][l])}</b>{dur(r,l)}</span><a class="bt" href="{m}">{ZAP}{t('pv',l)}</a></div>'''
    return pagina(l,b,rurl(r,l),alt,f"{r['t'][l]}, {dur(r,l)} | Souza Marrocos",r['i'][l],corpo,'rota-p',img=f"img/h-{r['id']}.webp")
def grava(p,x): os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'w').write(x)
for l in range(3):
    grava(f'{S}/{PASTA[l]}index.html',home(l))
    for r in R: grava(f'{S}/{rurl(r,l)}index.html',rota(r,l))
open(S+'/llms.txt','w').write('# Souza Marrocos\nAgencia de viagens no Marrocos. WhatsApp +351 910 066 840.\n\n'+'\n'.join(f"- {r['t'][0]} ({dur(r,0)}): {r['i'][0]}" for r in R))
print('ok',1+len(R),'x 3')
