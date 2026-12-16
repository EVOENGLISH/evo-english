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
 function TI() { return (B && B.modo === "carrera") ? 6 : (B && B.modo === "combate") ? 8 : TIEMPO; }
 var MODOS = [["combate", "🥊", "Combate", "Pelea con tu personaje: tus aciertos son ataques"], ["txt", "⚔️", "Clásico", "10 preguntas"], ["carrera", "⏱️", "Contrarreloj", "6 s por palabra"], ["orto", "🔤", "Ortografía", "¿Cuál está bien escrita?"], ["ultimo", "💀", "Último en pie", "3 vidas, ¡sobrevive!"]];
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
 function poolNivel(lvFijo) {
  var niv = ["A1", "A2", "B1", "B2", "C1"], lv = lvFijo || ((typeof activeLevel === "function") ? activeLevel() : "A1");
  var k = Math.max(0, niv.indexOf(lv === "C2" ? "C1" : lv));
  function de(n) { var L = niv[n]; return L === "A1" ? palabrasA1() : parsear(LISTAS[L] || ""); }
  var base = de(k);
  if (k > 0) { var prev = mezclar(de(k - 1)).slice(0, Math.max(6, Math.ceil(base.length * 0.3))); base = base.concat(prev); }
  return base.length >= 12 ? base : base.concat(reserva());
 }
 /* ---------- temas y armado de preguntas para clases (maestro elige temas / palabras propias) ---------- */
 function itemPalabra(it) {
  var en = String(it[0] || "").trim().toLowerCase(), es = limpiaEs(it[1]).toLowerCase();
  if (!en || !es || /[?!,.:\d]/.test(en + es) || en.split(/\s+/).length > 2 || es.length > 22 || /^(quarter|half|it|a table|to go)/.test(en)) return null;
  return { en: en, es: es };
 }
 function temasDisponibles() {
  var out = [];
  try {
   (window.VOCAB || []).forEach(function (c) {
    var ws = [], v = {};
    (c.items || []).forEach(function (it) { var w = itemPalabra(it); if (w && !v[w.en]) { v[w.en] = 1; ws.push(w); } });
    if (ws.length >= 4) out.push({ id: "v:" + c.id, nombre: c.name, icono: (/[^\x00-\x7F]/.test(c.icon || "") ? c.icon : "📘"), nivel: "A1", palabras: ws });
   });
  } catch (_) {}
  ["A2", "B1", "B2", "C1"].forEach(function (L) { out.push({ id: "n:" + L, nombre: "Nivel " + L, icono: "📚", nivel: L, palabras: parsear(LISTAS[L] || "") }); });
  return out;
 }
 function armarBanco(palabras, total, dir) {
  var vistos = {}, uni = [];
  (palabras || []).forEach(function (w) { var k = String(w.en).toLowerCase(); if (w.en && w.es && !vistos[k]) { vistos[k] = 1; uni.push(w); } });
  var relleno = uni.length < 12 ? palabrasA1().concat(parsear(LISTAS.A2 || "")) : [];
  var distr = uni.concat(relleno.filter(function (w) { return !vistos[String(w.en).toLowerCase()]; }));
  return mezclar(uni).slice(0, total).map(function (w) {
   var haciaEs = dir === "en-es" ? true : dir === "es-en" ? false : Math.random() < 0.5;
   var buenas = haciaEs ? w.es : w.en, ops = [buenas];
   mezclar(distr.filter(function (x) { return x !== w; }).map(function (x) { return haciaEs ? x.es : x.en; })).forEach(function (o) { if (ops.length < 4 && ops.indexOf(o) < 0 && String(o).toLowerCase() !== String(buenas).toLowerCase()) ops.push(o); });
   ops = mezclar(ops);
   return { tipo: "txt", q: haciaEs ? w.en : w.es, sub: haciaEs ? "¿Qué significa?" : "¿Cómo se dice en inglés?", lang: haciaEs ? "en" : "es", ops: ops, ok: ops.indexOf(buenas), why: w.en + " = " + w.es };
  });
 }

 function bancoPalabras(lvFijo, total) {
  var pool = poolNivel(lvFijo), vistos = {}, uni = [];
  pool.forEach(function (w) { if (!vistos[w.en.toLowerCase()]) { vistos[w.en.toLowerCase()] = 1; uni.push(w); } });
  return mezclar(uni).slice(0, total || TOTAL).map(function (w) {
   var haciaEs = Math.random() < 0.5, buenas = haciaEs ? w.es : w.en, otras = mezclar(uni.filter(function (x) { return x !== w; }).map(function (x) { return haciaEs ? x.es : x.en; })), ops = [buenas];
   otras.forEach(function (o) { if (ops.length < 4 && ops.indexOf(o) < 0 && o.toLowerCase() !== buenas.toLowerCase()) ops.push(o); });
   ops = mezclar(ops);
   return { tipo: "txt", q: haciaEs ? w.en : w.es, sub: haciaEs ? "¿Qué significa?" : "¿Cómo se dice en inglés?", lang: haciaEs ? "en" : "es", ops: ops, ok: ops.indexOf(buenas), why: w.en + " = " + w.es };
  });
 }

 /* ---------- modos nuevos (se juegan contra el tutor; preguntas de 4 opciones) ---------- */
 function malEscrita(w) {
  var a = w.split(""), v = "aeiou", r = [];
  for (var i = 1; i < a.length - 1; i++) { var b = a.slice(); var t = b[i]; b[i] = b[i + 1]; b[i + 1] = t; r.push(b.join("")); }                 // letras cambiadas
  for (i = 1; i < a.length; i++) { b = a.slice(); b.splice(i, 1); r.push(b.join("")); }                                                        // letra de menos
  for (i = 1; i < a.length; i++) { b = a.slice(); b.splice(i, 0, a[i]); r.push(b.join("")); }                                                  // letra de más
  for (i = 1; i < a.length; i++) { if (v.indexOf(a[i]) > -1) { var o = v.split("").filter(function (x) { return x !== a[i]; }); b = a.slice(); b[i] = o[Math.floor(Math.random() * o.length)]; r.push(b.join("")); } } // vocal cambiada
  return mezclar(r).filter(function (x) { return x !== w; });
 }
 function bancoOrto(total) {
  var pool = poolNivel(), vistos = {}, uni = [];
  pool.forEach(function (w) { var e = String(w.en || "").toLowerCase(); if (/^[a-z]{4,10}$/.test(e) && !vistos[e]) { vistos[e] = 1; uni.push(w); } });
  return mezclar(uni).slice(0, total || TOTAL).map(function (w) {
   var bien = w.en.toLowerCase(), ops = [bien];
   malEscrita(bien).forEach(function (m) { if (ops.length < 4 && ops.indexOf(m) < 0) ops.push(m); });
   if (ops.length < 4) return null;
   ops = mezclar(ops);
   return { tipo: "txt", q: w.es, sub: "¿Cuál está bien escrita en inglés?", lang: "es", ops: ops, ok: ops.indexOf(bien), why: bien + " = " + w.es };
  }).filter(Boolean);
 }
 function bancoModo(modo, vivo) {
  if (modo === "carrera" || modo === "combate") return bancoPalabras(null, 10);
  if (modo === "orto") { var b = bancoOrto(10); return b.length >= (vivo ? 10 : 6) ? b : bancoPalabras(); }
  if (modo === "ultimo") return bancoPalabras(null, vivo ? 10 : 20);
  return bancoPalabras();
 }
 function vidasHTML() { var n = B.vidas == null ? 0 : B.vidas, h = ""; for (var k = 0; k < 3; k++) h += k < n ? "❤️" : "🖤"; return h; }

 /* ---------- estilos (autocontenidos: se ven bien en claro y oscuro) ---------- */
 function css() {
  if (el("bt-css")) return;
  var s = document.createElement("style"); s.id = "bt-css";
  s.textContent = [
   ".bt-beta{display:inline-block;background:#FFD60A;color:#3B2A00;font:800 11px 'Space Grotesk',Arial,sans-serif;letter-spacing:.08em;border-radius:99px;padding:3px 9px;vertical-align:middle}",
   ".bt-hero{background:linear-gradient(135deg,#1B1459 0%,#4B2BD6 60%,#8B5CF6 100%);color:#fff;border-radius:22px;padding:20px;margin-bottom:14px;position:relative;overflow:hidden}",
   ".bt-hero h1{color:#fff;margin:0 0 6px;font-size:26px}.bt-hero p{margin:0;opacity:.92;line-height:1.45}",
   ".bt-nota{font-size:13px;opacity:.8;line-height:1.5;margin:12px 2px}",
   ".bt-stage{background:linear-gradient(160deg,rgba(27,20,89,.88) 0%,rgba(45,27,143,.86) 55%,rgba(75,43,214,.84) 100%);border-radius:22px;padding:14px 14px 16px;color:#fff;user-select:none;-webkit-user-select:none}",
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

 /* ---------- el "mundo" de las batallas (pantalla completa) ---------- */
 function css3() {
  if (el("bt-css3")) return;
  var s = document.createElement("style"); s.id = "bt-css3";
  s.textContent = [
   ".bt-mundo{position:fixed;inset:0;z-index:40;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;color:#fff;font-family:'DM Sans',system-ui,sans-serif;background:radial-gradient(1200px 700px at 78% -10%,#5B2BC9 0%,transparent 60%),radial-gradient(900px 600px at 0% 100%,#3A1A8C 0%,transparent 60%),linear-gradient(160deg,#1A0B4A 0%,#2A1370 55%,#190A45 100%)}",
   "body.bt-en-mundo{overflow:hidden}body.bt-en-mundo .levo-fab{z-index:60}body.bt-en-mundo #nav,body.bt-en-mundo #pwabanner{display:none!important}",
   ".bt-mundo a{color:inherit;text-decoration:none}",
   ".bt-mundo[data-arena=\"1\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-1.jpg),linear-gradient(160deg,#1A0B4A 0%,#2A1370 55%,#190A45 100%);background-size:cover;background-position:center}.bt-mundo[data-arena=\"2\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-2.jpg),linear-gradient(160deg,#1A0B4A 0%,#2A1370 55%,#190A45 100%);background-size:cover;background-position:center}.bt-mundo[data-arena=\"3\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-3.jpg),linear-gradient(160deg,#1A0B4A 0%,#2A1370 55%,#190A45 100%);background-size:cover;background-position:center}.bt-mundo[data-arena=\"4\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-4.jpg),linear-gradient(160deg,#1A0B4A 0%,#2A1370 55%,#190A45 100%);background-size:cover;background-position:center}.bt-mundo[data-arena=\"5\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-5.jpg),linear-gradient(160deg,#1A0B4A 0%,#2A1370 55%,#190A45 100%);background-size:cover;background-position:center}.bt-mundo[data-arena=\"6\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-6.jpg),linear-gradient(160deg,#1A0B4A 0%,#2A1370 55%,#190A45 100%);background-size:cover;background-position:center}.bt-mundo[data-arena=\"7\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-7.jpg),linear-gradient(160deg,#1A0B4A 0%,#2A1370 55%,#190A45 100%);background-size:cover;background-position:center}.bt-mundo[data-arena=\"8\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-8.jpg),linear-gradient(160deg,#1A0B4A 0%,#2A1370 55%,#190A45 100%);background-size:cover;background-position:center}",
   ".bt-lobby{min-height:100%;display:grid;grid-template-columns:1fr}",
   ".bt-side{display:none}",
   ".bt-main{padding:12px 14px calc(96px + env(safe-area-inset-bottom,0px));max-width:980px;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:14px}",
   ".bt-bar{display:flex;align-items:center;gap:10px;padding-top:env(safe-area-inset-top,0px)}",
   ".bt-x{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.12);font-size:17px;flex:none}",
   ".bt-bar .bt-beta{margin-right:auto}",
   ".bt-troph{background:rgba(10,4,40,.55);border:1px solid rgba(255,255,255,.14);border-radius:99px;padding:7px 16px;font:800 18px 'Space Grotesk',Arial,sans-serif;display:flex;gap:8px;align-items:center}.bt-troph b{color:#FFD76A}",
   ".bt-me{position:relative;width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#C026D3,#7C3AED);padding:3px;flex:none}.bt-me img{width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:top;background:#2A1370}.bt-me i{position:absolute;right:0;bottom:0;width:13px;height:13px;border-radius:50%;background:#34D399;border:2px solid #1A0B4A}",
   ".bt-heroN{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;position:relative}",
   ".bt-mas{width:min(52vw,210px);aspect-ratio:1;position:relative;display:grid;place-items:end center}.bt-mas::before{content:'';position:absolute;left:8%;right:8%;bottom:2px;height:26px;border-radius:50%;background:radial-gradient(closest-side,rgba(192,132,252,.75),transparent);filter:blur(2px)}",
   ".bt-mas img{width:100%;height:100%;object-fit:contain;object-position:bottom;position:relative;filter:drop-shadow(0 12px 22px rgba(0,0,0,.45));-webkit-mask-image:radial-gradient(ellipse 62% 60% at 50% 46%,#000 68%,transparent 100%);mask-image:radial-gradient(ellipse 62% 60% at 50% 46%,#000 68%,transparent 100%);animation:btIdle 3.2s ease-in-out infinite}",
   "@keyframes btIdle{50%{transform:translateY(-7px)}}",
   ".bt-txt h1{margin:6px 0 2px;font:800 clamp(30px,8vw,46px)/1.05 'Space Grotesk',Arial,sans-serif;color:#fff}.bt-txt h1 em{font-style:normal;color:#C084FC}",
   ".bt-txt h1,.bt-txt p,.bt-auto{text-shadow:0 2px 10px rgba(10,4,40,.85),0 0 2px rgba(10,4,40,.9)}",
   ".bt-txt p{margin:0 0 16px;font:600 clamp(16px,4vw,20px) 'DM Sans',system-ui,sans-serif;color:#D8C8FF}",
   ".bt-play{width:100%;max-width:440px;display:flex;align-items:center;justify-content:center;gap:12px;border:0;border-radius:99px;padding:17px 24px;font:800 22px 'Space Grotesk',Arial,sans-serif;letter-spacing:.02em;color:#fff;cursor:pointer;background:linear-gradient(180deg,#D946EF 0%,#9333EA 100%);box-shadow:0 6px 0 #5B1FA8,0 14px 30px rgba(168,85,247,.5),inset 0 2px 0 rgba(255,255,255,.35);position:relative;overflow:hidden;animation:btPulse 2.4s ease-in-out infinite}",
   ".bt-play::after{content:'';position:absolute;top:0;bottom:0;width:60px;left:-80px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-20deg);animation:btShine 3.4s ease-in-out infinite}",
   ".bt-play b{font-size:30px;line-height:1}.bt-play:active{transform:translateY(4px);box-shadow:0 2px 0 #5B1FA8,0 8px 18px rgba(168,85,247,.4)}",
   "@keyframes btPulse{50%{box-shadow:0 6px 0 #5B1FA8,0 14px 40px rgba(217,70,239,.7),inset 0 2px 0 rgba(255,255,255,.35)}}@keyframes btShine{0%,55%{left:-80px}100%{left:120%}}",
   ".bt-prac[hidden]{display:none}",
   ".bt-prac{margin-top:12px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);color:#fff;border-radius:99px;padding:10px 22px;font:700 15px 'DM Sans',system-ui,sans-serif;cursor:pointer}",
   ".bt-auto{display:block;margin-top:12px;color:#E9DDFF;font:600 14px 'DM Sans',system-ui,sans-serif}",
   ".bt-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px 6px;background:rgba(20,8,70,.6);border:1px solid rgba(255,255,255,.12);border-radius:22px;padding:14px 10px}",
   ".bt-stats>div:not(.bt-rk){text-align:center}.bt-stats span{font-size:26px;display:block;line-height:1.1}.bt-stats b{display:block;font:800 26px 'Space Grotesk',Arial,sans-serif}.bt-stats small{opacity:.8;font-size:13px}",
   ".bt-rk{grid-column:1/-1;display:flex;align-items:center;gap:12px;border-top:1px solid rgba(255,255,255,.12);padding-top:12px}.bt-esc{width:50px;height:56px;display:grid;place-items:center;font-size:26px;flex:none;background:linear-gradient(160deg,#7C3AED,#4C1D95);border:2px solid var(--rc,#A78BFA);clip-path:polygon(50% 0,100% 14%,100% 62%,50% 100%,0 62%,0 14%)}",
   ".bt-rk>div:last-child{flex:1;min-width:0}.bt-rk small{display:block;font-weight:700;margin-bottom:5px}.bt-rk em{font-style:normal;font-size:12.5px;opacity:.85;display:block;margin-top:4px}",
   ".bt-barra{height:12px;border-radius:99px;background:rgba(0,0,0,.35);overflow:hidden}.bt-barra i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#C026D3,#A855F7);transition:width .8s ease}",
   ".bt-clas{background:rgba(20,8,70,.6);border:1px solid rgba(255,255,255,.12);border-radius:22px;padding:14px}.bt-clh{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.bt-clh h3{margin:0;font:800 18px 'Space Grotesk',Arial,sans-serif;color:#fff}.bt-clh a{color:#C084FC;font-weight:700;font-size:14px}",
   ".bt-mundo .bt-fila{display:flex;align-items:center;gap:10px;padding:9px 10px;border:0;border-radius:14px;background:rgba(255,255,255,.07);margin-top:6px}.bt-mundo .bt-fila.yo{background:rgba(192,132,252,.28);box-shadow:inset 0 0 0 2px #C084FC}.bt-mundo .bt-fila b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-transform:uppercase;font-size:14px}",
   ".bt-fila .ps{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:800 14px 'Space Grotesk',Arial,sans-serif;background:#6D4AFF;flex:none}.bt-fila .p1{background:linear-gradient(135deg,#FFD76A,#E0A100);color:#3B2A00}.bt-fila .p2{background:linear-gradient(135deg,#E5E7EB,#A5B4FC);color:#1E1B4B}.bt-fila .p3{background:linear-gradient(135deg,#F5B07A,#B4691F);color:#2B1500}.bt-fila .tt{font-weight:800;color:#FFD76A;white-space:nowrap}",
   ".bt-mundo .es2{color:#D8C8FF;margin:6px 0;font-size:14px}.bt-mundo .bt-nota{font-size:12.5px;opacity:.7;text-align:center;margin:0 6px}",
   ".bt-bot{position:fixed;left:0;right:0;bottom:0;z-index:2;display:flex;justify-content:space-around;padding:8px 6px calc(8px + env(safe-area-inset-bottom,0px));background:rgba(16,6,52,.94);border-top:1px solid rgba(255,255,255,.12);backdrop-filter:blur(8px)}",
   ".bt-bot a{display:flex;flex-direction:column;align-items:center;gap:2px;font:600 11px 'DM Sans',system-ui,sans-serif;color:#CBB8F5;padding:4px 6px;min-width:48px}",
   ".bt-juego{max-width:560px;margin:0 auto;padding:calc(62px + env(safe-area-inset-top,0px)) 14px 28px}",
   ".bt-mundo .bt-juego .card{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.14)}",
   "@media (min-width:860px){.bt-lobby{grid-template-columns:230px 1fr}.bt-side{display:block;position:sticky;top:0;height:100vh;background:rgba(14,5,48,.75);border-right:1px solid rgba(255,255,255,.1);padding:22px 14px}.bt-bot{display:none}.bt-main{max-width:none;padding:18px 30px 40px;gap:18px}",
   ".bt-logo{font-style:italic;font-weight:800;line-height:.95;margin:4px 8px 26px;transform:rotate(-4deg)}.bt-logo b{display:block;font:italic 800 40px 'Space Grotesk',Arial,sans-serif;color:#fff}.bt-logo i{display:block;font:italic 800 19px 'Space Grotesk',Arial,sans-serif;color:#C084FC;margin-left:12px}",
   ".bt-nav{display:flex;flex-direction:column;gap:6px}.bt-nav a{display:flex;align-items:center;gap:12px;padding:13px 16px;border-radius:99px;font:600 16px 'DM Sans',system-ui,sans-serif;color:#D8C8FF}.bt-nav a.on{background:linear-gradient(90deg,#8B3DF0,#6D28D9);color:#fff;box-shadow:0 0 18px rgba(139,61,240,.55)}.bt-nav a:hover:not(.on){background:rgba(255,255,255,.08)}",
   ".bt-bar .bt-x{display:none}.bt-heroN{flex-direction:row;justify-content:center;gap:34px;text-align:left;margin-top:6px}.bt-mas{width:min(30vw,300px);flex:none}.bt-txt{flex:1;max-width:520px}.bt-txt h1{font-size:50px}.bt-stats{grid-template-columns:repeat(3,auto) 1.6fr;padding:16px 22px}.bt-rk{grid-column:auto;border-top:0;border-left:1px solid rgba(255,255,255,.12);padding:0 0 0 20px}}",
   "@media (prefers-reduced-motion:reduce){.bt-mas img,.bt-play,.bt-play::after{animation:none}.bt-barra i{transition:none}}"
  ].join("\n");
  document.head.appendChild(s);
 }

 function css4() {
  if (el("bt-css4")) return;
  var s = document.createElement("style"); s.id = "bt-css4";
  s.textContent = [
   ".bt-sala{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:6px 0 10px;position:relative;min-height:calc(100vh - 110px);justify-content:center}",
   ".bt-vs-side{display:flex;flex-direction:column;align-items:center;gap:4px;animation:btIn .6s cubic-bezier(.2,.9,.3,1.2) both}.bt-vs-side.me{--dx:-110px}.bt-vs-side.rv{--dx:110px;animation-delay:.25s}",
   "@keyframes btIn{from{opacity:0;transform:translateX(var(--dx))}to{opacity:1;transform:none}}",
   ".bt-vs-av{width:118px;height:118px;flex:none;border-radius:50%;background:linear-gradient(145deg,#C026D3,#6D28D9);padding:4px;display:block;overflow:hidden;box-sizing:border-box;box-shadow:0 0 28px rgba(192,38,211,.55);animation:btIdle 3s ease-in-out infinite}.bt-vs-av img{width:100%;height:100%;display:block;border-radius:50%;object-fit:cover;object-position:top;background:#2A1370}",
   ".bt-vs-av.pv{background:linear-gradient(145deg,#2563EB,#7C3AED);box-shadow:0 0 28px rgba(79,70,229,.6)}.bt-vs-av.pv{display:flex;align-items:center;justify-content:center}.bt-vs-av.pv span{font:800 48px 'Space Grotesk',Arial,sans-serif}",
   ".bt-vs-side b{font:800 20px 'Space Grotesk',Arial,sans-serif;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 2px 8px rgba(0,0,0,.6)}.bt-vs-side small{opacity:.9;font-weight:700}",
   ".bt-rkb{display:inline-block;background:rgba(10,4,40,.6);border:1.5px solid var(--rc,#A78BFA);border-radius:99px;padding:3px 12px;font:800 13px 'Space Grotesk',Arial,sans-serif}",
   ".bt-vs-x{font:italic 800 54px 'Space Grotesk',Arial,sans-serif;color:#FFD76A;text-shadow:0 0 22px rgba(255,200,60,.8),0 4px 0 #8A5A00;animation:btVs .7s .5s cubic-bezier(.2,1.6,.4,1) both}",
   "@keyframes btVs{from{opacity:0;transform:scale(3) rotate(-12deg)}to{opacity:1;transform:none}}",
   ".bt-cuenta{text-shadow:0 4px 18px rgba(0,0,0,.6)}.bt-cuenta.pop{animation:btPop .45s ease-out}.bt-cuenta.ya{color:#4ADE80}",
   "@keyframes btPop{0%{transform:scale(2.2);opacity:0}60%{transform:scale(.92);opacity:1}100%{transform:scale(1)}}",
   ".bt-ya{margin:0;font-weight:700;color:#E9DDFF}",
   ".bt-stage.okf{animation:btOk .4s}.bt-stage.malf{animation:btMal .35s}@keyframes btOk{40%{box-shadow:0 0 0 4px rgba(74,222,128,.7),0 0 34px rgba(74,222,128,.5)}}@keyframes btMal{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}",
   ".bt-jug span.sube{animation:btSube .5s}@keyframes btSube{40%{transform:scale(1.35);color:#FFD76A}}",
   ".bt-res{display:flex;flex-direction:column;gap:12px;text-align:center}",
   ".bt-subio{background:linear-gradient(90deg,#7C3AED,#C026D3);border-radius:16px;padding:12px;font:700 17px 'Space Grotesk',Arial,sans-serif;animation:btIn .6s both;--dx:0px;box-shadow:0 0 26px rgba(192,38,211,.6)}",
   ".bt-rt{display:block!important;text-align:center;width:100%;margin:2px 0 0;font:800 42px 'Space Grotesk',Arial,sans-serif;color:#fff;text-shadow:0 3px 14px rgba(0,0,0,.6);animation:btVs .6s both}.bt-rt.gana{color:#FFD76A;text-shadow:0 0 24px rgba(255,200,60,.7),0 3px 0 #8A5A00}",
   ".bt-rs{margin:0;color:#EADFFF;font-weight:600;text-shadow:0 2px 8px rgba(0,0,0,.7)}",
   ".bt-podio{display:flex;justify-content:center;align-items:flex-end;gap:14px;margin:8px 0 2px}",
   ".bt-pod{width:42%;max-width:180px;display:flex;flex-direction:column;align-items:center;gap:3px}.bt-pod b{font:800 15px 'Space Grotesk',Arial,sans-serif;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 2px 6px rgba(0,0,0,.7)}.bt-pod .pp{font-weight:700;color:#FFD76A;font-size:14px}",
   ".bt-pod-av{position:relative;width:74px;height:74px;flex:none;border-radius:50%;background:linear-gradient(145deg,#C026D3,#6D28D9);padding:3px;display:flex;align-items:center;justify-content:center;box-sizing:border-box}.bt-pod-av img{max-width:100%;max-height:100%}.bt-pod-av img{width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:top;background:#2A1370}.bt-pod-av span{font:800 30px 'Space Grotesk',Arial,sans-serif}.bt-pod-av .cr{position:absolute;top:-22px;font-size:26px;font-style:normal;animation:btIdle 2s ease-in-out infinite}",
   ".bt-pod-b{width:100%;border-radius:14px 14px 0 0;display:grid;place-items:start center;padding-top:8px;transform-origin:bottom;animation:btRise .7s .2s cubic-bezier(.2,.9,.3,1.1) both}.bt-pod-b em{font:800 28px 'Space Grotesk',Arial,sans-serif;font-style:normal}",
   ".bt-pod.p1 .bt-pod-b{height:96px;background:linear-gradient(180deg,#FFD76A,#C98A00);color:#3B2A00}.bt-pod.p2 .bt-pod-b{height:62px;background:linear-gradient(180deg,#D5DBF5,#8E9AD6);color:#1E1B4B}",
   "@keyframes btRise{from{transform:scaleY(0)}to{transform:scaleY(1)}}",
   ".bt-rgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.bt-rgrid>div{background:rgba(20,8,70,.72);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:10px 4px}.bt-rgrid span{display:block;font:800 21px 'Space Grotesk',Arial,sans-serif}.bt-rgrid small{font-size:12px;opacity:.85}.bt-rgrid .pos{color:#4ADE80}.bt-rgrid .neg{color:#FB7185}",
   ".bt-rep{background:rgba(20,8,70,.72);border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:12px;text-align:left}.bt-rep h3{margin:0 0 6px;font:800 16px 'Space Grotesk',Arial,sans-serif}.bt-rep ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;max-height:260px;overflow-y:auto}",
   ".bt-rep li{display:flex;gap:10px;align-items:flex-start;border-radius:12px;padding:8px 10px;background:rgba(255,255,255,.06)}.bt-rep li.no{background:rgba(251,113,133,.18)}.bt-rep .mk{font-weight:800;width:20px;flex:none}.bt-rep li.ok .mk{color:#4ADE80}.bt-rep li.no .mk{color:#FB7185}.bt-rep .tx b{display:block;font-size:15px}.bt-rep .tx small{opacity:.8}",
   ".bt-rev{margin:4px auto 0;max-width:none}.bt-lob{align-self:center}",
   "@media (min-width:860px){.bt-sala{flex-direction:row;flex-wrap:wrap;justify-content:center;gap:40px;min-height:calc(100vh - 140px)}.bt-sala .bt-cuenta,.bt-sala .bt-ya{flex-basis:100%}.bt-sala .bt-beta{position:absolute;top:0;left:0}}",
   "@media (prefers-reduced-motion:reduce){.bt-vs-side,.bt-vs-x,.bt-vs-av,.bt-cuenta.pop,.bt-stage.okf,.bt-stage.malf,.bt-jug span.sube,.bt-pod-b,.bt-rt,.bt-subio,.bt-pod-av .cr{animation:none!important}}"
  ].join("\n");
  document.head.appendChild(s);
 }

 /* ---------- pantallas ---------- */
 function css5() {
  if (el("bt-css5")) return;
  var st = document.createElement("style"); st.id = "bt-css5";
  st.textContent = ".bt-modos{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:14px;max-width:420px}.bt-modo{display:flex;flex-direction:column;align-items:flex-start;gap:1px;text-align:left;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.18);color:#fff;border-radius:16px;padding:10px 12px;font-family:'DM Sans',system-ui,sans-serif;cursor:pointer;min-height:64px}.bt-modo span{font-size:22px;line-height:1}.bt-modo b{font-size:15px}.bt-modo small{font-size:12px;opacity:.8}.bt-modo.on{background:rgba(124,58,237,.55);border-color:#FBBF24;box-shadow:0 0 0 2px rgba(251,191,36,.35)}@media (max-width:430px){.bt-modos{gap:6px}.bt-modo{padding:8px 10px}.bt-modo small{font-size:11px}}@media (prefers-reduced-motion:no-preference){.bt-modo{transition:transform .12s}.bt-modo:active{transform:scale(.97)}}";
  document.head.appendChild(st);
 }

 function css6() {
  if (el("bt-css6")) return;
  var st = document.createElement("style"); st.id = "bt-css6";
  st.textContent = [
   ".cb-arena{position:relative;margin:6px 0 4px;border-radius:20px;overflow:hidden;background:linear-gradient(180deg,rgba(20,10,50,.15),rgba(20,10,50,.55));border:1px solid rgba(255,255,255,.18)}",
   ".cb-hud{display:flex;align-items:center;gap:8px;padding:10px 10px 4px}",
   ".cb-hp{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.cb-hp.rv{align-items:flex-end;text-align:right}.cb-hp b{font:800 13px 'DM Sans',system-ui,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}",
   ".cb-bar{height:14px;border-radius:99px;background:rgba(0,0,0,.45);border:2px solid rgba(255,255,255,.4);overflow:hidden;width:100%}.cb-hp.rv .cb-bar{direction:rtl}",
   ".cb-bar i{display:block;height:100%;background:linear-gradient(180deg,#86EFAC,#22C55E);border-radius:99px;transition:width .45s ease-out}.cb-bar i.bajo{background:linear-gradient(180deg,#FCA5A5,#EF4444)}",
   ".cb-vs{font:900 14px 'Space Grotesk',Arial,sans-serif;color:#FBBF24;text-shadow:0 2px 0 rgba(0,0,0,.5)}",
   ".cb-field{position:relative;height:192px;display:flex;align-items:flex-end;justify-content:space-between;padding:0 6% 8px}.cb-field:after{content:'';position:absolute;left:6%;right:6%;bottom:6px;height:16px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.45),transparent 70%)}",
   ".cb-f{position:relative;z-index:2}.cb-f.rv .cb-spr{transform:scaleX(-1)}.cb-spr{display:block;line-height:0}.cb-spr img,.cb-spr .tz-sk{filter:drop-shadow(0 6px 6px rgba(0,0,0,.45))}",
   ".cb-f.cb-hit{animation:cbHit .42s}@keyframes cbHit{0%,100%{transform:translateX(0);filter:none}20%{transform:translateX(-9px);filter:brightness(2) saturate(.3)}45%{transform:translateX(8px)}70%{transform:translateX(-4px)}}",
   ".cb-fx{position:absolute;inset:0;pointer-events:none;z-index:3}",
   ".cb-bola{position:absolute;bottom:80px;font-size:30px;line-height:1;filter:drop-shadow(0 0 8px #FBBF24)}.cb-bola.ulti{font-size:44px;filter:drop-shadow(0 0 14px #F97316)}.cb-bola.ri{filter:drop-shadow(0 0 8px #EF4444)}",
   ".cb-num{position:absolute;bottom:128px;font:900 26px 'Space Grotesk',Arial,sans-serif;color:#FEF08A;text-shadow:0 2px 0 #7C2D12,0 0 10px rgba(0,0,0,.6);animation:cbNum 1s ease-out forwards;transform:translateX(-50%)}.cb-num.ulti{font-size:36px;color:#FDBA74}.cb-num.falla{font-size:28px;color:#fff;text-shadow:none}",
   "@keyframes cbNum{0%{opacity:0;margin-bottom:-10px}15%{opacity:1}100%{opacity:0;margin-bottom:46px}}",
   ".cb-arena.cb-shake{animation:cbShake .5s}@keyframes cbShake{0%,100%{transform:translate(0)}20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-3px)}60%{transform:translate(-4px,2px)}80%{transform:translate(3px,-2px)}}",
   "@media (max-height:760px){.cb-field{height:150px}.cb-spr img{max-height:120px;width:auto}.cb-spr .tz-sk{transform:scale(.78);transform-origin:bottom center}.cb-bola{bottom:60px}.cb-num{bottom:100px}}",
   "@media (prefers-reduced-motion:reduce){.cb-f.cb-hit,.cb-arena.cb-shake{animation:none}.cb-bar i{transition:none}}",
 ".bt-juegos{margin:14px 0 4px}.bt-juegos h3{margin:0 0 8px;font:800 16px 'DM Sans',system-ui,sans-serif;color:#fff}.bt-jg{display:grid;grid-template-columns:1fr 1fr;gap:10px}",
   ".bt-jgc{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;border:2px solid #FBBF24;border-radius:18px;padding:12px;color:#fff;cursor:pointer;font-family:'DM Sans',system-ui,sans-serif;min-height:128px;overflow:hidden;box-shadow:0 5px 0 rgba(0,0,0,.35)}.bt-jgc.esc{background:linear-gradient(145deg,#5B21B6,#9A3412)}.bt-jgc.def{background:linear-gradient(145deg,#1E3A8A,#6D28D9)}",
   ".bt-jgc .ic{font-size:34px;line-height:1}.bt-jgc b{font-size:16px}.bt-jgc small{font-size:12px;opacity:.9;line-height:1.25}.bt-jgc em{margin-top:auto;font-style:normal;font-weight:800;font-size:12px;background:rgba(0,0,0,.35);border-radius:99px;padding:3px 9px}.bt-jgc:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.35)}",
   ".bt-modo.cb-dest{grid-column:1/-1;background:linear-gradient(135deg,rgba(220,38,38,.55),rgba(124,58,237,.55))}"
  ].join("");
  document.head.appendChild(st);
 }

 function rangoActual() {
  try { if (typeof rangoDe === "function" && window.PROG) { evoTick && evoTick(); return rangoDe(PROG.rp || 0); } } catch (_) {}
  return null;
 }
 var NAVM = [["inicio", "Inicio", '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'], ["mapa", "Aventura", '<path d="M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3z"/><path d="M9 3v15M15 6v15"/>'], ["lecciones", "Lecciones", '<path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/>'], ["practica", "Práctica", '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>'], ["progreso", "Progreso", '<path d="M5 20V10M12 20V4M19 20v-7"/>'], ["perfil", "Perfil", '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>']];
 function navHTML() {
  return NAVM.map(function (n) { return '<a href="#/' + n[0] + '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + n[2] + '</svg><span>' + n[1] + '</span></a>'; }).join("");
 }
 function tarjeta(id, em, t, d, o) {
  o = o || {};
  return '<article class="bt-mc' + (o.grande ? ' grande' : '') + '"><div class="bt-mc-img"><span aria-hidden="true">' + em + '</span><img src="modo_' + id + '.webp" alt="" loading="lazy" onerror="this.remove()"></div>' +
   '<div class="bt-mc-b"><h3>' + t + '</h3><p>' + d + '</p>' + (o.extra ? '<em>' + o.extra + '</em>' : '') +
   '<button type="button" class="bt-mc-play" ' + (o.juego ? 'data-juego="' + id + '"' : 'data-jugar="' + id + '"') + '>JUGAR AHORA <b aria-hidden="true">›</b></button>' +
   (o.juego ? '' : '<button type="button" class="bt-mc-prac" data-prac="' + id + '">Practicar contra el robot</button>') + '</div></article>';
 }
 function tarjetasModos() {
  var rs = window.EvoReino ? EvoReino.resumen() : { escape: 0, defensa: 0 };
  return '<section class="bt-modos2" aria-label="Modos de juego"><h2>Elige cómo jugar</h2>' + tarjeta("txt", "⚔️", "Clásico", "10 preguntas de inglés contra otro alumno. ¡Gana el que sepa más!", { grande: true }) +
   '<div class="bt-mgrid">' + tarjeta("combate", "🥊", "Combate", "LEVO y LEVA cara a cara: tus aciertos son ataques") + tarjeta("carrera", "⏱️", "Contrarreloj", "El reloj corre rápido: 6 segundos por palabra") +
   tarjeta("orto", "🔤", "Ortografía", "¿Cuál palabra está bien escrita?") + tarjeta("ultimo", "❤️", "Último en pie", "3 vidas. Si fallas tres veces, caes") + '</div>' +
   '<h2 class="bt-h2b">🎮 Aventuras</h2><div class="bt-mgrid av">' + tarjeta("escape", "🏃", "Escape mortal", "Corre, salta y elige la puerta correcta", { juego: 1, extra: "Récord: " + rs.escape + " m" }) +
   tarjeta("defensa", "🏰", "Defensa del reino", "Lanza hechizos con tu inglés", { juego: 1, extra: "Récord: " + rs.defensa + " oleadas" }) + '</div></section>';
 }
 function css7() {
  if (el("bt-css7")) return;
  var st = document.createElement("style"); st.id = "bt-css7";
  st.textContent = [
   ".bt-modos2{margin:14px 0 6px}.bt-modos2 h2{margin:0 0 10px;font:800 18px 'Space Grotesk',Arial,sans-serif;color:#fff}.bt-modos2 .bt-h2b{margin-top:18px}",
   ".bt-mgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media (min-width:900px){.bt-mgrid{grid-template-columns:repeat(4,1fr)}.bt-mgrid.av{grid-template-columns:repeat(2,1fr)}}",
   ".bt-mc{display:flex;flex-direction:column;border-radius:20px;overflow:hidden;background:rgba(30,12,70,.75);border:2px solid rgba(167,139,250,.55);box-shadow:0 6px 18px rgba(0,0,0,.35)}",
   ".bt-mc.grande{margin-bottom:12px;border-color:#FBBF24;box-shadow:0 0 0 2px rgba(251,191,36,.25),0 10px 26px rgba(124,58,237,.5)}",
   ".bt-mc-img{position:relative;aspect-ratio:3/2;background:linear-gradient(135deg,#5B21B6,#1E1B4B);display:flex;align-items:center;justify-content:center;overflow:hidden}.bt-mc.grande .bt-mc-img{aspect-ratio:16/9}",
   ".bt-mc-img span{font-size:54px;line-height:1}.bt-mc.grande .bt-mc-img span{font-size:74px}.bt-mc-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}",
   ".bt-mc-b{display:flex;flex-direction:column;gap:6px;padding:10px 12px 12px;flex:1}.bt-mc-b h3{margin:0;font:800 16px 'Space Grotesk',Arial,sans-serif;color:#fff}.bt-mc.grande .bt-mc-b h3{font-size:22px}",
   ".bt-mc-b p{margin:0;font:500 12.5px/1.3 'DM Sans',system-ui,sans-serif;color:rgba(255,255,255,.85)}.bt-mc.grande .bt-mc-b p{font-size:14px}.bt-mc-b em{font-style:normal;font-weight:800;font-size:12px;color:#FDE68A}",
   ".bt-mc-play{margin-top:auto;border:0;border-radius:99px;padding:11px 14px;font:800 14px 'Space Grotesk',Arial,sans-serif;color:#fff;cursor:pointer;background:linear-gradient(180deg,#A855F7,#7C3AED);box-shadow:0 4px 0 #5B1FA8;min-height:44px}.bt-mc-play:active{transform:translateY(3px);box-shadow:0 1px 0 #5B1FA8}",
   ".bt-mc.grande .bt-mc-play{font-size:20px;padding:15px 18px;background:linear-gradient(180deg,#FBBF24,#F59E0B);color:#3B0764;box-shadow:0 5px 0 #B45309}",
   ".bt-modos2{max-width:1100px}",
   "@media (min-width:900px){.bt-mc.grande{flex-direction:row;align-items:stretch}.bt-mc.grande .bt-mc-img{flex:0 0 58%;aspect-ratio:3/2;max-height:380px}.bt-mc.grande .bt-mc-b{justify-content:center;padding:18px 24px}.bt-mc.grande .bt-mc-b h3{font-size:30px}.bt-mc.grande .bt-mc-b p{font-size:16px}.bt-mc.grande .bt-mc-play{margin-top:10px;max-width:340px}}",
   ".bt-sheet{position:fixed;inset:0;z-index:2147483000;background:rgba(12,4,32,.88);overflow-y:auto;-webkit-overflow-scrolling:touch;padding:58px 12px 90px}.bt-sheet[hidden]{display:none!important}",
   ".bt-sheet-in{position:relative;max-width:760px;margin:0 auto}.bt-sheet-x{position:sticky;top:0;float:right;z-index:2;width:40px;height:40px;border-radius:50%;border:2px solid rgba(255,255,255,.5);background:#4C1D95;color:#fff;font-size:18px;cursor:pointer}",
   ".bt-modos2{max-width:760px;margin:0}.bt-modos2 h2{font-size:16px;margin-bottom:8px}.bt-mgrid{gap:8px}.bt-mc{border-radius:14px;border-width:1.5px}.bt-mc-img,.bt-mc.grande .bt-mc-img{aspect-ratio:16/9}.bt-mc.grande .bt-mc-img{aspect-ratio:21/9}.bt-mc-img span{font-size:38px}",
   ".bt-mc-b{padding:7px 9px 9px;gap:4px}.bt-mc-b h3{font-size:14px}.bt-mc.grande .bt-mc-b h3{font-size:17px}.bt-mc-b p{font-size:11px}.bt-mc.grande .bt-mc-b p{font-size:12px}.bt-mc.grande{margin-bottom:8px}",
   ".bt-mc-play,.bt-mc.grande .bt-mc-play{font-size:12.5px;padding:8px 10px;min-height:38px;box-shadow:0 3px 0 #5B1FA8}.bt-mc.grande .bt-mc-play{font-size:15px;box-shadow:0 3px 0 #B45309}.bt-mc-prac{font-size:11px;min-height:28px}",
   "@media (min-width:900px){.bt-mgrid{grid-template-columns:repeat(4,1fr)}.bt-mc.grande{flex-direction:row}.bt-mc.grande .bt-mc-img{flex:0 0 50%;aspect-ratio:3/2;max-height:210px}.bt-mc.grande .bt-mc-b h3{font-size:20px}.bt-mc.grande .bt-mc-play{max-width:260px}.bt-mgrid.av{grid-template-columns:repeat(2,1fr)}}",
   ".bt-mc-prac{border:0;background:transparent;color:rgba(255,255,255,.75);font:600 12px 'DM Sans',system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:4px;min-height:32px}"
  ].join("");
  document.head.appendChild(st);
 }

 function lobby(modo) {
  var rv = rivalInfo(), m = modo || "txt", b = (window.PROG && PROG.batalla) || {}, rg = rangoActual();
  var perdidas = Math.max(0, (b.jug || 0) - (b.gan || 0));
  return '<div id="bt-root" class="bt-mundo" data-arena="' + (rg ? rg.idx + 1 : 8) + '" data-sel="' + m + '"><div class="bt-lobby">' +
   '<div class="bt-side" role="complementary" aria-label="Menú"><div class="bt-logo" aria-label="EVO English"><b>EVO</b><i>ENGLISH</i></div><div class="bt-nav" role="navigation"><a href="#/batalla" class="on" aria-current="page"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" x2="19" y1="19" y2="13"/><line x1="16" x2="20" y1="16" y2="20"/><line x1="19" x2="21" y1="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" x2="9" y1="14" y2="18"/><line x1="7" x2="4" y1="17" y2="20"/><line x1="3" x2="5" y1="19" y2="21"/></svg><span>Batalla</span></a>' + navHTML() + '</div></div>' +
   '<main class="bt-main"><header class="bt-bar"><a class="bt-x" href="#/inicio" aria-label="Salir de las batallas">✕</a><span class="bt-beta">BETA</span><span class="bt-troph" id="bt-troph" aria-label="Trofeos">🏆 <b>' + (b.trofeos || 0) + '</b></span>' + (window.EvoTesoro ? EvoTesoro.chipsHTML() : '') + '<span class="bt-me" aria-hidden="true"><img src="' + rv.img + '" alt=""><i></i></span></header>' +
   '<section class="bt-heroN"><div class="bt-mas"><img src="' + rv.img + '" alt="' + rv.nombre + '"></div>' +
   '<div class="bt-txt"><h1>¿Listo para <em>jugar</em>?</h1><p>Demuestra lo que sabes de inglés</p>' +
   '<button type="button" class="bt-play" id="bt-abrir" aria-haspopup="dialog"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" x2="19" y1="19" y2="13"/><line x1="16" x2="20" y1="16" y2="20"/><line x1="19" x2="21" y1="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" x2="9" y1="14" y2="18"/><line x1="7" x2="4" y1="17" y2="20"/><line x1="3" x2="5" y1="19" y2="21"/></svg><span>JUGAR AHORA</span><b aria-hidden="true">›</b></button>' +
   '<button type="button" class="bt-prac" id="bt-clase">👥 Nueva clase</button> <button type="button" class="bt-prac" id="bt-tesoro">🎁 Tesoro</button>' +
   '<small class="bt-auto">✨ Tu nivel se ajusta automáticamente</small>' +
   '</div></section>' + '<div class="bt-sheet" id="bt-sheet" hidden role="dialog" aria-modal="true" aria-label="Elige cómo jugar"><div class="bt-sheet-in"><button type="button" class="bt-sheet-x" id="bt-sheet-x" aria-label="Cerrar">✕</button>' + tarjetasModos() + '</div></div>' +
   '<section class="bt-stats" aria-label="Tus estadísticas"><div><span>🏆</span><b id="bt-s-t">' + (b.trofeos || 0) + '</b><small>Trofeos</small></div><div><span>⭐</span><b id="bt-s-g">' + (b.gan || 0) + '</b><small>Victorias</small></div><div><span>⚔️</span><b id="bt-s-j">' + (b.jug || 0) + '</b><small>Batallas</small></div>' +
   '<div class="bt-rk"><span class="bt-esc" style="--rc:' + (rg ? rg.c : "#8B5CF6") + '">' + (rg ? rg.em : "🛡️") + '</span><div><small>' + (rg ? (rg.top ? "Rango máximo: " + rg.n : "Hacia " + rg.prox) : "Tu rango") + '</small><div class="bt-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + (rg ? rg.pct : 0) + '"><i style="width:' + (rg ? rg.pct : 0) + '%"></i></div>' + (rg ? '<em>' + rg.n + (rg.div ? " " + rg.div : "") + '</em>' : '') + '</div></div></section>' +
   '<section class="bt-clas" id="bt-arena"><div class="bt-clh"><h3>📊 Clasificación</h3><a href="#/clasificacion">Ver ranking ›</a></div><p class="es2">Cargando…</p></section>' +
   '<p class="bt-nota">🧪 Versión de prueba. Ganas XP en tus primeras ' + MAX_XP_DIA + ' batallas del día. Si no hay nadie conectado, practicas contra ' + rv.nombre + '.</p>' +
   '</main><div class="bt-bot" role="navigation" aria-label="Menú inferior">' + navHTML() + '</div></div></div>';
 }
 function cargarArena() {
  var u = usr(), R = repo(), a = el("bt-arena"); if (!a) return;
  var cab = '<div class="bt-clh"><h3>📊 Clasificación</h3><a href="#/clasificacion">Ver ranking ›</a></div>';
  if (!u || !R || !R.batallaTop) { a.innerHTML = cab + '<p class="es2">Entra con tu cuenta para ver la clasificación.</p>'; return; }
  R.batallaTop(u, 5).then(function (d) {
   var a2 = el("bt-arena"); if (!a2) return;
   if (!d) { a2.innerHTML = cab + '<p class="es2">No se pudo conectar. Revisa tu internet.</p>'; return; }
   var yo = d.yo || {}, top = d.top || [];
   ["t", "g", "j"].forEach(function (k) { var e = el("bt-s-" + k); if (e) e.textContent = k === "t" ? (yo.trofeos || 0) : k === "g" ? (yo.gan || 0) : (yo.jug || 0); });
   var tr = el("bt-troph"); if (tr) tr.innerHTML = '🏆 <b>' + (yo.trofeos || 0) + '</b>';
   a2.innerHTML = cab + (top.length ? top.map(function (t) { return '<div class="bt-fila' + (t.es_yo ? " yo" : "") + '" data-perfil="' + esc(t.apodo) + '" style="cursor:pointer"><span class="ps p' + t.pos + '">' + t.pos + '</span><span class="fl">' + (window.EvoTesoro ? EvoTesoro.fl(t.pais, t.marco, 30) : banderaHTML(t.pais, 22)) + '</span><b>' + esc(t.apodo) + ' ' + (window.EvoTesoro ? EvoTesoro.insig(t.insignia, 20) : "") + '</b><span class="tt">🏆 ' + t.trofeos + '</span></div>'; }).join("") : '<p class="es2">Aún no hay batallas. ¡Sé el primero en la clasificación!</p>');
  }).catch(function () {});
 }
 function ligar() {
  var r = el("bt-root"); if (!r) return;
  r.addEventListener("click", function (e) {
   var sel = r.getAttribute("data-sel") || "txt";
   var mb = e.target.closest("[data-modo]");
   if (mb) { r.setAttribute("data-sel", mb.getAttribute("data-modo")); [].forEach.call(r.querySelectorAll("[data-modo]"), function (x) { var on = x === mb; x.classList.toggle("on", on); x.setAttribute("aria-checked", on ? "true" : "false"); }); tono([660, 880], 0.08, 0.05); return; }
   var sh = el("bt-sheet");
   if (e.target.closest("#bt-abrir")) { if (sh) { sh.hidden = false; document.body.style.overflow = "hidden"; var xb = el("bt-sheet-x"); if (xb) xb.focus(); } tono([660, 880], 0.08, 0.05); return; }
   if (sh && !sh.hidden && (e.target.closest("#bt-sheet-x") || e.target === sh)) { sh.hidden = true; document.body.style.overflow = ""; return; }
   var jb = e.target.closest("[data-jugar]"), pb = e.target.closest("[data-prac]");
   if (jb) { tono([660, 880], 0.08, 0.05); buscar(jb.getAttribute("data-jugar")); return; }
   if (pb) { empezarBot(pb.getAttribute("data-prac")); return; }
   if (e.target.closest("#bt-vivo")) buscar(sel);
   else if (e.target.closest("[data-juego]")) { if (window.EvoReino) EvoReino.abrir(e.target.closest("[data-juego]").getAttribute("data-juego")); }
   else if (e.target.closest("#bt-bot")) empezarBot(sel);
   else if (e.target.closest("#bt-clase")) { if (window.EvoClase) EvoClase.alumno(); }
   else if (e.target.closest("#bt-tesoro") || e.target.closest("#bt-tz")) { if (window.EvoTesoro) EvoTesoro.abrir(); }
   else if (e.target.closest("[data-perfil]")) { if (window.EvoTesoro) EvoTesoro.perfil(e.target.closest("[data-perfil]").getAttribute("data-perfil")); }
  });
  cargarArena();
  if (window.EvoTesoro) { EvoTesoro.decorar(); EvoTesoro.refrescar(); }
 }
 function nuevaB(modo, pvp, banco) {
  var rv = rivalInfo();
  B = { modo: modo, pvp: !!pvp, banco: banco, i: 0, yo: 0, rv: 0, combo: 0, ok: 0, res: [], rival: rv, p: (window.activeLevel && ["A1", "A2"].indexOf(activeLevel()) > -1) ? 0.62 : 0.74, t0: 0, vivo: true, resp: false, sesion: ++SES, rvResp: 0, id: null };
  if (modo === "ultimo") { B.vidas = 3; B.fallos = 0; }
  return B;
 }
 function empezarBot(modo, aviso, bancoListo) {
  var banco = bancoListo || bancoModo(modo);
  if (banco.length < 4) { if (typeof window.toast === "function") window.toast("No hay suficientes palabras todavía."); return; }
  if (B) { B.vivo = false; clearInterval(B.tm); clearInterval(B.poll); }
  nuevaB(modo, false, banco); if (modo === "ultimo") { B.vidas = 3; B.fallos = 0; }
  if (aviso && typeof window.toast === "function") window.toast(aviso);
  var s0 = B.sesion; salaVS(s0, Date.now() + 3300, pregunta);
 }

 /* ---------- PANTALLA 2: sala VS ---------- */
 function chapa(rg) { return rg ? '<span class="bt-rkb" style="--rc:' + rg.c + '">' + rg.em + ' ' + esc(rg.n) + (rg.div ? " " + rg.div : "") + '</span>' : ""; }
 function salaVS(s, arranca, listo) {
  var yo = rangoActual(), rv = B.rival, bt = (window.PROG && PROG.batalla) || {};
  var cabRv = B.pvp && window.EvoTesoro ? EvoTesoro.headDe(rv.skin, 108) : "", cabYo = window.EvoTesoro ? EvoTesoro.headMio(108) : "";
  var avRv = B.pvp && cabRv ? '<div class="bt-vs-av pv">' + cabRv + '</div>' : B.pvp ? '<div class="bt-vs-av pv">' + (banderaHTML(rv.pais, 44) || '<span>' + esc((rv.nombre || "?").charAt(0).toUpperCase()) + '</span>') + '</div>' : '<div class="bt-vs-av"><img src="' + rv.img + '" alt=""></div>';
  pantalla('<div class="bt-sala" role="status" aria-live="polite"><span class="bt-beta">BETA</span>' +
   '<div class="bt-vs-side me"><div class="bt-vs-av">' + (cabYo || '<img src="assets/mascot/evo_success.png" alt="">') + '</div><b>' + esc(nombreAlumno() || "Tú") + '</b>' + chapa(yo) + '<small>🏆 ' + (bt.trofeos || 0) + '</small></div>' +
   '<div class="bt-vs-x" aria-hidden="true">VS</div>' +
   '<div class="bt-vs-side rv">' + avRv + '<b>' + esc(rv.nombre) + '</b>' + (B.pvp ? '' : chapa(yo)) + '<small>' + (B.pvp ? '🏆 ' + (rv.trofeos || 0) : 'Tu entrenador') + '</small></div>' +
   '<div class="bt-cuenta" id="bt-n" aria-live="assertive">3</div><p class="bt-ya" id="bt-ya">¡Prepárate!</p></div>');
  tono([523, 659], 0.12, 0.06);
  var ult = 0, tm = setInterval(function () {
   if (!vigente(s)) { clearInterval(tm); return; }
   var falta = (arranca - Date.now()) / 1000, n = el("bt-n");
   if (falta <= 0) {
    clearInterval(tm);
    if (n) { n.textContent = "¡YA!"; n.classList.remove("pop"); void n.offsetWidth; n.classList.add("pop", "ya"); }
    tono([988, 1319], 0.18, 0.08);
    setTimeout(function () { if (vigente(s)) listo(); }, 450);
    return;
   }
   var c = Math.ceil(falta);
   if (n && c !== ult) { ult = c; n.textContent = c; n.classList.remove("pop"); void n.offsetWidth; n.classList.add("pop"); tono([440 + (3 - c) * 120], 0.08, 0.05); }
  }, 100);
 }

 /* ---------- batalla en vivo contra otro alumno ---------- */
 function pantalla(html) { var r = el("bt-root"); if (r) r.innerHTML = '<div class="bt-juego">' + html + '</div>'; }
 function buscar(modo) {
  var u = usr(), R = repo();
  var banco = bancoModo(modo, true);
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
  B.rival = { nombre: rv.apodo, pais: rv.pais, trofeos: rv.trofeos, img: null, skin: rv.skin, marco: rv.marco, insignia: rv.insignia };
  var arranca = Date.now() + Math.max(0, (st.empieza_en || 3)) * 1000;
  salaVS(s, arranca, function () { iniciarVivo(s); });
 }
 function iniciarVivo(s) {
  if (!vigente(s)) return;
  var u = usr(), R = repo();
  clearInterval(B.poll);
  B.poll = setInterval(function () {       /* marcador del rival al día aunque yo vaya lento */
   if (!vigente(s)) { clearInterval(B.poll); return; }
   R.batallaEstado(u, B.id).then(function (st) { if (vigente(s)) actualizarRival(st); }).catch(function () {});
  }, B.modo === "combate" ? 1000 : 2000);
  pregunta();
 }
 function actualizarRival(st) {
  if (!st || !B || !B.pvp) return;
  var antes = B.rv || 0, antesR = B.rvResp || 0; B.rv = st.rival_pts || 0; B.rvResp = st.rival_resp || 0;
  if (B.modo === "combate") { if (B.rv > antes) cbAtaque("rv", B.rv - antes, false); else if (B.rvResp > antesR) cbFalla("rv", "💨"); }
  var r = el("bt-rv"); if (r) r.textContent = B.rv;
  var c = el("bt-rvp"); if (c) c.textContent = B.rival.nombre + ": " + B.rvResp + "/" + B.banco.length;
 }

 /* ---------- COMBATE: tus aciertos son ataques ---------- */
 var HPMAX = 1500, REDUCIDO = false;
 try { REDUCIDO = window.matchMedia("(prefers-reduced-motion:reduce)").matches; } catch (_) {}
 function hpDe(quien) { var d = quien === "me" ? B.rv : B.yo; return Math.max(0, Math.round(100 - 100 * d / HPMAX)); }
 function cbLuchador(quien) {
  var w = 118;
  if (quien === "me") {
   var c = window.EvoTesoro && EvoTesoro.cuerpoMio ? EvoTesoro.cuerpoMio(w) : "";
   return c || '<img src="assets/mascot/evo_success.png" alt="" style="height:' + Math.round(w * 1.3) + 'px;width:auto">';
  }
  if (B.pvp) { var c2 = window.EvoTesoro && EvoTesoro.cuerpoDe ? EvoTesoro.cuerpoDe(B.rival.skin, w) : ""; return c2 || '<img src="assets/mascot/evo_wolf_tech.png" alt="" style="height:' + Math.round(w * 1.3) + 'px;width:auto">'; }
  return '<img src="' + B.rival.img + '" alt="" style="height:' + Math.round(w * 1.3) + 'px;width:auto">';
 }
 function cbCabecera() {
  var rv = B.rival, hm = hpDe("me"), hr = hpDe("rv");
  return '<div class="bt-top"><div class="bt-seg" aria-hidden="true">' + segs() + '</div><span class="bt-beta">BETA</span></div>' +
   '<div class="cb-arena" id="cb-arena" aria-label="Combate"><div class="cb-hud">' +
   '<div class="cb-hp me"><b>' + esc(nombreAlumno() || "Tú") + '</b><div class="cb-bar" role="progressbar" aria-label="Tu vida" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + hm + '"><i id="cb-hp-me" style="width:' + hm + '%"></i></div></div>' +
   '<div class="cb-vs">VS</div>' +
   '<div class="cb-hp rv"><b>' + esc(rv.nombre) + '</b><div class="cb-bar" role="progressbar" aria-label="Vida del rival" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + hr + '"><i id="cb-hp-rv" style="width:' + hr + '%"></i></div></div></div>' +
   '<div class="cb-field"><div class="cb-f me" id="cb-me"><div class="cb-spr">' + cbLuchador("me") + '</div></div><div class="cb-f rv" id="cb-rv"><div class="cb-spr">' + cbLuchador("rv") + '</div></div><div class="cb-fx" id="cb-fx" aria-hidden="true"></div></div></div>';
 }
 function cbHP() {
  var a = el("cb-hp-me"), b = el("cb-hp-rv"), hm = hpDe("me"), hr = hpDe("rv");
  if (a) { a.style.width = hm + "%"; a.parentNode.setAttribute("aria-valuenow", hm); a.className = hm <= 30 ? "bajo" : ""; }
  if (b) { b.style.width = hr + "%"; b.parentNode.setAttribute("aria-valuenow", hr); b.className = hr <= 30 ? "bajo" : ""; }
 }
 function cbTexto(txt, quien, cls) {
  var fx = el("cb-fx"); if (!fx) return;
  var t = document.createElement("div"); t.className = "cb-num " + (cls || ""); t.textContent = txt;
  t.style.left = quien === "me" ? "20%" : "74%"; fx.appendChild(t);
  setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 1100);
 }
 function cbAtaque(quien, dano, ulti) {
  var fx = el("cb-fx"), at = el(quien === "me" ? "cb-me" : "cb-rv"), df = el(quien === "me" ? "cb-rv" : "cb-me"), ar = el("cb-arena"), s = B && B.sesion;
  if (!fx || !at || !df) return;
  var dir = quien === "me" ? 1 : -1;
  if (!REDUCIDO) { try { at.animate([{ transform: "translateX(0)" }, { transform: "translateX(" + (dir * 46) + "px) scale(1.08)" }, { transform: "translateX(0)" }], { duration: 420, easing: "ease-out" }); } catch (_) {} }
  var bola = document.createElement("div"); bola.className = "cb-bola " + (ulti ? "ulti" : "") + (quien === "me" ? " yo" : " ri"); bola.textContent = ulti ? "💥" : (quien === "me" ? "⚡" : "🔥");
  bola.style.left = quien === "me" ? "26%" : "66%"; fx.appendChild(bola);
  var dist = Math.round((fx.clientWidth || 320) * 0.46) * dir;
  var fin = function () {
   if (bola.parentNode) bola.parentNode.removeChild(bola);
   if (!B || B.sesion !== s) return;
   df.classList.remove("cb-hit"); void df.offsetWidth; df.classList.add("cb-hit");
   cbTexto("-" + Math.max(1, Math.round(100 * dano / HPMAX)), quien === "me" ? "rv" : "me", ulti ? "ulti" : "");
   cbHP(); tono(ulti ? [196, 147, 98] : [330, 262], ulti ? 0.28 : 0.12, 0.08);
   try { var vp = ulti ? [40, 30, 60] : 25; if (window.evoHaptic) window.evoHaptic(vp); else if (navigator.vibrate) navigator.vibrate(vp); } catch (_) {}
   if (ulti && ar && !REDUCIDO) { ar.classList.remove("cb-shake"); void ar.offsetWidth; ar.classList.add("cb-shake"); }
  };
  if (REDUCIDO) { fin(); return; }
  try { var an = bola.animate([{ transform: "translateX(0) scale(.6)", opacity: 1 }, { transform: "translateX(" + dist + "px) scale(" + (ulti ? 2 : 1.2) + ")", opacity: 1 }], { duration: ulti ? 520 : 380, easing: "ease-in" }); an.onfinish = fin; } catch (_) { fin(); }
 }
 function cbFalla(quien, txt) {
  var f = el(quien === "me" ? "cb-me" : "cb-rv"); if (!f) return;
  if (!REDUCIDO) { try { f.animate([{ transform: "translateX(0) rotate(0)" }, { transform: "translateX(" + (quien === "me" ? -10 : 10) + "px) rotate(" + (quien === "me" ? -6 : 6) + "deg)" }, { transform: "translateX(0) rotate(0)" }], { duration: 380 }); } catch (_) {} }
  cbTexto(txt || "💨", quien, "falla");
 }

 /* ---------- el duelo ---------- */
 function segs() { var h = ""; for (var k = 0; k < B.banco.length; k++) h += '<i class="' + (B.res[k] === 1 ? "ok" : B.res[k] === 0 ? "no" : k === B.i ? "cur" : "") + '"></i>'; return h; }
 function cabecera() {
  if (B.modo === "combate") return cbCabecera();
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
  raiz.innerHTML = '<div class="bt-juego"><div class="bt-stage">' + cabecera() +
   '<div class="bt-preg" lang="' + (q.lang || "es") + '"><div>' + (q.sub ? '<small class="bt-sub">' + esc(q.sub) + '</small>' : '') + '<span class="bt-pal">' + esc(q.q) + '</span></div></div>' +
   '<div class="bt-tiempo" role="progressbar" aria-label="Tiempo" aria-valuemin="0" aria-valuemax="' + TI() + '"><i id="bt-barra"></i></div>' +
   '<div class="bt-seg2"><span>' + (B.modo === "ultimo" ? 'Vidas ' + vidasHTML() + ' · ' + B.ok + ' aciertos' : 'Pregunta ' + (B.i + 1) + ' de ' + B.banco.length) + '</span><span id="bt-seg">' + TI() + ' s</span></div>' +
   '<div class="bt-ops' + (largo ? " una" : q.ops.length === 3 ? " tres" : "") + '" id="bt-ops">' + ops + '</div><div class="bt-fb" id="bt-fb" aria-live="polite"></div>' +
   (B.pvp ? '<div style="text-align:center;margin-top:6px"><span class="bt-chip" id="bt-rvp">' + esc(B.rival.nombre) + ': ' + (B.rvResp || 0) + '/' + B.banco.length + '</span></div>' : '') + '</div></div>';
  var idx = B.i;
  el("bt-ops").addEventListener("click", function (e) { var b = e.target.closest(".bt-op"); if (b && !B.resp) responder(+b.getAttribute("data-k"), idx); });
  clearInterval(B.tm);
  B.tm = setInterval(function () {
   if (!el("bt-barra") || !B.vivo || B.i !== idx) { clearInterval(B.tm); return; }
   var t = (Date.now() - B.t0) / 1000, rest = Math.max(0, TI() - t);
   el("bt-barra").style.transform = "scaleX(" + (rest / TI()) + ")"; var sg = el("bt-seg"); if (sg) sg.textContent = Math.ceil(rest) + " s";
   if (rest <= 0 && !B.resp) { clearInterval(B.tm); responder(-1, idx); }
  }, 100);
 }
 function responder(k, idx) {
  if (B.resp || idx !== B.i) return; B.resp = true; clearInterval(B.tm);
  var q = B.banco[B.i], seg = (Date.now() - B.t0) / 1000, bien = k === q.ok, pts = 0, s = B.sesion;
  if (bien) { B.combo++; B.ok++; pts = 100 + Math.round(100 * Math.max(0, TI() - seg) / TI()) + Math.min(100, 20 * (B.combo - 1)); B.yo += pts; tono([880, 1320], 0.16, 0.08); }
  else { B.combo = 0; tono([233, 196], 0.25, 0.07); }
  B.res[B.i] = bien ? 1 : 0; (B.hist = B.hist || [])[B.i] = { q: q.q, sub: q.sub, ans: q.ops[q.ok], pick: k >= 0 ? q.ops[k] : null, bien: bien, seg: seg, why: q.why }; if (B.combo > (B.maxC || 0)) B.maxC = B.combo;
  if (B.pvp) {
   var u = usr(), R = repo();
   try { R.batallaResponder(u, B.id, B.i, bien, pts).then(function (st) { if (vigente(s)) actualizarRival(st); }).catch(function () {}); } catch (_) {}
  } else {
   B.rvAntes = B.rv; var rvOk = Math.random() < B.p, rvSeg = B.modo === "carrera" ? 1.2 + Math.random() * 3.3 : 2 + Math.random() * 7;
   if (rvOk) B.rv += 100 + Math.round(100 * Math.max(0, TI() - rvSeg) / TI()) + Math.min(60, 12 * Math.floor(Math.random() * 4));
  }
  if (B.modo === "combate") {
   var ulti = bien && B.combo >= 3;
   if (bien) cbAtaque("me", pts, ulti); else cbFalla("me", k < 0 ? "⏰" : "💨");
   if (!B.pvp) { var drv = B.rv - (B.rvAntes || 0), rvAcc = drv > 0; setTimeout(function () { if (!vigente(s)) return; if (rvAcc) cbAtaque("rv", drv, false); else cbFalla("rv", "💨"); }, bien ? 900 : 650); }
  }
  var ops = el("bt-ops").querySelectorAll(".bt-op");
  [].forEach.call(ops, function (b, n) { b.disabled = true; if (n === q.ok) b.classList.add("bien"); else if (n === k) b.classList.add("mal"); else b.classList.add("fade"); });
  var y = el("bt-yo"), r = el("bt-rv"); if (y) { y.textContent = B.yo; y.classList.remove("sube"); void y.offsetWidth; if (bien) y.classList.add("sube"); } if (r) r.textContent = B.rv;
  var stg = document.querySelector(".bt-stage"); if (stg) { stg.classList.remove("okf", "malf"); void stg.offsetWidth; stg.classList.add(bien ? "okf" : "malf"); }
  var fb = el("bt-fb");
  if (fb) fb.innerHTML = bien ? '<b>¡Bien! +' + pts + '</b>' + (B.combo > 1 ? ' · racha x' + B.combo : '') : (k < 0 ? '<b>Se acabó el tiempo</b>' : '<b>Casi…</b>') + (q.why ? '<br>' + esc(q.why) : '');
  var sg = el("bt-seg"); if (sg) sg.textContent = "";
  if (B.modo === "ultimo" && !bien) { B.vidas = Math.max(0, B.vidas - 1); B.fallos++; }
  setTimeout(function () {
   if (!vigente(s)) return; B.i++;
   var eliminado = B.modo === "ultimo" && B.vidas <= 0;
   if (eliminado && B.pvp) { var u2 = usr(), R2 = repo(); for (var j = B.i; j < B.banco.length; j++) { try { R2.batallaResponder(u2, B.id, j, false, 0).catch(function () {}); } catch (_) {} } }
   (B.i >= B.banco.length || eliminado) ? fin() : pregunta();
  }, B.modo === "combate" ? (bien ? 1900 : 2500) : (bien ? 1100 : 2300));
 }

 /* ---------- final ---------- */
 function fin() {
  clearInterval(B.tm);
  if (!B.pvp) {
   if (B.modo === "ultimo") { var gU = B.ok >= 10; if (gU && B.rv >= B.yo) B.rv = Math.max(0, B.yo - 60); if (!gU && B.rv <= B.yo) B.rv = B.yo + 60; mostrarFin(gU, false, 0); return; }
   mostrarFin(B.yo > B.rv, B.yo === B.rv, 0); return;
  }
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
 /* ---------- PANTALLA 4: resultados ---------- */
 function mostrarFin(gana, empate, trofeos) {
  var raiz = el("bt-root") || el("app"), rv = B.rival, pvp = B.pvp, modo = B.modo, xp = 0, r0 = rangoActual(), subio = null;
  try {
   var hoy = typeof todayStr === "function" ? todayStr() : "";
   var bt = PROG.batalla = PROG.batalla || { jug: 0, gan: 0, mejor: 0, dia: "", hoy: 0 };
   if (bt.dia !== hoy) { bt.dia = hoy; bt.hoy = 0; }
   bt.jug++; if (gana) bt.gan++; if (B.yo > bt.mejor) bt.mejor = B.yo;
   if (bt.hoy < MAX_XP_DIA) { bt.hoy++; xp = gana ? XP_GANA : XP_PIERDE; }
   if (xp && typeof addXP === "function") addXP(xp); else if (typeof savep === "function") savep();
  } catch (_) {}
  try { var r1 = rangoActual(); if (r0 && r1 && r1.nivel > r0.nivel) subio = r1; } catch (_) {}
  if (gana) { try { if (window.EvoVictoria) EvoVictoria.fin(); if (window.EvoJuice) EvoJuice.confetti(); } catch (_) {} }
  else if (!empate) tono([392, 330], 0.3, 0.06);
  var hist = (B.hist || []).filter(Boolean), fallos = hist.filter(function (h) { return !h.bien; }), tot = B.modo === "ultimo" ? Math.max(1, hist.length) : B.banco.length;
  var prom = hist.length ? (hist.reduce(function (a, h) { return a + Math.min(TI(), h.seg || 0); }, 0) / hist.length) : 0;
  var rapidas = hist.filter(function (h) { return h.bien && h.seg < 2; }).length;
  var cYo = window.EvoTesoro ? EvoTesoro.headMio(68) : "", cRv = pvp && window.EvoTesoro ? EvoTesoro.headDe(rv.skin, 68) : "";
  var yoAv = cYo || '<img src="assets/mascot/evo_success.png" alt="">';
  var rvAv = pvp && cRv ? cRv : pvp ? (banderaHTML(rv.pais, 40) || '<span>' + esc((rv.nombre || "?").charAt(0).toUpperCase()) + '</span>') : '<img src="' + rv.img + '" alt="">';
  var altoYo = gana || empate ? 1 : 2, altoRv = (!gana || empate) ? 1 : 2;
  function bloque(av, nombre, pts, pos, clase) { return '<div class="bt-pod ' + clase + ' p' + pos + '"><div class="bt-pod-av">' + (pos === 1 ? '<i class="cr" aria-hidden="true">👑</i>' : '') + av + '</div><b>' + esc(nombre) + '</b><span class="pp">' + pts + ' pts</span><div class="bt-pod-b"><em>' + pos + '</em></div></div>'; }
  var repaso = fallos.concat(hist.filter(function (h) { return h.bien; })).map(function (h) {
   return '<li class="' + (h.bien ? "ok" : "no") + '"><span class="mk" aria-hidden="true">' + (h.bien ? "✓" : "✗") + '</span><span class="tx"><b>' + esc(h.why || (h.q + " = " + h.ans)) + '</b>' + (h.bien ? '' : '<small>' + (h.pick ? 'Elegiste: ' + esc(h.pick) : 'Se acabó el tiempo') + '</small>') + '</span></li>';
  }).join("");
  raiz.innerHTML = '<div class="bt-juego"><div class="bt-res">' +
   (subio ? '<div class="bt-subio" role="status">⬆️ ¡Subiste a <b>' + esc(subio.n) + (subio.div ? " " + subio.div : "") + '</b>! ' + subio.em + '</div>' : '') +
   '<h2 style="text-align:center!important;margin:2px auto 0" class="bt-rt ' + (gana ? "gana" : "") + '">' + (gana ? "¡Victoria!" : empate ? "¡Empate!" : "Derrota") + '</h2>' +
   '<p class="bt-rs">' + (gana ? "Le ganaste a " + esc(rv.nombre) + ". ¡Qué rápido!" : empate ? "Misma puntuación que " + esc(rv.nombre) + "." : esc(rv.nombre) + " ganó esta vez. La revancha es tuya.") + '</p>' +
   '<div class="bt-podio">' + bloque(yoAv, nombreAlumno() || "Tú", B.yo, altoYo, "yo") + bloque(rvAv, rv.nombre, B.rv, altoRv, "rv") + '</div>' +
   '<div class="bt-rgrid"><div><span>' + B.ok + '/' + tot + '</span><small>✓ Correctas</small></div><div><span>' + (tot - B.ok) + '</span><small>✗ Incorrectas</small></div><div><span>' + prom.toFixed(1) + ' s</span><small>⏱ Tiempo promedio</small></div><div><span>x' + (B.maxC || 0) + '</span><small>🔥 Mejor racha</small></div>' +
   '<div><span>' + (xp ? "+" + xp : "0") + '</span><small>XP' + (xp ? "" : " (tope de hoy)") + '</small></div>' + (pvp ? '<div><span class="' + (trofeos < 0 ? "neg" : "pos") + '">' + (trofeos > 0 ? "+" : "") + trofeos + ' 🏆</span><small>Trofeos</small></div>' : '<div><span>—</span><small>Práctica: sin trofeos</small></div>') + '</div>' +
   '<div id="tz-prem" aria-live="polite"></div>' +
   '<div class="bt-rep"><h3>📘 Para repasar</h3><ul>' + repaso + '</ul></div>' +
   '<button type="button" class="bt-play bt-rev" id="bt-otra"><span>⚔️ ' + (pvp ? "Revancha (buscar rival)" : "Revancha") + '</span></button><button type="button" class="bt-prac bt-lob" id="bt-menu">Volver al lobby</button></div></div>';
  try {
   if (window.EvoTesoro) {
    var claveT = pvp ? B.id : "bot-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    EvoTesoro.evento(pvp ? "pvp" : "bot", claveT, pvp ? { rapido: rapidas } : { gano: !!gana, aciertos: B.ok, total: tot, rapido: rapidas }).then(function (d) { var p = el("tz-prem"); if (p && d) p.innerHTML = EvoTesoro.premioHTML(d); }).catch(function () {});
   }
  } catch (_) {}
  el("bt-otra").onclick = function () { pvp ? buscar(modo) : empezarBot(modo); };
  el("bt-menu").onclick = function () { B.vivo = false; var r0 = el("bt-root"); if (r0) { r0.outerHTML = lobby(modo); ligar(); } };
 }

 function vista() {
  css(); css2(); css3(); css4(); css5(); css6(); css7(); if (B) { B.vivo = false; clearInterval(B.tm); clearInterval(B.poll); }
  setTimeout(ligar, 0);
  document.body.classList.add("bt-en-mundo");
  return lobby("combate");
 }
 window.addEventListener("hashchange", function () { if (!/^#\/batalla/.test(location.hash)) document.body.classList.remove("bt-en-mundo"); });
 window.EvoBatalla = { vista: vista, buscar: buscar, empezar: empezarBot, _banco: bancoPalabras, bancoNivel: function (lv, n) { return bancoPalabras(lv, n); }, temas: temasDisponibles, armar: armarBanco, estilos: function () { css(); css2(); css3(); css4(); css5(); css6(); }, rango: rangoActual };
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
