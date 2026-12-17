/* ==========================================================================
   EVO ENGLISH — REPRODUCTOR DE CLIPS (EvoClips) v3
   Es la "mesa de control" que elige qué video corto reproduce el guía
   (LEVO / LEVA) según lo que pasa en la plática.

   - YA NO HAY FOTO FIJA: debajo de todo siempre corre el video de REPOSO
     (Levo respirando, en bucle). Los gestos (escucha, piensa, habla,
     celebra, anima, se distrae, se rasca) se encienden ENCIMA de ese
     video y, al terminar, se apagan con un fundido corto. Todos los clips
     empiezan y terminan en la misma postura del reposo.
   - La foto (poster) solo se ve unos instantes mientras carga el primer
     video, o si el celular/alumno tiene "reducir movimiento" o ahorro de datos.
   - Para sumar a LEVA basta con agregar sus archivos en la raíz del sitio
     (clip5-leva-*.mp4) y un bloque "leva" en CAT (abajo).
   ========================================================================== */
(function () {
 "use strict";

 var BASE = "";   // los clips van sueltos en la raíz del sitio: clip5-levo-reposo.mp4, etc.
 var CAT = {
  levo: {
   poster: "clip5-levo-poster.jpg",
   idle: "clip5-levo-reposo.mp4",
   // momentos (en segundos) en que cada gesto está en la postura de reposo: solo ahí se puede cortar sin que se note
   safe: {"esperando": [[0.0, 0.67], [2.33, 4.3]], "escuchando": [[0.0, 0.97], [3.73, 4.1]], "pensando": [[0.0, 0.4], [3.2, 3.53]], "celebra": [[0.0, 0.5], [0.83, 1.27], [4.13, 4.4]], "animo": [[0.0, 1.93], [4.6, 4.9]], "rasca": [[0.0, 1.13], [4.57, 4.9]], "aburrido": [[0.0, 0.3], [3.53, 4.77]], "saludo": [[0.0, 0.13], [2.07, 2.23], [3.47, 3.83]], "adios": [[0.0, 1.93], [4.6, 4.9]]},
   clips: {
    saludo: "clip6-levo-saludo.mp4", escuchando: "clip5-levo-escuchando.mp4", pensando: "clip5-levo-pensando.mp4",
    hablando_in: "clip5-levo-hablando-in.mp4", hablando: "clip5-levo-hablando.mp4", hablando2_in: "clip6-levo-hablando2-in.mp4", hablando2: "clip6-levo-hablando2.mp4", celebra: "clip5-levo-celebra.mp4",
    animo: "clip5-levo-animo.mp4", aburrido: "clip5-levo-distraido.mp4", adios: "clip5-levo-animo.mp4",
    esperando: "clip5-levo-esperando.mp4", rasca: "clip5-levo-rasca.mp4"
   }
  }
  // leva: { poster: "clip5-leva-poster.jpg", idle: "clip5-leva-reposo.mp4", clips: { ... } }
 };
 var PRIORIDAD = ["saludo", "hablando_in", "hablando", "escuchando", "pensando", "hablando2_in", "hablando2", "celebra", "animo", "esperando", "aburrido", "rasca"];

 var reducir = false;
 try { reducir = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}
 function ahorro() { try { var c = navigator.connection; return !!(c && c.saveData); } catch (e) { return false; } }

 /* ---------- descarga anticipada (los clips pesan ~0.4 MB cada uno) ---------- */
 var blobs = {}, pidiendo = {};
 function cargar(url) {
  if (blobs[url] || pidiendo[url]) return pidiendo[url] || Promise.resolve();
  pidiendo[url] = fetch(url).then(function (r) { return r.ok ? r.blob() : Promise.reject(); })
   .then(function (b) { blobs[url] = URL.createObjectURL(b); })
   .catch(function () {})
   .then(function () { delete pidiendo[url]; });
  return pidiendo[url];
 }
 function precargar(id) {
  var c = CAT[id]; if (!c || reducir || ahorro()) return;
  var lista = [BASE + c.idle].concat(PRIORIDAD.filter(function (n) { return c.clips[n]; }).map(function (n) { return BASE + c.clips[n]; }));
  var i = 0;
  function sig() { if (i >= lista.length) return; var u = lista[i++]; cargar(u).then(function () { setTimeout(sig, i <= 4 ? 0 : 400); }); }
  sig(); if (lista.length > 1) sig();   // dos descargas a la vez al inicio
 }

 /* ---------- estilos ---------- */
 var cssListo = false;
 function css() {
  if (cssListo) return; cssListo = true;
  var t = [
   ".cv-stage.has-clips{width:min(100%,calc(41dvh*1.7778));margin:0 auto;height:auto!important;aspect-ratio:16/9;border-radius:0 0 28px 28px;background:#0B2A22}",
   ".cv-stage.has-clips .cv-bg,.cv-stage.has-clips .cv-mist,.cv-stage.has-clips .cv-fx,.cv-stage.has-clips .cv-glow,.cv-stage.has-clips .cv-rings,.cv-stage.has-clips .cv-wolf{display:none}",
   ".cv-stage.has-clips::after{content:'';position:absolute;inset:auto 0 0 0;height:36%;background:linear-gradient(0deg,rgba(6,22,17,.6),rgba(6,22,17,0));pointer-events:none;z-index:6}",
   ".cv-stage.has-clips .cv-who small{display:none}",
   ".cv-stage.has-clips .cv-bar,.cv-stage.has-clips .cv-state,.cv-stage.has-clips .cv-timer,.cv-stage.has-clips .cv-prog{z-index:8}",
      ".cv-clip{position:absolute;inset:0;overflow:hidden}",
   ".cv-cp,.cv-cv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block}",
   /* encuadre "de pecho para arriba" (como Speak): se amplía un poco desde arriba; así se recortan los bordes y las manos de la mesa */
      ".cv-cv{opacity:0;transition:opacity .45s ease-in-out;background:transparent}",
   ".cv-cv.on{opacity:1}.cv-cv.off{transition:none;opacity:0}",
   ".cv-cv.slow{transition:opacity .5s ease-in-out}",
   /* aro de color según lo que hace el guía */
   ".cv-ring{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:7;box-shadow:inset 0 0 0 0 rgba(52,211,153,0);transition:box-shadow .35s}",
   ".cv-stage[data-estado=listen] .cv-ring{box-shadow:inset 0 0 0 3px rgba(125,205,255,.9),inset 0 0 36px rgba(90,170,255,.35);animation:cvc-pl 1.3s ease-in-out infinite}",
   ".cv-stage[data-estado=talk] .cv-ring{box-shadow:inset 0 0 0 3px rgba(52,211,153,.85),inset 0 0 30px rgba(52,211,153,.28)}",
   ".cv-stage[data-estado=think] .cv-ring{box-shadow:inset 0 0 0 3px rgba(255,200,90,.8),inset 0 0 28px rgba(255,190,70,.25);animation:cvc-pl 1.8s ease-in-out infinite}",
   "@keyframes cvc-pl{50%{opacity:.55}}",
   "@media (min-width:700px){.cv-stage.has-clips{margin:14px auto 0;border-radius:28px}}",
   "@media (prefers-reduced-motion:reduce){.cv-stage .cv-ring{animation:none!important}}"
  ].join("\n");
  var s = document.createElement("style"); s.id = "evo-clips-css"; s.textContent = t; document.head.appendChild(s);
 }

 /* ---------- el reproductor ---------- */
 // Capas (de abajo hacia arriba): foto (solo mientras carga) → video de REPOSO (siempre corriendo) → dos videos de gestos.
 function html(id) {
  var c = CAT[id]; if (!c) return "";
  var vid = function (i) { return '<video class="cv-cv" id="' + i + '" muted playsinline webkit-playsinline preload="none" disablepictureinpicture tabindex="-1"></video>'; };
  return '<div class="cv-clip" id="cv-clip" aria-hidden="true"><img class="cv-cp" src="' + BASE + c.poster + '" alt="" decoding="async">'
   + vid("cv-vi") + vid("cv-v0") + vid("cv-v1") + '</div><div class="cv-ring" aria-hidden="true"></div>';
 }

 function Ctl(id, root) {
  this.id = id; this.c = CAT[id]; this.root = root;
  this.vi = root.querySelector("#cv-vi");
  this.v = [root.querySelector("#cv-v0"), root.querySelector("#cv-v1")];
  this.cur = -1; this.nombre = ""; this.loop = false; this.tok = 0; this.z = 2; this.estado = "idle"; this.hab = 0;
  this.tIdle = 0; this.tEsp = 0; this.vivo = true; this.act = Date.now(); this.ultAburrido = 0;
  this.activo = !reducir && !ahorro();
  var self = this;
  this.onVis = function () { if (document.hidden) { self.pausar(); } else { self.reanudar(); } };
  document.addEventListener("visibilitychange", this.onVis);
  if (this.activo) { precargar(id); this.iniciarReposo(); this.programar(); }
 }
 Ctl.prototype.url = function (u) { u = BASE + u; return blobs[u] || u; };

 // El video de reposo corre siempre en bucle debajo de todo.
 Ctl.prototype.iniciarReposo = function () {
  var self = this, v = this.vi, intentos = 0;
  v.style.zIndex = 1; v.loop = true; v.muted = true;
  var ir = function () {
   if (!self.vivo) return;
   try { v.src = self.url(self.c.idle); v.currentTime = 0; } catch (e) {}
   v.onplaying = function () { v.onplaying = null; v.classList.remove("off"); void v.offsetWidth; v.classList.add("on"); };
   v.onerror = function () { if (++intentos < 3) setTimeout(ir, 1500); };
   var p; try { p = v.play(); } catch (e) {}
   if (p && p.catch) p.catch(function () {});
  };
  ir();
 };

 // Enciende un gesto ENCIMA del reposo. Todos los clips empiezan y terminan en la postura del reposo,
 // así que al entrar y salir el cambio casi no se nota. Si hay que interrumpir otro gesto, el nuevo entra con fundido corto.
 Ctl.prototype.reproducir = function (nombre, loop) {
  if (!this.vivo || !this.activo || !this.c.clips[nombre]) return false;
  var self = this, sig = this.cur === 0 ? 1 : 0, v = this.v[sig], ant = this.cur >= 0 ? this.v[this.cur] : null, tok = ++this.tok;
  clearTimeout(this.tIdle);
  v.classList.remove("on", "slow"); v.classList.add("off");
  v.onplaying = null; v.onerror = null; v.onended = null;
  try { v.muted = true; v.loop = !!loop; v.playbackRate = 1; v.src = this.url(this.c.clips[nombre]); v.currentTime = 0; } catch (e) {}
  v.onplaying = function () {
   v.onplaying = null;
   if (tok !== self.tok) return;
   v.style.zIndex = 4; if (ant && ant !== v) ant.style.zIndex = 3;
   v.classList.remove("off"); void v.offsetWidth; v.classList.add("on");
   if (ant && ant !== v) setTimeout(function () { if (tok === self.tok) { ant.classList.remove("on"); ant.classList.add("off"); try { ant.pause(); } catch (e) {} } }, 200);
   self.cur = sig; self.nombre = nombre; self.loop = !!loop;
  };
  v.onerror = function () { if (tok === self.tok) self.volverReposo(); };
  v.onended = function () {
   if (tok !== self.tok) return;
   // al hablar: primero la entrada (del reposo a la postura de hablar) y luego el bucle de hablar
   if (self.estado === "talk" && nombre === "hablando_in") { self.reproducir("hablando", true); return; }
   if (self.estado === "talk" && nombre === "hablando2_in") { self.reproducir("hablando2", true); return; }
   if (!self.loop) self.volverReposo();
  };
  var p; try { p = v.play(); } catch (e) {}
  if (p && p.catch) p.catch(function () { if (tok === self.tok) self.volverReposo(); });
  return true;
 };

 // Apaga el gesto y deja ver el reposo (que sigue corriendo debajo).
 Ctl.prototype.volverReposo = function (suave) {
  if (this.cur >= 0) {
   var v = this.v[this.cur];
   v.onended = null; v.loop = false;
   if (suave) { v.classList.add("slow"); v.classList.remove("on"); setTimeout(function () { try { v.pause(); } catch (e) {} v.classList.remove("slow"); v.classList.add("off"); }, 360); }
   else { v.classList.remove("on"); v.classList.add("off"); setTimeout(function () { try { v.pause(); } catch (e) {} }, 180); }
  }
  this.cur = -1; this.nombre = ""; this.loop = false; this.tok++;
  if (this.estado === "happy") this.estado = "idle";
  this.programar();
  if (this.estado === "listen" || this.estado === "think" || this.estado === "talk") { var me = this; setTimeout(function () { if (me.vivo && me.cur < 0 && me.estado !== "idle") me.aplicar(me.estado); }, 0); }
 };
 Ctl.prototype.volverFoto = function () { this.volverReposo(false); };
 Ctl.prototype.desvanecer = function () { this.volverReposo(true); };

/* Estado de la plática: idle | listen | think | talk | happy */
 // ¿El gesto que está corriendo está justo ahora en la postura de reposo? (solo ahí se puede cambiar sin "montaje")
 Ctl.prototype.esSeguro = function () {
  if (this.cur < 0) return true;
  var s = this.c.safe && this.c.safe[this.nombre]; if (!s) return true;
  var t = this.v[this.cur].currentTime;
  for (var i = 0; i < s.length; i++) if (t >= s[i][0] && t <= s[i][1]) return true;
  return false;
 };
 // Espera (acelerando el gesto un poco) hasta el siguiente momento seguro y entonces hace el cambio.
 Ctl.prototype.cuandoSeguro = function (cb, maxMs) {
  var self = this; clearInterval(this.tEsp);
  if (this.cur < 0 || this.esSeguro()) { cb(); return; }
  var v = this.v[this.cur], tok = this.tok, t0 = Date.now();
  try { v.playbackRate = 2.4; } catch (e) {}
  this.tEsp = setInterval(function () {
   if (tok !== self.tok || self.cur < 0 || !self.vivo) { clearInterval(self.tEsp); try { v.playbackRate = 1; } catch (e) {} return; }
   if (self.esSeguro() || Date.now() - t0 > maxMs) { clearInterval(self.tEsp); try { v.playbackRate = 1; } catch (e) {} cb(); }
  }, 40);
 };
 Ctl.prototype.setEstado = function (e) {
  if (e === this.estado && e !== "happy") return;
  this.estado = e; this.act = Date.now();
  var self = this;
  // si está hablando, el cambio es inmediato; si está en otro gesto, espera el momento seguro
  if (e === "idle" && this.cur >= 0 && !this.loop && !/^hablando/.test(this.nombre)) { /* un gesto en curso termina solo, sin acelerarlo */ }
  else if (this.cur >= 0 && !/^hablando/.test(this.nombre)) this.cuandoSeguro(function () { self.aplicar(self.estado); }, 1800);
  else this.aplicar(e);
 };
 Ctl.prototype.aplicar = function (e) {
  if (!this.vivo) return;
  if (e === "listen") this.reproducir("escuchando", true);
  else if (e === "think") this.reproducir("pensando", true);
  else if (e === "talk") {
   this.hab = (this.hab || 0) ^ 1;   // alterna las dos versiones de hablar para que no se repita
   var a = this.hab ? "hablando2_in" : "hablando_in";
   if (!this.c.clips[a]) a = this.c.clips.hablando_in ? "hablando_in" : "hablando2_in";
   if (this.c.clips[a]) this.reproducir(a, false); else if (this.cur >= 0) this.desvanecer();   // sin clip de hablar: sigue el reposo respirando
  }
  else if (e === "happy") this.gesto("celebra");
  else { if (this.cur >= 0 && (this.loop || /^hablando/.test(this.nombre))) this.desvanecer(); else this.programar(); }
 };
 // Un gesto de una sola vez (saludo, celebra, animo, adios, aburrido). Si hay otro gesto en curso, espera su momento seguro.
 Ctl.prototype.gesto = function (n) {
  this.act = Date.now();
  if (n === "saludo" && this.cur >= 0 && this.nombre === "saludo") return true;
  if (!this.vivo || !this.activo || !this.c.clips[n]) return false;
  var self = this;
  if (this.cur >= 0 && !/^hablando/.test(this.nombre)) this.cuandoSeguro(function () { self.reproducir(n, false); }, 1800);
  else this.reproducir(n, false);
  return true;
 };
 Ctl.prototype.actividad = function () { this.act = Date.now(); };

 // En reposo: de vez en cuando hace algo (espera, se rasca); si el alumno tarda mucho, se distrae.
 Ctl.prototype.programar = function () {
  var self = this; clearTimeout(this.tIdle);
  if (!this.vivo || !this.activo || document.hidden) return;
  this.tIdle = setTimeout(function () {
   if (!self.vivo || self.estado !== "idle" || self.cur >= 0 || document.hidden) { self.programar(); return; }
   var ahora = Date.now(), r = Math.random();
   if (ahora - self.act > 26000 && ahora - self.ultAburrido > 45000 && self.c.clips.aburrido) { self.ultAburrido = ahora; self.reproducir("aburrido", false); }
   else if (r < 0.55 && self.c.clips.esperando) self.reproducir("esperando", false);
   else if (r < 0.7 && self.c.clips.rasca) self.reproducir("rasca", false);
   else self.programar();
  }, 8000 + Math.random() * 7000);
 };
 Ctl.prototype.pausar = function () {
  clearTimeout(this.tIdle);
  try { this.vi.pause(); if (this.cur >= 0) this.v[this.cur].pause(); } catch (e) {}
 };
 Ctl.prototype.reanudar = function () {
  try {
   var p = this.vi.play(); if (p && p.catch) p.catch(function () {});
   if (this.cur >= 0) { var q = this.v[this.cur].play(); if (q && q.catch) q.catch(function () {}); } else this.programar();
  } catch (e) {}
 };
 Ctl.prototype.destruir = function () {
  this.vivo = false; clearTimeout(this.tIdle); clearInterval(this.tEsp);
  document.removeEventListener("visibilitychange", this.onVis);
  this.v.concat([this.vi]).forEach(function (v) { try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} });
 };

 var actual = null;
 window.EvoClips = {
  tiene: function (id) { return !!CAT[id]; },
  html: html,
  css: css,
  precargar: precargar,
  // Conecta el reproductor con el escenario que ya está en pantalla.
  activar: function (id, stageEl) {
   if (actual) { actual.destruir(); actual = null; }
   var root = stageEl && stageEl.querySelector("#cv-clip");
   if (!CAT[id] || !root) return null;
   css(); actual = new Ctl(id, root); return actual;
  },
  estado: function (e) { if (actual) actual.setEstado(e); },
  gesto: function (n) { return actual ? actual.gesto(n) : false; },
  actividad: function () { if (actual) actual.actividad(); },
  destruir: function () { if (actual) { actual.destruir(); actual = null; } },
  activo: function () { return !!actual; }
 };
})();
