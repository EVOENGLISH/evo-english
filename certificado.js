/* EVO ENGLISH - certificado.js
 * Certificado de finalización por nivel (A1..C2). Se dibuja con <canvas> y se
 * descarga como imagen PNG. Aparece en Progreso > Insignias, solo para los
 * niveles que el alumno ya terminó al 100 %. NO es un certificado oficial
 * (Cambridge, SEP, etc.): es un reconocimiento de EVO ENGLISH. */
(function () {
  "use strict";
  var MCER = { A1: "Principiante", A2: "Elemental", B1: "Intermedio", B2: "Intermedio alto", C1: "Avanzado", C2: "Dominio" };
  function E(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function save() { try { if (typeof savep === "function") savep(); } catch (_) {} }
  function codigo(nombre, lv, fecha) {
    var s = (nombre + "|" + lv + "|" + fecha), h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return "EVO-" + lv + "-" + ("00000000" + h.toString(16).toUpperCase()).slice(-8);
  }
  function fechaBonita(iso) {
    var m = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"], p = iso.split("-");
    return parseInt(p[2], 10) + " de " + m[parseInt(p[1], 10) - 1] + " de " + p[0];
  }
  function cargarImg(src) { return new Promise(function (ok) { if (!src) return ok(null); var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function centrar(ctx, txt, y, font, color, ancho) {
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = "center";
    var w = ctx.measureText(txt).width, s = font;
    if (ancho && w > ancho) { var px = parseInt(font.match(/(\d+)px/)[1], 10); ctx.font = font.replace(/\d+px/, Math.floor(px * ancho / w) + "px"); }
    ctx.fillText(txt, ctx.canvas.width / 2, y);
  }
  function dibujar(canvas, o) {
    var W = 1600, H = 1131, ctx = canvas.getContext("2d");
    canvas.width = W; canvas.height = H;
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#FFFDF6"); g.addColorStop(1, "#F1F7FF");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // marcos
    ctx.lineWidth = 14; ctx.strokeStyle = "#0B2A5B"; ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.lineWidth = 3; ctx.strokeStyle = "#F5B301"; ctx.strokeRect(66, 66, W - 132, H - 132);
    // esquinas
    ctx.fillStyle = "#12A85F";
    [[66, 66], [W - 66, 66], [66, H - 66], [W - 66, H - 66]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 14, 0, 7); ctx.fill(); });
    if (o.logo) { ctx.drawImage(o.logo, W / 2 - 60, 100, 120, 120); }
    centrar(ctx, "EVO ENGLISH", 280, "800 54px 'Space Grotesk',Arial,sans-serif", "#0B2A5B");
    centrar(ctx, "CERTIFICADO DE FINALIZACIÓN", 360, "700 40px 'Space Grotesk',Arial,sans-serif", "#B45309");
    centrar(ctx, "Se otorga con orgullo a", 440, "400 30px Inter,Arial,sans-serif", "#475569");
    centrar(ctx, o.nombre, 540, "700 84px Georgia,'Times New Roman',serif", "#0B2A5B", W - 280);
    ctx.fillStyle = "#F5B301"; ctx.fillRect(W / 2 - 330, 578, 660, 4);
    centrar(ctx, "por completar el", 630, "400 30px Inter,Arial,sans-serif", "#475569");
    centrar(ctx, "NIVEL " + o.lv + " · " + o.nombreNivel, 718, "800 62px 'Space Grotesk',Arial,sans-serif", "#0066FF", W - 240);
    centrar(ctx, "Marco Común Europeo " + o.lv + " (" + (MCER[o.lv] || "") + ") · " + o.lecciones + " lecciones completadas", 782, "400 28px Inter,Arial,sans-serif", "#334155", W - 240);
    centrar(ctx, "¡Sigue hablando inglés cada día, con LEVO y LEVA!", 850, "italic 400 28px Georgia,serif", "#0C7A45", W - 240);
    // pie
    ctx.textAlign = "left"; ctx.font = "400 26px Inter,Arial,sans-serif"; ctx.fillStyle = "#334155";
    ctx.fillText("Fecha: " + fechaBonita(o.fecha), 130, H - 190);
    ctx.fillText("Código: " + o.codigo, 130, H - 150);
    ctx.textAlign = "right"; ctx.fillText("EVO ENGLISH · México", W - 130, H - 190);
    ctx.fillText("evoenglishsupport@gmail.com", W - 130, H - 150);
    centrar(ctx, "Reconocimiento de EVO ENGLISH. No es un certificado oficial de Cambridge, SEP u otra institución.", H - 100, "400 20px Inter,Arial,sans-serif", "#64748B", W - 200);
  }
  function css() {
    if (document.getElementById("certcss")) return;
    var s = document.createElement("style"); s.id = "certcss";
    s.textContent = ".certm{position:fixed;inset:0;z-index:9999;background:rgba(5,12,28,.82);display:flex;align-items:center;justify-content:center;padding:14px}"
      + ".certbox{background:var(--s1,#fff);color:var(--tx,#0f172a);border-radius:20px;max-width:760px;width:100%;max-height:96vh;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:12px}"
      + ".certbox canvas{width:100%;height:auto;border-radius:10px;border:1px solid var(--line,#e2e8f0)}"
      + ".certbox input{width:100%;font:600 16px Inter,Arial,sans-serif;padding:12px;border-radius:12px;border:1px solid var(--line,#cbd5e1);background:var(--s2,#fff);color:inherit}"
      + ".certrow{display:flex;gap:10px;flex-wrap:wrap}.certrow .btn{flex:1;min-width:140px}";
    document.head.appendChild(s);
  }
  var EvoCert = {
    abrir: function (lv) {
      css();
      if (typeof PROG === "undefined") return;
      if (!PROG.certFechas) PROG.certFechas = {};
      if (!PROG.certFechas[lv]) { PROG.certFechas[lv] = (typeof todayStr === "function" ? todayStr() : new Date().toISOString().slice(0, 10)); save(); }
      var nombre = PROG.certNombre || (typeof USER !== "undefined" && USER.name) || "Alumno";
      var st = (typeof statsFor === "function") ? statsFor(lv) : { l: 0 };
      var nivelNombre = (typeof LEVELS !== "undefined" && LEVELS[lv]) ? LEVELS[lv].name : lv;
      var m = document.createElement("div"); m.className = "certm";
      m.innerHTML = '<div class="certbox" role="dialog" aria-label="Certificado nivel ' + E(lv) + '"><b style="font-size:18px">Certificado · Nivel ' + E(lv) + '</b>'
        + '<label style="font-size:13px;opacity:.8">Escribe tu nombre completo como quieres que salga en el certificado:</label>'
        + '<input id="certname" maxlength="60" value="' + E(nombre) + '" autocomplete="name">'
        + '<canvas id="certcv"></canvas>'
        + '<div class="certrow"><button class="btn" id="certdl" type="button">Descargar imagen</button><button class="btn ghost" id="certx" type="button">Cerrar</button></div></div>';
      document.body.appendChild(m);
      var cv = m.querySelector("#certcv"), inp = m.querySelector("#certname"), logo = null;
      function pintar() {
        var n = (inp.value || "").trim() || "Alumno"; PROG.certNombre = n; save();
        dibujar(cv, { nombre: n, lv: lv, nombreNivel: nivelNombre, lecciones: st.l, fecha: PROG.certFechas[lv], codigo: codigo(n, lv, PROG.certFechas[lv]), logo: logo });
      }
      cargarImg(window.EVO_LOBITO).then(function (i) { logo = i; pintar(); });
      pintar();
      inp.addEventListener("input", pintar);
      m.querySelector("#certx").onclick = function () { m.remove(); };
      m.addEventListener("click", function (e) { if (e.target === m) m.remove(); });
      m.querySelector("#certdl").onclick = function () {
        cv.toBlob(function (b) {
          var a = document.createElement("a"); a.href = URL.createObjectURL(b);
          a.download = "Certificado-EVO-ENGLISH-" + lv + ".png"; document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
        }, "image/png");
      };
    }
  };
  window.EvoCert = EvoCert;
})();
