/* ==========================================================================
   EVO ENGLISH — REPRODUCTOR DE CLIPS (EvoClips)
   Es la "mesa de control" que elige qué video corto reproduce el guía
   (LEVO / LEVA) según lo que pasa en la plática: saluda, escucha, piensa,
   habla, celebra, anima, se aburre y se despide.

   - Cada clip empieza en la misma foto del personaje. Esa foto queda
     debajo del video, así que cuando un clip termina se funde de vuelta
     a la foto sin saltos.
   - Mientras no hay clip, la foto "respira" (movimiento suave).
   - Sin clips, sin conexión o con "reducir movimiento" activado, solo se
     ve la foto fija: la pantalla nunca se rompe.
   - Para sumar a LEVA basta con agregar sus archivos en la raíz del sitio (clip-leva-saludo.mp4, etc.) y
     un bloque "leva" en CAT (abajo).
   ========================================================================== */
(function () {
 "use strict";

 var BASE = "";   // los clips van sueltos en la raíz del sitio: clip-levo-saludo.mp4, etc.
 var CAT = {
  levo: {
   poster: "clip-levo-poster.jpg",
   clips: {
    saludo: "clip-levo-saludo.mp4", escuchando: "clip-levo-escuchando.mp4", pensando: "clip-levo-pensando.mp4",
    hablando: "clip-levo-hablando.mp4", celebra: "clip-levo-celebra.mp4", animo: "clip-levo-animo.mp4",
    aburrido: "clip-levo-aburrido.mp4", adios: "clip-levo-adios.mp4"
   }
  }
  // leva: { poster: "clip-leva-poster.jpg", clips: { saludo: "clip-leva-saludo.mp4", ... } }
 };
 var PRIORIDAD = ["saludo", "escuchando", "pensando", "hablando", "celebra", "animo", "aburrido", "adios"];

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
  var lista = PRIORIDAD.filter(function (n) { return c.clips[n]; }).map(function (n) { return BASE + c.clips[n]; });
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
   ".cv-stage.has-clips::after{content:'';position:absolute;inset:auto 0 0 0;height:36%;background:linear-gradient(0deg,rgba(6,22,17,.6),rgba(6,22,17,0));pointer-events:none;z-index:2}",
   ".cv-stage.has-clips .cv-bar,.cv-stage.has-clips .cv-state,.cv-stage.has-clips .cv-timer,.cv-stage.has-clips .cv-prog{z-index:5}",
   ".cv-clip{position:absolute;inset:0;overflow:hidden;transform-origin:50% 62%;animation:cvc-br 5.6s ease-in-out infinite}",
   "@keyframes cvc-br{0%,100%{transform:scale(1)}50%{transform:scale(1.012)}}",
   ".cv-cp,.cv-cv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block}",
   ".cv-cv{opacity:0;transition:opacity .42s ease;background:transparent}",
   ".cv-cv.on{opacity:1}.cv-cv.off{transition:none;opacity:0}",
   /* aro de color según lo que hace el guía */
   ".cv-ring{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:4;box-shadow:inset 0 0 0 0 rgba(52,211,153,0);transition:box-shadow .35s}",
   ".cv-stage[data-estado=listen] .cv-ring{box-shadow:inset 0 0 0 3px rgba(125,205,255,.9),inset 0 0 36px rgba(90,170,255,.35);animation:cvc-pl 1.3s ease-in-out infinite}",
   ".cv-stage[data-estado=talk] .cv-ring{box-shadow:inset 0 0 0 3px rgba(52,211,153,.85),inset 0 0 30px rgba(52,211,153,.28)}",
   ".cv-stage[data-estado=think] .cv-ring{box-shadow:inset 0 0 0 3px rgba(255,200,90,.8),inset 0 0 28px rgba(255,190,70,.25);animation:cvc-pl 1.8s ease-in-out infinite}",
   "@keyframes cvc-pl{50%{opacity:.55}}",
   "@media (min-width:700px){.cv-stage.has-clips{margin:14px auto 0;border-radius:28px}}",
   "@media (prefers-reduced-motion:reduce){.cv-clip,.cv-stage .cv-ring{animation:none!important}}"
  ].join("\n");
  var s = document.createElement("style"); s.id = "evo-clips-css"; s.textContent = t; document.head.appendChild(s);
 }

 /* ---------- el reproductor ---------- */
 function html(id) {
  var c = CAT[id]; if (!c) return "";
  return '<div class="cv-clip" id="cv-clip" aria-hidden="true"><img class="cv-cp" src="' + BASE + c.poster + '" alt="" decoding="async">'
   + '<video class="cv-cv" id="cv-v0" muted playsinline webkit-playsinline preload="none" disablepictureinpicture tabindex="-1"></video>'
   + '<video class="cv-cv" id="cv-v1" muted playsinline webkit-playsinline preload="none" disablepictureinpicture tabindex="-1"></video></div>'
   + '<div class="cv-ring" aria-hidden="true"></div>';
 }

 function Ctl(id, root) {
  this.id = id; this.c = CAT[id]; this.root = root;
  this.v = [root.querySelector("#cv-v0"), root.querySelector("#cv-v1")];
  this.cur = -1; this.nombre = ""; this.loop = false; this.tok = 0; this.z = 1; this.estado = "idle";
  this.tIdle = 0; this.raf = 0; this.vivo = true; this.act = Date.now(); this.ultAburrido = 0; this.lanzado = false;
  this.activo = !reducir && !ahorro();
  var self = this;
  this.onVis = function () { if (document.hidden) { self.pausar(); } else { self.reanudar(); } };
  document.addEventListener("visibilitychange", this.onVis);
  if (this.activo) { precargar(id); this.programar(); }
 }
 Ctl.prototype.url = function (n) { var u = BASE + this.c.clips[n]; return blobs[u] || u; };

 Ctl.prototype.tick = function () {
  var self = this; this.raf = 0;
  if (!this.vivo || this.cur < 0) return;
  var v = this.v[this.cur], d = v.duration, t = v.currentTime;
  if (d && isFinite(d)) {
   var resta = d - t;
   if (this.loop && resta < 0.5 && !this.encadenado) { this.encadenado = true; this.reproducir(this.nombre, true, true); return; }
   if (!this.loop && resta < 0.6 && !this.saliendo) { this.saliendo = true; this.salir(); return; }
  }
  this.raf = requestAnimationFrame(function () { self.tick(); });
 };

 // Reproduce un clip encima del anterior y se funde. "enlace" = repetir el mismo clip sin pausa.
 Ctl.prototype.reproducir = function (nombre, loop, enlace) {
  if (!this.vivo || !this.activo || !this.c.clips[nombre]) return false;
  var self = this, sig = this.cur === 0 ? 1 : 0, v = this.v[sig], ant = this.cur >= 0 ? this.v[this.cur] : null, tok = ++this.tok;
  clearTimeout(this.tIdle);
  this.encadenado = false; this.saliendo = false;
  v.classList.remove("on"); v.classList.add("off");
  v.onplaying = null; v.onerror = null;
  try { v.muted = true; v.src = this.url(nombre); v.currentTime = 0; } catch (e) {}
  v.onplaying = function () {
   v.onplaying = null;
   if (tok !== self.tok) return;
   self.z++; v.style.zIndex = self.z;
   v.classList.remove("off"); void v.offsetWidth; v.classList.add("on");
   setTimeout(function () { if (ant && tok === self.tok && ant !== v) { ant.classList.remove("on"); ant.classList.add("off"); try { ant.pause(); } catch (e) {} } }, 460);
   self.cur = sig; self.nombre = nombre; self.loop = !!loop;
   if (!self.raf) self.raf = requestAnimationFrame(function () { self.tick(); });
  };
  v.onerror = function () { if (tok === self.tok) self.volverFoto(); };
  v.onended = function () { if (tok === self.tok && !self.loop) self.salir(); };
  var p; try { p = v.play(); } catch (e) {}
  if (p && p.catch) p.catch(function () { if (tok === self.tok) self.volverFoto(); });
  return true;
 };

 // Funde el video de vuelta a la foto.
 Ctl.prototype.salir = function () {
  var self = this;
  if (this.cur >= 0) { var v = this.v[this.cur]; v.classList.remove("off"); v.classList.remove("on"); var ya = v; setTimeout(function () { if (self.cur >= 0 && self.v[self.cur] === ya && !ya.classList.contains("on")) { try { ya.pause(); } catch (e) {} } }, 700); }
  this.cur = -1; this.nombre = ""; this.loop = false; this.tok++;
  if (this.estado === "happy") this.estado = "idle";
  this.programar();
 };
 Ctl.prototype.volverFoto = function () { this.salir(); };

 /* Estado de la plática: idle | listen | think | talk | happy */
 Ctl.prototype.setEstado = function (e) {
  if (e === this.estado && e !== "happy") return;
  this.estado = e; this.act = Date.now();
  if (e === "listen") this.reproducir("escuchando", true);
  else if (e === "think") this.reproducir("pensando", true);
  else if (e === "talk") this.reproducir("hablando", true);
  else if (e === "happy") this.gesto("celebra");
  else { if (this.cur >= 0 && this.loop) this.salir(); else this.programar(); }
 };
 // Un gesto de una sola vez (saludo, celebra, animo, adios, aburrido).
 Ctl.prototype.gesto = function (n) {
  this.act = Date.now();
  if (!this.reproducir(n, false)) return false;
  return true;
 };
 Ctl.prototype.actividad = function () { this.act = Date.now(); };

 // En reposo: de vez en cuando se mueve; si el alumno tarda mucho, se aburre.
 Ctl.prototype.programar = function () {
  var self = this; clearTimeout(this.tIdle);
  if (!this.vivo || !this.activo || document.hidden) return;
  this.tIdle = setTimeout(function () {
   if (!self.vivo || self.estado !== "idle" || self.cur >= 0 || document.hidden) { self.programar(); return; }
   var ahora = Date.now();
   if (ahora - self.act > 26000 && ahora - self.ultAburrido > 45000 && self.c.clips.aburrido) { self.ultAburrido = ahora; self.reproducir("aburrido", false); }
   else if (self.c.clips.escuchando && Math.random() < 0.6) self.reproducir("escuchando", false);
   else self.programar();
  }, 7000 + Math.random() * 6000);
 };
 Ctl.prototype.pausar = function () { clearTimeout(this.tIdle); try { if (this.cur >= 0) this.v[this.cur].pause(); } catch (e) {} };
 Ctl.prototype.reanudar = function () { try { if (this.cur >= 0) { var p = this.v[this.cur].play(); if (p && p.catch) p.catch(function () {}); } else this.programar(); } catch (e) {} };
 Ctl.prototype.destruir = function () {
  this.vivo = false; clearTimeout(this.tIdle); if (this.raf) cancelAnimationFrame(this.raf);
  document.removeEventListener("visibilitychange", this.onVis);
  this.v.forEach(function (v) { try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} });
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
