/* ==========================================================================
   CLASIFICACIÓN MUNDIAL EVO
   - Todos los alumnos participan (sin importar la edad), pero al mundo SOLO
     se muestra un APODO + país + rango. Nunca el nombre real ni el usuario.
   - Cada quien puede cambiar su apodo/país o esconderse (Perfil mundial).
   - Pestañas: Mundo / Mi país · Semana / Temporada / Siempre · Batalla de países.
   - Se actualiza sola cada 30 s mientras la pantalla está abierta.
   - Deja listo el lugar para las futuras "Batallas de preguntas".
   Usa globals de index.html: PROG, PROG_KEY, esc, ic, crumbs, rangoDe,
   LIGAS, USUARIO_ACTUAL y StudentRepository (supabaseRepo.js).
   ========================================================================== */
(function () {
 var PAISES = [["MX","México"],["US","Estados Unidos"],["CO","Colombia"],["AR","Argentina"],["PE","Perú"],["CL","Chile"],["VE","Venezuela"],["EC","Ecuador"],["BO","Bolivia"],["PY","Paraguay"],["UY","Uruguay"],["BR","Brasil"],["GT","Guatemala"],["SV","El Salvador"],["HN","Honduras"],["NI","Nicaragua"],["CR","Costa Rica"],["PA","Panamá"],["CU","Cuba"],["DO","Rep. Dominicana"],["PR","Puerto Rico"],["ES","España"],["PT","Portugal"],["FR","Francia"],["DE","Alemania"],["IT","Italia"],["GB","Reino Unido"],["IE","Irlanda"],["NL","Países Bajos"],["SE","Suecia"],["NO","Noruega"],["CH","Suiza"],["PL","Polonia"],["UA","Ucrania"],["RU","Rusia"],["TR","Turquía"],["CA","Canadá"],["AU","Australia"],["NZ","Nueva Zelanda"],["JP","Japón"],["KR","Corea del Sur"],["CN","China"],["IN","India"],["PH","Filipinas"],["ID","Indonesia"],["VN","Vietnam"],["TH","Tailandia"],["SA","Arabia Saudita"],["AE","Emiratos Árabes"],["EG","Egipto"],["MA","Marruecos"],["NG","Nigeria"],["ZA","Sudáfrica"],["KE","Kenia"]];
 var ADJ = ["Veloz","Audaz","Fiero","Astuto","Agil","Epico","Genial","Bravo","Listo","Crack"];
 var NOM = ["Lobo","Halcon","Tigre","Aguila","Puma","Jaguar","Condor","Delfin","Zorro","Oso"];
 var MUN = { periodo: "semana", alcance: "mundo", timer: null, prev: {}, cargadoPara: null, ultimo: null };

 function flagEmo(c) { if (!c || c.length !== 2) return "🌍"; var A = 0x1F1E6; return String.fromCodePoint(A + c.charCodeAt(0) - 65, A + c.charCodeAt(1) - 65); }
 /* Bandera real (imagen incluida en iconos.js); si no hay, cae al emoji. */
 function flag(c, w) { w = w || 24; var u = window.EVO_FLAG && c && window.EVO_FLAG[c]; return u ? '<img class="flagi" src="' + u + '" width="' + w + '" height="' + Math.round(w * 0.75) + '" alt="' + c + '" draggable="false">' : flagEmo(c); }
 function nombrePais(c) { for (var i = 0; i < PAISES.length; i++) if (PAISES[i][0] === c) return PAISES[i][1]; return c || "Mundo"; }
 function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
 function genApodo() { return rnd(NOM) + rnd(ADJ) + (100 + Math.floor(Math.random() * 900)); }
 function el(id) { return document.getElementById(id); }
 function usuario() { var u = window.USUARIO_ACTUAL; return (u && u.rol == "alumno" && u.usuario) ? u.usuario : null; }
 function guardarLocal() { try { localStorage.setItem(PROG_KEY, JSON.stringify(PROG)); } catch (_) {} }
 function repoOk() { return typeof StudentRepository !== "undefined" && StudentRepository.actualizarMundial; }

 /* ---------- sincronización: se llama desde sincronizarProgresoNube ---------- */
 function datosEnvio() {
  return { pais: PROG.pais || null, apodo: PROG.apodo, rp: PROG.rp || 0, xpSem: PROG.xpSem || 0, semId: PROG.sem || null,
   tempId: PROG.temp || null, liga: PROG.liga || 0, oculto: !!PROG.mundialOculto };
 }
 function enviar(u, intento) {
  return StudentRepository.actualizarMundial(u, datosEnvio()).then(function (r) {
   if (r && r.ok) return r;
   if (r && r.error === "apodo_ocupado" && PROG.apodoAuto && intento < 6) { PROG.apodo = genApodo(); guardarLocal(); return enviar(u, intento + 1); }
   if (r && (r.error === "apodo_no_permitido" || r.error === "apodo_invalido") && PROG.apodoAuto && intento < 6) { PROG.apodo = genApodo(); guardarLocal(); return enviar(u, intento + 1); }
   return r;
  });
 }
 function sincronizar() {
  var u = usuario(); if (!u || !repoOk()) return Promise.resolve(null);
  var paso = (MUN.cargadoPara === u) ? Promise.resolve() : StudentRepository.perfilMundial(u).then(function (p) {
   if (!p || !p.ok) return;
   MUN.cargadoPara = u;
   if (p.apodo) { PROG.apodo = p.apodo; PROG.apodoAuto = false; }
   if (p.pais) { PROG.pais = p.pais; PROG.paisElegido = true; }
   PROG.mundialOculto = !!p.oculto; guardarLocal();
  });
  return paso.then(function () {
   if (MUN.cargadoPara !== u) return null; // sin conexión: no mandamos nada todavía
   if (!PROG.apodo) { PROG.apodo = genApodo(); PROG.apodoAuto = true; guardarLocal(); }
   return enviar(u, 0);
  }).catch(function () { return null; });
 }

 /* ---------- CSS ---------- */
 var css = document.createElement("style");
 css.textContent = ".mun-hero{background:linear-gradient(135deg,#0B3D91,#2563EB 55%,#7C3AED);color:#fff;border-radius:22px;padding:18px;margin-bottom:12px;position:relative;overflow:hidden}" +
  ".mun-hero h1{color:#fff;margin:0 0 4px;font-size:24px}.mun-hero p{margin:0;opacity:.9;font-size:14px}.mun-globo{position:absolute;right:-6px;top:-10px;font-size:84px;opacity:.28;animation:munSpin 18s linear infinite}" +
  "@keyframes munSpin{to{transform:rotate(360deg)}}" +
  ".mun-tabs{display:flex;gap:8px;margin:8px 0;flex-wrap:wrap}.mun-tab{flex:1;min-width:0;border:2px solid var(--line);background:var(--s1);color:inherit;border-radius:14px;padding:10px 8px;font:700 14px 'Space Grotesk',Arial,sans-serif;cursor:pointer}" +
  ".mun-tab.on{border-color:#2563EB;background:#EAF1FF;color:#0B3D91}" +
  ".mun-chips{display:flex;gap:8px;margin:6px 0 12px;overflow-x:auto}.mun-chip{border:0;background:var(--s2);color:inherit;border-radius:99px;padding:8px 14px;font:700 13px 'Space Grotesk',Arial,sans-serif;white-space:nowrap;cursor:pointer}.mun-chip.on{background:#2563EB;color:#fff}" +
  ".mun-me{display:flex;align-items:center;gap:12px;background:linear-gradient(180deg,#EFF5FF,var(--s1));border:2px solid #2563EB;border-radius:18px;padding:12px 14px;margin-bottom:12px}.mun-me b{font-size:17px}.mun-me small{color:var(--mut)}" +
  ".mun-me .mun-pos{font:800 26px 'Space Grotesk',Arial,sans-serif;color:#2563EB;min-width:64px;text-align:center}" +
  ".mun-up{color:#16A34A;font-weight:800}.mun-down{color:#DC2626;font-weight:800}" +
  ".mun-pod{display:flex;align-items:flex-end;justify-content:center;gap:8px;margin:14px 0 6px}.mun-p{flex:1;max-width:130px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:2px}" +
  ".mun-p .av{line-height:1;font-size:30px}.mun-p .nm{font:700 13px 'Space Grotesk',Arial,sans-serif;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mun-p .vl{font-size:12px;color:var(--mut)}" +
  ".mun-p .bar{width:100%;border-radius:14px 14px 0 0;display:flex;align-items:flex-start;justify-content:center;padding-top:8px;font-size:26px;transform-origin:bottom;animation:munGrow .7s cubic-bezier(.2,.9,.3,1.2) both}" +
  ".mun-p.p1 .bar{height:110px;background:linear-gradient(180deg,#FFD54A,#F5A623)}.mun-p.p2 .bar{height:80px;background:linear-gradient(180deg,#D9DEE6,#9AA6B5)}.mun-p.p3 .bar{height:60px;background:linear-gradient(180deg,#E8B27A,#B4691F)}" +
  ".mun-p.p1 .av{animation:munBob 1.6s ease-in-out infinite}" +
  "@keyframes munGrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}@keyframes munBob{50%{transform:translateY(-6px)}}" +
  ".mun-row{display:flex;align-items:center;gap:10px;padding:11px 8px;border-top:1px solid var(--line);animation:munIn .35s ease both}.mun-row:first-child{border-top:0}" +
  ".mun-row.yo{background:#EFF5FF;border-radius:12px;border-top-color:transparent}.mun-row .ps{min-width:38px;text-align:center;font:800 14px 'Space Grotesk',Arial,sans-serif;color:var(--mut)}" +
  ".mun-row .fl{font-size:22px}.mun-row .nm{flex:1;min-width:0;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mun-row .nm small{display:block;color:var(--mut);font-weight:500;font-size:12px}" +
  ".mun-row .vl{font:800 14px 'Space Grotesk',Arial,sans-serif}.mun-row .rc{font-size:12px;color:var(--mut);display:block;text-align:right}" +
  "@keyframes munIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}" +
  ".mun-sec{font:800 18px 'Space Grotesk',Arial,sans-serif;margin:22px 0 10px;display:flex;justify-content:space-between;align-items:center}" +
  ".mun-pais{display:flex;align-items:center;gap:8px;margin:8px 0;font-size:14px}.mun-pais .t{flex:1;min-width:0}.mun-pais .b{height:12px;border-radius:99px;background:var(--s2);overflow:hidden;margin-top:4px}" +
  ".mun-pais .b i{display:block;height:100%;width:var(--w);background:linear-gradient(90deg,#2563EB,#7C3AED);border-radius:99px;animation:munBarra .9s ease both}@keyframes munBarra{from{width:0}}" +
  ".mun-batalla{border:2px dashed #7C3AED;background:linear-gradient(135deg,#F6F0FF,var(--s1));border-radius:18px;padding:16px;margin-top:18px;text-align:center}.mun-batalla b{font:800 18px 'Space Grotesk',Arial,sans-serif;color:#6D28D9}" +
  ".mun-batalla button{margin-top:10px;opacity:.6}.mun-live{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--mut)}.mun-live i{width:8px;height:8px;border-radius:50%;background:#16A34A;animation:munPulse 1.4s infinite}@keyframes munPulse{50%{opacity:.25}}" +
  ".mun-modal{position:fixed;inset:0;background:rgba(5,12,30,.6);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}" +
  ".mun-card{background:var(--s1,#fff);color:inherit;border-radius:22px;padding:20px;max-width:380px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.4);max-height:92vh;overflow:auto}" +
  ".mun-card h3{margin:0 0 6px;font-size:20px}.mun-card label{display:block;font-weight:700;font-size:13px;margin:12px 0 4px}.mun-card select,.mun-card input[type=text]{width:100%;padding:12px;border-radius:12px;border:2px solid var(--line);background:var(--s2,#f4f6fa);color:inherit;font-size:16px;box-sizing:border-box}" +
  ".mun-card .fila{display:flex;gap:8px}.mun-card .fila button{flex:0 0 auto}.mun-msg{min-height:20px;font-size:13px;color:#DC2626;margin-top:8px}.mun-card .chk{display:flex;gap:8px;align-items:flex-start;margin-top:14px;font-size:13px;font-weight:500}" +
  "@media (prefers-reduced-motion: reduce){.mun-globo,.mun-p .bar,.mun-p.p1 .av,.mun-row,.mun-pais .b i{animation:none}}";
 document.head.appendChild(css);

 /* ---------- modal de perfil mundial ---------- */
 function abrirPerfil(primeraVez) {
  var u = usuario(); if (!u) return;
  if (el("mun-modal")) return;
  var opts = '<option value="">🌍 Prefiero no decirlo</option>' + PAISES.map(function (p) { return '<option value="' + p[0] + '"' + (PROG.pais === p[0] ? " selected" : "") + ">" + flagEmo(p[0]) + " " + esc(p[1]) + "</option>"; }).join("");
  var m = document.createElement("div"); m.className = "mun-modal"; m.id = "mun-modal";
  m.innerHTML = '<div class="mun-card" role="dialog" aria-modal="true"><h3>' + eIco("mundo", 28, "🌍") + ' Tu perfil mundial</h3>' +
   '<p style="margin:0;font-size:14px;opacity:.85">Compites con alumnos de todo el mundo. <b>Tu nombre real nunca se muestra</b>: solo tu apodo, tu país y tu rango.</p>' +
   '<label for="mun-pais">¿De qué país eres?</label><select id="mun-pais">' + opts + '</select>' +
   '<label for="mun-apodo">Tu apodo (3 a 16 letras o números)</label><div class="fila"><input type="text" id="mun-apodo" maxlength="16" autocomplete="off" value="' + esc(PROG.apodo || genApodo()) + '"><button type="button" class="btn ghost" id="mun-dado" aria-label="Apodo al azar">🎲</button></div>' +
   '<label class="chk"><input type="checkbox" id="mun-oculto"' + (PROG.mundialOculto ? " checked" : "") + '><span>Ocultarme de la clasificación mundial (nadie me verá, pero tampoco aparezco en el ranking)</span></label>' +
   '<div class="mun-msg" id="mun-msg" role="alert"></div>' +
   '<div style="display:flex;gap:8px;margin-top:10px"><button type="button" class="btn" id="mun-guardar" style="flex:1">Guardar</button><button type="button" class="btn ghost" id="mun-cerrar">' + (primeraVez ? "Ahora no" : "Cerrar") + '</button></div></div>';
  document.body.appendChild(m);
  function cerrar() { if (primeraVez && !PROG.paisElegido) { PROG.mundialSaltado = true; guardarLocal(); } m.remove(); }
  el("mun-cerrar").onclick = cerrar;
  m.addEventListener("click", function (e) { if (e.target === m) cerrar(); });
  el("mun-dado").onclick = function () { el("mun-apodo").value = genApodo(); };
  el("mun-guardar").onclick = function () {
   var ap = el("mun-apodo").value.trim(), pa = el("mun-pais").value, ocu = el("mun-oculto").checked, msg = el("mun-msg");
   if (!/^[A-Za-z0-9_ ñÑáéíóúÁÉÍÓÚ]{3,16}$/.test(ap)) { msg.textContent = "El apodo debe tener de 3 a 16 letras, números o _."; return; }
   if (!repoOk()) { msg.textContent = "Necesitas conexión para guardar."; return; }
   msg.style.color = "inherit"; msg.textContent = "Guardando…";
   var prev = { apodo: PROG.apodo, pais: PROG.pais, oc: PROG.mundialOculto, auto: PROG.apodoAuto };
   PROG.apodoAuto = false; PROG.apodo = ap; PROG.pais = pa || null; PROG.mundialOculto = ocu;
   enviar(u, 0).then(function (r) {
    msg.style.color = "#DC2626";
    if (r && r.ok) { PROG.apodoAuto = false; PROG.paisElegido = true; MUN.cargadoPara = u; guardarLocal(); m.remove(); recargar(); return; }
    PROG.apodo = prev.apodo; PROG.pais = prev.pais; PROG.mundialOculto = prev.oc; PROG.apodoAuto = prev.auto;
    var e = r && r.error;
    msg.textContent = e === "apodo_ocupado" ? "Ese apodo ya lo usa alguien. Prueba otro 🎲" : (e === "apodo_no_permitido" ? "Ese apodo no está permitido. Elige otro." : (e === "apodo_invalido" ? "Usa 3 a 16 letras, números o _." : "No se pudo guardar. Revisa tu conexión."));
   });
  };
 }

 /* ---------- vista ---------- */
 function medalla(i) { return eIco("podio-" + i, 40, i === 1 ? "🥇" : i === 2 ? "🥈" : "🥉"); }
 function unidad() { return MUN.periodo === "temporada" ? "pts" : "XP"; }
 function rangoDeFila(f) { var r = rangoDe(f.rp || 0); return rIco(r, 16) + " " + r.n + (r.div ? " " + r.div : ""); }
 function filaHTML(f, i) {
  return '<div class="mun-row' + (f.es_yo ? " yo" : "") + '" style="animation-delay:' + Math.min(i, 14) * 40 + 'ms"><span class="ps">#' + f.pos + '</span><span class="fl">' + flag(f.pais, 28) + '</span>' +
   '<span class="nm">' + esc(f.apodo) + (f.es_yo ? " (tú)" : "") + '<small>' + rangoDeFila(f) + ' · Nivel ' + esc(f.nivel || "A1") + ' · ' + rachaIco(f.racha || 0, 14) + ' ' + (f.racha || 0) + '</small></span>' +
   '<span class="vl">' + f.valor + ' ' + unidad() + '</span></div>';
 }
 function podioHTML(lista) {
  var t = lista.filter(function (f) { return f.pos <= 3; }); if (!t.length) return "";
  var por = {}; t.forEach(function (f) { por[f.pos] = f; });
  return '<div class="mun-pod">' + [2, 1, 3].map(function (n) {
   var f = por[n]; if (!f) return '<div class="mun-p p' + n + '"></div>';
   return '<div class="mun-p p' + n + '"><span class="av">' + flag(f.pais, 46) + '</span><span class="nm">' + esc(f.apodo) + '</span><span class="vl">' + f.valor + ' ' + unidad() + '</span><div class="bar">' + medalla(n) + '</div></div>';
  }).join("") + '</div>';
 }
 function controles() {
  var p = MUN.periodo, a = MUN.alcance;
  var chip = function (k, t) { return '<button type="button" class="mun-chip' + (p === k ? " on" : "") + '" data-per="' + k + '">' + t + '</button>'; };
  return '<div class="mun-tabs"><button type="button" class="mun-tab' + (a === "mundo" ? " on" : "") + '" data-alc="mundo">' + eIco("mundo", 20, "🌍") + ' Mundo</button><button type="button" class="mun-tab' + (a === "pais" ? " on" : "") + '" data-alc="pais">' + (PROG.pais ? flag(PROG.pais, 22) + " " + esc(nombrePais(PROG.pais)) : "🏳️ Mi país") + '</button></div>' +
   '<div class="mun-chips">' + chip("semana", "Esta semana") + chip("temporada", eIco("bandera", 16, "🏁") + " Temporada") + chip("siempre", "Siempre") + '</div>';
 }
 function shell() {
  return crumbs([["Progreso", "#/progreso"], ["Clasificación mundial"]]) +
   '<div class="mun-hero"><span class="mun-globo">' + eIco("mundo", 96, "🌍") + '</span><h1>Clasificación mundial</h1><p>Compite con alumnos de todo el planeta. ¡Sube de rango y representa a tu país!</p></div>' +
   '<div id="mun-root"><div id="mun-ctrl">' + controles() + '</div><div id="mun-me"></div><div class="card" id="mun-body" style="padding:8px 12px"><p class="es2">Cargando clasificación…</p></div>' +
   '<div id="mun-paises"></div>' +
   '<div class="mun-batalla"><b>' + eIco("batalla", 30, "⚔️") + ' Batallas de preguntas <span style="background:#FFD60A;color:#3B2A00;font:800 11px Arial;border-radius:99px;padding:3px 9px;margin-left:6px">BETA</span></b><p style="margin:6px 0 0;font-size:14px">Duelo de 10 preguntas contra tu tutor. Muy pronto: retos contra otros alumnos y trofeos.</p><a class="btn" href="#/batalla" style="display:inline-block;margin-top:10px;text-decoration:none;opacity:1">¡Jugar ahora!</a></div>' +
   '<p style="text-align:center;margin-top:16px"><span class="mun-live"><i></i> En vivo · se actualiza sola</span></p>' +
   '<button type="button" class="btn ghost" id="mun-editar" style="width:100%;margin-top:8px">✏️ Mi perfil mundial (apodo, país, privacidad)</button></div>';
 }
 function recargar() { if (el("mun-root")) { var c = el("mun-ctrl"); if (c) c.innerHTML = controles(); cargar(false); } }

 function cargar(auto) {
  var body = el("mun-body"); if (!body) return;
  var u = usuario();
  if (!u) { body.innerHTML = '<p class="es2">Inicia sesión como alumno para ver la clasificación mundial.</p>'; return; }
  if (!repoOk()) { body.innerHTML = '<p class="es2">La clasificación necesita conexión con la nube.</p>'; return; }
  if (MUN.alcance === "pais" && !PROG.pais) { body.innerHTML = '<p class="es2">Elige tu país en tu perfil mundial para ver a tus compatriotas.</p>'; return; }
  evoTick();
  var key = MUN.periodo + "|" + MUN.alcance, tok = (MUN.ultimo = {});
  sincronizar().then(function () {
   return Promise.all([StudentRepository.obtenerMundial(u, MUN.periodo, MUN.alcance === "pais" ? PROG.pais : null, 50), StudentRepository.obtenerPaises(MUN.periodo, 10)]);
  }).then(function (res) {
   if (MUN.ultimo !== tok || !el("mun-body")) return; // el alumno ya cambió de pestaña
   var r = res[0], paises = res[1], b = el("mun-body");
   if (!r.ok) { if (!auto) b.innerHTML = '<p class="es2">No se pudo conectar con la nube. Intenta de nuevo en un momento.</p>'; return; }
   var lista = r.lista, yo = lista.filter(function (f) { return f.es_yo; })[0];
   var me = el("mun-me");
   if (yo) {
    var prev = MUN.prev[key], d = prev ? prev - yo.pos : 0;
    var delta = d > 0 ? ' <span class="mun-up">' + eIco("sube", 16, "▲") + ' ' + d + '</span>' : (d < 0 ? ' <span class="mun-down">' + eIco("baja", 16, "▼") + ' ' + (-d) + '</span>' : "");
    me.innerHTML = '<div class="mun-me"><span class="mun-pos">#' + yo.pos + '</span><div style="flex:1;min-width:0"><b>' + flag(yo.pais, 24) + ' ' + esc(yo.apodo) + delta + '</b><br><small>' + rangoDeFila(yo) + ' · de ' + yo.total + ' jugadores</small></div></div>';
    if (!PROG.mundialPos) PROG.mundialPos = {}; PROG.mundialPos[key] = yo.pos; guardarLocal();
   } else {
    me.innerHTML = '<div class="mun-me"><span class="mun-pos">' + eIco("xp", 40, "🚀") + '</span><div><b>' + (PROG.mundialOculto ? "Estás oculto del ranking" : "Todavía no apareces aquí") + '</b><br><small>' + (PROG.mundialOculto ? "Cambia tu privacidad abajo para competir." : "Haz una lección y entra a la lista de " + (MUN.periodo === "semana" ? "esta semana." : "hoy.")) + '</small></div></div>';
   }
   if (!lista.length) { b.innerHTML = '<p class="es2">Todavía nadie en esta lista. ¡Sé el primero en aparecer! 🏆</p>'; }
   else {
    var resto = lista.filter(function (f) { return f.pos > 3; }), html = podioHTML(lista);
    var fuera = resto.filter(function (f, i) { return i > 0 && f.pos - resto[i - 1].pos > 1; })[0];
    html += resto.map(function (f, i) { return (fuera && f === fuera ? '<div style="text-align:center;color:var(--mut)">···</div>' : "") + filaHTML(f, i); }).join("");
    b.innerHTML = html;
   }
   var pb = el("mun-paises");
   if (pb) {
    var ps = (paises && paises.ok) ? paises.lista : [];
    pb.innerHTML = ps.length ? '<div class="mun-sec">' + eIco("bandera", 24, "🏴") + ' Batalla de países</div><div class="card">' + ps.map(function (p, i) {
     var max = ps[0].puntos || 1, w = Math.max(6, Math.round(p.puntos / max * 100));
     return '<div class="mun-pais"><span>' + flag(p.pais, 34) + '</span><div class="t"><b>' + (i + 1) + '. ' + esc(nombrePais(p.pais)) + '</b> <small style="color:var(--mut)">· ' + p.jugadores + ' jug.</small><div class="b"><i style="--w:' + w + '%"></i></div></div><b>' + p.puntos + '</b></div>';
    }).join("") + '</div>' : "";
   }
  }).catch(function () { var b = el("mun-body"); if (b && !auto) b.innerHTML = '<p class="es2">No se pudo conectar con la nube. Intenta de nuevo en un momento.</p>'; });
 }

 function vista() {
  MUN.prev = JSON.parse(JSON.stringify(PROG.mundialPos || {}));
  clearInterval(MUN.timer);
  MUN.timer = setInterval(function () { if (!el("mun-root")) { clearInterval(MUN.timer); return; } cargar(true); }, 30000);
  setTimeout(function () {
   var root = el("mun-root"); if (!root) return;
   root.addEventListener("click", function (e) {
    var t = e.target.closest("[data-per],[data-alc],#mun-editar"); if (!t) return;
    if (t.id === "mun-editar") { abrirPerfil(false); return; }
    if (t.dataset.alc) {
     if (t.dataset.alc === "pais" && !PROG.pais) { abrirPerfil(false); return; }
     MUN.alcance = t.dataset.alc;
    }
    if (t.dataset.per) MUN.periodo = t.dataset.per;
    el("mun-ctrl").innerHTML = controles(); el("mun-body").innerHTML = '<p class="es2">Cargando…</p>'; cargar(false);
   });
   cargar(false);
   if (usuario() && !PROG.paisElegido && !PROG.mundialSaltado) abrirPerfil(true);
  }, 0);
  return shell();
 }

 window.EvoMundial = { vista: vista, abrirPerfil: abrirPerfil, sincronizar: sincronizar, flag: flag };
})();
