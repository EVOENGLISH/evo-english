/* EVO English — Tesoro (Fase 4): monedas, gemas, cofres, logros, tienda y rankings.
   Todo el dinero del juego lo calcula y guarda el servidor (Supabase). Aquí solo se muestra.
   Las imágenes salen de un solo archivo: tesoro.webp (37 piezas). */
(function () {
 "use strict";
 var IDX = { moneda: [0, 0], monedas3: [1, 0], monedas_monton: [2, 0], moneda_estrella: [3, 0], gema_amatista: [4, 0], gema_zafiro: [5, 0], gema_rosa: [0, 1], gema_aqua: [1, 1], gema_rubi: [2, 1], gema_topacio: [3, 1], gemas_grupo: [4, 1], diamante: [5, 1], cofre_bronce: [0, 2], cofre_bronce_abierto: [1, 2], cofre_bronce_lleno: [2, 2], cofre_plata: [3, 2], cofre_plata_abierto: [4, 2], cofre_plata_lleno: [5, 2], cofre_oro: [0, 3], cofre_oro_abierto: [1, 3], cofre_oro_lleno: [2, 3], cofre_leyenda: [3, 3], rango_1: [4, 3], rango_2: [5, 3], rango_3: [0, 4], rango_4: [1, 4], rango_5: [2, 4], rango_6: [3, 4], rango_7: [4, 4], marco_1: [5, 4], marco_2: [0, 5], marco_3: [1, 5], marco_4: [2, 5], copa_oro: [3, 5], copa_plata: [4, 5], copa_bronce: [5, 5], corona: [0, 6] };
 var COF = { bronce: { n: "Cofre de bronce", c: "cofre_bronce", a: "cofre_bronce_abierto", l: "cofre_bronce_lleno", col: "#D98A4E" }, plata: { n: "Cofre de plata", c: "cofre_plata", a: "cofre_plata_abierto", l: "cofre_plata_lleno", col: "#B8C4E0" }, oro: { n: "Cofre de oro", c: "cofre_oro", a: "cofre_oro_abierto", l: "cofre_oro_lleno", col: "#FBBF24" }, leyenda: { n: "Cofre legendario", c: "cofre_leyenda", a: "cofre_oro_abierto", l: "cofre_oro_lleno", col: "#E879F9" } };
 var ORDEN = ["bronce", "plata", "oro", "leyenda"];
 var S = null, cola = [], ultimoTab = "cofres";

 function R() { return window.StudentRepository; }
 function usr() { var u = window.USUARIO_ACTUAL; return (u && u.rol === "alumno" && u.usuario) ? u.usuario : null; }
 function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
 function el(id) { return document.getElementById(id); }
 function menos() { try { return window.matchMedia("(prefers-reduced-motion:reduce)").matches; } catch (_) { return false; } }
 function tono(f, d, v) { try { if (typeof window.soundHabilitado === "function" ? window.soundHabilitado() : true) if (typeof window.sfxTone === "function") window.sfxTone(f, d, v); } catch (_) {} }
 function flag(c, w) { return (c && window.EvoMundial && EvoMundial.flag) ? EvoMundial.flag(c, w || 20) : ""; }

 /* ---------- imágenes (hoja de sprites) ---------- */
 var PRM = /^(ins|marco)_p(\d+)$/;
 function skinPos(id) { var k = parseInt(String(id).slice(5), 10) - 1; return [k % 4, (k / 4) | 0]; }
 function skinHTML(id, w, cls) { var p = skinPos(id); return '<i class="tz-i tz-sk ' + (cls || "") + '" aria-hidden="true" style="width:' + w + 'px;height:' + Math.round(w * 1.5) + 'px;background:url(skins.webp) ' + (p[0] / 3 * 100) + '% ' + (p[1] * 100) + '%/400% 200% no-repeat"></i>'; }
 /* cara redonda de una skin (para avatares) */
 function skinHead(id, d, cls) {
  var p = skinPos(id), W = d * 2.6, H = W * 1.5;
  return '<i class="tz-i ' + (cls || "") + '" aria-hidden="true" style="width:' + d + 'px;height:' + d + 'px;border-radius:50%;background:url(skins.webp) -' + (p[0] * W + (W - d) / 2).toFixed(1) + 'px -' + (p[1] * H + 0.05 * d).toFixed(1) + 'px/' + (4 * W).toFixed(1) + 'px ' + (2 * H).toFixed(1) + 'px no-repeat"></i>';
 }
 function ico(n, px, cls) {
  if (/^skin_[1-8]$/.test(n)) return skinHTML(n, px, cls);
  var pm = PRM.exec(String(n));
  if (pm) { var k = (pm[1] === "ins" ? 0 : 12) + parseInt(pm[2], 10) - 1; if (k >= 0 && k < 24) return '<i class="tz-i ' + (cls || "") + '" aria-hidden="true" style="width:' + px + 'px;height:' + px + 'px;background:url(tesoro-premium.webp) -' + ((k % 6) * px) + 'px -' + (((k / 6) | 0) * px) + 'px/' + (6 * px) + 'px ' + (4 * px) + 'px no-repeat"></i>'; }
  var i = IDX[n]; if (!i) return "";
  return '<i class="tz-i ' + (cls || "") + '" aria-hidden="true" style="width:' + px + 'px;height:' + px + 'px;background:url(tesoro.webp) -' + (i[0] * px) + 'px -' + (i[1] * px) + 'px/' + (6 * px) + 'px ' + (7 * px) + 'px no-repeat"></i>';
 }
 function nombreCofre(t) { return (COF[t] || {}).n || "Cofre"; }

 /* ---------- estilos ---------- */
 function css() {
  if (el("tz-css")) return;
  var s = document.createElement("style"); s.id = "tz-css";
  s.textContent = [
   ".tz-i{display:inline-block;flex:none;vertical-align:middle;image-rendering:auto}",
   ".tz-chips{display:inline-flex;align-items:center;gap:10px;background:rgba(20,8,70,.7);border:1px solid rgba(255,255,255,.18);border-radius:99px;padding:4px 12px 4px 8px;color:#fff;font:800 14px 'Space Grotesk',Arial,sans-serif;cursor:pointer;position:relative}",
   ".tz-chips span{display:inline-flex;align-items:center;gap:4px}.tz-chips em{position:absolute;top:-6px;right:-4px;background:#F472B6;color:#fff;font:800 11px Arial,sans-serif;border-radius:99px;padding:1px 6px;font-style:normal;min-width:18px;text-align:center}",
   ".tz-ov{position:fixed;inset:0;z-index:9500;background:linear-gradient(160deg,#1A0B4A 0%,#2A1370 55%,#190A45 100%);color:#fff;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:'DM Sans',system-ui,sans-serif}",
   ".tz-wrap{max-width:760px;margin:0 auto;padding:14px 14px 60px}",
   ".tz-top{display:flex;align-items:center;gap:10px;margin-bottom:10px}.tz-top h2{margin:0;font:800 22px 'Space Grotesk',Arial,sans-serif;flex:1;display:block!important;text-align:left;color:#fff}",
   ".tz-x{background:rgba(255,255,255,.12);border:0;color:#fff;border-radius:99px;width:40px;height:40px;font-size:20px;cursor:pointer}",
   ".tz-bolsa{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px}.tz-bolsa div{display:flex;align-items:center;gap:8px;background:rgba(20,8,70,.65);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:8px 14px;font:800 20px 'Space Grotesk',Arial,sans-serif}",
   ".tz-tabs{display:flex;gap:6px;overflow-x:auto;margin-bottom:14px;padding-bottom:2px}.tz-tabs button{flex:none;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14);color:#D8C8FF;border-radius:99px;padding:10px 16px;font:700 15px 'DM Sans',system-ui,sans-serif;cursor:pointer;min-height:44px}.tz-tabs button.on{background:linear-gradient(90deg,#8B3DF0,#6D28D9);color:#fff;box-shadow:0 0 16px rgba(139,61,240,.5)}",
   ".tz-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}",
   ".tz-card{background:rgba(20,8,70,.62);border:1px solid rgba(255,255,255,.13);border-radius:20px;padding:14px 10px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px}",
   ".tz-card b{font:800 15px 'Space Grotesk',Arial,sans-serif}.tz-card small{opacity:.8;font-size:13px}.tz-card.vacio .tz-i{filter:grayscale(.85) brightness(.7);opacity:.7}",
   ".tz-btn{background:linear-gradient(180deg,#FBBF24,#F59E0B);color:#3B1A00;border:0;border-radius:99px;padding:10px 18px;font:800 15px 'DM Sans',system-ui,sans-serif;cursor:pointer;min-height:44px;box-shadow:0 4px 0 #B45309}.tz-btn:disabled{background:#4B3A8F;color:#A99BD8;box-shadow:none;cursor:default}.tz-btn.sec{background:rgba(255,255,255,.14);color:#fff;box-shadow:none}.tz-btn.ver{background:linear-gradient(180deg,#34D399,#10B981);color:#032;box-shadow:0 4px 0 #047857}",
   ".tz-h{font:800 17px 'Space Grotesk',Arial,sans-serif;margin:18px 0 8px;display:block!important;color:#fff}.tz-ayuda{background:rgba(20,8,70,.5);border-radius:16px;padding:12px 14px;font-size:14px;line-height:1.5;opacity:.92;margin-top:14px}",
   ".tz-lg{display:flex;align-items:center;gap:12px;background:rgba(20,8,70,.62);border:1px solid rgba(255,255,255,.13);border-radius:18px;padding:12px;margin-bottom:10px}.tz-lg .tz-i.ln{filter:grayscale(1);opacity:.5}.tz-lg.ok .tz-i.ln{filter:none;opacity:1}.tz-lg.ok{border-color:#FBBF24;box-shadow:0 0 14px rgba(251,191,36,.25)}",
   ".tz-lg div{flex:1;min-width:0}.tz-lg b{display:block;font:800 15px 'Space Grotesk',Arial,sans-serif}.tz-lg small{display:block;opacity:.82;font-size:13px}.tz-bar{height:8px;border-radius:99px;background:rgba(255,255,255,.14);margin:6px 0 4px;overflow:hidden}.tz-bar i{display:block;height:100%;background:linear-gradient(90deg,#A78BFA,#F472B6);border-radius:99px}.tz-prem-r{font-size:12.5px;opacity:.95;display:flex;gap:8px;align-items:center;flex-wrap:wrap}",
   ".tz-prev{height:96px;display:flex;align-items:center;justify-content:center}.tz-prev .arena{width:130px;height:80px;border-radius:12px;background-size:cover;background-position:center;border:2px solid rgba(255,255,255,.25)}",
   ".tz-pr{display:flex;align-items:center;gap:4px;font:800 15px 'Space Grotesk',Arial,sans-serif}",
   ".tz-rk{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(20,8,70,.55);margin-bottom:6px}.tz-rk.yo{outline:2px solid #FBBF24}.tz-rk .ps{width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center;font:800 14px Arial,sans-serif}.tz-rk .ps.p1{background:#FBBF24;color:#3B1A00}.tz-rk .ps.p2{background:#CBD5E1;color:#1E293B}.tz-rk .ps.p3{background:#D98A4E;color:#2B1200}.tz-rk b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tz-rk span.v{font:800 15px 'Space Grotesk',Arial,sans-serif}",
   ".tz-sub{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.tz-sub button{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#D8C8FF;border-radius:99px;padding:8px 14px;font:700 14px 'DM Sans',system-ui,sans-serif;cursor:pointer;min-height:40px}.tz-sub button.on{background:#7C3AED;color:#fff}",
   ".tz-msg{text-align:center;opacity:.85;padding:18px 8px}",
   /* apertura de cofre */
   ".tz-open{position:fixed;inset:0;z-index:9700;background:radial-gradient(circle at 50% 40%,rgba(88,28,135,.96),rgba(12,4,40,.98));display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;color:#fff;text-align:center;padding:20px}",
   ".tz-stage{position:relative;width:230px;height:200px;display:flex;align-items:center;justify-content:center}.tz-stage:before{content:'';position:absolute;inset:-30px;border-radius:50%;background:radial-gradient(circle,var(--gl,#FBBF24) 0%,transparent 65%);opacity:.0;transition:opacity .4s}.tz-stage.abierto:before{opacity:.55}",
   ".tz-rec{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;max-width:360px;min-height:60px}.tz-rec>div{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);border-radius:16px;padding:8px 14px;display:flex;align-items:center;gap:8px;font:800 20px 'Space Grotesk',Arial,sans-serif}",
   ".tz-item{display:flex;flex-direction:column;align-items:center;gap:4px;font:700 15px 'DM Sans',sans-serif!important}.tz-open h3{margin:0;font:800 22px 'Space Grotesk',Arial,sans-serif;display:block!important;color:#fff}",
   ".tz-fly{position:absolute;left:50%;top:45%;pointer-events:none}",
   /* avisos de logro */
   ".tz-toasts{position:fixed;top:10px;left:0;right:0;z-index:9800;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}.tz-toast{display:flex;align-items:center;gap:12px;background:linear-gradient(90deg,#4C1D95,#7C3AED);border:2px solid #FBBF24;color:#fff;border-radius:18px;padding:10px 16px;max-width:92vw;box-shadow:0 8px 28px rgba(0,0,0,.45)}.tz-toast small{display:block;opacity:.9;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#FDE68A}.tz-toast b{display:block;font:800 16px 'Space Grotesk',Arial,sans-serif}",
   /* premio al terminar */
   ".tz-prem{background:rgba(20,8,70,.65);border:1px solid rgba(251,191,36,.45);border-radius:20px;padding:12px;margin:12px 0;text-align:center}.tz-prem h3{margin:0 0 8px;font:800 16px 'Space Grotesk',Arial,sans-serif;display:block!important;color:#FDE68A}.tz-prem .fila{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;align-items:center;font:800 18px 'Space Grotesk',Arial,sans-serif}.tz-prem .fila>span{display:inline-flex;align-items:center;gap:5px;background:rgba(255,255,255,.1);border-radius:99px;padding:4px 12px 4px 6px}.tz-prem p{margin:8px 0 0;font-size:13.5px;opacity:.88}",
   /* cosmético del lobby */
   ".tz-fl{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:none}.tz-fl .tz-marco{pointer-events:none}",
   ".tz-r10{border-color:#60A5FA!important}.tz-r15{border-color:#C084FC!important;box-shadow:0 0 14px rgba(192,132,252,.35)}.tz-r20{border-color:#FBBF24!important;box-shadow:0 0 18px rgba(251,191,36,.45)}.tz-etq{font:800 11px 'DM Sans',sans-serif;letter-spacing:.06em;text-transform:uppercase;border-radius:99px;padding:2px 9px;background:rgba(255,255,255,.12)}.tz-r15 .tz-etq{background:#7C3AED}.tz-r20 .tz-etq{background:#F59E0B;color:#3B1A00}.tz-r10 .tz-etq{background:#2563EB}",
   ".tz-prevsk{height:130px;display:flex;align-items:flex-end;justify-content:center}",
   ".tz-rk[data-perfil]{cursor:pointer}.tz-rk[data-perfil]:hover{background:rgba(124,58,237,.35)}",
   ".tz-perf{position:fixed;inset:0;z-index:9650;background:rgba(8,3,30,.92);display:flex;align-items:center;justify-content:center;padding:14px;overflow-y:auto}.tz-pc{width:min(420px,100%);border-radius:24px;overflow:hidden;background:#1A0B4A;border:1px solid rgba(255,255,255,.2);color:#fff;text-align:center}.tz-pb{height:260px;background-size:cover;background-position:center;display:flex;align-items:flex-end;justify-content:center;position:relative}.tz-pb:after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 50%,#1A0B4A)}.tz-pb>*{position:relative;z-index:1}",
   ".tz-pn{display:flex;align-items:center;justify-content:center;gap:8px;margin:6px 0 2px;font:800 22px 'Space Grotesk',Arial,sans-serif}.tz-pg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:10px 14px}.tz-pg div{background:rgba(255,255,255,.08);border-radius:14px;padding:8px 4px}.tz-pg b{display:block;font:800 20px 'Space Grotesk',Arial,sans-serif}.tz-pg small{opacity:.8;font-size:12px}",
   ".bt-mas.tz-sk{aspect-ratio:2/3;width:min(40vw,190px);place-items:end center}.bt-mas.tz-sk .tz-skin{width:100%;height:100%;filter:drop-shadow(0 12px 18px rgba(0,0,0,.5));background-size:400% 200%;background-repeat:no-repeat;position:relative}",
   ".bt-mundo[data-arena=\"p1\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-p1.jpg),linear-gradient(160deg,#1A0B4A,#2A1370 55%,#190A45);background-size:cover;background-position:center}.bt-mundo[data-arena=\"p2\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-p2.jpg),linear-gradient(160deg,#1A0B4A,#2A1370 55%,#190A45);background-size:cover;background-position:center}.bt-mundo[data-arena=\"p3\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-p3.jpg),linear-gradient(160deg,#1A0B4A,#2A1370 55%,#190A45);background-size:cover;background-position:center}.bt-mundo[data-arena=\"p4\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-p4.jpg),linear-gradient(160deg,#1A0B4A,#2A1370 55%,#190A45);background-size:cover;background-position:center}",
   ".bt-mundo[data-arena=\"p5\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-p5.jpg),linear-gradient(160deg,#1A0B4A,#2A1370 55%,#190A45);background-size:cover;background-position:center}.bt-mundo[data-arena=\"p6\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-p6.jpg),linear-gradient(160deg,#1A0B4A,#2A1370 55%,#190A45);background-size:cover;background-position:center}.bt-mundo[data-arena=\"p7\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-p7.jpg),linear-gradient(160deg,#1A0B4A,#2A1370 55%,#190A45);background-size:cover;background-position:center}.bt-mundo[data-arena=\"p8\"]{background-image:linear-gradient(rgba(14,5,48,.30),rgba(14,5,48,.62)),url(arena-p8.jpg),linear-gradient(160deg,#1A0B4A,#2A1370 55%,#190A45);background-size:cover;background-position:center}",
   "@media (max-width:520px){#bt-troph .tz-insig{display:none}}@media (max-width:430px){.bt-bar .bt-beta{display:none}.tz-chips{gap:6px;padding:3px 8px 3px 6px;font-size:13px}.tz-chips .tz-i{transform:scale(.85)}}",
   ".bt-me{position:relative}.tz-marco{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none}.tz-insig{margin-left:4px}",
   "@media (prefers-reduced-motion:no-preference){.tz-shake{animation:tzSh .9s ease-in-out}.tz-pop{animation:tzPop .5s cubic-bezier(.2,1.6,.4,1) both}.tz-toast{animation:tzIn .45s cubic-bezier(.2,1.4,.4,1) both}.tz-fly{animation:tzFly 1.1s ease-out forwards}.tz-bounce{animation:tzBn 1.6s ease-in-out infinite}.tz-lg.nuevo{animation:tzGl 1.4s ease-in-out 2}",
   "@keyframes tzSh{0%,100%{transform:rotate(0)}10%{transform:rotate(-7deg) scale(1.05)}20%{transform:rotate(7deg) scale(1.05)}30%{transform:rotate(-9deg) scale(1.08)}40%{transform:rotate(9deg) scale(1.08)}50%{transform:rotate(-6deg)}60%{transform:rotate(6deg)}80%{transform:rotate(-3deg)}}@keyframes tzPop{0%{transform:scale(.2);opacity:0}100%{transform:scale(1);opacity:1}}@keyframes tzIn{0%{transform:translateY(-60px);opacity:0}100%{transform:none;opacity:1}}@keyframes tzFly{0%{transform:translate(-50%,-50%) scale(.4);opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) rotate(var(--rt)) scale(1);opacity:0}}@keyframes tzBn{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}@keyframes tzGl{0%,100%{box-shadow:0 0 0 rgba(251,191,36,0)}50%{box-shadow:0 0 22px rgba(251,191,36,.8)}}}"
  ].join("");
  document.head.appendChild(s);
 }

 /* ---------- estado ---------- */
 function mezclaBolsa(b) { if (!b || !S) return; S.monedas = b.monedas; S.gemas = b.gemas; S.cofres = b.cofres; pintaChips(); }
 function totalCofres() { var n = 0; if (S && S.cofres) ORDEN.forEach(function (t) { n += (S.cofres[t] | 0); }); return n; }
 function chipsHTML() {
  css();
  var m = S ? S.monedas : 0, g = S ? S.gemas : 0, c = totalCofres();
  return '<button type="button" class="tz-chips" id="bt-tz" aria-label="Tesoro: ' + m + ' monedas, ' + g + ' gemas, ' + c + ' cofres"><span>' + ico("moneda", 22) + '<b id="tz-m">' + m + '</b></span><span>' + ico("gema_amatista", 22) + '<b id="tz-g">' + g + '</b></span>' + (c ? '<em id="tz-c">' + c + '</em>' : '<em id="tz-c" hidden></em>') + '</button>';
 }
 function pintaChips() {
  var m = el("tz-m"), g = el("tz-g"), c = el("tz-c");
  if (m && S) m.textContent = S.monedas; if (g && S) g.textContent = S.gemas;
  if (c) { var n = totalCofres(); c.textContent = n; c.hidden = !n; }
  var cr = el("tz-bolsa-m"); if (cr && S) cr.textContent = S.monedas; var cg = el("tz-bolsa-g"); if (cg && S) cg.textContent = S.gemas;
 }
 function llaveCola() { return "evoTzCola:" + (usr() || ""); }
 function guardaCola() { try { localStorage.setItem(llaveCola(), JSON.stringify(cola.slice(-20))); } catch (_) {} }
 function cargaCola() { try { cola = JSON.parse(localStorage.getItem(llaveCola()) || "[]") || []; } catch (_) { cola = []; } }
 function vaciaCola() {
  var u = usr(), r = R(); if (!u || !r || !r.tesoroEvento || !cola.length) return Promise.resolve();
  var it = cola[0];
  return r.tesoroEvento(u, it.tipo, it.clave, it.datos).then(function (d) {
   if (!d) return; cola.shift(); guardaCola();
   if (d.ok) { mezclaBolsa(d.bolsa); if (d.logros && d.logros.length) avisaLogros(d.logros); }
   return vaciaCola();
  }).catch(function () {});
 }
 function refrescar() {
  var u = usr(), r = R(); if (!u || !r || !r.tesoroEstado) return Promise.resolve(null);
  cargaCola();
  return vaciaCola().then(function () { return r.tesoroEstado(u); }).then(function (d) {
   if (d && d.ok) { S = d; pintaChips(); decorar(); if (d.logros_nuevos && d.logros_nuevos.length) avisaLogros(d.logros_nuevos); }
   return S;
  }).catch(function () { return S; });
 }

 /* ---------- eventos (los resultados de batallas) ---------- */
 function evento(tipo, clave, datos, intento) {
  var u = usr(), r = R(); intento = intento || 0;
  if (!u || !r || !r.tesoroEvento) return Promise.resolve(null);
  return r.tesoroEvento(u, tipo, clave, datos || {}).then(function (d) {
   if (!d) { /* sin internet: se guarda y se manda después */
    cargaCola(); cola.push({ tipo: tipo, clave: String(clave), datos: datos || {} }); guardaCola(); return null;
   }
   if (d.error === "no_terminada" && intento < 5) return new Promise(function (ok) { setTimeout(function () { ok(evento(tipo, clave, datos, intento + 1)); }, 2500); });
   if (!d.ok) return null;
   if (!S) S = { monedas: 0, gemas: 0, cofres: {}, equipado: {}, inventario: [] };
   mezclaBolsa(d.bolsa);
   if (d.logros && d.logros.length) avisaLogros(d.logros);
   return d;
  }).catch(function () { return null; });
 }
 function premioHTML(d) {
  if (!d) return "";
  css();
  var p = d.premio || {}, cofs = p.cofres || [];
  if (d.dup) return "";
  if (d.limite) return '<div class="tz-prem"><h3>🎁 Recompensas de práctica</h3><p>Hoy ya llegaste al tope de premios por práctica. Juega duelos en vivo o clases para ganar más.</p></div>';
  var f = "";
  if (p.monedas) f += '<span>' + ico("moneda", 30) + '+' + p.monedas + '</span>';
  if (p.gemas) f += '<span>' + ico("gema_amatista", 30) + '+' + p.gemas + '</span>';
  cofs.forEach(function (t) { f += '<span>' + ico((COF[t] || COF.bronce).c, 36) + '</span>'; });
  var pie = cofs.length ? '<p>¡Ganaste ' + (cofs.length > 1 ? "cofres" : "un " + nombreCofre(cofs[0]).toLowerCase()) + '!</p><button type="button" class="tz-btn" data-tz-abrir="cofres" style="margin-top:8px">Abrir ahora</button>' : '';
  return '<div class="tz-prem"><h3>🎁 Recompensas</h3><div class="fila">' + f + '</div>' + pie + '</div>';
 }

 /* ---------- avisos de logro ---------- */
 function avisaLogros(lista) {
  css();
  var cont = el("tz-toasts");
  if (!cont) { cont = document.createElement("div"); cont.id = "tz-toasts"; cont.className = "tz-toasts"; cont.setAttribute("role", "status"); cont.setAttribute("aria-live", "polite"); document.body.appendChild(cont); }
  (lista || []).forEach(function (l, k) {
   setTimeout(function () {
    var d = document.createElement("div"); d.className = "tz-toast";
    var rec = []; if (l.m) rec.push("+" + l.m + " 🪙"); if (l.g) rec.push("+" + l.g + " 💎"); if (l.c) rec.push("🎁 " + nombreCofre(l.c));
    d.innerHTML = ico(l.ico || "copa_oro", 46) + '<div><small>Logro desbloqueado</small><b>' + esc(l.nombre) + '</b><span style="font-size:13px;opacity:.9">' + rec.join(" · ") + '</span></div>';
    cont.appendChild(d); tono([660, 880, 1320], 0.18, 0.07);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 5200);
   }, k * 1400);
  });
  if (S && S.logros) { /* marcar como hechos en el estado local */
   (lista || []).forEach(function (l) { S.logros.forEach(function (x) { if (x.id === l.id) { x.hecho = true; x.val = Math.max(x.val || 0, x.meta); } }); });
  }
 }

 /* ---------- decorar el lobby con lo que el alumno equipó ---------- */
 function decorar() {
  var r = el("bt-root"); if (!r || !S) return;
  var eq = S.equipado || {};
  if (!r.getAttribute("data-arena0")) r.setAttribute("data-arena0", r.getAttribute("data-arena") || "8");
  var n = eq.fondo ? String(eq.fondo).replace("arena_", "") : "";
  r.setAttribute("data-arena", /^p?[1-8]$/.test(n) ? n : r.getAttribute("data-arena0"));
  var mas = r.querySelector(".bt-mas");
  if (mas) {
   if (!mas.getAttribute("data-orig") && !mas.getAttribute("data-skin")) mas.setAttribute("data-orig", mas.innerHTML);
   if (eq.skin && /^skin_[1-8]$/.test(eq.skin)) {
    var p = skinPos(eq.skin);
    mas.classList.add("tz-sk");
    mas.innerHTML = '<div class="tz-skin" role="img" aria-label="Tu skin" style="background-image:url(skins.webp);background-position:' + (p[0] / 3 * 100) + '% ' + (p[1] * 100) + '%"></div>';
    mas.setAttribute("data-skin", eq.skin);
   } else if (mas.getAttribute("data-skin")) { mas.classList.remove("tz-sk"); mas.removeAttribute("data-skin"); if (mas.getAttribute("data-orig")) mas.innerHTML = mas.getAttribute("data-orig"); }
  }
  var me = r.querySelector(".bt-me");
  if (me) {
   var vj = me.querySelector(".tz-marco"); if (vj) vj.parentNode.removeChild(vj);
   if (eq.marco && (IDX[eq.marco] || PRM.test(eq.marco))) { me.insertAdjacentHTML("beforeend", ico(eq.marco, 56, "tz-marco")); }
  }
  var tr = el("bt-troph");
  if (tr) { var vi = tr.querySelector(".tz-insig"); if (vi) vi.parentNode.removeChild(vi); if (eq.insignia && (IDX[eq.insignia] || PRM.test(eq.insignia))) tr.insertAdjacentHTML("beforeend", ico(eq.insignia, 24, "tz-insig")); }
 }
 /* bandera con el marco puesto (para listas y rankings) */
 function fl(pais, marco, d) {
  d = d || 34; var f = flag(pais, Math.round(d * 0.62)) || "🌍";
  var ok = marco && (IDX[marco] || PRM.test(marco));
  return '<span class="tz-fl" style="width:' + d + 'px;height:' + d + 'px">' + f + (ok ? ico(marco, Math.round(d * 1.3), "tz-marco") : "") + '</span>';
 }
 function insig(i, d) { return i && (IDX[i] || PRM.test(i)) ? ico(i, d || 22, "tz-insig") : ""; }
 /* cara del jugador / del rival según su skin; si no tiene, devuelve "" */
 function headMio(d) { var sk = S && S.equipado && S.equipado.skin; return sk && /^skin_[1-8]$/.test(sk) ? skinHead(sk, d) : ""; }
 function cuerpoMio(w) { css(); var sk = S && S.equipado && S.equipado.skin; return sk && /^skin_[1-8]$/.test(sk) ? skinHTML(sk, w) : ""; }
 function cuerpoDe(skin, w) { css(); return skin && /^skin_[1-8]$/.test(skin) ? skinHTML(skin, w) : ""; }
 function headDe(skin, d) { return skin && /^skin_[1-8]$/.test(skin) ? skinHead(skin, d) : ""; }

 /* ---------- panel del tesoro ---------- */
 function abrir(tab) {
  css();
  if (!usr()) { try { if (typeof toast === "function") toast("Entra con tu cuenta para ver tu tesoro"); } catch (_) {} return; }
  if (el("tz-ov")) cerrar();
  var ov = document.createElement("div"); ov.id = "tz-ov"; ov.className = "tz-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Tesoro");
  ov.innerHTML = '<div class="tz-wrap"><div class="tz-top"><h2>🎁 Tesoro</h2><button type="button" class="tz-x" id="tz-cerrar" aria-label="Cerrar">✕</button></div>' +
   '<div class="tz-bolsa"><div>' + ico("moneda", 30) + '<b id="tz-bolsa-m">' + (S ? S.monedas : 0) + '</b></div><div>' + ico("gema_amatista", 30) + '<b id="tz-bolsa-g">' + (S ? S.gemas : 0) + '</b></div></div>' +
   '<div class="tz-tabs" role="tablist"><button type="button" data-tab="cofres">🎁 Cofres</button><button type="button" data-tab="logros">🏅 Logros</button><button type="button" data-tab="tienda">🛍️ Tienda</button><button type="button" data-tab="rank">📊 Rankings</button></div>' +
   '<div id="tz-cuerpo"></div></div>';
  document.body.appendChild(ov); document.body.style.overflow = "hidden";
  ov.addEventListener("click", clicPanel);
  document.addEventListener("keydown", tecla);
  var x = el("tz-cerrar"); if (x) x.focus();
  ir(tab || ultimoTab);
  refrescar().then(function () { if (el("tz-ov")) ir(ultimoTab, true); });
 }
 function tecla(e) { if (e.key === "Escape") cerrar(); }
 function cerrar() {
  var ov = el("tz-ov"); if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  document.body.style.overflow = ""; document.removeEventListener("keydown", tecla); decorar();
 }
 function ir(tab, suave) {
  ultimoTab = tab;
  var ov = el("tz-ov"); if (!ov) return;
  [].forEach.call(ov.querySelectorAll(".tz-tabs button"), function (b) { var on = b.getAttribute("data-tab") === tab; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
  var c = el("tz-cuerpo"); if (!c) return;
  if (!S) { c.innerHTML = '<p class="tz-msg">Cargando tu tesoro…</p>'; return; }
  if (tab === "cofres") c.innerHTML = vCofres(); else if (tab === "logros") c.innerHTML = vLogros(); else if (tab === "tienda") c.innerHTML = vTienda(); else { c.innerHTML = vRank(); if (!suave) rank(rkTipo); else rank(rkTipo); }
  pintaChips();
 }
 function clicPanel(e) {
  var t = e.target;
  if (t.closest("#tz-cerrar")) { cerrar(); return; }
  var tb = t.closest("[data-tab]"); if (tb) { ir(tb.getAttribute("data-tab")); return; }
  var ab = t.closest("[data-abrir]"); if (ab && !ab.disabled) { abrirCofre(ab.getAttribute("data-abrir")); return; }
  var co = t.closest("[data-comprar]"); if (co && !co.disabled) { comprar(co.getAttribute("data-comprar")); return; }
  var eq = t.closest("[data-equipar]"); if (eq && !eq.disabled) { equipar(eq.getAttribute("data-slot"), eq.getAttribute("data-equipar")); return; }
  var rk = t.closest("[data-rk]"); if (rk) { rank(rk.getAttribute("data-rk")); return; }
  var tm = t.closest("[data-timod]"); if (tm) { tiMod = tm.getAttribute("data-timod"); ir("tienda", true); return; }
  var tt = t.closest("[data-titipo]"); if (tt) { tiTipo = tt.getAttribute("data-titipo"); ir("tienda", true); return; }
  var cj = t.closest("[data-canje]"); if (cj) { infoPremium(null); return; }
  var pm = t.closest("[data-prem]"); if (pm) { infoPremium(pm.getAttribute("data-prem")); return; }
  var pf = t.closest("[data-perfil]"); if (pf) { perfil(pf.getAttribute("data-perfil")); return; }
 }

 function vCofres() {
  var cof = S.cofres || {};
  var h = '<div class="tz-grid">' + ORDEN.map(function (t) {
   var n = cof[t] | 0, c = COF[t];
   return '<div class="tz-card' + (n ? "" : " vacio") + '"><div class="' + (n ? "tz-bounce" : "") + '">' + ico(c.c, 96) + '</div><b>' + c.n + '</b><small>Tienes ' + n + '</small><button type="button" class="tz-btn" data-abrir="' + t + '"' + (n ? "" : " disabled") + '>Abrir</button></div>';
  }).join("") + '</div>';
  h += '<div class="tz-ayuda"><b>¿Cómo consigo cofres?</b><br>🎮 Ganando batallas (cofre de bronce a veces).<br>⚔️ Ganando duelos en vivo (a veces de plata).<br>👥 Participando en clases: todos ganan uno. Si quedas en el podio es de plata, ¡y el primer lugar lo gana de oro!<br>🏅 Desbloqueando logros.<br>Dentro hay monedas, gemas y a veces objetos para tu perfil.</div>';
  return h;
 }
 function vLogros() {
  var L = (S.logros || []).slice(), hechos = L.filter(function (l) { return l.hecho; }).length;
  L.sort(function (a, b) { if (a.hecho !== b.hecho) return a.hecho ? 1 : -1; return (b.val / b.meta) - (a.val / a.meta); });
  return '<p style="margin:0 0 10px;font-weight:700">' + hechos + ' de ' + L.length + ' logros</p>' + L.map(function (l) {
   var pct = Math.min(100, Math.round(100 * (l.val || 0) / l.meta)), rec = [];
   if (l.m) rec.push(ico("moneda", 18) + " " + l.m); if (l.g) rec.push(ico("gema_amatista", 18) + " " + l.g); if (l.c) rec.push(ico((COF[l.c] || COF.bronce).c, 22));
   return '<div class="tz-lg' + (l.hecho ? " ok" : "") + '">' + ico(l.ico, 54, "ln") + '<div><b>' + esc(l.nombre) + (l.hecho ? " ✓" : "") + '</b><small>' + esc(l.txt) + '</small>' + (l.hecho ? '' : '<div class="tz-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + l.meta + '" aria-valuenow="' + Math.min(l.val || 0, l.meta) + '"><i style="width:' + pct + '%"></i></div><small>' + Math.min(l.val || 0, l.meta) + ' / ' + l.meta + '</small>') + '<div class="tz-prem-r">Premio: ' + rec.join(" ") + '</div></div></div>';
  }).join("");
 }
 function tiene(it) { return ((it.m | 0) === 0 && (it.g | 0) === 0 && !it.prem) || (S.inventario || []).indexOf(it.id) > -1; }
 function previo(it) {
  if (it.tipo === "fondo") return '<div class="tz-prev"><div class="arena" style="background-image:url(' + it.id.replace("arena_", "arena-") + '.jpg)"></div></div>';
  if (it.tipo === "skin") return '<div class="tz-prevsk">' + skinHTML(it.id, 84) + '</div>';
  return '<div class="tz-prev">' + ico(it.id, it.tipo === "marco" ? 92 : 84) + '</div>';
 }
 var tiMod = "normal", tiTipo = "skin";
 var RAR = { 10: "Raro", 15: "Épico", 20: "Legendario" };
 function vTienda() {
  var cat = S.catalogo || [], eq = S.equipado || {};
  var cab = '<div class="tz-sub" role="tablist"><button type="button" data-timod="normal" class="' + (tiMod === "normal" ? "on" : "") + '">🪙 Con monedas</button><button type="button" data-timod="prem" class="' + (tiMod === "prem" ? "on" : "") + '">⭐ Premium</button></div>';
  function tarjeta(it) {
   var slot = it.tipo, mio = tiene(it), puesto = eq[slot] === it.id, pr = [];
   if (it.prem) {
    var bt = mio ? (puesto ? '<button type="button" class="tz-btn sec" data-slot="' + slot + '" data-equipar="">Quitar</button>' : '<button type="button" class="tz-btn ver" data-slot="' + slot + '" data-equipar="' + it.id + '">Usar</button>') : '<button type="button" class="tz-btn" data-prem="' + it.id + '">Lo quiero</button>';
    return '<div class="tz-card tz-r' + it.mxn + '"><span class="tz-etq">' + (RAR[it.mxn] || "Premium") + '</span>' + previo(it) + '<b>' + esc(it.nombre) + '</b>' + (mio ? '<small>' + (puesto ? "✓ En uso" : "Es tuyo") + '</small>' : '<div class="tz-pr">$' + it.mxn + ' MXN</div>') + bt + '</div>';
   }
   if (it.m) pr.push(ico("moneda", 20) + it.m); if (it.g) pr.push(ico("gema_amatista", 20) + it.g);
   var b2 = !mio ? '<button type="button" class="tz-btn" data-comprar="' + it.id + '">Comprar</button>' : puesto ? '<button type="button" class="tz-btn sec" data-slot="' + slot + '" data-equipar="">Quitar</button>' : '<button type="button" class="tz-btn ver" data-slot="' + slot + '" data-equipar="' + it.id + '">Usar</button>';
   return '<div class="tz-card">' + previo(it) + '<b>' + esc(it.nombre) + '</b>' + (mio ? '<small>' + (puesto ? "✓ En uso" : "Es tuyo") + '</small>' : '<div class="tz-pr">' + pr.join(" ") + '</div>') + b2 + '</div>';
  }
  function grupo(tipo, tit, prem) { var l = cat.filter(function (i) { return i.tipo === tipo && !!i.prem === prem; }); return l.length ? '<h3 class="tz-h">' + tit + '</h3><div class="tz-grid">' + l.map(tarjeta).join("") + '</div>' : ""; }
  if (tiMod === "prem") {
   var ft = [["skin", "🐺 Skins"], ["marco", "🖼️ Marcos"], ["insignia", "🏆 Insignias"], ["fondo", "🌄 Arenas"]];
   return cab + '<p class="tz-msg" style="padding:0 0 6px">Objetos exclusivos para presumir. Todos los jugadores los ven en el ranking y en tu perfil. Solo cambian tu apariencia, no dan ventaja.</p><div style="padding:0 0 10px"><button type="button" class="tz-btn" data-canje="1">🎟️ Tengo un código</button></div><div class="tz-sub">' + ft.map(function (f) { return '<button type="button" data-titipo="' + f[0] + '" class="' + (tiTipo === f[0] ? "on" : "") + '">' + f[1] + '</button>'; }).join("") + '</div>' + grupo(tiTipo, ft.filter(function (f) { return f[0] === tiTipo; })[0][1], true);
  }
  return cab + '<p class="tz-msg" style="padding:0 0 4px">Estos objetos solo cambian cómo se ve tu perfil. No dan ventaja en las batallas.</p>' + grupo("marco", "🖼️ Marcos de perfil", false) + grupo("insignia", "🏆 Insignias", false) + grupo("fondo", "🌄 Fondos de arena", false);
 }
 function cajaCodigo(o, cerrarAlFin) {
  var u = usr(), r = R();
  var caja = document.createElement("div"); caja.style.cssText = "display:flex;flex-direction:column;gap:8px;align-items:center";
  caja.innerHTML = '<input id="tz-cj-i" placeholder="EVO-XXXX-XXXX" autocapitalize="characters" autocomplete="off" aria-label="Código de canje" style="width:min(260px,80vw);padding:12px;border-radius:12px;border:0;font:700 18px monospace;text-align:center;letter-spacing:1px"><button type="button" class="tz-btn" id="tz-cj-ok">🎟️ Canjear código</button><div id="tz-cj-m" role="status" style="min-height:22px;font-weight:700;max-width:300px;text-align:center"></div>';
  return { nodo: caja, ligar: function () {
   var inp = el("tz-cj-i"), b = el("tz-cj-ok"), m = el("tz-cj-m");
   b.onclick = function () {
    var c = inp.value.trim(); if (c.length < 8) { m.textContent = "Escribe el código completo"; return; }
    if (!u || !r || !r.tesoroCanjear) { m.textContent = "Inicia sesión para canjear"; return; }
    b.disabled = true; m.textContent = "Revisando…";
    r.tesoroCanjear(u, c).then(function (d) {
     b.disabled = false;
     if (!d) { m.textContent = "Sin conexión. Inténtalo de nuevo."; return; }
     if (!d.ok) { m.textContent = ({ codigo_invalido: "Ese código no existe. Revísalo y vuelve a escribirlo.", codigo_usado: "Ese código ya se usó.", demasiados_intentos: "Demasiados intentos. Espera unos minutos.", sin_sesion: "Vuelve a iniciar sesión" })[d.error] || "No se pudo canjear"; return; }
     tono([784, 1175, 1568], 0.16, 0.07);
     try { if (window.EvoJuice && EvoJuice.confetti) EvoJuice.confetti(); } catch (_) {}
     m.textContent = "🎉 ¡Listo! Ya es tuyo: " + d.objeto;
     S.inventario = (S.inventario || []).filter(function (x) { return x !== d.item; }).concat([d.item]);
     setTimeout(function () { if (o && o.parentNode) o.parentNode.removeChild(o); ir("tienda", true); }, 1600);
    });
   };
   inp.onkeydown = function (e) { if (e.key === "Enter") b.onclick(); };
  } };
 }
 function pagarPremium(it, o) {
  var u = usr(), r = R(), m = el("tz-pg-m"), btn = el("tz-pg-ok");
  if (!u || !r || !r.premiumPagar) { m.textContent = "Inicia sesión para comprar."; return; }
  if (!el("tz-pg-adulto").checked) { m.textContent = "Marca la casilla: un adulto debe autorizar la compra."; return; }
  btn.disabled = true; m.textContent = "Abriendo el pago seguro…";
  r.premiumPagar(u, it.id).then(function (d) {
   btn.disabled = false;
   if (d && d.ok && d.url) { m.textContent = "Te llevamos a Stripe…"; window.location.href = d.url; return; }
   var e = d && d.error;
   m.textContent = e === "tope_mensual" ? "Llegaste al límite de compras de este mes ($" + (d.tope || 300) + " MXN). Pide a tu escuela que lo revise." : e === "ya_lo_tienes" ? "Ya lo tienes 🎉" : e === "sin_sesion" ? "Vuelve a iniciar sesión." : e === "datos" ? "Vuelve a iniciar sesión e inténtalo otra vez." : /^http_/.test(e || "") ? "El pago no está instalado en el servidor (error " + e.slice(5) + "). Avisa al administrador." : e === "sin_stripe" ? "El pago todavía no está activado. Avisa a tu escuela." : !d ? "Sin conexión. Inténtalo de nuevo." : "No se pudo abrir el pago. Inténtalo en un momento.";
  });
 }
 function infoPremium(id) {
  var it = id ? (S.catalogo || []).filter(function (c) { return c.id === id; })[0] : null; if (id && !it) return;
  var o = document.createElement("div"); o.className = "tz-open"; o.id = "tz-prem-info"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  var tiene = it && (S.inventario || []).indexOf(it.id) >= 0;
  var txt;
  if (it && !tiene) {
   txt = '<h3>' + esc(it.nombre) + '</h3><div>' + previo(it) + '</div><div class="tz-rec"><div>$' + it.mxn + ' MXN</div></div><p style="max-width:320px;line-height:1.5;margin:0">Pago seguro con Stripe (tarjeta). Se activa solo, en cuanto se confirma el pago. Es un objeto de apariencia: no da ventaja en las batallas.</p>' +
    '<label style="display:flex;gap:10px;align-items:flex-start;max-width:320px;text-align:left;font-size:14px;line-height:1.4"><input type="checkbox" id="tz-pg-adulto" style="width:22px;height:22px;flex:none;margin-top:2px"><span>Soy mayor de edad, o un adulto (mamá, papá o tutor) autoriza esta compra.</span></label>' +
    '<button type="button" class="tz-btn" id="tz-pg-ok">💳 Comprar por $' + it.mxn + ' MXN</button><div id="tz-pg-m" role="status" style="min-height:22px;font-weight:700;max-width:300px;text-align:center"></div>' +
    '<details style="max-width:320px;opacity:.9"><summary style="cursor:pointer;font-weight:700">¿Tienes un código de tu escuela?</summary><div id="tz-cj-box" style="padding-top:10px"></div></details>';
  } else if (it) {
   txt = '<h3>' + esc(it.nombre) + '</h3><div>' + previo(it) + '</div><p style="margin:0">Ya es tuyo ✅</p><div id="tz-cj-box"></div>';
  } else {
   txt = '<h3>🎟️ Tengo un código</h3><p style="max-width:320px;line-height:1.5;margin:0">Escribe el código que te dieron en tu escuela.</p><div id="tz-cj-box"></div>';
  }
  o.innerHTML = txt + '<button type="button" class="tz-btn sec" id="tz-prem-ok">Cerrar</button>';
  document.body.appendChild(o);
  var cc = cajaCodigo(o); el("tz-cj-box").appendChild(cc.nodo); cc.ligar();
  if (it && !tiene) { el("tz-pg-ok").onclick = function () { pagarPremium(it, o); }; }
  el("tz-prem-ok").onclick = function () { o.parentNode.removeChild(o); };
 }
 /* Al volver de Stripe (?premium=ok): esperar a que el aviso active el objeto */
 function regresoDePago() {
  var q; try { q = new URLSearchParams(location.search); } catch (_) { return; }
  var est = q.get("premium"); if (!est) return;
  var item = q.get("item") || "";
  try { history.replaceState(null, "", location.pathname + (location.hash || "")); } catch (_) {}
  if (est !== "ok") { setTimeout(function () { aviso("Pago cancelado. No se cobró nada."); }, 1500); return; }
  var n = 0;
  (function intento() {
   n++;
   if (!usr()) { if (n < 40) setTimeout(intento, 1500); return; }
   if (n === 1) aviso("💳 Pago recibido. Activando tu objeto…");
   refrescar().then(function (d) {
    var ya = d && (d.inventario || []).indexOf(item) >= 0;
    if (ya) {
     var it = (d.catalogo || []).filter(function (c) { return c.id === item; })[0];
     tono([784, 1175, 1568], 0.16, 0.07);
     try { if (window.EvoJuice && EvoJuice.confetti) EvoJuice.confetti(); } catch (_) {}
     aviso("🎉 ¡Listo! " + (it ? it.nombre : "Tu objeto") + " ya es tuyo");
     return;
    }
    if (n < 12) setTimeout(intento, 2500); else aviso("Tu pago está en proceso. Tu objeto aparecerá en unos minutos.");
   });
  })();
 }
 setTimeout(regresoDePago, 1200);
 var MSG = { faltan_monedas: "Te faltan monedas 🪙", faltan_gemas: "Te faltan gemas 💎", ya_lo_tienes: "Ya lo tienes", no_lo_tienes: "Todavía no lo tienes", premium: "Ese objeto es premium", sin_cofre: "No tienes de ese cofre", sin_sesion: "Vuelve a iniciar sesión" };
 function aviso(t) { try { if (typeof toast === "function") { toast(t); return; } } catch (_) {} avisaLogros([{ nombre: t, ico: "moneda", m: 0, g: 0 }]); }
 function comprar(id) {
  var u = usr(), r = R(); if (!u || !r) return;
  r.tesoroComprar(u, id).then(function (d) {
   if (!d) { aviso("Sin conexión. Inténtalo de nuevo."); return; }
   if (!d.ok) { aviso(MSG[d.error] || "No se pudo comprar"); return; }
   S.inventario = d.inventario; mezclaBolsa(d.bolsa); tono([784, 1175], 0.14, 0.07);
   if (d.logros && d.logros.length) avisaLogros(d.logros);
   ir("tienda", true);
  });
 }
 function equipar(slot, id) {
  var u = usr(), r = R(); if (!u || !r) return;
  r.tesoroEquipar(u, slot, id).then(function (d) {
   if (!d || !d.ok) { aviso(d && MSG[d.error] || "No se pudo cambiar"); return; }
   S.equipado = d.equipado || {}; ir("tienda", true); decorar();
  });
 }

 /* ---------- rankings ---------- */
 var rkTipo = "semana";
 function vRank() {
  var op = [["semana", "Esta semana"], ["mes", "Temporada"], ["pais", "Mi país"], ["trofeos", "Trofeos"], ["clase", "Mis clases"]];
  return '<div class="tz-sub" role="tablist">' + op.map(function (o) { return '<button type="button" data-rk="' + o[0] + '" class="' + (o[0] === rkTipo ? "on" : "") + '">' + o[1] + '</button>'; }).join("") + '</div><div id="tz-rk"><p class="tz-msg">Cargando…</p></div>';
 }
 function filas(top, lbl) {
  if (!top || !top.length) return '<p class="tz-msg">Todavía no hay datos. ¡Juega una batalla y aparece aquí!</p>';
  return top.map(function (t) { return '<div class="tz-rk' + (t.es_yo ? " yo" : "") + '" data-perfil="' + esc(t.apodo) + '" role="button" tabindex="0"><span class="ps p' + t.pos + '">' + t.pos + '</span>' + fl(t.pais, t.marco, 34) + '<b>' + esc(t.apodo) + ' ' + insig(t.insignia, 22) + '</b><span class="v">' + t.v + ' ' + lbl + '</span></div>'; }).join("");
 }
 function rank(tipo) {
  rkTipo = tipo;
  var u = usr(), r = R(), box = el("tz-rk"); if (!box) return;
  [].forEach.call(document.querySelectorAll("#tz-ov [data-rk]"), function (b) { b.classList.toggle("on", b.getAttribute("data-rk") === tipo); });
  box.innerHTML = '<p class="tz-msg">Cargando…</p>';
  var p;
  if (tipo === "trofeos") p = r.batallaTop(u, 10).then(function (d) { if (!d) return null; return { top: (d.top || []).map(function (t) { return { pos: t.pos, apodo: t.apodo, pais: t.pais, es_yo: t.es_yo, v: t.trofeos, marco: t.marco, insignia: t.insignia }; }), lbl: "🏆", yo: null }; });
  else p = r.tesoroRanking(u, tipo, 10).then(function (d) {
   if (!d || !d.ok) return null;
   if (tipo === "clase") return { clases: d.clases || [] };
   return { top: (d.top || []).map(function (t) { return { pos: t.pos, apodo: t.apodo, pais: t.pais, es_yo: t.es_yo, v: t.pts, marco: t.marco, insignia: t.insignia }; }), lbl: "pts", yo: d.yo, pais: d.pais };
  });
  p.then(function (d) {
   var b = el("tz-rk"); if (!b || rkTipo !== tipo) return;
   if (!d) { b.innerHTML = '<p class="tz-msg">No se pudo conectar. Revisa tu internet.</p>'; return; }
   if (tipo === "clase") {
    b.innerHTML = d.clases.length ? d.clases.map(function (c) { return '<div class="tz-rk"><span class="ps p' + c.pos + '">' + c.pos + '</span><b>' + esc(c.titulo) + '<br><small style="opacity:.75;font-weight:400">' + esc(c.fecha) + ' · lugar ' + c.pos + ' de ' + c.de + '</small></b><span class="v">' + c.puntos + ' pts</span></div>'; }).join("") : '<p class="tz-msg">Aún no has participado en una clase terminada.</p>';
    return;
   }
   var nota = tipo === "semana" ? "Puntos: ganas 3 por victoria y 1 por participar. Se reinicia cada semana." : tipo === "mes" ? "Temporada del mes. Se reinicia cada mes." : tipo === "pais" ? (d.pais ? "Los mejores de " + esc(d.pais) + " por trofeos." : "Agrega tu país en tu perfil para ver este ranking.") : "Los mejores del mundo por trofeos.";
   var yo = d.yo && d.yo.pos ? '<p class="tz-msg" style="padding:6px 0">Tu lugar: <b>#' + d.yo.pos + '</b></p>' : "";
   b.innerHTML = '<p class="tz-msg" style="padding:0 0 8px;text-align:left;font-size:13.5px">' + nota + '</p>' + yo + filas(d.top, d.lbl);
  }).catch(function () { var b = el("tz-rk"); if (b) b.innerHTML = '<p class="tz-msg">No se pudo conectar.</p>'; });
 }

 /* ---------- abrir un cofre con animación ---------- */
 var abriendo = false;
 function abrirCofre(tipo) {
  if (abriendo) return; abriendo = true;
  var u = usr(), r = R(), c = COF[tipo]; if (!u || !r || !c) { abriendo = false; return; }
  r.tesoroAbrir(u, tipo).then(function (d) {
   if (!d || !d.ok) { abriendo = false; aviso(d && MSG[d.error] || "No se pudo abrir. Revisa tu internet."); return; }
   mezclaBolsa(d.bolsa); animar(tipo, d);
  }).catch(function () { abriendo = false; });
 }
 function itemHTML(it) {
  if (!it) return "";
  var pv = it.tipo === "fondo" ? '<div class="tz-prev" style="height:auto"><div class="arena" style="background-image:url(' + it.id.replace("arena_", "arena-") + '.jpg);width:120px;height:72px"></div></div>' : ico(it.id, 72);
  return '<div class="tz-item tz-pop">' + pv + '<span>' + esc(it.nombre) + '</span>' + (it.dup ? '<small style="opacity:.85">Ya lo tenías: +' + it.conv + ' 🪙</small>' : '<small style="color:#FDE68A">¡Nuevo para tu perfil!</small>') + '</div>';
 }
 function animar(tipo, d) {
  var c = COF[tipo], quieto = menos();
  var o = document.createElement("div"); o.className = "tz-open"; o.id = "tz-open"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Abriendo " + c.n);
  o.innerHTML = '<h3>' + c.n + '</h3><div class="tz-stage" id="tz-stage" style="--gl:' + c.col + '"><span id="tz-chest">' + ico(c.c, 180, quieto ? "" : "tz-shake") + '</span></div><div class="tz-rec" id="tz-rec" aria-live="polite"></div><button type="button" class="tz-btn" id="tz-ok" hidden>¡Genial!</button>';
  document.body.appendChild(o);
  tono([262, 330, 392], 0.2, 0.06);
  function revela() {
   var st = el("tz-stage"), ch = el("tz-chest"); if (!st || !ch) return;
   st.classList.add("abierto"); ch.innerHTML = ico(c.l, 190, quieto ? "" : "tz-pop");
   tono([523, 659, 784, 1047], 0.2, 0.08);
   if (!quieto) {
    for (var k = 0; k < 16; k++) {
     var f = document.createElement("span"); f.className = "tz-fly";
     var a = Math.random() * Math.PI * 2, dist = 90 + Math.random() * 110;
     f.style.cssText = "--dx:" + Math.round(Math.cos(a) * dist) + "px;--dy:" + Math.round(Math.sin(a) * dist - 40) + "px;--rt:" + Math.round(Math.random() * 540 - 270) + "deg";
     f.innerHTML = ico(k % 4 === 0 && d.gemas ? ["gema_amatista", "gema_zafiro", "gema_rosa", "gema_aqua"][k % 4] : "moneda", 28);
     st.appendChild(f);
    }
    try { if (window.EvoJuice && (tipo === "oro" || tipo === "leyenda")) EvoJuice.confetti(); } catch (_) {}
   }
   var rec = el("tz-rec");
   rec.innerHTML = '<div class="tz-pop">' + ico("moneda", 36) + '+' + d.monedas + '</div>' + (d.gemas ? '<div class="tz-pop">' + ico("gema_amatista", 36) + '+' + d.gemas + '</div>' : '') + itemHTML(d.item);
   var ok = el("tz-ok"); ok.hidden = false; ok.focus();
   ok.onclick = function () { if (o.parentNode) o.parentNode.removeChild(o); abriendo = false; if (d.logros && d.logros.length) avisaLogros(d.logros); if (d.item && !d.item.dup && S) { S.inventario = (S.inventario || []).concat([d.item.id]); } if (el("tz-ov")) refrescar().then(function () { ir(ultimoTab, true); }); };
  }
  setTimeout(revela, quieto ? 250 : 1250);
 }

 /* ---------- perfil público (vitrina) ---------- */
 function perfil(apodo) {
  var u = usr(), r = R(); if (!u || !r || !r.tesoroPerfil || !apodo) return;
  css();
  r.tesoroPerfil(u, apodo).then(function (d) {
   if (!d || !d.ok) { aviso("No se pudo abrir el perfil"); return; }
   var eq = d.equipado || {}, fondo = eq.fondo && /^arena_p?[1-8]$/.test(eq.fondo) ? eq.fondo.replace("arena_", "arena-") + ".jpg" : "arena-8.jpg";
   var skin = eq.skin && /^skin_[1-8]$/.test(eq.skin) ? skinHTML(eq.skin, 150) : '<img src="assets/mascot/evo_success.png" alt="" style="height:230px;width:auto">';
   var o = document.createElement("div"); o.className = "tz-perf"; o.id = "tz-perfil"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Perfil de " + d.apodo);
   o.innerHTML = '<div class="tz-pc"><div class="tz-pb" style="background-image:url(' + fondo + ')">' + skin + '</div>' +
    '<div class="tz-pn">' + fl(d.pais, eq.marco, 46) + '<span>' + esc(d.apodo) + '</span>' + insig(eq.insignia, 30) + '</div>' +
    '<div style="display:flex;justify-content:center;align-items:center;gap:6px;opacity:.9;font-size:14px">' + ico("rango_" + d.rango, 28) + ' Rango ' + ["Bronce", "Plata", "Oro", "Platino", "Diamante", "Maestro", "Leyenda"][Math.max(0, Math.min(6, d.rango - 1))] + '</div>' +
    '<div class="tz-pg"><div><b>' + (d.trofeos || 0) + '</b><small>🏆 Trofeos</small></div><div><b>' + (d.gan || 0) + '</b><small>⭐ Victorias</small></div><div><b>' + (d.jug || 0) + '</b><small>⚔️ Batallas</small></div><div><b>' + (d.logros || 0) + '</b><small>🏅 Logros</small></div><div><b>' + (d.objetos || 0) + '</b><small>🎁 Objetos</small></div><div><b>' + (d.premium || 0) + '</b><small>⭐ Premium</small></div></div>' +
    '<div style="padding:4px 14px 16px"><button type="button" class="tz-btn" id="tz-perf-x">Cerrar</button></div></div>';
   document.body.appendChild(o); var x = el("tz-perf-x"); x.focus();
   function cierra() { if (o.parentNode) o.parentNode.removeChild(o); }
   x.onclick = cierra; o.addEventListener("click", function (e) { if (e.target === o) cierra(); });
  });
 }
 /* ---------- el admin entrega un objeto premium (venta en caja o regalo) ---------- */
 var PRODS = [["skin_1", "LEVO astronauta ($15)"], ["skin_2", "LEVO campeón dorado ($20)"], ["skin_3", "LEVO DJ neón ($15)"], ["skin_4", "LEVO rey legendario ($20)"], ["skin_5", "LEVA astronauta ($15)"], ["skin_6", "LEVA campeona dorada ($20)"], ["skin_7", "LEVA DJ neón ($15)"], ["skin_8", "LEVA reina legendaria ($20)"],
  ["marco_p1", "Marco: Cristal de hielo ($10)"], ["marco_p2", "Marco: Roca de lava ($10)"], ["marco_p3", "Marco: Engranajes dorados ($10)"], ["marco_p4", "Marco: Flor de sakura ($10)"], ["marco_p5", "Marco: Piedra galáctica ($15)"], ["marco_p6", "Marco: Relámpago ($15)"], ["marco_p7", "Marco: Plumas blancas ($15)"], ["marco_p8", "Marco: Circuito neón ($15)"], ["marco_p9", "Marco: Dragón dorado ($20)"], ["marco_p10", "Marco: Fénix de fuego ($20)"], ["marco_p11", "Marco: Corona de diamantes ($20)"], ["marco_p12", "Marco: Prisma arcoíris ($20)"],
  ["ins_p1", "Insignia: Libro mágico ($10)"], ["ins_p2", "Insignia: Pluma dorada ($10)"], ["ins_p3", "Insignia: Globo terráqueo ($10)"], ["ins_p4", "Insignia: Birrete de honor ($10)"], ["ins_p5", "Insignia: Espada en llamas ($15)"], ["ins_p6", "Insignia: Rayo alado ($10)"], ["ins_p7", "Insignia: Estrella fugaz ($10)"], ["ins_p8", "Insignia: Cohete ($10)"], ["ins_p9", "Insignia: Bola de cristal ($10)"], ["ins_p10", "Insignia: Copa de cristal ($10)"], ["ins_p11", "Insignia: Fénix ($15)"], ["ins_p12", "Insignia: Corona de diamante rosa ($15)"],
  ["arena_p1", "Arena: Valle volcánico ($15)"], ["arena_p2", "Arena: Metrópolis neón ($15)"], ["arena_p3", "Arena: Mirador espacial ($15)"], ["arena_p4", "Arena: Claro de luna ($15)"], ["arena_p5", "Arena: Castillo de hielo ($20)"], ["arena_p6", "Arena: Oasis egipcio ($15)"], ["arena_p7", "Arena: Reino celestial ($20)"], ["arena_p8", "Arena: Ciudad submarina ($20)"]];
 function adminRegalar() {
  css();
  var pw = ""; try { pw = sessionStorage.getItem("evo-admin-pw") || ""; } catch (_) {}
  var r = R(); if (!pw || !r || !r.tesoroRegalar) { aviso("Entra como administrador para usar esto"); return; }
  var o = document.createElement("div"); o.className = "tz-open"; o.id = "tz-regalo"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  o.innerHTML = '<h3>⭐ Dar objeto premium</h3><p style="max-width:340px;margin:0;opacity:.9;font-size:14px">Cuando el alumno pague en caja: elige el objeto y toca <b>Crear código</b> (no necesitas su usuario). Dale el código y él lo escribe en la tienda. O escribe su usuario y toca <b>Entregar</b> para activarlo directo.</p>' +
   '<input id="tz-r-u" placeholder="Usuario del alumno" autocapitalize="none" autocomplete="off" style="width:min(320px,90vw);padding:12px;border-radius:12px;border:0;font-size:16px">' +
   '<select id="tz-r-i" style="width:min(320px,90vw);padding:12px;border-radius:12px;border:0;font-size:16px">' + PRODS.map(function (p) { return '<option value="' + p[0] + '">' + esc(p[1]) + '</option>'; }).join("") + '</select>' +
   '<div id="tz-r-m" role="status" style="min-height:22px;font-weight:700"></div><div style="display:flex;gap:10px"><button type="button" class="tz-btn" id="tz-r-ok">Entregar</button><button type="button" class="tz-btn" id="tz-r-cod">🎟️ Crear código</button><button type="button" class="tz-btn sec" id="tz-r-x">Cerrar</button></div>';
  document.body.appendChild(o); el("tz-r-u").focus();
  el("tz-r-x").onclick = function () { o.parentNode.removeChild(o); };
  el("tz-r-cod").onclick = function () {
   var it = el("tz-r-i").value, m = el("tz-r-m"); m.textContent = "Creando…";
   if (!r.tesoroCodigoCrear) { m.textContent = "❌ Falta actualizar"; return; }
   r.tesoroCodigoCrear(pw, it, 1).then(function (d) {
    if (d && d.ok && d.codigos && d.codigos[0]) { m.innerHTML = '✅ ' + esc(d.objeto) + '<br><span style="font:800 24px monospace;letter-spacing:1px;user-select:all">' + esc(d.codigos[0]) + '</span><br><small>Dáselo al alumno (úsalo una sola vez)</small>'; }
    else m.textContent = d && d.error === "no_autorizado" ? "❌ Contraseña de admin incorrecta" : "❌ No se pudo. Revisa tu internet";
   });
  };
  el("tz-r-ok").onclick = function () {
   var us = el("tz-r-u").value.trim(), it = el("tz-r-i").value, m = el("tz-r-m"); if (!us) { m.textContent = "Escribe el usuario"; return; }
   m.textContent = "Entregando…";
   r.tesoroRegalar(pw, us, it).then(function (d) {
    m.textContent = d && d.ok ? "✅ Listo: " + d.objeto + " para " + d.usuario : (d && d.error === "no_existe_alumno" ? "❌ Ese usuario no existe" : d && d.error === "no_autorizado" ? "❌ Contraseña de admin incorrecta" : "❌ No se pudo. Revisa tu internet");
   });
  };
 }

 /* abrir desde cualquier botón con data-tz-abrir (por ejemplo en la pantalla de resultados) */
 document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest("[data-tz-abrir]");
  if (b) { e.preventDefault(); abrir(b.getAttribute("data-tz-abrir") || "cofres"); }
 });

 window.EvoTesoro = { perfil: perfil, adminRegalar: adminRegalar, fl: fl, insig: insig, headMio: headMio, headDe: headDe, cuerpoMio: cuerpoMio, cuerpoDe: cuerpoDe, ico: ico, abrir: abrir, cerrar: cerrar, evento: evento, refrescar: refrescar, chipsHTML: chipsHTML, decorar: decorar, premioHTML: premioHTML, avisaLogros: avisaLogros, estado: function () { return S; } };
 /* al iniciar: pedir el estado en cuanto haya sesión */
 setTimeout(function () { if (usr()) refrescar(); }, 2500);
})();
