/* EVO ENGLISH — final.js
 * 1) Barra de progreso con energía: cambia de color según la racha de aciertos,
 *    destello que la recorre, rayo en la punta y etiqueta COMBO.
 * 2) Final de lección en varias pantallas (festejo → XP → racha) con el lobo y
 *    vibración en cada paso.
 * 3) Estampa "¡PERFECTO!" y vibración suave al acertar / al fallar.
 * Todo es diseño propio de EVO ENGLISH. */
(function () {
 "use strict";
 var RM = false;
 try { RM = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
 function vib(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

 /* ------------------------------------------------------------------ CSS */
 var CSS = [
  "@property --jzc1{syntax:'<color>';inherits:true;initial-value:#2CD0FF}",
  "@property --jzc2{syntax:'<color>';inherits:true;initial-value:#0A9BEF}",
  /* ---- barra con energía */
  ".rbar{position:relative!important;overflow:visible!important;height:14px!important;--jzg:rgba(44,208,255,.75);transition:--jzc1 .6s,--jzc2 .6s}",
  ".rbar[data-jl=\"1\"]{--jzc1:#4BE69A;--jzc2:#15B863;--jzg:rgba(75,230,154,.75)}",
  ".rbar[data-jl=\"2\"]{--jzc1:#FFD24A;--jzc2:#FF9A00;--jzg:rgba(255,190,50,.8)}",
  ".rbar[data-jl=\"3\"]{--jzc1:#D79BFF;--jzc2:#8B4DFF;--jzg:rgba(190,120,255,.85)}",
  ".rbar i{position:relative!important;overflow:hidden!important;background:linear-gradient(180deg,var(--jzc1),var(--jzc2))!important;",
  " box-shadow:0 0 14px var(--jzg)!important;transition:width .55s cubic-bezier(.3,1.35,.5,1)!important;min-width:14px}",
  ".rbar i::before{content:'';position:absolute;left:7px;right:7px;top:3px;height:3px;border-radius:3px;background:rgba(255,255,255,.6)}",
  ".rbar i::after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.6) 50%,transparent 70%);transform:translateX(-130%);animation:jzsw 2.2s ease-in-out infinite}",
  "@keyframes jzsw{to{transform:translateX(130%)}}",
  ".jz-zap{position:absolute;top:50%;width:40px;height:40px;margin:-20px 0 0 -20px;pointer-events:none;z-index:6;animation:jzzap .75s ease-out forwards}",
  ".jz-zap svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 6px var(--jzc1))}",
  ".jz-zap .sp{position:absolute;left:50%;top:50%;width:6px;height:6px;border-radius:50%;background:var(--jzc1);animation:jzsp .7s ease-out forwards}",
  "@keyframes jzzap{0%{opacity:0;transform:scale(.3) rotate(-20deg)}25%{opacity:1;transform:scale(1.15) rotate(6deg)}100%{opacity:0;transform:scale(.9) translateY(-8px)}}",
  "@keyframes jzsp{0%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(var(--x),var(--y))}}",
  ".jz-combo{position:absolute;top:-21px;transform:translateX(-50%);font:900 12px 'Space Grotesk',Arial,sans-serif;letter-spacing:.06em;color:var(--jzc1);text-shadow:0 0 8px var(--jzg);white-space:nowrap;pointer-events:none;animation:jzcp .45s cubic-bezier(.34,1.56,.64,1)}",
  "@keyframes jzcp{0%{transform:translateX(-50%) scale(.4);opacity:0}100%{transform:translateX(-50%) scale(1);opacity:1}}",
  /* ---- estampa al acertar */
  ".jz-stamp{position:fixed;left:50%;top:38%;z-index:9998;pointer-events:none;text-align:center;font:900 34px 'Space Grotesk',Arial,sans-serif;color:#FFD60A;",
  " -webkit-text-stroke:2px #fff;paint-order:stroke fill;text-shadow:0 4px 0 #E59B00,0 0 22px rgba(255,214,10,.7);transform:translate(-50%,-50%);animation:jzst 1.1s cubic-bezier(.2,1.3,.4,1) forwards}",
  ".jz-stamp small{display:block;font-size:20px;color:#fff;-webkit-text-stroke:0;text-shadow:0 2px 0 rgba(0,0,0,.35)}",
  "@keyframes jzst{0%{opacity:0;transform:translate(-50%,-30%) scale(.4) rotate(-8deg)}22%{opacity:1;transform:translate(-50%,-50%) scale(1.12) rotate(3deg)}70%{opacity:1;transform:translate(-50%,-56%) scale(1) rotate(0)}100%{opacity:0;transform:translate(-50%,-84%) scale(1)}}",
  /* ---- botones cían */
  ".rcheck,.rcheck[data-jz]{background:#2CC4FF!important;color:#052A40!important;box-shadow:0 6px 0 #0B93CC!important}",
  ".rcheck:disabled,.rcheck:disabled[data-jz]{background:#D5DDEA!important;color:#8896AD!important;box-shadow:0 6px 0 #B4C0D3!important}",
  ".rcheck:not(:disabled):active{transform:translateY(6px);box-shadow:0 0 0 transparent!important}",
  /* ---- final en pantallas */
  ".jz-seq{position:relative;overflow:hidden;min-height:calc(100vh - 20px);min-height:calc(100dvh - 20px);background:radial-gradient(ellipse 110% 60% at 50% -8%,#16305C 0%,#07101F 70%);color:#EAF2FF;text-align:center;border-radius:0}",
  ".jz-st{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;padding:24px 18px 28px;opacity:0}",
  ".jz-st.on{display:flex;animation:jzin .45s ease forwards}",
  "@keyframes jzin{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}",
  ".jz-t{font:900 30px/1.12 'Space Grotesk',Arial,sans-serif;color:#FFD60A;margin:18px 0 6px;text-shadow:0 3px 0 rgba(0,0,0,.35)}",
  ".jz-sub{color:#B9C8E6;margin:0 0 6px;font-size:14.5px}",
  ".jz-band{position:absolute;left:-10%;right:-10%;top:12%;height:44%;background:linear-gradient(180deg,#27D3FF,#0B93CC);transform:skewY(-9deg);box-shadow:0 0 0 14px rgba(44,196,255,.22);z-index:0}",
  ".jz-wolf{position:relative;z-index:1;filter:drop-shadow(0 12px 18px rgba(0,0,0,.45))}",
  ".jz-wolf .wolf,.jz-wolf img{width:190px;height:auto}",
  ".jz-st.on .jz-wolf.hop{animation:jzhop 1.1s cubic-bezier(.3,1.4,.5,1) .15s both}",
  "@keyframes jzhop{0%{transform:translateY(60px) scale(.7);opacity:0}55%{transform:translateY(-16px) scale(1.06);opacity:1}100%{transform:none;opacity:1}}",
  ".jz-conf{position:absolute;width:12px;height:12px;border-radius:3px;opacity:0;z-index:2;animation:jzcf 2.6s ease-out forwards}",
  "@keyframes jzcf{0%{opacity:1;transform:translateY(0) rotate(0)}100%{opacity:0;transform:translateY(var(--dy)) translateX(var(--dx)) rotate(var(--r))}}",
  ".jz-cards{display:flex;gap:10px;justify-content:center;margin:20px 0 8px;width:100%;max-width:430px}",
  ".jz-card{flex:1;min-width:0;border-radius:18px;padding:0 0 10px;background:#0E1B30;border:3px solid var(--cc);overflow:hidden;opacity:0;transform:translateY(26px) scale(.8)}",
  ".jz-card.in{animation:jzbn .6s cubic-bezier(.34,1.56,.64,1) forwards}",
  "@keyframes jzbn{0%{opacity:0;transform:translateY(26px) scale(.8)}55%{opacity:1;transform:translateY(-6px) scale(1.06)}100%{opacity:1;transform:none}}",
  ".jz-card b.hd{display:block;background:var(--cc);color:#0A1428;font:900 11px 'Space Grotesk',Arial,sans-serif;letter-spacing:.07em;padding:5px 2px;text-transform:uppercase}",
  ".jz-card .nm{font:900 24px 'Space Grotesk',Arial,sans-serif;color:var(--cc);margin-top:10px}",
  ".jz-card svg{color:var(--cc);margin-top:8px}",
  ".jz-btnw{position:absolute;left:0;right:0;bottom:0;padding:14px 18px calc(18px + env(safe-area-inset-bottom,0px));z-index:4}",
  ".jz-btnw .rcheck{width:100%}",
  ".jz-sec{display:inline-block;margin-top:12px;color:#9FB3D6;font-weight:800;font-size:13.5px;text-decoration:underline;text-underline-offset:3px}",
  /* racha: llama */
  ".jz-flamewrap{position:relative;width:200px;height:210px;margin:6px auto 0;display:grid;place-items:center}",
  ".jz-glow{position:absolute;inset:-30px;border-radius:50%;background:radial-gradient(circle,rgba(255,176,32,.0) 30%,rgba(255,176,32,0) 70%);transition:background .6s}",
  ".jz-flamewrap.lit .jz-glow{background:radial-gradient(circle,rgba(255,176,32,.55) 0%,rgba(255,176,32,0) 68%)}",
  ".jz-flame{width:150px;height:180px;position:relative;z-index:1;transition:transform .3s}",
  ".jz-flame .out{fill:#1A2A3A;transition:fill .5s}.jz-flame .mid{fill:#1A2A3A;transition:fill .5s}.jz-flame .core{fill:#FFE27A;filter:drop-shadow(0 0 10px #FFB020);transition:opacity .4s}",
  ".jz-flamewrap.lit .jz-flame .out{fill:url(#jzfo)}.jz-flamewrap.lit .jz-flame .mid{fill:#FFC93C}",
  ".jz-flamewrap.lit .jz-flame{animation:jzfl 1.4s ease-in-out infinite alternate}",
  "@keyframes jzfl{from{transform:scale(1) rotate(-1.5deg)}to{transform:scale(1.07) rotate(1.5deg)}}",
  ".jz-flamewrap.pop .jz-flame{animation:jzpop .6s cubic-bezier(.34,1.8,.5,1)}",
  "@keyframes jzpop{0%{transform:scale(.7)}50%{transform:scale(1.25) rotate(-3deg)}100%{transform:scale(1)}}",
  ".jz-hint{font:800 20px/1.25 'Space Grotesk',Arial,sans-serif;color:#fff;margin-top:22px;max-width:300px}",
  ".jz-up{margin-top:14px;font-size:30px;animation:jzup 1.1s ease-in-out infinite;color:#FFD60A}",
  "@keyframes jzup{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-10px);opacity:1}}",
  ".jz-spark{position:absolute;left:50%;top:50%;width:9px;height:9px;border-radius:2px;background:#FFC93C;animation:jzsk .9s ease-out forwards;z-index:3}",
  "@keyframes jzsk{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(200deg)}}",
  ".jz-bub{position:relative;background:#101D33;border:2px solid #2B3F5E;border-radius:18px;padding:14px 18px;font-size:16px;font-weight:700;max-width:320px;color:#EAF2FF;margin-bottom:12px}",
  ".jz-bub::after{content:'';position:absolute;left:50%;bottom:-9px;width:14px;height:14px;background:#101D33;border-right:2px solid #2B3F5E;border-bottom:2px solid #2B3F5E;transform:translateX(-50%) rotate(45deg)}",
  ".jz-pair{position:relative;display:flex;align-items:flex-end;justify-content:center;height:150px;margin:2px 0 18px}",
  ".jz-pair .fl{width:96px;height:120px;margin-right:-22px;filter:drop-shadow(0 0 16px rgba(255,170,30,.5))}",
  ".jz-pair .wolf,.jz-pair img{width:120px!important;height:auto}",
  ".jz-pair .jz-flame{width:96px;height:120px}",
  ".jz-big{font:900 92px/1 'Space Grotesk',Arial,sans-serif;color:#FFB020;text-shadow:0 5px 0 #B96F00,0 0 30px rgba(255,176,32,.5);margin-top:6px}",
  ".jz-big.n{animation:jzbn .7s cubic-bezier(.34,1.56,.64,1) both}",
  ".jz-lbl{font:900 26px 'Space Grotesk',Arial,sans-serif;color:#FFB020;margin-bottom:16px}",
  ".jz-week{display:flex;gap:6px;justify-content:center;width:100%;max-width:400px}",
  ".jz-d{flex:1;text-align:center;font:900 13px 'Space Grotesk',Arial,sans-serif;color:#5D7391}",
  ".jz-d i{display:grid;place-items:center;width:100%;aspect-ratio:1;max-width:44px;margin:6px auto 0;border-radius:50%;background:#26364D;color:#0A1428;font-style:normal;font-size:20px}",
  ".jz-d.hit i{background:#FF9A00;animation:jzbn .5s cubic-bezier(.34,1.56,.64,1) both}",
  ".jz-d.hoy{color:#FFB020}",
  "@media (prefers-reduced-motion:reduce){.rbar i::after,.jz-flamewrap.lit .jz-flame,.jz-up{animation:none!important}}"
 ].join("\n");

 function css() {
  if (document.getElementById("jz-final-css")) return;
  var s = document.createElement("style"); s.id = "jz-final-css"; s.textContent = CSS; document.head.appendChild(s);
 }

 /* ------------------------------------------------------- barra de energía */
 var lastW = null, lastLvl = -1;
 function lvlDe(r) { return r >= 8 ? 3 : r >= 5 ? 2 : r >= 3 ? 1 : 0; }
 function barra() {
  var bar = document.querySelector(".rbar"); if (!bar) { lastW = null; return; }
  var i = bar.querySelector("i"); if (!i) return;
  var w = i.style.width || "0%", r = window.__jzRacha || 0, lv = lvlDe(r);
  if (String(lv) !== bar.getAttribute("data-jl")) bar.setAttribute("data-jl", String(lv));
  var cb = bar.querySelector(".jz-combo");
  if (w !== lastW) {
   var prev = lastW; lastW = w;
   if (prev !== null && parseFloat(w) > parseFloat(prev)) zap(bar, w);
  }
  if (r >= 3) {
   if (!cb) { cb = document.createElement("span"); cb.className = "jz-combo"; bar.appendChild(cb); cb.dataset.r = ""; }
   if (cb.dataset.r !== String(r)) { cb.dataset.r = String(r); cb.textContent = "COMBO x" + r; cb.style.animation = "none"; void cb.offsetWidth; cb.style.animation = ""; }
   cb.style.left = "calc(" + w + " - 4px)";
  } else if (cb) { cb.remove(); }
 }
 function zap(bar, w) {
  var z = document.createElement("span"); z.className = "jz-zap"; z.style.left = w;
  var h = '<svg viewBox="0 0 40 40"><polygon points="23,2 8,23 18,23 14,38 32,15 21,15" fill="#fff" stroke="var(--jzc1)" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  for (var k = 0; k < 5; k++) {
   var a = k * 1.25 + .3, d = 20 + (k % 2) * 8;
   h += '<span class="sp" style="--x:' + Math.round(Math.cos(a) * d) + 'px;--y:' + Math.round(Math.sin(a) * d) + 'px"></span>';
  }
  z.innerHTML = h; bar.appendChild(z); setTimeout(function () { z.remove(); }, 800);
 }

 /* --------------------------- estampa + vibración al acertar / fallar */
 function respuesta() {
  var f = document.querySelector(".rcard .fb"); if (!f || f.dataset.jzv) return;
  var ok = f.classList.contains("ok"), no = f.classList.contains("no"); if (!ok && !no) return;
  f.dataset.jzv = "1";
  if (ok) {
   vib(22);
   var r = window.__jzRacha || 0;
   var s = document.createElement("div"); s.className = "jz-stamp";
   s.innerHTML = r >= 3 ? "¡COMBO x" + r + "!" : "¡PERFECTO!";
   document.body.appendChild(s); setTimeout(function () { s.remove(); }, 1200);
  } else vib([40, 40, 60]);
 }

 /* ------------------------------------------------------ final de lección */
 function wolf(size, estado) {
  try { if (typeof window.EvoMascot === "function") return window.EvoMascot(size, estado); } catch (e) {}
  return '<img src="assets/mascot/evo_' + (estado === "success" ? "success" : "welcome") + '.png" width="' + size + '" alt="">';
 }
 function esc(v) { return String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }
 function fmtT(s) { var m = Math.floor(s / 60), x = s % 60; return (m < 10 ? "0" : "") + m + ":" + (x < 10 ? "0" : "") + x; }
 function count(el, fin, fmt, dur) {
  dur = dur || 700; var t0 = performance.now();
  (function p(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = Math.round(fin * e); el.textContent = fmt ? fmt(v) : v; if (k < 1) requestAnimationFrame(p); })(t0);
 }
 var COLS = ["#FF5C6C", "#FFD60A", "#2CD0FF", "#4BE69A", "#D79BFF", "#FF9A00"];
 function confeti(host, n) {
  if (RM) return;
  for (var i = 0; i < n; i++) {
   var c = document.createElement("span"); c.className = "jz-conf";
   c.style.cssText = "left:" + (Math.random() * 100) + "%;top:" + (Math.random() * 40) + "%;background:" + COLS[i % COLS.length] +
    ";--dy:" + (200 + Math.random() * 280) + "px;--dx:" + ((Math.random() - .5) * 120) + "px;--r:" + (Math.random() * 720 - 360) + "deg;animation-delay:" + (Math.random() * .5) + "s";
   host.appendChild(c);
  }
 }
 var FLAME = '<svg class="jz-flame" viewBox="0 0 150 180"><defs><linearGradient id="jzfo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB400"/><stop offset="1" stop-color="#FF7A00"/></linearGradient></defs>' +
  '<path class="out" d="M78 8C92 24 100 36 118 54c18 18 26 38 26 64 0 34-28 58-66 58S10 152 10 116c0-18 6-34 18-44 2 14 10 22 20 22-6-26 4-54 30-86z"/>' +
  '<path class="mid" d="M80 78c8 10 14 18 20 28 8 12 6 32-4 42-8 8-18 12-28 12-22 0-34-16-34-34 0-12 6-22 14-30 2 8 6 12 12 12-2-12 4-22 20-30z"/>' +
  '<path class="core" d="M76 112c10 8 16 16 16 26 0 12-8 20-18 20s-18-8-18-20c0-6 4-12 8-16 2 4 4 6 8 6-1-6 0-12 4-16z"/></svg>';
 var FLAME_S = FLAME.replace("jzfo", "jzfo2").replace('url(#jzfo)', 'url(#jzfo2)');

 function semana(streak) {
  var N = ["L", "Ma", "Mi", "J", "V", "S", "D"], hoy = new Date(); hoy.setHours(12, 0, 0, 0);
  var wd = (hoy.getDay() + 6) % 7, lun = new Date(hoy), out = ""; lun.setDate(hoy.getDate() - wd);
  for (var i = 0; i < 7; i++) {
   var d = new Date(lun); d.setDate(lun.getDate() + i);
   var diff = Math.round((hoy - d) / 864e5), hit = diff >= 0 && diff < streak;
   out += '<div class="jz-d' + (hit ? " hit" : "") + (diff === 0 ? " hoy" : "") + '">' + N[i] + '<i>' + (hit ? "✓" : "") + '</i></div>';
  }
  return out;
 }

 var seq = 0;
 function armar(datos) {
  var id = "jzs" + (++seq);
  var tot = datos.totalPreguntas || 0, prec = tot ? Math.round((datos.aciertos / tot) * 100) : 100;
  var seg = Math.max(0, Math.round((datos.tiempoMs || 0) / 1000));
  var P = window.PROG || {}, racha = !!(P && P.rachaAnim), n = P.streak || 1;
  var ico = function (k, s) { try { return window.ic ? window.ic(k, s) : ""; } catch (e) { return ""; } };
  var tarjetas = [
   { hd: "XP totales", ic: "zap", v: datos.xp || 0, f: function (v) { return "+" + v; }, c: "#FFD60A" },
   { hd: "Precisión", ic: "check", v: prec, f: function (v) { return v + "%"; }, c: "#4BE69A" },
   { hd: "Tiempo", ic: "clock", v: seg, f: fmtT, c: "#2CD0FF" }
  ];
  var btn = function (txt, nxt) { return '<div class="jz-btnw"><button class="btn rcheck" ' + nxt + '>' + txt + '</button></div>'; };
  var final = 'data-a="rres-cont" data-dest="' + esc(datos.destino || "") + '"';
  var sec = datos.secundario ? '<a class="jz-sec" href="' + esc(datos.secundario.destino) + '">' + esc(datos.secundario.texto) + '</a>' : "";
  var html = '<div class="rres jz-seq av-fullscreen" id="' + id + '" data-streak="' + (racha ? 1 : 0) + '">' +
   /* 1 festejo */
   '<section class="jz-st" data-s="1"><div class="jz-band"></div><div class="jz-wolf hop" style="margin-top:-6vh">' + wolf(190, "success") + '</div>' +
   '<h2 class="jz-t" style="position:relative;z-index:1;margin-top:34px">' + esc(datos.titulo || "¡Terminaste!") + '</h2>' +
   '<p class="jz-sub" style="position:relative;z-index:1">' + esc(datos.subtitulo || "") + '</p></section>' +
   /* 2 XP */
   '<section class="jz-st" data-s="2"><div class="jz-wolf" style="margin-top:-8vh">' + wolf(130, "success") + '</div>' +
   '<h2 class="jz-t" style="font-size:25px">¡Mira cuánta energía ganaste!</h2><p class="jz-sub">Tu esfuerzo de hoy cuenta.</p>' +
   '<div class="jz-cards">' + tarjetas.map(function (c) {
    return '<div class="jz-card" style="--cc:' + c.c + '"><b class="hd">' + c.hd + '</b>' + ico(c.ic, 22) + '<div class="nm" data-n>0</div></div>';
   }).join("") + '</div>' + (racha ? "" : sec) +
   btn(racha ? "Recibir XP" : esc(datos.textoBoton || "Continuar"), racha ? 'data-jzn="3"' : final) + '</section>';
  if (racha) {
   html +=
    /* 3 encender racha */
    '<section class="jz-st" data-s="3" style="background:#0E1A28"><div class="jz-flamewrap" id="' + id + 'fw"><div class="jz-glow"></div>' + FLAME + '</div>' +
    '<div class="jz-hint" id="' + id + 'h">¡Desliza hacia arriba para encender tu racha!</div><div class="jz-up" id="' + id + 'u">⌃</div></section>' +
    /* 4 racha */
    '<section class="jz-st" data-s="4"><div class="jz-bub">' + (n > 1 ? "¡Sigue así! Cada día suma." : "¡Nació tu racha! Practica cada día para formar un hábito.") + '</div>' +
    '<div class="jz-pair"><div class="fl jz-flamewrap lit" style="width:96px;height:120px;margin-right:-22px">' + FLAME_S + '</div><div class="jz-wolf">' + wolf(120, "success") + '</div></div>' +
    '<div class="jz-big n">' + n + '</div><div class="jz-lbl">' + (n === 1 ? "día de racha" : "días de racha") + '</div>' +
    '<div class="jz-week">' + semana(n) + '</div>' + sec +
    btn(n === 1 ? "Mañana a la misma hora" : "Continuar", final) + '</section>';
  }
  html += '</div>';
  setTimeout(function () { iniciar(id, tarjetas); }, 50);
  return html;
 }

 function mostrar(root, n) {
  var ss = root.querySelectorAll(".jz-st");
  for (var i = 0; i < ss.length; i++) ss[i].classList.toggle("on", ss[i].getAttribute("data-s") === String(n));
  root.setAttribute("data-cur", String(n));
 }
 function iniciar(id, tarjetas) {
  var root = document.getElementById(id); if (!root) return;
  mostrar(root, 1); confeti(root, 36); vib([60, 40, 60, 40, 120]);
  var t1 = setTimeout(function () { ir(root, 2, tarjetas); }, RM ? 600 : 2300);
  root.addEventListener("click", function (e) {
   var b = e.target.closest && e.target.closest("[data-jzn]");
   if (b) { ir(root, +b.getAttribute("data-jzn"), tarjetas); return; }
   if (root.getAttribute("data-cur") === "1") { clearTimeout(t1); ir(root, 2, tarjetas); }
  });
 }
 function ir(root, n, tarjetas) {
  if (root.getAttribute("data-cur") === String(n)) return;
  mostrar(root, n);
  if (n === 2) {
   var cs = root.querySelectorAll('[data-s="2"] .jz-card');
   cs.forEach(function (el, i) {
    setTimeout(function () {
     el.classList.add("in"); vib(70);
     var nm = el.querySelector("[data-n]"), d = tarjetas[i];
     if (nm) count(nm, d.v, d.f, 800);
    }, 350 + i * 260);
   });
  } else if (n === 3) {
   encender(root);
  } else if (n === 4) {
   vib([40, 30, 40]);
   try { if (typeof window.sfxRacha === "function") window.sfxRacha(); } catch (e) {}
   confeti(root.querySelector('[data-s="4"]'), 22);
  }
 }
 function encender(root) {
  var st = root.querySelector('[data-s="3"]'), fw = st.querySelector(".jz-flamewrap"), done = false, y0 = null;
  function prender() {
   if (done) return; done = true;
   fw.classList.add("lit", "pop"); vib([30, 30, 30, 30, 200]);
   st.querySelector(".jz-hint").textContent = "¡Racha encendida!"; st.querySelector(".jz-up").style.display = "none";
   if (!RM) for (var i = 0; i < 16; i++) {
    var s = document.createElement("span"); s.className = "jz-spark"; var a = i / 16 * 6.28, d = 70 + Math.random() * 60;
    s.style.cssText = "--x:" + Math.round(Math.cos(a) * d) + "px;--y:" + Math.round(Math.sin(a) * d - 20) + "px;background:" + COLS[i % COLS.length];
    fw.appendChild(s);
   }
   setTimeout(function () { ir(root, 4, null); }, RM ? 400 : 1500);
  }
  st.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; }, { passive: true });
  st.addEventListener("touchmove", function (e) { if (y0 != null && y0 - e.touches[0].clientY > 50) prender(); }, { passive: true });
  st.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse") y0 = e.clientY; });
  st.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" && y0 != null && y0 - e.clientY > 50) prender(); });
  st.addEventListener("click", function () { setTimeout(prender, 0); });
  setTimeout(prender, 6500);
 }

 /* ---------------------------------------------------------------- arranque */
 var tries = 0;
 function enganchar() {
  if (window.RetoEngine && window.RetoEngine.pantallaResultado && !window.RetoEngine.__jz) {
   window.RetoEngine.__jz = 1; window.RetoEngine.pantallaResultado = armar; return;
  }
  if (++tries < 80) setTimeout(enganchar, 150);
 }
 function iniciarTodo() {
  css(); enganchar();
  new MutationObserver(function () { barra(); respuesta(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] });
 }
 if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciarTodo); else iniciarTodo();
 window.EvoFinal = { armar: armar };
})();
