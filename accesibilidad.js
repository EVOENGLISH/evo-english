/* EVO ENGLISH · ACCESIBILIDAD (Fase 2, paso 23)
   1) Tamaño de letra: Normal / Grande / Muy grande (se recuerda en el aparato).
   2) Alto contraste: letras más oscuras, fondos sólidos y bordes marcados.
   3) Arreglos de contraste en modo claro (Aventura y lecciones se leían mal).
   4) Lector de pantalla (TalkBack / VoiceOver): zona principal, aviso de aciertos y
      errores, inglés marcado como inglés, ventanas con nombre, botón "saltar al contenido".
   Todo vive en este archivo; no cambia el plan de estudios. */
(function () {
 if (window.EvoA11y) return;
 var K_TAM = "evoTamano", K_CON = "evoContraste";
 var TAMS = { n: 1, g: 1.15, m: 1.3 };
 function leer(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
 function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
 function tam() { var t = leer(K_TAM, "n"); return TAMS[t] ? t : "n"; }
 function alto() { return leer(K_CON, "0") === "1"; }

 var CSS = [
  /* ---------- 0) Foco visible para quien navega con teclado o lector ---------- */
  "a:focus-visible,button:focus-visible,[role=button]:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid #0066FF!important;outline-offset:2px!important;box-shadow:0 0 0 5px rgba(255,255,255,.9)!important}",
  ".a11y-skip{position:fixed;left:8px;top:-60px;z-index:2147483600;background:#0B2247;color:#fff;padding:12px 18px;border-radius:12px;font:700 15px 'Space Grotesk',Arial,sans-serif;text-decoration:none;transition:top .15s}.a11y-skip:focus{top:8px}",
  ".a11y-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}",
  /* botones pequeños: mínimo cómodo para el dedo (44 px) */
  ".sb2,.qs,.rx,.vc-nav,.rd-play{min-width:44px;min-height:44px}",

  /* ---------- 1) Modo claro: textos hechos para fondo oscuro ---------- */
  "html:not([data-tema=\"dark\"]){--mut:#3F5878}",
  /* Aventura (pantalla del mapa) */
  "html:not([data-tema=\"dark\"]) .av-pill{color:#5C4300!important;background:#FFF6D6!important;border-color:#D9A800!important;box-shadow:0 2px 6px rgba(0,0,0,.08)!important}",
  "html:not([data-tema=\"dark\"]) .av-pill svg{stroke:#8A6500!important}",
  "html:not([data-tema=\"dark\"]) .av-progtxt{color:#27533C!important}",
  "html:not([data-tema=\"dark\"]) .av-prog{background:rgba(11,34,71,.14)!important}",
  /* Aventura (reto) */
  "html:not([data-tema=\"dark\"]) .av-hueco,html:not([data-tema=\"dark\"]) .av-op,html:not([data-tema=\"dark\"]) .av-run .rx{color:#0B1B33!important}",
  "html:not([data-tema=\"dark\"]) .av-op{background:#fff!important;border-color:#B7C8E3!important}",
  "html:not([data-tema=\"dark\"]) .av-op.sel{border-color:#B8860B!important;background:#FFF8E1!important}",
  "html:not([data-tema=\"dark\"]) .av-op.ok{background:#D8F5E5!important;border-color:#12A85F!important}",
  "html:not([data-tema=\"dark\"]) .av-op.bad{background:#FFE3E3!important;border-color:#E5484D!important}",
  "html:not([data-tema=\"dark\"]) .av-fb.ok{color:#0B5A33!important}",
  "html:not([data-tema=\"dark\"]) .av-fb.no{color:#8A1C20!important}",
  "html:not([data-tema=\"dark\"]) .av-run .stag{color:#0B3A8A!important}",
  /* Lecciones */
  "html:not([data-tema=\"dark\"]) .avp-tipo{color:#0B3A8A!important}",
  "html:not([data-tema=\"dark\"]) .stag{color:#0B4FA8!important;background:#E1ECFF!important}",
  "html:not([data-tema=\"dark\"]) .rcheck:disabled,html:not([data-tema=\"dark\"]) .rcheck:disabled[data-jz]{color:#4A5A74!important}",
  ".rcheck:disabled{opacity:1!important}",
  /* textos azules pequeños sobre fondo azul clarito */
  "html:not([data-tema=\"dark\"]) .badge,html:not([data-tema=\"dark\"]) .pill.go2,html:not([data-tema=\"dark\"]) .now,html:not([data-tema=\"dark\"]) .btnl,html:not([data-tema=\"dark\"]) .ut small,html:not([data-tema=\"dark\"]) nav a.on{color:#0050CC!important}",
  "html:not([data-tema=\"dark\"]) .vidtag{color:#0B2247!important}",
  "html:not([data-tema=\"dark\"]) .lvc.soon .lvb{color:#66758C!important}",
  /* verdes y blancos sobre color */
  ".hb-cta{background:linear-gradient(135deg,#0B8450,#07683C)!important;color:#fff!important}",
  ".cv-card.main,.hub-big{background:linear-gradient(135deg,#0050CC,#0A6FB0)!important}.cv-card.main small,.cv-card.main b,.hub-big small,.hub-big b{color:#fff!important}",
  "html:not([data-tema=\"dark\"]) .rango-info b,a.badge[href=\"#/insignias\"]{filter:brightness(.78)}",
  /* modo oscuro: azul más claro para letras y botones más firmes para el texto blanco */
  "html[data-tema=\"dark\"] .badge:not([href]),html[data-tema=\"dark\"] .pill.go2,html[data-tema=\"dark\"] .now,html[data-tema=\"dark\"] .btnl,html[data-tema=\"dark\"] .ut small,html[data-tema=\"dark\"] nav a.on,html[data-tema=\"dark\"] .stag{color:#9CC4FF!important}",
  "html[data-tema=\"dark\"] .btn.go,html[data-tema=\"dark\"] .btn.sm:not(.ghost),html[data-tema=\"dark\"] .rfoot .btn:not(.ghost){background:#1F63E0!important;color:#fff!important}",
  /* Títulos que van directo sobre la foto de fondo: siempre claros */
  "#app>section>h2,#app>h2,.podh2{color:#fff!important;text-shadow:0 1px 8px rgba(0,0,0,.55)}",
  "body:not(.modo-enfocado) .rtop .rc,.mun-live{color:#DCE8FA!important}",
  "html[data-tema=\"dark\"] .pill-toggle.on,html[data-tema=\"dark\"] .jz-seg[aria-pressed='true'],html[data-tema=\"dark\"] .a11y-seg[aria-pressed='true'],html[data-tema=\"dark\"] .tabs button.on,html[data-tema=\"dark\"] .btn:not(.ghost):not(.rcheck):not(.sm){background:#1F63E0!important;color:#fff!important}",
  "html[data-tema=\"dark\"] .btn.ghost[data-a=\"eliminar-cuenta\"],html[data-tema=\"dark\"] #app .btn.ghost[style*='C62828'],html[data-tema=\"dark\"] .btn.ghost.peligro{color:#FF9B9B!important;border-color:#FF9B9B!important}",
  "html[data-tema=\"dark\"] .vidtag{color:#CFE2FF!important;background:rgba(255,255,255,.12)!important}",
  /* ---------- 2) Alto contraste ---------- */
  "html[data-contraste=\"alto\"]{--mut:#14233B;--ink:#000;--line:#0B2247}",
  "html[data-contraste=\"alto\"][data-tema=\"dark\"]{--mut:#EAF2FF;--ink:#fff;--line:#9DB6DC}",
  "html[data-contraste=\"alto\"] .card,html[data-contraste=\"alto\"] .tool,html[data-contraste=\"alto\"] details.unit,html[data-contraste=\"alto\"] .quote,html[data-contraste=\"alto\"] .qp{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;border:2px solid var(--line)!important}",
  "html[data-contraste=\"alto\"]:not([data-tema=\"dark\"]) .card,html[data-contraste=\"alto\"]:not([data-tema=\"dark\"]) .tool,html[data-contraste=\"alto\"]:not([data-tema=\"dark\"]) details.unit{background:#fff!important}",
  "html[data-contraste=\"alto\"] body{background-image:linear-gradient(rgba(0,0,0,.62),rgba(0,0,0,.62)),url('assets/platform-bg.jpg')}",
  "html[data-contraste=\"alto\"] .card:not(.hot):not(.ubn):not(.presumir) .kick,html[data-contraste=\"alto\"] .card:not(.hot):not(.ubn):not(.presumir) .es,html[data-contraste=\"alto\"] .card:not(.hot):not(.ubn):not(.presumir) .es2{color:var(--mut)!important;opacity:1!important}",
  "html[data-contraste=\"alto\"] nav a{color:var(--ink)!important;font-weight:700}",
  "html[data-contraste=\"alto\"] a{text-decoration:underline}",
  "html[data-contraste=\"alto\"] .op,html[data-contraste=\"alto\"] .wd,html[data-contraste=\"alto\"] .av-op{border-width:3px!important}",
  "html[data-contraste=\"alto\"] .av-pill{color:#000!important;background:#FFE680!important;border-color:#000!important}",
  "html[data-contraste=\"alto\"] .av-progtxt{color:#0A2A1A!important;font-weight:800}",
  /* ---------- 3) Selector del Perfil ---------- */
  "html[data-tamano=\"g\"] .set,html[data-tamano=\"m\"] .set{flex-wrap:wrap;gap:8px 12px}#app a{overflow-wrap:anywhere}",
  ".a11y-segs{display:inline-flex;gap:4px;background:var(--s2);border-radius:12px;padding:3px}",
  ".a11y-seg{border:0;background:transparent;color:var(--mut);font:700 14px 'Space Grotesk',Arial,sans-serif;padding:8px 12px;border-radius:9px;cursor:pointer;min-height:44px;min-width:44px}",
  ".a11y-seg[aria-pressed='true']{background:var(--neon);color:#fff;box-shadow:0 2px 0 rgba(0,0,0,.18)}",
  ".a11y-seg.t1{font-size:14px}.a11y-seg.t2{font-size:18px}.a11y-seg.t3{font-size:23px}"
 ].join("\n");

 function estilo() {
  var s = document.getElementById("a11y-css");
  if (!s) { s = document.createElement("style"); s.id = "a11y-css"; s.textContent = CSS; }
  (document.head || document.documentElement).appendChild(s); // al final: gana a los demás estilos
 }

 /* Tamaño de letra: se escala el contenido (#app y el panel de admin). La barra de abajo
    queda igual para no desacomodarse. */
 function aplicarTam() {
  var z = TAMS[tam()], h = document.documentElement;
  h.setAttribute("data-tamano", tam());
  var app = document.getElementById("app");
  if (app) { app.style.zoom = z === 1 ? "" : String(z); }
  /* con zoom, los bloques "de borde a borde" calculan mal: se vuelven del ancho normal */
  var id = "a11y-zoomfix", st = document.getElementById(id);
  if (z === 1) { if (st) st.remove(); }
  else {
   if (!st) { st = document.createElement("style"); st.id = id; document.head.appendChild(st); }
   st.textContent = "@media (max-width:899px){html[data-tamano] .av-fullscreen,html[data-tamano] .rd-stage{width:auto!important;margin-left:0!important;margin-right:0!important}}#app{max-width:100vw}";
  }
 }
 function aplicarCon() { var h = document.documentElement; if (alto()) h.setAttribute("data-contraste", "alto"); else h.removeAttribute("data-contraste"); }
 function pintarSegs() {
  var t = tam(), bs = document.querySelectorAll("[data-a11y-tam]");
  for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", bs[i].getAttribute("data-a11y-tam") === t ? "true" : "false");
  var c = document.querySelectorAll("[data-a11y-con]");
  for (var j = 0; j < c.length; j++) c[j].setAttribute("aria-pressed", (c[j].getAttribute("data-a11y-con") === "1") === alto() ? "true" : "false");
 }
 function fijarTam(t) { if (!TAMS[t]) t = "n"; guardar(K_TAM, t); aplicarTam(); pintarSegs(); anunciar("Tamaño de letra: " + ({ n: "normal", g: "grande", m: "muy grande" })[t]); }
 function fijarCon(v) { guardar(K_CON, v ? "1" : "0"); aplicarCon(); pintarSegs(); anunciar(v ? "Alto contraste activado" : "Alto contraste desactivado"); }

 function filaPerfil() {
  var t = tam(), a = alto();
  function bt(v, txt, cl, nom) { return '<button type="button" class="a11y-seg ' + cl + '" data-a11y-tam="' + v + '" aria-pressed="' + (t === v) + '" aria-label="' + nom + '">' + txt + '</button>'; }
  function bc(v, txt) { return '<button type="button" class="a11y-seg" data-a11y-con="' + v + '" aria-pressed="' + (a === (v === "1")) + '">' + txt + '</button>'; }
  return '<div class="set"><span id="a11y-lt">Tamaño de letra</span><span class="a11y-segs" role="group" aria-labelledby="a11y-lt">'
   + bt("n", "A", "t1", "Normal") + bt("g", "A", "t2", "Grande") + bt("m", "A", "t3", "Muy grande") + '</span></div>'
   + '<div class="set"><span id="a11y-lc">Alto contraste</span><span class="a11y-segs" role="group" aria-labelledby="a11y-lc">'
   + bc("0", "No") + bc("1", "Sí") + '</span></div>';
 }
 document.addEventListener("click", function (e) {
  var t = e.target && e.target.closest ? e.target.closest("[data-a11y-tam],[data-a11y-con]") : null;
  if (!t) return;
  if (t.hasAttribute("data-a11y-tam")) fijarTam(t.getAttribute("data-a11y-tam"));
  else fijarCon(t.getAttribute("data-a11y-con") === "1");
 });

 /* ---------- Lector de pantalla ---------- */
 var vivo = null;
 function anunciar(txt) {
  try {
   if (!vivo) { vivo = document.createElement("div"); vivo.className = "a11y-sr"; vivo.setAttribute("role", "status"); vivo.setAttribute("aria-live", "polite"); document.body.appendChild(vivo); }
   vivo.textContent = ""; setTimeout(function () { vivo.textContent = txt; }, 60);
  } catch (e) {}
 }
 var EN = ".en,.bigp,.rd-en p,.numcard-big,.discrim-op b,.vc-card h2,.av-frase b,.rw-bubble[lang]";
 function repasar() {
  var d = document;
  var app = d.getElementById("app"); if (app && !app.hasAttribute("role")) { app.setAttribute("role", "main"); app.setAttribute("id", "app"); }
  var nav = d.getElementById("nav"); if (nav && !nav.hasAttribute("aria-label")) nav.setAttribute("aria-label", "Navegación principal");
  /* avisos de acierto / error / ayuda: el lector los lee solos */
  var fb = d.querySelectorAll(".fb:not([role]),.av-fb:not([role]),.discrim-fb:not([role])");
  for (var i = 0; i < fb.length; i++) { fb[i].setAttribute("role", "status"); fb[i].setAttribute("aria-live", "polite"); }
  /* inglés marcado como inglés (para que se pronuncie bien) */
  var en = d.querySelectorAll(EN);
  for (var j = 0; j < en.length; j++) if (!en[j].hasAttribute("lang")) en[j].setAttribute("lang", "en");
  /* ventanas emergentes */
  var md = d.querySelectorAll(".mmwrap:not([role]),.mic-modal:not([role]),.qmwrap:not([role])");
  for (var k = 0; k < md.length; k++) { md[k].setAttribute("role", "dialog"); md[k].setAttribute("aria-modal", "true"); var h = md[k].querySelector("h2,h3"); if (h) { if (!h.id) h.id = "a11y-h" + Math.floor(Math.random() * 1e6); md[k].setAttribute("aria-labelledby", h.id); } }
  /* botones solo con dibujo y sin nombre: se les da uno según su acción */
  var NOM = { back: "Regresar", pprev: "Anterior", pnext: "Siguiente", prev: "Anterior", next: "Siguiente", close: "Cerrar", speak: "Escuchar", play: "Escuchar", mic: "Hablar", "toggle-sound": "Sonido" };
  var bs = d.querySelectorAll("button:not([aria-label]),a[href]:not([aria-label])");
  for (var m = 0; m < bs.length; m++) {
   var b = bs[m]; if ((b.textContent || "").trim() || b.title) continue;
   var im = b.querySelector("img[alt]:not([alt=''])"); if (im) continue;
   var nom = NOM[b.getAttribute("data-a")] || (b.className && /backfab/.test(b.className) ? "Regresar" : "");
   if (!nom && /rx/.test(b.className || "")) nom = "Cerrar y salir de la lección";
   if (!nom && /sb2|rd-play|qs/.test(b.className || "")) nom = "Escuchar";
   if (nom) b.setAttribute("aria-label", nom);
  }
  /* imágenes decorativas sin alt */
  var im2 = d.querySelectorAll("img:not([alt])"); for (var n = 0; n < im2.length; n++) im2[n].setAttribute("alt", "");
  pintarSegs();
 }
 var pend = 0;
 function programar() { if (pend) return; pend = setTimeout(function () { pend = 0; try { repasar(); } catch (e) {} }, 250); }

 function saltar() {
  if (document.querySelector(".a11y-skip")) return;
  var a = document.createElement("a"); a.className = "a11y-skip"; a.href = "#app"; a.textContent = "Saltar al contenido";
  a.addEventListener("click", function (e) { var app = document.getElementById("app"); if (app) { e.preventDefault(); app.setAttribute("tabindex", "-1"); app.focus(); } });
  document.body.insertBefore(a, document.body.firstChild);
 }

 function iniciar() {
  estilo(); aplicarCon(); aplicarTam(); saltar(); repasar();
  try { new MutationObserver(programar).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  window.addEventListener("load", function () { estilo(); aplicarTam(); });
 }
 /* el tamaño y el contraste se ponen lo antes posible para que no "salte" la pantalla */
 aplicarCon();
 try { var tm = TAMS[tam()]; if (tm !== 1) { document.documentElement.setAttribute("data-tamano", tam()); } } catch (e) {}
 if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
 window.EvoA11y = { filaPerfil: filaPerfil, tamano: fijarTam, contraste: fijarCon, anunciar: anunciar, repasar: repasar };
})();
