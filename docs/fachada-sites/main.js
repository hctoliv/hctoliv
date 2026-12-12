{
/* Fachada Sites — troque WA pelo número real (só dígitos, com 55 + DDD) */
const WA = "5511926594857"; // WhatsApp da agência

const MSGS = {
  raiox: "Oi! Quero o Raio-X grátis do meu negócio no Google.",
  presenca: "Oi! Quero começar os 7 dias grátis do plano Presença (R$ 200/mês).",
  bairro: "Oi! Quero saber do plano Bairro (R$ 450/mês).",
  movimento: "Oi! Quero saber do plano Movimento (R$ 900/mês + anúncios).",
  topo: "Oi! Vi o site da Fachada e quero saber do site por assinatura.",
  teste: "Oi! Quero começar meus 7 dias grátis de site.",
  plano: "Oi! Quero entender qual plano faz sentido pro meu negócio.",
  proximo: "Oi! Quero que o meu negócio seja o próximo site de vocês.",
  nicho: "Oi! Queria saber o que entra no site para o meu tipo de negócio.",
  direto: "Oi! Quero um site para o meu negócio.",
  flutua: "Oi! Quero um site para o meu negócio."
};
const linkZap = (t) => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
document.querySelectorAll(".js-zap").forEach((a) => {
  a.href = linkZap(MSGS[a.dataset.msg] || MSGS.direto);
  a.target = "_blank";
  a.rel = "noopener";
});

/* sem zoom no celular: gesturestart (iOS) + touch-action no CSS. Sem touchmove não passivo. */
["gesturestart", "gesturechange", "gestureend"].forEach((ev) =>
  document.addEventListener(ev, (e) => e.preventDefault())
);

/* aviso do topo */
const aviso = document.getElementById("aviso");
const avisoX = document.getElementById("avisoX");
if (aviso && avisoX) avisoX.addEventListener("click", () => aviso.classList.add("fechado"));

/* topo e WhatsApp flutuante */
const topo = document.getElementById("topo");
const cvRaiz = document.getElementById("cv");
let formVisivel = false;
const contatoEl = document.getElementById("contato");
const obsForm = new IntersectionObserver(([e]) => { formVisivel = e.isIntersecting; aoRolar(); }, { threshold: 0.1 });
if (contatoEl) obsForm.observe(contatoEl);
const barra = document.getElementById("progresso");
function aoRolar() {
  const y = window.scrollY;
  if (barra) { const tot = document.documentElement.scrollHeight - window.innerHeight; barra.style.transform = `scaleX(${tot > 0 ? Math.min(1, y / tot) : 0})`; }
  topo.classList.toggle("rolou", y > 40);
  if (cvRaiz) cvRaiz.classList.toggle("some", (formVisivel || (window.innerWidth < 760 && y < window.innerHeight * 0.5)) && !cvRaiz.classList.contains("aberto"));
}
window.addEventListener("scroll", aoRolar, { passive: true });
aoRolar();

/* revelar ao rolar */
const alvos = document.querySelectorAll(".sec-topo, .item, .nicho, .etapa, .plano, .busca, .calc, .garantia, .prova-faixa a, .passo, .b-card, .cta-card, .faq, .form");
const obsRevela = new IntersectionObserver((itens) => {
  itens.forEach((it) => { if (it.isIntersecting) { it.target.classList.add("visto"); obsRevela.unobserve(it.target); } });
}, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
alvos.forEach((el, i) => { el.classList.add("sobe"); el.style.transitionDelay = `${(i % 4) * 60}ms`; obsRevela.observe(el); });

/* preço contando */
const preco = document.getElementById("preco");
if (preco) {
const obsPreco = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  obsPreco.disconnect();
  const ini = performance.now();
  const passo = (t) => {
    const p = Math.min(1, (t - ini) / 900);
    preco.textContent = Math.round(200 * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}, { threshold: 0.5 });
obsPreco.observe(preco);
}

/* busca simulada: troca o tipo de negócio */
const termo = document.getElementById("buscaTermo");
document.querySelectorAll(".chip[data-n]").forEach((c) => c.addEventListener("click", () => {
  document.querySelectorAll(".chip[data-n]").forEach((x) => x.classList.toggle("on", x === c));
  if (termo) termo.textContent = `${c.dataset.n} no tatuapé`;
}));

/* calculadora */
const iT = document.getElementById("iTicket"), iS = document.getElementById("iSemana");
if (iT && iS) {
  const brl = (v) => "R$ " + Math.round(v).toLocaleString("pt-BR");
  const calcula = () => {
    const t = Number(iT.value), sem = Number(iS.value);
    document.getElementById("oTicket").textContent = brl(t);
    document.getElementById("oSemana").textContent = sem;
    document.getElementById("oMes").textContent = brl(t * sem * 4.3);
    const n = Math.ceil(200 / t);
    document.getElementById("oPaga").textContent = n === 1 ? "1 cliente" : `${n} clientes`;
  };
  iT.addEventListener("input", calcula); iS.addEventListener("input", calcula); calcula();
}

/* filtro da página de prévias */
document.querySelectorAll(".chip[data-f]").forEach((c) => c.addEventListener("click", () => {
  document.querySelectorAll(".chip[data-f]").forEach((x) => x.classList.toggle("on", x === c));
  document.querySelectorAll(".item[data-tipo]").forEach((it) => it.classList.toggle("oculto", c.dataset.f !== "todos" && !it.dataset.tipo.includes(c.dataset.f)));
}));

/* formulário vira mensagem no WhatsApp */
const formEl = document.getElementById("form");
if (formEl) formEl.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const nome = (f.get("nome") || "").trim();
  const negocio = (f.get("negocio") || "").trim();
  const msg = document.getElementById("formAviso");
  if (!nome || !negocio) { msg.textContent = "Preencha seu nome e o nome do negócio."; return; }
  msg.textContent = "";
  const insta = (f.get("insta") || "").trim();
  const txt = `Oi! Sou ${nome}, do ${negocio} (${f.get("bairro")}). Quero: ${f.get("pedido")}.` + (insta ? ` Instagram: ${insta}` : "");
  const a = document.createElement("a");
  a.href = linkZap(txt); a.target = "_blank"; a.rel = "noopener";
  document.body.appendChild(a); a.click(); a.remove();
});

document.getElementById("ano").textContent = new Date().getFullYear();

/* tinta animada do topo (WebGL). Sem WebGL, fica o degradê do CSS. */
const cv = document.getElementById("tinta");
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
const gl = cv && cv.getContext("webgl", { antialias: false, premultipliedAlpha: false });
if (gl) {
  const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fs = `precision mediump float;
uniform vec2 r;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r.y;
 float tt=t*.045;
 vec2 q=vec2(fbm(uv*1.3+tt),fbm(uv*1.3+vec2(5.2,1.3)-tt));
 vec2 w=vec2(fbm(uv*1.6+3.*q+vec2(1.7,9.2)+tt*1.4),fbm(uv*1.6+3.*q+vec2(8.3,2.8)-tt));
 float f=fbm(uv*1.4+3.2*w);
 vec3 fundo=vec3(.035,.04,.075);
 vec3 azul=vec3(.11,.3,.95);
 vec3 coral=vec3(1.,.55,.42);
 vec3 c=mix(fundo,azul,smoothstep(.25,.75,f));
 c=mix(c,coral,smoothstep(.55,.95,length(w)*f*1.25));
 c=mix(c,fundo,smoothstep(.9,.3,length(q))*.55);
 float g=h(gl_FragCoord.xy+fract(t)*91.)*.09;
 gl_FragColor=vec4(c+g-.045,1.);
}`;
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, "r"), uT = gl.getUniformLocation(pr, "t");
    const escala = window.innerWidth < 700 ? 0.5 : 0.75;
    const ajusta = () => {
      cv.width = Math.max(1, Math.round(cv.clientWidth * escala));
      cv.height = Math.max(1, Math.round(cv.clientHeight * escala));
      gl.viewport(0, 0, cv.width, cv.height);
    };
    const obsTam = new ResizeObserver(ajusta);
    obsTam.observe(cv);
    ajusta();
    let visivel = true, rodando = false;
    const t0 = performance.now();
    const pede = () => { if (!rodando) { rodando = true; requestAnimationFrame(desenha); } };
    const obsHero = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) pede(); });
    obsHero.observe(cv);
    function desenha(agora) {
      rodando = false;
      gl.uniform2f(uR, cv.width, cv.height);
      gl.uniform1f(uT, reduz ? 20 : (agora - t0) / 1000 + 20);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visivel && !reduz && !document.hidden) pede();
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden && visivel) pede(); });
    pede();
  }
}

/* CHAT AO VIVO com avatar (Fá) */
(function () {
  const raiz = document.getElementById("cv");
  if (!raiz) return;
  const AV = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="cvG" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#7FA6FF"/><stop offset=".55" stop-color="#2F6BFF"/><stop offset="1" stop-color="#1638A8"/></radialGradient><radialGradient id="cvB" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FF9B7A" stop-opacity=".7"/><stop offset="1" stop-color="#FF9B7A" stop-opacity="0"/></radialGradient></defs>'
    + '<g class="cv-cabeca"><circle cx="50" cy="52" r="40" fill="url(#cvG)"/><path d="M22 30c6-14 22-20 34-18 14 2 24 10 26 22-8-8-20-10-30-6-10-6-22-6-30 2z" fill="#0E1E5C" opacity=".55"/>'
    + '<circle cx="30" cy="62" r="9" fill="url(#cvB)"/><circle cx="70" cy="62" r="9" fill="url(#cvB)"/>'
    + '<g class="cv-olhos"><g class="cv-olho"><ellipse cx="38" cy="50" rx="6.5" ry="8" fill="#fff"/><circle class="cv-pupila" cx="38" cy="51" r="3.6" fill="#0A0B10"/></g><g class="cv-olho"><ellipse cx="62" cy="50" rx="6.5" ry="8" fill="#fff"/><circle class="cv-pupila" cx="62" cy="51" r="3.6" fill="#0A0B10"/></g></g>'
    + '<path class="cv-boca" d="M41 66q9 8 18 0" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><ellipse class="cv-boca-a" cx="50" cy="68" rx="6" ry="4.5" fill="#0A0B10"/>'
    + '<path d="M14 54a36 36 0 0 1 72 0" fill="none" stroke="#0A0B10" stroke-width="4.5" stroke-linecap="round"/><rect x="8" y="48" width="11" height="18" rx="5" fill="#25D366"/><rect x="81" y="48" width="11" height="18" rx="5" fill="#25D366"/><path d="M14 64q2 14 22 14" fill="none" stroke="#0A0B10" stroke-width="3" stroke-linecap="round"/><circle cx="37" cy="78" r="3.6" fill="#25D366"/></g></svg>';
  raiz.querySelectorAll("[data-av]").forEach((el) => (el.innerHTML = '<img src="img/seu-ze.webp" alt="" width="256" height="256">'));

  const botao = document.getElementById("cvBotao"), painel = document.getElementById("cvPainel");
  const corpo = document.getElementById("cvCorpo"), chips = document.getElementById("cvChips");
  const balao = document.getElementById("cvBalao"), badge = document.getElementById("cvBadge");
  const status = document.getElementById("cvStatus");
  const form = document.getElementById("cvForm"), entrada = document.getElementById("cvIn");
  const hora = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  let comecou = false, ocupado = false;

  const fala = (on) => { raiz.classList.toggle("falando", on); status.textContent = on ? "digitando..." : "online agora · atrás do balcão"; };
  const rola = () => (corpo.scrollTop = corpo.scrollHeight);
  function bolha(txt, quem, extra) {
    const p = document.createElement("div");
    p.className = "cv-msg " + quem;
    p.innerHTML = `<span></span><small>${hora()}${quem === "eu" ? " ✓✓" : ""}</small>`;
    p.firstChild.textContent = txt;
    if (extra) p.appendChild(extra);
    corpo.appendChild(p); rola();
  }
  async function faFala(txts, msgZap) {
    ocupado = true;
    for (const t of txts) {
      fala(true);
      const dig = document.createElement("div"); dig.className = "cv-digita"; dig.innerHTML = "<i></i><i></i><i></i>";
      corpo.appendChild(dig); rola();
      await espera(Math.min(1600, 500 + t.length * 14));
      dig.remove(); fala(false);
      bolha(t, "ela");
      await espera(250);
    }
    if (msgZap) {
      const a = document.createElement("a");
      a.className = "cv-saiba"; a.textContent = "Saiba mais no WhatsApp"; a.href = linkZap(msgZap); a.target = "_blank"; a.rel = "noopener";
      const ult = corpo.lastElementChild; ult.appendChild(a); rola();
    }
    ocupado = false;
  }
  const OPCOES = [
    { t: "Quero o Raio-X grátis", r: ["Ó, é assim: eu olho como o seu negócio aparece no Google. Nota, avaliação, se o povo do bairro te acha.", "Em 1 dia útil te mando tudo. De graça, sem compromisso."], z: MSGS.raiox },
    { t: "Como funcionam os 7 dias?", r: ["A gente faz o seu site e deixa 7 dias no ar. Mostra pros clientes, pede pra mudar o que quiser.", "Gostou, fica. Não gostou, a gente tira e você não paga nada. Simples assim."], z: MSGS.teste },
    { t: "Quanto custa?", r: ["R$ 200 por mês. Sem taxa pra começar, sem contrato amarrado.", "Quer mais gente entrando pela porta? Tem o Bairro (R$ 450) e o Movimento (R$ 900)."], z: MSGS.plano }
  ];
  function montaChips() {
    chips.innerHTML = "";
    OPCOES.forEach((o) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = o.t;
      b.addEventListener("click", async () => { if (ocupado) return; bolha(o.t, "eu"); await faFala(o.r, o.z); });
      chips.appendChild(b);
    });
  }
  async function abre() {
    raiz.classList.add("aberto"); raiz.classList.remove("some");
    painel.hidden = false; balao.hidden = true; badge.hidden = true;
    botao.setAttribute("aria-expanded", "true");
    sessionStorage.setItem("cvVisto", "1");
    if (!comecou) {
      comecou = true; montaChips();
      await faFala(["Ô, patrão! Aqui é o Seu Zé 👋", "Tenho bar há 30 anos. Se eu coloquei o meu no Google, você coloca o seu.", "Site pronto em 3 dias e 7 dias de graça pra você ver funcionando. Quer saber o quê?"]);
    }
  }
  function fecha() { raiz.classList.remove("aberto"); painel.hidden = true; botao.setAttribute("aria-expanded", "false"); }
  botao.addEventListener("click", () => (raiz.classList.contains("aberto") ? fecha() : abre()));
  document.getElementById("cvFecha").addEventListener("click", fecha);
  document.getElementById("cvBalaoBtn").addEventListener("click", abre);
  document.getElementById("cvBalaoX").addEventListener("click", () => { balao.hidden = true; sessionStorage.setItem("cvVisto", "1"); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && raiz.classList.contains("aberto")) fecha(); });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const t = entrada.value.trim(); if (!t || ocupado) return;
    entrada.value = ""; bolha(t, "eu");
    await faFala(["Anotado! Bora continuar no WhatsApp que lá eu te respondo direitinho."], "Oi! " + t);
  });
  let podeBalao = false;
  const mostraBalao = () => { if (!raiz.classList.contains("aberto")) { balao.hidden = false; raiz.classList.add("falando"); setTimeout(() => raiz.classList.remove("falando"), 1400); } };
  if (!sessionStorage.getItem("cvVisto")) {
    setTimeout(() => { podeBalao = true; if (window.scrollY > window.innerHeight * 0.6) mostraBalao(); }, 5000);
    const vigia = () => { if (podeBalao && window.scrollY > window.innerHeight * 0.6 && !sessionStorage.getItem("cvVisto")) { sessionStorage.setItem("cvVisto", "1"); mostraBalao(); window.removeEventListener("scroll", vigia); } };
    window.addEventListener("scroll", vigia, { passive: true });
  }
  /* olhos seguem o mouse no computador */
  if (matchMedia("(hover:hover)").matches) {
    window.addEventListener("pointermove", (e) => {
      raiz.querySelectorAll(".cv-av").forEach((av) => {
        const r = av.getBoundingClientRect(); if (!r.width) return;
        const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 300));
        const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 300));
        av.style.setProperty("--ox", (dx * 2.2).toFixed(2) + "px");
        av.style.setProperty("--oy", (dy * 2.2).toFixed(2) + "px");
      });
    }, { passive: true });
  }
})();
}
