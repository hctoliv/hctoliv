(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
['gesturestart', 'gesturechange'].forEach(n => document.addEventListener(n, e => e.preventDefault()));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const shade = (c, k) => `rgb(${c.map(v => clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255)).join()})`;

/* ---------- thread: turns any mask into rows of stitches ---------- */
// mask: ImageData. Returns stitches [x1,y1,x2,y2,tone], filled in tilted rows.
function fill(mask, gap, len, slope) {
  const { width: W, height: H, data: D } = mask, out = [], on = (x, y) => {
    x |= 0; y |= 0; return x >= 0 && y >= 0 && x < W && y < H && D[(y * W + x) * 4 + 3] > 127;
  };
  let row = 0;
  for (let y0 = -Math.abs(slope) * W; y0 < H + Math.abs(slope) * W; y0 += gap, row++) {
    let start = -1; const off = (row % 4) * len / 4;
    for (let x = 0; x <= W; x++) {
      const inside = x < W && on(x, y0 + slope * x);
      if (inside && start < 0) start = x;
      if (start >= 0 && (!inside || ((x + off) % len) < 1 && x - start > len * .3)) {
        if (x - start > 1) out.push([start, y0 + slope * start, x, y0 + slope * x, Math.random()]);
        start = inside ? x : -1;
      }
    }
  }
  return out;
}
function thread(g, s, c, w) {
  const [x1, y1, x2, y2, t] = s, k = (t - .5) * .22;
  g.lineCap = 'round';
  g.strokeStyle = shade(c, -.34 + k); g.lineWidth = w * 1.15;
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  g.strokeStyle = shade(c, k); g.lineWidth = w * .72;
  const ax = x1 + (x2 - x1) * .1, ay = y1 + (y2 - y1) * .1 - w * .12, bx = x1 + (x2 - x1) * .9, by = y1 + (y2 - y1) * .9 - w * .12;
  g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
  g.strokeStyle = shade(c, .42 + k); g.lineWidth = w * .26;
  g.beginPath(); g.moveTo(x1 + (x2 - x1) * .3, y1 + (y2 - y1) * .3 - w * .2); g.lineTo(x1 + (x2 - x1) * .68, y1 + (y2 - y1) * .68 - w * .2); g.stroke();
}

/* ---------- twill cloth for the hero ---------- */
{
  const t = document.createElement('canvas'); t.width = t.height = 96; const g = t.getContext('2d');
  g.fillStyle = '#0a1b3d'; g.fillRect(0, 0, 96, 96);
  for (let i = -96; i < 96; i += 4) { g.strokeStyle = 'rgba(160,195,255,.075)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(i, 96); g.lineTo(i + 96, 0); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.moveTo(i + 2, 96); g.lineTo(i + 98, 0); g.stroke(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},.05)`; g.fillRect(Math.random() * 96, Math.random() * 96, 1, 2); }
  const h = $('.hero'); h.style.backgroundImage = `url(${t.toDataURL()})`; h.style.backgroundSize = '48px';
  h.addEventListener('pointermove', e => { const r = h.getBoundingClientRect(); h.style.setProperty('--x', e.clientX - r.left + 'px'); h.style.setProperty('--y', e.clientY - r.top + 'px'); });
}

/* ---------- hero: the KGS logo, stitched live ---------- */
const box = $('.stitch'), [cs, ct, cn] = ['#cs', '#ct', '#cn'].map($), SP = [['Sky', '#8ecbff'], ['White', '#f3f6fa'], ['Gold', '#f2b32c'], ['Red', '#d8263a'], ['Pink', '#ff86b3']];
let plan = [], tw = 2, spool = 0, run = 0, PW = 0;
function prepare() {
  const r = box.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), W = Math.round(r.width * d), H = Math.round(r.height * d);
  [cs, ct, cn].forEach(c => { c.width = W; c.height = H; }); PW = W;
  const s = Math.min(W / 439, H / 142), m = document.createElement('canvas'); m.width = W; m.height = H;
  const g = m.getContext('2d', { willReadFrequently: true }), ox = (W - 431 * s) / 2 - 92 * s, oy = (H - 134 * s) / 2 - 229 * s;
  g.setTransform(s, 0, 0, s, ox, oy); g.fill(new Path2D(window.KGS), 'evenodd');
  tw = Math.max(2, s * .92);
  const f = fill(g.getImageData(0, 0, W, H), tw * .86, s * 7.5, -.22);
  // satin edge: short stitches across the outline
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), e = [], hw = s * 1.55;
  window.KGS.split(/(?=M)/).forEach(sub => {
    p.setAttribute('d', sub); const L = p.getTotalLength(), st = tw * .8 / s;
    for (let l = 0; l < L; l += st) {
      const a = p.getPointAtLength(l), b = p.getPointAtLength(Math.min(L, l + .6)), c0 = p.getPointAtLength(Math.max(0, l - .6));
      const q = Math.atan2(b.y - c0.y, b.x - c0.x) + Math.PI / 2 + .25, x = a.x * s + ox, y = a.y * s + oy;
      e.push([x - Math.cos(q) * hw, y - Math.sin(q) * hw, x + Math.cos(q) * hw, y + Math.sin(q) * hw, Math.random()]);
    }
  });
  // work letter by letter: fill, then edge
  const cut = [0, 138 * s, 290 * s, 1e9].map((v, i) => i && i < 3 ? v + (W - 431 * s) / 2 : v);
  plan = [];
  for (let i = 0; i < 3; i++) for (const set of [f, e]) plan.push(...set.filter(a => { const x = (a[0] + a[2]) / 2; return x >= cut[i] && x < cut[i + 1]; }));
}
function sew(ms) {
  const id = ++run, c = rgb(SP[spool][1]), A = cs.getContext('2d'), B = ct.getContext('2d'), N = cn.getContext('2d'), n = plan.length, sh = tw * 1.7;
  A.clearRect(0, 0, cs.width, cs.height); N.clearRect(0, 0, cn.width, cn.height); if (!ms || ms > 2500) B.clearRect(0, 0, ct.width, ct.height);
  A.strokeStyle = 'rgba(0,4,16,.5)'; A.lineWidth = tw * 1.5; A.lineCap = 'round';
  let i = 0; const t0 = performance.now();
  const put = to => { A.beginPath(); for (let k = i; k < to; k++) { const s = plan[k]; A.moveTo(s[0] + sh, s[1] + sh * 1.5); A.lineTo(s[2] + sh, s[3] + sh * 1.5); } A.stroke(); for (; i < to; i++) thread(B, plan[i], c, tw); };
  if (!ms || still) { put(n); return; }
  const tick = t => {
    if (id !== run) return;
    put(Math.min(n, Math.ceil(n * clamp((t - t0) / ms))));
    N.clearRect(0, 0, cn.width, cn.height);
    if (i < n) {
      const s = plan[Math.max(0, i - 1)], bob = Math.abs(Math.sin(t / 26)) * tw * 9, x = s[2], y = s[3] - bob, h = PW * .11, w = Math.max(3, PW * .0036);
      N.strokeStyle = shade(c, 0); N.lineWidth = tw * .7; N.beginPath(); N.moveTo(x, s[3]); N.quadraticCurveTo(x + w * 8, y - h * .6, x + w * 3, -10); N.stroke();
      const q = N.createLinearGradient(x - w, 0, x + w, 0); q.addColorStop(0, '#7d8795'); q.addColorStop(.4, '#fff'); q.addColorStop(1, '#5b6472'); N.fillStyle = q;
      N.beginPath(); N.moveTo(x, y); N.lineTo(x + w, y - h * .25); N.lineTo(x + w, y - h); N.lineTo(x - w, y - h); N.lineTo(x - w, y - h * .25); N.fill();
      N.fillRect(x - w * 2.4, y - h * 1.9, w * 4.8, h * .95);
      requestAnimationFrame(tick);
    }
  };
  requestAnimationFrame(tick);
}
SP.forEach(([n, c], i) => { const b = document.createElement('button'); b.style.setProperty('--c', c); b.setAttribute('aria-label', n + ' thread'); b.setAttribute('aria-pressed', i === 0); b.onclick = () => { spool = i; [...$('#spools').children].forEach((x, k) => x.setAttribute('aria-pressed', k === i)); sew(2200); }; $('#spools').append(b); });
prepare(); sew(5200);
let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; prepare(); sew(0); } });

/* ---------- screen print, pulled by scroll ---------- */
const ink = $('#ink'), lys = $$('.ly'), sq = $('.sq'), lis = $$('.icopy li'), cols = ['#f4f4f2', '#54202c', '#f2b32c', '#15161a'], shirt = $('.shirt'), vis = $('.visit');
let q = 0;
function frame() {
  q = 0; const r = ink.getBoundingClientRect(), v = clamp(-(r.top - 72) / (r.height - innerHeight + 72)) * 4.45, h = shirt.clientHeight; let act = -1, ap = 0;
  lys.forEach((l, i) => { const p = clamp((v - i - .12) / .8); l.style.clipPath = `inset(0 0 ${(100 - p * 100).toFixed(2)}% 0)`; lis[i].classList.toggle('on', p > .02); if (p > 0 && p < 1) { act = i; ap = p; } });
  sq.style.opacity = act < 0 ? 0 : 1; if (act >= 0) { sq.style.transform = `translateY(${ap * h - 40}px)`; sq.style.setProperty('--c', cols[act]); }
  const z = vis.getBoundingClientRect(); vis.style.setProperty('--z', (1 + .18 * clamp(z.top / innerHeight)).toFixed(4));
}
addEventListener('scroll', () => { q ||= requestAnimationFrame(frame); }, { passive: true }); addEventListener('resize', frame); frame();

/* ---------- services ---------- */
const pans = $$('.pan'), open = p => pans.forEach(x => { x.classList.toggle('on', x === p); x.querySelector('.pt').setAttribute('aria-expanded', x === p); });
pans.forEach(p => { p.addEventListener('click', () => open(p)); if (matchMedia('(hover:hover) and (min-width:901px)').matches) p.addEventListener('mouseenter', () => open(p)); });
const pick = v => $$('#pr input').forEach(i => { if (i.value === v) i.checked = true; });
$$('[data-product]').forEach(a => a.addEventListener('click', () => pick(a.dataset.product)));

/* ---------- hat studio: your text, sewn on the real hat photo ---------- */
const cap = $('#cap'), cg = cap.getContext('2d'), photo = new Image(), P = document.createElement('canvas'), pg = P.getContext('2d', { willReadFrequently: true });
const FO = [['Block', '800 200px Saira'], ['Script', '200px Yellowtail'], ['Varsity', '200px Graduate']], PC = [['Navy', '#14264f'], ['Red', '#c41f2c'], ['Maroon', '#5e1a28'], ['Royal', '#1440c8'], ['Olive', '#4d5236'], ['Black', '#1b1c20']], TC = [['White', '#f4f6f9'], ['Sky', '#8ecbff'], ['Gold', '#f2b32c'], ['Pink', '#ff86b3'], ['Black', '#17181c']];
const st = { f: 0, p: 0, t: 0 }; P.width = 940; P.height = 430;
const quad = (a, b, c) => u => { // curve through three points at u=0, m, 1
  const m = (b[0] - a[0]) / (c[0] - a[0]), d = b[1] - a[1] - (c[1] - a[1]) * m, k = d / (m * m - m), l = c[1] - a[1] - k; return [a[0] + (c[0] - a[0]) * u, a[1] + l * u + k * u * u];
};
const T = quad([272, 194], [506, 203], [736, 149]), Bo = quad([299, 412], [470, 438], [757, 355]);
let sid = 0;
function warp() {
  cg.setTransform(1, 0, 0, 1, 0, 0); cg.drawImage(photo, 0, 0, 1094, 820);
  const n = 94, sw = 940 / n;
  const slice = (src, dx, dy) => { for (let i = 0; i < n; i++) { const a = T(i / n), b = T((i + 1) / n), c = Bo(i / n); cg.setTransform((b[0] - a[0]) / sw, (b[1] - a[1]) / sw, (c[0] - a[0]) / 430, (c[1] - a[1]) / 430, a[0] + dx, a[1] + dy); cg.drawImage(src, i * sw, 0, Math.min(sw + 1.6, 940 - i * sw), 430, 0, 0, Math.min(sw + 1.6, 940 - i * sw), 430); } };
  cg.filter = 'brightness(0) blur(5px)'; cg.globalAlpha = .55; slice(P, 2, 7); cg.filter = 'none'; cg.globalAlpha = 1; slice(P, 0, 0); cg.setTransform(1, 0, 0, 1, 0, 0);
}
function rr(g, i, r) { g.beginPath(); g.roundRect(i, i, 940 - 2 * i, 430 - 2 * i, r); }
function hat(ms) {
  const id = ++sid, pc = rgb(PC[st.p][1]), tc = rgb(TC[st.t][1]), txt = $('#tx').value.trim() || 'Your name';
  const m = document.createElement('canvas'); m.width = 940; m.height = 430; const g = m.getContext('2d', { willReadFrequently: true });
  pg.clearRect(0, 0, 940, 430); rr(g, 22, 44); g.fill(); pg.fillStyle = shade(pc, -.3); rr(pg, 16, 48); pg.fill();
  fill(g.getImageData(0, 0, 940, 430), 4.4, 30, .32).forEach(s => thread(pg, s, pc, 5));
  // merrowed edge
  const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', 'M66 20H874A46 46 0 0 1 920 66V364A46 46 0 0 1 874 410H66A46 46 0 0 1 20 364V66A46 46 0 0 1 66 20Z');
  const L = e.getTotalLength(), bc = rgb(TC[st.t][1]);
  for (let l = 0; l < L; l += 4.6) { const a = e.getPointAtLength(l), b = e.getPointAtLength((l + 1) % L), q = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2 + .3, x = Math.cos(q) * 15, y = Math.sin(q) * 15; thread(pg, [a.x - x, a.y - y, a.x + x, a.y + y, Math.random()], bc, 6); }
  // lettering
  g.clearRect(0, 0, 940, 430); let z = 200; const font = FO[st.f][1]; g.font = font; const w = g.measureText(txt).width; z = Math.min(st.f === 1 ? 260 : 210, 200 * 780 / w);
  g.font = font.replace('200px', z + 'px'); g.textAlign = 'center'; const mt = g.measureText(txt); g.fillText(txt, 470, 215 + (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2);
  const S = fill(g.getImageData(0, 0, 940, 430), 3.3, 26, -.5); S.sort((a, b) => a[0] - b[0]);
  pg.fillStyle = 'rgba(0,0,0,.35)'; let i = 0; const t0 = performance.now();
  const put = to => { pg.strokeStyle = 'rgba(0,0,0,.3)'; pg.lineWidth = 5; pg.lineCap = 'round'; pg.beginPath(); for (let k = i; k < to; k++) { pg.moveTo(S[k][0] + 3, S[k][1] + 5); pg.lineTo(S[k][2] + 3, S[k][3] + 5); } pg.stroke(); for (; i < to; i++) thread(pg, S[i], tc, 4); };
  if (!ms || still) { put(S.length); warp(); return; }
  const tick = t => { if (id !== sid) return; put(Math.min(S.length, Math.ceil(S.length * clamp((t - t0) / ms)))); warp(); if (i < S.length) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
const group = (el, list, key, chip) => list.forEach(([n, c], i) => { const b = document.createElement('button'); b.type = 'button'; if (chip) b.textContent = n; else { b.style.setProperty('--c', c); b.setAttribute('aria-label', n); } b.setAttribute('aria-pressed', i === 0); b.onclick = () => { st[key] = i; [...el.children].forEach((x, k) => x.setAttribute('aria-pressed', k === i)); hat(1100); }; el.append(b); });
group($('#fo'), FO, 'f', 1); group($('#pc'), PC, 'p'); group($('#tc'), TC, 't');
let deb; $('#tx').addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(() => hat(900), 160); });
photo.onload = () => Promise.all(FO.map(f => document.fonts.load(f[1], 'Abc'))).catch(() => {}).then(() => { hat(0); if (still) return; const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); hat(1600); } }, { threshold: .4 }); o.observe(cap); }); photo.src = 'img/cap.webp';
$('#usehat').addEventListener('click', () => { pick('Hats'); pick('Embroidery'); const m = $('#fm'), s = `Hat with a patch that says "${$('#tx').value.trim()}". ${FO[st.f][0]} lettering, ${PC[st.p][0].toLowerCase()} patch, ${TC[st.t][0].toLowerCase()} thread.`; m.value = m.value.replace(/^Hat with a patch.*thread\.\n?/, ''); m.value = s + (m.value ? '\n' + m.value : ''); });

/* ---------- gallery ---------- */
$$('#fil button').forEach(b => b.onclick = () => { $$('#fil button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.shot').forEach(s => s.hidden = b.dataset.f !== 'all' && s.dataset.k !== b.dataset.f); });
const lb = $('#lb'); $$('.shot').forEach(s => s.onclick = () => { const i = lb.querySelector('img'); i.src = s.dataset.src; i.alt = s.querySelector('img').alt; lb.querySelector('p').textContent = s.textContent; lb.showModal(); });
lb.addEventListener('click', e => { if (e.target.tagName !== 'IMG') lb.close(); });

/* ---------- menu ---------- */
const nav = $('#nav'), bu = $('#burger'), menu = o => { nav.style.setProperty('--hb', $('header').getBoundingClientRect().bottom + 'px'); document.body.style.overflow = o ? 'hidden' : ''; nav.classList.toggle('open', o); bu.setAttribute('aria-expanded', o); };
bu.onclick = () => menu(!nav.classList.contains('open')); nav.addEventListener('click', e => e.target.closest('a') && menu(false)); addEventListener('keydown', e => { if (e.key === 'Escape') { menu(false); chat(false); } });

/* ---------- order: writes an email, sends nothing by itself ---------- */
const MAIL = 'kingdomgraphicsolutions2020@gmail.com', val = i => $(i).value.trim();
function letter() {
  const w = $$('#pr input:checked').map(i => i.value); $('#er').textContent = '';
  if (!w.length && !val('#fm')) { $('#er').textContent = 'Pick what we are making, or tell us about it below.'; return null; }
  const d = val('#fd') && new Date(val('#fd') + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  return ['Hi Kingdom Graphic Solutions,', '', w.length && 'I need: ' + w.join(', '), val('#fq') && 'How many: ' + val('#fq'), d && 'Needed by: ' + d, val('#fm') && '\n' + val('#fm'), '', val('#fn') && 'Name: ' + val('#fn'), val('#fp') && 'Phone: ' + val('#fp')].filter(x => x !== false && x !== '' || x === '').filter((x, i, a) => typeof x === 'string' && !(x === '' && a[i - 1] === '')).join('\n');
}
$('#of').onsubmit = e => { e.preventDefault(); const t = letter(); if (!t) return; location.href = `mailto:${MAIL}?subject=${encodeURIComponent('New order request')}&body=${encodeURIComponent(t)}`; $('#okm').textContent = `If your email did not open, copy the text and send it to ${MAIL}.`; };
$('#cp').onclick = async () => { const t = letter(); if (!t) return; try { await navigator.clipboard.writeText(t); $('#okm').textContent = `Copied. Paste it in an email to ${MAIL}.`; } catch { $('#okm').textContent = `Copying was blocked. Write to ${MAIL} or call 254-266-2226.`; } };

/* ---------- quick questions ---------- */
const cb = $('#chat'), cl = $('#cl'), QA = [['Price', 'It depends on the item, the quantity and the artwork. Tell us those three and we reply with a price.'], ['I have no logo', 'No problem. We create logos too. A sketch, a photo or a sentence is enough to start.'], ['What do you make?', 'Hats, tees, sweatshirts, jackets, towels, signs, banners and vehicle lettering.'], ['Español', 'Sí, hablamos español. Llame al 254-266-2226 o escríbanos.']];
const say = (t, me) => { const p = document.createElement('p'); p.textContent = t; if (me) p.className = 'me'; cl.append(p); cl.scrollTop = 1e6; };
function chat(o) { cb.hidden = !o; $('#chatb').setAttribute('aria-expanded', o); if (o && !cl.children.length) say('Hi! What would you like to know?'); }
QA.forEach(([a, b]) => { const x = document.createElement('button'); x.textContent = a; x.onclick = () => { say(a, 1); setTimeout(() => say(b), 350); }; $('#cq').append(x); });
{ const a = document.createElement('a'); a.href = '#order'; a.textContent = 'Start an order'; a.onclick = () => chat(false); $('#cq').append(a); }
$('#chatb').onclick = () => chat(cb.hidden); cb.querySelector('.ch button').onclick = () => chat(false);
})();
