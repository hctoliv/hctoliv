/* DETemseg: um loop de rolagem em rAF, sem scroll-jacking e sem zoom no celular */
(function () {
  'use strict';
  var WA = '5599982343005';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  /* Celular sem zoom: o iOS ignora user-scalable=no. Pinça bloqueada por gesturestart,
     toque duplo por touch-action no CSS. Sem listener de touchmove, para a rolagem ficar macia. */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });

  function waLink(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }
  $$('[data-wa]').forEach(function (a) { a.href = waLink(a.getAttribute('data-wa')); });
  var ano = $('#ano'); if (ano) ano.textContent = String(new Date().getFullYear());

  /* ---------- Abertura (uma vez por sessão, pulável) ---------- */
  var intro = $('#intro');
  function ready() { document.body.classList.add('is-ready'); }
  function endIntro() {
    if (!intro || intro.hidden) { ready(); return; }
    intro.classList.add('is-out');
    root.classList.remove('is-locked');
    ready();
    setTimeout(function () { intro.hidden = true; }, 650);
  }
  var seen = false;
  try { seen = sessionStorage.getItem('dtIntro') === '1'; sessionStorage.setItem('dtIntro', '1'); } catch (e) { seen = true; }
  if (intro && !seen && !reduce) {
    intro.hidden = false;
    root.classList.add('is-locked');
    var t = setTimeout(endIntro, 2300);
    intro.addEventListener('click', function () { clearTimeout(t); endIntro(); });
    setTimeout(endIntro, 4500);
  } else {
    requestAnimationFrame(ready);
  }

  /* ---------- Menu ---------- */
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('menu-open', open);
    root.classList.toggle('is-locked', open);
    if (open) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('is-open'); }); }
    else { menu.classList.remove('is-open'); setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 300); }
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth >= 960 && burger.getAttribute('aria-expanded') === 'true') setMenu(false); });

  /* ---------- Rolagem: header sólido, botão flutuante, grade do hero ---------- */
  var header = $('#header'), fab = $('.fab'), grid = $('.hero__grid');
  var ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    header.classList.toggle('is-solid', y > 30);
    fab.classList.toggle('is-on', y > window.innerHeight * 0.7);
    if (grid && !reduce && y < window.innerHeight * 1.2) grid.style.setProperty('--gy', (y * 0.25).toFixed(1) + 'px');
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Revelar ao entrar na tela + contadores ---------- */
  function count(el) {
    var end = parseInt(el.getAttribute('data-count'), 10), suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = end + suf; return; }
    var t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / 1100, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = v + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        var n = $('[data-count]', en.target); if (n) count(n);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-in'); });
    $$('[data-count]').forEach(count);
  }

  /* ---------- Console do eSocial: um evento entra, fica "enviando" e vira "enviado" ---------- */
  var list = $('#consoleList'), pend = $('#consolePend');
  var fila = [
    ['S-2220', 'ASO periódico · Operador de máquina'],
    ['S-2240', 'Novo cargo · Auxiliar de produção'],
    ['S-2221', 'Toxicológico · Motorista de carga'],
    ['S-2220', 'ASO admissional · Técnica de enfermagem'],
    ['S-2210', 'CAT · Corte na mão, sem afastamento'],
    ['S-2240', 'Troca de EPI · Atualização do CA']
  ];
  var k = 0;
  function pushEvent() {
    if (document.hidden) return;
    var ev = fila[k++ % fila.length];
    var li = document.createElement('li');
    li.className = 'is-new';
    var c = document.createElement('code'); c.textContent = ev[0];
    var s = document.createElement('span'); s.textContent = ev[1];
    var b = document.createElement('b'); b.className = 'wait'; b.textContent = 'Enviando';
    li.appendChild(c); li.appendChild(s); li.appendChild(b);
    list.insertBefore(li, list.firstChild);
    while (list.children.length > 4) list.removeChild(list.lastChild);
    pend.textContent = '1'; pend.style.color = 'var(--amber)';
    setTimeout(function () { b.className = 'ok'; b.textContent = 'Enviado'; pend.textContent = '0'; pend.style.color = ''; }, 1500);
  }
  if (list && !reduce) setInterval(pushEvent, 3400);

  /* Console inclina com o mouse (só desktop) */
  var cons = $('.console');
  if (cons && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    cons.addEventListener('pointermove', function (e) {
      var r = cons.getBoundingClientRect();
      cons.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2) + 'deg');
      cons.style.setProperty('--rx', (-((e.clientY - r.top) / r.height - 0.5) * 8).toFixed(2) + 'deg');
    });
    cons.addEventListener('pointerleave', function () { cons.style.setProperty('--ry', '0deg'); cons.style.setProperty('--rx', '0deg'); });
  }

  /* ---------- Radar NR-01 ---------- */
  var tip = $('#radarTip');
  $$('.radar__pt').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.radar__pt').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      tip.textContent = b.textContent + ': ' + b.getAttribute('data-tip');
    });
  });

  /* ---------- Cards de treinamento (virar) ---------- */
  $$('.card').forEach(function (c) {
    c.addEventListener('click', function () { c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); });
  });

  /* ---------- Diagnóstico ---------- */
  var form = $('#checklist'), gv = $('#gaugeVal'), gn = $('#gaugeNum'), gp = $('#gaugePend'), cta = $('#diagCta');
  function diag() {
    var boxes = $$('input', form), feitos = boxes.filter(function (i) { return i.checked; });
    var falta = boxes.filter(function (i) { return !i.checked; }).map(function (i) { return i.value; });
    var pct = Math.round(feitos.length / boxes.length * 100);
    gv.style.strokeDasharray = pct + ' 200'; gv.style.strokeOpacity = pct ? '1' : '0';
    gv.style.stroke = pct >= 100 ? 'var(--ok)' : pct >= 50 ? 'var(--amber)' : 'var(--bad)';
    gn.textContent = pct;
    gp.classList.toggle('is-ok', !falta.length);
    gp.textContent = falta.length ? (falta.length === 1 ? '1 item pendente' : falta.length + ' itens pendentes') : 'Tudo em dia. Vamos manter assim?';
    var msg = falta.length
      ? 'Olá! Fiz o diagnóstico no site da DETemseg. Ainda falta na minha empresa:\n- ' + falta.join('\n- ') + '\n\nPode me passar um orçamento?'
      : 'Olá! Fiz o diagnóstico no site da DETemseg e está tudo em dia. Quero ajuda para manter a documentação e os envios ao eSocial.';
    cta.href = waLink(msg);
    cta.textContent = falta.length ? 'Resolver as pendências' : 'Manter tudo em dia';
  }
  if (form) { form.addEventListener('change', diag); form.addEventListener('submit', function (e) { e.preventDefault(); }); diag(); }
})();
