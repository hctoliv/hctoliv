(function () {
  'use strict';

  var ZAP = 'https://wa.me/551143375900?text=';
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sem zoom no celular (pinça e toque duplo). Sem listener touchmove: a rolagem do iPhone fica livre.
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });

  function link(msg) { return ZAP + encodeURIComponent(msg); }

  // ---------- Onde dói ----------
  var casos = {
    dor: {
      tag: 'Dor de dente',
      txt: 'Dor não é para ser aguentada. Conte desde quando dói e onde, e a equipe busca o primeiro horário possível.',
      msg: 'Olá! Estou com dor de dente e queria uma avaliação o quanto antes.'
    },
    canal: {
      tag: 'Tratamento de canal',
      txt: 'Muita gente adia o canal por medo e convive com a dor. Antes de qualquer coisa, a dentista avalia e explica cada etapa.',
      msg: 'Olá! Me disseram que preciso fazer canal e queria uma avaliação.'
    },
    sensivel: {
      tag: 'Dente sensível',
      txt: 'Sentir dor com gelado, quente ou doce tem causa, e a causa precisa ser vista. Marque uma avaliação.',
      msg: 'Olá! Estou com o dente sensível e queria marcar uma avaliação.'
    },
    clarear: {
      tag: 'Clareamento',
      txt: 'Antes de clarear, a dentista avalia seus dentes e gengiva e indica o tipo de clareamento para o seu caso.',
      msg: 'Olá! Quero clarear meus dentes. Como funciona a avaliação?'
    },
    sorriso: {
      tag: 'Estética do sorriso',
      txt: 'Formato, cor, tamanho dos dentes: diga o que te incomoda quando você sorri e a gente conversa sobre as opções.',
      msg: 'Olá! Quero mudar algumas coisas no meu sorriso e queria uma avaliação.'
    },
    tempo: {
      tag: 'Faz tempo',
      txt: 'Sem sermão. Uma avaliação mostra como estão seus dentes hoje e o que vale fazer primeiro.',
      msg: 'Olá! Faz tempo que não vou ao dentista e queria marcar uma avaliação.'
    }
  };
  var chips = document.querySelectorAll('.chip');
  var respTag = document.getElementById('respTag');
  var respTxt = document.getElementById('respTxt');
  var respMsg = document.getElementById('respMsg');
  var respBtn = document.getElementById('respBtn');
  function caso(k) {
    var c = casos[k];
    respTag.textContent = c.tag;
    respTxt.textContent = c.txt;
    respMsg.textContent = c.msg;
    respBtn.href = link(c.msg);
    chips.forEach(function (b) {
      var on = b.getAttribute('data-k') === k;
      b.classList.toggle('ativo', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      caso(b.getAttribute('data-k'));
      if (window.gsap && !reduz) gsap.fromTo('.resposta', { y: 10, opacity: .6 }, { y: 0, opacity: 1, duration: .45, ease: 'power2.out' });
    });
  });
  caso('dor');

  // ---------- Medo ----------
  var range = document.getElementById('medoRange');
  var medoNum = document.getElementById('medoNum');
  var medoTxt = document.getElementById('medoTxt');
  function medo() {
    var v = +range.value;
    medoNum.textContent = v;
    var t;
    if (v <= 2) t = 'Ótimo. Então é só escolher o horário e resolver.';
    else if (v <= 5) t = 'Normal. Pergunte o que quiser antes de sentar na cadeira: a equipe explica o que vai ser feito.';
    else if (v <= 8) t = 'Muita gente adia o tratamento por isso. Conte para a gente na mensagem: a equipe explica cada etapa antes de começar.';
    else t = 'Então comece só com uma conversa. Diga na mensagem que você tem muito medo. Ninguém aqui vai achar exagero.';
    medoTxt.textContent = t;
  }
  range.addEventListener('input', medo);
  medo();

  // ---------- Tratamentos (painel do elevador) ----------
  var trat = [
    ['Avaliação', 'O começo de qualquer tratamento. A dentista examina, conversa com você e explica o que precisa ser feito e em que ordem.', 'Olá! Quero agendar uma avaliação.', 'consultorio-janela'],
    ['Urgência 24 horas', 'Dente quebrado, prótese que soltou, dor forte de madrugada: a Moriá atende 24 horas. Mande mensagem contando o que aconteceu.', 'Olá! Estou com uma urgência odontológica. Podem me atender agora?', 'recepcao-moria'],
    ['Canal', 'Quando a polpa do dente está inflamada ou infeccionada, o canal trata o dente e tira a dor. A dentista explica cada etapa antes.', 'Olá! Preciso de uma avaliação para tratamento de canal.', 'canal-limas'],
    ['Clareamento', 'Dentes mais claros com acompanhamento da dentista, depois de avaliar se o clareamento é indicado para você.', 'Olá! Quero saber sobre clareamento dental.', 'clareamento-moldeira'],
    ['Implantes', 'Para repor dentes perdidos. A avaliação mostra se o implante é indicado no seu caso e como fica o planejamento.', 'Olá! Quero saber sobre implante dentário.', 'consultorio-luz'],
    ['Dentaduras e pontes', 'Próteses para devolver mastigação e sorriso. Também atendemos conserto e ajuste de prótese.', 'Olá! Quero saber sobre dentadura ou ponte.', 'estojo-moria'],
    ['Estética do sorriso', 'Ajustes de cor, forma e proporção dos dentes, planejados com você a partir do que te incomoda no sorriso.', 'Olá! Quero saber sobre estética do sorriso.', 'parede-moria'],
    ['Outras especialidades', 'A Moriá atende todas as especialidades. Conte o que você precisa e a equipe responde como pode te atender.', 'Olá! Queria saber se vocês fazem um tratamento.', 'consultorio-janela']
  ];
  var botoes = document.querySelectorAll('.botao');
  var telaNum = document.getElementById('telaNum');
  var telaTit = document.getElementById('telaTit');
  var telaTxt = document.getElementById('telaTxt');
  var telaBtn = document.getElementById('telaBtn');
  var telaFoto = document.getElementById('telaFoto');
  function tela(i) {
    telaNum.textContent = '0' + (i + 1);
    telaTit.textContent = trat[i][0];
    telaTxt.textContent = trat[i][1];
    telaBtn.href = link(trat[i][2]);
    if (telaFoto) telaFoto.src = 'img/' + trat[i][3] + '.webp';
    botoes.forEach(function (b, j) {
      b.classList.toggle('aceso', j === i);
      b.setAttribute('aria-selected', j === i ? 'true' : 'false');
    });
  }
  botoes.forEach(function (b, i) {
    b.addEventListener('click', function () {
      tela(i);
      if (window.gsap && !reduz) gsap.fromTo('.tela h3, .tela p', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .4, stagger: .05 });
    });
  });
  tela(0);

  // ---------- Fotos do hero em sequência ----------
  var slides = document.querySelectorAll('#heroSlides img');
  var si = 0;
  if (slides.length) {
    slides[0].classList.add('on');
    if (!reduz) setInterval(function () {
      slides[si].classList.remove('on');
      si = (si + 1) % slides.length;
      slides[si].classList.add('on');
    }, 4200);
  }

  // ---------- Visor do hero: sobe do T ao 17 e para um pouco ----------
  var cartaoNum = document.getElementById('cartaoNum');
  if (cartaoNum && !reduz) {
    var andarC = 17;
    (function passo() {
      andarC = andarC >= 17 ? 0 : andarC + 1;
      cartaoNum.textContent = andarC === 0 ? 'T' : andarC;
      setTimeout(passo, andarC === 17 ? 5000 : 160);
    })();
  }

  // ---------- Andar atual ----------
  var andar = document.getElementById('andar');
  var andarNum = document.getElementById('andarNum');
  var ultimo = 0, timer;
  function atualizaAndar() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var y = window.scrollY || window.pageYOffset;
    var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    var n = Math.round(p * 17);
    andarNum.textContent = n === 0 ? 'T' : String(n);
    if (y > ultimo + 2) {
      andar.classList.add('subindo');
      clearTimeout(timer);
      timer = setTimeout(function () { andar.classList.remove('subindo'); }, 400);
    }
    ultimo = y;
  }
  window.addEventListener('scroll', atualizaAndar, { passive: true });
  atualizaAndar();

  // ---------- Movimento (GSAP + ScrollTrigger + Lenis) ----------
  function iniciaMovimento() {
    var temGsap = window.gsap && window.ScrollTrigger;
    var el = document.getElementById('elevador');

    if (!temGsap || reduz) {
      document.documentElement.classList.add('sem-abertura');
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    var lenis = null;
    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) {
          var id = a.getAttribute('href');
          if (id.length < 2) return;
          var alvo = document.querySelector(id);
          if (!alvo) return;
          e.preventDefault();
          lenis.scrollTo(alvo, { offset: -60 });
        });
      });
    }

    // Abertura: o visor sobe do T ao 17 e as portas abrem
    var visorNum = document.getElementById('visorNum');
    var jaViu = false;
    try { jaViu = sessionStorage.getItem('moria-elevador') === '1'; sessionStorage.setItem('moria-elevador', '1'); } catch (e) {}
    var tl = gsap.timeline();
    if (jaViu) {
      el.style.display = 'none';
    } else {
      if (lenis) lenis.stop();
      var cont = { v: 0 };
      tl.to(cont, {
        v: 17, duration: 1.5, ease: 'power1.inOut',
        onUpdate: function () { var n = Math.round(cont.v); visorNum.textContent = n === 0 ? 'T' : n; }
      })
        .to('.visor', { scale: .9, opacity: 0, duration: .3 }, '+=.25')
        .to('.porta-esq', { xPercent: -100, duration: 1, ease: 'power3.inOut' }, '<.1')
        .to('.porta-dir', { xPercent: 100, duration: 1, ease: 'power3.inOut' }, '<')
        .add(function () { el.style.display = 'none'; if (lenis) lenis.start(); });
    }

    // Hero
    tl.from('.hero h1 .linha > span', { yPercent: 110, duration: 1.1, stagger: .12, ease: 'power4.out' }, jaViu ? 0 : '-=.75')
      .from('.hero .sobretitulo, .hero-sub, .hero-acoes', { y: 20, opacity: 0, duration: .8, stagger: .08 }, '-=.7')
      .from('.hero-janela', { y: 60, opacity: 0, scale: .96, duration: 1.1, ease: 'power3.out' }, '-=1');

    // O traço do monte se desenha
    document.querySelectorAll('.hero-monte .traco').forEach(function (p, i) {
      var L = p.getTotalLength();
      p.style.strokeDasharray = L;
      p.style.strokeDashoffset = L;
      tl.to(p, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut' }, (jaViu ? .2 : 1.8) + i * .3);
    });
    gsap.to('.hero-monte', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // Títulos e blocos entram ao rolar
    gsap.utils.toArray('.sec-cab, .medo-in > *, .caminho-cab, .historia-texto > *, .visite-texto > *').forEach(function (n) {
      gsap.from(n, { y: 34, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 88%' } });
    });
    gsap.from('.chip', { y: 18, opacity: 0, duration: .5, stagger: .06, scrollTrigger: { trigger: '.chips', start: 'top 85%' } });
    gsap.from('.resposta', { y: 40, opacity: 0, duration: .9, scrollTrigger: { trigger: '.resposta', start: 'top 88%' } });
    gsap.from('.botao', { scale: .6, opacity: 0, duration: .5, stagger: .06, ease: 'back.out(2)', scrollTrigger: { trigger: '.botoeira', start: 'top 85%' } });
    gsap.utils.toArray('.galeria figure').forEach(function (f, i) {
      gsap.from(f, { y: 60, opacity: 0, duration: 1, delay: (i % 2) * .12, ease: 'power3.out', scrollTrigger: { trigger: f, start: 'top 90%' } });
      gsap.fromTo(f.querySelector('img'), { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.from('.cards-aval blockquote', { y: 40, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.cards-aval', start: 'top 85%' } });
    gsap.from('.historia-foto', { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'power3.inOut', scrollTrigger: { trigger: '.historia-foto', start: 'top 80%' } });
    gsap.from('.num-grande', { opacity: 0, letterSpacing: '.3em', duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.num-grande', start: 'top 85%' } });

    // O caminho: trilho horizontal fixo no desktop, lista no celular
    var mm = gsap.matchMedia();
    mm.add('(min-width: 701px)', function () {
      var trilho = document.getElementById('trilho');
      function dist() { return Math.max(0, trilho.scrollWidth - window.innerWidth); }
      gsap.to(trilho, {
        x: function () { return -dist(); },
        ease: 'none',
        scrollTrigger: { trigger: '.caminho', start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
      });
    });
    mm.add('(max-width: 700px)', function () {
      gsap.utils.toArray('.parada').forEach(function (p) {
        gsap.from(p, { y: 50, opacity: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 88%' } });
      });
    });

    ScrollTrigger.refresh();
  }

  // Se o GSAP não carregar em 5 s, abre a página sem a animação do elevador
  setTimeout(function () { if (!window.gsap) document.documentElement.classList.add('sem-abertura'); }, 5000);

  if (document.readyState === 'complete') iniciaMovimento();
  else window.addEventListener('load', iniciaMovimento);
})();
