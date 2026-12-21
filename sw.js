/* ==========================================================================
   EVO ENGLISH — SERVICE WORKER
   Cachea el "app shell" (index.html, manifest, íconos) para que la app
   abra al instante desde la pantalla de inicio, incluso con conexión
   lenta o intermitente. No cachea nada del chat con LEVO AI (esas
   respuestas siempre deben ser en vivo).
   ========================================================================== */
"use strict";

/* Sube este número cuando cambie el contenido cacheado (index.html,
   íconos, manifest) para forzar a los dispositivos a bajar la versión
   nueva en el siguiente arranque. */
var CACHE_VERSION = "evo-english-v179";
var APP_SHELL = [
 "./",
 "./index.html",
 "./manifest.json",
 "./estiloMapa.css",
 "./mapaAventuras.js",
 "./estiloLogin.css",
 "./loginOnboarding.js",
 "./estiloAdmin.css",
 "./panelAdmin.js",
 "./levo-chat.js",
 "./victoria.js",
 "./batalla.js",
 "./clase.js",
  "./tesoro.js",
  "./reino.js",
  "./reino.webp",
  "./levo_run.webp",
  "./levo_jump.webp",
  "./levo_slide.webp",
  "./leva_run.webp",
  "./leva_jump.webp",
  "./leva_slide.webp",
  "./mago_levo.webp",
  "./mago_leva.webp",
  "./tesoro.webp",
  "./tesoro-premium.webp",
  "./skins.webp",
 "./guiadas.js",
 "./conversar.js",
 "./clips.js",
 "./racha-clips.js",
 "./guias.js",
 "./legal.js",
 "./juice.js",
 "./final.js",
  "./videos-evo.js",
 "./certificado.js", "./mundial.js", "./iconos.js", "./telemetria.js",
 "./pack-engine.js",
 "./pack-A1.js",
 "./pack-A2.js",
 "./pack-B1.js",
  "./pack-B2.js",
 "./pack-C1.js",
 "./fx-star.webp",
 "./fx-target.webp",
 "./fx-clock.webp",
 "./fx-flame-off.webp",
 "./fx-flame-on.webp",
 "./fx-bolt-off.webp",
 "./fx-bolt-on.webp",
 "./tema.js",
 "./accesibilidad.js",
 "./supabaseRepo.js",
 "./retosRepo.js",
 "./icons/icon-192.png",
 "./icons/icon-512.png",
 "./icons/icon-maskable-192.png",
 "./icons/icon-maskable-512.png",
 "./icons/apple-touch-icon.png",
 "./assets/mascot/evo_wolf_mentor.png",
 "./assets/mascot/evo_wolf_tech.png",
 "./assets/mascot/evo_welcome.png",
 "./assets/mascot/evo_thinking.png",
 "./assets/mascot/evo_success.png",
 "./assets/mascot/evo_error.png",
 "./assets/stories/little_bear_journey/scene_1.jpg",
 "./assets/stories/little_bear_journey/scene_2.jpg",
 "./assets/stories/little_bear_journey/scene_3.jpg",
 "./assets/stories/little_bear_journey/scene_4.jpg",
 "./assets/stories/little_bear_journey/scene_5.jpg",
 "./assets/stories/little_bear_journey/scene_6.jpg",
 "./assets/stories/concert_night/scene_1.jpg",
 "./assets/stories/concert_night/scene_2.jpg",
 "./assets/stories/concert_night/scene_3.jpg",
 "./assets/stories/concert_night/scene_4.jpg",
 "./assets/stories/concert_night/scene_5.jpg",
 "./assets/stories/story_temple.png",
 "./assets/stories/story_dino.png",
 "./assets/stories/story_minecraft.png",
 "./assets/stories/magic_forest/scene_1.png",
 "./assets/stories/magic_forest/scene_2.png",
 "./assets/stories/magic_forest/scene_3.png",
 "./assets/stories/magic_forest/scene_4.png",
 "./assets/stories/magic_forest/scene_5.png",
 "./assets/stories/mia_and_the_lost_cat/scene_1.png",
 "./assets/stories/mia_and_the_lost_cat/scene_2.png",
 "./assets/stories/mia_and_the_lost_cat/scene_3.png",
 "./assets/stories/mia_and_the_lost_cat/scene_4.png",
 "./assets/vocabulary/greetings/hello.png",
 "./assets/vocabulary/greetings/hi.png",
 "./assets/vocabulary/greetings/good_morning.png",
 "./assets/vocabulary/greetings/good_afternoon.png",
 "./assets/vocabulary/greetings/good_evening.png",
 "./assets/vocabulary/greetings/good_night.png",
 "./assets/vocabulary/greetings/good_bye.png",
 "./assets/vocabulary/greetings/see_you_later.png",
 "./assets/vocabulary/greetings/please.png",
 "./assets/vocabulary/greetings/thank_you.png",
 "./assets/vocabulary/greetings/youre_welcome.png",
 "./assets/vocabulary/greetings/excuse_me.png",
 "./assets/vocabulary/greetings/im_sorry.png",
 "./assets/vocabulary/greetings/nice_to_meet_you.png",
 "./assets/vocabulary/greetings/how_are_you.png",
 "./assets/vocabulary/greetings/take_care.png",
 "./assets/vocabulary/greetings/whats_your_name.png",
 "./assets/vocabulary/greetings/my_name_is.png",
 "./assets/vocabulary/greetings/where_are_you_from.png",
 "./assets/vocabulary/greetings/welcome.png",
 "./assets/vocabulary/greetings/congratulations.png",
 "./assets/vocabulary/greetings/have_a_nice_day.png",
 "./assets/platform-bg.jpg",
 "./assets/lecciones/first_contact_thumbnail.jpg"
];

/* --- Instalación: precachea el app shell --- */
self.addEventListener("install", function (ev) {
 ev.waitUntil(
  caches.open(CACHE_VERSION).then(function (cache) {
   /* cada archivo por separado: si uno falta (aún no subido), los demás se guardan igual */
   return Promise.all(APP_SHELL.map(function (u) { return cache.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); })
 );
});

/* --- Activación: borra cachés de versiones anteriores --- */
self.addEventListener("activate", function (ev) {
 ev.waitUntil(
  caches.keys().then(function (nombres) {
   return Promise.all(nombres.map(function (n) {
    if (n !== CACHE_VERSION) return caches.delete(n);
   }));
  }).then(function () { return self.clients.claim(); })
 );
});

/* --- Fetch: "network falling back to cache" para la app (para que
   siempre se sirva la versión más nueva cuando hay internet, pero
   la app siga abriendo sin conexión), y "cache first" para el resto
   de los recursos estáticos del mismo origen. --- */
self.addEventListener("fetch", function (ev) {
 var req = ev.request;
 if (req.method !== "GET") return;

 var url = new URL(req.url);
 if (url.origin !== self.location.origin) return; // fuentes externas: deja pasar (Google Fonts, etc.)
 if (/\.(mp4|webm)$/i.test(url.pathname)) return; // videos pesados: directo de la red (soporta adelantar/retroceder)

 var esNavegacion = req.mode === "navigate" ||
  (req.method === "GET" && req.headers.get("accept") && req.headers.get("accept").indexOf("text/html") !== -1);

 if (esNavegacion) {
  ev.respondWith(
   fetch(req).then(function (res) {
    // Cada página se guarda con SU propia dirección (antes todo se guardaba como
    // "index.html", y eso mezclaba la página principal con la app).
    if (res && res.status === 200) { var copia = res.clone(); caches.open(CACHE_VERSION).then(function (cache) { cache.put(req, copia); }); }
    return res;
   }).catch(function () {
    return caches.match(req).then(function (r) { return r || caches.match("./index.html"); });
   })
  );
  return;
 }

 ev.respondWith(
  caches.match(req).then(function (cached) {
   if (cached) return cached;
   return fetch(req).then(function (res) {
    if (res && res.status === 200) {
     var copia = res.clone();
     caches.open(CACHE_VERSION).then(function (cache) { cache.put(req, copia); });
    }
    return res;
   }).catch(function () { /* sin red y sin caché: deja que falle esa sub-petición */ });
  })
 );
});
