/* ==========================================================================
   EVO ENGLISH — batalla.js  (BATALLA RELÁMPAGO · VERSIÓN BETA)
   Duelo de 10 preguntas contra el reloj y contra tu tutor (LEVO o LEVA).
   - Modo "Preguntas": salen de las lecciones que ya hiciste.
   - Modo "Banderas": ves el país en inglés y eliges su bandera.
   Es solo un prototipo: el rival es la computadora. Más adelante: duelos
   contra otros alumnos. Ruta: #/batalla
   ========================================================================== */
(function () {
 "use strict";
 var TOTAL = 10, TIEMPO = 12, XP_GANA = 25, XP_PIERDE = 10, MAX_XP_DIA = 5;
 var EN = { MX: "Mexico", US: "United States", CO: "Colombia", AR: "Argentina", PE: "Peru", CL: "Chile", VE: "Venezuela", EC: "Ecuador", BO: "Bolivia", PY: "Paraguay", UY: "Uruguay", BR: "Brazil", GT: "Guatemala", SV: "El Salvador", HN: "Honduras", NI: "Nicaragua", CR: "Costa Rica", PA: "Panama", CU: "Cuba", DO: "Dominican Republic", PR: "Puerto Rico", ES: "Spain", PT: "Portugal", FR: "France", DE: "Germany", IT: "Italy", GB: "United Kingdom", IE: "Ireland", NL: "Netherlands", SE: "Sweden", NO: "Norway", CH: "Switzerland", PL: "Poland", UA: "Ukraine", RU: "Russia", TR: "Turkey", CA: "Canada", AU: "Australia", NZ: "New Zealand", JP: "Japan", KR: "South Korea", CN: "China", IN: "India", PH: "Philippines", ID: "Indonesia", VN: "Vietnam", TH: "Thailand", SA: "Saudi Arabia", AE: "United Arab Emirates", EG: "Egypt", MA: "Morocco", NG: "Nigeria", ZA: "South Africa", KE: "Kenya" };
 var FORMAS = ["▲", "●", "■", "◆"], COLS = ["b", "g", "o", "p"];
 var B = null;

 function el(id) { return document.getElementById(id); }
 function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
 function mezclar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
 function nombreAlumno() { try { return (window.USER && USER.name) || ""; } catch (_) { return ""; } }
 function suena() { try { return typeof window.soundHabilitado === "function" ? window.soundHabilitado() : true; } catch (_) { return true; } }
 function tono(f, d, v) { try { if (suena() && typeof window.sfxTone === "function") window.sfxTone(f, d, v); } catch (_) {} }
 function rivalInfo() {
  var u = ""; try { u = String(window.USUARIO_ACTUAL && window.USUARIO_ACTUAL.usuario || "").toLowerCase(); } catch (_) {}
  var g = ""; try { g = localStorage.getItem("evoGuia:" + u) || ""; } catch (_) {}
  return /leva/i.test(g) ? { nombre: "LEVA", img: "assets/mascot/leva_mentor.png" } : { nombre: "LEVO", img: "assets/mascot/evo_wolf_mentor.png" };
 }

 /* ---------- banco de preguntas ---------- */
 function sustituir(t) { return String(t == null ? "" : t).replace(/\{n\}/g, nombreAlumno() || "Alex"); }
 function bancoLecciones() {
  var lv = (typeof activeLevel === "function") ? activeLevel() : "A1", niveles = Object.keys(window.LEVELS || { A1: 1 }), maxI = Math.max(0, niveles.indexOf(lv)), qs = [], hechas = [];
  function recorrer(soloHechas) {
   var out = [];
   niveles.slice(0, maxI + 1).forEach(function (L) {
    (window.UNITS && UNITS[L] || []).forEach(function (u) {
     (u.ls || []).forEach(function (les, i) {
      if (!les.c) return;
      if (soloHechas) { try { if (!PROG.done[pkey(L, u, i)]) return; } catch (_) { return; } }
      les.c.forEach(function (s) {
       var lista = [];
       if (s.t === "choose" && s.opts && s.opts.length >= 3 && typeof s.a === "number") lista.push({ q: s.q, opts: s.opts, a: s.a, why: s.why });
       if ((s.t === "trivia" || s.t === "reading") && s.qs) s.qs.forEach(function (x) { if (x.opts && x.opts.length >= 3 && typeof x.a === "number") lista.push(x); });
       lista.forEach(function (x) { out.push(x); });
      });
     });
    });
   });
   return out;
  }
  hechas = recorrer(true); qs = hechas.length >= TOTAL ? hechas : recorrer(false);
  return mezclar(qs).slice(0, TOTAL).map(function (x) {
   var correcta = sustituir(x.opts[x.a]), ops = mezclar(x.opts.map(sustituir).slice(0, 4));
   if (ops.indexOf(correcta) < 0) ops[0] = correcta;
   return { tipo: "txt", q: sustituir(x.q), ops: ops, ok: ops.indexOf(correcta), why: x.why ? sustituir(x.why) : "" };
  });
 }
 function bancoBanderas() {
  var codigos = Object.keys(EN).filter(function (c) { return window.EVO_FLAG && window.EVO_FLAG[c]; });
  return mezclar(codigos).slice(0, TOTAL).map(function (c) {
   var otros = mezclar(codigos.filter(function (x) { return x !== c; })).slice(0, 3), ops = mezclar([c].concat(otros));
   return { tipo: "flag", q: EN[c], ops: ops, ok: ops.indexOf(c), why: "" };
  });
 }

 /* ---------- estilos (autocontenidos: se ven bien en claro y oscuro) ---------- */
 function css() {
  if (el("bt-css")) return;
  var s = document.createElement("style"); s.id = "bt-css";
  s.textContent = [
   ".bt-beta{display:inline-block;background:#FFD60A;color:#3B2A00;font:800 11px 'Space Grotesk',Arial,sans-serif;letter-spacing:.08em;border-radius:99px;padding:3px 9px;vertical-align:middle}",
   ".bt-hero{background:linear-gradient(135deg,#1B1459 0%,#4B2BD6 60%,#8B5CF6 100%);color:#fff;border-radius:22px;padding:20px;margin-bottom:14px;position:relative;overflow:hidden}",
   ".bt-hero h1{color:#fff;margin:0 0 6px;font-size:26px}.bt-hero p{margin:0;opacity:.92;line-height:1.45}",
   ".bt-modos{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}",
   ".bt-modo{border:2px solid var(--line,#D3E0F4);background:var(--s1,#fff);color:inherit;border-radius:16px;padding:14px 10px;font:700 15px 'Space Grotesk',Arial,sans-serif;cursor:pointer;text-align:center;line-height:1.3}",
   ".bt-modo small{display:block;font:500 12.5px 'DM Sans',system-ui,sans-serif;opacity:.75;margin-top:4px}",
   ".bt-modo.on{border-color:#6D4AFF;box-shadow:0 0 0 3px rgba(109,74,255,.25)}",
   ".bt-nota{font-size:13px;opacity:.8;line-height:1.5;margin:12px 2px}",
   ".bt-stage{background:linear-gradient(160deg,#1B1459 0%,#2D1B8F 55%,#4B2BD6 100%);border-radius:22px;padding:14px 14px 16px;color:#fff;user-select:none;-webkit-user-select:none}",
   ".bt-top{display:flex;align-items:center;gap:8px;margin-bottom:10px}",
   ".bt-seg{display:flex;gap:4px;flex:1}.bt-seg i{flex:1;height:6px;border-radius:4px;background:rgba(255,255,255,.22)}.bt-seg i.ok{background:#34D399}.bt-seg i.no{background:#FB7185}.bt-seg i.cur{background:#fff}",
   ".bt-duelo{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;margin-bottom:12px}",
   ".bt-jug{display:flex;align-items:center;gap:8px;min-width:0}.bt-jug.rv{flex-direction:row-reverse;text-align:right}",
   ".bt-jug img{width:44px;height:44px;object-fit:contain;object-position:top;border-radius:50%;background:rgba(255,255,255,.12);flex:none}",
   ".bt-jug b{display:block;font:700 12px 'Space Grotesk',Arial,sans-serif;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bt-jug span{font:800 22px 'Space Grotesk',Arial,sans-serif;display:block;line-height:1.1}",
   ".bt-vs{font:800 13px 'Space Grotesk',Arial,sans-serif;background:rgba(255,255,255,.16);border-radius:99px;padding:5px 9px}",
   ".bt-preg{background:#fff;color:#0B1B33;border-radius:18px;padding:16px;min-height:112px;display:flex;align-items:center;justify-content:center;text-align:center;font:800 20px/1.3 'Space Grotesk','DM Sans',system-ui,sans-serif;box-shadow:0 6px 0 rgba(0,0,0,.25)}",
   ".bt-preg.flag{font-size:30px;min-height:96px}",
   ".bt-tiempo{height:10px;border-radius:8px;background:rgba(255,255,255,.2);margin:12px 0;overflow:hidden;position:relative}.bt-tiempo i{position:absolute;inset:0 auto 0 0;width:100%;background:linear-gradient(90deg,#34D399,#FACC15 60%,#FB7185);border-radius:8px;transform-origin:left;transition:transform .2s linear}",
   ".bt-seg2{display:flex;justify-content:space-between;font:700 13px 'Space Grotesk',Arial,sans-serif;opacity:.9;margin-top:-4px;margin-bottom:6px}",
   ".bt-ops{display:grid;grid-template-columns:1fr 1fr;gap:10px}.bt-ops.una{grid-template-columns:1fr}.bt-ops.tres .bt-op:last-child{grid-column:1/-1}",
   ".bt-op{position:relative;border:0;border-radius:16px;min-height:76px;padding:10px 12px;color:#fff;font:700 15.5px/1.3 'DM Sans',system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;text-align:center;box-shadow:0 5px 0 rgba(0,0,0,.28);-webkit-tap-highlight-color:transparent}",
   ".bt-op:active:not(:disabled){transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.28)}",
   ".bt-op.b{background:#2F6BFF}.bt-op.g{background:#15803D}.bt-op.o{background:#F59E0B;color:#2B1B00}.bt-op.p{background:#D6336C}",
   ".bt-op .fm{position:absolute;left:9px;top:6px;font-size:12px;opacity:.8}",
   ".bt-op img.flagi{width:78px;height:auto;border-radius:6px;box-shadow:0 0 0 2px rgba(255,255,255,.55)}",
   ".bt-op:disabled{cursor:default}.bt-op.fade{opacity:.35}.bt-op.bien{box-shadow:0 0 0 4px #fff,0 5px 0 rgba(0,0,0,.28)}.bt-op.mal{opacity:.55;animation:btShake .35s}",
   ".bt-op.bien::after{content:'✓';position:absolute;right:10px;top:6px;font-weight:800}.bt-op.mal::after{content:'✗';position:absolute;right:10px;top:6px;font-weight:800}",
   "@keyframes btShake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}",
   ".bt-fb{min-height:44px;margin-top:10px;font:600 14px/1.4 'DM Sans',system-ui,sans-serif;text-align:center;opacity:.95}.bt-fb b{font-size:16px}",
   ".bt-fin{text-align:center;padding:6px 4px}.bt-fin h2{color:#fff;font-size:28px;margin:6px 0}.bt-fin .gr{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}",
   ".bt-fin .c{background:rgba(255,255,255,.12);border-radius:16px;padding:12px}.bt-fin .c span{display:block;font:800 30px 'Space Grotesk',Arial,sans-serif}.bt-fin .c small{opacity:.85}",
   ".bt-btn{display:block;width:100%;border:0;border-radius:16px;padding:15px;font:800 17px 'Space Grotesk',Arial,sans-serif;background:#22C55E;color:#04260F;cursor:pointer;box-shadow:0 5px 0 #15803D;margin-top:10px}",
   ".bt-btn.sec{background:rgba(255,255,255,.16);color:#fff;box-shadow:0 5px 0 rgba(0,0,0,.25)}",
   ".bt-btn.pri{background:linear-gradient(135deg,#6D4AFF,#8B5CF6);color:#fff;box-shadow:0 5px 0 #3B2AA8}",
   "@media (prefers-reduced-motion:reduce){.bt-op.mal{animation:none}.bt-tiempo i{transition:none}}"
  ].join("\n");
  document.head.appendChild(s);
 }

 /* ---------- pantallas ---------- */
 function mejor() { try { return (PROG.batalla && PROG.batalla.mejor) || 0; } catch (_) { return 0; } }
 function lobby(modo) {
  var rv = rivalInfo(), m = modo || "txt", b = (window.PROG && PROG.batalla) || {};
  return '<div id="bt-root" data-sel="' + m + '">' +
   '<div class="crumbs" aria-label="Ruta"><a href="#/inicio">Inicio</a><span>›</span><span>Batalla</span></div>' +
   '<div class="bt-hero"><span class="bt-beta">VERSIÓN BETA</span><h1>⚔️ Batalla relámpago</h1><p>10 preguntas, 12 segundos cada una. Entre más rápido contestes, más puntos. ¡Gánale a ' + rv.nombre + '!</p></div>' +
   '<div class="bt-modos" role="radiogroup" aria-label="Modo de juego">' +
   '<button type="button" class="bt-modo' + (m === "txt" ? " on" : "") + '" data-modo="txt" role="radio" aria-checked="' + (m === "txt") + '">💬 Preguntas<small>De tus lecciones</small></button>' +
   '<button type="button" class="bt-modo' + (m === "flag" ? " on" : "") + '" data-modo="flag" role="radio" aria-checked="' + (m === "flag") + '">🏳️ Banderas<small>País en inglés → bandera</small></button></div>' +
   '<button type="button" class="bt-btn pri" id="bt-jugar">¡Jugar contra ' + rv.nombre + '!</button>' +
   '<div class="card" style="margin-top:14px"><b>Tu récord:</b> ' + (b.mejor || 0) + ' puntos · ' + (b.gan || 0) + ' ganadas de ' + (b.jug || 0) + ' batallas</div>' +
   '<div class="card bt-nota" style="margin-top:12px">🧪 <b>Es una versión de prueba.</b> Estamos mejorándola: pronto podrás retar a otros alumnos. Ganas XP en las primeras ' + MAX_XP_DIA + ' batallas de cada día.</div></div>';
 }
 function ligar() {
  var r = el("bt-root"); if (!r) return;
  r.addEventListener("click", function (e) {
   var m = e.target.closest && e.target.closest("[data-modo]");
   if (m) { r.setAttribute("data-sel", m.getAttribute("data-modo")); [].forEach.call(r.querySelectorAll(".bt-modo"), function (b) { var on = b === m; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); }); return; }
   if (e.target.closest("#bt-jugar")) empezar(r.getAttribute("data-sel") || "txt");
  });
 }
 function empezar(modo) {
  var banco = modo === "flag" ? bancoBanderas() : bancoLecciones();
  if (banco.length < 4) { if (typeof window.toast === "function") window.toast("Aún no hay suficientes preguntas. Haz unas lecciones primero."); return; }
  var rv = rivalInfo();
  B = { modo: modo, banco: banco, i: 0, yo: 0, rv: 0, combo: 0, ok: 0, res: [], rival: rv, p: (window.activeLevel && ["A1", "A2"].indexOf(activeLevel()) > -1) ? 0.62 : 0.74, t0: 0, vivo: true, resp: false };
  pregunta();
 }
 function segs() { var h = ""; for (var k = 0; k < B.banco.length; k++) h += '<i class="' + (B.res[k] === 1 ? "ok" : B.res[k] === 0 ? "no" : k === B.i ? "cur" : "") + '"></i>'; return h; }
 function cabecera() {
  var rv = B.rival;
  return '<div class="bt-top"><div class="bt-seg" aria-hidden="true">' + segs() + '</div><span class="bt-beta">BETA</span></div>' +
   '<div class="bt-duelo"><div class="bt-jug"><img src="assets/mascot/evo_success.png" alt=""><div><b>' + esc(nombreAlumno() || "Tú") + '</b><span id="bt-yo">' + B.yo + '</span></div></div><div class="bt-vs">VS</div>' +
   '<div class="bt-jug rv"><img src="' + rv.img + '" alt=""><div><b>' + rv.nombre + '</b><span id="bt-rv">' + B.rv + '</span></div></div></div>';
 }
 function pregunta() {
  var raiz = el("bt-root") || el("app"), q = B.banco[B.i]; if (!q) return fin();
  B.resp = false; B.t0 = Date.now();
  var ops = q.ops.map(function (o, k) {
   var cont = q.tipo === "flag" ? ((window.EvoMundial && EvoMundial.flag) ? EvoMundial.flag(o, 78) : esc(o)) : esc(o);
   return '<button type="button" class="bt-op ' + COLS[k] + '" data-k="' + k + '" aria-label="' + (q.tipo === "flag" ? "Bandera " + (k + 1) : esc(o)) + '"><span class="fm" aria-hidden="true">' + FORMAS[k] + '</span>' + cont + '</button>';
  }).join("");
  var largo = q.tipo !== "flag" && q.ops.some(function (o) { return o.length > 34; });
  raiz.innerHTML = '<div><div class="bt-stage">' + cabecera() +
   '<div class="bt-preg' + (q.tipo === "flag" ? " flag" : "") + '" lang="' + (q.tipo === "flag" ? "en" : "es") + '">' + esc(q.q) + '</div>' +
   '<div class="bt-tiempo" role="progressbar" aria-label="Tiempo" aria-valuemin="0" aria-valuemax="' + TIEMPO + '"><i id="bt-barra"></i></div>' +
   '<div class="bt-seg2"><span>Pregunta ' + (B.i + 1) + ' de ' + B.banco.length + '</span><span id="bt-seg">' + TIEMPO + ' s</span></div>' +
   '<div class="bt-ops' + (largo ? " una" : q.ops.length === 3 ? " tres" : "") + '" id="bt-ops">' + ops + '</div><div class="bt-fb" id="bt-fb" aria-live="polite"></div></div></div>';
  var idx = B.i;
  el("bt-ops").addEventListener("click", function (e) { var b = e.target.closest(".bt-op"); if (b && !B.resp) responder(+b.getAttribute("data-k"), idx); });
  clearInterval(B.tm);
  B.tm = setInterval(function () {
   if (!el("bt-barra") || !B.vivo || B.i !== idx) { clearInterval(B.tm); return; }
   var t = (Date.now() - B.t0) / 1000, rest = Math.max(0, TIEMPO - t);
   el("bt-barra").style.transform = "scaleX(" + (rest / TIEMPO) + ")"; var sg = el("bt-seg"); if (sg) sg.textContent = Math.ceil(rest) + " s";
   if (rest <= 0 && !B.resp) { clearInterval(B.tm); responder(-1, idx); }
  }, 100);
 }
 function responder(k, idx) {
  if (B.resp || idx !== B.i) return; B.resp = true; clearInterval(B.tm);
  var q = B.banco[B.i], seg = (Date.now() - B.t0) / 1000, bien = k === q.ok, pts = 0;
  if (bien) { B.combo++; B.ok++; pts = 100 + Math.round(100 * Math.max(0, TIEMPO - seg) / TIEMPO) + Math.min(100, 20 * (B.combo - 1)); B.yo += pts; tono([880, 1320], 0.16, 0.08); }
  else { B.combo = 0; tono([233, 196], 0.25, 0.07); }
  B.res[B.i] = bien ? 1 : 0;
  /* el rival "contesta" a su ritmo */
  var rvOk = Math.random() < B.p, rvSeg = 2 + Math.random() * 7;
  if (rvOk) B.rv += 100 + Math.round(100 * Math.max(0, TIEMPO - rvSeg) / TIEMPO) + Math.min(60, 12 * Math.floor(Math.random() * 4));
  var ops = el("bt-ops").querySelectorAll(".bt-op");
  [].forEach.call(ops, function (b, n) { b.disabled = true; if (n === q.ok) b.classList.add("bien"); else if (n === k) b.classList.add("mal"); else b.classList.add("fade"); });
  var y = el("bt-yo"), r = el("bt-rv"); if (y) y.textContent = B.yo; if (r) r.textContent = B.rv;
  var fb = el("bt-fb");
  if (fb) fb.innerHTML = bien ? '<b>¡Bien! +' + pts + '</b>' + (B.combo > 1 ? ' · racha x' + B.combo : '') : (k < 0 ? '<b>Se acabó el tiempo</b>' : '<b>Casi…</b>') + (q.why ? '<br>' + esc(q.why) : '');
  var sg = el("bt-seg"); if (sg) sg.textContent = "";
  setTimeout(function () { if (!el("bt-root") || !B.vivo) return; B.i++; B.i >= B.banco.length ? fin() : pregunta(); }, bien ? 1100 : 2300);
 }
 function fin() {
  clearInterval(B.tm); var raiz = el("bt-root") || el("app"), gana = B.yo > B.rv, empate = B.yo === B.rv, rv = B.rival;
  var xp = 0;
  try {
   var hoy = typeof todayStr === "function" ? todayStr() : "";
   var bt = PROG.batalla = PROG.batalla || { jug: 0, gan: 0, mejor: 0, dia: "", hoy: 0 };
   if (bt.dia !== hoy) { bt.dia = hoy; bt.hoy = 0; }
   bt.jug++; if (gana) bt.gan++; if (B.yo > bt.mejor) bt.mejor = B.yo;
   if (bt.hoy < MAX_XP_DIA) { bt.hoy++; xp = gana ? XP_GANA : XP_PIERDE; }
   if (xp && typeof addXP === "function") addXP(xp); else if (typeof savep === "function") savep();
  } catch (_) {}
  if (gana) { try { if (window.EvoVictoria) EvoVictoria.fin(); if (window.EvoJuice) EvoJuice.confetti(); } catch (_) {} }
  raiz.innerHTML = '<div><div class="bt-stage bt-fin"><span class="bt-beta">VERSIÓN BETA</span><br>' +
   '<img src="' + (gana ? "assets/mascot/evo_success.png" : rv.img) + '" alt="" width="120" style="display:block;margin:10px auto 0;max-height:160px;object-fit:contain">' +
   '<h2>' + (gana ? "¡Le ganaste a " + rv.nombre + "!" : empate ? "¡Empate!" : rv.nombre + " ganó esta vez") + '</h2>' +
   '<p style="margin:0;opacity:.9">' + (gana ? "Qué rápido. ¿Otra para subir tu récord?" : "Casi. La revancha es tuya.") + '</p>' +
   '<div class="gr"><div class="c"><span>' + B.yo + '</span><small>Tus puntos</small></div><div class="c"><span>' + B.rv + '</span><small>Puntos de ' + rv.nombre + '</small></div>' +
   '<div class="c"><span>' + B.ok + '/' + B.banco.length + '</span><small>Aciertos</small></div><div class="c"><span>' + (xp ? "+" + xp : "0") + '</span><small>XP' + (xp ? "" : " (ya llegaste al tope de hoy)") + '</small></div></div>' +
   '<button type="button" class="bt-btn" id="bt-otra">Otra batalla</button><button type="button" class="bt-btn sec" id="bt-menu">Cambiar modo</button></div></div>';
  var modo = B.modo;
  el("bt-otra").onclick = function () { empezar(modo); };
  el("bt-menu").onclick = function () { B.vivo = false; var r0 = el("bt-root"); if (r0) { r0.outerHTML = lobby(modo); ligar(); } };
 }

 function vista() {
  css(); if (B) { B.vivo = false; clearInterval(B.tm); }
  setTimeout(ligar, 0);
  return lobby("txt");
 }
 window.EvoBatalla = { vista: vista, empezar: empezar };
 if (window.VIEWS) window.VIEWS.batalla = vista;

 /* tarjeta de entrada en Práctica (sin tocar el código de esa pantalla); se engancha cuando ya cargó todo */
 function tarjetaPractica() {
  try {
   if (!window.VIEWS || typeof VIEWS.practica !== "function" || VIEWS.practica.__bt) return;
   var prac = VIEWS.practica;
   VIEWS.practica = function () {
    var h = prac.apply(this, arguments);
    css();
    return h + '<a class="card" href="#/batalla" style="display:flex;align-items:center;gap:12px;margin-top:14px;text-decoration:none;color:inherit;border:2px solid #6D4AFF"><span style="font-size:34px" aria-hidden="true">⚔️</span><span><b>Batalla relámpago</b> <span class="bt-beta">BETA</span><br><small style="opacity:.8">10 preguntas contra el reloj y contra tu tutor</small></span></a>';
   };
   VIEWS.practica.__bt = 1;
  } catch (_) {}
 }
 window.addEventListener("load", tarjetaPractica); tarjetaPractica();
})();
