/* Landing de reagentes e meios de cultura (quimicos.html).
   Roda antes do main.js: marca a campanha nos botões de WhatsApp e monta a grade de produtos.
   O main.js cuida do topo, do orçamento (data-add usa window.PRODUTOS) e da revelação ao rolar. */
(function () {
  "use strict";

  var WHATS = "551127912239";
  var PRODS = window.PRODUTOS || [];
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function normalizar(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }

  // ---------- Campanha e UTM ----------
  // Mesma regra do main.js: ?utm_campaign=... ou <body data-campanha="...">.
  var params = new URLSearchParams(location.search);
  var CAMPANHA = (params.get("utm_campaign") || document.body.dataset.campanha || "").replace(/[()\n]/g, "").slice(0, 60);
  function marcaCampanha(t) { return CAMPANHA ? t + "\n(campanha: " + CAMPANHA + ")" : t; }
  function linkWhats(t) { return "https://wa.me/" + WHATS + "?text=" + encodeURIComponent(marcaCampanha(t)); }
  window.LPQ = { linkWhats: linkWhats }; // usado pelo mini chat (lu-chat.js)

  // Links para a loja levam a UTM de quem chegou (anúncio, e-mail) ou a da própria landing.
  var UTM = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (k) { if (params.get(k)) UTM[k] = params.get(k); });
  if (!UTM.utm_source) { UTM.utm_source = "landing"; UTM.utm_medium = "lp"; }
  if (!UTM.utm_campaign) UTM.utm_campaign = document.body.dataset.campanha || "quimicos";
  function comUtm(url) {
    try {
      var u = new URL(url);
      Object.keys(UTM).forEach(function (k) { u.searchParams.set(k, UTM[k]); });
      return u.toString();
    } catch (e) { return url; }
  }

  // O main.js transforma data-whatsapp em link; aqui só acrescentamos a campanha ao texto.
  $$("[data-whatsapp]").forEach(function (a) { a.dataset.whatsapp = marcaCampanha(a.dataset.whatsapp); });
  $$("a[data-utm]").forEach(function (a) { a.href = comUtm(a.href); });

  // ---------- Contagens ----------
  function conta(f) { return PRODS.filter(f).length; }
  $$("[data-lpq-total]").forEach(function (el) { el.textContent = PRODS.length; });
  $$("[data-lpq-conta]").forEach(function (el) { var g = el.dataset.lpqConta; el.textContent = conta(function (p) { return g === "todos" || p.grupo === g; }); });
  $$("[data-lpq-uso]").forEach(function (el) {
    var u = el.dataset.lpqUso, n = conta(function (p) { return p.usos.indexOf(u) !== -1; });
    el.textContent = n + (n === 1 ? " item" : " itens");
  });

  // ---------- Grade ----------
  var GRUPOS = { agar: "Ágar", caldos: "Caldos e meios líquidos", peptonas: "Peptonas, extratos e bases", calibracao: "Solução de calibração", indicadores: "Indicador de pH", kits: "Kit de reagentes" };
  var USOS = { alimentos: "Alimentos e bebidas", agua: "Água e efluentes", clinica: "Clínica e farmacêutica", pesquisa: "Pesquisa e biotecnologia", qualidade: "Controle de qualidade", ensino: "Ensino" };

  function card(p) {
    var url = comUtm(p.url);
    var foto = '<img src="' + esc(p.imagem) + '" alt="' + esc(p.nome) + '" loading="lazy" decoding="async" width="300" height="300">';
    var selo = p.disponivel ? "" : '<span class="produto-selo">Sob consulta</span>';
    var pedir = linkWhats('Quero um orçamento para o produto: "' + p.nomeCompleto + '" (cód. ' + p.sku + ")");
    return '<article class="produto">' +
      '<a class="produto-thumb" href="' + esc(url) + '" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">' + foto + selo + "</a>" +
      '<div class="produto-corpo"><span class="produto-tag">' + esc(GRUPOS[p.grupo]) + " · " + esc(p.marca) + "</span>" +
      '<h3><a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(p.nome) + "</a></h3>" +
      '<p class="lpq-uso">' + esc(p.uso) + "</p>" +
      '<div class="produto-acoes">' +
      (p.disponivel ? '<a class="btn btn-escuro btn-mini" href="' + esc(url) + '" target="_blank" rel="noopener">Ver preço</a>' : "") +
      '<a class="btn btn-linha btn-mini" href="' + esc(pedir) + '" target="_blank" rel="noopener">Pedir orçamento</a>' +
      '<button type="button" class="btn btn-linha btn-mini btn-icone" data-add="' + esc(p.sku) + '" title="Adicionar à lista de orçamento" aria-label="Adicionar ' + esc(p.nome) + ' à lista de orçamento">+</button>' +
      "</div></div></article>";
  }

  var grade = $("#lpq-grade"), busca = $("#lpq-q"), vazio = $("#lpq-vazio"), aviso = $("#lpq-filtro-ativo");
  var estado = { grupo: "todos", uso: null };

  function render() {
    var termos = normalizar(busca.value).split(/\s+/).filter(Boolean);
    var lista = PRODS.filter(function (p) {
      if (estado.grupo !== "todos" && p.grupo !== estado.grupo) return false;
      if (estado.uso && p.usos.indexOf(estado.uso) === -1) return false;
      var alvo = normalizar(p.nomeCompleto + " " + p.uso + " " + p.marca + " " + GRUPOS[p.grupo]);
      return termos.every(function (t) { return alvo.indexOf(t) !== -1; });
    });
    grade.innerHTML = lista.map(card).join("");
    vazio.hidden = lista.length > 0;
    if (!lista.length) $("#lpq-vazio-whats").href = linkWhats("Olá, InoveLabor! Procurei " + (busca.value ? '"' + busca.value + '"' : "um reagente") + " na página de reagentes e não encontrei. Vocês cotam?");
    $$(".lpq-chip").forEach(function (b) { b.classList.toggle("ativo", b.dataset.grupo === estado.grupo); });
    // No celular os filtros rolam de lado: traz o ativo para dentro da tela.
    var fila = $(".lpq-chips"), chip = $(".lpq-chip.ativo");
    if (fila && chip) fila.scrollLeft = chip.offsetLeft - fila.offsetLeft - 16;
    $$(".lpq-app").forEach(function (b) { b.classList.toggle("ativo", b.dataset.filtroUso === estado.uso); });
    if (estado.uso) {
      aviso.hidden = false;
      aviso.innerHTML = "Mostrando itens para <strong>" + esc(USOS[estado.uso]) + '</strong> <button type="button" data-limpar-uso>limpar ✕</button>';
    } else aviso.hidden = true;
  }

  function irParaProdutos() {
    var alvo = $("#produtos");
    if (alvo) alvo.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.addEventListener("click", function (e) {
    var chip = e.target.closest(".lpq-chip");
    if (chip) { estado.grupo = chip.dataset.grupo; render(); return; }
    var app = e.target.closest("[data-filtro-uso]");
    if (app) { estado.uso = estado.uso === app.dataset.filtroUso ? null : app.dataset.filtroUso; estado.grupo = "todos"; render(); irParaProdutos(); return; }
    if (e.target.closest("[data-limpar-uso]")) { estado.uso = null; render(); return; }
    var elem = e.target.closest("[data-ir-grupo]");
    if (elem) { e.preventDefault(); estado.grupo = elem.dataset.irGrupo; estado.uso = null; render(); irParaProdutos(); }
  });
  var t;
  busca.addEventListener("input", function () { clearTimeout(t); t = setTimeout(render, 120); });

  render();

  // No iPhone a pinça ignora o viewport; no resto, o touch-action do CSS já impede o zoom.
  ["gesturestart", "gesturechange"].forEach(function (ev) { document.addEventListener(ev, function (e) { e.preventDefault(); }); });
})();
