(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);

  // Confirmação de idade
  const gate = $('#gate');
  let ok = false;
  try { ok = sessionStorage.getItem('fda18') === '1'; } catch (e) {}
  if (!ok && !new URLSearchParams(location.search).has('previa')) {
    gate.hidden = false;
    document.body.classList.add('locked');
    $('#gate-yes').focus();
  }
  $('#gate-yes').addEventListener('click', () => {
    try { sessionStorage.setItem('fda18', '1'); } catch (e) {}
    gate.hidden = true;
    document.body.classList.remove('locked');
  });

  // Topo sólido ao rolar
  const top = $('#top');
  const onTop = () => top.classList.toggle('is-solid', scrollY > 40);

  // Revelar ao entrar na tela
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Manifesto palavra por palavra
  const man = $('[data-words]');
  const gold = ['tempo', 'só', 'seu.'];
  man.innerHTML = man.textContent.trim().split(/\s+/).map(w =>
    `<span class="w${gold.includes(w) ? ' gold' : ''}">${w}</span>`).join(' ');
  const words = [...man.querySelectorAll('.w')];

  const casa = $('#casa'), track = $('#track'), bar = $('#bar');
  const portal = $('#portal'), pImg = $('#portal-img');
  const mobile = () => innerWidth <= 640;

  const prog = el => {
    const r = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  };

  function frame() {
    onTop();
    if (!reduce) {
      const r = man.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));

      if (!mobile()) {
        const p2 = prog(casa);
        const max = track.scrollWidth - innerWidth;
        track.style.transform = `translate3d(${-p2 * max}px,0,0)`;
        bar.style.width = p2 * 100 + '%';
      }
      const p3 = prog(portal);
      pImg.style.clipPath = `circle(${12 + p3 * 80}% at 50% 50%)`;
    }
    ticking = false;
  }
  let ticking = false;
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  frame();

  // Pó de fada dourado
  if (reduce) return;
  const c = $('#dust'), ctx = c.getContext('2d');
  let W, H, dpr = Math.min(devicePixelRatio || 1, 2);
  const size = () => { W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr; };
  size(); addEventListener('resize', size);
  const P = [];
  const add = (x, y, burst) => P.push({
    x: x * dpr, y: y * dpr,
    vx: (Math.random() - .5) * (burst ? 1.6 : .3) * dpr,
    vy: (burst ? -Math.random() * 1.2 : -.2 - Math.random() * .4) * dpr,
    r: (Math.random() * 1.6 + .4) * dpr, life: 1, d: .004 + Math.random() * .008
  });
  for (let i = 0; i < 45; i++) add(Math.random() * innerWidth, Math.random() * innerHeight);
  addEventListener('pointermove', e => { for (let i = 0; i < 2; i++) add(e.clientX, e.clientY, true); }, { passive: true });
  (function loop() {
    ctx.clearRect(0, 0, W, H);
    if (P.length < 45) add(Math.random() * innerWidth, innerHeight + 10);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.x += p.vx; p.y += p.vy; p.life -= p.d;
      if (p.life <= 0 || p.y < -10) { P.splice(i, 1); continue; }
      ctx.globalAlpha = p.life * .85;
      ctx.fillStyle = '#e6cb8c';
      ctx.shadowColor = '#e6cb8c'; ctx.shadowBlur = 8 * dpr;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    if (P.length > 160) P.splice(0, P.length - 160);
    requestAnimationFrame(loop);
  })();
})();
