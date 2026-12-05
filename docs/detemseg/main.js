/* DETemseg: menu, WhatsApp, foto ampliada. Sem zoom no celular. */
(function () {
  'use strict';
  var WA = '5599982343005';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;

  /* Sem zoom: o iOS ignora user-scalable=no, então a pinça é bloqueada aqui.
     O toque duplo fica com touch-action no CSS. Sem listener de touchmove. */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });

  $$('[data-wa]').forEach(function (a) { a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(a.getAttribute('data-wa')); });
  var ano = $('#ano'); if (ano) ano.textContent = String(new Date().getFullYear());

  /* Menu */
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('menu-open', open);
    root.classList.toggle('is-locked', open);
    menu.hidden = !open;
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 960 && !menu.hidden) setMenu(false); });

  /* Botão flutuante aparece depois da capa */
  var fab = $('.fab'), ticking = false;
  var hdr = $('#header');
  function onScroll() { var y = window.pageYOffset; fab.classList.toggle('is-on', y > window.innerHeight * 0.6); hdr.classList.toggle('is-solid', y > 24); ticking = false; }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* Foto ampliada */
  var lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), last = null;
  function openLb(btn) {
    last = btn;
    lbImg.src = btn.getAttribute('data-full');
    lbImg.alt = btn.querySelector('img').alt;
    lbCap.textContent = btn.getAttribute('data-cap');
    lb.hidden = false; root.classList.add('is-locked');
    $('#lbClose').focus();
  }
  function closeLb() { lb.hidden = true; root.classList.remove('is-locked'); lbImg.src = 'data:,'; if (last) last.focus(); }
  $$('.ph').forEach(function (b) { b.addEventListener('click', function () { openLb(b); }); });
  $('#lbClose').addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!lb.hidden) closeLb(); else if (!menu.hidden) { setMenu(false); burger.focus(); }
  });
})();
