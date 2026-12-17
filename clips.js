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
     (clip12-leva-*.mp4) y un bloque "leva" en CAT (abajo).
   ========================================================================== */
(function () {
 "use strict";

 var BASE = "";   // los clips van sueltos en la raíz del sitio: clip5-levo-reposo.mp4, etc.
 var CAT = {
  levo: {
   poster: "clip12-levo-poster.jpg", idle: "clip12-levo-reposo.mp4",
   // momentos (en segundos) en que Levo está en la postura de reposo: solo ahí se corta sin que se note
   safe: {"hablando": [[0.0, 0.2], [3.33, 3.63]]},
   clips: { hablando: "clip12-levo-hablando.mp4" }
  },
  leva: {
   poster: "clip13-leva-poster.jpg", idle: "clip13-leva-reposo.mp4",
   safe: {"hablando": [[0.0, 0.17], [3.53, 3.63]]},
   clips: { hablando: "clip13-leva-hablando.mp4" }
  },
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
   ".cv-stage.has-clips{--sw:min(100vw,calc(41dvh*1.7778));width:min(100%,var(--sw));margin:0 auto;height:calc(var(--sw)*.5625 + 40px)!important;border-radius:0 0 28px 28px;background:#0B2A22}",
   ".cv-stage.has-clips .cv-bg,.cv-stage.has-clips .cv-mist,.cv-stage.has-clips .cv-fx,.cv-stage.has-clips .cv-glow,.cv-stage.has-clips .cv-rings,.cv-stage.has-clips .cv-wolf{display:none}",
   ".cv-stage.has-clips::after{content:'';position:absolute;inset:auto 0 0 0;height:36%;background:linear-gradient(0deg,rgba(6,22,17,.6),rgba(6,22,17,0));pointer-events:none;z-index:6}",
   ".cv-stage.has-clips .cv-who small{display:none}",
   ".cv-stage.has-clips .cv-bar,.cv-stage.has-clips .cv-state,.cv-stage.has-clips .cv-timer,.cv-stage.has-clips .cv-prog{z-index:8}",
      ".cv-clip{position:absolute;inset:40px 0 0 0;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 36px);mask-image:linear-gradient(180deg,transparent 0,#000 36px)}",
   ".cv-cp,.cv-cv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block}",
   /* encuadre "de pecho para arriba" (como Speak): se amplía un poco desde arriba; así se recortan los bordes y las manos de la mesa */
      ".cv-cv{opacity:0;transition:opacity .45s ease-in-out;background:transparent}",
   ".cv-cv.on{opacity:1}.cv-cv.off{transition:none;opacity:0}",
   ".cv-cv.slow{transition:opacity .35s ease-in-out}",
   ".cv-load{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(8,26,22,.38);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);color:#fff;font:700 15px/1.2 'DM Sans',sans-serif;text-shadow:0 1px 6px rgba(0,0,0,.45);transition:opacity .6s ease}",
   ".cv-load.off{opacity:0;pointer-events:none}",
   ".cv-ld{display:flex;gap:7px}.cv-ld i{width:9px;height:9px;border-radius:50%;background:#fff;opacity:.4;animation:cv-ldp 1.1s ease-in-out infinite}.cv-ld i:nth-child(2){animation-delay:.18s}.cv-ld i:nth-child(3){animation-delay:.36s}",
   "@keyframes cv-ldp{0%,70%,100%{opacity:.35;transform:scale(.8)}35%{opacity:1;transform:scale(1.25)}}",
   "@media (prefers-reduced-motion:reduce){.cv-ld i{animation:none;opacity:.8}}",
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
   v.onplaying = function () { v.onplaying = null; v.classList.remove("off"); void v.offsetWidth; v.classList.add("on"); self.listo = true; var cbs = self.cbListo || []; self.cbListo = []; for (var q = 0; q < cbs.length; q++) { try { cbs[q](); } catch (e) {} } };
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
   setTimeout(function () { if (tok === self.tok) { try { self.vi.pause(); self.vi.currentTime = 0; } catch (e) {} } }, 650);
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
   if (suave) { v.classList.add("slow"); v.classList.remove("on"); setTimeout(function () { try { v.pause(); } catch (e) {} v.classList.remove("slow"); v.classList.add("off"); }, 400); }
   else { v.classList.remove("on"); v.classList.add("off"); setTimeout(function () { try { v.pause(); } catch (e) {} }, 180); }
  }
  this.cur = -1; this.nombre = ""; this.loop = false; this.tok++;
  try { var pv = this.vi.play(); if (pv && pv.catch) pv.catch(function () {}); } catch (e) {}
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
 Ctl.prototype.cuandoSeguro = function (cb, maxMs, vel) {
  var self = this; clearInterval(this.tEsp);
  if (this.cur < 0 || this.esSeguro()) { cb(); return; }
  var v = this.v[this.cur], tok = this.tok, t0 = Date.now();
  try { v.playbackRate = vel || 2.4; } catch (e) {}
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
  else if (this.cur >= 0 && /^hablando/.test(this.nombre) && e !== "talk") this.cuandoSeguro(function () { self.aplicar(self.estado); }, 250, 1);   // terminó de hablar: espera (sin acelerar) a la postura de reposo
  else if (this.cur >= 0 && !/^hablando/.test(this.nombre)) this.cuandoSeguro(function () { self.aplicar(self.estado); }, 1800, 2);
  else this.aplicar(e);
 };
 Ctl.prototype.aplicar = function (e) {
  if (!this.vivo) return;
  if (e === "listen") { if (this.c.clips.escuchando) this.reproducir("escuchando", true); else if (this.cur >= 0) this.desvanecer(); }
  else if (e === "think") { if (this.c.clips.pensando) this.reproducir("pensando", true); else if (this.cur >= 0) this.desvanecer(); }
  else if (e === "talk") { if (this.c.clips.hablando) this.reproducir("hablando", true); else if (this.cur >= 0) this.desvanecer(); }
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
  cuando: function (cb) { if (!actual || actual.listo) { cb(); return; } (actual.cbListo = actual.cbListo || []).push(cb); },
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
