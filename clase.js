/* EVO CLASSROOM BATTLE — batalla en vivo de toda la clase.
 * DOCENTE (admin): crea una sala con código, ve quién entra, inicia, pausa, termina y ve resultados.
 * ALUMNO: entra con el código y responde al mismo tiempo que sus compañeros.
 * Todo lo decide el SERVIDOR (reloj, puntos, respuestas duplicadas); el celular solo pinta.
 * Preguntas: las palabras simples de EvoBatalla (según el nivel que elija el maestro). */
(function () {
 "use strict";
 var POLL = 1200;
 function el(id) { return document.getElementById(id); }
 function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
 function repo() { return window.StudentRepository; }
 function usr() { var u = window.USUARIO_ACTUAL; return (u && u.rol === "alumno" && u.usuario) ? u.usuario : null; }
 function adminPw() { try { return sessionStorage.getItem("evo-admin-pw") || ""; } catch (_) { return ""; } }
 function tono(f, d, v) { try { if (typeof window.soundHabilitado === "function" ? window.soundHabilitado() : true) if (typeof window.sfxTone === "function") window.sfxTone(f, d, v); } catch (_) {} }
 function sinMov() { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; } }
 var COLS = ["b", "g", "o", "p"], FORMAS = ["▲", "●", "■", "◆"];

 /* ---------- estilos ---------- */
 function css() {
  if (el("cl-css")) return;
  var s = document.createElement("style"); s.id = "cl-css";
  s.textContent = [
   ".cl-ov{position:fixed;inset:0;z-index:9500;overflow-y:auto;color:#fff;font-family:'DM Sans',system-ui,sans-serif;background:linear-gradient(rgba(14,5,48,.55),rgba(14,5,48,.82)),url(arena-7.jpg) center/cover,linear-gradient(160deg,#1A0B4A,#2A1370)}",
   ".cl-ov *{box-sizing:border-box}.cl-ov h1,.cl-ov h2,.cl-ov h3{display:block;color:#fff;margin:0}",
   ".cl-wrap{max-width:1100px;margin:0 auto;padding:calc(16px + env(safe-area-inset-top,0px)) 18px 40px;display:flex;flex-direction:column;gap:16px}",
   ".cl-top{display:flex;align-items:center;gap:10px}.cl-top h2{font:800 22px 'Space Grotesk',Arial,sans-serif;flex:1}",
   ".cl-card{background:rgba(20,8,70,.78);border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:18px}",
   ".cl-btn{border:0;border-radius:99px;padding:14px 24px;font:800 17px 'Space Grotesk',Arial,sans-serif;color:#fff;cursor:pointer;background:linear-gradient(180deg,#D946EF,#9333EA);box-shadow:0 5px 0 #5B1FA8}.cl-btn:active{transform:translateY(3px);box-shadow:0 2px 0 #5B1FA8}.cl-btn:disabled{opacity:.45;cursor:default}",
   ".cl-btn.sec{background:rgba(255,255,255,.14);box-shadow:none;border:1px solid rgba(255,255,255,.25)}.cl-btn.verde{background:linear-gradient(180deg,#4ADE80,#16A34A);box-shadow:0 5px 0 #0F6B31;color:#04260F}.cl-btn.rojo{background:#DC2626;box-shadow:0 5px 0 #7F1D1D}",
   ".cl-op{display:flex;flex-wrap:wrap;gap:8px}.cl-chip{border:2px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;border-radius:99px;padding:10px 20px;font:800 16px 'Space Grotesk',Arial,sans-serif;cursor:pointer}.cl-chip.on{background:#9333EA;border-color:#E9D5FF;box-shadow:0 0 18px rgba(168,85,247,.7)}",
   ".cl-lab{font:700 14px 'DM Sans',system-ui,sans-serif;opacity:.85;margin:6px 0}",
   ".cl-codigo{text-align:center;font:800 clamp(56px,16vw,130px)/1 'Space Grotesk',Arial,sans-serif;letter-spacing:.14em;color:#FFD76A;text-shadow:0 0 30px rgba(255,200,60,.6),0 5px 0 #8A5A00;margin:6px 0}",
   ".cl-link{text-align:center;opacity:.9;word-break:break-all;font-size:14px}",
   ".cl-lista{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}.cl-pill{background:rgba(255,255,255,.14);border-radius:99px;padding:8px 16px;font:700 16px 'DM Sans',system-ui,sans-serif;animation:clIn .35s both}",
   "@keyframes clIn{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}",
   ".cl-q{background:#fff;color:#0B1B33;border-radius:24px;padding:26px 18px;text-align:center}.cl-q small{display:block;font:600 clamp(14px,2.4vw,20px) 'DM Sans',system-ui,sans-serif;opacity:.65}.cl-q b{display:block;font:800 clamp(38px,9vw,84px)/1.1 'Space Grotesk',Arial,sans-serif;margin-top:4px}",
   ".cl-crono{display:flex;align-items:center;gap:14px}.cl-n{font:800 clamp(40px,9vw,72px) 'Space Grotesk',Arial,sans-serif;min-width:2.1ch;text-align:center;color:#FFD76A}.cl-barra{flex:1;height:16px;border-radius:99px;background:rgba(255,255,255,.2);overflow:hidden}.cl-barra i{display:block;height:100%;background:linear-gradient(90deg,#34D399,#FACC15,#FB7185);transform-origin:left}",
   ".cl-ops{display:grid;grid-template-columns:1fr 1fr;gap:12px}.cl-ops .op{border-radius:18px;padding:clamp(14px,3vw,30px);font:800 clamp(18px,3.6vw,34px) 'Space Grotesk',Arial,sans-serif;text-align:center;color:#fff}.cl-ops .op.b{background:#2F6BFF}.cl-ops .op.g{background:#15803D}.cl-ops .op.o{background:#F59E0B;color:#2B1B00}.cl-ops .op.p{background:#D6336C}.cl-ops .op.bien{box-shadow:0 0 0 5px #fff,0 0 30px #4ADE80}.cl-ops .op.fade{opacity:.3}",
   ".cl-2col{display:grid;grid-template-columns:1fr;gap:16px}@media (min-width:860px){.cl-2col{grid-template-columns:1.5fr 1fr}}",
   ".cl-rk{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}.cl-rk li{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.08);border-radius:14px;padding:9px 12px;font-weight:700}.cl-rk li.yo{background:rgba(192,132,252,.32);box-shadow:inset 0 0 0 2px #C084FC}.cl-rk .p{width:30px;height:30px;border-radius:50%;background:#6D4AFF;display:grid;place-items:center;font:800 14px 'Space Grotesk',Arial,sans-serif;flex:none}.cl-rk .p1{background:linear-gradient(135deg,#FFD76A,#E0A100);color:#3B2A00}.cl-rk .p2{background:linear-gradient(135deg,#E5E7EB,#A5B4FC);color:#1E1B4B}.cl-rk .p3{background:linear-gradient(135deg,#F5B07A,#B4691F);color:#2B1500}.cl-rk b{text-align:left;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cl-rk .t{color:#FFD76A;white-space:nowrap}.cl-rk .m{opacity:.7;font-size:13px;white-space:nowrap}",
   ".cl-podio{display:flex;justify-content:center;align-items:flex-end;gap:12px;margin:10px 0}.cl-pd{display:flex;flex-direction:column;align-items:center;width:30%;max-width:210px}.cl-pd b{font:800 clamp(14px,2.6vw,22px) 'Space Grotesk',Arial,sans-serif;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cl-pd span{color:#FFD76A;font-weight:700}.cl-pd .bl{width:100%;border-radius:14px 14px 0 0;display:grid;place-items:start center;padding-top:8px;font:800 34px 'Space Grotesk',Arial,sans-serif;transform-origin:bottom;animation:btRise .8s .2s cubic-bezier(.2,.9,.3,1.1) both}.cl-pd.p1 .bl{height:130px;background:linear-gradient(180deg,#FFD76A,#C98A00);color:#3B2A00}.cl-pd.p2 .bl{height:92px;background:linear-gradient(180deg,#D5DBF5,#8E9AD6);color:#1E1B4B}.cl-pd.p3 .bl{height:64px;background:linear-gradient(180deg,#F5B07A,#B4691F);color:#2B1500}.cl-pd .cr{font-size:30px;animation:btIdle 2s ease-in-out infinite}",
   ".cl-tab{width:100%;border-collapse:collapse;font-size:15px}.cl-tab th,.cl-tab td{padding:8px 10px;text-align:left;border-bottom:1px solid rgba(255,255,255,.12)}.cl-tab th{opacity:.75;font-size:13px}.cl-dif{display:flex;flex-direction:column;gap:6px;margin-top:6px}.cl-dif div{background:rgba(251,113,133,.16);border-radius:12px;padding:8px 12px}",
   ".cl-big{font:800 clamp(30px,7vw,60px) 'Space Grotesk',Arial,sans-serif;text-align:center}.cl-msg{text-align:center;opacity:.92;font-size:17px;line-height:1.5}",
   ".cl-in{width:100%;max-width:340px;margin:8px auto;display:block;text-align:center;text-transform:uppercase;letter-spacing:.3em;font:800 34px 'Space Grotesk',Arial,sans-serif;padding:12px;border-radius:18px;border:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.1);color:#fff}.cl-in::placeholder{letter-spacing:.1em;font-size:18px;opacity:.6}",
   ".cl-rec{background:#F59E0B;color:#2B1B00;border-radius:12px;padding:8px 12px;text-align:center;font-weight:800}",
   "@media (prefers-reduced-motion:reduce){.cl-pill,.cl-pd .bl,.cl-pd .cr{animation:none!important}}"
  ].join("\n");
  document.head.appendChild(s);
 }

 /* ======================= DOCENTE ======================= */
 var D = null;
 function api() {
  var R = repo();
  if (D && D.modo === "m") return {
   crear: function (n, b, t) { return R.salaCrearM(usr(), n, b, t); },
   control: function (id, a) { return R.salaControlM(usr(), id, a); },
   estado: function (id) { return R.salaEstadoM(usr(), id); }
  };
  return {
   crear: function (n, b, t) { return R.salaCrear(adminPw(), n, b, t); },
   control: function (id, a) { return R.salaControl(adminPw(), id, a); },
   estado: function (id) { return R.salaEstadoA(adminPw(), id); }
  };
 }
 function avisar(t) { try { if (typeof window.toast === "function") window.toast(t); } catch (_) {} }
 function docente() {
  css();
  if (adminPw()) { abrirDoc("a"); return; }
  if (!usr() || !repo() || !repo().soyMaestro) { avisar("Entra con tu cuenta de maestro para crear una batalla de clase."); return; }
  repo().soyMaestro(usr()).then(function (si) {
   if (si) abrirDoc("m"); else avisar("Tu cuenta no tiene permiso de maestro. Pídele al administrador que te lo active.");
  }).catch(function () { avisar("No se pudo comprobar tu permiso. Revisa tu internet."); });
 }
 function abrirDoc(modo) {
  cerrarDoc();
  var ov = document.createElement("div"); ov.id = "cl-doc"; ov.className = "cl-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Batalla de clase");
  document.body.appendChild(ov);
  D = { modo: modo, nivel: "A1", n: 10, tiempo: 12, id: null, st: null, base: 0, sig: "", poll: null, tick: null, ocupado: false, err: "" };
  pintarSetup();
 }
 function pintarMaestros() {
  var r = raizD(); if (!r || !D) return;
  r.innerHTML = '<div class="cl-wrap"><div class="cl-top"><h2>👩‍🏫 Maestros</h2><button type="button" class="cl-btn sec" data-a="atras">Volver</button></div><div class="cl-card"><p class="cl-msg">Activa a los maestros que podrán crear batallas de clase con su propia cuenta. (Primero regístralos como alumnos en el Panel.)</p><p class="cl-msg" id="cl-mcarga">Cargando…</p><ul class="cl-rk" id="cl-mlista"></ul></div></div>';
  r.onclick = function (e) {
   var b = e.target.closest("[data-a]"); if (!b || !D) return; var a = b.getAttribute("data-a");
   if (a === "atras") pintarSetup();
   else if (a === "mt") { var u = b.getAttribute("data-u"), nuevo = b.getAttribute("data-v") !== "1"; b.disabled = true; repo().salaMaestroPoner(adminPw(), u, nuevo).then(function (ok) { if (ok) pintarMaestros(); else { b.disabled = false; avisar("No se pudo guardar."); } }); }
  };
  repo().salaMaestros(adminPw()).then(function (lista) {
   var c = el("cl-mcarga"), ul = el("cl-mlista"); if (!ul || !D) return;
   if (!lista) { if (c) c.textContent = "No se pudo cargar la lista."; return; }
   if (c) c.remove();
   ul.innerHTML = lista.map(function (x) { return '<li><b>' + esc(x.nombre) + ' <small style="opacity:.6">(' + esc(x.usuario) + ')</small></b><button type="button" class="cl-chip' + (x.maestro ? " on" : "") + '" data-a="mt" data-u="' + esc(x.usuario) + '" data-v="' + (x.maestro ? 1 : 0) + '">' + (x.maestro ? "Maestro ✓" : "Hacer maestro") + '</button></li>'; }).join("");
  }).catch(function () {});
 }
 function cerrarDoc() {
  if (D) { clearInterval(D.poll); clearInterval(D.tick); }
  var o = el("cl-doc"); if (o) o.remove(); D = null;
 }
 function raizD() { return el("cl-doc"); }
 function pintarSetup() {
  var r = raizD(); if (!r) return;
  function chips(arr, cur, a) { return arr.map(function (v) { return '<button type="button" class="cl-chip' + (String(v) === String(cur) ? " on" : "") + '" data-a="' + a + '" data-v="' + v + '">' + v + (a === "t" ? " s" : "") + '</button>'; }).join(""); }
  r.innerHTML = '<div class="cl-wrap"><div class="cl-top"><h2>⚔️ Batalla de clase</h2>' + (D.modo === "a" ? '<button type="button" class="cl-btn sec" data-a="maes">👩‍🏫 Maestros</button>' : '') + '<button type="button" class="cl-btn sec" data-a="x">Cerrar</button></div>' +
   '<div class="cl-card"><div class="cl-lab">Nivel de las palabras</div><div class="cl-op">' + chips(["A1", "A2", "B1", "B2", "C1"], D.nivel, "nv") + '</div>' +
   '<div class="cl-lab" style="margin-top:14px">Número de preguntas</div><div class="cl-op">' + chips([10, 15, 20], D.n, "n") + '</div>' +
   '<div class="cl-lab" style="margin-top:14px">Tiempo por pregunta</div><div class="cl-op">' + chips([10, 12, 20], D.tiempo, "t") + '</div>' +
   (D.err ? '<p class="cl-rec" style="margin-top:14px">' + esc(D.err) + '</p>' : '') +
   '<p class="cl-msg" style="margin-top:14px">Los alumnos entran con un código desde su celular. Las palabras salen de los vocabularios de EVO según el nivel que elijas.</p>' +
   '<div style="text-align:center;margin-top:8px"><button type="button" class="cl-btn" data-a="crear"' + (D.ocupado ? " disabled" : "") + '>' + (D.ocupado ? "Creando…" : "Crear sala") + '</button></div></div></div>';
  r.onclick = function (e) {
   var b = e.target.closest("[data-a]"); if (!b || !D) return; var a = b.getAttribute("data-a"), v = b.getAttribute("data-v");
   if (a === "x") cerrarDoc(); else if (a === "maes") pintarMaestros(); else if (a === "nv") { D.nivel = v; pintarSetup(); } else if (a === "n") { D.n = +v; pintarSetup(); } else if (a === "t") { D.tiempo = +v; pintarSetup(); } else if (a === "crear") crearSala();
  };
 }
 function crearSala() {
  var R = repo(); if (!R || !R.salaCrear || !window.EvoBatalla) { D.err = "No se pudo conectar con el servidor."; pintarSetup(); return; }
  var banco = EvoBatalla.bancoNivel(D.nivel, D.n);
  if (banco.length < 5) { D.err = "No hay suficientes palabras para ese nivel."; pintarSetup(); return; }
  D.ocupado = true; D.err = ""; pintarSetup();
  api().crear(D.nivel, banco, D.tiempo).then(function (st) {
   if (!D) return; D.ocupado = false;
   if (!st) { D.err = "No se pudo crear la sala. Revisa tu internet y tu permiso de maestro."; pintarSetup(); return; }
   D.id = st.id; D.st = st; D.base = Date.now(); D.sig = "";
   try { var jj = JSON.parse(localStorage.getItem("evoSalaDoc") || "null"); } catch (_) {}
   try { localStorage.setItem("evoSalaDoc", JSON.stringify({ id: st.id, t: Date.now() })); } catch (_) {}
   D.poll = setInterval(pollD, POLL); D.tick = setInterval(tickD, 200);
   pintarD();
  }).catch(function () { if (D) { D.ocupado = false; D.err = "No se pudo crear la sala."; pintarSetup(); } });
 }
 function pollD() {
  if (!D || !D.id) return;
  api().estado(D.id).then(function (st) {
   if (!D || !st) return; D.st = st; D.base = Date.now();
   var sig = [st.estado, st.fase, st.idx, st.jugadores, st.respondieron, (st.ranking || []).map(function (x) { return x.puntos; }).join(",")].join("|");
   if (sig !== D.sig) { D.sig = sig; pintarD(); }
  }).catch(function () {});
 }
 function restoD() { if (!D || !D.st) return 0; var r = Math.max(0, (+D.st.rest || 0) - (Date.now() - D.base) / 1000); return r; }
 function tickD() {
  var n = el("cl-n"), br = el("cl-br"); if (!D || !D.st) return; var st = D.st, r = restoD();
  if (n) n.textContent = Math.ceil(r);
  if (br && st.fase === "resp") br.style.transform = "scaleX(" + Math.max(0, Math.min(1, r / st.tiempo)) + ")";
  if ((st.fase === "resp" && r <= 0.2) || (st.fase === "rev" && r <= 0.2) || (st.fase === "cuenta" && r <= 0.2)) { if (Date.now() - (D.ult || 0) > 900) { D.ult = Date.now(); pollD(); } }
 }
 function lugares(rank, esDoc) {
  return '<ul class="cl-rk">' + rank.map(function (x, k) { return '<li' + (x.es_yo ? ' class="yo"' : '') + '><span class="p p' + (k + 1) + '">' + (k + 1) + '</span><b>' + esc(x.nombre) + '</b><span class="t">' + x.puntos + '</span></li>'; }).join("") + '</ul>';
 }
 function podioHTML(rank) {
  var orden = [rank[1], rank[0], rank[2]], pos = [2, 1, 3];
  return '<div class="cl-podio">' + orden.map(function (x, k) { if (!x) return '<div class="cl-pd"></div>'; var p = pos[k]; return '<div class="cl-pd p' + p + '">' + (p === 1 ? '<i class="cr" aria-hidden="true">👑</i>' : '') + '<b>' + esc(x.nombre) + '</b><span>' + x.puntos + ' pts</span><div class="bl">' + p + '</div></div>'; }).join("") + '</div>';
 }
 function pintarD() {
  var r = raizD(), st = D && D.st; if (!r || !st) return;
  var cab = '<div class="cl-top"><h2>⚔️ Batalla de clase · Nivel ' + esc(st.nivel || "") + ' · código <b style="color:#FFD76A">' + esc(st.codigo) + '</b></h2><span class="cl-pill">👥 ' + st.jugadores + '</span></div>';
  var html = "";
  if (st.estado === "lobby") {
   var enlace = location.origin + location.pathname + "#/clase/" + st.codigo;
   html = '<div class="cl-card"><div class="cl-msg">Los alumnos abren EVO → Batalla → <b>Entrar a una clase</b> y escriben:</div><div class="cl-codigo" aria-label="Código de la sala">' + esc(st.codigo) + '</div><div class="cl-link">o abren este enlace: ' + esc(enlace) + '</div>' +
    '<div class="cl-lista">' + ((st.lista || []).map(function (j) { return '<span class="cl-pill">' + esc(j.nombre) + '</span>'; }).join("") || '<span class="cl-msg">Esperando alumnos…</span>') + '</div></div>' +
    '<div style="text-align:center;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button type="button" class="cl-btn verde" data-a="ini"' + (st.jugadores < 1 ? " disabled" : "") + '>▶ Iniciar partida (' + st.jugadores + ')</button><button type="button" class="cl-btn sec" data-a="copiar">Copiar enlace</button><button type="button" class="cl-btn rojo" data-a="fin">Cancelar sala</button></div>';
  } else if (st.estado === "terminada" || st.fase === "fin") {
   var rank = st.ranking || [], s2 = st.stats || {}, tot = st.n;
   var dif = (s2.por_pregunta || []).slice().sort(function (a, b) { return a.pct - b.pct; }).slice(0, 3).filter(function (x) { return x.pct < 100; });
   var pt = st.preguntas_txt || [];
   html = '<div class="cl-card"><h1 class="cl-big">🏆 ¡Resultados!</h1>' + podioHTML(rank) + '</div>' +
    '<div class="cl-card"><h3>Clasificación completa</h3><div style="overflow-x:auto"><table class="cl-tab"><tr><th>#</th><th>Alumno</th><th>Puntos</th><th>Correctas</th><th>Tiempo prom.</th><th>Mejor racha</th></tr>' +
    rank.map(function (x, k) { return '<tr><td>' + (k + 1) + '</td><td>' + esc(x.nombre) + '</td><td><b>' + x.puntos + '</b></td><td>' + x.aciertos + '/' + tot + '</td><td>' + (x.ms_prom ? (x.ms_prom / 1000).toFixed(1) + ' s' : '—') + '</td><td>x' + (x.mejor_racha || 0) + '</td></tr>'; }).join("") + '</table></div></div>' +
    '<div class="cl-card"><h3>Estadísticas del grupo</h3><p class="cl-msg">Aciertos de la clase: <b>' + (s2.aciertos_pct || 0) + '%</b> · Tiempo promedio de respuesta: <b>' + ((s2.ms_prom || 0) / 1000).toFixed(1) + ' s</b></p>' +
    (dif.length ? '<div class="cl-lab">Lo que más les costó (para repasar en clase):</div><div class="cl-dif">' + dif.map(function (x) { var q = pt[x.i] || {}; return '<div><b>' + esc(q.q || ("Pregunta " + (x.i + 1))) + '</b> → ' + esc(q.ans || "") + ' · acertó el ' + x.pct + '%</div>'; }).join("") + '</div>' : '<p class="cl-msg">¡Toda la clase acertó todo! 🎉</p>') + '</div>' +
    '<div style="text-align:center;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button type="button" class="cl-btn" data-a="otra">Nueva batalla</button><button type="button" class="cl-btn sec" data-a="x">Cerrar</button></div>';
  } else {
   var q = st.pregunta || {}, rev = st.fase === "rev", rk = (st.ranking || []).slice(0, 5);
   var centro;
   if (st.fase === "cuenta") centro = '<div class="cl-card"><h1 class="cl-big">¡Prepárense!</h1><div class="cl-codigo" id="cl-n">' + Math.ceil(restoD()) + '</div></div>';
   else if (st.fase === "pausa") centro = '<div class="cl-card"><h1 class="cl-big">⏸ Partida en pausa</h1></div>';
   else centro = '<div class="cl-q"><small>' + esc(q.sub || "") + ' · Pregunta ' + (st.idx + 1) + ' de ' + st.n + '</small><b>' + esc(q.q) + '</b></div>' +
    (rev ? '' : '<div class="cl-crono"><span class="cl-n" id="cl-n">' + Math.ceil(restoD()) + '</span><div class="cl-barra"><i id="cl-br"></i></div></div>') +
    '<div class="cl-ops">' + (q.ops || []).map(function (o, k) { return '<div class="op ' + COLS[k] + (rev ? (k === q.ok ? " bien" : " fade") : "") + '">' + FORMAS[k] + ' ' + esc(o) + '</div>'; }).join("") + '</div>' +
    (rev ? '<p class="cl-msg"><b>' + esc(q.why || "") + '</b></p>' : '<p class="cl-msg">✋ Respondieron <b>' + st.respondieron + '</b> de <b>' + st.jugadores + '</b></p>');
   html = '<div class="cl-2col"><div style="display:flex;flex-direction:column;gap:14px">' + centro + '</div><div class="cl-card"><h3>Marcador</h3>' + (lugares(rk, true) || '') + '</div></div>' +
    '<div style="text-align:center;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' + (st.estado === "pausada" ? '<button type="button" class="cl-btn verde" data-a="rea">▶ Reanudar</button>' : '<button type="button" class="cl-btn sec" data-a="pau">⏸ Pausar</button>') + '<button type="button" class="cl-btn rojo" data-a="fin">Finalizar</button></div>';
  }
  r.innerHTML = '<div class="cl-wrap">' + cab + html + '</div>';
  r.onclick = function (e) {
   var b = e.target.closest("[data-a]"); if (!b || !D) return; var a = b.getAttribute("data-a");
   if (a === "x") cerrarDoc();
   else if (a === "otra") { clearInterval(D.poll); clearInterval(D.tick); var nv = D.nivel, nn = D.n, tt = D.tiempo; D = { modo: D.modo, nivel: nv, n: nn, tiempo: tt, id: null, st: null, base: 0, sig: "", ocupado: false, err: "" }; pintarSetup(); }
   else if (a === "copiar") { try { navigator.clipboard.writeText(location.origin + location.pathname + "#/clase/" + D.st.codigo); b.textContent = "¡Copiado!"; } catch (_) { b.textContent = "Copia el enlace de arriba"; } }
   else if (a === "ini") control("iniciar"); else if (a === "pau") control("pausar"); else if (a === "rea") control("reanudar");
   else if (a === "fin") { if (D.st.estado === "lobby" || confirmarFin(b)) control("terminar"); }
  };
  tickD();
 }
 function confirmarFin(b) { if (b.getAttribute("data-c")) return true; b.setAttribute("data-c", "1"); b.textContent = "Toca otra vez para finalizar"; setTimeout(function () { try { b.removeAttribute("data-c"); b.textContent = "Finalizar"; } catch (_) {} }, 3000); return false; }
 function control(a) {
  if (!D || !D.id) return;
  api().control(D.id, a).then(function (st) { if (!D || !st) return; D.st = st; D.base = Date.now(); D.sig = ""; pintarD(); }).catch(function () {});
 }

 /* ======================= ALUMNO ======================= */
 var A = null;
 function guardado() { var u = usr(); try { return JSON.parse(localStorage.getItem("evoSala:" + u) || "null"); } catch (_) { return null; } }
 function guardar(o) { var u = usr(); try { if (o) localStorage.setItem("evoSala:" + u, JSON.stringify(o)); else localStorage.removeItem("evoSala:" + u); } catch (_) {} }
 function alumno(codigo) {
  css(); if (window.EvoBatalla) EvoBatalla.estilos();
  if (!usr()) { try { if (typeof window.toast === "function") window.toast("Entra con tu cuenta de alumno para unirte a una clase."); } catch (_) {} return; }
  cerrarAlu();
  var ov = document.createElement("div"); ov.id = "cl-alu"; ov.className = "bt-mundo"; ov.style.zIndex = "9400";
  var rg = null; try { rg = EvoBatalla.rango(); } catch (_) {}
  ov.setAttribute("data-arena", rg ? rg.idx + 1 : 8);
  document.body.appendChild(ov);
  A = { id: null, st: null, base: 0, key: "", poll: null, tick: null, cache: {}, listo: false, sinRed: 0, xpDado: false, cod: codigo || "" };
  var g = guardado();
  if (g && g.id && Date.now() - g.t < 6 * 3600e3 && !codigo) {
   pantallaMsg("Volviendo a tu clase…");
   repo().salaEstado(usr(), g.id).then(function (st) {
    if (!A) return;
    if (st && st.estado !== "terminada") { entrar(st); } else { guardar(null); pantallaCodigo(""); }
   }).catch(function () { if (A) pantallaCodigo(""); });
  } else pantallaCodigo(codigo || "");
 }
 function cerrarAlu() { if (A) { clearInterval(A.poll); clearInterval(A.tick); } var o = el("cl-alu"); if (o) o.remove(); A = null; if (/^#\/clase/.test(location.hash)) { try { location.hash = "#/batalla"; } catch (_) {} } }
 function raizA() { return el("cl-alu"); }
 function marco(html) { return '<div class="bt-juego" style="max-width:600px"><div class="cl-top" style="margin-bottom:10px"><button type="button" class="bt-prac" data-a="salir" style="margin:0">✕ Salir</button><span class="bt-beta" style="margin-left:auto">CLASE</span></div>' + html + '</div>'; }
 function pantallaMsg(t) { var r = raizA(); if (r) r.innerHTML = marco('<div class="cl-card"><p class="cl-msg">' + esc(t) + '</p></div>'); ligarA(); }
 function pantallaCodigo(cod, error) {
  var r = raizA(); if (!r) return;
  r.innerHTML = marco('<div class="cl-card" style="text-align:center"><h2 style="font:800 26px \'Space Grotesk\',Arial,sans-serif">👥 Entrar a una clase</h2><p class="cl-msg">Escribe el código que está en el pizarrón o en la pantalla de tu maestro.</p>' +
   '<input class="cl-in" id="cl-cod" maxlength="5" placeholder="CÓDIGO" autocomplete="off" autocapitalize="characters" value="' + esc(cod) + '" aria-label="Código de la sala">' +
   (error ? '<p class="cl-rec">' + esc(error) + '</p>' : '') + '<button type="button" class="bt-play" data-a="ir" style="margin:12px auto 0"><span>Entrar</span></button></div>');
  ligarA(); var i = el("cl-cod"); if (i) { i.focus(); i.onkeydown = function (e) { if (e.key === "Enter") unirse(); }; }
  if (cod && cod.length === 5) unirse();
 }
 var ERR = { codigo_invalido: "Ese código no existe o la sala ya terminó. Revísalo con tu maestro.", ya_empezo: "La partida ya empezó. Pide a tu maestro la próxima.", sala_llena: "La sala está llena.", sin_sesion: "Tu sesión se venció. Cierra sesión y vuelve a entrar.", sin_red: "No hay internet. Inténtalo otra vez." };
 function unirse() {
  var i = el("cl-cod"), c = (i ? i.value : "").trim().toUpperCase(); if (c.length < 4) { pantallaCodigo(c, "Escribe el código completo."); return; }
  pantallaMsg("Entrando a la sala…");
  repo().salaUnirse(usr(), c).then(function (st) {
   if (!A) return;
   if (st && st.ok) { guardar({ id: st.id, codigo: st.codigo, t: Date.now() }); entrar(st); }
   else pantallaCodigo(c, ERR[st && st.error] || "No se pudo entrar. Inténtalo otra vez.");
  }).catch(function () { if (A) pantallaCodigo(c, ERR.sin_red); });
 }
 function ligarA() {
  var r = raizA(); if (!r) return;
  r.onclick = function (e) {
   var b = e.target.closest("[data-a]"); if (!b) return; var a = b.getAttribute("data-a");
   if (a === "salir") cerrarAlu(); else if (a === "ir") unirse(); else if (a === "op") elegir(+b.getAttribute("data-k")); else if (a === "lobby") { cerrarAlu(); }
  };
 }
 function entrar(st) {
  A.id = st.id; A.st = st; A.base = Date.now(); A.key = "";
  clearInterval(A.poll); clearInterval(A.tick);
  A.poll = setInterval(pollA, POLL); A.tick = setInterval(tickA, 200);
  pintarA();
 }
 function pollA() {
  if (!A || !A.id) return;
  repo().salaEstado(usr(), A.id).then(function (st) {
   if (!A) return;
   if (!st) { A.sinRed++; var rc = el("cl-rec"); if (A.sinRed >= 2 && !rc) { var w = raizA().querySelector(".bt-juego"); if (w) w.insertAdjacentHTML("afterbegin", '<div class="cl-rec" id="cl-rec">Reconectando…</div>'); } return; }
   A.sinRed = 0; var rc2 = el("cl-rec"); if (rc2) rc2.remove();
   A.st = st; A.base = Date.now();
   var k = st.estado + "|" + st.fase + "|" + st.idx; if (st.fase === "rev" && st.pregunta) A.cache[st.idx] = st.pregunta;
   if (k !== A.key) pintarA(); else refrescoLigero();
  }).catch(function () { A.sinRed++; });
 }
 function restoA() { return A && A.st ? Math.max(0, (+A.st.rest || 0) - (Date.now() - A.base) / 1000) : 0; }
 function tickA() {
  var st = A && A.st; if (!st) return; var r = restoA(), n = el("cl-an"), br = el("cl-abr");
  if (n) n.textContent = Math.ceil(r);
  if (br && st.fase === "resp") br.style.transform = "scaleX(" + Math.max(0, Math.min(1, r / st.tiempo)) + ")";
  if ((st.fase === "resp" || st.fase === "rev" || st.fase === "cuenta") && r <= 0.15 && Date.now() - (A.ult || 0) > 800) { A.ult = Date.now(); pollA(); }
 }
 function refrescoLigero() {
  var st = A.st, l = el("cl-lista"); if (l && st.estado === "lobby") l.innerHTML = (st.lista || []).map(function (j) { return '<span class="cl-pill">' + esc(j.nombre) + '</span>'; }).join("");
  var c = el("cl-cuantos"); if (c) c.textContent = st.jugadores;
 }
 function elegir(k) {
  var st = A && A.st; if (!st || st.fase !== "resp" || (st.yo && st.yo.resp) || A.enviando) return;
  A.enviando = true; tono([660, 880], 0.08, 0.06);
  [].forEach.call(document.querySelectorAll("#cl-alu .bt-op"), function (b, n) { b.disabled = true; if (n === k) b.classList.add("bien"); else b.classList.add("fade"); });
  var idx = st.idx;
  repo().salaResponder(usr(), A.id, idx, k).then(function (r) {
   if (!A) return; A.enviando = false;
   if (r) { A.st = r; A.base = Date.now(); var fb = el("cl-fb"); var rs = r.yo && r.yo.resp; if (fb) fb.innerHTML = rs ? (rs.ok ? '<b style="color:#4ADE80">✓ ¡Bien! +' + rs.pts + '</b>' : '<b style="color:#FB7185">✗ Respuesta enviada</b>') + '<br>Esperando a tus compañeros…' : '<b>Tiempo agotado</b>'; if (rs) tono(rs.ok ? [880, 1320] : [233, 196], 0.18, 0.07); }
  }).catch(function () { A.enviando = false; });
 }
 function posTxt(p) { return p === 1 ? "🥇 1.º" : p === 2 ? "🥈 2.º" : p === 3 ? "🥉 3.º" : p + ".º"; }
 function pintarA() {
  var st = A && A.st, r = raizA(); if (!st || !r) return;
  A.key = st.estado + "|" + st.fase + "|" + st.idx; A.enviando = false;
  var html = "", yo = st.yo || {};
  if (st.estado === "lobby") {
   html = '<div class="cl-card" style="text-align:center"><h2 style="font:800 26px \'Space Grotesk\',Arial,sans-serif">¡Estás dentro! 🎉</h2><p class="cl-msg">Sala <b style="color:#FFD76A;letter-spacing:.15em">' + esc(st.codigo) + '</b> · <b id="cl-cuantos">' + st.jugadores + '</b> conectados</p><p class="cl-msg">Espera a que tu maestro inicie la partida.</p><div class="cl-lista" id="cl-lista">' + (st.lista || []).map(function (j) { return '<span class="cl-pill">' + esc(j.nombre) + '</span>'; }).join("") + '</div></div>';
  } else if (st.fase === "cuenta") {
   html = '<div class="cl-card" style="text-align:center"><h2 class="cl-big">¡Prepárate!</h2><div class="bt-cuenta" id="cl-an">' + Math.ceil(restoA()) + '</div></div>'; tono([523, 659], 0.12, 0.06);
  } else if (st.fase === "pausa") {
   html = '<div class="cl-card" style="text-align:center"><h2 class="cl-big">⏸ Pausa</h2><p class="cl-msg">Tu maestro pausó la partida.</p></div>';
  } else if (st.fase === "resp") {
   var q = st.pregunta || {}, resp = yo.resp;
   html = '<div class="bt-stage"><div class="bt-seg2"><span>Pregunta ' + (st.idx + 1) + ' de ' + st.n + '</span><span>' + (yo.puntos || 0) + ' pts · ' + posTxt(yo.pos || 1) + '</span></div>' +
    '<div class="bt-preg" lang="' + esc(q.lang || "es") + '"><div>' + (q.sub ? '<small class="bt-sub">' + esc(q.sub) + '</small>' : '') + '<span class="bt-pal">' + esc(q.q) + '</span></div></div>' +
    '<div class="cl-crono" style="margin:10px 0"><span class="cl-n" id="cl-an" style="font-size:34px">' + Math.ceil(restoA()) + '</span><div class="cl-barra"><i id="cl-abr"></i></div></div>' +
    '<div class="bt-ops' + ((q.ops || []).length === 3 ? " tres" : "") + '">' + (q.ops || []).map(function (o, k) { return '<button type="button" class="bt-op ' + COLS[k] + (resp ? (resp.eleccion === k ? " bien" : " fade") : "") + '" data-a="op" data-k="' + k + '"' + (resp ? " disabled" : "") + '><span class="fm" aria-hidden="true">' + FORMAS[k] + '</span>' + esc(o) + '</button>'; }).join("") + '</div>' +
    '<div class="bt-fb" id="cl-fb">' + (resp ? (resp.ok ? '<b>✓ ¡Bien! +' + resp.pts + '</b>' : '<b>✗ Respuesta enviada</b>') + '<br>Esperando a tus compañeros…' : "") + '</div></div>';
  } else if (st.fase === "rev") {
   var q2 = st.pregunta || {}, rs = yo.resp;
   html = '<div class="bt-stage"><div class="bt-seg2"><span>Pregunta ' + (st.idx + 1) + ' de ' + st.n + '</span><span>' + (yo.puntos || 0) + ' pts · ' + posTxt(yo.pos || 1) + '</span></div>' +
    '<div class="bt-preg"><div><small class="bt-sub">' + esc(q2.sub || "") + '</small><span class="bt-pal">' + esc(q2.q) + '</span></div></div>' +
    '<div class="bt-ops' + ((q2.ops || []).length === 3 ? " tres" : "") + '" style="margin-top:12px">' + (q2.ops || []).map(function (o, k) { return '<button type="button" class="bt-op ' + COLS[k] + (k === q2.ok ? " bien" : (rs && rs.eleccion === k ? " mal" : " fade")) + '" disabled><span class="fm">' + FORMAS[k] + '</span>' + esc(o) + '</button>'; }).join("") + '</div>' +
    '<div class="bt-fb">' + (rs ? (rs.ok ? '<b>¡Bien! +' + rs.pts + '</b>' : '<b>Casi…</b>') : '<b>Se acabó el tiempo</b>') + '<br>' + esc(q2.why || "") + '</div></div>' +
    '<div class="cl-card" style="margin-top:12px"><h3>Marcador</h3>' + lugares((st.ranking || []).slice(0, 5), false) + '</div>';
  } else {
   html = finalA(st);
  }
  r.innerHTML = marco(html); ligarA(); tickA();
 }
 function finalA(st) {
  var yo = st.yo || {}, rank = st.ranking || [], pos = yo.pos || 0, mis = yo.mis || [], ok = mis.filter(function (m) { return m.ok; }).length;
  var ms = mis.length ? mis.reduce(function (a, m) { return a + m.ms; }, 0) / mis.length / 1000 : 0, xp = 0;
  if (!A.xpDado) {
   A.xpDado = true; guardar(null);
   try {
    var dado = (PROG.salasXP = PROG.salasXP || []);
    if (dado.indexOf(st.id) < 0 && yo.nombre) { xp = pos > 0 && pos <= 3 ? 25 : 10; dado.push(st.id); if (dado.length > 30) dado.shift(); if (typeof addXP === "function") addXP(xp); else if (typeof savep === "function") savep(); }
   } catch (_) {}
   if (pos > 0 && pos <= 3) { try { if (window.EvoVictoria) EvoVictoria.fin(); if (window.EvoJuice) EvoJuice.confetti(); } catch (_) {} }
  }
  var rep = [];
  mis.forEach(function (m) { if (!m.ok) { var q = A.cache[m.i]; rep.push('<li class="no"><span class="mk">✗</span><span class="tx"><b>' + esc(q ? (q.why || q.q) : "Pregunta " + (m.i + 1)) + '</b></span></li>'); } });
  var faltan = st.n - mis.length; if (faltan > 0) rep.push('<li class="no"><span class="mk">✗</span><span class="tx"><b>' + faltan + ' sin responder</b></span></li>');
  return '<div class="bt-res"><h2 class="bt-rt ' + (pos > 0 && pos <= 3 ? "gana" : "") + '" style="display:block!important;text-align:center!important">' + (pos > 0 && pos <= 3 ? "¡Podio!" : "¡Terminó la clase!") + '</h2><p class="bt-rs">' + (pos ? "Quedaste en el lugar " + pos + " de " + st.jugadores : "Gracias por participar") + '</p>' +
   '<div class="cl-card">' + podioHTML(rank) + '</div>' +
   '<div class="bt-rgrid"><div><span>' + (yo.puntos || 0) + '</span><small>Puntos</small></div><div><span>' + ok + '/' + st.n + '</span><small>✓ Correctas</small></div><div><span>' + ms.toFixed(1) + ' s</span><small>⏱ Tiempo promedio</small></div><div><span>x' + (yo.mejor_racha || 0) + '</span><small>🔥 Mejor racha</small></div><div><span>' + (xp ? "+" + xp : "0") + '</span><small>XP</small></div><div><span>' + posTxt(pos || 0) + '</span><small>Tu lugar</small></div></div>' +
   '<div class="cl-card"><h3>Clasificación</h3>' + lugares(rank.slice(0, 20), false) + '</div>' +
   (rep.length ? '<div class="bt-rep"><h3>📘 Para repasar</h3><ul>' + rep.join("") + '</ul></div>' : '<div class="cl-card"><p class="cl-msg">🎉 ¡Respondiste todo bien!</p></div>') +
   '<button type="button" class="bt-prac bt-lob" data-a="lobby">Volver a Batalla</button></div>';
 }

 function vista() {
  var m = /^#\/clase\/([A-Za-z0-9]{4,6})/.exec(location.hash || "");
  setTimeout(function () { alumno(m ? m[1].toUpperCase() : ""); }, 0);
  return '<div></div>';
 }
 window.EvoClase = { docente: docente, alumno: alumno, vista: vista };
})();
