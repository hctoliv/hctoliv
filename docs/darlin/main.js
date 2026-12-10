(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  /* ---------- sem zoom no celular (pinça e toque duplo) ---------- */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });

  /* ---------- WhatsApp com mensagem pronta ---------- */
  var msg = encodeURIComponent('Oi, Dalin! Vim pelo seu site e quero um orçamento de publi para a minha marca.');
  document.querySelectorAll('.js-wa').forEach(function (a) { a.href = 'https://wa.me/5521960153446?text=' + msg; });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  /* ---------- botão flutuante: some no hero e no final ---------- */
  var wa = document.querySelector('.wa-float');
  var hero = document.querySelector('.hero');
  var fin = document.querySelector('.final');
  if (wa && hero && fin && 'IntersectionObserver' in window) {
    var vis = { h: true, f: false };
    var upd = function () { wa.classList.toggle('show', !vis.h && !vis.f); };
    new IntersectionObserver(function (en) { vis.h = en[0].isIntersecting; upd(); }, { threshold: .1 }).observe(hero);
    new IntersectionObserver(function (en) { vis.f = en[0].isIntersecting; upd(); }, { threshold: .2 }).observe(fin);
  }

  /* ---------- reels rodando: garante o play no iPhone e pausa fora da tela ---------- */
  document.querySelectorAll('.phone__video').forEach(function (v) {
    v.muted = true;
    var tryPlay = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    tryPlay();
    document.addEventListener('touchstart', tryPlay, { once: true, passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { en[0].isIntersecting ? tryPlay() : v.pause(); }, { threshold: .05 }).observe(v);
    }
  });

  /* ---------- nichos (dados reais dos reels) ---------- */
  var niches = [
    { img: 'img/publi-pizza.webp', brand: 'Dom Pizza Quadrada', views: '2,2 mi', link: 'https://www.instagram.com/reel/Dgqj9FhO6Wn/', alt: 'Publi da Dom Pizza Quadrada',
      desc: 'Rodízio de pizza na zona oeste. A Mamãe entregou a caixa para dois motoboys na porta: “Marque seu amigo motoboy que curte caixinha”.' },
    { img: 'img/publi-academia.webp', brand: 'Iron X CT', views: '2,2 mi', link: 'https://www.instagram.com/reel/Dgcxe3HhyoF/', alt: 'Publi da academia Iron X CT',
      desc: 'Academia. A Mamãe passou a catraca de salto e roupa dourada e fez o show na recepção.' },
    { img: 'img/publi-motos.webp', brand: 'Alocamérica Motos', views: '1,5 mi', link: 'https://www.instagram.com/reel/DgSMyrfBDIF/', alt: 'Publi da Alocamérica Motos',
      desc: 'Loja de motos. A Mamãe subiu numa BMW S 1000 RR com a bolsa rosa no guidão: “Marque seu amigo motoboy”.' },
    { img: 'img/publi-jeans.webp', brand: 'Malimania Jeans', views: '1,4 mi', link: 'https://www.instagram.com/reel/Dgg8-z7uAQg/', alt: 'Publi da Malimania Jeans',
      desc: 'Moda jeans. A Mamãe provou o conjunto branco dentro da loja e saiu com a sacola: “Marque seu amigo que é casado”.' },
    { img: 'img/publi-clinica.webp', brand: 'Dra. Letícia Galvão', views: '366 mil', link: 'https://www.instagram.com/reel/Dgu2djfO-AA/', alt: 'Publi da clínica Dra. Letícia Galvão',
      desc: 'Estética. Cena gravada na recepção da clínica, com o preenchimento no meio da história.' },
    { img: 'img/publi-loja.webp', brand: '7X The Original', views: '516 mil', link: 'https://www.instagram.com/reel/DghCMUIuO68/', alt: 'Publi da loja 7X The Original',
      desc: 'Moda masculina. A Mamãe de gorro de Natal no meio das araras, com a peça da loja em destaque.' }
  ];
  var nImg = document.getElementById('nicheImg');
  var nBrand = document.getElementById('nicheBrand');
  var nViews = document.getElementById('nicheViews');
  var nDesc = document.getElementById('nicheDesc');
  var nLink = document.getElementById('nicheLink');
  niches.forEach(function (n) { var i = new Image(); i.src = n.img; });
  function setNiche(i) {
    var n = niches[i];
    var apply = function () {
      nImg.src = n.img; nImg.alt = n.alt; nBrand.textContent = n.brand;
      nViews.textContent = n.views; nDesc.textContent = n.desc; nLink.href = n.link;
    };
    if (hasGsap && !reduce) {
      var g = window.gsap;
      g.timeline()
        .to(['.phone--niche', '.niche__card'], { y: 20, opacity: 0, duration: .18, ease: 'power2.in' })
        .add(apply)
        .to('.phone--niche', { y: 0, opacity: 1, rotate: (i % 2 ? 3 : -3), duration: .5, ease: 'back.out(2)' })
        .to('.niche__card', { y: 0, opacity: 1, duration: .4, ease: 'power3.out' }, '<.05');
    } else { apply(); }
  }
  document.querySelectorAll('.niche__chips button').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.getAttribute('aria-selected') === 'true') return;
      document.querySelectorAll('.niche__chips button').forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      setNiche(+b.dataset.n);
    });
  });

  /* ---------- dinheiro voando ---------- */
  var cashBox = document.querySelector('.cash');
  function rain(n) {
    if (reduce || !hasGsap || !cashBox) return;
    var g = window.gsap;
    for (var i = 0; i < n; i++) {
      var b = document.createElement('div');
      b.className = 'bill';
      b.textContent = '$';
      cashBox.appendChild(b);
      var x = Math.random() * window.innerWidth;
      g.set(b, { x: x, y: -60, rotate: Math.random() * 360 });
      g.to(b, {
        y: window.innerHeight + 80, x: x + (Math.random() * 240 - 120), rotate: '+=' + (Math.random() * 540 - 270),
        duration: 1.6 + Math.random() * 1.4, delay: Math.random() * .5, ease: 'power1.in',
        onComplete: (function (el) { return function () { el.remove(); }; })(b)
      });
    }
  }
  document.querySelectorAll('.js-cash').forEach(function (a) {
    a.addEventListener('click', function () { rain(26); });
  });

  /* ---------- botão "Não" que foge ---------- */
  var run = document.querySelector('.js-run');
  if (run) {
    var fugas = ['Não', 'Tem certeza?', 'A Mamãe banca', 'Pensa bem', 'Vai querer sim'];
    var k = 0;
    var flee = function (e) {
      if (e) e.preventDefault();
      k++;
      var dx = (Math.random() * 2 - 1) * Math.min(160, window.innerWidth * .3);
      var dy = (Math.random() * 2 - 1) * 70;
      run.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (Math.random() * 16 - 8) + 'deg)';
      run.textContent = fugas[k % fugas.length];
      if (k >= 4) {
        run.textContent = 'Tá bom, chama no Zap';
        run.style.transform = 'none';
        run.classList.remove('btn--ghost'); run.classList.add('btn--black');
        run.removeEventListener('pointerenter', flee);
        run.onclick = function () { rain(30); window.open(document.querySelector('.js-wa').href, '_blank', 'noopener'); };
      }
    };
    run.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') flee(e); });
    run.addEventListener('click', function (e) { if (k < 4) flee(e); });
  }

  function br(n) { return Math.round(n).toLocaleString('pt-BR'); }

  if (!hasGsap || reduce) {
    document.querySelectorAll('.count').forEach(function (el) { el.textContent = br(+el.dataset.to); });
    var l0 = document.querySelector('.loader'); if (l0) l0.remove();
    return;
  }

  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);

  /* ---------- Lenis ---------- */
  var lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        var t = id.length > 1 ? document.querySelector(id) : null;
        if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -70 }); }
      });
    });
  }

  /* ---------- abertura ---------- */
  if (lenis) lenis.stop();
  gsap.set('.hero__title .w', { yPercent: 110, rotate: 4, opacity: 0 });
  var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.from('.loader__small', { opacity: 0, y: 10, duration: .4 })
    .from('.loader__big span', { yPercent: 100, opacity: 0, stagger: .12, duration: .7 }, '-=.1')
    .to('.loader', { clipPath: 'circle(0% at 50% 50%)', duration: .9, ease: 'power3.inOut' }, '+=.45')
    .set('.loader', { display: 'none' })
    .add(function () { rain(18); }, '<')
    .to('.hero__title .w', { yPercent: 0, rotate: 0, opacity: 1, stagger: .1, duration: .9, ease: 'back.out(1.6)' }, '-=.5')
    .from('.phone--front', { y: 140, rotate: 18, opacity: 0, duration: 1.1, ease: 'back.out(1.4)' }, '<.1')
    .from('.phone--back', { y: 120, rotate: -24, opacity: 0, duration: 1.1, ease: 'back.out(1.4)' }, '<.12')
    .from('.seal', { scale: 0, rotate: -90, duration: .8, ease: 'back.out(2)' }, '<.3')
    .from('.sticker', { scale: 0, duration: .6, ease: 'back.out(2.5)' }, '<.15')
    .from('.hero .tag, .hero__lead, .hero__ctas', { y: 30, opacity: 0, stagger: .08, duration: .7 }, '<')
    .from('.top', { y: -80, duration: .7 }, '<')
    .add(function () { if (lenis) lenis.start(); });

  /* hero: celulares se afastam ao rolar */
  gsap.to('.phone--front', { y: -80, rotate: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.phone--back', { y: -30, rotate: -16, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* marca-texto desenha quando entra */
  gsap.utils.toArray('.title mark').forEach(function (m) {
    gsap.fromTo(m, { '--mk': 0 }, { '--mk': 1, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: m, start: 'top 85%' } });
  });

  /* títulos e textos sobem */
  gsap.utils.toArray('.title, .tag:not(.hero .tag), .who__text p:not(.tag), .chips, .bank__sub, .reels__sub, .loyal__head p:not(.tag)').forEach(function (el) {
    gsap.from(el, { y: 36, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  /* polaroides caem na mesa */
  gsap.utils.toArray('.pola').forEach(function (p, i) {
    gsap.from(p, { y: -120, rotate: (i % 2 ? 25 : -25), opacity: 0, duration: .9, ease: 'back.out(1.3)',
      scrollTrigger: { trigger: '.who__wall', start: 'top 80%' }, delay: i * .12 });
  });

  /* extrato: o papel sai da impressora */
  var paper = document.querySelector('.receipt__paper');
  gsap.from(paper, { yPercent: -100, duration: 1.6, ease: 'steps(14)', scrollTrigger: { trigger: '.receipt', start: 'top 75%' } });
  gsap.from('.r-lines li', { opacity: 0, x: -10, stagger: .12, duration: .3, scrollTrigger: { trigger: '.receipt', start: 'top 60%' } });
  var c = document.querySelector('.count');
  if (c) {
    var o = { v: 0 };
    gsap.to(o, { v: +c.dataset.to, duration: 2.4, ease: 'power2.out', scrollTrigger: { trigger: '.r-total', start: 'top 90%' },
      onUpdate: function () { c.textContent = br(o.v); }, onComplete: function () { c.textContent = br(+c.dataset.to); rain(8); } });
  }
  gsap.from('.bank__aud', { y: 40, opacity: 0, duration: .8, scrollTrigger: { trigger: '.bank__aud', start: 'top 88%' } });

  /* nicho */
  gsap.from('.niche__chips button', { y: 30, opacity: 0, stagger: .06, duration: .6, ease: 'back.out(2)', scrollTrigger: { trigger: '.niche__chips', start: 'top 88%' } });
  gsap.from('.phone--niche', { y: 80, rotate: -14, opacity: 0, duration: 1, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.niche__result', start: 'top 80%' } });
  gsap.from('.niche__card', { x: 60, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.niche__result', start: 'top 80%' } });

  /* publis: horizontal preso no desktop */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 960px)', function () {
    var sec = document.querySelector('.reels');
    var track = document.querySelector('.reels__track');
    sec.classList.add('is-pinned');
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    var tw = gsap.to(track, { x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
    var tilt = gsap.utils.toArray('.rc .phone').map(function (ph, i) {
      return gsap.fromTo(ph, { rotate: (i % 2 ? 4 : -4) }, { rotate: (i % 2 ? -4 : 4), ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top top', end: function () { return '+=' + dist(); }, scrub: true } });
    });
    return function () { sec.classList.remove('is-pinned'); tw.kill(); tilt.forEach(function (t) { t.kill(); }); gsap.set(track, { clearProps: 'x' }); };
  });
  mm.add('(max-width: 959px)', function () {
    gsap.from('.rc', { x: 90, opacity: 0, stagger: .08, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.reels__track', start: 'top 85%' } });
  });

  /* carimbos */
  gsap.utils.toArray('.stamp').forEach(function (s, i) {
    gsap.from(s, { scale: 2.4, opacity: 0, duration: .45, ease: 'power4.in', delay: i * .14,
      scrollTrigger: { trigger: '.stamps', start: 'top 80%' } });
  });

  /* etiquetas balançam ao entrar */
  gsap.utils.toArray('.ptag').forEach(function (t, i) {
    gsap.from(t, { y: -60, rotate: (i % 2 ? 14 : -14), opacity: 0, duration: 1.1, ease: 'elastic.out(1,.5)', delay: (i % 4) * .1,
      scrollTrigger: { trigger: t, start: 'top 90%' } });
  });

  /* conversa: mensagens chegam uma a uma */
  gsap.from('.msg', { y: 20, scale: .9, opacity: 0, stagger: .45, duration: .4, ease: 'back.out(2)',
    scrollTrigger: { trigger: '.chat__phone', start: 'top 70%' } });

  /* final */
  gsap.from('.final__title', { scale: .5, rotate: -8, ease: 'back.out(1.6)', duration: 1, scrollTrigger: { trigger: '.final', start: 'top 70%' } });
  gsap.from('.final__btns .btn', { scale: .6, opacity: 0, stagger: .1, duration: .6, ease: 'back.out(2)', scrollTrigger: { trigger: '.final__btns', start: 'top 90%' } });

  window.addEventListener('load', function () { ST.refresh(); });
})();
