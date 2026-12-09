/* ==========================================================================
   EVO ENGLISH — VIDEOS PROPIOS (Levo y Leva)
   --------------------------------------------------------------------------
   Para agregar un video nuevo:
   1) Sube el .mp4 y la imagen .jpg a la raíz (junto a index.html)
   2) Copia un bloque de abajo, cámbiale los datos y sube este archivo.
   Cada video puede tener preguntas ("quiz") que PAUSAN el video:
     at: 75.5      -> se pregunta en el segundo 75.5
     at: "end"     -> se pregunta al terminar el video
   Los puntos de XP se dan solo la primera vez que el alumno acierta.
   ========================================================================== */
(function () {
 "use strict";

 window.EVO_VIDEOS = [
  {
   title: "El verbo TO BE con Levo y Leva",
   level: "A1",
   category: "Present Simple",
   topic: "Verb to be",
   youtubeId: "evo-to-be",
   file: "podcast-to-be-1.mp4",
   poster: "podcast-to-be-1.jpg",
   description: "Levo y Leva te explican am, is y are en 90 segundos: afirmar, negar y preguntar.",
   duration: "1:30",
   quiz: [
    { at: 74.9, q: "¿Cuál es la correcta?", opts: ["She are happy.", "She is happy."], ans: 1, xp: 10,
      why: "Con she / he / it usamos is." },
    { at: "end", q: "Completa: I ___ Levo.", opts: ["am", "is", "are"], ans: 0, xp: 10,
      why: "Con I siempre usamos am: I am Levo." },
    { at: "end", q: "Completa: They ___ here.", opts: ["am", "is", "are"], ans: 2, xp: 10,
      why: "Con you, we y they usamos are." },
    { at: "end", q: "¿Cómo se pregunta «¿Él está feliz?»", opts: ["He is happy?", "Is he happy?", "Are he happy?"], ans: 1, xp: 15,
      why: "En las preguntas el verbo se va al principio: Is he happy?" }
   ]
  },
  {
   title: "TO BE clase 2: ¡Preséntate!",
   level: "A1",
   category: "Present Simple",
   topic: "Verb to be",
   youtubeId: "evo-to-be-2",
   file: "podcast-to-be-2.mp4",
   poster: "podcast-to-be-2.jpg",
   description: "Levo y Leva te enseñan a presentarte con to be: tu nombre, de dónde eres, tu edad, tu trabajo y cómo te sientes.",
   duration: "1:31",
   quiz: [
    { at: 74.5, q: "¿Cómo dices «Tengo diez años»?", opts: ["I have ten years.", "I am ten years old."], ans: 1, xp: 10,
      why: "En inglés la edad lleva to be: I am ten years old." },
    { at: "end", q: "Completa: I ___ from Mexico.", opts: ["am", "is", "are"], ans: 0, xp: 10,
      why: "Con I siempre usamos am." },
    { at: "end", q: "Completa: We ___ students.", opts: ["am", "is", "are"], ans: 2, xp: 10,
      why: "Con we usamos are, y sin a: we are students." },
    { at: "end", q: "¿Cuál es correcta?", opts: ["I am a teacher.", "I am teacher."], ans: 0, xp: 15,
      why: "Con una profesión en singular va a: I am a teacher." }
   ]
  }
 ];

 /* Une estos videos a la lista general de la app (se ejecuta al cargar este archivo) */
 if (typeof VIDEOS !== "undefined" && VIDEOS.indexOf(window.EVO_VIDEOS[0]) === -1) { VIDEOS = window.EVO_VIDEOS.concat(VIDEOS); }

 /* ---------- estilos del reproductor ---------- */
 var css = ""
  + ".evp{position:fixed;inset:0;z-index:60;background:rgba(5,12,28,.88);display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom))}"
  + ".evp-box{position:relative;width:min(920px,100%);max-height:100%;overflow:auto;background:#0B2247;border-radius:20px;color:#fff;font-family:'DM Sans',system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.5)}"
  + ".evp-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px}"
  + ".evp-top b{font-size:15px;line-height:1.25}"
  + ".evp-x{flex:none;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:22px;cursor:pointer}"
  + ".evp-wrap{position:relative;background:#000;aspect-ratio:16/9}"
  + ".evp-wrap video{width:100%;height:100%;display:block;background:#000}"
  + ".evp-q{position:absolute;inset:0;z-index:3;border-radius:inherit;background:rgba(5,12,28,.95);display:flex;align-items:center;justify-content:center;padding:14px;overflow:auto}"
  + ".evp-q[hidden]{display:none}"
  + ".evp-card{width:min(520px,100%);text-align:center}"
  + ".evp-tag{display:inline-block;background:#FBBF24;color:#0B2247;font-weight:800;font-size:12px;letter-spacing:.06em;padding:4px 12px;border-radius:99px}"
  + ".evp-card h3{margin:10px 0 12px;font-size:clamp(17px,3.4vw,24px);line-height:1.25}"
  + ".evp-opts{display:flex;flex-direction:column;gap:8px}"
  + ".evp-opt{border:2px solid #3B6FD4;background:#14336B;color:#fff;border-radius:14px;padding:12px 14px;font-size:clamp(15px,3vw,19px);font-weight:700;cursor:pointer}"
  + ".evp-opt:active{transform:scale(.98)}"
  + ".evp-opt.ok{background:#12805A;border-color:#34D399}"
  + ".evp-opt.bad{background:#6B2233;border-color:#F87171}"
  + ".evp-fb{min-height:22px;margin:10px 0 0;font-size:clamp(14px,2.8vw,17px);color:#D8E4FA}"
  + ".evp-go{margin-top:10px;border:0;background:#34D399;color:#07241A;font-weight:800;border-radius:14px;padding:11px 22px;font-size:16px;cursor:pointer}"
  + ".evp-go[hidden]{display:none}"
  + ".evp-info{padding:12px 16px 16px;font-size:14px;color:#BCD0F2}"
  + "@media (max-width:560px){.evp{padding:0}.evp-box{border-radius:0;height:100%;max-height:100%}}";
 function injectCss() {
  if (document.getElementById("evp-css")) return;
  var s = document.createElement("style"); s.id = "evp-css"; s.textContent = css;
  document.head.appendChild(s);
 }
 function E(t) { var d = document.createElement("div"); d.textContent = t == null ? "" : String(t); return d.innerHTML; }

 /* ---------- reproductor ---------- */
 var current = null;
 function abrir(v) {
  if (!v || !v.file) return;
  injectCss(); cerrar();
  var box = document.createElement("div");
  box.className = "evp"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", v.title);
  box.innerHTML = '<div class="evp-box">'
   + '<div class="evp-top"><b>' + E(v.title) + '</b><button class="evp-x" aria-label="Cerrar">×</button></div>'
   + '<div class="evp-wrap"><video playsinline controls controlsList="nofullscreen" preload="metadata"' + (v.poster ? ' poster="' + E(v.poster) + '"' : '') + ' src="' + E(v.file) + '"></video>'
   + '</div>'
   + '<div class="evp-info">' + E(v.description || "") + '</div><div class="evp-q" hidden></div></div>';
  document.body.appendChild(box);
  var vid = box.querySelector("video"), qbox = box.querySelector(".evp-q");
  var qs = (v.quiz || []).map(function (q, i) { return { q: q, i: i, shown: false }; });
  var asking = false, firstTime = !(window.PROG && PROG.videos && PROG.videos[v.youtubeId]);
  var st = { box: box, vid: vid };
  current = st;

  function xpYa(key) { return !!(window.PROG && PROG.evoq && PROG.evoq[key]); }
  function darXP(key, n) {
   if (!window.PROG || xpYa(key)) return false;
   PROG.evoq = PROG.evoq || {}; PROG.evoq[key] = true;
   if (typeof addXP === "function") addXP(n);
   return true;
  }
  function preguntar(item, cuandoTermina) {
   asking = true; item.shown = true;
   try { vid.pause(); } catch (e) {}
   var q = item.q, key = v.youtubeId + ":" + item.i, resuelta = false;
   qbox.hidden = false;
   qbox.innerHTML = '<div class="evp-card"><span class="evp-tag">PREGUNTA · +' + (q.xp || 10) + ' XP</span><h3>' + E(q.q) + '</h3>'
    + '<div class="evp-opts">' + q.opts.map(function (o, k) { return '<button class="evp-opt" data-k="' + k + '">' + E(o) + '</button>'; }).join("") + '</div>'
    + '<p class="evp-fb" aria-live="polite"></p><button class="evp-go" hidden>Continuar</button></div>';
   var fb = qbox.querySelector(".evp-fb"), go = qbox.querySelector(".evp-go");
   Array.prototype.forEach.call(qbox.querySelectorAll(".evp-opt"), function (b) {
    b.onclick = function () {
     if (resuelta) return;
     var k = +b.dataset.k;
     if (k === q.ans) {
      resuelta = true; b.classList.add("ok");
      var gano = darXP(key, q.xp || 10);
      fb.textContent = "¡Correcto! " + (q.why || "") + (gano ? "  +" + (q.xp || 10) + " XP" : "");
      go.hidden = false;
     } else {
      b.classList.add("bad"); b.disabled = true;
      fb.textContent = "Casi. Inténtalo otra vez.";
     }
    };
   });
   go.onclick = function () {
    qbox.hidden = true; qbox.innerHTML = ""; asking = false;
    if (cuandoTermina) cuandoTermina(); else { try { vid.play(); } catch (e) {} }
   };
  }
  function colaFinal() {
   var sig = qs.filter(function (x) { return x.q.at === "end" && !x.shown; })[0];
   if (sig) { preguntar(sig, colaFinal); return; }
   qbox.hidden = false;
   qbox.innerHTML = '<div class="evp-card"><span class="evp-tag">¡VIDEO COMPLETADO!</span><h3>Sigue practicando con Levo y Leva</h3><button class="evp-go">Cerrar</button></div>';
   qbox.querySelector(".evp-go").onclick = function () { cerrar(true); };
  }
  vid.addEventListener("play", function () {
   if (typeof markVideoSeen === "function") markVideoSeen(v);
  }, { once: true });
  vid.addEventListener("timeupdate", function () {
   if (asking) return;
   var t = vid.currentTime;
   for (var k = 0; k < qs.length; k++) {
    var it = qs[k];
    if (typeof it.q.at === "number" && !it.shown && t >= it.q.at && t < it.q.at + 2.5) { preguntar(it); break; }
   }
  });
  vid.addEventListener("ended", function () {
   if (firstTime) darXP(v.youtubeId + ":fin", 15);
   colaFinal();
  });
  box.querySelector(".evp-x").onclick = function () { cerrar(true); };
  box.addEventListener("click", function (e) { if (e.target === box) cerrar(true); });
  try { vid.play(); } catch (e) {}
 }
 function cerrar(refrescar) {
  if (!current) return;
  try { current.vid.pause(); } catch (e) {}
  if (current.box.parentNode) current.box.parentNode.removeChild(current.box);
  current = null;
  if (refrescar && typeof go === "function") { try { go(); } catch (e) {} }
 }
 window.EvoVideoPlayer = { abrir: abrir, cerrar: cerrar };
})();
