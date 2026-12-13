/* Blog InoveLabor: busca, filtros, sumário ativo, progresso de leitura, copiar link, menu e revelar ao rolar */
(function () {
  var raiz = document.body.dataset.raiz || "";

  // Busca (Ctrl+K ou /)
  var modal = document.querySelector(".busca-modal");
  var input = document.querySelector("[data-busca-input]");
  var lista = document.querySelector("[data-busca-res]");
  var dados = null, sel = 0;
  function norm(s) { return (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function carregar() {
    if (dados) return Promise.resolve(dados);
    return fetch(raiz + "busca.json").then(function (r) { return r.json(); }).then(function (j) { dados = j; return j; });
  }
  function render(q) {
    carregar().then(function (d) {
      var termos = norm(q).split(/\s+/).filter(Boolean);
      var res = d.filter(function (a) {
        var alvo = norm(a.t + " " + a.d + " " + a.k + " " + a.c);
        return termos.every(function (t) { return alvo.indexOf(t) > -1; });
      });
      sel = 0;
      lista.innerHTML = res.length ? res.map(function (a, i) {
        return '<li><a href="' + raiz + a.u + '"' + (i === 0 ? ' class="sel"' : "") + '>' +
          (a.i ? '<img src="' + raiz + a.i + '" alt="">' : "") +
          '<span><small>' + a.c + '</small><strong>' + a.t + '</strong></span></a></li>';
      }).join("") : '<li class="nada">Nenhum guia encontrado. Tente outra palavra ou pergunte pelo WhatsApp.</li>';
    });
  }
  function abrir() { modal.hidden = false; input.value = ""; render(""); setTimeout(function () { input.focus(); }, 20); document.body.style.overflow = "hidden"; }
  function fechar() { modal.hidden = true; document.body.style.overflow = ""; }
  document.querySelectorAll("[data-abrir-busca]").forEach(function (b) { b.addEventListener("click", abrir); });
  if (modal) {
    modal.addEventListener("click", function (e) { if (e.target === modal) fechar(); });
    input.addEventListener("input", function () { render(input.value); });
    input.addEventListener("keydown", function (e) {
      var links = lista.querySelectorAll("a");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!links.length) return;
        links[sel].classList.remove("sel");
        sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
        links[sel].classList.add("sel"); links[sel].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" && links[sel]) { location.href = links[sel].href; }
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && !modal.hidden) fechar();
    var digitando = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if (!digitando && (e.key === "/" || (e.key === "k" && (e.ctrlKey || e.metaKey)))) { e.preventDefault(); abrir(); }
  });

  // Filtros da home
  document.querySelectorAll("[data-filtro]").forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.dataset.filtro;
      document.querySelectorAll("[data-filtro]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      document.querySelectorAll("#guias .cartao").forEach(function (c) { c.hidden = !!f && c.dataset.trilha !== f; });
    });
  });

  // Menu de trilhas (toque)
  var drop = document.querySelector(".menu-drop");
  if (drop) drop.querySelector("button").addEventListener("click", function () {
    var aberto = drop.classList.toggle("aberto"); this.setAttribute("aria-expanded", String(aberto));
  });

  // Copiar link
  document.querySelectorAll("[data-copiar]").forEach(function (b) {
    b.addEventListener("click", function () {
      navigator.clipboard && navigator.clipboard.writeText(b.dataset.copiar).then(function () {
        b.classList.add("ok"); setTimeout(function () { b.classList.remove("ok"); }, 1600);
      });
    });
  });

  // Progresso de leitura e sumário ativo
  var barra = document.querySelector(".progresso span");
  var texto = document.querySelector(".texto");
  var linksToc = Array.prototype.slice.call(document.querySelectorAll(".sumario a"));
  var alvos = linksToc.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
  function rolar() {
    if (barra && texto) {
      var r = texto.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight * 0.6)));
      barra.style.transform = "scaleX(" + p + ")";
    }
    var ativo = -1;
    alvos.forEach(function (el, i) { if (el && el.getBoundingClientRect().top < 140) ativo = i; });
    linksToc.forEach(function (a, i) { a.classList.toggle("ativo", i === ativo); });
  }
  if (barra || linksToc.length) { addEventListener("scroll", rolar, { passive: true }); rolar(); }

  // Revelar ao rolar
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visivel"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".cartao, .tile, .cotacao, .produtos, .cta").forEach(function (el) { el.classList.add("revela"); io.observe(el); });
  }
})();
