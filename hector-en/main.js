(() => {
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.documentElement.classList.add('js');

// mobile: no pinch zoom on iOS (touch-action covers the rest)
document.addEventListener('gesturestart', e => e.preventDefault());

const bar = $('.bar');
const onScroll = () => bar.classList.toggle('on', scrollY > 20);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// reveals: watch the parent, since a fully clipped element may never report as visible
const once = (el, fn) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { fn(); o.disconnect(); } }, { rootMargin: '0px 0px -8% 0px' }); o.observe(el); };
if (!calm) $$('.case').forEach(c => { const r = $('.res', c); r.classList.add('rv'); once(c, () => r.classList.add('in')); });
once($('.tz'), () => $('.tz').classList.add('in'));

// outreach system: one step at a time
const sys = $('.sys'), steps = $$('li', sys);
if (calm) sys.classList.add('all');
else {
  let n = -1, t, seen = false, held = false;
  const go = i => { n = i; steps.forEach((s, k) => { s.classList.toggle('now', k === i); s.classList.toggle('done', k < i); }); };
  const loop = () => { clearTimeout(t); if (!held) t = setTimeout(() => { go((n + 1) % 4); loop(); }, n === 3 ? 4200 : 2600); };
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!seen) { seen = true; go(0); } loop(); } else clearTimeout(t); }, { threshold: .15 }).observe(sys);
  steps.forEach((s, i) => $('button', s).addEventListener('click', () => { held = true; clearTimeout(t); go(i); }));
}

// videos load only on click
$$('[data-v]').forEach(b => b.addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.v}?autoplay=1&rel=0&playsinline=1`;
  f.title = b.getAttribute('aria-label').replace('Play: ', '');
  f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  b.replaceWith(f); f.focus();
}));

// working hours, correct for daylight saving today
const now = new Date();
const off = z => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(now).map(x => [x.type, +x.value])); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - now) / 36e5); };
try {
  const sp = off('America/Sao_Paulo');
  $$('#tz li').slice(1).forEach(li => {
    const d = sp - off(li.dataset.z), a = 9 + d, b = 18 + d, h = Math.max(0, Math.min(18, b) - Math.max(9, a));
    const i = $('i', li); i.style.setProperty('--a', a); i.style.setProperty('--b', b);
    $('em', li).textContent = `${h} h shared`;
  });
} catch {}

// hero: impressions thin out into a few customers
const cv = $('#flow'), gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
if (!gl) return;
const vs = `attribute vec4 s;uniform float t,dpr,asp;uniform vec2 m;varying vec4 c;
float cut(float x){return mix(1.,.34,smoothstep(.16,.26,x))*mix(1.,.38,smoothstep(.36,.46,x))*mix(1.,.42,smoothstep(.56,.66,x));}
void main(){
  float x=fract(s.x+t*(.018+.022*s.w))*1.08-.04;
  float keep=cut(x),r=s.z;
  float dead=smoothstep(keep,keep+.05,r);
  float w=mix(.86,.035,smoothstep(.0,.74,x));
  float y=(s.y*2.-1.)*w;
  y+=sin(x*9.+s.y*6.+t*.5)*.05*(1.-x)+.16;
  y-=dead*(.25+.9*s.w)*(1.-x);
  float won=1.-smoothstep(.055,.07,r);
  vec2 p=vec2(x*2.-1.,y);
  vec2 d=p-m;d.x*=asp;float l=length(d);
  p+=normalize(d+.0001)*vec2(1./asp,1.)*.16*exp(-l*l*9.);
  gl_Position=vec4(p,0.,1.);
  float gold=won*smoothstep(.1,.6,x);
  gl_PointSize=dpr*mix(1.3+1.5*s.w,2.4+2.4*s.w,gold);
  vec3 k=mix(vec3(.72,.69,.63),vec3(.95,.74,.27),gold);
  c=vec4(k,mix(.3+.5*s.w,1.,gold)*(1.-dead*.97)*smoothstep(-.04,.0,x));
}`;
const fs = `precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(c.rgb,c.a*(1.-smoothstep(.3,.5,d)));}`;
const pr = gl.createProgram();
for (const [k, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
const N = innerWidth < 700 ? 7000 : 17000, data = new Float32Array(N * 4).map(Math.random);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
const a = gl.getAttribLocation(pr, 's'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 0, 0);
const u = n => gl.getUniformLocation(pr, n), ut = u('t'), ud = u('dpr'), ua = u('asp'), um = u('m');
gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
let m = [9, 9], g = [9, 9], on = true, raf = 0;
const draw = ms => {
  raf = 0;
  m = m.map((v, i) => v + (g[i] - v) * .12);
  gl.uniform1f(ut, 20 + ms / 1000); gl.uniform2f(um, m[0], m[1]);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
  if (on && !calm) raf = requestAnimationFrame(draw);
};
const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
new ResizeObserver(() => {
  const d = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
  cv.width = r.width * d; cv.height = r.height * d; gl.viewport(0, 0, cv.width, cv.height);
  gl.uniform1f(ud, d); gl.uniform1f(ua, r.width / r.height); kick();
}).observe(cv);
new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) kick(); }).observe(cv);
if (matchMedia('(hover:hover)').matches) {
  const h = $('.hero');
  h.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); g = [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; if (m[0] > 5) m = [...g]; });
  h.addEventListener('pointerleave', () => { g = [9, 9]; m = [9, 9]; });
}
})();
