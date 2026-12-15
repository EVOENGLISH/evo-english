/* ==========================================================================
   TELEMETRÍA LIGERA — alimenta el panel de analítica del maestro
   - Guarda (en el celular) cuánto estudió el alumno, cuántas preguntas
     contestó/acertó y cuáles falla más, y los errores técnicos de la app.
   - Se envía a Supabase cada ~60 s y al cerrar la pestaña. Nunca bloquea ni
     rompe la app: todo va dentro de try/catch y falla en silencio.
   - Las preguntas falladas se guardan SIN nombre de alumno (solo sumas).
   ========================================================================== */
(function () {
 var VERSION = "v108", MAXERR = 6;
 var pend = { xp: 0, lec: 0, preg: 0, acc: 0, seg: 0, con: 0 }, fallos = {}, errs = [], vistos = {}, nErr = 0, toque = Date.now();
 function usuario() { var u = window.USUARIO_ACTUAL; return (u && u.rol == "alumno" && u.usuario) ? u.usuario : null; }
 function repo() { return (typeof StudentRepository !== "undefined") ? StudentRepository : null; }
 function clave(u) { return "evo_tel_" + u; }
 function guardar() { var u = usuario(); if (!u) return; try { localStorage.setItem(clave(u), JSON.stringify({ p: pend, f: fallos })); } catch (_) {} }
 function cargar() { var u = usuario(); if (!u) return; try { var d = JSON.parse(localStorage.getItem(clave(u)) || "null"); if (d) { for (var k in pend) pend[k] += (d.p && d.p[k]) || 0; for (var f in (d.f || {})) { var x = d.f[f]; if (!fallos[f]) fallos[f] = x; else { fallos[f].i += x.i; fallos[f].f += x.f; } } localStorage.removeItem(clave(u)); } } catch (_) {} }

 var api = {
  xp: function (n) { try { pend.xp += n | 0; guardar(); } catch (_) {} },
  leccion: function () { try { pend.lec++; guardar(); } catch (_) {} },
  pregunta: function (run, s, ok, texto, idx) {
   try {
    if (!run || !run.u) return;
    var primera = run.att === undefined ? true : run.att <= 1;
    if (primera || idx != null) { pend.preg++; if (ok) pend.acc++; }
    var k = (run.lv || "A1") + "|" + run.u.n + "|" + (run.i + 1) + "|" + run.k + (idx != null ? "|" + idx : "");
    var f = fallos[k] || (fallos[k] = { k: k, n: run.lv || "A1", l: "Unidad " + run.u.n + " · Lección " + (run.i + 1), t: String(texto || s.q || s.t || "").slice(0, 240), i: 0, f: 0 });
    f.i++; if (!ok) f.f++;
    guardar();
   } catch (_) {}
  },
  error: function (mensaje, origen) {
   try {
    mensaje = String(mensaje || "").slice(0, 300); origen = String(origen || "").slice(0, 200);
    if (!mensaje || /ResizeObserver|Script error|Non-Error promise|NetworkError|Failed to fetch|Load failed|AbortError|NotAllowedError|play\(\) request|supabase|jsdelivr|accounts\.google|extension:/i.test(mensaje + " " + origen)) return;
    var h = mensaje + "|" + origen; if (vistos[h] || nErr >= MAXERR) return; vistos[h] = 1; nErr++;
    errs.push({ mensaje: mensaje, origen: origen, ruta: String(location.hash || "").slice(0, 80), navegador: String(navigator.userAgent || "").replace(/^Mozilla\/5\.0 /, "").slice(0, 120), version: VERSION });
   } catch (_) {}
  },
  flush: function () {
   try {
    var r = repo(), u = usuario(); if (!r) return;
    if (u && r.reportarLatido && pend.con >= 15) {
     var dc = pend.con; pend.con = 0;
     r.reportarLatido(u, dc).then(function (ok) { if (!ok) { pend.con += dc; guardar(); } }).catch(function () { pend.con += dc; });
    }
    if (u && r.reportarActividad && (pend.xp || pend.lec || pend.preg || pend.seg >= 15)) {
     var d = { xp: pend.xp, lec: pend.lec, preg: pend.preg, acc: pend.acc, seg: pend.seg };
     pend.xp = 0; pend.lec = 0; pend.preg = 0; pend.acc = 0; pend.seg = 0;
     r.reportarActividad(u, d).then(function (ok) { if (!ok) { for (var k in d) pend[k] += d[k]; guardar(); } }).catch(function () { for (var k in d) pend[k] += d[k]; });
    }
    var ks = Object.keys(fallos);
    if (u && r.reportarFallos && ks.length) {
     var items = ks.slice(0, 40).map(function (k) { return fallos[k]; }); ks.slice(0, 40).forEach(function (k) { delete fallos[k]; });
     r.reportarFallos(u, items).then(function (ok) { if (!ok) items.forEach(function (x) { var y = fallos[x.k]; if (!y) fallos[x.k] = x; else { y.i += x.i; y.f += x.f; } }); }).catch(function () {});
    }
    if (r.reportarError && errs.length) {
     var lote = errs.splice(0, errs.length);
     lote.forEach(function (e) { r.reportarError(u, e).catch(function () {}); });
    }
    guardar();
   } catch (_) {}
  }
 };
 window.EvoTel = api;

 ["pointerdown", "keydown", "touchstart"].forEach(function (ev) { window.addEventListener(ev, function () { toque = Date.now(); }, { passive: true }); });
 setInterval(function () { try { if (document.visibilityState === "visible" && Date.now() - toque < 90000 && usuario()) { pend.seg += 15; } if (document.visibilityState === "visible" && usuario()) { pend.con += 15; } } catch (_) {} }, 15000);
 setInterval(function () { cargar(); api.flush(); }, 30000);
 setTimeout(function () { cargar(); api.flush(); }, 8000);
 document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") api.flush(); });
 window.addEventListener("pagehide", function () { api.flush(); });
 window.addEventListener("error", function (e) {
  if (e && e.target && e.target !== window && e.target.src) { return; } // fallos de carga de recursos: ruido
  api.error(e && e.message, (e && e.filename ? String(e.filename).split("/").pop() : "") + ":" + (e && e.lineno));
 });
 window.addEventListener("unhandledrejection", function (e) {
  var r = e && e.reason; api.error(r && (r.message || r.toString && r.toString()), "promesa");
 });
})();
