/* ==========================================================================
   SUPABASE REPOSITORY — capa de datos en la nube para alumnos
   ==========================================================================
   Archivo independiente: es el ÚNICO lugar del proyecto que habla con
   Supabase. loginOnboarding.js y panelAdmin.js nunca llaman a Supabase
   directamente -- siempre pasan por StudentRepository.

   BLINDADO CON RLS + FUNCIONES RPC (ver el SQL "evo-english-supabase-
   seguridad.sql" que te entregué aparte, o el bloque grande de comentario
   que dejamos abajo con el mismo contenido, por si lo pierdes):
   la tabla "alumnos" tiene Row Level Security activado SIN políticas
   públicas, así que la Publishable Key (la que va en este archivo) NO
   puede leer ni escribir la tabla directo -- ni con
   "supabase.from('alumnos').select('*')" desde la consola del navegador.
   La ÚNICA forma de tocar la tabla es a través de las funciones (RPC) de
   abajo, cada una hecha a la medida de lo que la app necesita, y ninguna
   devuelve nunca una contraseña (ni en texto plano ni su hash). Las
   contraseñas se guardan con hash bcrypt (pgcrypto), no en texto plano.

   TABLA "alumnos" en Supabase: usuario (texto, PRIMARY KEY), nombre,
   password (hash bcrypt), activo, edad, meta_minutos, onboarding_completo,
   xp, racha, nivel. "usuario" es el "ID" del alumno en la nube.

   CONTROL DEFENSIVO (pedido explícitamente): ningún error de red o
   timeout debe borrar ni reiniciar los datos locales del alumno. Por eso
   getStudents()/adminListStudents() SIEMPRE devuelve algo usable: si
   Supabase no responde, devuelve la última copia guardada en localStorage
   ("evo-alumnos-cache"), nunca una lista vacía que borre lo que ya había
   en pantalla.

   Estructura interna:
     1) CONFIGURACIÓN Y CLIENTE
     2) NOTIFICACIONES DE ERROR (nunca silenciosas, nunca destructivas)
     3) CACHÉ LOCAL DE RESPALDO (para trabajar sin conexión)
     4) StudentRepository — la única API pública de este archivo:
        login, adminListStudents, adminRegisterStudent,
        adminChangePassword, adminToggleActive, adminDeleteStudent,
        completeOnboarding, updateProgress, buscarEnCache, progresoGuardar, progresoLeer
   ========================================================================== */
var StudentRepository = (function () {
 "use strict";

 /* ---------------------------------------------------------------------
  * 1) CONFIGURACIÓN Y CLIENTE
  * --------------------------------------------------------------------- */
 var SUPABASE_URL = "https://djldztsatvzgemashunk.supabase.co";
 var SUPABASE_KEY = "sb_publishable_ioY719QrXjQ5d94lRzLTFA_77tgWj4A";

 // OJO: la variable se llama "cliente" (NO "supabase") a propósito. El
 // CDN de Supabase deja su SDK en window.supabase; si aquí declaráramos
 // "var supabase = window.supabase.createClient(...)" en el alcance
 // global, sobrescribiríamos ese mismo objeto global y romperíamos la
 // librería para cualquier otro código que la necesite después.
 var cliente = null;
// Pase personal del alumno (se guarda en este dispositivo).
 function tokenDe(usuario) { try { return localStorage.getItem("evoTok:" + String(usuario || "").toLowerCase().trim()) || ""; } catch (_) { return ""; } }
 function guardarToken(usuario, t) { try { localStorage.setItem("evoTok:" + String(usuario || "").toLowerCase().trim(), t); } catch (_) {} }
 function borrarToken(usuario) { try { localStorage.removeItem("evoTok:" + String(usuario || "").toLowerCase().trim()); } catch (_) {} }
 window.evoToken = function () { try { var u = window.USUARIO_ACTUAL; return u && u.usuario ? tokenDe(u.usuario) : ""; } catch (_) { return ""; } };

 function obtenerCliente() {
  if (cliente) return cliente;
  if (window.supabase && typeof window.supabase.createClient === "function") {
   cliente = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }
  return cliente;
 }

 /* ---------------------------------------------------------------------
  * 2) NOTIFICACIONES DE ERROR
  * --------------------------------------------------------------------- */
 function avisar(msg) {
  try { if (typeof window.toast === "function") window.toast(msg); else console.warn("[EVO Supabase] " + msg); }
  catch (_) {}
 }
 function mensajeDeError(err) {
  return err && err.message ? err.message : "No se pudo conectar con la nube.";
 }
 // Construye un texto con TODO lo que Supabase/Postgres nos dijo del
 // error (message, details, hint, code) -- para diagnosticar problemas
 // reales de la nube (RPC no encontrada, función SQL con un error interno,
 // etc.) en vez de mostrar siempre el mismo mensaje genérico. Se usa en
 // las acciones de administración, que sí las ve el admin en pantalla.
 function detalleError(err) {
  if (!err) return "Sin conexión con la nube (no se pudo cargar la librería de Supabase).";
  var partes = [];
  if (err.message) partes.push(err.message);
  if (err.details) partes.push("Detalles: " + err.details);
  if (err.hint) partes.push("Sugerencia: " + err.hint);
  if (err.code) partes.push("Código: " + err.code);
  return partes.length ? partes.join(" · ") : String(err);
 }

 /* ---------------------------------------------------------------------
  * 3) CACHÉ LOCAL DE RESPALDO (espejo de la última lista exitosa)
  *    Desde el blindaje con RPC, esta caché NUNCA contiene contraseñas
  *    -- admin_listar_alumnos() ya no las devuelve -- así que guardar
  *    esta copia en localStorage es más seguro que antes.
  * --------------------------------------------------------------------- */
 var CLAVE_CACHE = "evo-alumnos-cache";
 function leerCache() { try { return JSON.parse(localStorage.getItem(CLAVE_CACHE) || "[]"); } catch (_) { return []; } }
 function guardarCache(lista) { try { localStorage.setItem(CLAVE_CACHE, JSON.stringify(lista)); } catch (_) {} }
 // Búsqueda SÍNCRONA (sin red) en la caché -- la usa loginOnboarding.js
 // para poder entrar de inmediato con la sesión guardada sin tener que
 // esperar a la nube en cada arranque de la app (modo "sin conexión").
 function buscarEnCache(usuario) {
  var key = (usuario || "").trim().toLowerCase();
  var lista = leerCache();
  for (var i = 0; i < lista.length; i++) if ((lista[i].usuario || "").toLowerCase() === key) return lista[i];
  return null;
 }
 // Inserta o actualiza UNA fila dentro de la copia local, sin tocar las
 // demás. Se usa tras un login exitoso: así, aunque este dispositivo sea
 // el del propio alumno (y nunca haya abierto el Panel de Control, que es
 // lo que normalmente llena esta caché), su reingreso sin conexión sigue
 // funcionando la próxima vez.
 function mezclarEnCache(fila) {
  if (!fila || !fila.usuario) return;
  var lista = leerCache();
  var key = fila.usuario.toLowerCase();
  var idx = -1;
  for (var i = 0; i < lista.length; i++) if ((lista[i].usuario || "").toLowerCase() === key) { idx = i; break; }
  if (idx === -1) lista.push(fila); else lista[idx] = fila;
  guardarCache(lista);
 }

 // Envoltura común para llamar una función RPC de Supabase. Devuelve
 // {ok, data, error} de forma uniforme y nunca lanza.
 async function rpc(nombre, params) {
  var cli = obtenerCliente();
  if (!cli) return { ok: false, offline: true, error: null };
  try {
   var res = await cli.rpc(nombre, params);
   if (res.error) throw res.error;
   return { ok: true, data: res.data };
  } catch (err) {
   console.error("[EVO Supabase] " + nombre + ":", err);
   return { ok: false, error: err };
  }
 }

 /* ---------------------------------------------------------------------
  * 4) API PÚBLICA — StudentRepository
  * --------------------------------------------------------------------- */

 // LOGIN: intenta validar usuario+password contra la nube vía RPC
 // (nunca viaja ni se compara la contraseña en el cliente). Si no hay
 // red, cae a la copia local -- pero como esa copia nunca tuvo la
 // contraseña real (login_alumno tampoco la devuelve), en modo sin
 // conexión sólo puede reconocer un login que YA se validó antes en
 // este dispositivo (ver StudentRepository.buscarEnCache, que usa
 // loginOnboarding.js para el reingreso instantáneo -- no aquí).
 async function login(usuario, password) {
  // p_usuario/p_password son los MISMOS nombres que espera la función SQL
  // login_alumno(p_usuario text, p_password text) -- PostgREST empareja
  // los parámetros del RPC por nombre, no por posición, así que tienen
  // que coincidir exactamente (ver evo-english-arreglar-login.sql). El
  // .trim() aquí es redundante con el que ya hace loginOnboarding.js antes
  // de llamar a este método, pero se deja también en este punto para que
  // quede blindado sin depender de quién llame a login() en el futuro.
  var r = await rpc("login_alumno", { p_usuario: (usuario || "").trim(), p_password: (password || "").trim() });
  if (!r.ok) {
   avisar("No se pudo conectar con la nube (" + mensajeDeError(r.error) + "). Intenta de nuevo en un momento.");
   return null;
  }
  var fila = (r.data && r.data[0]) || null;
  if (fila) {
   var rs = await rpc("crear_sesion", { p_usuario: (usuario || "").trim(), p_password: (password || "").trim() });
   if (rs.ok && rs.data) guardarToken(usuario, rs.data);
   else avisar("Entraste, pero no se pudo asegurar tu sesión. Si el progreso no se guarda, vuelve a entrar.");
  }
  if (fila) mezclarEnCache(fila); // permite reingresar sin conexión después
  return fila; // null si el usuario/contraseña no coinciden
 }

 // Lista de alumnos para el Panel de Control (sin contraseñas). Si la
 // nube no responde, devuelve la última copia guardada -- nunca vacía de
 // golpe -- para no borrarle al admin lo que ya estaba viendo.
 async function adminListStudents(adminPassword) {
  var r = await rpc("admin_listar_alumnos", { p_admin_password: adminPassword });
  if (!r.ok) {
   avisar("No se pudo conectar con la nube (" + mensajeDeError(r.error) + "). Mostrando la última copia guardada.");
   return leerCache();
  }
  var lista = r.data || [];
  guardarCache(lista);
  return lista;
 }

 async function adminRegisterStudent(adminPassword, usuario, nombre, password) {
  var r = await rpc("admin_registrar_alumno", { p_admin_password: adminPassword, p_usuario: usuario, p_nombre: nombre, p_password: password });
  if (!r.ok) {
   var detalle = detalleError(r.error);
   // DEBUG TEMPORAL (pedido explícitamente): mientras se diagnostica el
   // problema de conexión con Supabase, esto muestra en un alert() el
   // texto EXACTO que devolvió la nube (message/details/hint/código),
   // en vez de un mensaje genérico. Quitar este alert() una vez resuelto.
   try { window.alert("[EVO Supabase] admin_registrar_alumno falló:\n\n" + detalle); } catch (_) {}
   // "errorDeRed: true" distingue ESTE tipo de falla (la llamada RPC en sí
   // no volvió, por red/timeout/etc.) de un rechazo de negocio normal como
   // "Ya existe un alumno con ese usuario" (que sí es una respuesta válida
   // de la función SQL, con r.ok=true). panelAdmin.js usa esta bandera para
   // saber cuándo vale la pena volver a comprobar si el alumno, a pesar del
   // error de transporte, terminó guardándose de todas formas.
   return { ok: false, error: "No se pudo guardar en la nube: " + detalle, errorDeRed: true };
  }
  // Llegar aquí significa que Supabase NO devolvió ningún error (r.ok es
  // true) -- es decir, el registro SÍ se guardó en la tabla. El único
  // fallo real que puede reportar la propia función SQL es un rechazo de
  // NEGOCIO explícito, como {ok:false, error:"Ya existe..."}: sólo en ese
  // caso devolvemos ese objeto tal cual.
  //
  // OJO: ya NO exigimos que "r.data" venga con contenido para considerar
  // esto un éxito. Antes, si la respuesta de Supabase llegaba sin cuerpo
  // (por ejemplo un 204 "No Content", o el valor json vacío/null que a
  // veces devuelve PostgREST) "r.data" podía ser null/undefined, y como
  // este método simplemente devolvía "r.data" tal cual, el código que
  // llama a esto (registrarAlumno, en loginOnboarding.js) interpretaba
  // ese "null" como fallo -- aunque el alumno YA estuviera guardado. La
  // señal correcta de éxito/fallo es la ausencia/presencia de error
  // (r.ok), nunca la forma de "data".
  if (r.data && typeof r.data === "object" && r.data.ok === false) {
   return r.data; // rechazo de negocio real, ej. "Ya existe un alumno con ese usuario."
  }
  return { ok: true };
 }

 // Conteos de alumnos nuevos por periodo (hoy, ayer, semana, mes, 2-6
 // meses, año) + los 8 más recientes, calculados en el servidor con hora de
 // México. Devuelve null si la nube no responde (el panel lo muestra como
 // "no disponible", nunca como ceros falsos).
 async function adminNewStudentsStats(adminPassword) {
  var r = await rpc("admin_alumnos_nuevos", { p_admin_password: adminPassword });
  if (!r.ok) return null;
  return r.data || null;
 }

 // Quiénes son los alumnos nuevos de un periodo (hoy, ayer, semana, mes,
 // m2..m6, anio). Devuelve null si la nube no responde.
 async function adminNewStudentsList(adminPassword, periodo) {
  var r = await rpc("admin_alumnos_nuevos_lista", { p_admin_password: adminPassword, p_periodo: periodo });
  if (!r.ok) return null;
  return r.data || [];
 }

 async function adminChangePassword(adminPassword, usuario, nuevaPassword) {
  var r = await rpc("admin_cambiar_password", { p_admin_password: adminPassword, p_usuario: usuario, p_nueva_password: nuevaPassword });
  if (!r.ok) { avisar("No se pudo cambiar la contraseña en la nube (" + detalleError(r.error) + ")."); return { ok: false }; }
  return r.data;
 }

 async function adminToggleActive(adminPassword, usuario) {
  var r = await rpc("admin_alternar_activo", { p_admin_password: adminPassword, p_usuario: usuario });
  if (!r.ok) { avisar("No se pudo actualizar el estado en la nube (" + detalleError(r.error) + ")."); return { ok: false }; }
  return r.data; // {ok, activo}
 }

 async function adminDeleteStudent(adminPassword, usuario) {
  var r = await rpc("admin_eliminar_alumno", { p_admin_password: adminPassword, p_usuario: usuario });
  if (!r.ok) { avisar("No se pudo eliminar en la nube (" + detalleError(r.error) + ")."); return { ok: false }; }
  return r.data;
 }

 // El propio alumno termina su asistente de bienvenida. Es "autoservicio"
 // (no pide contraseña de admin): sólo modifica su propia fila y son
 // datos de bajo riesgo (nombre confirmado, edad, meta diaria).
 async function completeOnboarding(usuario, datos) {
  var r = await rpc("completar_onboarding_s", {
   p_token: tokenDe(usuario), p_nombre: datos.nombre || null,
   p_edad: datos.edad != null ? datos.edad : null, p_meta_minutos: datos.metaMinutos != null ? datos.metaMinutos : null
  });
  if (!r.ok) { avisar("No se pudo guardar tu perfil en la nube (seguirás viéndolo en este dispositivo)."); return { ok: false }; }
  // Refleja el cambio también en la copia local, para que un reingreso
  // sin conexión ya no vuelva a mostrar el asistente de bienvenida.
  var actual = buscarEnCache(usuario) || { usuario: usuario };
  mezclarEnCache(Object.assign({}, actual, {
   nombre: datos.nombre != null ? datos.nombre : actual.nombre,
   edad: datos.edad != null ? datos.edad : actual.edad,
   meta_minutos: datos.metaMinutos != null ? datos.metaMinutos : actual.meta_minutos,
   onboarding_completo: true
  }));
  return r.data;
 }

 
 // Aceptaciones legales, ranking opcional y eliminación de cuenta (con el pase personal).
 async function estadoLegal(usuario, version) { var r = await rpc("estado_legal_s", { p_token: tokenDe(usuario), p_version: version }); return r.ok ? (r.data || null) : null; }
 async function guardarAceptaciones(usuario, version, items) { var r = await rpc("registrar_aceptaciones_s", { p_token: tokenDe(usuario), p_version: version, p_items: items }); return !!(r.ok && r.data === true); }
 async function fijarRanking(usuario, visible) { var r = await rpc("ranking_s", { p_token: tokenDe(usuario), p_visible: !!visible }); return !!(r.ok && r.data === true); }
 async function eliminarMiCuenta(usuario, password) {
  var r = await rpc("eliminar_mi_cuenta_s", { p_token: tokenDe(usuario), p_password: (password || "").trim() });
  if (!(r.ok && r.data === true)) return false;
  borrarToken(usuario);
  var key = (usuario || "").trim().toLowerCase();
  guardarCache(leerCache().filter(function (f) { return (f.usuario || "").toLowerCase() !== key; }));
  return true;
 }

 // Verifica la contraseña de admin contra Supabase. true / false / null (sin red).
 async function adminVerificar(adminPassword) {
  var r = await rpc("admin_alumnos_nuevos", { p_admin_password: adminPassword });
  if (r.ok) return true;
  if (r.offline || !r.error) return null;
  var m = String((r.error && (r.error.message || r.error)) || "");
  return /No autorizado/i.test(m) ? false : null;
 }

 // Consentimiento de padres/tutores (menores de 18). Se guarda quién
 // autorizó, su parentesco y cuándo, en la tabla consentimientos_tutor.
 async function registrarConsentimiento(usuario, edad, tutorNombre, parentesco) {
  var r = await rpc("registrar_consentimiento_s", { p_token: tokenDe(usuario), p_edad: edad, p_tutor_nombre: tutorNombre, p_parentesco: parentesco || null, p_version: "v1" });
  return !!(r.ok && r.data === true);
 }
 // Devuelve true / false, o null si no se pudo consultar (sin red).
 async function tieneConsentimiento(usuario) {
  var r = await rpc("tiene_consentimiento_s", { p_token: tokenDe(usuario) });
  return r.ok ? r.data === true : null;
 }

 // Progreso (nivel, xp, racha, insignia nueva) — se llama en segundo plano
 // desde savep() en index.html. NO muestra avisos visibles en cada error:
 // sería molesto interrumpir al alumno mientras estudia por un problema
 // de red pasajero. El progreso local sigue intacto de todas formas.
 // "progressData.insigniaNueva" (opcional) manda UNA insignia a la vez --
 // la función SQL "actualizar_progreso" la agrega sin duplicar y también
 // sube "racha_record" (el récord personal) cuando corresponde. Ver
 // migración "gamificacion_fase1_rachas_insignias_clasificacion".
 async function updateProgress(usuario, progressData) {
  var r = await rpc("actualizar_progreso_s", {
   p_token: tokenDe(usuario),
   p_nivel: progressData.nivel != null ? progressData.nivel : null,
   p_xp: progressData.xp != null ? progressData.xp : null,
   p_racha: progressData.racha != null ? progressData.racha : null,
   p_insignia_nueva: progressData.insigniaNueva != null ? progressData.insigniaNueva : null
  });
  if (r.ok) {
   var actual = buscarEnCache(usuario);
   if (actual) mezclarEnCache(Object.assign({}, actual, {
    nivel: progressData.nivel != null ? progressData.nivel : actual.nivel,
    xp: progressData.xp != null ? progressData.xp : actual.xp,
    racha: progressData.racha != null ? progressData.racha : actual.racha
   }));
  }
  return r.ok ? r.data : { ok: false };
 }

 // Copia COMPLETA del avance del alumno en la nube (lecciones hechas, nivel,
 // racha, etc.) para que no se pierda aunque cambie de navegador o celular.
 async function progresoGuardar(usuario, datos) {
  var r = await rpc("progreso_guardar_s", { p_token: tokenDe(usuario), p_datos: datos });
  return !!(r.ok && r.data === true);
 }
 async function progresoLeer(usuario) {
  var r = await rpc("progreso_leer_s", { p_token: tokenDe(usuario) });
  return r.ok ? (r.data || null) : null; // null = sin conexión
 }

 // ===== Batallas entre alumnos (emparejar, marcador en vivo, trofeos) =====
 async function soyMaestro(usuario) {
  var r = await rpc("soy_maestro_s", { p_token: tokenDe(usuario) });
  return !!(r.ok && r.data && r.data.ok && r.data.maestro);
 }
 async function salaCrearM(usuario, nivel, preguntas, tiempo, titulo) {
  var r = await rpc("sala_crear_m", { p_token: tokenDe(usuario), p_nivel: nivel, p_preguntas: preguntas, p_tiempo: tiempo | 0, p_titulo: titulo || null });
  return r.ok && r.data && r.data.ok ? r.data : null;
 }
 async function salaControlM(usuario, id, accion) {
  var r = await rpc("sala_control_m", { p_token: tokenDe(usuario), p_id: id, p_accion: accion });
  return r.ok && r.data && r.data.ok ? r.data : null;
 }
 async function salaEstadoM(usuario, id) {
  var r = await rpc("sala_estado_m", { p_token: tokenDe(usuario), p_id: id });
  return r.ok && r.data && r.data.ok ? r.data : null;
 }
 async function salaMaestros(adminPw) {
  var r = await rpc("sala_maestros_a", { p_admin_password: adminPw });
  return r.ok && r.data && r.data.ok ? r.data.lista : null;
 }
 async function salaMaestroPoner(adminPw, usuario, valor) {
  var r = await rpc("sala_maestro_poner_a", { p_admin_password: adminPw, p_usuario: usuario, p_valor: !!valor });
  return !!(r.ok && r.data && r.data.ok);
 }
 async function salaCrear(adminPw, nivel, preguntas, tiempo, titulo) {
  var r = await rpc("sala_crear_a", { p_admin_password: adminPw, p_nivel: nivel, p_preguntas: preguntas, p_tiempo: tiempo | 0, p_titulo: titulo || null });
  return r.ok && r.data && r.data.ok ? r.data : null;
 }
 async function salaControl(adminPw, id, accion) {
  var r = await rpc("sala_control_a", { p_admin_password: adminPw, p_id: id, p_accion: accion });
  return r.ok && r.data && r.data.ok ? r.data : null;
 }
 async function salaEstadoA(adminPw, id) {
  var r = await rpc("sala_estado_a", { p_admin_password: adminPw, p_id: id });
  return r.ok && r.data && r.data.ok ? r.data : null;
 }
 async function salaUnirse(usuario, codigo) {
  var r = await rpc("sala_unirse_s", { p_token: tokenDe(usuario), p_codigo: codigo });
  if (!r.ok) return { ok: false, error: "sin_red" };
  return r.data || { ok: false, error: "sin_red" };
 }
 async function salaEstado(usuario, id) {
  var r = await rpc("sala_estado_s", { p_token: tokenDe(usuario), p_id: id });
  return r.ok && r.data && r.data.ok ? r.data : null;
 }
 async function salaResponder(usuario, id, i, eleccion) {
  var r = await rpc("sala_responder_s", { p_token: tokenDe(usuario), p_id: id, p_i: i | 0, p_eleccion: eleccion | 0 });
  return r.ok && r.data && r.data.ok ? r.data : null;
 }
 async function batallaBuscar(usuario, modo, preguntas) {
  var r = await rpc("batalla_buscar_s", { p_token: tokenDe(usuario), p_modo: modo, p_preguntas: preguntas });
  return r.ok && r.data && r.data.ok ? r.data : null;
 }
 async function batallaEstado(usuario, id) {
  var r = await rpc("batalla_estado_s", { p_token: tokenDe(usuario), p_id: id });
  return r.ok && r.data && r.data.ok ? r.data : null;
 }
 async function batallaResponder(usuario, id, i, ok, pts) {
  var r = await rpc("batalla_responder_s", { p_token: tokenDe(usuario), p_id: id, p_i: i, p_ok: !!ok, p_pts: pts | 0 });
  return r.ok && r.data && r.data.ok ? r.data : null;
 }
 async function batallaCancelar(usuario, id) {
  var r = await rpc("batalla_cancelar_s", { p_token: tokenDe(usuario), p_id: id });
  return !!(r.ok && r.data === true);
 }
 async function batallaTop(usuario, limite) {
  var r = await rpc("batalla_top_s", { p_token: tokenDe(usuario), p_limite: limite || 10 });
  return r.ok ? (r.data || null) : null;
 }

 /* ---------- Tesoro (Fase 4): monedas, gemas, cofres, logros, tienda, rankings ---------- */
 async function tesoroLlamar(nombre, args) {
  var r = await rpc(nombre, args);
  return r.ok && r.data && typeof r.data === "object" ? r.data : null;
 }
 async function tesoroEstado(usuario) { return tesoroLlamar("tesoro_estado_s", { p_token: tokenDe(usuario) }); }
 async function tesoroEvento(usuario, tipo, clave, datos) { return tesoroLlamar("tesoro_evento_s", { p_token: tokenDe(usuario), p_tipo: tipo, p_clave: String(clave), p_datos: datos || {} }); }
 async function tesoroAbrir(usuario, tipo) { return tesoroLlamar("tesoro_abrir_s", { p_token: tokenDe(usuario), p_tipo: tipo }); }
 async function tesoroComprar(usuario, item) { return tesoroLlamar("tesoro_comprar_s", { p_token: tokenDe(usuario), p_item: item }); }
 async function tesoroEquipar(usuario, slot, item) { return tesoroLlamar("tesoro_equipar_s", { p_token: tokenDe(usuario), p_slot: slot, p_item: item || "" }); }
 async function tesoroPerfil(usuario, apodo) { return tesoroLlamar("tesoro_perfil_s", { p_token: tokenDe(usuario), p_apodo: apodo }); }
 async function tesoroRegalar(pw, usuario, item) { return tesoroLlamar("tesoro_regalar_a", { p_pw: pw, p_usuario: usuario, p_item: item }); }
 async function premiumPagar(usuario, item) {
  var r;
  try { r = await fetch("/api/checkout-premium", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: tokenDe(usuario), item: item }) }); }
  catch (e) { return null; }
  var t = ""; try { t = await r.text(); } catch (e) {}
  try { return JSON.parse(t); } catch (e) { return { ok: false, error: "http_" + r.status }; }
}
async function juegoFin(usuario, clave, modo, datos) { return tesoroLlamar("juego_fin_s", { p_token: tokenDe(usuario), p_clave: clave, p_modo: modo, p_datos: datos }); }
async function tesoroCanjear(usuario, codigo) { return tesoroLlamar("tesoro_canjear_s", { p_token: tokenDe(usuario), p_codigo: codigo }); }
async function tesoroCodigoCrear(pw, item, n) { return tesoroLlamar("tesoro_codigo_crear_a", { p_pw: pw, p_item: item, p_cantidad: n || 1 }); }
async function tesoroRanking(usuario, tipo, limite) { return tesoroLlamar("tesoro_ranking_s", { p_token: tokenDe(usuario), p_tipo: tipo, p_limite: limite || 10 }); }

 // Perfil de gamificación (récord de racha + insignias) de UN alumno --
 // se llama justo después de iniciar sesión, para traer lo que ya tenía
 // guardado en la nube sin tener que tocar login_alumno.
 async function obtenerPerfilGamificacion(usuario) {
  var r = await rpc("perfil_gamificacion_s", { p_token: tokenDe(usuario) });
  if (!r.ok) return null;
  var fila = (r.data && r.data[0]) || null;
  return fila; // {racha_record, insignias} o null si no hay conexión
 }

 // Clasificación pública entre los alumnos activos de la escuela (nombre,
 // xp, racha, nivel -- nunca password ni datos privados). Si no hay
 // conexión, devuelve una lista vacía: la pantalla de clasificación ya
 // sabe mostrar su propio estado de "sin conexión" en ese caso.
 async function obtenerClasificacion(limite) {
  var r = await rpc("clasificacion_publica", { p_limite: limite || 20 });
  if (!r.ok) return { ok: false, lista: [] };
  return { ok: true, lista: r.data || [] };
 }

 // ===== Clasificación mundial (apodo + país; nunca el nombre real) =====
 async function perfilMundial(usuario) {
  var r = await rpc("mundial_perfil_s", { p_token: tokenDe(usuario) });
  if (!r.ok) return { ok: false };
  var f = (r.data && r.data[0]) || {};
  return { ok: true, pais: f.pais || null, apodo: f.apodo || null, oculto: !!f.oculto };
 }
 async function actualizarMundial(usuario, d) {
  var r = await rpc("mundial_actualizar_s", {
   p_token: tokenDe(usuario), p_pais: d.pais || null, p_apodo: d.apodo || null,
   p_rp: d.rp != null ? d.rp : null, p_xp_semana: d.xpSem != null ? d.xpSem : null,
   p_semana_id: d.semId || null, p_temp_id: d.tempId || null,
   p_liga: d.liga != null ? d.liga : null, p_oculto: d.oculto != null ? !!d.oculto : null });
  return r.ok ? (r.data || { ok: false }) : { ok: false, error: "offline" };
 }
 async function obtenerMundial(usuario, periodo, pais, limite) {
  var r = await rpc("clasificacion_mundial_s", { p_token: tokenDe(usuario), p_periodo: periodo || "siempre", p_pais: pais || null, p_limite: limite || 50 });
  return r.ok ? { ok: true, lista: r.data || [] } : { ok: false, lista: [] };
 }
 async function obtenerPaises(periodo, limite) {
  var r = await rpc("clasificacion_paises", { p_periodo: periodo || "siempre", p_limite: limite || 10 });
  return r.ok ? { ok: true, lista: r.data || [] } : { ok: false, lista: [] };
 }

 // ===== Analítica para el maestro (telemetría ligera; nada de esto bloquea al alumno) =====
 async function reportarActividad(usuario, d) {
  var r = await rpc("evo_reportar_actividad_s", { p_token: tokenDe(usuario), p_xp: d.xp | 0, p_lecciones: d.lec | 0, p_preguntas: d.preg | 0, p_aciertos: d.acc | 0, p_segundos: d.seg | 0 });
  return !!(r.ok && r.data && r.data.ok);
 }
 async function reportarLatido(usuario, seg) {
  var r = await rpc("evo_latido_s", { p_token: tokenDe(usuario), p_segundos: seg | 0 });
  return !!(r.ok && r.data && r.data.ok);
 }
 async function adminTiempoDia(adminPassword, dia) {
  var r = await rpc("admin_tiempo_dia", { p_admin_password: adminPassword, p_dia: dia || null });
  return r.ok ? (r.data || null) : null;
 }
 async function reportarFallos(usuario, items) {
  var r = await rpc("evo_reportar_fallos_s", { p_token: tokenDe(usuario), p_items: items });
  return !!(r.ok && r.data && r.data.ok);
 }
 async function reportarError(usuario, d) {
  var r = await rpc("evo_reportar_error", { p_token: usuario ? tokenDe(usuario) : null, p_mensaje: d.mensaje, p_origen: d.origen, p_ruta: d.ruta, p_navegador: d.navegador, p_version: d.version });
  return !!(r.ok && r.data && r.data.ok);
 }
 async function adminAnalitica(adminPassword) {
  var r = await rpc("admin_analitica", { p_admin_password: adminPassword });
  return r.ok ? (r.data || null) : null;
 }
 async function adminRespaldo(adminPassword, que, extra) {
  var r = await rpc(que, Object.assign({ p_admin_password: adminPassword }, extra || {}));
  return r.ok ? (r.data == null ? true : r.data) : null;
 }
 async function adminErroresResueltos(adminPassword) {
  var r = await rpc("admin_errores_resueltos", { p_admin_password: adminPassword });
  return !!r.ok;
 }

 // NOTA: este módulo tenía aquí un método chatLevo() que llamaba a la
 // Edge Function "chat-levo" de Supabase para el chat de LEVO AI. Esa
 // integración se pospuso a una segunda etapa, así que se quitó de aquí
 // junto con toda la interfaz de chat en index.html. El código de la
 // Edge Function sigue intacto en supabase/functions/chat-levo/index.ts
 // (nunca llegó a desplegarse) para cuando se reactive el proyecto. No
 // queda ninguna llamada a chatLevo en el resto de la app.

 return {
  login: login,
  adminListStudents: adminListStudents,
  adminNewStudentsStats: adminNewStudentsStats,
  adminNewStudentsList: adminNewStudentsList,
  adminRegisterStudent: adminRegisterStudent,
  adminChangePassword: adminChangePassword,
  adminToggleActive: adminToggleActive,
  adminDeleteStudent: adminDeleteStudent,
  completeOnboarding: completeOnboarding,
  tokenDe: tokenDe,
  borrarToken: borrarToken,
  adminVerificar: adminVerificar,
  estadoLegal: estadoLegal,
  guardarAceptaciones: guardarAceptaciones,
  fijarRanking: fijarRanking,
  eliminarMiCuenta: eliminarMiCuenta,
  registrarConsentimiento: registrarConsentimiento,
  tieneConsentimiento: tieneConsentimiento,
  updateProgress: updateProgress,
  obtenerPerfilGamificacion: obtenerPerfilGamificacion,
  progresoGuardar: progresoGuardar,
  batallaBuscar: batallaBuscar,
  soyMaestro: soyMaestro, salaCrearM: salaCrearM, salaControlM: salaControlM, salaEstadoM: salaEstadoM, salaMaestros: salaMaestros, salaMaestroPoner: salaMaestroPoner,
  salaCrear: salaCrear, salaControl: salaControl, salaEstadoA: salaEstadoA, salaUnirse: salaUnirse, salaEstado: salaEstado, salaResponder: salaResponder,
  batallaEstado: batallaEstado,
  batallaResponder: batallaResponder,
  batallaCancelar: batallaCancelar,
  batallaTop: batallaTop,
  tesoroEstado: tesoroEstado, tesoroEvento: tesoroEvento, tesoroAbrir: tesoroAbrir, tesoroComprar: tesoroComprar, tesoroEquipar: tesoroEquipar, tesoroRanking: tesoroRanking, tesoroPerfil: tesoroPerfil, tesoroRegalar: tesoroRegalar, tesoroCanjear: tesoroCanjear, juegoFin: juegoFin, premiumPagar: premiumPagar, tesoroCodigoCrear: tesoroCodigoCrear,
  progresoLeer: progresoLeer,
  obtenerClasificacion: obtenerClasificacion,
  perfilMundial: perfilMundial,
  reportarActividad: reportarActividad,
  reportarLatido: reportarLatido,
  adminTiempoDia: adminTiempoDia,
  reportarFallos: reportarFallos,
  reportarError: reportarError,
  adminAnalitica: adminAnalitica,
  adminErroresResueltos: adminErroresResueltos,
  adminRespaldo: adminRespaldo,
  actualizarMundial: actualizarMundial,
  obtenerMundial: obtenerMundial,
  obtenerPaises: obtenerPaises,
  buscarEnCache: buscarEnCache
 };
})();
