/* ==========================================================================
   LOGIN + ONBOARDING + ROLES — puerta de entrada a EVO English
   ==========================================================================
   Archivo independiente: controla quién puede entrar y qué ve cada quien
   (alumno -> mapa; admin -> Panel de Control), y el asistente de
   bienvenida guiado por LEVO para alumnos nuevos. No toca el motor de
   Lecciones ni el de Aventura -- solo decide CUÁNDO se les deja entrar y
   CON QUÉ perfil. Todo lo que toca a Supabase pasa por StudentRepository
   (ver supabaseRepo.js); este archivo nunca llama a Supabase directamente.

   ROLES:
     - "admin": cuenta fija (usuario admin; su contraseña vive solo en Supabase), NO vive en la nube -- es la
       llave maestra de la escuela y debe seguir funcionando aunque
       Supabase esté caído. Ver ADMIN_FIJO abajo.
     - "alumno": vive en la tabla "alumnos" de Supabase (StudentRepository)
       y se guarda además en una copia local ("evo-alumnos-cache", ver
       supabaseRepo.js) para poder entrar sin esperar a la red.

   MODELO DE DATOS:
     evo-sesion  -> { usuario } de quien tiene la sesión abierta en ESTE
                    dispositivo/navegador (esto sí es local a propósito:
                    cada dispositivo recuerda su propia sesión).
     evo-config  -> { telefonoSoporte, paisSoporte, elevenlabsVoiceId }
                    (config local del Panel de Control; no viaja a la
                    nube en esta versión -- fuera del alcance de esta
                    integración con Supabase).
     Tabla "alumnos" en Supabase (usuario, nombre, password, activo,
     edad, meta_minutos, onboarding_completo, xp, racha, nivel), BLINDADA
     con Row Level Security + funciones RPC (login_alumno, admin_*,
     completar_onboarding, actualizar_progreso) — ver la nota de
     seguridad y el SQL en supabaseRepo.js / evo-english-supabase-
     seguridad.sql. Ni este archivo ni el navegador leen la tabla directo,
     y la contraseña nunca viaja de vuelta al cliente.

   FLUJO:
     1) Si hay sesión guardada de "admin" -> Panel de Control (instantáneo,
        sin red).
     2) Si hay sesión guardada de un alumno -> se busca primero en la
        copia local (instantáneo, funciona sin conexión); si no está
        pausado, entra directo con esos datos.
     3) Si no hay sesión -> pantalla de login. Al validar, "admin" se
        compara localmente; cualquier otro usuario se valida contra la
        nube (StudentRepository.login(), que llama a login_alumno() —
        la contraseña nunca se compara en el navegador).
     4) Alumno sin onboarding completo -> asistente de 3 pasos con LEVO,
        que al terminar guarda su perfil en la nube (y localmente).

   Estructura interna:
     1) CONFIGURACIÓN Y UTILIDADES
     2) MAPEO DE FILAS (Supabase <-> forma que usa el resto de la app)
     3) SESIÓN ACTUAL
     4) API de ALUMNOS para el Panel de Control (usa StudentRepository)
     5) RENDER — pantalla de login
     6) RENDER — asistente de onboarding (3 pasos)
     7) API PÚBLICA (init, cerrarSesion, usuarios, config)
   ========================================================================== */
var LoginOnboarding = (function () {
 "use strict";

 /* ---------------------------------------------------------------------
  * 1) CONFIGURACIÓN Y UTILIDADES
  * --------------------------------------------------------------------- */
 // Cuenta de administrador: fija a propósito (no vive en Supabase) para
 // que la escuela SIEMPRE pueda entrar al Panel, incluso sin internet.
 var ADMIN_FIJO = { nombre: "Administrador", rol: "admin", activo: true };
 // La contraseña de admin YA NO está en el código: vive solo en Supabase.
 // Se escribe al entrar y se guarda únicamente en esta pestaña (sessionStorage).
 var CLAVE_ADMIN_PW = "evo-admin-pw";
 function adminPass() { try { return sessionStorage.getItem(CLAVE_ADMIN_PW) || ""; } catch (_) { return ""; } }
 function guardarAdminPass(p) { try { sessionStorage.setItem(CLAVE_ADMIN_PW, p); } catch (_) {} }
 var CLAVE_SESION = "evo-sesion";
 var CLAVE_CONFIG = "evo-config";
 var METAS_MIN = [5, 10, 15, 20];
 var CONFIG_DEFAULT = { telefonoSoporte: "916 341 6965", paisSoporte: "52", elevenlabsVoiceId: "bMxLr8fP6hzNRRi9nJxU" };

 function leerJSON(clave, porDefecto) {
  try { var v = JSON.parse(localStorage.getItem(clave) || "null"); return v == null ? porDefecto : v; }
  catch (_) { return porDefecto; }
 }
 function guardarJSON(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (_) {} }
 function normUser(u) { return (u || "").trim().toLowerCase(); }

 /* ---------------------------------------------------------------------
  * 2) MAPEO DE FILAS — Supabase usa snake_case (meta_minutos,
  *    onboarding_completo); el resto de la app (Perfil, onboarding, etc.)
  *    ya esperaba camelCase desde antes de esta integración. Este mapeo
  *    es el único lugar que conoce ambas formas, para no desparramar
  *    "meta_minutos" por todo el archivo.
  * --------------------------------------------------------------------- */
 // Nota: desde el blindaje con RPC, ninguna fila que llega del lado del
 // cliente trae "password" (ni en texto plano ni su hash) -- las
 // funciones login_alumno()/admin_listar_alumnos() ya no la devuelven.
 function filaAUsuario(f) {
  return { usuario: f.usuario, nombre: f.nombre, rol: "alumno",
   activo: f.activo !== false, edad: f.edad || null, metaMinutos: f.meta_minutos || null,
   onboardingCompleto: !!f.onboarding_completo, xp: f.xp || 0, racha: f.racha || 0, nivel: f.nivel || "A1" };
 }
 /* ---------------------------------------------------------------------
  * 3) SESIÓN ACTUAL (local al dispositivo, a propósito)
  * --------------------------------------------------------------------- */
 function leerSesion() { return leerJSON(CLAVE_SESION, null); }
 function guardarSesion(usuario) { guardarJSON(CLAVE_SESION, { usuario: normUser(usuario) }); }
 function borrarSesion() { try { localStorage.removeItem(CLAVE_SESION); } catch (_) {} }

 var USUARIO_ACTUAL = null; // {usuario, nombre, rol, edad, metaMinutos}
 function aplicarUsuarioActual(key, u) {
  USUARIO_ACTUAL = { usuario: key, nombre: u.nombre, rol: u.rol, edad: u.edad || null, metaMinutos: u.metaMinutos || null };
  window.USUARIO_ACTUAL = USUARIO_ACTUAL;
  if (typeof USER !== "undefined" && u.nombre) USER.name = u.nombre;
 }

 /* ---------------------------------------------------------------------
  * 4) API DE ALUMNOS para el Panel de Control — toda pasa por
  *    StudentRepository (Supabase), nunca por localStorage directo.
  *    Desde el blindaje con RLS+RPC, cada acción de administración exige
  *    la contraseña de admin (adminPass()) como credencial ante
  *    Supabase -- estas funciones la agregan automáticamente, así que
  *    panelAdmin.js sigue llamando a estos métodos exactamente igual que
  *    antes, sin saber nada de contraseñas ni de Supabase.
  * --------------------------------------------------------------------- */
 async function listarAlumnos() {
  var filas = await StudentRepository.adminListStudents(adminPass());
  return filas.map(function (f) {
   // "racha" = días consecutivos activos (viene de la tabla "alumnos" en
   // Supabase, columna "racha", ya actualizada en vivo por
   // actualizar_progreso() cada vez que el alumno estudia -- ver
   // sincronizarProgresoNube() en index.html).
   return { usuario: f.usuario, nombre: f.nombre, edad: f.edad, metaMinutos: f.meta_minutos, activo: f.activo !== false, xp: f.xp || 0, racha: f.racha || 0 };
  });
 }

 async function alumnosNuevos() {
  return StudentRepository.adminNewStudentsStats(adminPass());
 }
 async function analitica() { return StudentRepository.adminAnalitica(adminPass()); }
 async function tiempoDia(dia) { return StudentRepository.adminTiempoDia(adminPass(), dia); }
 async function respaldoRpc(que, extra) { return StudentRepository.adminRespaldo(adminPass(), que, extra); }
 async function erroresResueltos() { return StudentRepository.adminErroresResueltos(adminPass()); }
 async function alumnosNuevosLista(periodo) {
  return StudentRepository.adminNewStudentsList(adminPass(), periodo);
 }

 async function registrarAlumno(nombre, usuario, password) {
  nombre = (nombre || "").trim(); var key = normUser(usuario); password = (password || "").trim();
  if (!nombre || !key || !password) return { ok: false, error: "Completa nombre, usuario y contraseña." };
  if (key === "admin") return { ok: false, error: "\"admin\" es una cuenta reservada; elige otro usuario." };
  // El duplicado ya no se revisa aquí: admin_registrar_alumno() lo hace
  // dentro de la misma función SQL (una sola consulta atómica en el
  // servidor), así que no hay ventana de tiempo entre "revisar" y
  // "guardar" en la que dos registros simultáneos pudieran chocar.
  var res = await StudentRepository.adminRegisterStudent(adminPass(), key, nombre, password);
  if (!res || !res.ok) {
   // "errorDeRed" viaja tal cual desde supabaseRepo.js -- ver el comentario
   // ahí: le dice a panelAdmin.js si vale la pena revisar la lista fresca
   // antes de mostrar el aviso rojo (sólo aplica a fallas de transporte,
   // nunca a un rechazo de negocio real como "usuario ya existe").
   return { ok: false, error: (res && res.error) || "No se pudo guardar en la nube. Intenta de nuevo.", errorDeRed: !!(res && res.errorDeRed) };
  }
  return { ok: true };
 }
 async function cambiarPassword(usuario, nuevaPassword) {
  var key = normUser(usuario);
  if (!(nuevaPassword || "").trim()) return { ok: false };
  var res = await StudentRepository.adminChangePassword(adminPass(), key, nuevaPassword.trim());
  return { ok: !!(res && res.ok) };
 }
 async function alternarActivo(usuario) {
  var key = normUser(usuario);
  var res = await StudentRepository.adminToggleActive(adminPass(), key);
  return { ok: !!(res && res.ok), activo: res && res.activo };
 }
 async function eliminarAlumno(usuario) {
  var key = normUser(usuario);
  var res = await StudentRepository.adminDeleteStudent(adminPass(), key);
  return { ok: !!(res && res.ok) };
 }

 /* ---------------------------------------------------------------------
  * 5) RENDER — PANTALLA DE LOGIN
  * --------------------------------------------------------------------- */
 function overlay() {
  var el = document.getElementById("auth-overlay");
  if (!el) { el = document.createElement("div"); el.id = "auth-overlay"; document.body.appendChild(el); }
  return el;
 }
 // Capa de fondo cinematográfico (video en loop + overlay oscuro), igual
 // que el login de English Live: vive FUERA del contenedor que cada
 // pantalla re-pinta (login, pasos de onboarding) para que el video nunca
 // se reinicie ni parpadee al pasar de una pantalla a otra -- se crea una
 // sola vez y queda detrás de todo el flujo de autenticación.
 // Reemplaza /assets/login-bg.webm + /assets/login-bg.mp4 (y opcionalmente
 // /assets/login-bg-poster.jpg, el cuadro que se ve mientras el video
 // carga) con tu propio archivo; si ninguno de los dos existe o el
 // navegador no puede reproducir ninguno, el <video> se oculta solo (ver
 // el "error" más abajo) y queda el fondo degradado oscuro de
 // #auth-overlay de toda la vida -- la pantalla nunca se rompe.
 // Se ofrecen dos formatos porque ningún navegador soporta los dos: WebM
 // (VP9) primero por ser más liviano (lo usan Chrome, Firefox, Edge...),
 // y MP4 (H.264) como respaldo obligatorio para Safari/iOS, que no
 // reproduce WebM. El navegador elige solo el primero que sí sabe tocar.
 function fondoCinematico() {
  if (document.getElementById("auth-bgvideo")) return;
  var bg = document.createElement("div");
  bg.id = "auth-bgvideo";
  bg.setAttribute("aria-hidden", "true");
  bg.innerHTML =
   '<video class="auth-bgvideo-el" autoplay muted loop playsinline poster="assets/login-bg-poster.jpg">'
   + '<source src="assets/login-bg.webm" type="video/webm">'
   + '<source src="assets/login-bg.mp4" type="video/mp4">'
   + '</video>'
   + '<div class="auth-bgoverlay"></div>';
  overlay().appendChild(bg);
  var video = bg.querySelector("video");
  // Sin archivo de video (404) o formato no soportado: se oculta la capa
  // entera y queda sólo el overlay oscuro + el fondo degradado de siempre.
  video.addEventListener("error", function () { bg.style.display = "none"; });
  // Alguien con "reducir movimiento" activado en su sistema: se pausa el
  // video (queda el poster/último cuadro, quieto) en vez de forzarle una
  // animación de fondo constante.
  try {
   if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.pause();
  } catch (e) {}
 }
 // Contenedor donde cada pantalla (login, pasos de onboarding) pinta su
 // propio HTML -- separado de fondoCinematico() para que reemplazar este
 // innerHTML nunca toque ni reinicie el <video> de fondo.
 function contenedor() {
  fondoCinematico();
  var c = document.getElementById("auth-content");
  if (!c) { c = document.createElement("div"); c.id = "auth-content"; overlay().appendChild(c); }
  return c;
 }
 function quitarOverlay() { var el = document.getElementById("auth-overlay"); if (el) el.remove(); }
 function waLink() { var c = leerConfig(); return "https://wa.me/" + c.paisSoporte + soloDigitos(c.telefonoSoporte); }
 function soloDigitos(s) { return (s || "").replace(/\D/g, ""); }

 function pintarLogin(cont) {
  var c = leerConfig();
  contenedor().innerHTML =
   '<div class="auth-card">'
   + '<div class="auth-mascota">' + EvoMascot(84, "welcome") + '<div class="auth-globo">¡Hola, futuro bilingüe!</div></div>'
   + '<h1 class="auth-h1">EVO English</h1>'
   + '<p class="auth-sub">Inicia sesión para continuar tu aventura</p>'
   + '<form id="login-screen" novalidate>'
   + '<label class="auth-label" for="login-user">Usuario</label>'
   + '<input class="auth-input" id="login-user" name="usuario" type="text" autocomplete="username" required placeholder="Tu usuario">'
   + '<label class="auth-label" for="login-pass">Contraseña</label>'
   + '<input class="auth-input" id="login-pass" name="password" type="password" autocomplete="current-password" required placeholder="Tu contraseña">'
   + '<label id="login-acepto-w" style="display:flex;gap:10px;align-items:flex-start;margin:14px 0 4px;color:#EAF2FF;font-size:13.5px;line-height:1.45;cursor:pointer">'
   + '<input type="checkbox" id="login-acepto" style="width:22px;height:22px;flex:none;margin-top:1px">'
   + '<span>Acepto los <a href="terminos.html" target="_blank" rel="noopener" style="color:#7FB2FF">Términos y Condiciones</a> y el <a href="privacidad.html" target="_blank" rel="noopener" style="color:#7FB2FF">Aviso de Privacidad</a>, y confirmo que tengo la edad necesaria o la <a href="autorizacion.html" target="_blank" rel="noopener" style="color:#7FB2FF">autorización de mi madre, padre o tutor</a>.</span></label>'
   + '<p class="auth-err" id="login-err" hidden></p>'
   + '<button type="submit" class="auth-btn3d">Iniciar Sesión</button>'
   + '</form>'
   + '<p class="auth-ayuda">¿Necesitas ayuda o tu acceso? Contáctanos: '
   + '<a href="' + waLink() + '" target="_blank" rel="noopener">' + esc(c.telefonoSoporte) + '</a></p>'
   + '</div>';
  var form = document.getElementById("login-screen");
  form.addEventListener("submit", async function (ev) {
   ev.preventDefault();
   var key = normUser(document.getElementById("login-user").value);
   // .trim() en la contraseña -- simétrico con registrarAlumno(), que ya
   // recorta espacios antes de guardar. Antes había una asimetría: si el
   // alumno (o su teclado, en el celular) agregaba un espacio de más al
   // escribir la contraseña, el login fallaba aunque la contraseña fuera
   // "la misma" a simple vista. El arreglo real vive en el SQL (login_alumno
   // ahora también hace trim(p_password) del lado del servidor), pero
   // recortamos aquí también para no depender sólo de eso.
   var pass = document.getElementById("login-pass").value.trim();
   var errEl = document.getElementById("login-err"), boton = form.querySelector("button[type=submit]");
   if (!key || !pass) { errEl.textContent = "Escribe tu usuario y contraseña para continuar."; errEl.hidden = false; return; }
   var yaAcepto = false; try { yaAcepto = localStorage.getItem("evoLegalOk:" + key + ":" + VER_LEGAL) === "1"; } catch (_) {}
   var marcada = !!document.getElementById("login-acepto").checked;
   if (key !== "admin" && !marcada && !yaAcepto) { errEl.textContent = "Para entrar, marca la casilla de Términos y Aviso de Privacidad."; errEl.hidden = false; return; }
   errEl.hidden = true;

   if (key === "admin") {
    boton.disabled = true; var txtAdm = boton.textContent; boton.textContent = "Entrando…";
    var okAdm = await StudentRepository.adminVerificar(pass);
    boton.disabled = false; boton.textContent = txtAdm;
    if (okAdm === null) { errEl.textContent = "No se pudo verificar. Revisa tu internet e inténtalo otra vez."; errEl.hidden = false; return; }
    if (!okAdm) { errEl.textContent = "Usuario o contraseña incorrectos."; errEl.hidden = false; return; }
    guardarAdminPass(pass);
    guardarSesion("admin");
    entrarComo("admin", ADMIN_FIJO, cont);
    return;
   }

   // Alumno: la validación de la contraseña ahora pasa por la función
   // login_alumno() en Supabase (nunca se compara en el navegador ni la
   // contraseña viaja de vuelta) -- muestra un estado de "Entrando…"
   // mientras se resuelve para que no se sienta como que el botón no
   // hizo nada.
   boton.disabled = true; var textoOriginal = boton.textContent; boton.textContent = "Entrando…";
   var fila = await StudentRepository.login(key, pass);
   boton.disabled = false; boton.textContent = textoOriginal;
   if (!fila) { errEl.textContent = "Usuario o contraseña incorrectos."; errEl.hidden = false; return; }
   var u = filaAUsuario(fila);
   if (u.activo === false) { errEl.textContent = "Tu acceso está pausado. Contacta a la escuela para reactivarlo."; errEl.hidden = false; return; }
   guardarSesion(key);
   if (marcada || yaAcepto) {
    var okAc = marcada ? await StudentRepository.guardarAceptaciones(key, VER_LEGAL, { terminos: true, privacidad: true, edad: true }) : true;
    if (okAc) { try { localStorage.setItem("evoLegalOk:" + key + ":" + VER_LEGAL, "1"); } catch (_) {} }
   }
   entrarComo(key, u, cont);
  });
 }

 // Decide a dónde va cada quien después de validar sus credenciales.
 function entrarComo(key, u, cont) {
  aplicarUsuarioActual(key, u);
  if (u.rol === "admin") {
   quitarOverlay();
   // El admin nunca entra directo al mapa: primero ve el Panel de Control.
   PanelAdmin.mostrar({
    modoAlumno: function () { window.cargarProgParaUsuario(null); cont(); },
    cerrarSesion: cerrarSesion
   });
   return;
  }
  verificarLegal(key, u, function () {
   if (!u.onboardingCompleto) { pintarPaso1(key, u, cont); return; }
   continuarEntrada(key, u, cont);
  });
 }

 // Pantalla de aceptación de Términos, Aviso de Privacidad y edad/autorización.
 // Se muestra una vez por versión de los documentos; queda registrada en Supabase.
 var VER_LEGAL = "2026-11-22";
 function verificarLegal(key, u, siguiente) {
  var marca = "evoLegalOk:" + key + ":" + VER_LEGAL, ya = false;
  try { ya = localStorage.getItem(marca) === "1"; } catch (_) {}
  if (ya) { siguiente(); return; }
  StudentRepository.estadoLegal(key, VER_LEGAL).then(function (est) {
   if (est === null) { siguiente(); return; } // sin conexión: no se bloquea la práctica
   try { if (est.voz) localStorage.setItem("evoVoz:" + key, "1"); localStorage.setItem("evoRank:" + key, est.ranking ? "1" : "0"); } catch (_) {}
   if (est.terminos && est.privacidad && est.edad) { try { localStorage.setItem(marca, "1"); } catch (_) {} siguiente(); return; }
   pintarLegal(key, u, marca, siguiente);
  });
 }
 function pintarLegal(key, u, marca, siguiente) {
  var adulto = !!(u.edad && u.edad >= 18);
  contenedor().innerHTML = '<div class="auth-card ob-card">'
   + '<div class="auth-mascota">' + rostroLevo(64) + '<div class="auth-globo">Antes de empezar</div></div>'
   + '<p style="color:#EAF2FF;font-size:15px;line-height:1.5;margin:8px 0 6px">Para usar EVO ENGLISH necesitamos que leas y aceptes lo siguiente:</p>'
   + '<form id="ob-legal" novalidate style="color:#EAF2FF;font-size:14.5px;line-height:1.45">'
   + '<label style="display:flex;gap:10px;align-items:flex-start;margin:12px 0;cursor:pointer"><input type="checkbox" id="lg1" style="width:22px;height:22px;flex:none"><span>He leído y acepto los <a href="terminos.html" target="_blank" rel="noopener" style="color:#7FB2FF">Términos y Condiciones</a>.</span></label>'
   + '<label style="display:flex;gap:10px;align-items:flex-start;margin:12px 0;cursor:pointer"><input type="checkbox" id="lg2" style="width:22px;height:22px;flex:none"><span>He leído el <a href="privacidad.html" target="_blank" rel="noopener" style="color:#7FB2FF">Aviso de Privacidad</a> y comprendo cómo se tratan mis datos personales.</span></label>'
   + '<label style="display:flex;gap:10px;align-items:flex-start;margin:12px 0;cursor:pointer"><input type="checkbox" id="lg3" style="width:22px;height:22px;flex:none"><span>Confirmo que tengo la edad necesaria para registrarme, o que cuento con la <a href="autorizacion.html" target="_blank" rel="noopener" style="color:#7FB2FF">autorización de mi madre, padre o tutor legal</a>.</span></label>'
   + (adulto ? '<label style="display:flex;gap:10px;align-items:flex-start;margin:14px 0 4px;cursor:pointer;opacity:.95"><input type="checkbox" id="lg4" style="width:22px;height:22px;flex:none"><span><b>(Opcional)</b> Quiero aparecer en la clasificación de EVO ENGLISH con mi nombre de usuario, puntos, racha y nivel. Puedo cambiarlo cuando quiera en Perfil.</span></label>' : '')
   + '<p class="auth-err" id="ob-errl" hidden>Marca las tres casillas obligatorias para continuar.</p>'
   + '<button type="submit" class="auth-btn3d">Aceptar y continuar</button></form></div>';
  document.getElementById("ob-legal").addEventListener("submit", async function (ev) {
   ev.preventDefault();
   var err = document.getElementById("ob-errl");
   if (!(document.getElementById("lg1").checked && document.getElementById("lg2").checked && document.getElementById("lg3").checked)) { err.textContent = "Marca las tres casillas obligatorias para continuar."; err.hidden = false; return; }
   var b = ev.target.querySelector("button"); b.disabled = true; b.textContent = "Guardando…";
   var rk = !!(document.getElementById("lg4") && document.getElementById("lg4").checked);
   var items = { terminos: true, privacidad: true, edad: true }; if (adulto) items.ranking = rk;
   var ok = await StudentRepository.guardarAceptaciones(key, VER_LEGAL, items);
   if (!ok) { b.disabled = false; b.textContent = "Aceptar y continuar"; err.textContent = "No se pudo guardar. Revisa tu internet e inténtalo de nuevo."; err.hidden = false; return; }
   try { localStorage.setItem(marca, "1"); localStorage.setItem("evoRank:" + key, rk ? "1" : "0"); } catch (_) {}
   siguiente();
  });
 }

 function continuarEntrada(key, u, cont) {
  window.cargarProgParaUsuario(key);
  var seguir = function () {
   quitarOverlay();
   if (typeof window.mezclarPerfilGamificacionNube === "function") window.mezclarPerfilGamificacionNube(key);
   cont();
  };
  // trae el avance guardado en la nube (lecciones hechas, nivel...) ANTES de arrancar la app
  if (typeof window.restaurarProgresoNube === "function") window.restaurarProgresoNube(key).then(seguir, seguir); else seguir();
 }

 /* ---------------------------------------------------------------------
  * 6) RENDER — ONBOARDING (3 pasos guiados por LEVO)
  * --------------------------------------------------------------------- */
 var datos = {}; // se va llenando nombre -> edad -> metaMinutos

 function marcoPaso(numero, tituloWolf, cuerpoHTML) {
  return '<div class="auth-card ob-card">'
   + '<div class="auth-mascota">' + rostroLevo(64) + '<div class="auth-globo">' + tituloWolf + '</div></div>'
   + '<div class="ob-progreso"><span class="' + (numero >= 1 ? "on" : "") + '"></span><span class="' + (numero >= 2 ? "on" : "") + '"></span><span class="' + (numero >= 3 ? "on" : "") + '"></span></div>'
   + cuerpoHTML
   + '</div>';
 }

 function pintarPaso1(key, u, cont) {
  datos = { key: key };
  contenedor().innerHTML = marcoPaso(1, "¡Hola! ¿Cuál es tu nombre completo?",
   '<form id="ob-paso1" novalidate>'
   // Precargado con el nombre que el admin escribió al registrarlo; el
   // alumno lo puede confirmar o corregir (p.ej. si prefiere un apodo).
   + '<input class="auth-input" id="ob-nombre" type="text" required placeholder="Escribe tu nombre completo" value="' + esc(u.nombre || "") + '" autofocus>'
   + '<p class="auth-err" id="ob-err1" hidden>Escribe tu nombre para continuar.</p>'
   + '<button type="submit" class="auth-btn3d">Siguiente</button>'
   + '</form>');
  var inp = document.getElementById("ob-nombre"); inp.focus(); inp.select();
  document.getElementById("ob-paso1").addEventListener("submit", function (ev) {
   ev.preventDefault();
   var nombre = document.getElementById("ob-nombre").value.trim();
   if (!nombre) { document.getElementById("ob-err1").hidden = false; return; }
   datos.nombre = nombre;
   pintarPaso2(cont);
  });
 }

 function pintarPaso2(cont) {
  contenedor().innerHTML = marcoPaso(2, "Mucho gusto, " + esc(datos.nombre) + ". ¿Cuántos años tienes?",
   '<form id="ob-paso2" novalidate>'
   + '<input class="auth-input" id="ob-edad" type="number" inputmode="numeric" min="3" max="99" required placeholder="Tu edad">'
   + '<p class="auth-err" id="ob-err2" hidden>Escribe una edad válida (entre 3 y 99).</p>'
   + '<button type="submit" class="auth-btn3d">Siguiente</button>'
   + '</form>');
  document.getElementById("ob-edad").focus();
  document.getElementById("ob-paso2").addEventListener("submit", function (ev) {
   ev.preventDefault();
   var edad = parseInt(document.getElementById("ob-edad").value, 10);
   if (!edad || edad < 3 || edad > 99) { document.getElementById("ob-err2").hidden = false; return; }
   datos.edad = edad;
   pintarPaso3(cont);
  });
 }

 // Pantalla de consentimiento: solo para menores de 18. Un adulto
 // (mamá, papá o tutor) escribe su nombre, elige el parentesco y marca
 // la casilla. Se guarda en Supabase con fecha. Hasta que lo haga el
 // alumno no avanza.
 function pintarConsentimiento(cont, siguiente, soloConsentimiento) {
  var u = datos.nombre || "tu hijo/a";
  contenedor().innerHTML = '<div class="auth-card ob-card">'
   + '<div class="auth-mascota">' + rostroLevo(64) + '<div class="auth-globo">Necesito el permiso de un adulto</div></div>'
   + '<p style="color:#EAF2FF;font-size:15px;line-height:1.5;margin:8px 0 12px">Antes de seguir, <b>pásale el teléfono a tu mamá, papá o tutor</b> para que lea y autorice.</p>'
   + '<div style="background:rgba(255,255,255,.07);border-radius:14px;padding:12px 14px;color:#C9D8F2;font-size:13.5px;line-height:1.5;margin-bottom:12px">'
   + 'EVO ENGLISH guarda el nombre, la edad y el progreso de ' + esc(u) + '. Para practicar conversación, LEVO y LEVA usan tecnología de inteligencia artificial: lo que el alumno escribe o dice se procesa para poder responderle. '
   + 'No guardamos teléfonos, direcciones ni fotos, y nunca vendemos datos. Se puede pedir que se borre la cuenta cuando quieras. '
   + 'Más detalle en la <a href="privacidad.html" target="_blank" style="color:#7FB2FF">política de privacidad</a> y los <a href="terminos.html" target="_blank" style="color:#7FB2FF">términos</a>.'
   + '</div>'
   + '<form id="ob-cons" novalidate>'
   + '<input class="auth-input" id="ob-tutor" type="text" placeholder="Nombre completo del adulto" autocomplete="off">'
   + '<select class="auth-input" id="ob-parent" style="margin-top:10px"><option value="">Parentesco</option><option>Mamá</option><option>Papá</option><option>Tutor/a legal</option><option>Otro familiar a cargo</option></select>'
   + '<label style="display:flex;gap:10px;align-items:flex-start;margin-top:14px;color:#EAF2FF;font-size:14px;line-height:1.45;cursor:pointer">'
   + '<input type="checkbox" id="ob-ok" style="width:22px;height:22px;flex:none;margin-top:1px"><span>Soy mayor de edad, soy el adulto responsable de ' + esc(u) + ' y <b>autorizo</b> que use EVO ENGLISH.</span></label>'
   + '<p class="auth-err" id="ob-errc" hidden></p>'
   + '<button type="submit" class="auth-btn3d">Autorizar y continuar</button>'
   + '</form></div>';
  document.getElementById("ob-cons").addEventListener("submit", async function (ev) {
   ev.preventDefault();
   var nom = document.getElementById("ob-tutor").value.trim(), par = document.getElementById("ob-parent").value, ok = document.getElementById("ob-ok").checked;
   var err = document.getElementById("ob-errc");
   if (nom.length < 5 || nom.indexOf(" ") < 0) { err.textContent = "Escribe el nombre completo del adulto."; err.hidden = false; return; }
   if (!par) { err.textContent = "Elige el parentesco."; err.hidden = false; return; }
   if (!ok) { err.textContent = "El adulto debe marcar la casilla para continuar."; err.hidden = false; return; }
   var b = ev.target.querySelector("button"); b.disabled = true; b.textContent = "Guardando…";
   var guardado = await StudentRepository.registrarConsentimiento(datos.key, datos.edad, nom, par);
   if (!guardado) { b.disabled = false; b.textContent = "Autorizar y continuar"; err.textContent = "No se pudo guardar. Revisa tu internet e inténtalo de nuevo."; err.hidden = false; return; }
   try { localStorage.setItem("evoConsent:" + datos.key, "1"); } catch (_) {}
   siguiente();
  });
 }

 function pintarPaso3(cont) {
  contenedor().innerHTML = marcoPaso(3, "¿Cuántos minutos al día te comprometes a entrenar?",
   '<div class="ob-min-grid" id="ob-min-grid">'
   + METAS_MIN.map(function (m) { return '<button type="button" class="ob-min-btn" data-min="' + m + '">' + m + ' min</button>'; }).join("")
   + '</div>'
   + '<p class="auth-err" id="ob-err3" hidden>Elige una meta para continuar.</p>'
   + '<button type="button" class="auth-btn3d" id="ob-terminar">Empezar mi aventura</button>');
  var grid = document.getElementById("ob-min-grid");
  grid.addEventListener("click", function (ev) {
   var b = ev.target.closest(".ob-min-btn");
   if (!b) return;
   Array.prototype.forEach.call(grid.querySelectorAll(".ob-min-btn"), function (x) { x.classList.remove("sel"); });
   b.classList.add("sel");
   datos.metaMinutos = parseInt(b.getAttribute("data-min"), 10);
   document.getElementById("ob-err3").hidden = true;
  });
  document.getElementById("ob-terminar").addEventListener("click", async function () {
   if (!datos.metaMinutos) { document.getElementById("ob-err3").hidden = false; return; }
   var boton = document.getElementById("ob-terminar"); boton.disabled = true; boton.textContent = "Guardando…";
   var u = { usuario: datos.key, nombre: datos.nombre, edad: datos.edad, metaMinutos: datos.metaMinutos, onboardingCompleto: true, rol: "alumno" };
   // Guarda en la nube (autoservicio: sólo modifica su propia fila, ver
   // completar_onboarding() en el SQL); si falla (sin red, etc.) el
   // alumno entra IGUAL a la app con sus datos --
   // StudentRepository.completeOnboarding ya avisa con un toast del
   // problema, y no perdemos nada porque no había datos locales previos
   // que borrar (control defensivo pedido).
   await StudentRepository.completeOnboarding(datos.key, { nombre: datos.nombre, edad: datos.edad, metaMinutos: datos.metaMinutos });
   aplicarUsuarioActual(datos.key, u);
   window.cargarProgParaUsuario(datos.key);
   if (typeof window.restaurarProgresoNube === "function") { try { await window.restaurarProgresoNube(datos.key); } catch (_) {} }
   if (typeof window.mezclarPerfilGamificacionNube === "function") window.mezclarPerfilGamificacionNube(datos.key);
   quitarOverlay();
   cont(); // arranca el router (go()) ya con el perfil y el progreso cargados
  });
 }

 /* ---------------------------------------------------------------------
  * 7) API PÚBLICA
  * --------------------------------------------------------------------- */
 function leerConfig() { var c = leerJSON(CLAVE_CONFIG, {}); return { telefonoSoporte: c.telefonoSoporte || CONFIG_DEFAULT.telefonoSoporte, paisSoporte: c.paisSoporte || CONFIG_DEFAULT.paisSoporte, elevenlabsVoiceId: c.elevenlabsVoiceId || CONFIG_DEFAULT.elevenlabsVoiceId }; }
 function guardarConfig(c) { guardarJSON(CLAVE_CONFIG, c); if (typeof window.aplicarConfigVoz === "function") window.aplicarConfigVoz(); }

 function init(continuarConLaApp) {
  if (typeof window.aplicarConfigVoz === "function") window.aplicarConfigVoz();
  var ses = leerSesion();
  if (ses && ses.usuario === "admin") {
   if (adminPass()) { entrarComo("admin", ADMIN_FIJO, continuarConLaApp); return; }
   borrarSesion(); // sin contraseña en esta pestaña: se vuelve a pedir
  }
  if (ses && ses.usuario !== "admin" && !StudentRepository.tokenDe(ses.usuario)) {
   // Sesión de antes del "pase personal": se pide entrar otra vez (una sola vez).
   borrarSesion(); ses = null;
  }
  if (ses) {
   // Offline-first: si ya teníamos una copia local de este alumno (de la
   // última vez que se sincronizó en este dispositivo), entra directo
   // con esos datos sin esperar a la red. Así la app sigue funcionando
   // sin conexión para quien ya inició sesión antes aquí.
   var fila = StudentRepository.buscarEnCache(ses.usuario);
   if (fila && fila.activo !== false) { entrarComo(ses.usuario, filaAUsuario(fila), continuarConLaApp); return; }
  }
  pintarLogin(continuarConLaApp);
 }

 // Botón "Cerrar sesión" (Perfil de alumno y Panel de Control): sólo
 // cierra la sesión de ESTE dispositivo -- no borra la cuenta ni el
 // progreso de nadie en la nube.
 function cerrarSesion() {
  try { var sx = leerSesion(); if (sx && sx.usuario) StudentRepository.borrarToken(sx.usuario); } catch (_) {}
  borrarSesion();
  try { sessionStorage.removeItem(CLAVE_ADMIN_PW); } catch (_) {}
  window.location.hash = "";
  window.location.reload();
 }

 return {
  init: init,
  cerrarSesion: cerrarSesion,
  usuarioActual: function () { return USUARIO_ACTUAL; },
  usuarios: { listarAlumnos: listarAlumnos, alumnosNuevos: alumnosNuevos, alumnosNuevosLista: alumnosNuevosLista, analitica: analitica, tiempoDia: tiempoDia, erroresResueltos: erroresResueltos, respaldoRpc: respaldoRpc, registrarAlumno: registrarAlumno, cambiarPassword: cambiarPassword, alternarActivo: alternarActivo, eliminarAlumno: eliminarAlumno },
  config: { leer: leerConfig, guardar: guardarConfig }
 };
})();
