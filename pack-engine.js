/* EVO ENGLISH — pack-engine.js
 * Motor de lecciones por paquetes. Cada lección se escribe como una "semilla"
 * corta y el motor la convierte en una lección completa con el mismo formato
 * que usa el reproductor (misión, diálogo, expresiones, explicación, escucha,
 * armar frase, pronunciación, mini-quiz). Así se pueden sumar cientos de
 * lecciones sin tocar el reproductor.
 *
 * Semilla de lección (arreglo):
 *  [0] título en inglés
 *  [1] situación (inglés corto)         [2] meta en español
 *  [3] diálogo: ["Alex|Hey|Hola", ...]  (quien "You" = el alumno)
 *  [4] expresiones: ["EN|ES|etiqueta"]  (4 a 6)
 *  [5] explicación: [título, texto, nota]
 *  [6] pregunta de respuesta natural: [pregunta, correcta, mala1, mala2, por qué]
 *  [7] opcional "inglés real": [libro, real, es, contexto]
 *  [8] opcional dato: [texto, nota]
 */
(function () {
 "use strict";
 function hash(t) { var h = 7; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; }
 function mezclar(arr, sem) {
  var a = arr.slice(), h = hash(sem);
  for (var i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; var j = h % (i + 1); var x = a[i]; a[i] = a[j]; a[j] = x; }
  return a;
 }
 function par(s) { var p = String(s).split("|"); return p.map(function (x) { return x.trim(); }); }
 function limpio(t) { return String(t).replace(/[.,!?¿¡…]/g, "").replace(/\s+/g, " ").trim(); }
 function opciones(correcta, malas, sem) {
  var all = mezclar([correcta].concat(malas), sem);
  return { opts: all, a: all.indexOf(correcta) };
 }
 function expandir(seed, u, k) {
  var tit = seed[0], esc = seed[1], meta = seed[2];
  var dlg = (seed[3] || []).map(par), its = (seed[4] || []).map(par);
  var und = seed[5], q = seed[6], real = seed[7], fact = seed[8];
  var c = [];
  c.push({ t: "mission", title: esc, goal: meta, wolf: "Ready?" });
  if (dlg.length) c.push({ t: "dialog", lines: dlg });
  c.push({ t: "discover", title: "Expresiones nuevas", items: its.map(function (x) { return [x[0], x[1], x[2] || "Neutral", ""]; }) });
  if (und) c.push({ t: "understand", title: und[0], body: und[1], note: und[2] || "" });
  // escucha: elige el significado
  var i0 = its[0], malasEs = its.slice(1).map(function (x) { return x[1]; });
  var o1 = opciones(i0[1], mezclar(malasEs, tit + "e1").slice(0, 2), tit + "o1");
  c.push({ t: "choose", tag: "Listening", q: "Escucha y elige qué significa.", say: i0[0], opts: o1.opts, a: o1.a, why: "“" + i0[0] + "” significa “" + i0[1] + "”." });
  // respuesta natural (escrita a mano)
  if (q) {
   var o2 = opciones(q[1], [q[2], q[3]], tit + "o2");
   c.push({ t: "choose", tag: "Elige la respuesta natural", q: q[0], opts: o2.opts, a: o2.a, why: q[4] });
  }
  // armar frase
  var bi = its.filter(function (x) { var n = limpio(x[0]).split(" ").length; return n >= 3 && n <= 7; });
  var bf = bi.length ? bi[(hash(tit) % bi.length)] : its[Math.min(1, its.length - 1)];
  var palabras = limpio(bf[0]).split(" ");
  c.push({ t: "build", q: "Arma la frase: “" + bf[1] + "”", words: mezclar(palabras, tit + "b"), a: limpio(bf[0]) });
  if (real) c.push({ t: "real", book: real[0], real: real[1], es: real[2], ctx: real[3], tags: ["Neutral", "Everyday"], fast: "" });
  // hablar
  var sp1 = its[Math.min(1, its.length - 1)], sp2 = its[its.length - 1];
  c.push({ t: "speak", say: sp1[0], es: "Repite la frase en voz alta: “" + sp1[1] + "”.", tip: "Dilo con calma y con la entonación de una conversación real." });
  if (sp2 !== sp1) c.push({ t: "speak", say: sp2[0], es: "Ahora esta: “" + sp2[1] + "”.", tip: "Imagina que se lo dices a alguien de verdad." });
  if (fact) c.push({ t: "fact", body: fact[0], note: fact[1] || "" });
  // mini-quiz: ¿cómo se dice…?
  var qs = [];
  [0, 2, its.length - 1].forEach(function (ix, n) {
   var it = its[Math.min(ix, its.length - 1)]; if (qs.some(function (z) { return z._k === it[0]; })) return;
   var wr = its.filter(function (x) { return x[0] !== it[0]; }).map(function (x) { return x[0]; });
   var oo = opciones(it[0], mezclar(wr, tit + "q" + n).slice(0, 2), tit + "qq" + n);
   qs.push({ _k: it[0], q: "¿Cómo se dice “" + it[1] + "” en inglés?", opts: oo.opts, a: oo.a, why: "“" + it[1] + "” se dice “" + it[0] + "”." });
  });
  qs.forEach(function (z) { delete z._k; });
  c.push({ t: "trivia", qs: qs });
  return { t: tit, m: 7, c: c };
 }
 /* EVOPACK(nivel, {n:número de unidad, t:título, i:icono, d:descripción, ls:[semillas]}) */
 window.EVOPACK = function (lv, u) {
  try {
   var arr = (window.UNITS && window.UNITS[lv]); if (!arr) return;
   if (arr.some(function (x) { return x.n === u.n; })) return;
   var ls = u.ls.map(function (s, k) { return expandir(s, u, k); });
   arr.push({ n: u.n, t: u.t, i: u.i || "book", d: u.d || "", obj: u.obj || [], clr: u.clr, ls: ls });
  } catch (e) { try { console.warn("EVOPACK", lv, u && u.n, e); } catch (_) {} }
 };
})();
