/* EVO ENGLISH · Cancioncitas de victoria (hechas con código, sin archivos de audio).
 * Se tocan al terminar una lección. API: EvoVictoria.play(id), .lista, .elegida(), .elegir(id), .stop()
 * Cada canción es una función (ctx, salida, t0) -> así también se pueden renderizar sin altavoz para probarlas. */
(function () {
 "use strict";
 var KEY = "evoVictoria";
 var LISTA = [
  { id: 2, nombre: "Level up", desc: "Al terminar la lección" },
  { id: 4, nombre: "Cálido", desc: "Al contestar bien" }
 ];
 function m(x) { return 440 * Math.pow(2, (x - 69) / 12); }

 /* ---------- herramientas de sonido ---------- */
 var _imp = null;
 function impulso(ctx, seg) {
  var sr = ctx.sampleRate, n = Math.floor(sr * seg), b = ctx.createBuffer(2, n, sr), seed = 7;
  for (var c = 0; c < 2; c++) {
   var d = b.getChannelData(c);
   for (var i = 0; i < n; i++) { seed = (seed * 16807) % 2147483647; var r = (seed / 2147483647) * 2 - 1; d[i] = r * Math.pow(1 - i / n, 2.6); }
  }
  return b;
 }
 function armar(ctx, destino, reverb, gan) {
  var master = ctx.createGain(); master.gain.value = 0.8 * (gan || 1);
  var comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 24; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
  master.connect(comp); comp.connect(destino);
  var seco = ctx.createGain(); seco.connect(master);
  var send = ctx.createGain(); send.gain.value = reverb == null ? 0.3 : reverb;
  var cv = ctx.createConvolver(); cv.buffer = impulso(ctx, 2.2);
  var wet = ctx.createGain(); wet.gain.value = 0.9;
  send.connect(cv); cv.connect(wet); wet.connect(master);
  return { ctx: ctx, seco: seco, send: send };
 }
 function salida(o, nodo, extra) { nodo.connect(o.seco); var s = o.ctx.createGain(); s.gain.value = extra == null ? 1 : extra; nodo.connect(s); s.connect(o.send); }

 /* nota con sobre de volumen. op: {f,t,d,tipo,v,a,r,lp,det,vib,lpEnv} */
 function nota(o, op) {
  var c = o.ctx, g = c.createGain(), osc = c.createOscillator(), a = op.a == null ? 0.01 : op.a, r = op.r == null ? 0.12 : op.r;
  var t = op.t, d = op.d, v = op.v == null ? 0.2 : op.v;
  osc.type = op.tipo || "sine"; osc.frequency.value = op.f; if (op.det) osc.detune.value = op.det;
  if (op.vib) { var l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.6; lg.gain.value = op.f * 0.006; l.connect(lg); lg.connect(osc.frequency); l.start(t + (op.vibIni || 0)); l.stop(t + d + r + 0.05); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a);
  if (op.cae) g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * op.cae), t + d);
  else g.gain.setValueAtTime(v, Math.max(t + a, t + d - 0.02));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d + r);
  var fin = osc;
  if (op.lp) {
   var f = c.createBiquadFilter(); f.type = "lowpass"; f.Q.value = op.q || 0.8;
   if (op.lpEnv) { f.frequency.setValueAtTime(op.lp * 0.35, t); f.frequency.linearRampToValueAtTime(op.lp, t + op.lpEnv); } else f.frequency.value = op.lp;
   osc.connect(f); fin = f;
  }
  fin.connect(g); salida(o, g, op.rev);
  osc.start(t); osc.stop(t + d + r + 0.06);
 }
 /* campana (parciales no armónicos) */
 function campana(o, f, t, d, v, rev) {
  var P = [[1, 1, 1], [2.76, 0.45, 0.6], [5.4, 0.22, 0.35], [8.93, 0.1, 0.2]];
  for (var i = 0; i < P.length; i++) nota(o, { f: f * P[i][0], t: t, d: d * P[i][2], v: v * P[i][1], a: 0.004, r: 0.25, cae: 0.02, rev: rev == null ? 1.2 : rev });
 }
 var _ruido = null;
 function bufRuido(ctx) {
  if (_ruido && _ruido.sampleRate === ctx.sampleRate) return _ruido;
  var n = ctx.sampleRate, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), s = 12345;
  for (var i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; }
  return (_ruido = b);
 }
 function ruido(o, t, d, v, tipo, fq, q, rev) {
  var c = o.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = bufRuido(c); f.type = tipo; f.frequency.value = fq; f.Q.value = q || 0.7;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f); f.connect(g); salida(o, g, rev == null ? 0.5 : rev); s.start(t, 0.1); s.stop(t + d + 0.05);
 }
 function timbal(o, t, v) {
  var c = o.ctx, os = c.createOscillator(), g = c.createGain();
  os.type = "sine"; os.frequency.setValueAtTime(130, t); os.frequency.exponentialRampToValueAtTime(52, t + 0.35);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
  os.connect(g); salida(o, g, 0.8); os.start(t); os.stop(t + 1.2);
  ruido(o, t, 0.18, v * 0.45, "lowpass", 380, 0.7, 0.4);
 }
 function platillo(o, t, v, d) { ruido(o, t, d || 1.6, v, "highpass", 5200, 0.5, 1); }
 function bongo(o, t, f, v) {
  var c = o.ctx, os = c.createOscillator(), g = c.createGain();
  os.type = "sine"; os.frequency.setValueAtTime(f * 1.5, t); os.frequency.exponentialRampToValueAtTime(f, t + 0.06);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  os.connect(g); salida(o, g, 0.3); os.start(t); os.stop(t + 0.25);
  ruido(o, t, 0.04, v * 0.4, "bandpass", 1800, 1.2, 0.2);
 }
 function marimba(o, f, t, d, v) {
  nota(o, { f: f, t: t, d: d, v: v, a: 0.003, r: 0.05, cae: 0.04, tipo: "triangle", rev: 0.7 });
  nota(o, { f: f * 4, t: t, d: d * 0.25, v: v * 0.35, a: 0.002, r: 0.03, cae: 0.05, tipo: "sine", rev: 0.5 });
 }
 function trompeta(o, f, t, d, v, vib) {
  [0, 7].forEach(function (det, i) { nota(o, { f: f, t: t, d: d, v: v * (i ? 0.55 : 1), a: 0.03, r: 0.14, tipo: "sawtooth", lp: 2600, lpEnv: 0.09, q: 1.1, det: det, vib: vib, vibIni: 0.25, rev: 0.6 }); });
 }
 function cuerdas(o, f, t, d, v) {
  [-9, 0, 9].forEach(function (det) { nota(o, { f: f, t: t, d: d, v: v, a: Math.min(1.1, d * 0.6), r: 0.9, tipo: "sawtooth", lp: 1700, lpEnv: Math.min(1.2, d * 0.7), det: det, rev: 1.2 }); });
 }
 function coro(o, f, t, d, v) {
  var c = o.ctx;
  [[700, 5], [1150, 4], [2600, 2]].forEach(function (fm) {
   var os = c.createOscillator(), os2 = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain();
   os.type = os2.type = "sawtooth"; os.frequency.value = f; os2.frequency.value = f; os2.detune.value = 12;
   fl.type = "bandpass"; fl.frequency.value = fm[0]; fl.Q.value = 6;
   g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * fm[1] / 5, t + 0.9); g.gain.setValueAtTime(v * fm[1] / 5, t + d - 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.8);
   os.connect(fl); os2.connect(fl); fl.connect(g); salida(o, g, 1.4); os.start(t); os2.start(t); os.stop(t + d + 0.9); os2.stop(t + d + 0.9);
  });
 }

 /* ---------- sonidos modernos ---------- */
 function fm(o, f, t, d, v, ratio, idx, rev) { /* campana/piano eléctrico suave (síntesis FM) */
  var c = o.ctx, car = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain(), g = c.createGain();
  car.type = "sine"; mod.type = "sine"; car.frequency.value = f; mod.frequency.value = f * ratio;
  mg.gain.setValueAtTime(f * idx, t); mg.gain.exponentialRampToValueAtTime(Math.max(1, f * idx * 0.02), t + d * 0.7);
  mod.connect(mg); mg.connect(car.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  car.connect(g); salida(o, g, rev == null ? 0.9 : rev);
  car.start(t); mod.start(t); car.stop(t + d + 0.05); mod.stop(t + d + 0.05);
 }
 function pluck(o, f, t, d, v, brillo, rev) { /* nota pulsada de sintetizador moderno */
  var c = o.ctx, g = c.createGain(), fl = c.createBiquadFilter();
  fl.type = "lowpass"; fl.Q.value = 1.2; fl.frequency.setValueAtTime(brillo || 4200, t); fl.frequency.exponentialRampToValueAtTime(700, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  [["sawtooth", 0], ["triangle", 7]].forEach(function (x) { var os = c.createOscillator(); os.type = x[0]; os.frequency.value = f; os.detune.value = x[1]; os.connect(fl); os.start(t); os.stop(t + d + 0.05); });
  fl.connect(g); salida(o, g, rev == null ? 0.5 : rev);
 }
 function sub(o, t, f, d, v) { /* bombo suave / bajo */
  var c = o.ctx, os = c.createOscillator(), g = c.createGain();
  os.type = "sine"; os.frequency.setValueAtTime(f * 2.2, t); os.frequency.exponentialRampToValueAtTime(f, t + 0.07);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  os.connect(g); g.connect(o.seco); os.start(t); os.stop(t + d + 0.05);
 }
 function palmada(o, t, v) { ruido(o, t, 0.12, v, "bandpass", 1700, 0.9, 0.5); ruido(o, t + 0.012, 0.1, v * 0.6, "bandpass", 2400, 0.9, 0.5); }
 function brillo(o, t, d, v) { ruido(o, t, d, v, "highpass", 8000, 0.5, 1); }
 function barrido(o, t, d, f1, f2, v) { /* subida brillante tipo "level up" */
  var c = o.ctx, os = c.createOscillator(), g = c.createGain();
  os.type = "sine"; os.frequency.setValueAtTime(f1, t); os.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.04);
  os.connect(g); salida(o, g, 0.6); os.start(t); os.stop(t + d + 0.08);
 }

 /* ---------- las 5 canciones (cortitas y modernas) ---------- */
 var CANCIONES = {
  2: function (o, t) { /* Level up: barrido de subida y campanita final */
   barrido(o, t, 0.34, 330, 1320, 0.11); barrido(o, t, 0.34, 660, 2640, 0.05);
   var f = t + 0.34;
   sub(o, f, 55, 0.4, 0.32); palmada(o, f, 0.1);
   fm(o, m(91), f, 0.9, 0.16, 3, 1.1, 1.1); fm(o, m(96), f + 0.1, 1.1, 0.13, 3, 0.9, 1.2); fm(o, m(100), f + 0.2, 1.1, 0.07, 3, 0.8, 1.3);
   brillo(o, f, 0.4, 0.03);
   return 1.7;
  },
  4: function (o, t) { /* Cálido: piano eléctrico suave, dos acordes */
   [53, 57, 60, 64].forEach(function (n, i) { fm(o, m(n + 12), t + i * 0.02, 0.5, 0.1, 1, 1.5, 0.6); });
   sub(o, t, 43, 0.35, 0.18);
   var f = t + 0.42;
   [48, 55, 59, 62, 64, 67].forEach(function (n, i) { fm(o, m(n + 12), f + i * 0.022, 1.5, 0.1, 1, 1.5, 0.9); });
   sub(o, f, 48, 0.8, 0.26); fm(o, m(88), f + 0.18, 1.1, 0.07, 3.5, 0.7, 1.3);
   return 2.2;
  },
 };

 /* ---------- reproducción ---------- */
 var GAN = { 2: 1.9, 4: 1.9 }; /* para que todas suenen igual de fuerte */
 var ctxPropio = null, activo = null;
 function ctxAudio() {
  try { if (typeof window.sfxCtx === "function") { var c = window.sfxCtx(); if (c) return c; } } catch (e) {}
  if (!ctxPropio) { try { ctxPropio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctxPropio = null; } }
  return ctxPropio;
 }
 function sonidoOn() { try { if (typeof window.soundHabilitado === "function") return window.soundHabilitado(); } catch (e) {} return true; }
 function elegida() { var n = 2; try { n = parseInt(localStorage.getItem(KEY), 10) || 2; } catch (e) {} return CANCIONES[n] ? n : 2; }
 function elegir(n) { try { localStorage.setItem(KEY, String(n)); } catch (e) {} }
 function stop() { if (activo) { try { activo.g.gain.cancelScheduledValues(0); activo.g.gain.value = 0; activo.g.disconnect(); } catch (e) {} activo = null; } }
 function play(id, forzar) {
  if (!forzar && !sonidoOn()) return;
  var n = CANCIONES[id] ? id : elegida(), ctx = ctxAudio();
  if (!ctx) return;
  try {
   if (ctx.state === "suspended") ctx.resume();
   stop();
   var salidaG = ctx.createGain(); salidaG.gain.value = 1; salidaG.connect(ctx.destination);
   activo = { g: salidaG };
   var o = armar(ctx, salidaG, 0.3, GAN[n]);
   CANCIONES[n](o, ctx.currentTime + 0.05);
  } catch (e) {}
 }
 /* para probarlas sin altavoz */
 function renderizar(id, ctxOffline) {
  var o = armar(ctxOffline, ctxOffline.destination, 0.3, GAN[id]);
  return CANCIONES[id](o, 0.05);
 }
 window.EvoVictoria = { lista: LISTA, play: play, ok: function () { play(4); }, fin: function () { play(2); }, stop: stop, elegida: elegida, elegir: elegir, _render: renderizar };
})();
