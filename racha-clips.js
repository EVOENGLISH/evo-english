/* ==========================================================================
   EVO ENGLISH — CLIPS DE RACHA (EvoRachaClip)
   Un clip cortito de LEVO (y luego LEVA) que sale:
     1) JUSTO AL TERMINAR UNA LECCIÓN, antes de las pantallas de XP y racha.
        - racha nueva de 1 a 3 días  -> "pocos días"  (pulgar arriba)
        - racha de 4 días o más      -> "varios días" (brazos cruzados)
        - acaba de perder la racha y volvió a empezar -> "perdida" (mano abierta)
     2) AL ABRIR LA APP, si la racha se apaga hoy (practicó ayer pero hoy no)
        -> "por perder" (apuntando con el dedo)

   Reglas para no cansar al alumno:
     - Máximo UNA vez por sesión en cada momento (al abrir / al terminar lección).
     - Al abrir, además, solo una vez por día.
     - Se cierra con un toque (botón X, fuera del video, o tecla Esc).
     - Si el video no carga (sin internet), se salta solo y todo sigue normal.
     - Si el celular tiene "reducir movimiento", NO arranca solo: muestra la foto
       con un botón de play.
     - Sin datos inventados: el número de racha sale de PROG.streak.
   Para apagarlo sin tocar código:  localStorage.setItem("evoRachaClip","off")

   Cada alumno ve los clips del guía que eligió (Levo o Leva).
   ========================================================================== */
(function () {
 "use strict";

 var CLIPS = {
  levo: {
   por_perder: { v: "racha-levo-por-perder.mp4", p: "racha-levo-por-perder.jpg" },
   pocos:      { v: "racha-levo-pocos-dias.mp4",  p: "racha-levo-pocos-dias.jpg" },
   varios:     { v: "racha-levo-varios-dias.mp4", p: "racha-levo-varios-dias.jpg" },
   perdida:    { v: "racha-levo-perdida.mp4",     p: "racha-levo-perdida.jpg" }
  },
  leva: {
   por_perder: { v: "racha-leva-por-perder.mp4", p: "racha-leva-por-perder.jpg" },
   pocos:      { v: "racha-leva-pocos-dias.mp4",  p: "racha-leva-pocos-dias.jpg" },
   varios:     { v: "racha-leva-varios-dias.mp4", p: "racha-leva-varios-dias.jpg" },
   perdida:    { v: "racha-leva-perdida.mp4",     p: "racha-leva-perdida.jpg" }
  }
 };

 var reducir = false;
 try { reducir = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}
 function apagado() { try { return localStorage.getItem("evoRachaClip") === "off"; } catch (e) { return false; } }
 function ahorro() { try { var c = navigator.connection; return !!(c && c.saveData); } catch (e) { return false; } }
 function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

 /* ---------- fechas y datos del alumno ---------- */
 function pad(n) { return (n < 10 ? "0" : "") + n; }
 function dia(off) { var d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
 function prog() { try { return window.PROG || (typeof PROG !== "undefined" ? PROG : null); } catch (e) { return null; } }
 function usuario() {
  try { var u = window.LoginOnboarding && window.LoginOnboarding.usuarioActual && window.LoginOnboarding.usuarioActual(); return (u && u.usuario) || "anon"; } catch (e) { return "anon"; }
 }
 function guia() {
  /* el guía que eligió el alumno (Levo o Leva); si no hay, Levo */
  if (!CLIPS.leva) return "levo";
  try {
   var g = (window.EvoGuia && window.EvoGuia.get && window.EvoGuia.get()) || localStorage.getItem("evoGuia:" + usuario()) || "";
   return /leva/i.test(g) ? "leva" : "levo";
  } catch (e) { return "levo"; }
 }
 function visto(k) { try { return sessionStorage.getItem("evoRachaVisto:" + k) === "1"; } catch (e) { return false; } }
 function marcar(k) { try { sessionStorage.setItem("evoRachaVisto:" + k, "1"); } catch (e) {} }

 /* ---------- ¿la racha acaba de romperse y el alumno volvió a empezar? ----------
    Se anota justo cuando la app actualiza la racha (touchStreak), porque después
    ya no se puede saber cuánto llevaba antes. */
 var reinicio = false;
 function enganchar() {
  var f = window.touchStreak;
  if (typeof f !== "function" || f.__rc) return typeof f === "function";
  var nueva = function () {
   var P = prog(), antes = P ? { s: P.streak || 0, d: P.lastDay } : null;
   var r = f.apply(this, arguments);
   try {
    var Q = prog();
    if (antes && Q && Q.lastDay !== antes.d) reinicio = antes.s >= 2 && (Q.streak || 0) === 1 && antes.d !== dia(-1);
   } catch (e) {}
   return r;
  };
  nueva.__rc = 1;
  window.touchStreak = nueva;
  return true;
 }
 (function intentar(n) { if (!enganchar() && n < 40) setTimeout(function () { intentar(n + 1); }, 250); })(0);

 /* ---------- qué clip toca ---------- */
 function estado(ctx) {
  var P = prog(); if (!P) return null;
  var n = P.streak || 0, hoy = P.lastDay === dia(0), ayer = P.lastDay === dia(-1);
  if (ctx === "leccion") {
   if (!hoy || n < 1) return null;
   if (reinicio) return { tipo: "perdida", n: n };
   return { tipo: n >= 4 ? "varios" : "pocos", n: n };
  }
  /* ctx === "abrir": solo si la racha se apaga hoy */
  if (n > 0 && ayer) return { tipo: "por_perder", n: n };
  return null;
 }

 /* ---------- pantalla del clip ---------- */
 var CSS = ".rc-ov{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));background:rgba(6,10,20,.88);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;transition:opacity .25s ease}" +
  ".rc-ov.on{opacity:1}" +
  ".rc-card{position:relative;width:min(84vw,calc(74vh * 0.5625),380px);aspect-ratio:9/16;border-radius:24px;overflow:hidden;background:#0b1220;box-shadow:0 0 0 3px #2CD0FF,0 0 34px rgba(255,140,0,.55),0 18px 50px rgba(0,0,0,.6);transform:scale(.92);transition:transform .3s cubic-bezier(.2,1.2,.3,1)}" +
  ".rc-ov.on .rc-card{transform:scale(1)}" +
  ".rc-card video,.rc-card img.rc-poster{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}" +
  ".rc-x{position:fixed;top:max(10px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.55);background:rgba(10,16,30,.7);color:#fff;font:700 22px/1 system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:3}" +
  ".rc-x:focus-visible,.rc-go:focus-visible,.rc-snd:focus-visible,.rc-play:focus-visible{outline:3px solid #FFD60A;outline-offset:2px}" +
  ".rc-chip{display:flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;background:#12203a;border:2px solid #2CD0FF;color:#fff;font:800 17px/1.1 system-ui,-apple-system,Segoe UI,sans-serif;text-align:center}" +
  ".rc-chip img{width:26px;height:26px;object-fit:contain}" +
  ".rc-go{min-height:48px;padding:12px 34px;border-radius:999px;border:0;background:linear-gradient(180deg,#FFB300,#FF7A00);color:#1a1000;font:800 18px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 5px 0 #b34f00;opacity:.0;pointer-events:none;transition:opacity .25s}" +
  ".rc-go.show{opacity:1;pointer-events:auto}" +
  ".rc-snd{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);padding:9px 16px;border-radius:999px;border:0;background:rgba(10,16,30,.8);color:#fff;font:700 14px/1 system-ui,sans-serif;cursor:pointer;z-index:3;white-space:nowrap}" +
  ".rc-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:84px;height:84px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#111;font-size:36px;cursor:pointer;z-index:3}" +
  "@media (prefers-reduced-motion:reduce){.rc-ov,.rc-card,.rc-go{transition:none}}";
 function css() {
  if (document.getElementById("rc-css")) return;
  var s = document.createElement("style"); s.id = "rc-css"; s.textContent = CSS; document.head.appendChild(s);
 }

 function textoChip(e) {
  if (e.tipo === "por_perder") return "Tu racha de " + e.n + (e.n === 1 ? " día" : " días") + " se apaga hoy";
  if (e.tipo === "perdida") return "";
  return e.n + (e.n === 1 ? " día de racha" : " días de racha");
 }

 var abierto = null;
 function mostrar(e, alCerrar) {
  var g = CLIPS[guia()] || CLIPS.levo, c = g[e.tipo];
  if (!c) { alCerrar(); return; }
  css();
  var fin = false, auto = 0, listo = false;
  var ov = document.createElement("div");
  ov.className = "rc-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Mensaje de tu guía");
  var chip = textoChip(e);
  ov.innerHTML = '<div class="rc-card">' +
   '<img class="rc-poster" src="' + c.p + '" alt="">' +
   '<video playsinline webkit-playsinline preload="auto" poster="' + c.p + '"></video>' +
   '</div>' +
   '<button type="button" class="rc-x" aria-label="Cerrar">✕</button>' +
   (chip ? '<div class="rc-chip"><img src="fx-flame-on.webp" alt="">' + esc(chip) + '</div>' : "") +
   '<button type="button" class="rc-go">Continuar</button>';
  document.body.appendChild(ov);
  abierto = ov;
  var card = ov.querySelector(".rc-card"), v = ov.querySelector("video"), go = ov.querySelector(".rc-go"), poster = ov.querySelector(".rc-poster");
  var xb = ov.querySelector(".rc-x");

  function cerrar() {
   if (fin) return; fin = true; clearTimeout(auto); clearTimeout(corte);
   try { v.pause(); } catch (er) {}
   document.removeEventListener("keydown", tecla, true);
   ov.classList.remove("on");
   setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); if (abierto === ov) abierto = null; }, reducir ? 0 : 220);
   try { alCerrar(); } catch (er) {}
  }
  function tecla(ev) { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); cerrar(); } }
  document.addEventListener("keydown", tecla, true);
  xb.addEventListener("click", function (ev) { ev.stopPropagation(); cerrar(); });
  go.addEventListener("click", cerrar);
  ov.addEventListener("click", function (ev) { if (ev.target === ov) cerrar(); });

  /* si el video no carga en 5 segundos o falla: se salta solo, sin avisar */
  var corte = setTimeout(function () { if (!listo) cerrar(); }, 5000);
  v.addEventListener("error", function () { if (!listo) cerrar(); });
  v.addEventListener("playing", function () { listo = true; clearTimeout(corte); poster.style.display = "none"; });
  v.addEventListener("ended", function () {
   go.classList.add("show");
   auto = setTimeout(cerrar, 2200);
  });
  go.classList.remove("show");
  setTimeout(function () { if (!fin) go.classList.add("show"); }, 6500); /* por si el video se atora */

  function sonido() {
   var b = document.createElement("button"); b.type = "button"; b.className = "rc-snd"; b.textContent = "🔊 Toca para oír";
   b.addEventListener("click", function (ev) { ev.stopPropagation(); v.muted = false; try { v.currentTime = 0; v.play(); } catch (er) {} if (b.parentNode) b.parentNode.removeChild(b); });
   card.appendChild(b);
  }
  function arrancar() {
   v.src = c.v; v.muted = false;
   var p; try { p = v.play(); } catch (er) {}
   if (p && p.catch) p.catch(function () {
    /* el navegador no deja con sonido: va sin sonido y un botón lo activa */
    v.muted = true;
    var q; try { q = v.play(); } catch (er) {}
    if (q && q.then) q.then(sonido, function () { if (!listo) cerrar(); }); else sonido();
   });
  }
  requestAnimationFrame(function () { ov.classList.add("on"); });
  if (reducir || ahorro()) {
   /* sin arranque automático: foto + botón de play */
   clearTimeout(corte); listo = true;
   var pb = document.createElement("button"); pb.type = "button"; pb.className = "rc-play"; pb.setAttribute("aria-label", "Ver el mensaje de tu guía"); pb.textContent = "▶";
   pb.addEventListener("click", function (ev) { ev.stopPropagation(); if (pb.parentNode) pb.parentNode.removeChild(pb); arrancar(); });
   card.appendChild(pb);
   go.classList.add("show");
  } else arrancar();
  try { xb.focus({ preventScroll: true }); } catch (er) {}
 }

 /* ---------- puertas de entrada ---------- */

 /* Justo al terminar la lección: final.js llama aquí ANTES de empezar sus pantallas
    (festejo, XP, racha). Cuando el clip se cierra, sigue todo igual que siempre. */
 function antes(seguir) {
  var hecho = false;
  function sigue() { if (hecho) return; hecho = true; seguir(); }
  try {
   if (apagado() || visto("leccion") || abierto) { setTimeout(sigue, 50); return; }
   var e = estado("leccion");
   if (!e) { setTimeout(sigue, 50); return; }
   marcar("leccion");
   mostrar(e, sigue);
  } catch (er) { setTimeout(sigue, 50); }
 }

 /* Al abrir la app: si la racha se apaga hoy, Levo avisa (una vez por sesión y por día). */
 function alAbrir() {
  try {
   if (apagado() || visto("abrir")) return;
   var k = "evoRachaAbrir:" + usuario(), hoy = dia(0);
   try { if (localStorage.getItem(k) === hoy) { marcar("abrir"); return; } } catch (er) {}
   var e = estado("abrir"); if (!e) return;
   var ov = document.getElementById("auth-overlay");
   if (ov && ov.offsetParent !== null) return;               /* todavía en el login */
   if (document.querySelector(".rres,.cv-chat,#cv-chat")) return; /* en medio de una lección o charla */
   marcar("abrir"); try { localStorage.setItem(k, hoy); } catch (er) {}
   mostrar(e, function () {});
  } catch (er) {}
 }
 (function esperar(n) {
  var P = prog();
  if (P && (P.lastDay || P.streak != null) && usuario() !== "anon") { setTimeout(alAbrir, 1200); return; }
  if (n < 60) setTimeout(function () { esperar(n + 1); }, 1000);
 })(0);

 /* Descarga anticipada: baja SOLO el clip que probablemente toque después de la lección
    (pesa ~1 MB), para que salga al instante. No lo hace con "ahorro de datos". */
 var precargado = {};
 function precargar() {
  try {
   if (apagado() || ahorro() || visto("leccion")) return;
   var P = prog(); if (!P) return;
   var n = P.streak || 0, ayer = P.lastDay === dia(-1), hoy = P.lastDay === dia(0);
   var tipo = hoy ? (n >= 4 ? "varios" : "pocos") : (ayer ? (n + 1 >= 4 ? "varios" : "pocos") : "perdida");
   var g = CLIPS[guia()] || CLIPS.levo, c = g[tipo];
   if (!c || precargado[c.v]) return;
   precargado[c.v] = 1;
   var l = document.createElement("link"); l.rel = "prefetch"; l.as = "video"; l.href = c.v; document.head.appendChild(l);
   var im = new Image(); im.src = c.p;
  } catch (er) {}
 }
 setTimeout(precargar, 9000);
 window.addEventListener("hashchange", function () { if (/leccion|lesson/i.test(location.hash)) setTimeout(precargar, 400); });

 window.EvoRachaClip = {
  antes: antes,
  /* para probar a mano desde la consola: EvoRachaClip.probar("pocos") */
  probar: function (tipo) { mostrar({ tipo: tipo, n: (prog() && prog().streak) || 3 }, function () {}); }
 };
})();
