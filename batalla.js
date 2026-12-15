/* ==========================================================================
   EVO ENGLISH — batalla.js  (BATALLA RELÁMPAGO · VERSIÓN BETA)
   Duelo de 10 preguntas contra el reloj y contra OTRO ALUMNO en vivo (o, si
   no hay nadie conectado, contra tu tutor LEVO/LEVA). Trofeos y Arena.
   - Modo "Preguntas": salen de las lecciones que ya hiciste.
   - Modo "Banderas": ves el país en inglés y eliges su bandera.
   Es solo un prototipo: el rival es la computadora. Más adelante: duelos
   contra otros alumnos. Ruta: #/batalla
   ========================================================================== */
(function () {
 "use strict";
 var TOTAL = 10, TIEMPO = 12, XP_GANA = 25, XP_PIERDE = 10, MAX_XP_DIA = 5;
 var FORMAS = ["▲", "●", "■", "◆"], COLS = ["b", "g", "o", "p"];
 var B = null, SES = 0;
 function repo() { return window.StudentRepository; }
 function usr() { var u = window.USUARIO_ACTUAL; return (u && u.rol === "alumno" && u.usuario) ? u.usuario : null; }
 function vigente(s) { return B && B.sesion === s && B.vivo && !!el("bt-root"); }
 function banderaHTML(c, w) { return (c && window.EvoMundial && EvoMundial.flag) ? EvoMundial.flag(c, w || 22) : ""; }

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

 /* ---------- banco de preguntas: PALABRAS SIMPLES según el nivel ---------- */
 var LISTAS = {
  A2: "borrow|pedir prestado;lend|prestar;ticket|boleto;luggage|equipaje;journey|viaje;weather|clima;cloudy|nublado;neighbor|vecino;empty|vacío;full|lleno;dangerous|peligroso;cheap|barato;expensive|caro;early|temprano;late|tarde;always|siempre;never|nunca;sometimes|a veces;lost|perdido;wallet|cartera;pillow|almohada;blanket|cobija;shelf|estante;customer|cliente;price|precio;receipt|recibo;discount|descuento;bakery|panadería;library|biblioteca;bridge|puente;village|pueblo;island|isla;mountain|montaña;forest|bosque;beach|playa;wet|mojado;dry|seco;heavy|pesado;noisy|ruidoso;hurry|prisa;answer|respuesta;remember|recordar;forget|olvidar;arrive|llegar;leave|salir;repeat|repetir;choose|elegir;win|ganar;lose|perder;travel|viajar;visit|visitar;cook|cocinar;wash|lavar;carry|cargar;draw|dibujar;sing|cantar;dance|bailar",
  B1: "achieve|lograr;advice|consejo;afford|poder pagar;agree|estar de acuerdo;allow|permitir;ancient|antiguo;announce|anunciar;argue|discutir;attend|asistir;average|promedio;avoid|evitar;behavior|comportamiento;benefit|beneficio;career|carrera profesional;challenge|reto;community|comunidad;competition|competencia;confident|seguro de sí mismo;consider|considerar;damage|daño;decision|decisión;deliver|entregar;describe|describir;develop|desarrollar;disappointed|decepcionado;engine|motor;environment|medio ambiente;experience|experiencia;fair|justo;fix|arreglar;guess|adivinar;headline|titular;improve|mejorar;income|ingreso;include|incluir;increase|aumento;invite|invitar;manage|administrar;mention|mencionar;notice|notar;opportunity|oportunidad;patient|paciente;prefer|preferir;promise|promesa;recipe|receta;refuse|rechazar;relax|relajarse;schedule|horario;shy|tímido;support|apoyo;trust|confianza;violent|violento;wealthy|rico;warn|advertir;rent|rentar",
  B2: "reliable|confiable;reluctant|reacio;overcome|superar;thorough|minucioso;genuine|auténtico;hesitate|dudar;enhance|potenciar;maintain|mantener;obtain|obtener;require|requerir;suggest|sugerir;struggle|esforzarse;shortage|escasez;sustainable|sostenible;workload|carga de trabajo;deadline|fecha límite;outcome|resultado;fulfill|cumplir;claim|afirmar;consequence|consecuencia;crowded|abarrotado;eager|entusiasta;essential|esencial;evidence|evidencia;flexible|flexible;frequent|frecuente;guarantee|garantía;harsh|severo;impact|impacto;ignore|ignorar;insight|perspicacia;lack|falta;likely|probable;reasonable|razonable;recover|recuperarse;reduce|reducir;rely|depender;reveal|revelar;severe|grave;stress|estrés;tend|tender a;ensure|asegurar;achievement|logro;boundary|límite;gather|reunir;rough|áspero;widely|ampliamente;sufficient|suficiente;rapid|rápido",
  C1: "ubiquitous|omnipresente;meticulous|meticuloso;ambiguous|ambiguo;coherent|coherente;compelling|convincente;comprehensive|integral;contemplate|contemplar;deteriorate|deteriorarse;diminish|disminuir;elaborate|detallar;elusive|esquivo;endeavor|empeño;flawed|defectuoso;hinder|obstaculizar;inevitable|inevitable;inherent|inherente;leverage|aprovechar;mitigate|mitigar;notion|noción;obsolete|obsoleto;plausible|plausible;pragmatic|pragmático;resilient|resiliente;scrutiny|escrutinio;subtle|sutil;tangible|tangible;thrive|prosperar;unprecedented|sin precedentes;vulnerable|vulnerable;wane|menguar;widespread|generalizado;abundant|abundante;adhere|adherirse;alleviate|aliviar;bias|sesgo;constraint|restricción;cumbersome|engorroso;dwell|habitar;fluctuate|fluctuar;hamper|entorpecer;imminent|inminente;lenient|indulgente;ponder|reflexionar;prevalent|predominante;reluctance|reticencia;stern|severo;trivial|trivial;undermine|socavar;warrant|justificar"
 };
 function parsear(str) { return str.split(";").map(function (p) { var a = p.split("|"); return { en: a[0], es: a[1] }; }); }
 function limpiaEs(t) { return String(t || "").replace(/\([^)]*\)/g, "").split("/")[0].replace(/\s+/g, " ").trim(); }
 function palabrasA1() {
  var out = [], vistos = {};
  try {
   (window.VOCAB || []).forEach(function (c) {
    (c.items || []).forEach(function (it) {
     var en = String(it[0] || "").trim().toLowerCase(), es = limpiaEs(it[1]).toLowerCase();
     if (!en || !es || /[?!,.:\d]/.test(en + es) || en.split(/\s+/).length > 2 || es.length > 22 || /^(quarter|half|it|a table|to go)/.test(en) || vistos[en]) return;
     vistos[en] = 1; out.push({ en: en, es: es });
    });
   });
  } catch (_) {}
  return out;
 }
 function reserva() { /* por si el banco A1 no estuviera disponible */
  return parsear("water|agua;bread|pan;house|casa;school|escuela;friend|amigo;mother|madre;father|padre;book|libro;table|mesa;chair|silla;happy|feliz;sad|triste;big|grande;small|pequeño;hot|caliente;cold|frío;door|puerta;window|ventana;milk|leche;coffee|café");
 }
 function poolNivel() {
  var niv = ["A1", "A2", "B1", "B2", "C1"], lv = (typeof activeLevel === "function") ? activeLevel() : "A1";
  var k = Math.max(0, niv.indexOf(lv === "C2" ? "C1" : lv));
  function de(n) { var L = niv[n]; return L === "A1" ? palabrasA1() : parsear(LISTAS[L] || ""); }
  var base = de(k);
  if (k > 0) { var prev = mezclar(de(k - 1)).slice(0, Math.max(6, Math.ceil(base.length * 0.3))); base = base.concat(prev); }
  return base.length >= 12 ? base : base.concat(reserva());
 }
 function bancoPalabras() {
  var pool = poolNivel(), vistos = {}, uni = [];
  pool.forEach(function (w) { if (!vistos[w.en.toLowerCase()]) { vistos[w.en.toLowerCase()] = 1; uni.push(w); } });
  return mezclar(uni).slice(0, TOTAL).map(function (w) {
   var haciaEs = Math.random() < 0.5, buenas = haciaEs ? w.es : w.en, otras = mezclar(uni.filter(function (x) { return x !== w; }).map(function (x) { return haciaEs ? x.es : x.en; })), ops = [buenas];
   otras.forEach(function (o) { if (ops.length < 4 && ops.indexOf(o) < 0 && o.toLowerCase() !== buenas.toLowerCase()) ops.push(o); });
   ops = mezclar(ops);
   return { tipo: "txt", q: haciaEs ? w.en : w.es, sub: haciaEs ? "¿Qué significa?" : "¿Cómo se dice en inglés?", lang: haciaEs ? "en" : "es", ops: ops, ok: ops.indexOf(buenas), why: w.en + " = " + w.es };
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
   ".bt-sub{display:block;font:600 13px 'DM Sans',system-ui,sans-serif;opacity:.65;margin-bottom:4px;letter-spacing:.02em}.bt-pal{font-size:30px;line-height:1.15}",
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

 /* ---------- estilos extra del modo en vivo ---------- */
 function css2() {
  if (el("bt-css2")) return;
  var s = document.createElement("style"); s.id = "bt-css2";
  s.textContent = [
   ".bt-av{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.16);display:grid;place-items:center;flex:none;overflow:hidden}.bt-av img.flagi{width:30px;height:auto;border-radius:3px}",
   ".bt-buscar{text-align:center;padding:26px 10px}.bt-buscar h2{color:#fff;margin:10px 0 4px;font-size:24px;text-align:center}.bt-buscar p{margin:0;opacity:.9}",
   ".bt-radar{width:92px;height:92px;border-radius:50%;margin:6px auto;border:3px solid rgba(255,255,255,.35);position:relative;display:grid;place-items:center;font-size:38px}",
   ".bt-radar::after{content:'';position:absolute;inset:-3px;border-radius:50%;border:3px solid #FACC15;border-color:#FACC15 transparent transparent transparent;animation:btSpin 1s linear infinite}",
   "@keyframes btSpin{to{transform:rotate(360deg)}}",
   ".bt-cuenta{font:800 76px 'Space Grotesk',Arial,sans-serif;line-height:1;margin:14px 0 4px}",
   ".bt-arena{margin-top:14px}.bt-arena h3{margin:0 0 8px;font-size:17px}.bt-fila{display:flex;align-items:center;gap:10px;padding:8px 4px;border-top:1px solid var(--line,#D3E0F4)}.bt-fila:first-of-type{border-top:0}.bt-fila b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bt-fila.yo{background:rgba(109,74,255,.12);border-radius:10px}.bt-fila .ps{min-width:30px;text-align:center;font-weight:800}",
   ".bt-chip{display:inline-block;background:rgba(255,255,255,.16);border-radius:99px;padding:3px 10px;font:700 12px 'Space Grotesk',Arial,sans-serif}",
   "@media (prefers-reduced-motion:reduce){.bt-radar::after{animation:none}}"
  ].join("\n");
  document.head.appendChild(s);
 }

 /* ---------- pantallas ---------- */
 function lobby(modo) {
  var rv = rivalInfo(), m = modo || "txt", b = (window.PROG && PROG.batalla) || {};
  return '<div id="bt-root" data-sel="' + m + '">' +
   '<div class="crumbs" aria-label="Ruta"><a href="#/inicio">Inicio</a><span>›</span><span>Batalla</span></div>' +
   '<div class="bt-hero"><span class="bt-beta">VERSIÓN BETA</span><h1>⚔️ Batalla relámpago</h1><p>10 palabras, 12 segundos cada una. Entre más rápido contestes, más puntos. Palabras simples de tu nivel. Reta a otro alumno en vivo y gana trofeos 🏆</p></div>' +
   '<button type="button" class="bt-btn pri" id="bt-vivo">⚔️ Buscar rival en vivo</button>' +
   '<button type="button" class="bt-btn sec" id="bt-bot" style="background:var(--s2,#E8EEF9);color:inherit;box-shadow:0 5px 0 rgba(0,0,0,.12)">Practicar contra ' + rv.nombre + '</button>' +
   '<div class="card bt-arena" id="bt-arena"><h3>🏆 Arena</h3><p class="es2">Cargando…</p></div>' +
   '<div class="card bt-nota" style="margin-top:12px">🧪 <b>Es una versión de prueba.</b> Estamos mejorándola. Ganas XP en las primeras ' + MAX_XP_DIA + ' batallas de cada día. Si no hay nadie conectado, practicas contra ' + rv.nombre + '.</div></div>';
 }
 function cargarArena() {
  var u = usr(), R = repo(), a = el("bt-arena"); if (!a) return;
  if (!u || !R || !R.batallaTop) { a.innerHTML = '<h3>🏆 Arena</h3><p class="es2">Entra con tu cuenta para ver la Arena.</p>'; return; }
  R.batallaTop(u, 5).then(function (d) {
   var a2 = el("bt-arena"); if (!a2) return;
   if (!d) { a2.innerHTML = '<h3>🏆 Arena</h3><p class="es2">No se pudo conectar. Revisa tu internet.</p>'; return; }
   var yo = d.yo || {}, top = d.top || [];
   a2.innerHTML = '<h3>🏆 Arena</h3><p style="margin:0 0 8px"><b>Tus trofeos: ' + (yo.trofeos || 0) + '</b> · ' + (yo.gan || 0) + ' ganadas de ' + (yo.jug || 0) + ' batallas</p>' +
    (top.length ? top.map(function (t) { return '<div class="bt-fila' + (t.es_yo ? " yo" : "") + '"><span class="ps">' + t.pos + '</span><span>' + banderaHTML(t.pais, 22) + '</span><b>' + esc(t.apodo) + '</b><span>🏆 ' + t.trofeos + '</span></div>'; }).join("") : '<p class="es2">Aún nadie ha jugado. ¡Sé el primero en la Arena!</p>');
  }).catch(function () {});
 }
 function ligar() {
  var r = el("bt-root"); if (!r) return;
  r.addEventListener("click", function (e) {
   var sel = r.getAttribute("data-sel") || "txt";
   if (e.target.closest("#bt-vivo")) buscar(sel);
   else if (e.target.closest("#bt-bot")) empezarBot(sel);
  });
  cargarArena();
 }
 function nuevaB(modo, pvp, banco) {
  var rv = rivalInfo();
  B = { modo: modo, pvp: !!pvp, banco: banco, i: 0, yo: 0, rv: 0, combo: 0, ok: 0, res: [], rival: rv, p: (window.activeLevel && ["A1", "A2"].indexOf(activeLevel()) > -1) ? 0.62 : 0.74, t0: 0, vivo: true, resp: false, sesion: ++SES, rvResp: 0, id: null };
  return B;
 }
 function empezarBot(modo, aviso, bancoListo) {
  var banco = bancoListo || bancoPalabras();
  if (banco.length < 4) { if (typeof window.toast === "function") window.toast("No hay suficientes palabras todavía."); return; }
  if (B) { B.vivo = false; clearInterval(B.tm); clearInterval(B.poll); }
  nuevaB(modo, false, banco);
  if (aviso && typeof window.toast === "function") window.toast(aviso);
  pregunta();
 }

 /* ---------- batalla en vivo contra otro alumno ---------- */
 function pantalla(html) { var r = el("bt-root"); if (r) r.innerHTML = '<div>' + html + '</div>'; }
 function buscar(modo) {
  var u = usr(), R = repo();
  var banco = bancoPalabras();
  if (!u || !R || !R.batallaBuscar || banco.length < TOTAL) { empezarBot(modo, !u || !R ? "Sin conexión: practicas contra " + rivalInfo().nombre : "", banco.length >= 4 ? banco : null); return; }
  if (B) { B.vivo = false; clearInterval(B.tm); clearInterval(B.poll); }
  nuevaB(modo, true, null); var s = B.sesion, rv = rivalInfo();
  pantalla('<div class="bt-stage bt-buscar"><span class="bt-beta">BETA</span><div class="bt-radar" aria-hidden="true">⚔️</div><h2>Buscando rival…</h2><p id="bt-bus">Esperando a otro alumno · <span id="bt-bs">0</span> s</p>' +
   '<button type="button" class="bt-btn sec" id="bt-yabot">Jugar contra ' + rv.nombre + ' ahora</button><button type="button" class="bt-btn sec" id="bt-cancel" style="background:transparent;box-shadow:none;opacity:.85">Cancelar</button></div>');
  var t0 = Date.now(), terminado = false;
  function dejar() { terminado = true; clearInterval(B.poll); }
  function aBot(msg) { if (terminado) return; dejar(); if (B.id) { try { R.batallaCancelar(u, B.id); } catch (_) {} } empezarBot(modo, msg, banco); }
  el("bt-yabot").onclick = function () { aBot(""); };
  el("bt-cancel").onclick = function () { dejar(); if (B.id) { try { R.batallaCancelar(u, B.id); } catch (_) {} } B.vivo = false; var r0 = el("bt-root"); if (r0) { r0.outerHTML = lobby(modo); ligar(); } };
  R.batallaBuscar(u, modo, banco).then(function (res) {
   if (!vigente(s) || terminado) return;
   if (!res) { aBot("No se pudo conectar: practicas contra " + rivalInfo().nombre); return; }
   B.id = res.id;
   if (res.estado === "jugando") { dejar(); cuentaAtras(res, s); return; }
   B.poll = setInterval(function () {
    if (!vigente(s) || terminado) { clearInterval(B.poll); return; }
    var seg = Math.floor((Date.now() - t0) / 1000), e = el("bt-bs"); if (e) e.textContent = seg;
    if (seg >= 25) { aBot("Nadie está conectado ahora: practicas contra " + rivalInfo().nombre); return; }
    R.batallaEstado(u, B.id).then(function (st) {
     if (!vigente(s) || terminado || !st) return;
     if (st.estado === "jugando") { dejar(); cuentaAtras(st, s); }
     else if (st.estado === "cancelada") aBot("Nadie está conectado ahora: practicas contra " + rivalInfo().nombre);
    }).catch(function () {});
   }, 1500);
  }).catch(function () { if (vigente(s)) aBot("No se pudo conectar: practicas contra " + rivalInfo().nombre); });
 }
 function cuentaAtras(st, s) {
  if (!vigente(s)) return;
  B.id = st.id; B.rol = st.rol; B.banco = st.preguntas || []; B.pvp = true;
  var rv = st.rival || { apodo: "Rival", pais: null, trofeos: 0 };
  B.rival = { nombre: rv.apodo, pais: rv.pais, trofeos: rv.trofeos, img: null };
  var arranca = Date.now() + Math.max(0, (st.empieza_en || 3)) * 1000;
  pantalla('<div class="bt-stage bt-buscar"><span class="bt-beta">BETA</span><h2>¡Rival encontrado!</h2><p style="font-size:20px;margin-top:6px"><b>' + esc(nombreAlumno() || "Tú") + '</b> vs <b>' + banderaHTML(rv.pais, 24) + ' ' + esc(rv.apodo) + '</b></p><p>🏆 ' + (rv.trofeos || 0) + '</p><div class="bt-cuenta" id="bt-n" aria-live="assertive">3</div><p>¡Prepárate!</p></div>');
  var tm = setInterval(function () {
   if (!vigente(s)) { clearInterval(tm); return; }
   var falta = (arranca - Date.now()) / 1000, n = el("bt-n");
   if (falta <= 0) { clearInterval(tm); iniciarVivo(s); return; }
   if (n) n.textContent = Math.ceil(falta);
  }, 200);
 }
 function iniciarVivo(s) {
  if (!vigente(s)) return;
  var u = usr(), R = repo();
  clearInterval(B.poll);
  B.poll = setInterval(function () {       /* marcador del rival al día aunque yo vaya lento */
   if (!vigente(s)) { clearInterval(B.poll); return; }
   R.batallaEstado(u, B.id).then(function (st) { if (vigente(s)) actualizarRival(st); }).catch(function () {});
  }, 2000);
  pregunta();
 }
 function actualizarRival(st) {
  if (!st || !B || !B.pvp) return;
  B.rv = st.rival_pts || 0; B.rvResp = st.rival_resp || 0;
  var r = el("bt-rv"); if (r) r.textContent = B.rv;
  var c = el("bt-rvp"); if (c) c.textContent = B.rival.nombre + ": " + B.rvResp + "/" + B.banco.length;
 }

 /* ---------- el duelo ---------- */
 function segs() { var h = ""; for (var k = 0; k < B.banco.length; k++) h += '<i class="' + (B.res[k] === 1 ? "ok" : B.res[k] === 0 ? "no" : k === B.i ? "cur" : "") + '"></i>'; return h; }
 function cabecera() {
  var rv = B.rival, av = B.pvp ? '<div class="bt-av">' + (banderaHTML(rv.pais, 30) || "🧑") + '</div>' : '<img src="' + rv.img + '" alt="">';
  return '<div class="bt-top"><div class="bt-seg" aria-hidden="true">' + segs() + '</div><span class="bt-beta">BETA</span></div>' +
   '<div class="bt-duelo"><div class="bt-jug"><img src="assets/mascot/evo_success.png" alt=""><div><b>' + esc(nombreAlumno() || "Tú") + '</b><span id="bt-yo">' + B.yo + '</span></div></div><div class="bt-vs">VS</div>' +
   '<div class="bt-jug rv">' + av + '<div><b>' + esc(rv.nombre) + '</b><span id="bt-rv">' + B.rv + '</span></div></div></div>';
 }
 function pregunta() {
  var raiz = el("bt-root") || el("app"), q = B.banco[B.i]; if (!q) return fin();
  B.resp = false; B.t0 = Date.now();
  var ops = q.ops.map(function (o, k) {
   var cont = esc(o);
   return '<button type="button" class="bt-op ' + COLS[k] + '" data-k="' + k + '" aria-label="' + esc(o) + '"><span class="fm" aria-hidden="true">' + FORMAS[k] + '</span>' + cont + '</button>';
  }).join("");
  var largo = q.ops.some(function (o) { return o.length > 34; });
  raiz.innerHTML = '<div><div class="bt-stage">' + cabecera() +
   '<div class="bt-preg" lang="' + (q.lang || "es") + '"><div>' + (q.sub ? '<small class="bt-sub">' + esc(q.sub) + '</small>' : '') + '<span class="bt-pal">' + esc(q.q) + '</span></div></div>' +
   '<div class="bt-tiempo" role="progressbar" aria-label="Tiempo" aria-valuemin="0" aria-valuemax="' + TIEMPO + '"><i id="bt-barra"></i></div>' +
   '<div class="bt-seg2"><span>Pregunta ' + (B.i + 1) + ' de ' + B.banco.length + '</span><span id="bt-seg">' + TIEMPO + ' s</span></div>' +
   '<div class="bt-ops' + (largo ? " una" : q.ops.length === 3 ? " tres" : "") + '" id="bt-ops">' + ops + '</div><div class="bt-fb" id="bt-fb" aria-live="polite"></div>' +
   (B.pvp ? '<div style="text-align:center;margin-top:6px"><span class="bt-chip" id="bt-rvp">' + esc(B.rival.nombre) + ': ' + (B.rvResp || 0) + '/' + B.banco.length + '</span></div>' : '') + '</div></div>';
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
  var q = B.banco[B.i], seg = (Date.now() - B.t0) / 1000, bien = k === q.ok, pts = 0, s = B.sesion;
  if (bien) { B.combo++; B.ok++; pts = 100 + Math.round(100 * Math.max(0, TIEMPO - seg) / TIEMPO) + Math.min(100, 20 * (B.combo - 1)); B.yo += pts; tono([880, 1320], 0.16, 0.08); }
  else { B.combo = 0; tono([233, 196], 0.25, 0.07); }
  B.res[B.i] = bien ? 1 : 0;
  if (B.pvp) {
   var u = usr(), R = repo();
   try { R.batallaResponder(u, B.id, B.i, bien, pts).then(function (st) { if (vigente(s)) actualizarRival(st); }).catch(function () {}); } catch (_) {}
  } else {
   var rvOk = Math.random() < B.p, rvSeg = 2 + Math.random() * 7;
   if (rvOk) B.rv += 100 + Math.round(100 * Math.max(0, TIEMPO - rvSeg) / TIEMPO) + Math.min(60, 12 * Math.floor(Math.random() * 4));
  }
  var ops = el("bt-ops").querySelectorAll(".bt-op");
  [].forEach.call(ops, function (b, n) { b.disabled = true; if (n === q.ok) b.classList.add("bien"); else if (n === k) b.classList.add("mal"); else b.classList.add("fade"); });
  var y = el("bt-yo"), r = el("bt-rv"); if (y) y.textContent = B.yo; if (r) r.textContent = B.rv;
  var fb = el("bt-fb");
  if (fb) fb.innerHTML = bien ? '<b>¡Bien! +' + pts + '</b>' + (B.combo > 1 ? ' · racha x' + B.combo : '') : (k < 0 ? '<b>Se acabó el tiempo</b>' : '<b>Casi…</b>') + (q.why ? '<br>' + esc(q.why) : '');
  var sg = el("bt-seg"); if (sg) sg.textContent = "";
  setTimeout(function () { if (!vigente(s)) return; B.i++; B.i >= B.banco.length ? fin() : pregunta(); }, bien ? 1100 : 2300);
 }

 /* ---------- final ---------- */
 function fin() {
  clearInterval(B.tm);
  if (!B.pvp) { mostrarFin(B.yo > B.rv, B.yo === B.rv, 0); return; }
  /* en vivo: esperar a que el rival termine (el servidor decide el resultado) */
  var s = B.sesion, u = usr(), R = repo(), t0 = Date.now();
  pantalla('<div class="bt-stage bt-buscar"><span class="bt-beta">BETA</span><div class="bt-radar" aria-hidden="true">⏳</div><h2>¡Terminaste!</h2><p id="bt-esp">Esperando a que ' + esc(B.rival.nombre) + ' termine…</p><p style="margin-top:8px"><b>' + B.yo + '</b> puntos</p></div>');
  var listo = false;
  function cerrar(st) {
   if (listo) return; listo = true; clearInterval(B.poll);
   var g = st ? st.ganador : null; if (st) { B.yo = st.yo_pts; B.rv = st.rival_pts; }
   var gana = g ? g === "yo" : B.yo > B.rv, emp = g ? g === "empate" : B.yo === B.rv;
   mostrarFin(gana, emp, gana ? 20 : emp ? 0 : -10);
  }
  clearInterval(B.poll);
  B.poll = setInterval(function () {
   if (!vigente(s) || listo) { clearInterval(B.poll); return; }
   R.batallaEstado(u, B.id).then(function (st) {
    if (!vigente(s) || listo) return;
    if (st && st.estado === "terminada") { cerrar(st); return; }
    if (st) { var e = el("bt-esp"); if (e) e.textContent = "Esperando a que " + B.rival.nombre + " termine… (" + (st.rival_resp || 0) + "/" + B.banco.length + ")"; }
    if (Date.now() - t0 > 60000) cerrar(st);
   }).catch(function () { if (Date.now() - t0 > 60000) cerrar(null); });
  }, 1200);
 }
 function mostrarFin(gana, empate, trofeos) {
  var raiz = el("bt-root") || el("app"), rv = B.rival, pvp = B.pvp, modo = B.modo, xp = 0;
  try {
   var hoy = typeof todayStr === "function" ? todayStr() : "";
   var bt = PROG.batalla = PROG.batalla || { jug: 0, gan: 0, mejor: 0, dia: "", hoy: 0 };
   if (bt.dia !== hoy) { bt.dia = hoy; bt.hoy = 0; }
   bt.jug++; if (gana) bt.gan++; if (B.yo > bt.mejor) bt.mejor = B.yo;
   if (bt.hoy < MAX_XP_DIA) { bt.hoy++; xp = gana ? XP_GANA : XP_PIERDE; }
   if (xp && typeof addXP === "function") addXP(xp); else if (typeof savep === "function") savep();
  } catch (_) {}
  if (gana) { try { if (window.EvoVictoria) EvoVictoria.fin(); if (window.EvoJuice) EvoJuice.confetti(); } catch (_) {} }
  var img = gana ? "assets/mascot/evo_success.png" : (rv.img || "assets/mascot/evo_welcome.png");
  raiz.innerHTML = '<div><div class="bt-stage bt-fin"><span class="bt-beta">VERSIÓN BETA</span><br>' +
   '<img src="' + img + '" alt="" width="120" style="display:block;margin:10px auto 0;max-height:160px;object-fit:contain">' +
   '<h2>' + (gana ? "¡Le ganaste a " + esc(rv.nombre) + "!" : empate ? "¡Empate!" : esc(rv.nombre) + " ganó esta vez") + '</h2>' +
   '<p style="margin:0;opacity:.9">' + (gana ? "Qué rápido. ¿Otra para subir tu récord?" : "Casi. La revancha es tuya.") + '</p>' +
   '<div class="gr"><div class="c"><span>' + B.yo + '</span><small>Tus puntos</small></div><div class="c"><span>' + B.rv + '</span><small>Puntos de ' + esc(rv.nombre) + '</small></div>' +
   '<div class="c"><span>' + B.ok + '/' + B.banco.length + '</span><small>Aciertos</small></div><div class="c"><span>' + (xp ? "+" + xp : "0") + '</span><small>XP' + (xp ? "" : " (ya llegaste al tope de hoy)") + '</small></div>' +
   (pvp ? '<div class="c" style="grid-column:1/-1"><span>' + (trofeos > 0 ? "+" : "") + trofeos + ' 🏆</span><small>Trofeos</small></div>' : '') + '</div>' +
   '<button type="button" class="bt-btn" id="bt-otra">' + (pvp ? "Buscar otro rival" : "Otra batalla") + '</button><button type="button" class="bt-btn sec" id="bt-menu">Volver a la Arena</button></div></div>';
  el("bt-otra").onclick = function () { pvp ? buscar(modo) : empezarBot(modo); };
  el("bt-menu").onclick = function () { B.vivo = false; var r0 = el("bt-root"); if (r0) { r0.outerHTML = lobby(modo); ligar(); } };
 }

 function vista() {
  css(); css2(); if (B) { B.vivo = false; clearInterval(B.tm); clearInterval(B.poll); }
  setTimeout(ligar, 0);
  return lobby("txt");
 }
 window.EvoBatalla = { vista: vista, buscar: buscar, empezar: empezarBot, _banco: bancoPalabras };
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
