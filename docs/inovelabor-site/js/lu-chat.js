/* Mini chat da Lu (quimicos.html): três perguntas e o WhatsApp da InoveLabor abre com a mensagem pronta.
   Usa window.PRODUTOS e window.LPQ.linkWhats (quimicos.js), que já inclui a campanha no texto. */
(function () {
  "use strict";
  var LU_FOTO = document.body.dataset.luFoto || "";
  var PRODS = window.PRODUTOS || [];
  var TIPOS = [
    ["agar", "Ágar"], ["caldos", "Caldos"], ["peptonas", "Peptonas e extratos"],
    ["calibracao", "Soluções de calibração"], ["indicadores", "Indicadores de pH"], ["kits", "Kits de reagentes"]
  ];
  var LOCAIS = ["Universidade ou escola", "Indústria", "Laboratório de análises", "Agronegócio", "Outro"];
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)");

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    if (tag === "button") n.type = "button";
    return n;
  }
  function avatar(cls) {
    var a = el("span", "lu-avatar " + (cls || ""));
    a.setAttribute("aria-hidden", "true");
    if (LU_FOTO) { var i = el("img"); i.src = LU_FOTO; i.alt = ""; a.appendChild(i); } else a.textContent = "Lu";
    return a;
  }

  // ---------- Estrutura ----------
  var abrir = el("button", "lu-abrir");
  abrir.setAttribute("aria-expanded", "false");
  abrir.setAttribute("aria-controls", "lu-chat");
  abrir.appendChild(avatar());
  var rot = el("span", "lu-abrir-texto");
  rot.appendChild(el("strong", "", "Fale com a Lu"));
  rot.appendChild(el("span", "", "Cotação em 3 perguntas"));
  abrir.appendChild(rot);

  // Balão de convite: aparece uma vez por visita e some sozinho.
  var convite = el("button", "lu-convite");
  convite.hidden = true;
  convite.appendChild(avatar("lu-avatar-mini"));
  convite.appendChild(el("span", "", "Oi! Posso montar sua cotação?"));

  var chat = el("section", "lu-chat");
  chat.id = "lu-chat";
  chat.hidden = true;
  chat.setAttribute("role", "dialog");
  chat.setAttribute("aria-label", "Conversa com a Lu, assistente virtual da InoveLabor");
  var topo = el("div", "lu-topo");
  topo.appendChild(avatar());
  var quem = el("div", "lu-quem");
  quem.appendChild(el("strong", "", "Lu"));
  quem.appendChild(el("span", "", "Assistente virtual da InoveLabor"));
  topo.appendChild(quem);
  var refazer = el("button", "lu-topo-btn lu-refazer", "Recomeçar");
  var fechar = el("button", "lu-topo-btn lu-fechar", "✕");
  fechar.setAttribute("aria-label", "Fechar conversa");
  topo.appendChild(refazer); topo.appendChild(fechar);
  var barra = el("div", "lu-progresso");
  barra.setAttribute("aria-hidden", "true");
  barra.appendChild(el("span"));
  var msgs = el("div", "lu-msgs");
  msgs.setAttribute("role", "log");
  msgs.setAttribute("aria-live", "polite");
  var form = el("form", "lu-form");
  var campo = el("input");
  campo.type = "text"; campo.maxLength = 300; campo.autocomplete = "off"; campo.id = "lu-campo";
  campo.setAttribute("aria-label", "Escreva sua resposta para a Lu");
  var enviar = el("button", "lu-enviar", "Enviar");
  enviar.type = "submit";
  form.appendChild(campo); form.appendChild(enviar);
  chat.appendChild(topo); chat.appendChild(barra); chat.appendChild(msgs); chat.appendChild(form);
  document.body.appendChild(abrir); document.body.appendChild(convite); document.body.appendChild(chat);

  // ---------- Conversa ----------
  var passo, dados, rodada = 0, veioDe = abrir;

  function rolar() { msgs.scrollTo({ top: msgs.scrollHeight, behavior: calmo.matches ? "auto" : "smooth" }); }
  function progresso(n) { barra.firstChild.style.transform = "scaleX(" + n / 3 + ")"; }
  function eu(t) { msgs.appendChild(el("p", "lu-msg lu-msg-eu", t)); rolar(); }
  function limparOpcoes() { Array.prototype.forEach.call(msgs.querySelectorAll(".lu-opcoes"), function (o) { o.remove(); }); }
  function lu(t, depois) {
    var r = rodada, bolha = el("p", "lu-msg lu-digitando");
    for (var i = 0; i < 3; i++) bolha.appendChild(el("i"));
    chat.classList.add("lu-escrevendo");
    msgs.appendChild(bolha); rolar();
    setTimeout(function () {
      if (r !== rodada) return;
      chat.classList.remove("lu-escrevendo");
      bolha.className = "lu-msg lu-chegou"; bolha.textContent = t;
      if (depois) depois();
      rolar();
    }, calmo.matches ? 0 : 750);
  }
  function opcoes(lista, aoTocar) {
    var g = el("div", "lu-opcoes");
    lista.forEach(function (o, i) {
      var b = el("button", "lu-op", o[1]);
      b.style.setProperty("--n", Math.min(i, 9));
      b.addEventListener("click", function () { aoTocar(o, b); });
      g.appendChild(b);
    });
    msgs.appendChild(g);
    return g;
  }
  function entrada(ativa, dica) { form.hidden = !ativa; campo.placeholder = dica || ""; campo.value = ""; }

  function comecar() {
    rodada++; msgs.textContent = ""; dados = { tipo: "", itens: "", local: "" }; passo = "tipo"; progresso(0);
    entrada(true, "Ou escreva o que precisa…");
    lu("Oi! Eu sou a Lu, da InoveLabor. O que você está procurando?", function () {
      opcoes(TIPOS.concat([["", "Outro produto"]]), function (o) { responderTipo(o[0], o[1]); });
    });
  }
  function responderTipo(id, nome) {
    if (passo !== "tipo") return;
    passo = "itens"; progresso(1); limparOpcoes(); eu(nome); dados.tipo = nome;
    var lista = PRODS.filter(function (p) { return id && p.grupo === id; });
    if (!lista.length) {
      entrada(true, "Produto, marca e quantidade…");
      lu("Me conta quais produtos, com marca e quantidade, se já souber.");
      return;
    }
    entrada(true, "Ou escreva item e quantidade…");
    lu("Quais destes você precisa? Pode marcar mais de um.", function () {
      var marcados = [];
      var seguir;
      var g = opcoes(lista.map(function (p) { return [p.nomeCompleto, p.nome.replace(/ Frasco 500G$/i, "")]; }), function (o, b) {
        var i = marcados.indexOf(o[0]);
        if (i === -1) marcados.push(o[0]); else marcados.splice(i, 1);
        b.setAttribute("aria-pressed", String(i === -1));
        seguir.textContent = marcados.length ? "Continuar com " + marcados.length + (marcados.length === 1 ? " item" : " itens") : "Ainda não sei qual";
      });
      Array.prototype.forEach.call(g.children, function (b) { b.setAttribute("aria-pressed", "false"); });
      g.classList.add("lu-opcoes-itens");
      var pe = el("div", "lu-opcoes");
      seguir = el("button", "lu-op lu-op-forte", "Ainda não sei qual");
      seguir.addEventListener("click", function () {
        responderItens(marcados.length ? marcados.map(function (m) { return "- " + m; }).join("\n") : "Ainda não sei qual, quero ajuda para escolher");
      });
      pe.appendChild(seguir); msgs.appendChild(pe);
    });
  }
  function responderItens(t) {
    if (passo !== "itens") return;
    passo = "local"; progresso(2); limparOpcoes(); eu(t.replace(/^- /gm, "")); dados.itens = t;
    entrada(true, "Ou escreva…");
    lu("Anotado. Para onde é a compra?", function () {
      opcoes(LOCAIS.map(function (l) { return [l, l]; }), function (o) { responderLocal(o[0]); });
    });
  }
  function responderLocal(t) {
    if (passo !== "local") return;
    passo = "fim"; progresso(3); limparOpcoes(); eu(t); dados.local = t; entrada(false);
    lu("Prontinho! Montei a mensagem. Toque abaixo para enviar no WhatsApp e um vendedor responde com preço e prazo.", function () {
      var texto = "Olá, InoveLabor! Falei com a Lu na página de químicos e quero uma cotação.\n\n" +
        (dados.tipo ? "Procuro: " + dados.tipo + "\n" : "") + "Itens:\n" + dados.itens + "\nPara: " + dados.local;
      var g = el("div", "lu-opcoes lu-final");
      var a = el("a", "btn btn-cta lu-whats", "Enviar no WhatsApp →");
      a.href = window.LPQ.linkWhats(texto); a.target = "_blank"; a.rel = "noopener";
      g.appendChild(a); msgs.appendChild(g);
      a.focus({ preventScroll: true });
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var t = campo.value.trim();
    if (!t) return;
    if (passo === "tipo") { // quem já escreve o pedido pula a segunda pergunta
      passo = "itens"; responderItens(t);
    } else if (passo === "itens") responderItens(t);
    else if (passo === "local") responderLocal(t);
  });

  // ---------- Abrir e fechar ----------
  var saida, convidou = false;
  function convidar(sim) { convite.hidden = !sim; if (sim) convidou = true; }
  setTimeout(function () {
    if (passo || convidou) return;
    convidar(true);
    setTimeout(function () { convidar(false); }, 9000);
  }, 3500);
  convite.addEventListener("click", function () { mostrar(window.innerWidth > 860 ? abrir : document.querySelector("[data-lu]")); });

  function mostrar(origem) {
    veioDe = origem || abrir;
    clearTimeout(saida); chat.classList.remove("lu-saindo"); convidar(false);
    chat.hidden = false; document.body.classList.add("lu-aberta");
    abrir.setAttribute("aria-expanded", "true");
    if (!passo) comecar();
    fechar.focus({ preventScroll: true });
  }
  function esconder() {
    chat.classList.add("lu-saindo");
    saida = setTimeout(function () { chat.hidden = true; chat.classList.remove("lu-saindo"); }, calmo.matches ? 0 : 200);
    document.body.classList.remove("lu-aberta");
    abrir.setAttribute("aria-expanded", "false");
    veioDe.focus({ preventScroll: true });
  }
  abrir.addEventListener("click", function () { mostrar(abrir); });
  fechar.addEventListener("click", esconder);
  refazer.addEventListener("click", comecar);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("lu-aberta")) esconder(); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-lu]"), function (b) { b.addEventListener("click", function () { mostrar(b); }); });
})();
