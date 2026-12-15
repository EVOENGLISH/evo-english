/* ==========================================================================
   PANEL DE CONTROL EVO — administración de alumnos y configuración
   ==========================================================================
   Archivo independiente: sólo se activa cuando inicia sesión la cuenta
   "admin" (ver loginOnboarding.js -> entrarComo). No toca el motor de
   Lecciones ni el de Aventura.

   ALUMNOS EN LA NUBE (Supabase): desde la integración con Supabase, la
   lista de alumnos y sus datos viven en la tabla "alumnos" de tu proyecto
   (ver supabaseRepo.js / StudentRepository), NO sólo en este navegador.
   Por eso todas las llamadas de este panel a LoginOnboarding.usuarios.*
   son asíncronas (usan async/await): tienen que esperar la respuesta de
   la nube (o, si no hay conexión, la última copia guardada localmente).
   Mientras se espera esa respuesta, la tabla muestra "Cargando…" en vez
   de quedar vacía o congelada.

   Estructura interna:
     1) RENDER — layout general del panel (secciones)
     2) SECCIÓN — Registrar nuevo alumno
     3) SECCIÓN — Tabla de alumnos + acciones (password/pausar/eliminar)
     4) SECCIÓN — Configuración del sistema (teléfono, voice id)
     5) API PÚBLICA (mostrar)
   ========================================================================== */
var PanelAdmin = (function () {
 "use strict";

 var cbs = { modoAlumno: function () {}, cerrarSesion: function () {} };

 function panel() {
  var el = document.getElementById("admin-overlay");
  if (!el) { el = document.createElement("div"); el.id = "admin-overlay"; document.body.appendChild(el); }
  return el;
 }

 /* ---------------------------------------------------------------------
  * 1) RENDER — layout general
  * --------------------------------------------------------------------- */
 // render() dibuja el panel de inmediato (con la tabla de alumnos en
 // estado "Cargando…") y luego, sin bloquear la pantalla, pide la lista
 // real a la nube y la pinta cuando llega (ver cargarTablaInicial()).
 function render() {
  var c = LoginOnboarding.config.leer();
  panel().innerHTML =
   '<div class="pa-wrap">'
   + '<header class="pa-top">'
   + '<div class="pa-brand">' + wolf(40) + '<b>Panel de Control EVO</b></div>'
   + '<div class="pa-topbtns">'
   + '<button type="button" class="pa-btn pa-btn-ghost" data-a="pa-clase">⚔️ Batalla de clase</button>'
   + '<button type="button" class="pa-btn pa-btn-ghost" data-a="pa-regalo">⭐ Dar objeto premium</button>'
   + '<button type="button" class="pa-btn pa-btn-ghost" data-a="pa-modo-alumno">' + ic("play", 16) + ' Modo Alumno / Vista previa</button>'
   + '<button type="button" class="pa-btn pa-btn-ghost" data-a="pa-logout">' + ic("lock", 16) + ' Cerrar sesión</button>'
   + '</div></header>'
   + '<main class="pa-main">'
   + seccionTiempo()
   + seccionAnalitica()
   + seccionNuevos()
   + seccionRegistro()
   + seccionAlumnos()
   + seccionRespaldo()
   + seccionConfig(c)
   + '</main>'
   + '</div>';
  wireEventos();
  cargarCopias();
  cargarTablaInicial();
  cargarNuevos();
  cargarAnalitica();
  cargarTiempo();
 }

 /* ---------------------------------------------------------------------
  * SECCIÓN — Alumnos nuevos (hoy, ayer, semana, mes, 2-6 meses, año)
  * Los números los calcula la base de datos (hora de México). "de pago" =
  * alumnos que se registraron solos pagando su suscripción en la landing.
  * --------------------------------------------------------------------- */
 var PERIODOS = [
  ["hoy", "Hoy"], ["ayer", "Ayer"], ["semana", "Esta semana"], ["mes", "Este mes"],
  ["m2", "Últimos 2 meses"], ["m3", "Últimos 3 meses"], ["m4", "Últimos 4 meses"],
  ["m5", "Últimos 5 meses"], ["m6", "Últimos 6 meses"], ["anio", "Este año"]
 ];

 /* ---------------------------------------------------------------------
  * SECCIÓN — Analítica del maestro
  * Resumen de la semana, alumnos en riesgo de abandonar (con botón de
  * WhatsApp), alumnos destacados, preguntas que más fallan y errores de la
  * app. Todo lo calcula la base de datos (admin_analitica). Los datos de
  * actividad se empiezan a juntar desde que los alumnos usan la versión
  * nueva de la app, por eso al principio habrá pocos números.
  * --------------------------------------------------------------------- */
 /* ---------------------------------------------------------------------
  * SECCIÓN — Tiempo en la app (para clases virtuales)
  * "Conectado" = minutos con la app abierta y a la vista (aunque estén
  * leyendo o escuchando). "Activo" = minutos en que tocaron la pantalla.
  * Primera/última = hora (México) en que se vio al alumno ese día.
  * --------------------------------------------------------------------- */
 var TIEMPO_ULT = null, TIEMPO_T = null;
 function TIEMPO_HOY(dia) { return dia === new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' }); }
 function seccionTiempo() {
  return '<section class="pa-card" id="pa-tiempo-sec"><h2>⏱️ Tiempo en la app (clase virtual)</h2>'
   + '<div class="pa-tfil"><label>Día <input type="date" id="pa-t-dia"></label> <label>Meta (min) <input type="number" id="pa-t-meta" min="1" max="600" value="120"></label> '
   + '<button type="button" class="pa-btn pa-btn-ghost" id="pa-t-ref">🔄 Actualizar</button> <button type="button" class="pa-btn pa-btn-ghost" id="pa-t-csv">⬇️ Descargar Excel (CSV)</button></div>'
   + '<div id="pa-tiempo"><p class="pa-hint">Cargando…</p></div></section>';
 }
 function hm(seg) { var m = Math.round((seg || 0) / 60); return m >= 60 ? Math.floor(m / 60) + " h " + (m % 60) + " min" : m + " min"; }
 function pintarTiempo(d) {
  var el = document.getElementById("pa-tiempo"); if (!el) return;
  if (!d || !d.alumnos) { el.innerHTML = '<p class="pa-hint">No se pudo cargar (sin conexión con la nube).</p>'; return; }
  TIEMPO_ULT = d;
  var meta = Math.max(1, parseInt((document.getElementById("pa-t-meta") || {}).value, 10) || 120) * 60;
  var L = d.alumnos, cumplen = L.filter(function (a) { return a.conectado >= meta; }).length, vinieron = L.filter(function (a) { return a.conectado > 0; }).length;
  var hoyMx = TIEMPO_HOY(d.dia), enl = L.filter(function (a) { return a.en_linea; }).length;
  var h = (hoyMx ? '<p class="pa-live"><span class="pa-dot on"></span><b>' + enl + '</b> en línea ahora · <span class="pa-dot off"></span><b>' + L.filter(function (a) { return !a.en_linea && a.conectado > 0; }).length + '</b> desconectados · <span class="pa-dot nada"></span><b>' + L.filter(function (a) { return a.conectado === 0; }).length + '</b> sin entrar <small>(se actualiza solo cada 20 s · ' + esc(d.ahora || "") + ')</small></p>' : '') + '<p class="pa-hint"><b>' + cumplen + '</b> de ' + L.length + ' alumnos completaron la meta · <b>' + vinieron + '</b> entraron a la app ese día.</p>';
  h += L.map(function (a) {
   var pct = Math.min(100, Math.round(100 * a.conectado / meta)), ok = a.conectado >= meta, nada = a.conectado === 0;
   var est = !hoyMx ? '' : (a.en_linea ? '<span class="pa-est on">🟢 En línea</span>' : (nada ? '<span class="pa-est nada">⚪ No ha entrado</span>' : '<span class="pa-est off">🔴 Desconectado' + (a.hace_seg != null ? ' (hace ' + (a.hace_seg >= 3600 ? Math.floor(a.hace_seg / 3600) + ' h ' + Math.floor((a.hace_seg % 3600) / 60) + ' min' : Math.max(1, Math.round(a.hace_seg / 60)) + ' min') + ')' : '') + '</span>'));
   return '<div class="pa-rec"><div><b>' + esc(a.nombre) + '</b> ' + est + '<small>@' + esc(a.usuario) + ' · ' + (nada ? 'No entró' : 'de ' + esc(a.primera || "?") + ' a ' + esc(a.ultima || "?") + ' · activo ' + hm(a.activo) + ' · ' + a.lecciones + ' lecciones · ' + a.preguntas + ' preguntas') + '</small>'
    + pctBar(pct, ok ? '#16A34A' : (nada ? '#E5484D' : '#F59E0B')) + '</div><b>' + (ok ? '✅ ' : '') + hm(a.conectado) + '</b></div>';
  }).join("");
  el.innerHTML = h;
 }
 async function cargarTiempoSolo() { var i = document.getElementById("pa-t-dia"); try { pintarTiempo(await LoginOnboarding.usuarios.tiempoDia(i ? i.value : null)); } catch (e) {} }
 async function cargarTiempo() {
  var inp = document.getElementById("pa-t-dia"); if (inp && !inp.value) { var n = new Date(); inp.value = new Date(n.getTime() - n.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  try { pintarTiempo(await LoginOnboarding.usuarios.tiempoDia(inp ? inp.value : null)); } catch (e) { pintarTiempo(null); }
  if (TIEMPO_T) clearInterval(TIEMPO_T);
  TIEMPO_T = setInterval(function () { if (!document.getElementById("pa-tiempo")) { clearInterval(TIEMPO_T); TIEMPO_T = null; return; } if (document.visibilityState === "visible") cargarTiempoSolo(); }, 20000);
  var r = document.getElementById("pa-t-ref"), c = document.getElementById("pa-t-csv"), m = document.getElementById("pa-t-meta");
  if (r && !r._ok) { r._ok = 1; r.addEventListener("click", cargarTiempo); if (inp) inp.addEventListener("change", cargarTiempo); if (m) m.addEventListener("input", function () { if (TIEMPO_ULT) pintarTiempo(TIEMPO_ULT); }); }
  if (c && !c._ok) { c._ok = 1; c.addEventListener("click", function () {
   if (!TIEMPO_ULT) return;
   var filas = TIEMPO_ULT.alumnos.map(function (a) { return { Nombre: a.nombre, Usuario: a.usuario, Dia: TIEMPO_ULT.dia, Minutos_conectado: Math.round(a.conectado / 60), Minutos_activo: Math.round(a.activo / 60), Primera_vez: a.primera || "", Ultima_vez: a.ultima || "", Lecciones: a.lecciones, Preguntas: a.preguntas }; });
   bajarArchivo("tiempo-" + TIEMPO_ULT.dia + ".csv", aCSV(filas, ["Nombre", "Usuario", "Dia", "Minutos_conectado", "Minutos_activo", "Primera_vez", "Ultima_vez", "Lecciones", "Preguntas"]), "text/csv;charset=utf-8");
  }); }
 }
 function seccionAnalitica() {
  return '<section class="pa-card" id="pa-analitica-sec">'
   + '<h2>' + ic("chart", 20) + ' Analítica del maestro</h2>'
   + '<div id="pa-analitica"><p class="pa-hint">Cargando analítica…</p></div></section>';
 }
 function waLink(a, dias) {
  var tel = normTel(a.telefono); if (!tel) return "";
  var pri = String(a.nombre || "").trim().split(/\s+/)[0] || "";
  var txt = a.sin_empezar
   ? "Hola" + (pri ? " " + pri : "") + " 👋 soy tu maestro de EVO ENGLISH. Vi que todavía no empiezas tu primera lección. ¡Es muy fácil y te va a gustar! Entra aquí: " + location.origin + "/ y cualquier duda me escribes. 💪"
   : "Hola" + (pri ? " " + pri : "") + " 👋 soy tu maestro de EVO ENGLISH. Hace " + dias + " días que no practicas y te extrañamos. Solo 10 minutos al día hacen la diferencia. ¡Tu racha te espera! 🔥 " + location.origin + "/";
  return "https://wa.me/" + tel + "?text=" + encodeURIComponent(txt);
 }
 function pctBar(p, color) { return '<div class="pa-bar"><i style="width:' + Math.max(3, Math.min(100, p)) + '%;background:' + (color || '#0066FF') + '"></i></div>'; }
 function pintarAnalitica(d) {
  var el = document.getElementById("pa-analitica"); if (!el) return;
  if (!d || !d.resumen) { el.innerHTML = '<p class="pa-hint">No se pudo cargar la analítica (sin conexión con la nube).</p>'; return; }
  var r = d.resumen, prec = r.preguntas_7d ? Math.round(100 * r.aciertos_7d / r.preguntas_7d) : null;
  var cards = [["Alumnos activos", r.total], ["Entraron hoy", r.activos_hoy], ["Activos esta semana", r.activos_7d], ["Lecciones (7 días)", r.lecciones_7d],
   ["Minutos de estudio (7 días)", r.minutos_7d], ["Precisión en preguntas", prec == null ? "—" : prec + "%"], ["Racha promedio", r.racha_prom + (Number(r.racha_prom) === 1 ? " día" : " días")], ["XP ganados (7 días)", r.xp_7d]];
  var h = '<div class="pa-stats">' + cards.map(function (c) { return '<div class="pa-stat pa-ana"><span>' + c[0] + '</span><b>' + esc(String(c[1])) + '</b></div>'; }).join("") + '</div>';
  var riesgo = (d.riesgo || []).filter(function (a) { return !a.sin_empezar; }), nunca = (d.riesgo || []).filter(function (a) { return a.sin_empezar; });
  h += '<h3 class="pa-h3">⚠️ En riesgo de abandonar <small>(3 o más días sin entrar)</small></h3>';
  h += riesgo.length ? riesgo.map(function (a) {
   var wa = waLink(a, a.dias), nivel = a.dias >= 14 ? "rojo" : (a.dias >= 7 ? "naranja" : "amarillo");
   return '<div class="pa-rec"><div><b>' + esc(a.nombre) + '</b><small>@' + esc(a.usuario) + ' · Nivel ' + esc(a.nivel || "A1") + ' · ' + a.xp + ' XP</small></div>'
    + '<span class="pa-riesgo ' + nivel + '">' + a.dias + ' días</span>'
    + (wa ? '<a class="pa-btn pa-btn-wa" href="' + wa + '" target="_blank" rel="noopener">WhatsApp</a>' : '<span class="pa-tag manual">Sin teléfono</span>') + '</div>';
  }).join("") : '<p class="pa-hint">¡Nadie en riesgo ahora mismo! 🎉</p>';
  if (nunca.length) {
   h += '<details class="pa-det"><summary>🚪 Nunca empezaron (' + nunca.length + ')</summary>' + nunca.map(function (a) {
    var wa = waLink(a, a.dias);
    return '<div class="pa-rec"><div><b>' + esc(a.nombre) + '</b><small>@' + esc(a.usuario) + ' · registrado hace ' + a.dias + ' días</small></div>'
     + (wa ? '<a class="pa-btn pa-btn-wa" href="' + wa + '" target="_blank" rel="noopener">WhatsApp</a>' : '<span class="pa-tag manual">Sin teléfono</span>') + '</div>';
   }).join("") + '</details>';
  }
  h += '<h3 class="pa-h3">🏆 Destacados de la semana</h3>';
  h += (d.destacados || []).length ? d.destacados.map(function (a, i) {
   return '<div class="pa-rec"><div><b>' + (i + 1) + '. ' + esc(a.nombre) + '</b><small>@' + esc(a.usuario) + ' · ' + a.lecciones + ' lecciones · racha ' + (a.racha || 0) + '</small></div><b>' + a.xp + ' XP</b></div>';
  }).join("") : '<p class="pa-hint">Todavía no hay actividad registrada esta semana. Se llena sola conforme tus alumnos estudien con la versión nueva.</p>';
  h += '<h3 class="pa-h3">❓ Preguntas que más fallan <small>(para repasar en clase)</small></h3>';
  h += (d.fallos || []).length ? d.fallos.map(function (f) {
   return '<div class="pa-fallo"><div class="pa-fallo-t"><b>' + esc(f.texto || "(sin texto)") + '</b><small>' + esc(f.nivel) + ' · ' + esc(f.leccion) + ' · ' + f.fallos + ' fallos de ' + f.intentos + ' intentos</small>' + pctBar(f.pct, f.pct >= 60 ? '#E5484D' : '#F59E0B') + '</div><span class="pa-pct">' + f.pct + '%</span></div>';
  }).join("") : '<p class="pa-hint">Aún no hay suficientes respuestas (se necesitan al menos 3 intentos por pregunta).</p>';
  h += '<h3 class="pa-h3">🛠️ Errores de la app <small>(lo que falló en los celulares de tus alumnos)</small></h3>';
  var errs = d.errores || [];
  h += errs.length ? errs.map(function (e) {
   return '<div class="pa-err"><b>' + esc(e.mensaje) + '</b><small>' + esc(e.origen || "") + ' · pantalla ' + esc(e.ruta || "-") + ' · ' + e.veces + (e.veces === 1 ? ' vez' : ' veces') + ' · ' + e.usuarios + (e.usuarios === 1 ? ' alumno' : ' alumnos') + ' · ' + esc(fechaCorta(e.ultima)) + ' · ' + esc(e.version || "") + '</small><small class="pa-ua">' + esc(e.navegador || "") + '</small></div>';
  }).join("") + '<button type="button" class="pa-btn pa-btn-ghost" id="pa-err-ok">✅ Marcar todos como resueltos</button><p class="pa-hint">Si algo se repite mucho, mándame una captura de este panel y lo arreglo.</p>'
   : '<p class="pa-hint">Sin errores registrados. 👌</p>';
  el.innerHTML = h;
  var b = document.getElementById("pa-err-ok");
  if (b) b.addEventListener("click", async function () { b.disabled = true; b.textContent = "Guardando…"; await LoginOnboarding.usuarios.erroresResueltos(); cargarAnalitica(); });
 }
 async function cargarAnalitica() {
  try { pintarAnalitica(await LoginOnboarding.usuarios.analitica()); }
  catch (e) { pintarAnalitica(null); }
 }

 /* ---------------------------------------------------------------------
  * RESPALDO Y EXPORTACIÓN (Fase 2, paso 21)
  * La base guarda sola una copia cada madrugada (14 días). Aquí el maestro
  * puede descargar sus datos a su computadora (sin contraseñas), guardar
  * una copia extra cuando quiera y devolver el progreso de un alumno desde
  * una copia (si alguien lo perdió o se borró por error).
  * --------------------------------------------------------------------- */
 function seccionRespaldo() {
  return '<section class="pa-card" id="pa-respaldo-sec">'
   + '<h2>' + ic("lock", 20) + ' Respaldo y exportación</h2>'
   + '<p class="pa-hint">Tu base guarda sola una copia cada madrugada (se conservan las últimas 14). Aquí puedes llevarte tus datos a tu computadora.</p>'
   + '<div class="pa-topbtns" style="flex-wrap:wrap;gap:8px">'
   + '<button type="button" class="pa-btn" data-a="pa-bk-excel">Descargar alumnos (Excel)</button>'
   + '<button type="button" class="pa-btn pa-btn-ghost" data-a="pa-bk-json">Descargar respaldo completo</button>'
   + '<button type="button" class="pa-btn pa-btn-ghost" data-a="pa-bk-ahora">Guardar una copia ahora</button>'
   + '</div><p class="pa-hint" id="pa-bk-msg" hidden></p>'
   + '<h3 class="pa-h3">Copias guardadas en la base</h3><div id="pa-bk-lista"><p class="pa-hint">Cargando…</p></div>'
   + '<p class="pa-hint">Los archivos que descargas NO llevan contraseñas ni datos de Stripe. Guárdalos en un lugar seguro: tienen datos de tus alumnos.</p>'
   + '</section>';
 }
 function bkMsg(t) { var m = document.getElementById("pa-bk-msg"); if (m) { m.textContent = t; m.hidden = !t; } }
 function bajarArchivo(nombre, texto, tipo) {
  var b = new Blob([texto], { type: tipo }), u = URL.createObjectURL(b), a = document.createElement("a");
  a.href = u; a.download = nombre; document.body.appendChild(a); a.click();
  setTimeout(function () { a.remove(); URL.revokeObjectURL(u); }, 500);
 }
 function csvCelda(v) {
  if (v == null) return "";
  if (typeof v === "object") v = JSON.stringify(v);
  v = String(v);
  if (/^[=+\-@]/.test(v)) v = "'" + v; // evita fórmulas en Excel
  return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
 }
 function aCSV(filas, cols) {
  return "\ufeff" + [cols.join(",")].concat(filas.map(function (f) { return cols.map(function (c) { return csvCelda(f[c]); }).join(","); })).join("\r\n");
 }
 function hoyTxt() { return new Date().toISOString().slice(0, 10); }
 async function cargarCopias() {
  var cont = document.getElementById("pa-bk-lista"); if (!cont) return;
  var l = await LoginOnboarding.usuarios.respaldoRpc("admin_respaldos_lista");
  if (!Array.isArray(l)) { cont.innerHTML = '<p class="pa-hint">No se pudo leer la lista (sin conexión con la nube).</p>'; return; }
  cont.innerHTML = l.length ? '<table class="pa-tabla"><thead><tr><th>Fecha</th><th>Tipo</th><th>Alumnos</th><th></th></tr></thead><tbody>'
   + l.map(function (x) { return '<tr><td>' + fechaCorta(x.creado_en) + '</td><td>' + (x.tipo === "auto" ? "Automática" : "Manual") + '</td><td>' + x.alumnos + '</td><td><button type="button" class="pa-btn pa-btn-ghost" data-a="pa-bk-rest" data-id="' + x.id + '">Devolver XP y racha de un alumno</button></td></tr>'; }).join("")
   + '</tbody></table>' : '<p class="pa-hint">Aún no hay copias. La primera se guarda esta madrugada, o toca "Guardar una copia ahora".</p>';
 }
 async function accionRespaldo(a, top) {
  top.disabled = true;
  try {
   if (a === "pa-bk-excel" || a === "pa-bk-json") {
    bkMsg("Preparando archivo…");
    var d = await LoginOnboarding.usuarios.respaldoRpc("admin_exportar");
    if (!d || !d.alumnos) { bkMsg("No se pudo descargar (sin conexión con la nube)."); return; }
    if (a === "pa-bk-json") bajarArchivo("evo-respaldo-" + hoyTxt() + ".json", JSON.stringify(d, null, 1), "application/json");
    else bajarArchivo("evo-alumnos-" + hoyTxt() + ".csv", aCSV(d.alumnos, ["nombre", "usuario", "rol", "activo", "nivel", "xp", "racha", "racha_record", "rp", "pais", "apodo", "edad", "email", "telefono", "pago_estado", "origen", "creado_en"]), "text/csv;charset=utf-8");
    bkMsg("Listo: " + d.alumnos.length + " alumnos descargados.");
   } else if (a === "pa-bk-ahora") {
    var r = await LoginOnboarding.usuarios.respaldoRpc("admin_respaldo_ahora");
    bkMsg(r && r.id ? "Copia guardada." : "No se pudo guardar la copia.");
    cargarCopias();
   } else if (a === "pa-bk-rest") {
    var u = window.prompt("Usuario del alumno al que le devolvemos su progreso (XP, racha, nivel e insignias) de esa copia:");
    if (u && u.trim() && window.confirm("¿Devolver el progreso de @" + u.trim() + " a como estaba en esa copia?")) {
     var x = await LoginOnboarding.usuarios.respaldoRpc("admin_restaurar_progreso", { p_respaldo: Number(top.dataset.id), p_usuario: u.trim() });
     bkMsg(x && x.restaurados ? "Listo: se devolvieron su XP, racha, nivel e insignias." : "No se pudo: revisa el usuario (¿estaba en esa copia?).");
    }
   }
  } finally { top.disabled = false; }
 }

 function seccionNuevos() {
  return '<section class="pa-card">'
   + '<h2>' + ic("users", 20) + ' Alumnos nuevos</h2>'
   + '<div class="pa-stats" id="pa-stats"><p class="pa-hint">Cargando…</p></div>'
   + '<p class="pa-hint">Toca un periodo para ver quiénes son esos alumnos.</p>'
   + '<div class="pa-detalle" id="pa-detalle" hidden></div>'
   + '<p class="pa-hint" id="pa-stats-nota" hidden></p>'
   + '<div class="pa-recientes" id="pa-recientes" hidden></div>'
   + '</section>';
 }
 function fechaCorta(iso) {
  try {
   return new Date(iso).toLocaleString("es-MX", { timeZone: "America/Mexico_City", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  } catch (_) { return ""; }
 }
 function pintarNuevos(datos) {
  var cont = document.getElementById("pa-stats");
  if (!cont) return; // el panel pudo cerrarse mientras llegaba la respuesta
  var nota = document.getElementById("pa-stats-nota"), rec = document.getElementById("pa-recientes");
  if (!datos || !datos.conteos) {
   cont.innerHTML = '<p class="pa-hint">No se pudieron cargar las estadísticas (sin conexión con la nube).</p>';
   return;
  }
  var c = datos.conteos;
  cont.innerHTML = PERIODOS.map(function (p) {
   var x = c[p[0]] || { n: 0, pago: 0 };
   return '<button type="button" class="pa-stat' + (PERIODO_SEL === p[0] ? ' sel' : '') + '" data-a="pa-per" data-per="' + p[0] + '">'
    + '<span>' + p[1] + '</span><b>' + x.n + '</b>'
    + '<small>' + (x.pago ? x.pago + ' de pago' : '&nbsp;') + '</small></button>';
  }).join("");
  if (PERIODO_SEL) abrirPeriodo(PERIODO_SEL, true); // mantiene abierta la lista tras refrescar
  if (c.sin_fecha > 0) {
   nota.textContent = c.sin_fecha + " de tus " + c.total + " alumnos son anteriores a este contador y no tienen fecha de alta, así que no entran en estas cifras. Los nuevos se cuentan solos.";
   nota.hidden = false;
  } else { nota.hidden = true; }
  var lista = datos.recientes || [];
  if (lista.length) {
   rec.innerHTML = '<h3>Últimos registros</h3>' + lista.map(function (a) {
    return '<div class="pa-rec"><div><b>' + esc(a.nombre) + '</b><small>@' + esc(a.usuario) + ' · ' + esc(fechaCorta(a.creado_en)) + '</small></div>'
     + '<span class="pa-tag ' + (a.origen === 'stripe' ? '' : 'manual') + '">' + (a.origen === 'stripe' ? 'Pagó en línea' : 'Registro manual') + '</span></div>';
   }).join("");
   rec.hidden = false;
  } else { rec.hidden = true; }
 }
 async function cargarNuevos() {
  pintarNuevos(await LoginOnboarding.usuarios.alumnosNuevos());
 }

 // Periodo abierto ahora (null = ninguno). Tocar el mismo cuadro otra vez
 // cierra la lista; tocar otro cambia de lista.
 var PERIODO_SEL = null;
 async function abrirPeriodo(per, forzar) {
  var det = document.getElementById("pa-detalle");
  if (!det) return;
  if (!forzar && PERIODO_SEL === per) { // segundo toque: cerrar
   PERIODO_SEL = null; det.hidden = true;
   document.querySelectorAll(".pa-stat.sel").forEach(function (b) { b.classList.remove("sel"); });
   return;
  }
  PERIODO_SEL = per;
  document.querySelectorAll(".pa-stat").forEach(function (b) { b.classList.toggle("sel", b.dataset.per === per); });
  var nombrePer = (PERIODOS.filter(function (p) { return p[0] === per; })[0] || [per, per])[1];
  det.hidden = false;
  det.innerHTML = '<h3>' + esc(nombrePer) + '</h3><p class="pa-hint">Cargando…</p>';
  var lista = await LoginOnboarding.usuarios.alumnosNuevosLista(per);
  det = document.getElementById("pa-detalle");
  if (!det || PERIODO_SEL !== per) return; // cambió de periodo o cerró el panel mientras cargaba
  if (!lista) { det.innerHTML = '<h3>' + esc(nombrePer) + '</h3><p class="pa-hint">No se pudo cargar la lista (sin conexión con la nube).</p>'; return; }
  if (!lista.length) { det.innerHTML = '<h3>' + esc(nombrePer) + '</h3><p class="pa-hint">No hay alumnos nuevos en este periodo.</p>'; return; }
  det.innerHTML = '<h3>' + esc(nombrePer) + ' — ' + lista.length + (lista.length === 1 ? ' alumno' : ' alumnos') + '</h3>'
   + lista.map(function (a) {
    return '<div class="pa-rec"><div><b>' + esc(a.nombre) + '</b><small>@' + esc(a.usuario) + ' · ' + esc(fechaCorta(a.creado_en)) + (a.activo === false ? ' · Pausado' : '') + '</small></div>'
     + '<span class="pa-tag ' + (a.origen === 'stripe' ? '' : 'manual') + '">' + (a.origen === 'stripe' ? 'Pagó en línea' : 'Registro manual') + '</span></div>';
   }).join("");
 }

 /* ---------------------------------------------------------------------
  * WhatsApp: mensaje de bienvenida listo para mandar con un clic
  * --------------------------------------------------------------------- */
 function normTel(t) {
  var d = String(t || "").replace(/\D/g, "");
  if (d.length === 10) return "52" + d;
  if (d.length === 13 && d.indexOf("521") === 0) return "52" + d.slice(3);
  return d;
 }
 function mensajeBienvenida(nombre, usuario, password) {
  var primero = String(nombre || "").trim().split(/\s+/)[0] || "";
  return "¡Felicidades" + (primero ? ", " + primero : "") + "! 🎉\n\n"
   + "Hoy empiezas un nuevo camino: aprender inglés abre puertas, y cada día que practiques te acerca a tu meta. "
   + "¡Estamos muy contentos de tenerte en EVO ENGLISH! 💪\n\n"
   + "Estos son tus datos para entrar y empezar a aprender ya:\n"
   + "👤 Usuario: " + usuario + "\n"
   + "🔑 Contraseña: " + password + "\n\n"
   + "Entra aquí: " + location.origin + "/\n\n"
   + "Recuerda: lo importante no es la velocidad, es la constancia. ¡Tú puedes! 🚀";
 }

 /* ---------------------------------------------------------------------
  * 2) SECCIÓN — Registrar nuevo alumno
  * --------------------------------------------------------------------- */
 function seccionRegistro() {
  return '<section class="pa-card">'
   + '<h2>' + ic("users", 20) + ' Registrar nuevo alumno</h2>'
   + '<form id="pa-form-alta" class="pa-form-alta" novalidate>'
   + '<input class="pa-input" id="pa-nombre" placeholder="Nombre completo" required>'
   + '<input class="pa-input" id="pa-usuario" placeholder="Usuario" required autocomplete="off">'
   + '<input class="pa-input" id="pa-password" placeholder="Contraseña" required autocomplete="off">'
   + '<input class="pa-input" id="pa-tel" placeholder="WhatsApp (opcional)" inputmode="tel" autocomplete="off">'
   + '<button type="submit" class="pa-btn pa-btn-primary">' + ic("check", 16) + ' Registrar alumno</button>'
   + '</form>'
   + '<p class="pa-err" id="pa-alta-err" hidden></p>'
   + '<p class="pa-ok" id="pa-alta-ok" hidden></p>'
   + '<a class="pa-btn pa-btn-ghost pa-wa-link" id="pa-wa" target="_blank" rel="noopener" hidden>Enviar bienvenida por WhatsApp</a>'
   + '<p class="pa-hint">Si escribes su WhatsApp, al registrarlo te aparece un botón que abre el mensaje de bienvenida con su usuario y contraseña, listo para enviar.</p>'
   + '</section>';
 }

 /* ---------------------------------------------------------------------
  * 3) SECCIÓN — Tabla de alumnos
  * --------------------------------------------------------------------- */
 function filaAlumno(a) {
  return '<tr data-usuario="' + esc(a.usuario) + '">'
   + '<td><b>' + esc(a.nombre) + '</b><small>@' + esc(a.usuario) + '</small></td>'
   + '<td>' + (a.edad ? a.edad + ' años' : '—') + '</td>'
   + '<td>' + (a.metaMinutos ? a.metaMinutos + ' min' : '—') + '</td>'
   + '<td>' + a.xp + ' XP</td>'
   // Racha de días activos: viene de "actualizar_progreso()" (RPC de
   // autoservicio), que el propio alumno dispara cada vez que estudia
   // (ver sincronizarProgresoNube() en index.html) -- por eso este valor
   // se actualiza solo, sin que el admin tenga que hacer nada.
   + '<td>' + (a.racha > 0 ? '🔥 ' + a.racha + (a.racha === 1 ? ' día' : ' días') : '—') + '</td>'
   + '<td><span class="pa-pill ' + (a.activo ? 'on' : 'off') + '">' + (a.activo ? 'Activo' : 'Pausado') + '</span></td>'
   + '<td class="pa-acciones">'
   + '<button type="button" class="pa-icobtn" data-a="pa-passw" title="Cambiar contraseña">' + ic("pencil", 16) + '</button>'
   + '<button type="button" class="pa-icobtn" data-a="pa-toggle" title="' + (a.activo ? 'Pausar acceso' : 'Activar acceso') + '">' + ic(a.activo ? "lock" : "check", 16) + '</button>'
   + '<button type="button" class="pa-icobtn pa-icobtn-danger" data-a="pa-del" title="Eliminar alumno">' + ic("x", 16) + '</button>'
   + '</td></tr>';
 }
 // Fila especial mientras se espera la respuesta de la nube, fila "vacía"
 // cuando ya llegó la respuesta pero no hay alumnos todavía, y fila "sin
 // resultados" cuando SÍ hay alumnos pero ninguno coincide con la búsqueda.
 var FILA_CARGANDO = '<tr><td colspan="7" class="pa-vacio">Cargando alumnos desde la nube…</td></tr>';
 var FILA_VACIA = '<tr><td colspan="7" class="pa-vacio">Todavía no hay alumnos registrados. Usa el formulario de arriba para crear el primero.</td></tr>';
 var FILA_SIN_RESULTADOS = '<tr><td colspan="7" class="pa-vacio">Ningún alumno coincide con esa búsqueda.</td></tr>';
 function seccionAlumnos() {
  return '<section class="pa-card">'
   + '<h2>' + ic("book", 20) + ' Alumnos registrados</h2>'
   + '<input class="pa-input pa-buscador" id="pa-buscar" type="text" placeholder="Buscar alumno por nombre o usuario…" autocomplete="off">'
   + '<div class="pa-tablewrap"><table class="pa-table"><thead><tr>'
   + '<th>Nombre</th><th>Edad</th><th>Meta diaria</th><th>XP</th><th>Racha</th><th>Estado</th><th></th>'
   + '</tr></thead><tbody id="pa-tbody">' + FILA_CARGANDO + '</tbody></table></div>'
   + '</section>';
 }

 /* ---------------------------------------------------------------------
  * 4) SECCIÓN — Configuración del sistema
  * --------------------------------------------------------------------- */
 function seccionConfig(c) {
  return '<section class="pa-card">'
   + '<h2>' + ic("layers", 20) + ' Configuración del sistema</h2>'
   + '<form id="pa-form-config" class="pa-form-config" novalidate>'
   + '<label class="pa-label">Teléfono de soporte (WhatsApp)</label>'
   + '<input class="pa-input" id="pa-cfg-tel" value="' + esc(c.telefonoSoporte) + '">'
   + '<label class="pa-label">Voice ID de ElevenLabs</label>'
   + '<input class="pa-input" id="pa-cfg-voice" value="' + esc(c.elevenlabsVoiceId) + '">'
   + '<p class="pa-hint">La voz de ElevenLabs sólo se usa si además configuras una API Key desde la consola del navegador (ver comentario en index.html, función setElevenLabsKey). Mientras tanto la app usa automáticamente la mejor voz nativa del dispositivo del alumno.</p>'
   + '<button type="submit" class="pa-btn pa-btn-primary">' + ic("check", 16) + ' Guardar configuración</button>'
   + '</form>'
   + '<p class="pa-ok" id="pa-cfg-ok" hidden>Configuración guardada.</p>'
   + '</section>';
 }

 /* ---------------------------------------------------------------------
  * Carga / refresco de la tabla (asíncronos: hablan con Supabase)
  * --------------------------------------------------------------------- */
 // Última lista completa que llegó de la nube (sin filtrar). El buscador
 // filtra sobre esta copia en memoria -- así escribir en la barra de
 // búsqueda es instantáneo, sin tener que volver a pedirle nada a
 // Supabase en cada tecla.
 var ULTIMA_LISTA = [];

 // Se llama una sola vez, justo después de dibujar el panel.
 async function cargarTablaInicial() {
  await refrescarTabla();
 }

 // Pinta el <tbody> a partir de ULTIMA_LISTA, aplicando el texto actual
 // del buscador (si el campo no existe todavía o está vacío, se pintan
 // todos los alumnos). Se usa tanto al escribir en el buscador como
 // después de cada refrescarTabla(), para que un filtro activo se
 // mantenga aplicado tras registrar/pausar/eliminar a alguien.
 function pintarTabla() {
  var tbody = document.getElementById("pa-tbody");
  if (!tbody) return;
  var campo = document.getElementById("pa-buscar");
  var termino = campo ? campo.value.trim().toLowerCase() : "";
  var lista = !termino ? ULTIMA_LISTA : ULTIMA_LISTA.filter(function (a) {
   return (a.nombre || "").toLowerCase().indexOf(termino) !== -1
    || (a.usuario || "").toLowerCase().indexOf(termino) !== -1;
  });
  if (!lista.length) {
   tbody.innerHTML = ULTIMA_LISTA.length ? FILA_SIN_RESULTADOS : FILA_VACIA;
  } else {
   tbody.innerHTML = lista.map(filaAlumno).join("");
  }
 }

 // Vuelve a pedir la lista de alumnos a StudentRepository (nube, con
 // respaldo local si no hay conexión), la guarda en ULTIMA_LISTA y
 // repinta el <tbody> (respetando el texto de búsqueda si había uno). Se
 // usa tanto al abrir el panel como después de cada alta/baja/cambio.
 // Devuelve la lista que acaba de pintar (además de repintar el <tbody>):
 // así, quien llama a refrescarTabla() puede reutilizar esa misma lista
 // (por ejemplo, para comprobar si un alumno recién registrado ya
 // aparece) sin tener que pedirla otra vez a la nube.
 async function refrescarTabla() {
  var tbody = document.getElementById("pa-tbody");
  if (!tbody) return []; // el panel pudo haberse cerrado mientras esperábamos la nube
  var alumnos = await LoginOnboarding.usuarios.listarAlumnos();
  // Volvemos a comprobar tras el "await": el admin pudo haber cerrado
  // sesión o el panel mientras esperábamos la respuesta de la nube.
  tbody = document.getElementById("pa-tbody");
  if (!tbody) return alumnos;
  ULTIMA_LISTA = alumnos;
  pintarTabla();
  return alumnos;
 }

 function wireEventos() {
  // Buscador en tiempo real: filtra por nombre O usuario en cada tecla,
  // sin volver a pedirle nada a la nube (usa la copia en ULTIMA_LISTA).
  // Al borrar el texto, pintarTabla() vuelve a mostrar a todos.
  document.getElementById("pa-buscar").addEventListener("input", pintarTabla);

  document.getElementById("pa-form-alta").addEventListener("submit", async function (ev) {
   ev.preventDefault();
   var nombre = document.getElementById("pa-nombre").value;
   var usuario = document.getElementById("pa-usuario").value;
   var password = document.getElementById("pa-password").value;
   var telefono = normTel(document.getElementById("pa-tel").value);
   var waEl = document.getElementById("pa-wa");
   waEl.hidden = true;
   var claveUsuario = (usuario || "").trim().toLowerCase();
   var errEl = document.getElementById("pa-alta-err"), okEl = document.getElementById("pa-alta-ok");
   var btn = document.querySelector("#pa-form-alta button[type=submit]");
   var textoOriginal = btn.textContent;
   btn.disabled = true; btn.textContent = "Guardando…";
   errEl.hidden = true; okEl.hidden = true;
   var res;
   try { res = await LoginOnboarding.usuarios.registrarAlumno(nombre, usuario, password); }
   finally { btn.disabled = false; btn.textContent = textoOriginal; }

   // Blindaje: refrescamos la tabla SIEMPRE, haya ido bien o mal la
   // respuesta -- así, aunque la nube haya tardado en responder o el
   // aviso de error haya sido un falso negativo (la fila SÍ se guardó,
   // pero la respuesta llegó tarde o incompleta), la lista nunca se
   // queda desactualizada esperando un refresco manual de la página.
   var alumnosFrescos = await refrescarTabla();

   // Si la función RPC falló por un problema de TRANSPORTE (red, timeout,
   // etc. -- res.errorDeRed), confirmamos contra la lista recién pedida a
   // la nube: si el usuario YA aparece ahí, es que el registro sí se
   // guardó (el error fue sólo en el viaje de vuelta de la respuesta), así
   // que lo tratamos como éxito. Un rechazo de NEGOCIO real (por ejemplo
   // "ya existe un alumno con ese usuario", que llega con
   // res.errorDeRed=false) nunca pasa por esta comprobación -- si lo
   // hiciera, un intento de registrar un duplicado se mostraría como
   // "éxito" sólo porque el usuario YA existía de antes.
   var exito = !!(res && res.ok);
   if (!exito && res && res.errorDeRed && claveUsuario && alumnosFrescos) {
    exito = alumnosFrescos.some(function (a) { return (a.usuario || "").toLowerCase() === claveUsuario; });
   }

   if (!exito) {
    errEl.textContent = (res && res.error) || "No se pudo guardar en la nube. Intenta de nuevo.";
    errEl.hidden = false;
    return;
   }
   okEl.textContent = "¡Alumno \"" + nombre + "\" registrado con éxito en la nube! Ya puede iniciar sesión con su usuario y contraseña."; okEl.hidden = false;
   if (telefono.length >= 11) {
    waEl.href = "https://wa.me/" + telefono + "?text=" + encodeURIComponent(mensajeBienvenida(nombre, usuario.trim().toLowerCase(), password.trim()));
    waEl.hidden = false;
   }
   document.getElementById("pa-form-alta").reset();
   cargarNuevos();
  });

  document.getElementById("pa-form-config").addEventListener("submit", function (ev) {
   ev.preventDefault();
   // La configuración del sistema (teléfono, voice id) sigue siendo local
   // al dispositivo -- no depende de la nube, así que no necesita await.
   LoginOnboarding.config.guardar({
    telefonoSoporte: document.getElementById("pa-cfg-tel").value.trim(),
    paisSoporte: LoginOnboarding.config.leer().paisSoporte,
    elevenlabsVoiceId: document.getElementById("pa-cfg-voice").value.trim()
   });
   var ok = document.getElementById("pa-cfg-ok"); ok.hidden = false;
   setTimeout(function () { ok.hidden = true; }, 2500);
  });

  panel().addEventListener("click", async function (ev) {
   var top = ev.target.closest("[data-a]");
   if (!top) return;
   if (top.dataset.a === "pa-clase") { if (window.EvoClase) window.EvoClase.docente(); return; }
   if (top.dataset.a === "pa-regalo") { if (window.EvoTesoro) window.EvoTesoro.adminRegalar(); return; }
   if (top.dataset.a === "pa-modo-alumno") { panel().remove(); cbs.modoAlumno(); return; }
   if (top.dataset.a === "pa-logout") { cbs.cerrarSesion(); return; }
   if (top.dataset.a === "pa-per") { abrirPeriodo(top.dataset.per, false); return; }
   if (top.dataset.a.indexOf("pa-bk-") === 0) { accionRespaldo(top.dataset.a, top); return; }
   var fila = ev.target.closest("tr[data-usuario]");
   if (!fila) return;
   var usuario = fila.dataset.usuario;
   if (top.dataset.a === "pa-passw") {
    var np = window.prompt("Nueva contraseña para @" + usuario + ":");
    if (np && np.trim()) { top.disabled = true; await LoginOnboarding.usuarios.cambiarPassword(usuario, np.trim()); top.disabled = false; }
   } else if (top.dataset.a === "pa-toggle") {
    top.disabled = true;
    await LoginOnboarding.usuarios.alternarActivo(usuario);
    await refrescarTabla();
   } else if (top.dataset.a === "pa-del") {
    if (window.confirm("¿Eliminar a este alumno y todo su progreso guardado en la nube? Esta acción no se puede deshacer.")) {
     top.disabled = true;
     await LoginOnboarding.usuarios.eliminarAlumno(usuario);
     await refrescarTabla();
    }
   }
  });
 }

 /* ---------------------------------------------------------------------
  * 5) API PÚBLICA
  * --------------------------------------------------------------------- */
 function mostrar(callbacks) {
  cbs.modoAlumno = (callbacks && callbacks.modoAlumno) || cbs.modoAlumno;
  cbs.cerrarSesion = (callbacks && callbacks.cerrarSesion) || cbs.cerrarSesion;
  render();
 }

 return { mostrar: mostrar };
})();
