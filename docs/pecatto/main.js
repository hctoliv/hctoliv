(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- sem zoom no celular (iOS ignora user-scalable) ---------- */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev =>
    d.addEventListener(ev, e => e.preventDefault(), { passive: false }));

  /* ---------- intro ---------- */
  const intro = d.getElementById('intro');
  let seen = false;
  try { seen = sessionStorage.getItem('pecatto-intro') === '1'; } catch (_) {}
  const ready = () => root.classList.add('is-ready');
  if (seen || reduce) {
    root.classList.add('no-intro');
    requestAnimationFrame(ready);
  } else {
    const end = () => {
      if (intro.classList.contains('is-done')) return;
      intro.classList.add('is-done');
      try { sessionStorage.setItem('pecatto-intro', '1'); } catch (_) {}
      setTimeout(ready, 150);
    };
    setTimeout(end, 1500);
    intro.addEventListener('click', end);
  }

  /* ---------- header e dock ---------- */
  const header = d.getElementById('header');
  const dock = d.querySelector('.dock');
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('is-solid', y > 40);
    if (dock) dock.classList.toggle('is-on', y > innerHeight * .6);
  };

  /* ---------- menu ---------- */
  const burger = d.getElementById('burger');
  const menu = d.getElementById('menu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    root.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add('is-open'));
      d.body.style.overflow = 'hidden';
    } else {
      menu.classList.remove('is-open');
      d.body.style.overflow = '';
      setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 350);
    }
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) setMenu(false); });

  /* ---------- revelar e contadores ---------- */
  const fmt = (v, dec) => v.toFixed(dec).replace('.', ',');
  const count = el => {
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
    if (reduce) { el.textContent = fmt(to, dec); return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(to * e, dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      if (el.dataset.count) count(el); else el.classList.add('is-in');
      io.unobserve(el);
    }), { rootMargin: '0px 0px -10% 0px' });
    d.querySelectorAll('.reveal,[data-count]').forEach(el => io.observe(el));
  } else {
    d.querySelectorAll('.reveal').forEach(el => el.classList.add('is-in'));
  }

  /* ---------- trilho dos parmegianas (preso só no desktop) ---------- */
  const rail = d.getElementById('rail');
  const track = d.getElementById('track');
  const desk = matchMedia('(min-width: 1024px)');
  const bar = d.getElementById('railbar');
  let railTop = 0, railRun = 0, pinned = false;
  const measure = () => {
    pinned = desk.matches && !reduce;
    rail.classList.toggle('is-pinned', pinned);
    track.style.transform = '';
    if (!pinned) { rail.style.removeProperty('--rail-h'); return; }
    railRun = Math.max(0, track.scrollWidth - innerWidth);
    rail.style.setProperty('--rail-h', (innerHeight + railRun) + 'px');
    railTop = rail.getBoundingClientRect().top + scrollY;
  };
  const moveRail = () => {
    if (!pinned) return;
    const p = Math.min(1, Math.max(0, (scrollY - railTop) / (railRun || 1)));
    track.style.transform = `translate3d(${-p * railRun}px,0,0)`;
    if (bar) bar.style.transform = `scaleX(${p})`;
  };

  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); moveRail(); ticking = false; });
  }, { passive: true });
  let rw = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === rw && !desk.matches) return; // barra do navegador no celular
    rw = innerWidth; measure(); moveRail();
  });
  addEventListener('load', () => { measure(); moveRail(); });
  measure(); onScroll();

  /* ---------- abas do cardápio ---------- */
  const tabs = [...d.querySelectorAll('[role=tab]')];
  const select = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      const p = d.getElementById(t.getAttribute('aria-controls'));
      p.hidden = !on;
      p.classList.toggle('is-in', on);
    });
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!k) return;
      const n = tabs[(i + k + tabs.length) % tabs.length];
      n.focus(); select(n);
    });
  });

  /* ---------- aberto agora (horário de São Paulo) ---------- */
  const HOURS = { 0: [705, 1320], 1: [705, 1320], 2: [705, 1320], 3: [705, 1320], 4: [705, 1320], 5: [705, 1380], 6: [705, 1380] };
  const spNow = () => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const get = t => parts.find(p => p.type === t).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    return { day, min: (+get('hour') % 24) * 60 + +get('minute') };
  };
  const hh = m => { const h = Math.floor(m / 60), mm = m % 60; return h + 'h' + (mm ? String(mm).padStart(2, '0') : ''); };
  const status = () => {
    const { day, min } = spNow();
    const [o, c] = HOURS[day];
    const open = min >= o && min < c;
    const st = d.querySelector('[data-status]');
    const op = d.querySelector('[data-open]');
    if (open) {
      st.textContent = 'Aberto agora'; st.classList.add('is-open');
      op.textContent = `Aberto agora, até as ${hh(c)}.`;
    } else {
      st.textContent = 'Bar e restaurante'; st.classList.remove('is-open');
      op.textContent = min < o ? `Abre hoje às ${hh(o)}.` : `Fechado agora. Abre amanhã às ${hh(HOURS[(day + 1) % 7][0])}.`;
    }
    d.querySelectorAll('.hours tr').forEach(tr => tr.classList.toggle('is-today', +tr.dataset.day === day));
  };
  status(); setInterval(status, 60000);

  /* ---------- mapa sob demanda ---------- */
  const mapBtn = d.querySelector('[data-map]');
  if (mapBtn) mapBtn.addEventListener('click', () => {
    const f = d.createElement('iframe');
    f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Pecatto Bar e Restaurante, Rua Francisco Marengo 1845, Tatuapé, São Paulo') + '&output=embed';
    f.title = 'Mapa do Pecatto no Tatuapé';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    mapBtn.replaceWith(f);
  });

  /* ---------- planejador de comemoração ---------- */
  const form = d.getElementById('planner');
  if (form) {
    const date = form.elements.data, ppl = form.elements.pessoas;
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    date.min = today;
    form.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => {
      const v = Math.min(80, Math.max(2, (parseInt(ppl.value, 10) || 2) + +b.dataset.step));
      ppl.value = v;
    }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      date.classList.toggle('is-error', !date.value);
      if (!date.value) { date.focus(); return; }
      const [y, m, dd] = date.value.split('-');
      const n = Math.min(80, Math.max(2, parseInt(ppl.value, 10) || 2));
      const nome = form.elements.nome.value.trim().replace(/\s+/g, ' ').slice(0, 60);
      const occ = form.elements.ocasiao.value;
      const msg = `Olá, Pecatto! ${nome ? 'Sou ' + nome + '. ' : ''}Quero comemorar aí: ${occ.toLowerCase()} no dia ${dd}/${m}/${y}, para ${n} pessoas. Como funciona a reserva?`;
      window.open('https://wa.me/5511920609118?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }

  const yr = d.querySelector('[data-year]');
  if (yr) yr.textContent = new Date().getFullYear();
})();
