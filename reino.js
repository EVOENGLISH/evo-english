/* ==========================================================================
   EVO ENGLISH — reino.js
   Dos videojuegos con su propia mecánica (no son trivias):
     🏃 ESCAPE MORTAL   — corres por un castillo: saltas, te deslizas, esquivas
                          trampas y eliges PUERTAS con la respuesta correcta.
     🏰 DEFENSA DEL REINO — oleadas de monstruos; cada hechizo se activa
                          resolviendo un reto de inglés distinto.
   Usan el nivel del alumno, el banco de palabras de las batallas, y guardan
   récords y monedas en el servidor (rpc juego_fin_s).
   Se abren desde el lobby de Batalla: EvoReino.abrir("escape" | "defensa")
   ========================================================================== */
(function () {
 "use strict";
 function el(id) { return document.getElementById(id); }
 function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
 function mezclar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
 function azar(a) { return a[Math.floor(Math.random() * a.length)]; }
 function rnd(a, b) { return a + Math.random() * (b - a); }
 function usr() { var u = window.USUARIO_ACTUAL; return (u && u.rol === "alumno" && u.usuario) ? u.usuario : null; }
 function repo() { return window.StudentRepository; }
 function nivelIdx() { var n = ["A1", "A2", "B1", "B2", "C1", "C2"], l = "A1"; try { if (typeof activeLevel === "function") l = activeLevel(); } catch (_) {} return Math.max(0, Math.min(4, n.indexOf(l))); }
 function nivelNombre() { try { return typeof activeLevel === "function" ? activeLevel() : "A1"; } catch (_) { return "A1"; } }
 function suena() { try { return typeof window.soundHabilitado === "function" ? window.soundHabilitado() : true; } catch (_) { return true; } }
 function tono(f, d, v) { try { if (suena() && typeof window.sfxTone === "function") window.sfxTone(f, d, v); } catch (_) {} }
 function vibra(p) { try { if (window.evoHaptic) window.evoHaptic(p); else if (navigator.vibrate) navigator.vibrate(p); } catch (_) {} }
 var REDUCIDO = false; try { REDUCIDO = window.matchMedia("(prefers-reduced-motion:reduce)").matches; } catch (_) {}
 function stats() { var t = window.EvoTesoro && EvoTesoro.estado ? EvoTesoro.estado() : null; return (t && t.stats) || {}; }
 function rec(modo) { var s = stats(); return modo === "escape" ? (s.esc_rec | 0) : (s.def_rec | 0); }

 /* ---------------------------------------------------------------------
    BANCOS DE EJERCICIOS (por nivel: A1, A2, B1, B2, C1)
    --------------------------------------------------------------------- */
 var FRASES = [
  ["I like pizza|Me gusta la pizza", "She is my sister|Ella es mi hermana", "We live in Mexico|Vivimos en México", "He has a red car|Él tiene un coche rojo", "They play soccer on Sunday|Juegan fútbol el domingo", "I am happy today|Estoy feliz hoy", "The cat is on the table|El gato está sobre la mesa", "My mother cooks dinner|Mi mamá cocina la cena", "I drink water every day|Tomo agua todos los días", "The book is very good|El libro es muy bueno", "We are students|Somos estudiantes", "Do you speak English|Hablas inglés"],
  ["I went to the market yesterday|Fui al mercado ayer", "She is going to study tonight|Ella va a estudiar esta noche", "My brother can swim very well|Mi hermano sabe nadar muy bien", "Where did you buy that jacket|Dónde compraste esa chamarra", "It was raining when I arrived|Estaba lloviendo cuando llegué", "He does not like spicy food|No le gusta la comida picante", "There are many people in the park|Hay mucha gente en el parque", "I will call you tomorrow|Te llamaré mañana", "They were watching a movie|Estaban viendo una película", "How much does this ticket cost|Cuánto cuesta este boleto", "You should drink more water|Deberías tomar más agua", "We have a test next week|Tenemos un examen la próxima semana"],
  ["If I had more time I would travel more|Si tuviera más tiempo viajaría más", "She has been working here since 2020|Ella ha trabajado aquí desde 2020", "I am used to waking up early|Estoy acostumbrado a despertarme temprano", "The report must be finished by Friday|El informe debe estar terminado el viernes", "He told me that he was tired|Me dijo que estaba cansado", "Although it was late we kept talking|Aunque era tarde seguimos hablando", "I wish I could speak French|Ojalá pudiera hablar francés", "They decided to move to another city|Decidieron mudarse a otra ciudad", "The movie we saw was amazing|La película que vimos fue increíble", "You do not have to pay for parking|No tienes que pagar el estacionamiento", "She asked me where I lived|Me preguntó dónde vivía", "I have never been to Canada|Nunca he estado en Canadá"],
  ["Had I known earlier I would have helped you|Si lo hubiera sabido antes te habría ayudado", "The project is expected to be completed next month|Se espera que el proyecto termine el próximo mes", "He denied having taken the money|Negó haber tomado el dinero", "Not only did she win but she also broke the record|No solo ganó sino que rompió el récord", "I would rather you did not mention it|Preferiría que no lo mencionaras", "Despite the heavy traffic we arrived on time|A pesar del tráfico pesado llegamos a tiempo", "They have been negotiating for months without success|Han negociado por meses sin éxito", "The more you practice the better you get|Mientras más practicas mejor te vuelves", "She suggested that we leave early|Sugirió que nos fuéramos temprano", "It is worth considering all the options|Vale la pena considerar todas las opciones", "By the time we arrived the show had started|Cuando llegamos el show ya había empezado", "He managed to solve the problem on his own|Logró resolver el problema por sí solo"],
  ["Rarely have I seen such dedication|Rara vez he visto tanta dedicación", "The committee insisted that the rules be followed|El comité insistió en que se siguieran las reglas", "Were it not for your help we would have failed|De no ser por tu ayuda habríamos fracasado", "She is said to have invented the device|Se dice que ella inventó el dispositivo", "No sooner had we left than it started to rain|Apenas salimos empezó a llover", "The findings call into question previous assumptions|Los hallazgos ponen en duda supuestos previos"]
 ];
 /* completar oración: [frase con ___, correcta, [incorrectas], por qué] */
 var FILL = [
  [["She ___ a student.", "is", ["am", "are", "be"], "Con she/he/it se usa is."], ["I ___ pizza.", "like", ["likes", "liking", "to likes"], "Con I el verbo no lleva s."], ["They ___ in Chiapas.", "live", ["lives", "living", "lived"], "They + verbo sin s."], ["We ___ happy today.", "are", ["is", "am", "be"], "Con we se usa are."], ["He ___ a dog.", "has", ["have", "having", "haves"], "Con he/she/it se usa has."], ["___ you like coffee?", "Do", ["Does", "Are", "Is"], "Con you en preguntas se usa Do."], ["This is ___ apple.", "an", ["a", "the", "some"], "Antes de sonido de vocal se usa an."], ["My sister ___ English.", "speaks", ["speak", "speaking", "speaked"], "Con she se agrega s al verbo."]],
  [["I ___ to the park yesterday.", "went", ["go", "goes", "going"], "Ayer = pasado: went."], ["She ___ TV when I called.", "was watching", ["watched", "is watching", "watches"], "Acción en progreso en el pasado: was watching."], ["There ___ two cats in the garden.", "are", ["is", "be", "was"], "Plural en presente: there are."], ["We ___ going to travel next week.", "are", ["is", "am", "were"], "Con we: are going to."], ["He ___ eat meat.", "does not", ["do not", "is not", "not"], "Con he se usa does not."], ["I have ___ my homework.", "finished", ["finish", "finishing", "finishes"], "Have + participio."], ["You ___ wear a helmet.", "should", ["shoulds", "to", "are"], "should va con el verbo sin to."], ["How ___ apples do you want?", "many", ["much", "lot", "few"], "Con plurales contables: how many."]],
  [["If I ___ rich, I would buy a house.", "were", ["am", "will be", "be"], "Condicional irreal: if + pasado (were)."], ["She has lived here ___ 2019.", "since", ["for", "from", "during"], "since + fecha de inicio."], ["I am used to ___ up early.", "getting", ["get", "got", "gets"], "used to + verbo con -ing."], ["The cake ___ by my mom.", "was made", ["made", "was make", "is making"], "Pasiva: was + participio."], ["He said he ___ tired.", "was", ["is", "be", "will be"], "Estilo indirecto: se retrocede el tiempo."], ["You do not ___ to pay.", "have", ["has", "having", "had"], "do not have to = no tienes que."], ["The man ___ lives next door is a doctor.", "who", ["which", "whom", "whose"], "who para personas."], ["I wish I ___ more time.", "had", ["have", "has", "will have"], "wish + pasado."]],
  [["Had I known, I ___ helped you.", "would have", ["will have", "would", "had"], "Tercer condicional invertido: would have + participio."], ["He denied ___ the money.", "taking", ["to take", "take", "took"], "deny + verbo con -ing."], ["She suggested that we ___ early.", "leave", ["leaves", "left", "leaving"], "suggest that + verbo base."], ["By then, they ___ already left.", "had", ["have", "has", "were"], "Pasado perfecto: had + participio."], ["Not only ___ she win, but she broke the record.", "did", ["does", "was", "had"], "Inversión después de not only: did she win."], ["I would rather you ___ say anything.", "did not", ["do not", "would not", "have not"], "would rather + sujeto + pasado."], ["It is worth ___ about.", "thinking", ["to think", "think", "thought"], "worth + verbo con -ing."], ["The report is expected ___ next week.", "to be finished", ["be finished", "finishing", "finished be"], "be expected to + infinitivo."]],
  [["Rarely ___ I seen such effort.", "have", ["did", "had", "am"], "Inversión con adverbios negativos."], ["Were it not ___ your help, we would fail.", "for", ["to", "of", "by"], "were it not for = de no ser por."], ["She is said ___ invented it.", "to have", ["have", "to has", "for"], "is said to have + participio."], ["No sooner ___ we left than it rained.", "had", ["did", "have", "were"], "no sooner + had + participio."], ["The data ___ into question the theory.", "call", ["calls to", "calling", "called to"], "call into question = poner en duda."]]
 ];
 /* verbos irregulares: base|pasado|participio (nivel mínimo 0..4) */
 var VERBOS = [
  ["go|went|gone", 0], ["eat|ate|eaten", 0], ["see|saw|seen", 0], ["have|had|had", 0], ["make|made|made", 0], ["come|came|come", 0], ["take|took|taken", 0], ["buy|bought|bought", 0], ["drink|drank|drunk", 0], ["write|wrote|written", 0],
  ["give|gave|given", 1], ["know|knew|known", 1], ["run|ran|run", 1], ["speak|spoke|spoken", 1], ["swim|swam|swum", 1], ["begin|began|begun", 1], ["break|broke|broken", 1], ["drive|drove|driven", 1], ["fly|flew|flown", 1], ["leave|left|left", 1], ["meet|met|met", 1], ["sing|sang|sung", 1], ["sleep|slept|slept", 1], ["tell|told|told", 1],
  ["choose|chose|chosen", 2], ["forget|forgot|forgotten", 2], ["fall|fell|fallen", 2], ["wear|wore|worn", 2], ["teach|taught|taught", 2], ["think|thought|thought", 2], ["bring|brought|brought", 2], ["catch|caught|caught", 2], ["build|built|built", 2], ["find|found|found", 2],
  ["hide|hid|hidden", 3], ["steal|stole|stolen", 3], ["shake|shook|shaken", 3], ["seek|sought|sought", 3], ["lead|led|led", 3], ["bite|bit|bitten", 3], ["throw|threw|thrown", 3], ["swear|swore|sworn", 4], ["bear|bore|borne", 4], ["undertake|undertook|undertaken", 4]
 ].map(function (v) { var a = v[0].split("|"); return { b: a[0], p: a[1], pp: a[2], n: v[1] }; });

 /* motor: crea ejercicios variados según el nivel del alumno */
 function Motor() {
  var li = nivelIdx(), banco = [], usadasF = {}, usadasV = {};
  function rellena() { try { banco = banco.concat(window.EvoBatalla && EvoBatalla.bancoNivel ? EvoBatalla.bancoNivel(undefined, 36) : []); } catch (_) {} if (banco.length < 6) banco = banco.concat(reservaBanco()); banco = mezclar(banco); }
  function reservaBanco() { var w = [["house", "casa"], ["water", "agua"], ["dog", "perro"], ["book", "libro"], ["sun", "sol"], ["friend", "amigo"], ["green", "verde"], ["table", "mesa"], ["night", "noche"], ["apple", "manzana"]], out = []; w.forEach(function (p, i) { var ops = mezclar([p[1]].concat(w.filter(function (x) { return x !== p; }).slice(0, 3).map(function (x) { return x[1]; }))); out.push({ q: p[0], sub: "¿Qué significa?", lang: "en", ops: ops, ok: ops.indexOf(p[1]), why: p[0] + " = " + p[1] }); }); return out; }
  function fijaOps(ej, n) { /* recorta a n opciones conservando la correcta */
   if (ej.ops.length <= n) return ej;
   var bien = ej.ops[ej.ok], otras = mezclar(ej.ops.filter(function (o, i) { return i !== ej.ok; })).slice(0, n - 1), ops = mezclar([bien].concat(otras));
   return { tipo: ej.tipo, q: ej.q, sub: ej.sub, lang: ej.lang, ops: ops, ok: ops.indexOf(bien), why: ej.why };
  }
  function traduccion(n) { if (banco.length < 2) rellena(); var b = banco.pop(); var ej = { tipo: "op", q: b.q, sub: b.sub, lang: b.lang, ops: b.ops, ok: b.ok, why: b.why }; return fijaOps(ej, n); }
  function palabra(n) { /* completar la palabra: falta una letra */
   if (banco.length < 2) rellena();
   for (var k = 0; k < 12; k++) {
    var b = banco.pop(), bien = b.ops[b.ok], es = b.lang === "en" ? bien : b.q, en = b.lang === "en" ? b.q : bien;
    en = String(en).toLowerCase();
    if (!/^[a-z]{4,10}$/.test(en)) continue;
    var pos = 1 + Math.floor(Math.random() * (en.length - 1)), letra = en.charAt(pos), abc = "abcdefghilmnoprstuvy".split(""), ops = [letra];
    mezclar(abc).forEach(function (l) { if (ops.length < n && ops.indexOf(l) < 0) ops.push(l); });
    ops = mezclar(ops);
    return { tipo: "letras", q: en.slice(0, pos) + "_" + en.slice(pos + 1), sub: "Falta una letra · " + (b.lang === "en" ? b.ops[b.ok] : b.q), lang: "en", ops: ops, ok: ops.indexOf(letra), why: en + " = " + (b.lang === "en" ? b.ops[b.ok] : b.q) };
   }
   return traduccion(n);
  }
  function verbo(n) {
   var lista = VERBOS.filter(function (v) { return v.n <= li; }), v = azar(lista), part = li >= 2 && Math.random() < 0.45, bien = part ? v.pp : v.p;
   var ops = [bien];
   mezclar(lista.concat(VERBOS)).forEach(function (o) { var f = part ? o.pp : o.p; if (ops.length < n && ops.indexOf(f) < 0 && o.b !== v.b) ops.push(f); });
   ops = mezclar(ops);
   return { tipo: "op", q: v.b, sub: part ? "Participio (I have ___)" : "Pasado simple", lang: "en", ops: ops, ok: ops.indexOf(bien), why: v.b + " → " + v.p + " → " + v.pp };
  }
  function oracion(n) {
   var lista = FILL[Math.min(li, FILL.length - 1)], f = azar(lista), ops = mezclar([f[1]].concat(mezclar(f[2]).slice(0, n - 1)));
   return { tipo: "op", q: f[0], sub: "Completa la oración", lang: "en", ops: ops, ok: ops.indexOf(f[1]), why: f[0].replace("___", f[1]) + " — " + f[3] };
  }
  function orden() {
   var lista = FRASES[Math.min(li, FRASES.length - 1)], par = azar(lista).split("|"), en = par[0], toks = en.split(" ");
   var pool = FRASES[Math.min(li, FRASES.length - 1)];
   for (var g = 0; g < 6 && toks.length > 9 && li < 3; g++) par = azar(pool).split("|"), en = par[0], toks = en.split(" ");
   return { tipo: "orden", es: par[1], sol: toks, tokens: mezclar(toks.map(function (t, i) { return { t: t, i: i }; })), why: en };
  }
  return {
   /* tipo: "tr" traducción · "pal" completar palabra · "ver" verbo · "ora" completar oración · "ord" ordenar */
   nuevo: function (tipo, n) { n = n || 3; return tipo === "pal" ? palabra(n) : tipo === "ver" ? verbo(n) : tipo === "ora" ? oracion(n) : tipo === "ord" ? orden() : traduccion(n); },
   cualquiera: function (n) { return this.nuevo(azar(["tr", "tr", "pal", "ver", "ora"]), n); }
  };
 }
 function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9' ]/g, "").replace(/\s+/g, " ").trim(); }

 /* Pinta un ejercicio dentro de "cont". Llama a alFin(bien, ej) cuando se resuelve. */
 function pintaEj(cont, ej, alFin) {
  var hecho = false;
  function fin(bien) { if (hecho) return; hecho = true; alFin(bien, ej); }
  if (ej.tipo === "orden") {
   var usados = [], sel = [];
   cont.innerHTML = '<div class="rk-ej"><small>Ordena la oración en inglés</small><b class="rk-es">' + esc(ej.es) + '</b><div class="rk-slots" id="rk-slots" aria-live="polite"></div><div class="rk-chips" id="rk-chips"></div></div>';
   var slots = el("rk-slots"), chips = el("rk-chips");
   function pinta() {
    slots.innerHTML = sel.map(function (c, k) { return '<button type="button" class="rk-chip on" data-s="' + k + '">' + esc(c.t) + '</button>'; }).join("") || '<span class="rk-ph">Toca las palabras en orden…</span>';
    chips.innerHTML = ej.tokens.map(function (c) { return usados.indexOf(c.i) > -1 ? '<span class="rk-chip vacia">' + esc(c.t) + '</span>' : '<button type="button" class="rk-chip" data-c="' + c.i + '">' + esc(c.t) + '</button>'; }).join("");
   }
   pinta();
   cont.onclick = function (e) {
    if (hecho) return;
    var b = e.target.closest("[data-c]"), s = e.target.closest("[data-s]");
    if (b) { var i = +b.getAttribute("data-c"); usados.push(i); sel.push(ej.tokens.filter(function (x) { return x.i === i; })[0]); tono([660], 0.05, 0.05); }
    else if (s) { var k = +s.getAttribute("data-s"); usados.splice(usados.indexOf(sel[k].i), 1); sel.splice(k, 1); }
    pinta();
    if (sel.length === ej.tokens.length) { var bien = norm(sel.map(function (c) { return c.t; }).join(" ")) === norm(ej.sol.join(" ")); setTimeout(function () { fin(bien); }, 250); }
   };
   return;
  }
  cont.innerHTML = '<div class="rk-ej"><small>' + esc(ej.sub || "") + '</small><b class="rk-q" lang="' + (ej.lang || "es") + '">' + esc(ej.q) + '</b><div class="rk-ops n' + ej.ops.length + '">' + ej.ops.map(function (o, k) { return '<button type="button" class="rk-op c' + k + '" data-k="' + k + '">' + esc(o) + '</button>'; }).join("") + '</div></div>';
  cont.onclick = function (e) {
   if (hecho) return; var b = e.target.closest("[data-k]"); if (!b) return;
   var k = +b.getAttribute("data-k"); [].forEach.call(cont.querySelectorAll(".rk-op"), function (x, n) { x.disabled = true; if (n === ej.ok) x.classList.add("bien"); else if (n === k) x.classList.add("mal"); });
   setTimeout(function () { fin(k === ej.ok); }, 350);
  };
 }
 function textoRespuesta(ej) { return ej.tipo === "orden" ? ej.why : ej.why; }

 /* ---------------------------------------------------------------------
    EXTRAS COMUNES: recompensa, XP, cola sin conexión
    --------------------------------------------------------------------- */
 function colaClave() { return "evoJg:" + (usr() || ""); }
 function guardaCola(x) { try { var c = JSON.parse(localStorage.getItem(colaClave()) || "[]"); c.push(x); localStorage.setItem(colaClave(), JSON.stringify(c.slice(-10))); } catch (_) {} }
 function vaciaCola() {
  var u = usr(), R = repo(); if (!u || !R || !R.juegoFin) return;
  var c = []; try { c = JSON.parse(localStorage.getItem(colaClave()) || "[]"); } catch (_) {}
  if (!c.length) return; try { localStorage.removeItem(colaClave()); } catch (_) {}
  c.forEach(function (x) { R.juegoFin(u, x.clave, x.modo, x.datos).then(function (d) { if (!d) guardaCola(x); }).catch(function () { guardaCola(x); }); });
 }
 function reportar(modo, datos) {
  var u = usr(), R = repo(), clave = modo + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  if (!u || !R || !R.juegoFin) return Promise.resolve(null);
  return R.juegoFin(u, clave, modo, datos).then(function (d) {
   if (!d) { guardaCola({ clave: clave, modo: modo, datos: datos }); return null; }
   if (d.ok && window.EvoTesoro) { try { EvoTesoro.refrescar(); } catch (_) {} }
   return d;
  }).catch(function () { guardaCola({ clave: clave, modo: modo, datos: datos }); return null; });
 }
 function darXP(n) {
  try {
   var hoy = typeof todayStr === "function" ? todayStr() : "", j = PROG.juegosRk = PROG.juegosRk || { dia: "", hoy: 0 };
   if (j.dia !== hoy) { j.dia = hoy; j.hoy = 0; }
   if (j.hoy >= 5 || n <= 0) return 0; j.hoy++;
   if (typeof addXP === "function") addXP(n); else if (typeof savep === "function") savep();
   return n;
  } catch (_) { return 0; }
 }

 /* ---------------------------------------------------------------------
    ESTILOS
    --------------------------------------------------------------------- */
 function css() {
  if (el("rk-css")) return;
  var st = document.createElement("style"); st.id = "rk-css";
  st.textContent = [
   ".rk-ov{position:fixed;inset:0;z-index:9300;background:#0c0620;display:flex;justify-content:center;font-family:'DM Sans',system-ui,sans-serif;color:#fff;-webkit-user-select:none;user-select:none;touch-action:none}",
   ".rk-wrap{position:relative;width:100%;max-width:520px;height:100%;display:flex;flex-direction:column;overflow:hidden;background:#150a33}",
   ".rk-cv{display:block;width:100%;flex:1 1 auto;min-height:0;touch-action:none}",
   ".rk-hud{position:absolute;top:0;left:0;right:0;z-index:5;display:flex;align-items:center;gap:8px;padding:max(8px,env(safe-area-inset-top)) 10px 6px;background:linear-gradient(180deg,rgba(12,6,32,.85),rgba(12,6,32,0));pointer-events:none}",
   ".rk-hud .chip{background:rgba(12,6,32,.7);border:1px solid rgba(251,191,36,.45);border-radius:99px;padding:5px 10px;font:800 14px 'DM Sans',system-ui,sans-serif;white-space:nowrap}",
   ".rk-hud .esp{flex:1}.rk-hud button{pointer-events:auto;background:rgba(12,6,32,.75);border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:99px;width:40px;height:40px;font-size:18px;cursor:pointer}",
   ".rk-banner{position:absolute;left:10px;right:10px;top:58px;z-index:6;background:rgba(21,10,51,.92);border:2px solid #FBBF24;border-radius:18px;padding:8px 12px;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.5);pointer-events:none}",
   ".rk-banner small{display:block;font-size:12px;color:#D8C8FF}.rk-banner b{display:block;font:800 22px 'Space Grotesk',Arial,sans-serif;color:#fff}",
   ".rk-banner .opc{display:flex;gap:6px;justify-content:center;margin-top:6px;flex-wrap:wrap}.rk-banner .opc span{background:rgba(124,58,237,.6);border-radius:10px;padding:4px 8px;font-weight:800;font-size:14px}",
   ".rk-banner.mal{border-color:#F87171}.rk-banner.bien{border-color:#4ADE80}",
   ".rk-ctl{position:absolute;left:0;right:0;bottom:0;z-index:5;display:flex;justify-content:space-between;padding:10px 14px max(14px,env(safe-area-inset-bottom));pointer-events:none}",
   ".rk-ctl button{pointer-events:auto;width:88px;height:88px;border-radius:50%;border:3px solid #FBBF24;background:rgba(124,58,237,.75);color:#fff;font:900 34px 'DM Sans',system-ui,sans-serif;cursor:pointer;box-shadow:0 5px 0 rgba(0,0,0,.4)}.rk-ctl button:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.4)}",
   ".rk-card{position:absolute;inset:0;z-index:20;background:rgba(12,6,32,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px;text-align:center;overflow:auto}",
   ".rk-card h2{margin:0;font:900 30px 'Space Grotesk',Arial,sans-serif;display:block;color:#FBBF24;text-shadow:0 3px 0 #5B21B6}.rk-card p{margin:0;max-width:340px;line-height:1.45;color:#E9DDFF}",
   ".rk-card ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;max-width:340px;text-align:left;font-size:15px}.rk-card li{background:rgba(255,255,255,.08);border-radius:12px;padding:8px 12px}",
   ".rk-btn{background:linear-gradient(180deg,#FBBF24,#F59E0B);color:#3B1A00;border:0;border-radius:99px;padding:13px 26px;font:900 17px 'DM Sans',system-ui,sans-serif;cursor:pointer;min-height:48px;box-shadow:0 5px 0 #B45309}.rk-btn.sec{background:rgba(255,255,255,.14);color:#fff;box-shadow:none}",
   ".rk-stat{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;width:min(340px,100%)}.rk-stat div{background:rgba(255,255,255,.09);border-radius:14px;padding:8px}.rk-stat b{display:block;font:900 22px 'Space Grotesk',Arial,sans-serif}.rk-stat small{opacity:.8}",
   ".rk-nuevo{color:#4ADE80;font-weight:900;font-size:18px}",
   /* panel de retos */
   ".rk-panel{flex:0 0 auto;background:linear-gradient(180deg,#2a1260,#1a0b3e);border-top:3px solid #FBBF24;padding:10px 10px max(12px,env(safe-area-inset-bottom));min-height:214px;max-height:46%;overflow:auto;touch-action:manipulation}",
   ".rk-ej{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}.rk-ej small{color:#D8C8FF;font-size:13px}.rk-q{font:900 26px 'Space Grotesk',Arial,sans-serif;display:block}.rk-es{font:800 19px 'DM Sans',system-ui,sans-serif;display:block}",
   ".rk-ops{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}.rk-ops.n3{grid-template-columns:1fr}.rk-op{border:0;border-radius:14px;padding:12px 8px;color:#fff;font:800 17px 'DM Sans',system-ui,sans-serif;cursor:pointer;min-height:48px;box-shadow:0 4px 0 rgba(0,0,0,.35)}",
   ".rk-op.c0{background:#2563EB}.rk-op.c1{background:#16A34A}.rk-op.c2{background:#D97706}.rk-op.c3{background:#DB2777}.rk-op.bien{outline:4px solid #fff}.rk-op.mal{opacity:.45}.rk-op:disabled{cursor:default}",
   ".rk-slots{min-height:50px;width:100%;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;background:rgba(0,0,0,.3);border-radius:14px;padding:6px;border:2px dashed rgba(251,191,36,.5)}.rk-ph{opacity:.6;font-size:14px}",
   ".rk-chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;width:100%}.rk-chip{border:0;border-radius:12px;padding:10px 12px;background:#F5F3FF;color:#2e1065;font:800 16px 'DM Sans',system-ui,sans-serif;cursor:pointer;min-height:44px;box-shadow:0 3px 0 #a78bfa}.rk-chip.on{background:#FBBF24;color:#3B1A00;box-shadow:0 3px 0 #B45309}.rk-chip.vacia{opacity:.2;box-shadow:none}",
   ".rk-spells{display:grid;grid-template-columns:repeat(auto-fit,minmax(62px,1fr));gap:6px}.rk-sp{position:relative;border:2px solid rgba(251,191,36,.6);border-radius:14px;background:rgba(124,58,237,.55);color:#fff;padding:6px 2px;font:800 12px 'DM Sans',system-ui,sans-serif;cursor:pointer;min-height:68px;overflow:hidden}",
   ".rk-sp span{display:block;font-size:26px;line-height:1.1}.rk-sp.cd{opacity:.55;cursor:default}.rk-sp.lock{opacity:.4;border-style:dashed}.rk-sp i{position:absolute;left:0;bottom:0;height:5px;background:#FBBF24}.rk-sp.listo{box-shadow:0 0 0 2px #fff,0 0 14px #FBBF24}",
   ".rk-ic{display:block;margin:0 auto 2px;font-style:normal}",
   ".rk-msg{text-align:center;font-weight:800;font-size:15px;padding:6px 4px}.rk-msg small{display:block;font-weight:600;color:#E9DDFF}",
   ".rk-shop{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rk-up{border:2px solid rgba(251,191,36,.6);border-radius:14px;background:rgba(124,58,237,.5);color:#fff;padding:8px;text-align:center;font:700 13px 'DM Sans',system-ui,sans-serif;cursor:pointer;min-height:84px}.rk-up b{display:block;font-size:15px}.rk-up:disabled{opacity:.45}",
   "@media (prefers-reduced-motion:reduce){.rk-ctl button:active{transform:none}}"
  ].join("");
  document.head.appendChild(st);
 }
 function overlay(titulo) {
  css(); cerrar();
  var o = document.createElement("div"); o.id = "rk-ov"; o.className = "rk-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", titulo);
  o.innerHTML = '<div class="rk-wrap" id="rk-wrap"></div>';
  document.body.appendChild(o); document.body.style.overflow = "hidden";
  return el("rk-wrap");
 }
 var ACTIVO = null; /* { parar: fn } */
 function cerrar() {
  if (ACTIVO && ACTIVO.parar) { try { ACTIVO.parar(); } catch (_) {} } ACTIVO = null;
  var o = el("rk-ov"); if (o) o.parentNode.removeChild(o); document.body.style.overflow = "";
 }
 function tarjetaFin(wrap, o) {
  var d = document.createElement("div"); d.className = "rk-card"; d.id = "rk-fin";
  d.innerHTML = '<h2>' + o.titulo + '</h2><p>' + o.sub + '</p><div class="rk-stat">' + o.stats.map(function (s) { return '<div><b>' + s[1] + '</b><small>' + s[0] + '</small></div>'; }).join("") + '</div><div id="rk-prem" class="rk-nuevo" aria-live="polite">Guardando…</div>' + o.botones;
  wrap.appendChild(d); return d;
 }
 function premioTexto(d, xp, modo) {
  if (!d) return "Sin conexión: tu récord se guardará cuando vuelvas a entrar.";
  if (d.ok === false) return "";
  var t = [];
  if (d.record_nuevo) t.push("🏆 ¡NUEVO RÉCORD!");
  if (d.monedas > 0) t.push("🪙 +" + d.monedas + " monedas"); else if (d.limite) t.push("Hoy ya ganaste el máximo de monedas por jugar. ¡Vuelve mañana!");
  if (xp > 0) t.push("⭐ +" + xp + " XP");
  return t.join(" · ") || "¡Buena partida!";
 }
 function nombreGuia() { var u = ""; try { u = String(window.USUARIO_ACTUAL && window.USUARIO_ACTUAL.usuario || "").toLowerCase(); } catch (_) {} var g = ""; try { g = localStorage.getItem("evoGuia:" + u) || ""; } catch (_) {} return /leva/i.test(g) ? "leva" : "levo"; }
 var IMGS = {};
 function img(src) { if (!IMGS[src]) { var i = new Image(); i.src = src; IMGS[src] = i; } return IMGS[src]; }
  /* ===== atlas de imágenes (reino.webp): si no carga, los juegos se dibujan con código ===== */
 var AT_R = {"castillo3":[0,0,149,210],"castillo1":[151,0,149,206],"castillo2":[302,0,156,205],"levo_run4":[460,0,178,149],"levo_run3":[640,0,180,148],"leva_win":[822,0,110,147],"dragon":[934,0,271,146],"leva_jump":[1207,0,164,146],"leva_run1":[0,212,163,146],"leva_run4":[165,212,170,146],"levo_run1":[337,212,181,146],"levo_run2":[520,212,180,146],"levo_win":[702,212,119,146],"leva_run3":[823,212,172,145],"c_bosque":[0,360,425,142],"c_atardecer":[427,360,421,140],"c_volcan":[850,360,474,140],"leva_run2":[0,504,170,137],"ogro_a":[172,504,168,137],"ogro_b":[342,504,138,136],"f_torre":[482,504,206,110],"levo_jump":[690,504,169,109],"f_patio":[861,504,206,107],"f_fragua":[1069,504,195,106],"f_mazmorra":[0,643,196,106],"leva_slide":[198,643,177,89],"rayo":[377,643,35,83],"meteoro":[414,643,94,81],"esq_a":[510,643,71,79],"explo":[583,643,84,79],"aura":[669,643,86,78],"levo_slide":[757,643,178,78],"zom_a":[937,643,44,78],"zom_b":[983,643,47,78],"esq_b":[1032,643,65,77],"puerta":[1099,643,76,77],"escudo":[1177,643,66,75],"gema":[1245,643,64,74],"hacha":[0,751,112,74],"gob_a":[114,751,57,73],"gob_b":[173,751,64,73],"hielo":[239,751,76,72],"chispa":[317,751,75,70],"cura":[394,751,77,70],"pinchos":[473,751,97,66],"ic_arco":[572,751,64,62],"ic_cura":[638,751,65,62],"ic_meteoro":[705,751,63,62],"moneda1":[770,751,62,61],"moneda2":[834,751,57,61],"muro":[893,751,93,61],"ara_b":[988,751,94,60],"bola":[1084,751,111,60],"corazon":[1197,751,70,60],"slime_b":[1269,751,81,59],"ic_baston":[0,827,64,58],"ic_muro":[66,827,65,58],"ic_reloj":[133,827,64,58],"leva_hurt":[199,827,215,55],"slime_a":[416,827,85,55],"ara_a":[503,827,86,53],"ic_fuego":[591,827,65,53],"ic_hielo":[658,827,64,53],"ic_rayo":[724,827,64,53],"murc_a":[790,827,119,49],"levo_hurt":[911,827,226,48],"moneda3":[1139,827,58,47],"mur2_a":[1199,827,88,43],"suelo_hielo":[0,887,196,43],"suelo_lava":[198,887,196,43],"mur2_b":[396,887,87,42],"suelo_mazmorra":[485,887,196,41],"murc_b":[683,887,89,39],"suelo_patio":[774,887,196,39]}, AT_W = 1400, AT_H = 932;
 function atOk() { var a = img("reino.webp"); return !!(a.complete && a.naturalWidth > 0); }
 function spr(cx, n, x, y, h, o) {
  var r = AT_R[n]; if (!r || !atOk()) return false; o = o || {};
  var w = o.w || h * r[2] / r[3], hh = o.w ? o.w * r[3] / r[2] : h;
  cx.save(); cx.translate(x, y); if (o.rot) cx.rotate(o.rot); if (o.flip) cx.scale(-1, 1); if (o.alpha != null) cx.globalAlpha = o.alpha;
  cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high";
  cx.drawImage(img("reino.webp"), r[0], r[1], r[2], r[3], -w / 2, o.cen ? -hh / 2 : -hh, w, hh); cx.restore(); return true;
 }
 function ico(n, px) { var r = AT_R[n]; if (!r) return ""; var k = px / Math.max(r[2], r[3]); return '<em class="rk-ic" style="width:' + Math.round(r[2] * k) + 'px;height:' + Math.round(r[3] * k) + 'px;background:url(reino.webp) -' + (r[0] * k).toFixed(1) + 'px -' + (r[1] * k).toFixed(1) + 'px/' + (AT_W * k).toFixed(1) + 'px ' + (AT_H * k).toFixed(1) + 'px no-repeat"></em>'; }
 var FONDO_ESC = ["f_patio", "f_mazmorra", "f_fragua", "f_torre"], FONDO_DEF = ["c_atardecer", "c_bosque", "c_volcan", "f_torre"], SUELO_ESC = ["suelo_patio", "suelo_mazmorra", "suelo_lava", "suelo_hielo"];
 function pintaFondo(cx, z, W, H, gyPx, off, modo, alpha) {
  if (!atOk()) return false; var r = AT_R[(modo === "def" ? FONDO_DEF : FONDO_ESC)[z]]; if (!r) return false;
  var th = modo === "def" ? H : gyPx * 1.0, k = th / r[3], iw = r[2] * k, y0 = modo === "def" ? 0 : gyPx * 1.03 - th, P = iw * 2, o = off % P, a = img("reino.webp"); if (o < 0) o += P;
  cx.save(); cx.globalAlpha = alpha == null ? 1 : alpha; cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high";
  for (var i = 0; i * iw - o < W; i++) { var xx = i * iw - o; if (xx + iw <= 0) continue; if (i % 2) { cx.save(); cx.translate(xx + iw + 1, 0); cx.scale(-1, 1); cx.drawImage(a, r[0], r[1], r[2], r[3], 0, y0, iw + 1, th); cx.restore(); } else cx.drawImage(a, r[0], r[1], r[2], r[3], xx, y0, iw + 1, th); }
  cx.restore(); return true;
 }
 function pintaSuelo(cx, z, W, H, gyp, off, S, color) {
  var r = AT_R[SUELO_ESC[z]]; if (!r || !atOk()) return false;
  cx.fillStyle = color; cx.fillRect(0, gyp, W, H - gyp);
  var th = 60 * S, iw = r[2] * th / r[3], P = iw * 2, o = off % P, a = img("reino.webp"); if (o < 0) o += P;
  cx.save(); cx.imageSmoothingEnabled = true;
  for (var i = 0; i * iw - o < W; i++) { var xx = i * iw - o; if (xx + iw <= 0) continue; if (i % 2) { cx.save(); cx.translate(xx + iw + 1, 0); cx.scale(-1, 1); cx.drawImage(a, r[0], r[1], r[2], r[3], 0, gyp - 6 * S, iw + 1, th); cx.restore(); } else cx.drawImage(a, r[0], r[1], r[2], r[3], xx, gyp - 6 * S, iw + 1, th); }
  cx.restore(); return true;
 }
 function corredorOk() { return atOk(); } /* en Escape todos corren animados (LEVO/LEVA) mientras no haya video por skin */
 /* LEVO y LEVA con video propio: tiras de cuadros (alto 218 px) por guía y pose */
 var VID = {
  levo: { run: ["levo_run.webp", 10, 50, 270, 0, 14], jump: ["levo_jump.webp", 6, 16, 270, 14, 0], slide: ["levo_slide.webp", 5, 14, 340, 12, 0, 1.55] },
  leva: { run: ["leva_run.webp", 10, 30, 270, 0, 18], jump: ["leva_jump.webp", 6, 12, 270, 12, 0], slide: ["leva_slide.webp", 5, 15, 340, 12, 0, 1.55] }
 };
 function precargaVideos() { ["levo", "leva"].forEach(function (g) { ["run", "jump", "slide"].forEach(function (p) { img(VID[g][p][0]); }); }); }
 /* Magos animados (LEVO/LEVA): mago_<guía>.webp, 12 columnas de 140x246 */
 var MAGO = {"levo":{"idle":[0,20,10],"charge":[20,20,16],"cast":[40,19,16],"hurt":[59,15,14],"celebrate":[74,22,14]},"leva":{"idle":[0,20,10],"charge":[20,21,16],"cast":[41,19,16],"hurt":[60,17,14],"celebrate":[77,15,14]}};
 function precargaMagos() { img("mago_levo.webp"); img("mago_leva.webp"); }
 function magoDur(n) { var m = MAGO[nombreGuia() === "leva" ? "leva" : "levo"][n]; return m ? m[1] / m[2] : 1; }
 function dibujaMago(cx, x, y, h, pz) {
  var g = nombreGuia() === "leva" ? "leva" : "levo", m = MAGO[g][pz.n]; if (!m) return false;
  var a = img("mago_" + g + ".webp"); if (!(a.complete && a.naturalWidth > 0)) return false;
  var f = m[2] * pz.t, i = pz.n === "idle" ? Math.floor(f) % m[1] : Math.min(m[1] - 1, Math.floor(f)), k = m[0] + i, w = h * 140 / 246;
  cx.save(); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high"; cx.drawImage(a, (k % 12) * 140, ((k / 12) | 0) * 246, 140, 246, x - w / 2, y - h, w, h); cx.restore(); return true;
 }
 function levoVideo(cx, S, pose, t, vy, desl) {
  var cf = VID[nombreGuia() === "leva" ? "leva" : "levo"][pose]; if (!cf) return false;
  var a = img(cf[0]); if (!(a.complete && a.naturalWidth > 0)) return false;
  var n = cf[2], i;
  if (pose === "run") i = Math.floor(t * cf[5]) % n;
  else if (pose === "jump") i = Math.min(n - 1, Math.floor(Math.max(0, Math.min(0.999, (640 - (vy || 0)) / 1280)) * n));
  else i = Math.min(n - 1, Math.floor(Math.max(0, Math.min(0.999, 1 - (desl || 0) / 0.7)) * n));
  var h = 134 * S * (cf[6] || 1), w = h * cf[3] / 218, c = i % cf[1], r = (i / cf[1]) | 0, dy = cf[4] / 218 * h;
  cx.save(); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high"; cx.drawImage(a, c * cf[3], r * 218, cf[3], 218, -w * 0.5 + (pose === "slide" ? w * 0.14 : 0), -h + dy, w, h); cx.restore(); return true;
 }
 function dibujaCorredor(cx, k, pose, t, vy, desl) {
  if (levoVideo(cx, k * 146 / 124 * 0.93, pose, t, vy, desl)) return true;
  var g = nombreGuia() === "leva" ? "leva_" : "levo_", n = pose === "run" ? g + "run" + (1 + (Math.floor(t * 12) % 4)) : g + pose, r = AT_R[n]; if (!r) return false;
  return spr(cx, n, 0, 0, r[3] * k);
 }
 /* dibuja al héroe (skin equipada de cuerpo completo o la mascota) con base en (x,y) = pies; h = alto en px */
 function dibujaHeroe(cx, x, y, h) {
  var sk = null; try { sk = EvoTesoro.estado().equipado.skin; } catch (_) {}
  if (sk && /^skin_[1-8]$/.test(sk)) {
   var im = img("skins.webp"), k = parseInt(sk.slice(5), 10) - 1;
   if (im.complete && im.naturalWidth) { var w = h * (384 / 576); cx.drawImage(im, (k % 4) * 384, ((k / 4) | 0) * 576, 384, 576, x - w / 2, y - h, w, h); return; }
  }
  var m = img(nombreGuia() === "leva" ? "assets/mascot/leva_success.png" : "assets/mascot/evo_success.png");
  if (m.complete && m.naturalWidth) { var w2 = h * (m.naturalWidth / m.naturalHeight); cx.drawImage(m, x - w2 / 2, y - h, w2, h); }
  else { cx.fillStyle = "#8B5CF6"; cx.fillRect(x - h * 0.2, y - h, h * 0.4, h); }
 }

 /* ----- aquí se agregan los juegos ----- */
 var Juegos = {};
 function abrir(id) {
  vaciaCola();
  if (!usr()) { try { if (typeof toast === "function") toast("Entra con tu cuenta para jugar"); } catch (_) {} return; }
  if (window.EvoTesoro && EvoTesoro.refrescar) { try { EvoTesoro.refrescar(); } catch (_) {} }
  if (Juegos[id]) Juegos[id]();
 }
 function resumen() { return { escape: rec("escape"), defensa: rec("defensa") }; }
 document.addEventListener("keydown", function (e) { if (e.key === "Escape" && el("rk-ov")) { e.preventDefault(); cerrar(); } });
 window.addEventListener("hashchange", function () { if (el("rk-ov")) cerrar(); });
 window.EvoReino = { abrir: abrir, cerrar: cerrar, resumen: resumen, _J: Juegos, _u: { el: el, esc: esc, mezclar: mezclar, azar: azar, rnd: rnd, usr: usr, tono: tono, vibra: vibra, Motor: Motor, pintaEj: pintaEj, overlay: overlay, cerrar: cerrar, tarjetaFin: tarjetaFin, premioTexto: premioTexto, reportar: reportar, darXP: darXP, dibujaHeroe: dibujaHeroe, nivelNombre: nivelNombre, nivelIdx: nivelIdx, rec: rec, setActivo: function (a) { ACTIVO = a; }, reducido: function () { return REDUCIDO; } } };
 /* ===================== 🏃 ESCAPE MORTAL ===================== */
 var UM = 40, EW = 460, PX = 78;
 var ZONAS = [
  { n: "Patio del castillo", d: 0, sky: ["#1b0b3a", "#5b2a86", "#e8a05d"], far: "#2a1450", mid: "#3b1d66", luz: "#fbbf24", suelo: "#4c2a85", lad: "#6d3fb0" },
  { n: "Mazmorra", d: 400, sky: ["#0b0618", "#1a0f33", "#2d1b52"], far: "#150b2b", mid: "#241544", luz: "#fb923c", suelo: "#2a2147", lad: "#3b2f63" },
  { n: "Fragua de lava", d: 900, sky: ["#2a0a0a", "#7f1d1d", "#ea580c"], far: "#3b0f0f", mid: "#561812", luz: "#fde047", suelo: "#4a1d14", lad: "#7c2d12" },
  { n: "Torre helada", d: 1500, sky: ["#0f1b3d", "#3b5b9a", "#cfe3ff"], far: "#1e2f5c", mid: "#35508c", luz: "#e0f2fe", suelo: "#5a77b3", lad: "#86a5dd" }
 ];
 function zonaDe(m) { var z = 0; for (var i = 0; i < ZONAS.length; i++) if (m >= ZONAS[i].d) z = i; return z; }
 /* capas de fondo (se dibujan una vez por tamaño y se desplazan: parallax barato) */
 function capa(z, tipo, w, h, gyPx, S) {
  var c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d"), Z = ZONAS[z], seed = z * 97 + (tipo === "far" ? 7 : 13), i;
  function r() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  if (tipo === "far") {
   var g = x.createLinearGradient(0, 0, 0, gyPx); g.addColorStop(0, Z.sky[0]); g.addColorStop(0.55, Z.sky[1]); g.addColorStop(1, Z.sky[2]); x.fillStyle = g; x.fillRect(0, 0, w, h);
   x.fillStyle = "rgba(255,255,255,.75)"; for (i = 0; i < 46; i++) x.fillRect(r() * w, r() * gyPx * 0.6, 1.6, 1.6);
   var mx = w * (0.25 + 0.4 * r()), my = gyPx * 0.22; x.fillStyle = z === 2 ? "rgba(253,186,116,.9)" : "rgba(255,248,220,.92)"; x.beginPath(); x.arc(mx, my, 26 * S, 0, 6.3); x.fill();
   x.fillStyle = Z.far; var base = gyPx - 110 * S; x.fillRect(0, base, w, h - base);
   var px = 0; while (px < w) { var tw = (34 + r() * 46) * S, th = (50 + r() * 120) * S; if (px + tw > w) tw = w - px; x.fillRect(px, base - th, tw, th + 2);
    if (r() < 0.6) { x.beginPath(); x.moveTo(px - 4 * S, base - th); x.lineTo(px + tw / 2, base - th - 38 * S); x.lineTo(px + tw + 4 * S, base - th); x.fill(); }
    x.fillStyle = Z.luz; for (var k = 0; k < 3; k++) { if (r() < 0.5) x.fillRect(px + tw * (0.2 + 0.25 * k), base - th * (0.3 + 0.5 * r()), 4 * S, 7 * S); } x.fillStyle = Z.far; px += tw + (6 + r() * 14) * S; }
  } else {
   x.fillStyle = Z.mid; var top = gyPx - 118 * S; x.fillRect(0, top, w, h - top);
   for (var cx0 = 0; cx0 < w; cx0 += 28 * S) x.fillRect(cx0, top - 16 * S, 16 * S, 18 * S);
   x.fillStyle = "rgba(0,0,0,.35)"; for (i = 0; i < 5; i++) { var ax = (i + 0.5) * w / 5 - 24 * S; x.beginPath(); x.moveTo(ax, gyPx); x.lineTo(ax, top + 60 * S); x.arc(ax + 24 * S, top + 60 * S, 24 * S, Math.PI, 0); x.lineTo(ax + 48 * S, gyPx); x.fill(); }
   for (i = 0; i < 5; i++) { var tx = (i + 0.5) * w / 5 + (i % 2 ? 0 : 0), ty = top + 30 * S; var gl = x.createRadialGradient(tx, ty, 2, tx, ty, 46 * S); gl.addColorStop(0, "rgba(255,200,80,.55)"); gl.addColorStop(1, "rgba(255,200,80,0)"); x.fillStyle = gl; x.fillRect(tx - 50 * S, ty - 50 * S, 100 * S, 100 * S); x.fillStyle = Z.luz; x.beginPath(); x.ellipse(tx, ty, 4 * S, 8 * S, 0, 0, 6.3); x.fill(); x.fillStyle = "#3b2a1a"; x.fillRect(tx - 2 * S, ty + 6 * S, 4 * S, 12 * S); }
  }
  return c;
 }
 Juegos.escape = function () {
  precargaVideos();
  var wrap = overlay("Escape mortal");
  wrap.innerHTML = '<canvas class="rk-cv" id="rk-cv" aria-label="Escape mortal"></canvas>' +
   '<div class="rk-hud"><span class="chip" id="rk-v">❤️❤️❤️</span><span class="chip" id="rk-d">0 m</span><span class="chip" id="rk-c">🪙 0</span><span class="esp"></span><button type="button" id="rk-p" aria-label="Pausa">⏸</button><button type="button" id="rk-x" aria-label="Salir">✕</button></div>' +
   '<div class="rk-banner" id="rk-b" style="display:none"></div>' +
   '<div class="rk-ctl"><button type="button" id="rk-s" aria-label="Deslizar">⬇</button><button type="button" id="rk-j" aria-label="Saltar">⬆</button></div>';
  var cv = el("rk-cv"), cx = cv.getContext("2d"), E = null, raf = 0, ultimo = 0, corriendo = false, pausado = false, S = 1, Hh = 700, gy = 500, bg = {}, motor = Motor(), mejorAntes = rec("escape");
  window.EvoReino._e = function () { return E; };

  function medir() {
   var dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
   cv.width = Math.max(200, Math.round(w * dpr)); cv.height = Math.max(300, Math.round(h * dpr));
   S = cv.width / EW; Hh = cv.height / S; gy = Hh * 0.72; bg = {};
  }
  function capasDe(z) { if (!bg[z]) bg[z] = { far: capa(z, "far", cv.width, cv.height, gy * S, S), mid: capa(z, "mid", cv.width, cv.height, gy * S, S) }; return bg[z]; }
  function nuevo() {
   return { t: 0, seg: 0, dist: 0, off: 0, vel: 235, tsm: 1, h: 0, vy: 0, desl: 0, vidas: 3, monedas: 0, aci: 0, err: 0, racha: 0, inv: 0, escudo: 0, boost: 0, lento: 1, shake: 0, obs: [], mon: [], part: [], cor: [], gate: null, sigGate: 85 * UM, sigObs: 2.2 * UM, sigCor: 500 * UM, gano: false, seguir: false, fin: false, bannerHasta: 0, zonaMax: 0 };
  }
  function hud() {
   var e = E, v = ""; for (var i = 0; i < 3; i++) v += i < e.vidas ? "❤️" : "🖤";
   el("rk-v").textContent = v; el("rk-d").textContent = Math.floor(e.dist / UM) + " m"; el("rk-c").textContent = "🪙 " + e.monedas;
  }
  function banner(html, cls, hasta) { var b = el("rk-b"); if (!b) return; b.className = "rk-banner " + (cls || ""); b.innerHTML = html; b.style.display = ""; E.bannerHasta = hasta || 0; }
  function quitaBanner() { var b = el("rk-b"); if (b) b.style.display = "none"; }
  function chispas(x, y, col, n) { if (REDUCIDO) n = Math.min(n, 4); for (var i = 0; i < n; i++) E.part.push({ x: x, y: y, vx: rnd(-90, 90), vy: rnd(-160, 40), l: rnd(0.4, 0.9), c: col, r: rnd(1.5, 3.5) }); }
  function salta() { var e = E; if (!e || e.fin || pausado) return; if (e.h <= 0.5 && e.vy <= 0) { e.vy = 640; e.desl = 0; tono([520, 780], 0.09, 0.05); chispas(PX, gy, "#e9d5ff", 5); } }
  function desliza() { var e = E; if (!e || e.fin || pausado) return; if (e.h > 0.5) { e.vy = -760; } e.desl = 0.7; tono([300, 220], 0.08, 0.05); }
  function dano(motivo) {
   var e = E; e.vidas--; e.inv = 1.5; e.lento = 0.55; e.shake = 0.35; e.racha = 0; tono([196, 130], 0.25, 0.08); vibra([60, 30, 60]); chispas(PX, gy - e.h - 40, "#f87171", 12); hud();
   if (e.vidas <= 0) terminar(e.gano);
  }
  function spawnObs() {
   var e = E, m = e.dist / UM, tipos = ["pincho"], x = EW + 40;
   if (m > 50) tipos.push("hoyo"); if (m > 110) tipos.push("hacha"); if (m > 220) tipos.push("murci"); if (m > 450) tipos.push("doble");
   var t = azar(tipos), extra = 0;
   if (t === "pincho") { e.obs.push({ t: t, x: x, w: 34, h0: 0, h1: 34 }); arco(x + 17); }
   else if (t === "hoyo") { e.obs.push({ t: t, x: x, w: 96 }); arco(x + 48); extra = 50; }
   else if (t === "hacha") { e.obs.push({ t: t, x: x, w: 46, h0: 58, h1: 118 }); for (var i = 0; i < 4; i++) e.mon.push({ x: x + 14 + i * 10, h: 20, g: 0 }); }
   else if (t === "murci") { e.obs.push({ t: t, x: x, w: 40, h0: 46, h1: 90 }); for (var j = 0; j < 4; j++) e.mon.push({ x: x + 6 + j * 10, h: 18, g: 0 }); }
   else { e.obs.push({ t: "pincho", x: x, w: 34, h0: 0, h1: 34 }); e.obs.push({ t: "pincho", x: x + 70, w: 34, h0: 0, h1: 34 }); arco(x + 52); extra = 40; }
   e.sigObs = e.dist + e.vel * rnd(1.2, 1.95 - Math.min(0.5, m / 1800)) + extra;
   function arco(cx0) { for (var k = 0; k < 5; k++) e.mon.push({ x: cx0 - 40 + k * 20, h: 56 + Math.sin(k / 4 * Math.PI) * 52, g: 0 }); }
  }
  function creaPuertas() {
   var e = E, tipo = azar(["tr", "tr", "pal", "ver", "ora", "tr"]), ej = motor.nuevo(tipo, 3);
   e.gate = { x: EW + 430, ej: ej, pasada: false, eleg: -1, t: 0 };
   var fl = ["⬆", "➡", "⬇"];
   banner('<small>' + esc(ej.sub) + ' · ⬆ salta · ➡ corre · ⬇ deslízate</small><b>' + esc(ej.q) + '</b><div class="opc">' + ej.ops.map(function (o, i) { return '<span>' + fl[i] + ' ' + esc(o) + '</span>'; }).join("") + '</div>', "", 0);
  }
  function resuelve() {
   var e = E, g = e.gate; g.pasada = true; g.eleg = e.h > 38 ? 0 : (e.desl > 0 ? 2 : 1);
   var bien = g.eleg === g.ej.ok; g.bien = bien;
   if (bien) {
    e.aci++; e.racha++; var m = 5 + Math.min(5, e.racha); e.monedas += m; e.boost = 1.8; e.escudo = 2.6; tono([784, 1175], 0.14, 0.07); vibra(25); chispas(PX, gy - 60, "#fbbf24", 18); hud();
    banner('<small>¡Puerta correcta!</small><b>+' + m + ' 🪙 · escudo y velocidad</b>', "bien", e.seg + 1.5);
   } else {
    e.err++; e.racha = 0; e.lento = 0.5; e.shake = 0.4; tono([220, 150], 0.3, 0.08); vibra([80, 40, 80]);
    banner('<small>Casi… esa no era</small><b>' + esc(g.ej.why) + '</b>', "mal", e.seg + 3.2);
    e.vidas--; e.inv = 1.4; hud(); if (e.vidas <= 0) terminar(e.gano);
   }
  }
  function paso(dt) {
   var e = E; e.seg += dt; e.t += dt;
   var g = e.gate, ts = (g && !g.pasada && g.x - PX < 520) ? 0.55 : 1;
   e.tsm += (ts - e.tsm) * Math.min(1, dt * 6);
   var d = dt * e.tsm, m = e.dist / UM;
   var base = Math.min(400, 235 + m * 0.11);
   e.lento += (1 - e.lento) * Math.min(1, d * 0.45); e.boost = Math.max(0, e.boost - d);
   e.vel = base * e.lento * (e.boost > 0 ? 1.22 : 1);
   var dd = e.vel * d; e.dist += dd; e.off += dd;
   e.inv = Math.max(0, e.inv - d); e.escudo = Math.max(0, e.escudo - d); e.shake = Math.max(0, e.shake - dt);
   if (e.desl > 0) e.desl -= d;
   e.dustT = (e.dustT || 0) - d; if (e.dustT <= 0 && e.h <= 0 && !REDUCIDO) { e.dustT = e.desl > 0 ? 0.03 : 0.08; E.part.push({ x: PX - (e.desl > 0 ? 30 : 12), y: gy - 2, vx: -rnd(60, 120), vy: -rnd(10, 60), l: rnd(0.25, 0.5), c: e.desl > 0 ? "#fde68a" : "rgba(233,221,255,.75)", r: e.desl > 0 ? 2 : rnd(2, 4) }); }
   if (e.h > 0 || e.vy > 0) { e.vy -= 1900 * d; e.h += e.vy * d; if (e.h <= 0) { e.h = 0; e.vy = 0; chispas(PX, gy, "#d8b4fe", 4); } }
   var z = zonaDe(m); if (z > e.zonaMax) { e.zonaMax = z; if (z > 0) banner('<small>Nueva zona</small><b>' + esc(ZONAS[z].n) + '</b>', "bien", e.seg + 2.2); }
   if (e.bannerHasta && e.seg > e.bannerHasta) { e.bannerHasta = 0; quitaBanner(); }
   /* generadores */
   if (!e.gate && e.dist >= e.sigGate) creaPuertas();
   if (!e.gate && e.dist >= e.sigObs) spawnObs();
   if (!e.gate && e.dist >= e.sigCor && e.vidas < 3) { e.cor.push({ x: EW + 40, h: 46 }); e.sigCor = e.dist + 520 * UM; } else if (e.dist >= e.sigCor) e.sigCor = e.dist + 120 * UM;
   /* obstáculos */
   var ph0 = e.h, ph1 = e.h + (e.desl > 0 ? 40 : 84), pl = 15;
   for (var i = e.obs.length - 1; i >= 0; i--) {
    var o = e.obs[i]; o.x -= dd; if (o.x < -140) { e.obs.splice(i, 1); continue; } if (o.hit) continue;
    if (o.t === "hoyo") { if (e.h <= 1 && PX > o.x + 16 && PX < o.x + o.w - 16) { o.hit = true; if (e.inv <= 0 && e.escudo <= 0) dano("hoyo"); else e.h = 0; } }
    else if (PX + pl > o.x + 5 && PX - pl < o.x + o.w - 5 && ph0 < o.h1 - 7 && ph1 > o.h0 + 7) { o.hit = true; if (e.inv > 0 || e.escudo > 0) { chispas(o.x + o.w / 2, gy - (o.h0 + o.h1) / 2, "#c4b5fd", 8); } else dano(o.t); }
   }
   for (i = e.mon.length - 1; i >= 0; i--) { var c = e.mon[i]; c.x -= dd; if (c.x < -30) { e.mon.splice(i, 1); continue; } if (Math.abs(c.x - PX) < 20 && c.h > ph0 - 12 && c.h < ph1 + 12) { e.mon.splice(i, 1); e.monedas++; tono([988], 0.05, 0.04); chispas(c.x, gy - c.h, "#fde047", 3); hud(); } }
   for (i = e.cor.length - 1; i >= 0; i--) { var k = e.cor[i]; k.x -= dd; if (k.x < -30) { e.cor.splice(i, 1); continue; } if (Math.abs(k.x - PX) < 26 && k.h > ph0 - 16 && k.h < ph1 + 16) { e.cor.splice(i, 1); if (e.vidas < 3) e.vidas++; tono([660, 990, 1320], 0.2, 0.07); chispas(k.x, gy - k.h, "#fb7185", 14); hud(); } }
   if (e.gate) { var gg = e.gate; gg.x -= dd; if (!gg.pasada && gg.x <= PX) resuelve(); if (gg.x < -150) { e.gate = null; e.sigGate = e.dist + rnd(105, 135) * UM; e.sigObs = e.dist + 1.4 * UM; } }
   for (i = e.part.length - 1; i >= 0; i--) { var p = e.part[i]; p.l -= dt; if (p.l <= 0) { e.part.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; }
   if (!e.gano && m >= 1500) { e.gano = true; victoria(); }
   if (Math.floor(e.dist / UM) !== e.mUlt) { e.mUlt = Math.floor(e.dist / UM); hud(); }
  }
  /* -------- dibujo -------- */
  function dibuja() {
   var e = E, m = e.dist / UM, z = zonaDe(m), W = cv.width, H = cv.height, Z = ZONAS[z];
   cx.save(); if (e.shake > 0 && !REDUCIDO) cx.translate((Math.random() - 0.5) * 8 * e.shake * 3, (Math.random() - 0.5) * 6 * e.shake * 3);
   function capas(zz, a) {
    if (pintaFondo(cx, zz, W, H, gy * S, e.off * 0.25 * S, "esc", a)) return;
    var cp = capasDe(zz); cx.globalAlpha = a;
    var o1 = (e.off * 0.12 * S) % W, o2 = (e.off * 0.4 * S) % W;
    cx.drawImage(cp.far, -o1, 0); cx.drawImage(cp.far, W - o1, 0); cx.drawImage(cp.mid, -o2, 0); cx.drawImage(cp.mid, W - o2, 0); cx.globalAlpha = 1;
   }
   capas(z, 1); if (z + 1 < ZONAS.length && m > ZONAS[z + 1].d - 40) capas(z + 1, Math.min(1, (m - (ZONAS[z + 1].d - 40)) / 40));
   /* suelo */
   var gyp = gy * S, ZZ = Z;
   var sueloImg = pintaSuelo(cx, z, W, H, gyp, e.off * S, S, ZZ.suelo);
   if (!sueloImg) {
   cx.fillStyle = ZZ.suelo; cx.fillRect(0, gyp, W, H - gyp);
   cx.fillStyle = ZZ.lad; cx.fillRect(0, gyp, W, 7 * S);
   cx.strokeStyle = "rgba(0,0,0,.28)"; cx.lineWidth = 1.5; cx.beginPath();
   var sp = 46 * S, oj = (e.off * S) % sp; for (var r2 = 0; r2 < 4; r2++) { var yy = gyp + (14 + r2 * 26) * S; cx.moveTo(0, yy); cx.lineTo(W, yy); for (var xx = -oj + (r2 % 2 ? sp / 2 : 0); xx < W; xx += sp) { cx.moveTo(xx, yy); cx.lineTo(xx, yy + 26 * S); } }
   cx.stroke(); }
   /* hoyos */
   e.obs.forEach(function (o) {
    if (o.t !== "hoyo") return;
    var x0 = o.x * S, w = o.w * S, dp = 84 * S, lava = z === 2, gr = cx.createLinearGradient(0, gyp - 6 * S, 0, gyp + dp);
    gr.addColorStop(0, "#05010d"); gr.addColorStop(0.6, "#14072e"); gr.addColorStop(1, lava ? "#c2410c" : "#6d28d9");
    cx.fillStyle = gr; cx.beginPath(); cx.moveTo(x0, gyp - 6 * S); cx.lineTo(x0 + w, gyp - 6 * S); cx.lineTo(x0 + w - 12 * S, gyp + dp); cx.lineTo(x0 + 12 * S, gyp + dp); cx.closePath(); cx.fill();
    var gl = cx.createRadialGradient(x0 + w / 2, gyp + dp, 2, x0 + w / 2, gyp + dp, w * 0.65); gl.addColorStop(0, lava ? "rgba(251,146,60,.85)" : "rgba(196,181,253,.8)"); gl.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = gl; cx.fillRect(x0, gyp, w, dp);
    cx.strokeStyle = "rgba(0,0,0,.55)"; cx.lineWidth = 3 * S; cx.beginPath(); cx.moveTo(x0, gyp - 6 * S); cx.lineTo(x0 + 12 * S, gyp + dp); cx.moveTo(x0 + w, gyp - 6 * S); cx.lineTo(x0 + w - 12 * S, gyp + dp); cx.stroke();
    cx.fillStyle = lava ? "#fdba74" : "#e9d5ff"; for (var q = 0; q < 6; q++) { var yq = gyp + dp - ((e.t * 38 + q * 15) % dp), xq = x0 + w * (0.12 + 0.15 * q) + Math.sin(e.t * 3 + q) * 4 * S; cx.globalAlpha = Math.max(0, 1 - (gyp + dp - yq) / dp); cx.beginPath(); cx.arc(xq, yq, 2 * S, 0, 6.3); cx.fill(); } cx.globalAlpha = 1;
    cx.fillStyle = "#7c4dbd"; cx.strokeStyle = "#2e1065"; cx.lineWidth = 2; cx.beginPath(); cx.rect(x0 - 7 * S, gyp - 9 * S, 12 * S, 10 * S); cx.rect(x0 + w - 5 * S, gyp - 9 * S, 12 * S, 10 * S); cx.fill(); cx.stroke();
   });
   /* puertas */
   if (e.gate) dibujaPuertas(e.gate, gyp);
   /* obstáculos */
   if (atOk()) e.obs.forEach(function (o) {
    var x0 = o.x * S;
    if (o.t === "pincho") spr(cx, "pinchos", x0 + 17 * S, gyp + 2 * S, 0, { w: 54 * S });
    else if (o.t === "hacha") { var an = Math.sin(e.t * 3 + o.x * 0.01) * 0.35, L = (gy - 88) * S, ax = x0 + 23 * S, bx2 = ax + Math.sin(an) * L, by2 = Math.cos(an) * L; cx.strokeStyle = "#94a3b8"; cx.lineWidth = 3 * S; cx.beginPath(); cx.moveTo(ax, 0); cx.lineTo(bx2, by2); cx.stroke(); spr(cx, "hacha", bx2, by2, 0, { w: 84 * S, cen: true, rot: an }); }
    else if (o.t === "murci") spr(cx, Math.sin(e.t * 18) > 0 ? "murc_a" : "murc_b", x0 + 20 * S, gyp - (o.h0 + o.h1) / 2 * S, 0, { w: 56 * S, cen: true });
   });
   e.obs.forEach(function (o) {
    var x0 = o.x * S;
    if (atOk()) return;
    if (o.t === "pincho") { cx.fillStyle = "#cbd5e1"; cx.strokeStyle = "#475569"; cx.lineWidth = 2; for (var s = 0; s < 3; s++) { cx.beginPath(); cx.moveTo(x0 + s * 11.3 * S, gyp); cx.lineTo(x0 + (s * 11.3 + 5.6) * S, gyp - 34 * S); cx.lineTo(x0 + (s + 1) * 11.3 * S, gyp); cx.closePath(); cx.fill(); cx.stroke(); } }
    else if (o.t === "hacha") { var sw = Math.sin(e.t * 3 + o.x * 0.01) * 8 * S, bx = x0 + 23 * S + sw, by = gyp - o.h1 * S; cx.strokeStyle = "#94a3b8"; cx.lineWidth = 3 * S; cx.beginPath(); cx.moveTo(x0 + 23 * S, 0); cx.lineTo(bx, by); cx.stroke(); cx.fillStyle = "#e2e8f0"; cx.strokeStyle = "#334155"; cx.lineWidth = 2; cx.beginPath(); cx.arc(bx, by + 26 * S, 28 * S, 0.1 * Math.PI, 0.9 * Math.PI); cx.lineTo(bx, by + 4 * S); cx.closePath(); cx.fill(); cx.stroke(); }
    else if (o.t === "murci") { var fl = 1 + Math.sin(e.t * 18) * 0.35; cx.save(); cx.translate(x0 + 20 * S, gyp - (o.h0 + o.h1) / 2 * S); cx.scale(1, fl); cx.font = Math.round(44 * S) + "px serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("🦇", 0, 0); cx.restore(); }
   });
   /* monedas y corazones */
   e.mon.forEach(function (c, i) { if (atOk()) { spr(cx, ["moneda1", "moneda2", "moneda3", "moneda2"][Math.floor(e.t * 8 + i) % 4], c.x * S, (gy - c.h) * S, 0, { w: 24 * S, cen: true }); return; } var w = Math.abs(Math.cos(e.t * 5 + i)) * 7 + 2; cx.fillStyle = "#fbbf24"; cx.strokeStyle = "#b45309"; cx.lineWidth = 2; cx.beginPath(); cx.ellipse(c.x * S, (gy - c.h) * S, w * S, 8 * S, 0, 0, 6.3); cx.fill(); cx.stroke(); });
   cx.font = Math.round(30 * S) + "px serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; e.cor.forEach(function (k) { if (!spr(cx, "corazon", k.x * S, (gy - k.h + Math.sin(e.t * 6) * 3) * S, 0, { w: 34 * S, cen: true })) cx.fillText("❤️", k.x * S, (gy - k.h + Math.sin(e.t * 6) * 3) * S); });
   /* jugador */
   var py = (gy - e.h) * S, px = PX * S;
   cx.fillStyle = "rgba(0,0,0,.35)"; cx.beginPath(); cx.ellipse(px, gyp + 4 * S, (24 - Math.min(10, e.h / 8)) * S, 6 * S, 0, 0, 6.3); cx.fill();
   var sprH = corredorOk(), pose = e.desl > 0 ? "slide" : (e.h > 0 ? "jump" : "run");
   cx.save(); cx.translate(px, py);
   if (sprH) { if (e.h === 0 && e.desl <= 0) cx.translate(0, -Math.abs(Math.sin(e.t * 12)) * 2 * S); } else {
    var ph = e.t * 13;
    if (e.desl > 0) { cx.translate(50 * S, -20 * S); cx.rotate(-1.38 + Math.sin(e.t * 30) * 0.02); }
    else if (e.h > 0) { var sube = e.vy > 0; cx.rotate(sube ? -0.22 : 0.2); cx.scale(sube ? 0.92 : 1.05, sube ? 1.1 : 0.95); }
    else { cx.translate(0, -Math.abs(Math.sin(ph)) * 9 * S); cx.rotate(0.1 + Math.sin(ph) * 0.05); cx.scale(1 + Math.sin(ph * 2) * 0.025, 1 - Math.sin(ph * 2) * 0.035); }
   }
   if (e.inv > 0 && Math.floor(e.t * 20) % 2) cx.globalAlpha = 0.4;
   if (!(sprH && dibujaCorredor(cx, 124 * S / 146, pose, e.t, e.vy, e.desl))) dibujaHeroe(cx, 0, 0, 124 * S); cx.globalAlpha = 1;
   if (e.escudo > 0 && spr(cx, "aura", 0, -52 * S, 0, { w: 110 * S, cen: true })) { } else if (e.escudo > 0) { cx.strokeStyle = "rgba(125,211,252,.85)"; cx.lineWidth = 3 * S; cx.fillStyle = "rgba(125,211,252,.18)"; cx.beginPath(); cx.arc(0, -52 * S, 58 * S, 0, 6.3); cx.fill(); cx.stroke(); }
   cx.restore();
   /* partículas */
   e.part.forEach(function (p) { cx.globalAlpha = Math.max(0, p.l * 1.4); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x * S, p.y * S + (p.y < 0 ? 0 : 0), p.r * S, 0, 6.3); cx.fill(); }); cx.globalAlpha = 1;
   /* velocidad (líneas) */
   if (e.boost > 0 && !REDUCIDO) { cx.strokeStyle = "rgba(255,255,255,.35)"; cx.lineWidth = 2; cx.beginPath(); for (var q = 0; q < 6; q++) { var ly = (60 + q * 80) * S, lx = ((e.off * 3 * S + q * 97) % W); cx.moveTo(W - lx, ly); cx.lineTo(W - lx + 60 * S, ly); } cx.stroke(); }
   cx.restore();
  }
  function dibujaPuertas(g, gyp) {
   var gx = g.x * S, w = 104 * S; cx.fillStyle = "#312e81"; cx.strokeStyle = "#fbbf24"; cx.lineWidth = 3;
   cx.fillRect(gx - w / 2, gyp - 232 * S, w, 232 * S); cx.strokeRect(gx - w / 2, gyp - 232 * S, w, 232 * S);
   var puertas = [[150, 210, "⬆"], [66, 140, "➡"], [2, 56, "⬇"]];
   puertas.forEach(function (p, i) {
    var y0 = gyp - p[1] * S, hh = (p[1] - p[0]) * S, ww = 88 * S, x0 = gx - ww / 2, gr = cx.createLinearGradient(0, y0, 0, y0 + hh); gr.addColorStop(0, "#9a5b25"); gr.addColorStop(1, "#5b3513");
    var col = "#fbbf24"; if (g.pasada && i === g.eleg) col = g.bien ? "#4ade80" : "#f87171"; else if (g.pasada && i === g.ej.ok) col = "#4ade80";
    cx.fillStyle = gr; cx.fillRect(x0, y0, ww, hh); cx.strokeStyle = col; cx.lineWidth = 4; cx.strokeRect(x0, y0, ww, hh);
    var tx = String(g.ej.ops[i]), fs = Math.max(8, Math.min(17, 84 / (tx.length * 0.6 + 1)));
    cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.font = "800 " + Math.round(fs * S) + "px 'DM Sans',system-ui,sans-serif"; cx.fillText(tx, gx, y0 + hh * 0.56, ww - 8);
    cx.font = Math.round(13 * S) + "px serif"; cx.fillText(p[2], x0 + 12 * S, y0 + 11 * S);
   });
  }
  /* -------- ciclo -------- */
  function ciclo(ts) {
   if (!corriendo) return; raf = requestAnimationFrame(ciclo);
   var dt = Math.min(0.05, (ts - ultimo) / 1000 || 0); ultimo = ts;
   if (!pausado && !E.fin) paso(dt);
   dibuja();
  }
  function empezar() {
   var c = el("rk-card-menu"); if (c) c.parentNode.removeChild(c); var f = el("rk-fin"); if (f) f.parentNode.removeChild(f); var v = el("rk-vic"); if (v) v.parentNode.removeChild(v);
   medir(); E = nuevo(); E.mUlt = -1; pausado = false; hud(); quitaBanner(); corriendo = true; ultimo = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(ciclo);
   banner('<small>¡Corre!</small><b>⬆ saltar · ⬇ deslizar</b>', "", 2.5);
  }
  function victoria() {
   pausado = true; var d = document.createElement("div"); d.className = "rk-card"; d.id = "rk-vic";
   d.innerHTML = '<h2>🏰 ¡Escapaste del castillo!</h2><p>Llegaste a los 1500 m. ¿Quieres seguir corriendo por la Torre helada para batir tu récord?</p><button type="button" class="rk-btn" id="rk-seguir">Seguir corriendo</button><button type="button" class="rk-btn sec" id="rk-term">Terminar y cobrar</button>';
   wrap.appendChild(d); tono([523, 659, 784, 1046], 0.3, 0.08);
   el("rk-seguir").onclick = function () { d.parentNode.removeChild(d); pausado = false; ultimo = performance.now(); };
   el("rk-term").onclick = function () { d.parentNode.removeChild(d); terminar(true); };
  }
  function terminar(gano) {
   var e = E; if (e.fin) return; e.fin = true; var m = Math.floor(e.dist / UM); quitaBanner();
   var tarj = tarjetaFin(wrap, { titulo: gano ? "🏆 ¡Victoria!" : "💀 ¡Caíste!", sub: gano ? "Escapaste del castillo. ¡Eres una leyenda!" : "El castillo te atrapó en la zona «" + ZONAS[zonaDe(m)].n + "».", stats: [["Distancia", m + " m"], ["Récord", Math.max(mejorAntes, m) + " m"], ["Monedas", "🪙 " + e.monedas], ["Aciertos / errores", e.aci + " / " + e.err]], botones: '<button type="button" class="rk-btn" id="rk-otra">▶ Jugar otra vez</button><button type="button" class="rk-btn sec" id="rk-salir">Salir</button>' });
   el("rk-otra").onclick = function () { mejorAntes = Math.max(mejorAntes, rec("escape"), m); empezar(); }; el("rk-salir").onclick = cerrar;
   var xp = darXP(Math.min(40, Math.round(m / 40 + e.aci * 2)));
   reportar("escape", { dist: m, seg: Math.max(5, Math.round(e.seg)), aciertos: e.aci, monedas: e.monedas, gano: !!gano }).then(function (d) { var p = el("rk-prem"); if (p) p.textContent = premioTexto(d, xp, "escape"); if (d && d.record_nuevo) mejorAntes = Math.max(mejorAntes, m); });
  }
  /* -------- controles -------- */
  function tecla(ev) { if (!el("rk-ov")) return; var k = ev.key; if (k === " " || k === "ArrowUp" || k === "w" || k === "W") { ev.preventDefault(); salta(); } else if (k === "ArrowDown" || k === "s" || k === "S") { ev.preventDefault(); desliza(); } else if (k === "p" || k === "P") togglePausa(); }
  function togglePausa() {
   if (!E || E.fin) return; var p = el("rk-pausa");
   if (p) { p.parentNode.removeChild(p); pausado = false; ultimo = performance.now(); return; }
   pausado = true; var d = document.createElement("div"); d.className = "rk-card"; d.id = "rk-pausa"; d.innerHTML = '<h2>⏸ Pausa</h2><button type="button" class="rk-btn" id="rk-cont">Continuar</button><button type="button" class="rk-btn sec" id="rk-sal2">Salir</button>'; wrap.appendChild(d);
   el("rk-cont").onclick = togglePausa; el("rk-sal2").onclick = cerrar;
  }
  var tY = null, tT = 0;
  cv.addEventListener("pointerdown", function (ev) { tY = ev.clientY; tT = Date.now(); });
  cv.addEventListener("pointerup", function (ev) { if (tY == null) return; var dy = ev.clientY - tY; if (dy < -28) salta(); else if (dy > 28) desliza(); else if (Date.now() - tT < 300) salta(); tY = null; });
  el("rk-j").addEventListener("pointerdown", function (ev) { ev.preventDefault(); salta(); });
  el("rk-s").addEventListener("pointerdown", function (ev) { ev.preventDefault(); desliza(); });
  el("rk-p").onclick = togglePausa; el("rk-x").onclick = cerrar;
  document.addEventListener("keydown", tecla); window.addEventListener("resize", medir);
  function visib() { if (document.hidden && E && !E.fin && !pausado && el("rk-ov")) togglePausa(); } document.addEventListener("visibilitychange", visib);
  ACTIVO = { parar: function () { corriendo = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", tecla); window.removeEventListener("resize", medir); document.removeEventListener("visibilitychange", visib); } };
  /* menú inicial */
  medir(); E = nuevo(); E.fin = true; hud(); corriendo = true; raf = requestAnimationFrame(ciclo);
  var menu = document.createElement("div"); menu.className = "rk-card"; menu.id = "rk-card-menu";
  menu.innerHTML = '<h2>🏃 ESCAPE MORTAL</h2><p>Huye del castillo antes de que te atrape. Nivel de inglés: <b>' + esc(nivelNombre()) + '</b></p><ul><li>⬆ <b>Saltar</b> los pinchos y los hoyos</li><li>⬇ <b>Deslizarte</b> bajo las hachas y los murciélagos</li><li>🚪 En las <b>3 puertas</b> elige la respuesta correcta: salta (⬆), corre (➡) o deslízate (⬇)</li></ul><p>Tu récord: <b>' + mejorAntes + ' m</b> · Meta: 1500 m</p><button type="button" class="rk-btn" id="rk-go">▶ ¡CORRER!</button><button type="button" class="rk-btn sec" id="rk-sal">Salir</button>';
  wrap.appendChild(menu); el("rk-go").onclick = empezar; el("rk-sal").onclick = cerrar;
 };

 /* ===================== 🏰 DEFENSA DEL REINO ===================== */
 var WALLX = 112;
 var ENEMIGOS = {
  esq: { em: "💀", hp: 3, vel: 34, dmg: 3, tam: 62, oro: 3, ola: 1 },
  mur: { em: "🦇", hp: 2, vel: 64, dmg: 2, tam: 44, oro: 3, ola: 2, vuela: 1 },
  zom: { em: "🧟", hp: 7, vel: 20, dmg: 5, tam: 68, oro: 5, ola: 3 },
  ara: { em: "🕷️", hp: 3, vel: 56, dmg: 3, tam: 46, oro: 4, ola: 4 },
  gob: { em: "👺", hp: 5, vel: 38, dmg: 4, tam: 60, oro: 4, ola: 5 },
  fan: { em: "🟢", hp: 6, vel: 30, dmg: 5, tam: 48, oro: 6, ola: 7 },
  ogro: { em: "👹", hp: 42, vel: 15, dmg: 10, tam: 116, oro: 30, ola: 99, jefe: 1, nombre: "Ogro" },
  dragon: { em: "🐉", hp: 95, vel: 20, dmg: 14, tam: 140, oro: 60, ola: 99, jefe: 1, nombre: "Dragón" }
 };
 var SPR_EN = { esq: ["esq_a", "esq_b"], mur: ["mur2_a", "mur2_b"], zom: ["zom_a", "zom_b"], ara: ["ara_a", "ara_b"], gob: ["gob_a", "gob_b"], fan: ["slime_a", "slime_b"], ogro: ["ogro_a", "ogro_b"], dragon: ["dragon", "dragon"] };
 var HECHIZOS = {
  fuego: { ic: "🔥", n: "Fuego", cd: 3, tipo: "tr", nOps: 4, des: 0 },
  rayo: { ic: "⚡", n: "Rayo", cd: 9, tipo: "ord", des: 0 },
  hielo: { ic: "❄️", n: "Hielo", cd: 14, tipo: "pal", des: 3 },
  cura: { ic: "💚", n: "Sanar", cd: 20, tipo: "ora", nOps: 4, des: 5 },
  meteoro: { ic: "☄️", n: "Meteoro", cd: 0, tipo: "ord", des: 8, carga: 5 }
 };
 Juegos.defensa = function () {
  precargaMagos();
  var wrap = overlay("Defensa del reino");
  wrap.innerHTML = '<canvas class="rk-cv" id="rk-cv" aria-label="Defensa del reino"></canvas>' +
   '<div class="rk-hud"><span class="chip" id="rk-h">🏰 100</span><span class="chip" id="rk-o">🌊 1</span><span class="chip" id="rk-g">🪙 0</span><span class="esp"></span><button type="button" id="rk-p" aria-label="Pausa">⏸</button><button type="button" id="rk-x" aria-label="Salir">✕</button></div>' +
   '<div class="rk-panel" id="rk-panel"></div>';
  var cv = el("rk-cv"), cx = cv.getContext("2d"), panel = el("rk-panel"), D = null, raf = 0, ultimo = 0, corriendo = false, pausado = false, S = 1, Hh = 400, gy = 320, bg = {}, motor = Motor(), recAntes = rec("defensa"), desbloq = recAntes;
  window.EvoReino._d = function () { return D; };
  function medir() { var dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; cv.width = Math.max(200, Math.round(w * dpr)); cv.height = Math.max(160, Math.round(h * dpr)); S = cv.width / EW; Hh = cv.height / S; gy = Hh * 0.84; bg = {}; }
  function capasDe(z) { if (!bg[z]) bg[z] = { far: capa(z, "far", cv.width, cv.height, gy * S, S), mid: capa(z, "mid", cv.width, cv.height, gy * S, S) }; return bg[z]; }
  function nuevo() {
   return { t: 0, seg: 0, ola: 1, hechas: 0, fase: "intro", faseT: 0, muroMax: 100, muro: 100, oro: 0, en: [], cola: [], spawnT: 0, part: [], fx: [], nums: [], cd: { fuego: 0, rayo: 0, hielo: 0, cura: 0 }, carga: 0, aci: 0, err: 0, up: { arq: 1, muro: 0, poder: 0, rec: 0 }, arqT: 0, surge: 0, cong: 0, tsm: 1, reto: null, shake: 0, cast: 0, pz: { n: "idle", t: 0 }, gano: false, fin: false, intro: 0 };
  }
  function hud() { var d = D; el("rk-h").textContent = "🏰 " + Math.max(0, Math.round(d.muro)) + "/" + d.muroMax; el("rk-o").textContent = "🌊 Oleada " + d.ola; el("rk-g").textContent = "🪙 " + d.oro; }
  function cdDe(k) { return HECHIZOS[k].cd * (1 - 0.12 * D.up.rec); }
  function libre(k) { return desbloq >= HECHIZOS[k].des; }
  /* ---------- panel ---------- */
  function panelHechizos(msg) {
   var d = D, h = '<div class="rk-spells">';
   Object.keys(HECHIZOS).forEach(function (k) {
    var s = HECHIZOS[k], lock = !libre(k), cd = d.cd[k] || 0, listo = !lock && (k === "meteoro" ? d.carga >= s.carga : cd <= 0);
    var sub = lock ? "🔒 Ola " + s.des : (k === "meteoro" ? ("●".repeat(d.carga) + "○".repeat(s.carga - d.carga)) : (cd > 0 ? Math.ceil(cd) + " s" : "Listo"));
    var frac = k === "meteoro" ? d.carga / s.carga : (cd > 0 ? 1 - cd / cdDe(k) : 1);
    h += '<button type="button" class="rk-sp ' + (lock ? "lock" : listo ? "listo" : "cd") + '" data-sp="' + k + '" ' + (lock ? 'aria-disabled="true"' : "") + '><span aria-hidden="true">' + (ico("ic_" + k, 34) || s.ic) + '</span>' + s.n + '<br><small>' + sub + '</small><i style="width:' + Math.round(frac * 100) + '%"></i></button>';
   });
   h += '</div><div class="rk-msg" id="rk-pm">' + (msg || "Toca un hechizo y resuelve el reto para lanzarlo") + '</div>';
   panel.innerHTML = h; d.panelModo = "hechizos";
  }
  function actualizaBotones() {
   var d = D; if (d.panelModo !== "hechizos") return;
   [].forEach.call(panel.querySelectorAll("[data-sp]"), function (b) {
    var k = b.getAttribute("data-sp"), s = HECHIZOS[k], lock = !libre(k), cd = d.cd[k] || 0, listo = !lock && (k === "meteoro" ? d.carga >= s.carga : cd <= 0);
    b.className = "rk-sp " + (lock ? "lock" : listo ? "listo" : "cd");
    var sm = b.querySelector("small"), bar = b.querySelector("i");
    if (!lock) { if (k === "meteoro") { sm.textContent = "●".repeat(d.carga) + "○".repeat(s.carga - d.carga); bar.style.width = Math.round(d.carga / s.carga * 100) + "%"; } else { sm.textContent = cd > 0 ? Math.ceil(cd) + " s" : "Listo"; bar.style.width = Math.round((cd > 0 ? 1 - cd / cdDe(k) : 1) * 100) + "%"; } }
   });
  }
  function abreReto(k) {
   var d = D, s = HECHIZOS[k]; if (d.fase !== "lucha" || d.reto || !libre(k)) return;
   if (k === "meteoro" ? d.carga < s.carga : d.cd[k] > 0) { tono([200], 0.08, 0.04); return; }
   var tipo = s.tipo === "pal" ? azar(["pal", "ver"]) : s.tipo, ej = motor.nuevo(tipo, s.nOps || 4);
   d.reto = { k: k, ej: ej }; d.panelModo = "reto"; d.pz = { n: "charge", t: 0 };
   panel.innerHTML = '<div id="rk-retoc"></div><div style="text-align:center;margin-top:8px"><button type="button" class="rk-btn sec" id="rk-canc" style="padding:8px 18px;min-height:40px;font-size:14px">Cancelar</button></div>';
   var cont = el("rk-retoc"); pintaEj(cont, ej, function (bien) { resolverReto(bien, ej); });
   el("rk-canc").onclick = function () { d.reto = null; d.pz = { n: "idle", t: 0 }; panelHechizos(); };
  }
  function resolverReto(bien, ej) {
   var d = D, k = d.reto && d.reto.k; d.reto = null; if (!k || d.fin) return;
   if (bien) {
    d.aci++; d.carga = Math.min(5, d.carga + 1); if (k !== "meteoro") d.cd[k] = cdDe(k); else d.carga = 0;
    lanzar(k); panelHechizos("¡" + HECHIZOS[k].n + "! ✓");
   } else {
    d.err++; d.pz = { n: "hurt", t: 0 }; d.carga = 0; d.surge = 4; d.muro -= 6; d.shake = 0.35; d.en.forEach(function (e) { e.x = Math.max(WALLX + e.def.tam / 2, e.x - 26); }); tono([200, 140], 0.3, 0.08); vibra([70, 40, 70]);
    panelHechizos(""); el("rk-pm").innerHTML = '✗ Los enemigos avanzan<small>' + esc(textoRespuesta(ej)) + '</small>'; hud();
    if (d.muro <= 0) terminar(false);
   }
  }
  function frente() { var f = null; D.en.forEach(function (e) { if (!f || e.x < f.x) f = e; }); return f; }
  function pega(e, dm) { e.hp -= dm; e.flash = 0.14; D.nums.push({ x: e.x, y: e.def.vuela ? gy - 90 : gy - e.def.tam, t: 0.8, txt: "-" + Math.round(dm), c: "#fde047" }); if (e.hp <= 0 && !e.muerto) { e.muerto = true; D.oro += e.def.oro; chispas(e.x, gy - e.def.tam / 2, e.def.jefe ? "#fbbf24" : "#e9d5ff", e.def.jefe ? 30 : 10); tono(e.def.jefe ? [196, 147, 98] : [440, 330], e.def.jefe ? 0.4 : 0.1, 0.06); hud(); } }
  function chispas(x, y, col, n) { if (REDUCIDO) n = Math.min(n, 4); for (var i = 0; i < n; i++) D.part.push({ x: x, y: y, vx: rnd(-110, 110), vy: rnd(-170, 30), l: rnd(0.4, 0.9), c: col, r: rnd(1.6, 3.6) }); }
  function lanzar(k) {
   var d = D, po = d.up.poder; d.cast = 0.5; d.pz = { n: "cast", t: 0 }; tono([523, 784], 0.16, 0.07);
   if (k === "fuego") { var f = frente(); if (f) d.fx.push({ t: "bola", t0: 0, dur: 0.38, x0: 84, y0: gy - 100, x1: f.x, y1: gy - f.def.tam / 2, obj: f, dmg: 4 + po }); }
   else if (k === "rayo") { d.en.slice().forEach(function (e) { d.fx.push({ t: "rayo", t0: 0, dur: 0.4, x1: e.x, y1: gy - e.def.tam / 2 }); pega(e, 3 + po); }); d.fx.push({ t: "flash", t0: 0, dur: 0.25 }); d.shake = 0.2; tono([1200, 300], 0.25, 0.08); }
   else if (k === "hielo") { d.cong = 5 + po * 0.5; d.fx.push({ t: "aro", t0: 0, dur: 0.7, x1: 70, y1: gy - 80, c: "#7dd3fc" }); tono([880, 1320], 0.3, 0.06); }
   else if (k === "cura") { var cu = Math.round(d.muroMax * 0.25); d.muro = Math.min(d.muroMax, d.muro + cu); for (var i = 0; i < 18; i++) d.part.push({ x: rnd(10, 100), y: gy - rnd(0, 140), vx: rnd(-10, 10), vy: rnd(-70, -20), l: rnd(0.8, 1.4), c: i % 2 ? "#fde68a" : "#f9a8d4", r: rnd(2, 4) }); d.nums.push({ x: 60, y: gy - 190, t: 1, txt: "+" + cu, c: "#86efac" }); d.fx.push({ t: "cura", t0: 0, dur: 1 }); tono([660, 880, 1100], 0.3, 0.06); hud(); }
   else if (k === "meteoro") { d.fx.push({ t: "meteoro", t0: 0, dur: 0.75 }); }
  }
  function aplicaMeteoro() { var d = D; d.en.slice().forEach(function (e) { pega(e, e.def.jefe ? Math.ceil(e.maxhp * 0.3) : 999); }); d.shake = 0.6; d.fx.push({ t: "flash", t0: 0, dur: 0.4 }); tono([120, 80], 0.6, 0.1); vibra([100, 50, 150]); }
  /* ---------- oleadas ---------- */
  function planOla(n) {
   var tipos = Object.keys(ENEMIGOS).filter(function (k) { return !ENEMIGOS[k].jefe && ENEMIGOS[k].ola <= n; }), cant = Math.min(30, 3 + n * 2), cola = [];
   for (var i = 0; i < cant; i++) cola.push(azar(tipos));
   if (n % 5 === 0) cola.push(n % 10 === 0 ? "dragon" : "ogro");
   return cola;
  }
  function creaEnemigo(id) { var d = D, def = ENEMIGOS[id], esc = 1 + 0.1 * (d.ola - 1), hp = Math.round(def.hp * (def.jefe ? 1 + 0.04 * (d.ola - 1) : esc)); d.en.push({ id: id, def: def, x: EW + 40, hp: hp, maxhp: hp, at: 0, flash: 0, t: rnd(0, 6) }); }
  function empezarOla() { var d = D; d.fase = "intro"; d.faseT = 0; d.cola = planOla(d.ola); d.spawnT = 0.5; d.reto = null; hud(); panelHechizos("Prepárate…"); }
  function tiendaHTML() {
   var d = D, h = '<div class="rk-msg">🌊 Oleada ' + (d.ola - 1) + ' superada · 🪙 ' + d.oro + '<small>Mejora tus defensas</small></div><div class="rk-shop">';
   var it = [["arq", ico("ic_arco", 30) || "🏹", "Arqueros", "Nivel " + d.up.arq, 30 * d.up.arq, d.up.arq >= 6], ["muro", ico("ic_muro", 30) || "🧱", "Muralla", "+25 vida y repara", 25 * (d.up.muro + 1), d.up.muro >= 6], ["poder", ico("ic_baston", 30) || "🔮", "Poder mágico", "+1 daño (nv " + d.up.poder + ")", 40 * (d.up.poder + 1), d.up.poder >= 6], ["rec", ico("ic_reloj", 30) || "⏳", "Recarga", "-12% espera (nv " + d.up.rec + ")", 35 * (d.up.rec + 1), d.up.rec >= 4]];
   it.forEach(function (x) { h += '<button type="button" class="rk-up" data-up="' + x[0] + '" ' + (x[5] || d.oro < x[4] ? "disabled" : "") + '><span style="font-size:24px">' + x[1] + '</span><b>' + x[2] + '</b>' + x[3] + '<br>' + (x[5] ? "MÁX" : "🪙 " + x[4]) + '</button>'; });
   h += '</div><div style="text-align:center;margin-top:8px"><button type="button" class="rk-btn" id="rk-sig">⚔ Oleada ' + d.ola + '</button></div>';
   return h;
  }
  function panelTienda() { D.panelModo = "tienda"; panel.innerHTML = tiendaHTML(); }
  panel.addEventListener("click", function (e) {
   var d = D; if (!d || d.fin) return;
   var sp = e.target.closest("[data-sp]"); if (sp) { abreReto(sp.getAttribute("data-sp")); return; }
   var up = e.target.closest("[data-up]");
   if (up && d.fase === "tienda") {
    var k = up.getAttribute("data-up"), costo = k === "arq" ? 30 * d.up.arq : k === "muro" ? 25 * (d.up.muro + 1) : k === "poder" ? 40 * (d.up.poder + 1) : 35 * (d.up.rec + 1);
    if (d.oro < costo) return; d.oro -= costo; d.up[k]++;
    if (k === "muro") { d.muroMax += 25; d.muro = Math.min(d.muroMax, d.muro + 25); }
    tono([784, 1175], 0.12, 0.06); hud(); panelTienda(); return;
   }
   if (e.target.closest("#rk-sig") && d.fase === "tienda") { empezarOla(); }
  });
  /* ---------- simulación ---------- */
  function paso(dt) {
   var d = D; d.seg += dt; d.t += dt; d.pz.t += dt;
   if ((d.pz.n === "cast" || d.pz.n === "hurt") && d.pz.t > magoDur(d.pz.n)) d.pz = { n: "idle", t: 0 };
   d.tsm += ((d.reto ? 0.3 : 1) - d.tsm) * Math.min(1, dt * 8);
   var s = dt * d.tsm; d.shake = Math.max(0, d.shake - dt); d.cast = Math.max(0, d.cast - dt); d.surge = Math.max(0, d.surge - s); d.cong = Math.max(0, d.cong - s);
   Object.keys(d.cd).forEach(function (k) { if (d.cd[k] > 0) d.cd[k] = Math.max(0, d.cd[k] - s); });
   if (d.fase === "intro") { d.faseT += dt; if (d.faseT > 1.8) { d.fase = "lucha"; panelHechizos(); } }
   if (d.fase === "lucha" || d.fase === "intro") {
    d.spawnT -= s; if (d.fase === "lucha" && d.cola.length && d.spawnT <= 0) { creaEnemigo(d.cola.shift()); d.spawnT = Math.max(0.8, 2.3 - 0.07 * d.ola) * rnd(0.8, 1.2); }
    /* arqueros */
    d.arqT -= s; if (d.fase === "lucha" && d.arqT <= 0) { var f = frente(); if (f) { d.fx.push({ t: "flecha", t0: 0, dur: 0.25, x0: 84, y0: gy - 150, x1: f.x, y1: gy - f.def.tam / 2, obj: f, dmg: 1 + Math.floor(d.up.arq / 2) }); } d.arqT = Math.max(0.5, 1.7 - 0.2 * d.up.arq); }
    /* enemigos */
    for (var i = d.en.length - 1; i >= 0; i--) {
     var e = d.en[i]; if (e.muerto) { d.en.splice(i, 1); continue; } e.flash = Math.max(0, e.flash - dt); e.t += s;
     var tope = WALLX + e.def.tam * 0.35;
     if (e.x > tope) { if (d.cong <= 0) e.x -= e.def.vel * (d.surge > 0 ? 1.4 : 1) * s; }
     else if (d.cong <= 0) { e.at += s; if (e.at >= 1) { e.at = 0; d.muro -= e.def.dmg; d.shake = 0.15; tono([150], 0.1, 0.05); vibra(20); hud(); d.nums.push({ x: 70, y: gy - 120, t: 0.7, txt: "-" + e.def.dmg, c: "#fca5a5" }); } }
    }
    if (d.muro <= 0) { terminar(false); return; }
    if (d.fase === "lucha" && !d.cola.length && !d.en.length) {
     d.hechas = d.ola; d.oro += 10 + d.ola * 3; d.muro = Math.min(d.muroMax, d.muro + Math.round(d.muroMax * 0.15)); d.ola++; d.reto = null; tono([523, 659, 784, 1046], 0.4, 0.07); hud();
     if (d.hechas === 10 && !d.gano) { d.gano = true; d.fase = "pausa"; victoria(); }
     else { d.fase = "tienda"; panelTienda(); }
    }
   }
   /* efectos */
   for (var j = d.fx.length - 1; j >= 0; j--) {
    var x = d.fx[j]; x.t0 += dt;
    if (x.t0 >= x.dur) {
     if ((x.t === "bola" || x.t === "flecha") && x.obj && !x.obj.muerto) { if (x.t === "bola") { d.en.slice().forEach(function (o) { if (o !== x.obj && Math.abs(o.x - x.x1) < 70) pega(o, Math.ceil(x.dmg / 2)); }); d.fx.push({ t: "aro", t0: 0, dur: 0.35, x1: x.x1, y1: x.y1, c: "#fb923c" }); d.fx.push({ t: "explo", t0: 0, dur: 0.4, x1: x.x1, y1: x.y1 }); chispas(x.x1, x.y1, "#fdba74", 10); d.shake = 0.1; tono([200, 120], 0.2, 0.07); } pega(x.obj, x.dmg); }
     if (x.t === "meteoro") { aplicaMeteoro(); }
     d.fx.splice(j, 1);
    }
   }
   for (var q = d.part.length - 1; q >= 0; q--) { var p = d.part[q]; p.l -= dt; if (p.l <= 0) { d.part.splice(q, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; }
   for (q = d.nums.length - 1; q >= 0; q--) { d.nums[q].t -= dt; d.nums[q].y -= 26 * dt; if (d.nums[q].t <= 0) d.nums.splice(q, 1); }
   if (d.panelModo === "hechizos") actualizaBotones();
  }
  /* ---------- dibujo ---------- */
  function dibuja() {
   var d = D, W = cv.width, H = cv.height, z = Math.min(3, Math.floor((d.ola - 1) / 3)), Z = ZONAS[z], gyp = gy * S;
   cx.save(); if (d.shake > 0 && !REDUCIDO) cx.translate((Math.random() - 0.5) * 12 * d.shake, (Math.random() - 0.5) * 8 * d.shake);
   var hayImg = pintaFondo(cx, z, W, H, gyp, d.t * 5 * S, "def");
   if (!hayImg) { var cp = capasDe(z), o1 = (d.t * 3 * S) % W; cx.drawImage(cp.far, -o1, 0); cx.drawImage(cp.far, W - o1, 0); cx.drawImage(cp.mid, 0, 0);
   cx.fillStyle = Z.suelo; cx.fillRect(0, gyp, W, H - gyp); cx.fillStyle = Z.lad; cx.fillRect(0, gyp, W, 6 * S);
   cx.strokeStyle = "rgba(0,0,0,.25)"; cx.lineWidth = 1.5; cx.beginPath(); for (var r2 = 0; r2 < 3; r2++) { var yy = gyp + (14 + r2 * 24) * S; cx.moveTo(0, yy); cx.lineTo(W, yy); for (var xx = (r2 % 2 ? 23 : 0) * S; xx < W; xx += 46 * S) { cx.moveTo(xx, yy); cx.lineTo(xx, yy + 24 * S); } } cx.stroke(); }
   dibujaCastillo(gyp);
   /* enemigos (los más lejanos primero) */
   d.en.slice().sort(function (a, b) { return b.x - a.x; }).forEach(function (e) {
    var def = e.def, sz = def.tam * S, ex = e.x * S, bob = (d.cong > 0) ? 0 : Math.abs(Math.sin(e.t * (def.vuela ? 7 : 9))) * (def.vuela ? 10 : 5) * S, ey = def.vuela ? gyp - 62 * S - bob : gyp - bob;
    cx.fillStyle = "rgba(0,0,0,.3)"; cx.beginPath(); cx.ellipse(ex, gyp + 3 * S, sz * 0.35, 5 * S, 0, 0, 6.3); cx.fill();
    var se = SPR_EN[e.id], conImg = !!(se && atOk());
    if (conImg) { var nm = d.cong > 0 ? se[0] : se[Math.floor(e.t * 4) % 2]; spr(cx, nm, ex, ey, sz); if (e.flash > 0) { cx.save(); cx.globalCompositeOperation = "lighter"; cx.globalAlpha = 0.6; spr(cx, nm, ex, ey, sz); cx.restore(); } if (d.cong > 0) spr(cx, "hielo", ex, ey - sz * 0.45, 0, { w: sz * 1.0, cen: true, alpha: 0.75 }); }
    else { cx.save(); cx.font = Math.round(sz) + "px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',serif"; cx.textAlign = "center"; cx.textBaseline = "alphabetic";
    if (e.flash > 0) { cx.shadowColor = "#fff"; cx.shadowBlur = 18 * S; } cx.fillText(def.em, ex, ey);
    if (d.cong > 0) { cx.shadowBlur = 0; cx.fillStyle = "rgba(125,211,252,.45)"; cx.fillRect(ex - sz * 0.5, ey - sz * 0.9, sz, sz * 0.95); cx.font = Math.round(sz * 0.4) + "px serif"; cx.fillText("❄️", ex, ey - sz * 0.4); }
    cx.restore(); }
    if (e.hp < e.maxhp || def.jefe) { var bw = Math.max(34, sz * 0.8), bx = ex - bw / 2, by = ey - sz - 6 * S; cx.fillStyle = "rgba(0,0,0,.6)"; cx.fillRect(bx, by, bw, 6 * S); cx.fillStyle = def.jefe ? "#f59e0b" : "#ef4444"; cx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxhp), 6 * S); }
   });
   /* efectos */
   d.fx.forEach(function (x) {
    var k = Math.min(1, x.t0 / x.dur);
    if (x.t === "bola" || x.t === "flecha") { var px = (x.x0 + (x.x1 - x.x0) * k) * S, py = (x.y0 + (x.y1 - x.y0) * k - Math.sin(k * Math.PI) * 30) * S; if (x.t === "bola" && spr(cx, "bola", px, py, 0, { w: 78 * S, cen: true })) { } else if (x.t === "bola") { var gr = cx.createRadialGradient(px, py, 2, px, py, 22 * S); gr.addColorStop(0, "#fff7d6"); gr.addColorStop(0.4, "#fb923c"); gr.addColorStop(1, "rgba(239,68,68,0)"); cx.fillStyle = gr; cx.beginPath(); cx.arc(px, py, 22 * S, 0, 6.3); cx.fill(); } else { cx.strokeStyle = "#fde68a"; cx.lineWidth = 3 * S; cx.beginPath(); cx.moveTo(px, py); cx.lineTo(px - 14 * S, py + 3 * S); cx.stroke(); } }
    else if (x.t === "rayo" && atOk()) { var rr = AT_R.rayo; cx.save(); cx.globalAlpha = 1 - k * 0.5; cx.drawImage(img("reino.webp"), rr[0], rr[1], rr[2], rr[3], x.x1 * S - 30 * S, 0, 60 * S, x.y1 * S + 12 * S); cx.restore(); }
    else if (x.t === "explo") { spr(cx, "explo", x.x1 * S, x.y1 * S, 0, { w: (50 + 70 * k) * S, cen: true, alpha: 1 - k }); }
    else if (x.t === "cura") { spr(cx, "cura", 62 * S, gyp - 120 * S - k * 60 * S, 0, { w: 100 * S, cen: true, alpha: 1 - k * 0.8 }); }
    else if (x.t === "rayo") { cx.strokeStyle = "rgba(255,255,255,.95)"; cx.shadowColor = "#a78bfa"; cx.shadowBlur = 14; cx.lineWidth = 3 * S; cx.beginPath(); var bx2 = x.x1 * S, by2 = 0; cx.moveTo(bx2, 0); var ty = x.y1 * S, n = 6; for (var i = 1; i <= n; i++) { cx.lineTo(bx2 + (Math.random() - 0.5) * 26 * S * (i < n ? 1 : 0), ty * i / n); } cx.stroke(); cx.shadowBlur = 0; }
    else if (x.t === "aro") { cx.strokeStyle = x.c; cx.globalAlpha = 1 - k; cx.lineWidth = 5 * S; cx.beginPath(); cx.arc(x.x1 * S, x.y1 * S, (20 + k * (x.c === "#7dd3fc" ? 420 : 50)) * S, 0, 6.3); cx.stroke(); cx.globalAlpha = 1; }
    else if (x.t === "flash") { cx.fillStyle = "rgba(255,255,255," + (0.55 * (1 - k)) + ")"; cx.fillRect(0, 0, W, H); }
    else if (x.t === "meteoro") { var mx = (400 - 300 * k) * S, my = (-40 + (gy - 80) * k) * S, g2 = cx.createRadialGradient(mx, my, 4, mx, my, 50 * S); g2.addColorStop(0, "#fff"); g2.addColorStop(0.35, "#f97316"); g2.addColorStop(1, "rgba(220,38,38,0)"); if (!spr(cx, "meteoro", mx, my, 0, { w: 120 * S, cen: true })) { cx.fillStyle = g2; cx.beginPath(); cx.arc(mx, my, 50 * S, 0, 6.3); cx.fill(); } }
   });
   d.part.forEach(function (p) { cx.globalAlpha = Math.max(0, p.l * 1.5); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x * S, p.y * S, p.r * S, 0, 6.3); cx.fill(); }); cx.globalAlpha = 1;
   cx.textAlign = "center"; cx.font = "900 " + Math.round(20 * S) + "px 'Space Grotesk',Arial,sans-serif"; d.nums.forEach(function (n) { cx.globalAlpha = Math.min(1, n.t * 2); cx.fillStyle = n.c; cx.strokeStyle = "rgba(0,0,0,.6)"; cx.lineWidth = 4; cx.strokeText(n.txt, n.x * S, n.y * S); cx.fillText(n.txt, n.x * S, n.y * S); }); cx.globalAlpha = 1;
   if (d.fase === "intro") { cx.textAlign = "center"; cx.fillStyle = "#FBBF24"; cx.strokeStyle = "#3B0764"; cx.lineWidth = 7; cx.font = "900 " + Math.round(34 * S) + "px 'Space Grotesk',Arial,sans-serif"; var tx = (d.ola % 5 === 0 ? "¡JEFE! Oleada " : "Oleada ") + d.ola; cx.strokeText(tx, W / 2, H * 0.3); cx.fillText(tx, W / 2, H * 0.3); }
   cx.restore();
  }
  function dibujaCastillo(gyp) {
   var d = D, hp = d.muro / d.muroMax, ww = 100 * S;
   if (atOk()) {
    spr(cx, hp > 0.66 ? "castillo1" : hp > 0.33 ? "castillo2" : "castillo3", 36 * S, gyp + 6 * S, 214 * S);
    var bob0 = d.cast > 0 ? -Math.sin(d.cast * 12) * 4 : Math.sin(d.t * 3) * 2; var conMago = dibujaMago(cx, 60 * S, gyp + 14 * S, 142 * S, d.pz); if (!conMago) dibujaHeroe(cx, 52 * S, gyp + 12 * S + bob0 * S, 96 * S);
    if (d.cast > 0 && !conMago) { cx.fillStyle = "rgba(251,191,36," + d.cast + ")"; cx.beginPath(); cx.arc(82 * S, gyp - 70 * S, 12 * S * d.cast * 2, 0, 6.3); cx.fill(); }
    if (d.cong > 0) { cx.fillStyle = "rgba(125,211,252,.12)"; cx.fillRect(0, 0, cv.width, cv.height); }
    return;
   }
   cx.fillStyle = "#6b5b95"; cx.fillRect(0, gyp - 150 * S, ww, 150 * S); cx.fillStyle = "#7c6aa8"; cx.fillRect(0, gyp - 150 * S, ww, 8 * S);
   for (var i = 0; i < 5; i++) { cx.fillStyle = "#6b5b95"; cx.fillRect((i * 22 + 2) * S, gyp - 164 * S, 14 * S, 16 * S); }
   cx.strokeStyle = "rgba(0,0,0,.3)"; cx.lineWidth = 1.5; cx.beginPath(); for (var r = 0; r < 6; r++) { var y = gyp - (r * 25) * S; cx.moveTo(0, y); cx.lineTo(ww, y); for (var c = (r % 2 ? 0 : 1); c < 5; c++) { cx.moveTo(c * 25 * S, y); cx.lineTo(c * 25 * S, y - 25 * S); } } cx.stroke();
   cx.fillStyle = "#4c3b7a"; cx.fillRect(22 * S, gyp - 250 * S, 62 * S, 100 * S); cx.fillStyle = "#5b4891"; cx.fillRect(18 * S, gyp - 262 * S, 70 * S, 14 * S);
   cx.fillStyle = "#fbbf24"; cx.fillRect(46 * S, gyp - 215 * S, 14 * S, 22 * S);
   cx.strokeStyle = "#fbbf24"; cx.lineWidth = 3 * S; cx.beginPath(); cx.moveTo(53 * S, gyp - 262 * S); cx.lineTo(53 * S, gyp - 300 * S); cx.stroke(); cx.fillStyle = "#7c3aed"; cx.beginPath(); cx.moveTo(53 * S, gyp - 300 * S); cx.lineTo(82 * S, gyp - 290 * S); cx.lineTo(53 * S, gyp - 280 * S); cx.fill();
   if (hp < 0.66) { cx.strokeStyle = "rgba(0,0,0,.6)"; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(30 * S, gyp - 140 * S); cx.lineTo(44 * S, gyp - 100 * S); cx.lineTo(36 * S, gyp - 70 * S); cx.moveTo(70 * S, gyp - 120 * S); cx.lineTo(78 * S, gyp - 80 * S); cx.stroke(); }
   if (hp < 0.33) { cx.font = Math.round(34 * S) + "px serif"; cx.textAlign = "center"; cx.fillText("🔥", 60 * S, gyp - 150 * S + Math.sin(d.t * 8) * 3); cx.fillText("🔥", 20 * S, gyp - 164 * S); }
   /* arqueros y mago */
   cx.font = Math.round(24 * S) + "px serif"; cx.textAlign = "center"; for (var a = 0; a < Math.min(3, Math.ceil(d.up.arq / 2)); a++) cx.fillText("🏹", (10 + a * 24) * S, gyp - 168 * S);
   var bob = d.cast > 0 ? -Math.sin(d.cast * 12) * 4 : Math.sin(d.t * 3) * 2; dibujaHeroe(cx, 60 * S, gyp - 262 * S + bob * S + 2 * S, 96 * S);
   if (d.cast > 0) { cx.fillStyle = "rgba(251,191,36," + d.cast + ")"; cx.beginPath(); cx.arc(70 * S, gyp - 330 * S, 12 * S * d.cast * 2, 0, 6.3); cx.fill(); }
   if (d.cong > 0) { cx.fillStyle = "rgba(125,211,252,.12)"; cx.fillRect(0, 0, cv.width, cv.height); }
  }
  /* ---------- ciclo y fin ---------- */
  function ciclo(ts) { if (!corriendo) return; raf = requestAnimationFrame(ciclo); var dt = Math.min(0.05, (ts - ultimo) / 1000 || 0); ultimo = ts; if (!pausado && !D.fin) paso(dt); else if (D.pz) D.pz.t += dt; dibuja(); }
  function victoria() {
   pausado = true; D.pz = { n: "celebrate", t: 0 }; var c = document.createElement("div"); c.className = "rk-card"; c.id = "rk-vic";
   c.innerHTML = '<h2>🏆 ¡Defendiste el reino!</h2><p>Superaste las 10 oleadas y derrotaste al dragón. ¿Sigues defendiendo para batir tu récord?</p><button type="button" class="rk-btn" id="rk-seguir">Seguir defendiendo</button><button type="button" class="rk-btn sec" id="rk-term">Terminar y cobrar</button>';
   wrap.appendChild(c); tono([523, 659, 784, 1046], 0.4, 0.08);
   el("rk-seguir").onclick = function () { c.parentNode.removeChild(c); pausado = false; ultimo = performance.now(); D.fase = "tienda"; panelTienda(); };
   el("rk-term").onclick = function () { c.parentNode.removeChild(c); terminar(true); };
  }
  function terminar(gano) {
   var d = D; if (d.fin) return; d.fin = true; d.reto = null;
   var tarj = tarjetaFin(wrap, { titulo: gano ? "🏆 ¡Reino a salvo!" : "💥 ¡El castillo cayó!", sub: gano ? "Eres un gran defensor del reino." : "Los monstruos llegaron a la oleada " + d.ola + ".", stats: [["Oleadas superadas", d.hechas], ["Récord", Math.max(recAntes, d.hechas) + " oleadas"], ["Hechizos acertados", d.aci], ["Errores", d.err]], botones: '<button type="button" class="rk-btn" id="rk-otra">▶ Jugar otra vez</button><button type="button" class="rk-btn sec" id="rk-salir">Salir</button>' });
   el("rk-otra").onclick = function () { recAntes = Math.max(recAntes, rec("defensa"), d.hechas); desbloq = recAntes; empezar(); }; el("rk-salir").onclick = cerrar;
   var xp = darXP(Math.min(40, d.hechas * 4 + d.aci));
   reportar("defensa", { ola: d.hechas, seg: Math.max(5, Math.round(d.seg)), aciertos: d.aci, gano: !!gano }).then(function (r) {
    var p = el("rk-prem"); if (p) p.textContent = premioTexto(r, xp, "defensa");
    if (r && r.record_nuevo) { var nu = d.hechas, desb = []; Object.keys(HECHIZOS).forEach(function (k) { if (HECHIZOS[k].des > recAntes && HECHIZOS[k].des <= nu) desb.push(HECHIZOS[k].ic + " " + HECHIZOS[k].n); }); if (desb.length && p) p.textContent += " · 🔓 Nuevo poder: " + desb.join(", "); recAntes = nu; }
   });
  }
  function empezar() {
   var m = el("rk-card-menu"); if (m) m.parentNode.removeChild(m); var f = el("rk-fin"); if (f) f.parentNode.removeChild(f); var v = el("rk-vic"); if (v) v.parentNode.removeChild(v);
   medir(); D = nuevo(); pausado = false; empezarOla(); corriendo = true; ultimo = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(ciclo);
  }
  function togglePausa() {
   if (!D || D.fin) return; var p = el("rk-pausa"); if (p) { p.parentNode.removeChild(p); pausado = false; ultimo = performance.now(); return; }
   pausado = true; var c = document.createElement("div"); c.className = "rk-card"; c.id = "rk-pausa"; c.innerHTML = '<h2>⏸ Pausa</h2><button type="button" class="rk-btn" id="rk-cont">Continuar</button><button type="button" class="rk-btn sec" id="rk-sal2">Salir</button>'; wrap.appendChild(c);
   el("rk-cont").onclick = togglePausa; el("rk-sal2").onclick = cerrar;
  }
  function tecla(ev) { if (!el("rk-ov") || !D) return; var map = { "1": "fuego", "2": "rayo", "3": "hielo", "4": "cura", "5": "meteoro" }; if (map[ev.key]) abreReto(map[ev.key]); else if (ev.key === "p" || ev.key === "P") togglePausa(); }
  el("rk-p").onclick = togglePausa; el("rk-x").onclick = cerrar; document.addEventListener("keydown", tecla); window.addEventListener("resize", medir);
  function visib() { if (document.hidden && D && !D.fin && !pausado && el("rk-ov")) togglePausa(); } document.addEventListener("visibilitychange", visib);
  ACTIVO = { parar: function () { corriendo = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", tecla); window.removeEventListener("resize", medir); document.removeEventListener("visibilitychange", visib); } };
  medir(); D = nuevo(); D.fin = true; D.fase = "menu"; corriendo = true; raf = requestAnimationFrame(ciclo);
  var menu = document.createElement("div"); menu.className = "rk-card"; menu.id = "rk-card-menu";
  var poderes = Object.keys(HECHIZOS).map(function (k) { var s = HECHIZOS[k]; return '<li>' + s.ic + ' <b>' + s.n + '</b> — ' + ({ fuego: "traduce la palabra", rayo: "ordena la oración", hielo: "completa la palabra o el verbo", cura: "completa la oración", meteoro: "ordena la oración (se carga con 5 aciertos)" })[k] + (s.des > desbloq ? ' <small>🔒 oleada ' + s.des + '</small>' : '') + '</li>'; }).join("");
  menu.innerHTML = '<h2>🏰 DEFENSA DEL REINO</h2><p>Los monstruos atacan tu castillo. Lanza hechizos resolviendo retos de inglés. Nivel: <b>' + esc(nivelNombre()) + '</b></p><ul>' + poderes + '</ul><p>Tu récord: <b>' + recAntes + ' oleadas</b> · Meta: 10 oleadas y vencer al dragón</p><button type="button" class="rk-btn" id="rk-go">▶ ¡DEFENDER!</button><button type="button" class="rk-btn sec" id="rk-sal">Salir</button>';
  wrap.appendChild(menu); el("rk-go").onclick = empezar; el("rk-sal").onclick = cerrar;
  panel.innerHTML = '<div class="rk-msg">Tus hechizos aparecerán aquí</div>';
 };

})();
