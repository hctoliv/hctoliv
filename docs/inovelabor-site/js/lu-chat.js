/* Mini chat da Lu (quimicos.html), no formato do chat da Rosa França:
   três toques e o WhatsApp da InoveLabor abre com o resumo pronto.
   Os botões gerais de WhatsApp (data-whatsapp) abrem o chat; sem JavaScript, continuam indo direto. */
(function () {
  "use strict";
  var FOTO = document.body.dataset.luFoto || "";
  var PERG = [
    { k: "tipo", txt: "O que você está procurando?", ops: ["Ágar", "Caldos", "Peptonas e extratos", "Soluções de calibração", "Indicadores de pH", "Kits de reagentes", "Outro produto"] },
    { k: "local", txt: "Boa escolha! Para onde é a compra?", ops: ["Universidade ou escola", "Indústria", "Laboratório de análises", "Agronegócio", "Outro"] },
    { k: "prazo", txt: "Perfeito. E para quando você precisa?", ops: ["O quanto antes", "Neste mês", "Só pesquisando por enquanto"] }
  ];
  var ICONE = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.4-1.5-.9-.8-1.5-1.8-1.6-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.3 5.2 4.6.7.3 1.3.5 1.8.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2S21.8 6.6 21.8 12 17.4 21.8 12 21.8zM12 0C5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6c1.8 1 3.8 1.5 5.8 1.5 6.6 0 12-5.4 12-12S18.6 0 12 0z"/></svg>';
  var AVATAR = FOTO ? '<img class="lu-avatar" src="' + FOTO + '" alt="" width="42" height="42">' : '<span class="lu-avatar" aria-hidden="true">Lu</span>';

  document.body.insertAdjacentHTML("beforeend",
    '<button type="button" class="lu-lanc" id="lu-lanc">' + ICONE + "Fale com a Lu</button>" +
    '<div class="lu-convite" id="lu-convite" hidden><button type="button" class="lu-convite-abrir">' + AVATAR + "<span>Oi! Quer uma cotação? Te ajudo em 3 toques 🙂</span></button>" +
    '<button type="button" class="lu-convite-x" aria-label="Fechar convite">×</button></div>' +
    '<div class="lu-fundo" id="lu-fundo" hidden></div>' +
    '<section class="lu-chat" id="lu-chat" role="dialog" aria-label="Conversa com a Lu, assistente virtual da InoveLabor" hidden>' +
      '<div class="lu-topo">' + AVATAR + "<div><b>Lu · InoveLabor</b><small>assistente virtual</small></div>" +
      '<button type="button" class="lu-x" id="lu-x" aria-label="Fechar conversa">×</button></div>' +
      '<div class="lu-msgs" id="lu-msgs" role="log" aria-live="polite"></div>' +
      '<div class="lu-pe"><a class="lu-ir" id="lu-ir" target="_blank" rel="noopener" hidden>' + ICONE + "Continuar no WhatsApp</a>" +
      '<a class="lu-pular" id="lu-pular" target="_blank" rel="noopener">Prefiro ir direto para o WhatsApp</a></div>' +
    "</section>");

  function $(id) { return document.getElementById(id); }
  var chat = $("lu-chat"), msgs = $("lu-msgs"), fundo = $("lu-fundo"), ir = $("lu-ir"), pular = $("lu-pular"), lanc = $("lu-lanc"), convite = $("lu-convite");
  var resp = {}, passo = 0, iniciado = false, veioDe = lanc;

  function bolha(txt, quem) {
    var d = document.createElement("p");
    d.className = "lu-msg " + quem; d.textContent = txt;
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
    return d;
  }
  function fala(txt, depois) {
    var d = bolha("", "lu-dela lu-digitando");
    d.innerHTML = "<i></i><i></i><i></i>";
    setTimeout(function () {
      d.className = "lu-msg lu-dela"; d.textContent = txt;
      if (depois) depois();
      msgs.scrollTop = msgs.scrollHeight;
    }, 650);
  }
  function resumo() {
    return window.LPQ.linkWhats("Olá! Falei com a Lu na página de químicos e quero uma cotação.\nProcuro: " + resp.tipo + "\nPara: " + resp.local + "\nPrazo: " + resp.prazo);
  }
  function pergunta() {
    var P = PERG[passo];
    fala(P.txt, function () {
      var box = document.createElement("div");
      box.className = "lu-ops";
      P.ops.forEach(function (op) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = op;
        b.addEventListener("click", function () {
          box.remove(); bolha(op, "lu-minha"); resp[P.k] = op; passo++;
          if (PERG[passo]) pergunta(); else fim();
        });
        box.appendChild(b);
      });
      msgs.appendChild(box);
    });
  }
  // Abre o WhatsApp ainda dentro do toque, senão o navegador bloqueia a janela.
  function fim() {
    ir.href = resumo(); ir.hidden = false; pular.hidden = true;
    bolha("Prontinho! Abrindo o nosso WhatsApp com o seu resumo… Se não abrir, toque no botão abaixo.", "lu-dela");
    ir.click();
    ir.focus({ preventScroll: true });
  }

  function abrir(origem) {
    veioDe = origem;
    convite.hidden = true; chat.hidden = false; fundo.hidden = false; lanc.classList.add("lu-off");
    pular.href = window.LPQ.linkWhats("Olá, InoveLabor! Vim pela página de químicos e quero uma cotação.");
    if (!iniciado) { iniciado = true; fala("Oi! Eu sou a Lu, da InoveLabor 👋 Em 3 toques eu anoto o seu pedido e te levo para o nosso WhatsApp, sem formulário.", pergunta); }
    $("lu-x").focus({ preventScroll: true });
  }
  function fechar() {
    chat.hidden = true; fundo.hidden = true; lanc.classList.remove("lu-off");
    veioDe.focus({ preventScroll: true });
  }

  lanc.addEventListener("click", function () { abrir(lanc); });
  $("lu-x").addEventListener("click", fechar);
  fundo.addEventListener("click", fechar);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !chat.hidden) fechar(); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-lu], [data-whatsapp]"), function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); abrir(b); });
  });

  // Convite discreto depois de 15 s, uma vez por visita.
  function jaViu(marcar) {
    try { if (marcar) sessionStorage.setItem("lu_convite", "1"); return sessionStorage.getItem("lu_convite") === "1"; } catch (e) { return false; }
  }
  setTimeout(function () { if (!iniciado && !jaViu()) { convite.hidden = false; jaViu(true); } }, 15000);
  convite.querySelector(".lu-convite-abrir").addEventListener("click", function () { abrir(lanc); });
  convite.querySelector(".lu-convite-x").addEventListener("click", function () { convite.hidden = true; });
})();
