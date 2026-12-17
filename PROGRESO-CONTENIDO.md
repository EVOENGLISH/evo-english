
## Actualización 81 — Batallas con palabras simples (sin banderas)
- Se quitó el modo Banderas. Las batallas (en vivo y contra LEVO/LEVA) usan solo palabras sueltas según el nivel del alumno (A1 desde el vocabulario de la app; A2, B1, B2, C1 con listas propias; mezcla un poco del nivel anterior).
- Cada pregunta: palabra en inglés → significado en español, o al revés, con 4 opciones. Sin oraciones largas.
- sw.js → evo-english-v125.

## Actualización 82 — Batallas en un "mundo" aparte (interfaz morada de videojuego)
- Al tocar Batalla relámpago se abre una pantalla completa morada: menú lateral (compu) o menú inferior (celular), mascota del alumno (LEVO/LEVA) con animación, "¿Listo para jugar?", botón JUGAR AHORA, estadísticas (trofeos, victorias, batallas) y clasificación real.
- Rango: usa el rango EVO que ya existe (Bronce…Leyenda, con divisiones y barra de progreso) sin cambiarlo.
- Las pantallas de batalla y resultados se ven dentro del mismo mundo. Se quitó el modo de banderas; preguntas de palabras simples por nivel.
- sw.js → evo-english-v126.

## Actualización 83 — Espadas completas y arenas por rango
- Ícono de espadas cruzadas completo (menú y botón JUGAR AHORA).
- Cada rango EVO (Bronce…Leyenda = 1…7) tiene su fondo de arena: archivos sueltos `arena-1.jpg` … `arena-7.jpg` en la raíz del repo. Si el archivo no existe se ve el degradado morado de siempre. Se usa en el lobby y durante la batalla.
- sw.js → evo-english-v127.

## Actualización 84 — Arenas puestas
- 8 arenas en JPG (1600x900, ≤300 KB): arena-1 Bronce (aldea), 2 Plata (plaza), 3 Oro (biblioteca), 4 Platino (puerto), 5 Diamante (cueva de cristal), 6 Maestro (observatorio), 7 Leyenda (templo en las nubes), 8 Patio de la academia (se usa si aún no hay rango).
- sw.js → evo-english-v128.

## Actualización 85 — Fase 2 de batallas (4 pantallas)
- Sala VS animada: los dos avatares entran de lados, rango y trofeos, "VS" con golpe, cuenta 3-2-1-¡YA!.
- Batalla activa: marcador que "salta" al acertar, destello verde al acertar y sacudida al fallar.
- Resultados: Victoria/Derrota/Empate, podio con corona, correctas/incorrectas, tiempo promedio, mejor racha, XP, trofeos, aviso si subes de rango y lista "Para repasar" con las palabras falladas primero. Botones Revancha y Volver al lobby.
- Todo respeta movimiento reducido. Sin cambios en base de datos. sw.js → evo-english-v129.

## Actualización 86 — Fase 5: EVO Classroom Battle (batalla de clase en vivo)
- Base de datos (migración `evo_clase_en_vivo`): tablas evo_salas, evo_sala_jugadores, evo_sala_respuestas (RLS activo, solo por funciones) y funciones sala_crear_a / sala_control_a / sala_estado_a (maestro, con contraseña de admin) y sala_unirse_s / sala_estado_s / sala_responder_s (alumno, con su sesión).
- El SERVIDOR manda: reloj de cada pregunta (12 s + 4 s de revelado), puntos (100 + rapidez + racha), respuestas duplicadas o tardías ignoradas, respuesta correcta oculta hasta el revelado, pausa y reanudar. Probado con rollback.
- Maestro: botón "⚔️ Batalla de clase" en el Panel de Control → nivel, número de preguntas, tiempo → código de 5 letras + enlace → ver quién entra → iniciar/pausar/finalizar → podio, tabla completa, estadísticas y lo que más costó.
- Alumno: Batalla → "👥 Entrar a una clase" (o enlace #/clase/CODIGO). Si se corta el internet, se reconecta solo. XP: +10 por participar, +25 si queda en el podio (una vez por sala).
- Archivos nuevos/cambiados: clase.js (nuevo), batalla.js, supabaseRepo.js, panelAdmin.js, index.html, sw.js (v130).

## Actualización 87 — Maestros pueden crear batallas de clase
- Migración `evo_clase_maestros`: alumnos.es_maestro, evo_salas.creador, funciones soy_maestro_s, sala_crear_m, sala_control_m, sala_estado_m (cada maestro solo controla SUS salas) y sala_maestros_a / sala_maestro_poner_a (el admin activa o quita maestros). Probado con rollback.
- Admin: Batalla de clase → botón "👩‍🏫 Maestros" para activar/quitar. Maestro: entra con su cuenta, en Batalla aparece "Soy maestro: crear clase".
- sw.js → v131.

## Actualización 88 — Nueva clase: cualquiera crea su clase con sus temas
- Botón "Nueva clase" (antes "Entrar a una clase") → menú: Crear una clase / Entrar con un código.
- Cualquier cuenta puede crear SU clase (ya no hace falta ser maestro; el admin también puede). Cada cuenta solo controla sus salas y al crear una nueva se cierra la anterior.
- Creador de clase: nombre, temas (categorías de vocabulario A1 y listas por nivel A2–C1), palabras propias ("inglés = español"), duelos de 5 a 25, dirección (mezclado / inglés→español / español→inglés), tiempo (8/12/20 s), "no repetir palabras de mis clases anteriores" y lista de clases anteriores para repetir con palabras nuevas.
- Migración `evo_clase_para_todos` (columna titulo, sin permiso de maestro, cierre automático de la sala anterior). Probada con rollback. sw.js → v132.

## Actualización 89 — Fase 4: Tesoro (monedas, gemas, cofres, logros, tienda, rankings)
- Nuevo `tesoro.js` + `tesoro.webp` (37 imágenes en una sola hoja de sprites, recortadas de las hojas del usuario). sw.js v133.
- Supabase (migración `evo_tesoro_fase4_base`): tablas `evo_tesoro`, `evo_tesoro_evt`; RPC `tesoro_estado_s`, `tesoro_evento_s`, `tesoro_abrir_s`, `tesoro_comprar_s`, `tesoro_equipar_s`, `tesoro_ranking_s`. Todo se calcula en el servidor.
- Reglas (modo generoso): práctica vs bot = 15 monedas ganando / 5 perdiendo, tope 20 partidas y 3 cofres al día; duelo en vivo = 40 (+15 perfecto) ganando, el servidor verifica la batalla; clase = todos ganan cofre de bronce, podio (mín. 3 alumnos) plata, 1.º oro; 30 logros con premio; cofres bronce/plata/oro/leyenda; objetos repetidos se convierten en monedas.
- Tienda 100% cosmética (marcos, insignias, fondos de arena). No cambia XP, rangos ni puntuación.
- Rankings: semana, temporada (mes), país, trofeos mundial, mis clases. Solo apodos, nunca usuarios.
- Si no hay internet al terminar una batalla, el premio queda en cola y se reclama después.

## Actualización 90 — Objetos premium y vitrina pública
- Nuevos archivos: `tesoro-premium.webp` (12 insignias + 12 marcos), `skins.webp` (8 skins de LEVO y LEVA), `arena-p1..p8.jpg` (8 arenas premium). sw.js sigue en v133 con los 2 atlas precargados (las arenas premium se cargan solo si alguien las usa).
- Supabase (migración `evo_tesoro_premium_y_vitrina`): catálogo con 48 objetos premium (`prem`, `mxn` = 10/15/20 pesos). No se compran con monedas ni salen de cofres; solo `tesoro_regalar_a(pw, usuario, item)` los entrega (venta en caja de la escuela). RPC nueva `tesoro_perfil_s` (perfil público: apodo, país, estadísticas y objetos equipados; nunca nombre real ni usuario). Rankings y rival de duelo traen marco, insignia y skin.
- Cliente: pestaña Tienda → ⭐ Premium (skins, marcos, insignias, arenas); toca a cualquiera en un ranking para ver su perfil; la skin equipada se ve en el lobby, sala VS y podio; arena premium equipada cambia el fondo del lobby. Panel admin: botón "⭐ Dar objeto premium".
- Cobro con tarjeta: pendiente (Stripe, Fase 1). Mientras tanto el admin entrega los objetos pagados en caja.

## Actualización 91 — Códigos de canje (premium sin Stripe)
- Tabla `evo_codigos`; RPC `tesoro_codigo_crear_a` (admin, crea 1–20 códigos EVO-XXXX-XXXX) y `tesoro_canjear_s` (alumno; máx. 5 intentos fallidos / 15 min; cada código se usa una sola vez).
- Tienda ⭐ Premium: botón "🎟️ Tengo un código" y campo de código dentro de cada objeto. Panel admin: botón "🎟️ Crear código" en "Dar objeto premium".

## Actualización 92 — Compra premium con Stripe
- `api/checkout-premium.js` (nuevo): valida sesión y precio en la base, crea pago único en MXN en Stripe Checkout. `api/stripe-webhook.js`: nueva rama para `metadata.tipo=premium` (checkout.session.completed pagado y async_payment_succeeded) → `sistema_premium_entregar` (idempotente, verifica monto contra el catálogo).
- Base: `evo_compras_premium`, `sistema_premium_preparar` (tope mensual $300 menores/sin edad, $1000 adultos), `sistema_premium_entregar` (solo service_role).
- Tienda: botón "Comprar por $X MXN" con casilla de autorización de adulto; regreso `?premium=ok` espera la activación. Los códigos de canje siguen como opción secundaria. Términos: apartado 4-bis.

## Actualización 93 — Fase 6: modos de batalla nuevos
- Selector de modo en el lobby: ⚔️ Clásico, 🏎️ Carrera (12 palabras, 6 s cada una, el tutor responde más rápido), 🔤 Ortografía (elige la palabra bien escrita; opciones con errores generados) y 💀 Último en pie (3 vidas, hasta 20 preguntas; gana quien llega a 10 aciertos).
- Los cuatro modos se juegan EN VIVO contra otro alumno (10 preguntas iguales para los dos; el servidor decide). Si nadie llega en 25 s, se juega contra el tutor. En 'Último en pie' el eliminado manda el resto como falladas. Migración: evo_batalla_modos_nuevos_en_vivo (modos 'carrera','orto','ultimo' permitidos). Premios y topes del Tesoro sin cambios.

## Actualización 94 — Modo COMBATE (principal)
- Nuevo modo 🥊 Combate (ahora el modo por defecto del lobby, en vivo y contra el tutor): arena con los dos personajes frente a frente (tu skin equipada de cuerpo completo o la mascota), barras de vida, proyectil ⚡/🔥 en cada acierto, súper ataque 💥 con racha de 3, daño flotante, golpe/temblor y vibración, 8 s por pregunta. La vida se calcula con los mismos puntos que valida el servidor (sin KO anticipado; gana quien tiene más puntos, igual que siempre). El rival en vivo ataca al llegar su marcador (consulta cada 1 s). Respeta "reducir movimiento".
- Migración: evo_batalla_modo_combate (modo 'combate' permitido). tesoro.js expone cuerpoMio/cuerpoDe.

## Actualización 95 — Aventuras: Escape mortal y Defensa del reino
- Archivo nuevo `reino.js` con dos videojuegos de canvas: **Escape mortal** (corredor con salto/deslizar, trampas, monedas, 3 puertas con respuestas en inglés, 3 vidas, meta 1500 m) y **Defensa del reino** (oleadas, hechizos con retos de inglés: Fuego/traducir, Rayo/ordenar, Hielo/completar, Sanar/oración, Meteoro/racha; tienda entre oleadas; jefes en oleada 5 y 10).
- Imágenes del usuario empaquetadas en `reino.webp` (un solo atlas: corredores LEVO/LEVA, obstáculos, fondos, suelos, castillo 3 estados, monstruos, jefes, efectos, íconos). Si no carga, los juegos se dibujan con código.
- Tarjetas "🎮 Aventuras" en el lobby de batalla (`batalla.js`). Récords y monedas por `juego_fin_s` (Supabase, ya aplicado). `sw.js` v140.

## Actualización 96 — LEVO corre con su propio video
- `levo_run.webp`: 50 cuadros de la animación de carrera de LEVO (video del usuario, sin marca de agua y sin fondo). Escape mortal la usa cuando la guía es LEVO y no hay skin premium; el salto usa un cuadro fijo de esa carrera. LEVA y el deslizamiento siguen con la hoja anterior. `sw.js` v141.
- (96b) `levo_jump.webp`: 16 cuadros del video de salto, con tamaño normalizado; el cuadro se elige según la velocidad vertical del brinco. En Escape mortal ya no se dibuja la skin premium (se ve quieta): todos corren con LEVO/LEVA animados hasta que haya video por skin. `sw.js` v142.

## Actualización 97 — LEVO y LEVA completos con video (Escape mortal)
- Tiras de cuadros (webp) hechas con los videos del usuario, sin fondo ni marca de agua: `levo_run`, `levo_jump`, `levo_slide`, `leva_run`, `leva_jump`, `leva_slide`. Escape mortal usa la tira de la guía elegida (LEVO o LEVA) para correr, saltar y deslizarse; el cuadro del salto y del deslizón sigue la física del juego. Si una tira no carga, se usan las imágenes de la hoja anterior. `sw.js` v143.

## Actualización 98 — LEVO y LEVA magos animados (Defensa del reino)
- `mago_levo.webp` y `mago_leva.webp`: tiras de cuadros hechas con los 16 videos del usuario (armadura dorada, de frente, sin fondo). Poses: esperar (bucle), cargar hechizo (mientras hay un reto abierto), lanzar (al acertar), herido (al fallar) y celebrar (victoria). Se usa la guía elegida; si no cargan, se dibuja la skin equipada como antes. `sw.js` v144.
- No se usaron: tomas extra de LEVA (6, 5, 4, 2) y las dos con humo (8, 9).


## Actualización 99 — Lobby de batalla con portadas
- Se quitaron los botones selectores de modo. Ahora cada modo es una tarjeta con portada y su propio botón «JUGAR AHORA» (busca rival en vivo) y «Practicar contra el robot».
- Clásico va primero y más grande (botón dorado); luego Combate, Contrarreloj (antes Carrera), Ortografía, Último en pie; al final las Aventuras (Escape mortal y Defensa del reino).
- Las portadas se cargan de `modo_<id>.webp` (sueltas en la raíz) (txt, combate, carrera, orto, ultimo, escape, defensa) — ya incluidas. Si falta la imagen se ve un degradado con emoji.
- sw.js v149. Un solo botón JUGAR AHORA arriba; al tocarlo se abre el panel con los modos (más chicos).

## Actualización 100 — Tiempo en la app para clases virtuales
- Nueva sección «⏱️ Tiempo en la app» en el panel del maestro: por alumno y por día, minutos conectado (app abierta y a la vista), minutos activo, primera y última hora (México), lecciones y preguntas; barra de meta (120 min por defecto, editable), selector de día y descarga CSV.
- BD: columnas seg_conectado/primera/ultima en evo_actividad_dia; funciones evo_latido_s y admin_tiempo_dia. telemetria.js manda el latido cada ~60 s. sw.js v150.

## Actualización 101 — En línea / Desconectado
- El panel muestra 🟢 En línea (latido en los últimos 100 s), 🔴 Desconectado (hace X min) o ⚪ No ha entrado por alumno, con contadores arriba; se actualiza solo cada 20 s. La app manda el latido cada 30 s. Precio mostrado en landing: $2,350/mes. sw.js v152.

## Actualización 102 — Vibración también en iPhone
- Nuevo `window.evoHaptic` (index.html): Android usa `navigator.vibrate`; iPhone (iOS 17.4+) usa el toque háptico de un interruptor invisible. final.js, juice.js, reino.js, batalla.js e index.html lo usan. sw v154.

## Actualización 103 — Varias llaves de Gemini para la voz
- api/voz.js acepta GEMINI_API_KEY, _2, _3, _4 (Vercel). Si una agota su cuota gratis, usa la siguiente.

## Actualización 104 — Voz guardada para todos (memoria compartida)
- Cubeta pública `voz` en Supabase Storage. api/voz.js: busca la frase guardada (hash sha1 de voz|texto); si no existe, la genera (ElevenLabs/Gemini con hasta 4 llaves/Groq) y la guarda. index.html: `vozGuardada()` la baja directo antes de pedirla al servidor. Cada frase gasta cuota una sola vez para todos los alumnos. sw v155.

## Actualización 105 — Voz más rápida y micrófono más preciso
- index.html: precarga de la voz de las bocinitas de la pantalla (partirVoz + observador); la voz ya está lista al tocar.
- api/escuchar.js: Whisper large-v3 (respaldo turbo) con "pista" del tema y último mensaje del tutor; conversar.js y EvoRec envían `hint`. sw v156.

## Actualización 106 — Micrófono de la clase con Whisper en todos los aparatos
- conversar.js: la clase en vivo usa Whisper (Groq) en iPhone, Android y PC, con la frase sugerida como pista; si Whisper falla o llega al límite, cae al micrófono del navegador. sw v157.

## Actualización 107 — Modo oscuro: letras y logo
- guias.js: los estilos del chip "Tu guía" se cargan desde el inicio (antes el lobo salía gigante en Habla si no se había abierto el selector de guía).
- tema.js: en modo oscuro, tarjetas/tutores/temas de Habla con fondo oscuro y letras claras; logo de la barra lateral con placa clara; burbuja del login legible. sw v158.

## Actualización 108 — Bocinita rápida
- say(t, r, rapido): en las bocinitas de lecciones y aventuras, si la voz buena no llega en ~2.5 s se habla de inmediato con la del aparato; la buena sigue preparándose y queda guardada para la próxima vez. sw v159.

## Actualización 109 — Levo en video y nueva pantalla de plática
- clips.js (nuevo): reproductor de clips (EvoClips). Elige el video corto de Levo según el estado de la plática: saludo (al entrar), escuchando (mientras el alumno habla), pensando (mientras responde), hablando (mientras suena su voz), celebra / ánimo (según si hubo error o avance), aburrido (si el alumno tarda ~26 s) y adiós/celebra (al terminar). En reposo, la foto "respira" y de vez en cuando hace un gesto. Todos los clips arrancan en la misma foto (clip-levo-poster.jpg) y se funden de vuelta a ella sin saltos. Con "reducir movimiento", ahorro de datos o si un clip falla, queda solo la foto: nunca se rompe.
- Clips (sueltos en la raíz): clip2-levo-saludo/escuchando/pensando/hablando/celebra/animo/aburrido/adios.mp4 + clip2-levo-poster.jpg (sin audio, sin marca de agua, ~0.5 MB c/u). Para sumar a Leva: subir clip2-leva-*.mp4 y su poster, y agregar el bloque "leva" en CAT de clips.js.
- conversar.js: tarjeta del personaje con video (16:9) + reloj de sesión de 5:00 (se puede terminar antes tocándolo); aro de color según estado (escucha azul, piensa ámbar, habla verde); burbujas con rebote; la burbuja que se está diciendo se ilumina; micrófono con "mantén presionado para hablar" (suelta = enviar, desliza ← = cancelar, desliza ↑ = dejar grabando; el toque corto sigue igual); pantalla de resumen al terminar (mensajes, palabras, racha o minutos, 1–3 estrellas guardadas en el aparato, "Seguir 5 minutos más").
- index.html: EvoRec.start devuelve también cancel() (cancelar sin gastar voz); se carga clips.js.
- vercel.json: los clips se guardan 3 días en el navegador. sw v160.
- Leva sigue con su animación anterior hasta que lleguen sus clips (ya tiene reloj, burbujas, micrófono de mantener y resumen).

## Actualización 110 — Clips de Levo sin saltos
- Causa de los saltos (medida en los archivos): los dos primeros cuadros de cada clip son la foto original y del tercero en adelante el generador "re-dibuja" al lobo (cambia tamaño y posición): un salto de un cuadro al inicio de TODOS los clips; además cada clip termina con el lobo un poco más cerca/lejos que como empezó.
- Clips reprocesados: se quitan esos 2 cuadros, el inicio y el final se funden con una foto única (clip2-levo-poster.jpg, el mismo cuadro para todos) con ajuste de escala y posición del torso, de modo que primer y último cuadro son idénticos a la foto. Los clips se repiten sin corte y entran/salen sin que se note.
- clips.js: ya no hay fundidos largos; al terminar un clip se vuelve a la foto al instante (son idénticas). Si se corta un clip a la mitad (por ejemplo al dejar de hablar) se funde en 0.3 s. Los clips pasaron a llamarse clip2-... para que los aparatos no se queden con los videos viejos guardados. sw v161.

## Actualización 111 — Levo en video continuo (sin foto fija)
- Nueva foto maestra de Levo (chamarra negra, guantes, líneas verdes finas). Los clips se generaron en modo "Fotograma clave" para que arranquen desde esa foto (el modo "Referencia" hacía que Levo se levantara y caminara).
- Se descartó hacer el reposo y el habla por código: la IA sí da movimiento natural si se parte de la foto en modo Fotograma clave. Se cortaron los guiños y el "humo" de las líneas verdes eligiendo tramos limpios de cada clip.
- 10 clips nuevos (clip3-levo-*): reposo (respirando, bucle ida y vuelta de 4 s), hablando y hablando2 (se encadenan para que no se note el bucle), escuchando, pensando, celebra, animo, esperando, rasca, distraido. Todos alineados a la misma escala/posición y con inicio y fin pegados a la postura del reposo.
- clips.js v3: ya NO hay foto fija: debajo corre siempre el video de reposo; los gestos se encienden encima con fundido de 0.14 s y se apagan al terminar (0.32 s si se corta a la mitad). La foto solo se ve mientras carga el primer video o con "reducir movimiento"/ahorro de datos. Saludo usa el clip celebra; adiós usa animo; aburrido usa distraido; en reposo, cada 8–15 s hace "esperando" o "rasca".
- Los clips viejos clip2-levo-* (otro diseño de Levo) ya no se usan. sw v162.
- Pendiente: clips de Leva (mismo método: foto maestra, modo Fotograma clave, 10 prompts adaptados).

## Actualización 112 — Arreglo de saltos en Levo (clips4)
- Bug mío: los videos subían su capa (z-index) con cada clip y terminaban tapando el título y los botones. Ahora quedan fijos por debajo de la interfaz.
- Los clips salían ~8 niveles más oscuros del lado izquierdo que el reposo y con los bordes estirados (por el ajuste de escala): al encenderse un gesto se veía un parpadeo de luz y los lados "saltaban". Ahora cada cuadro se iguala en color al reposo y los bordes/marca de agua se rellenan con el fondo del reposo.
- El habla casi no movía la boca: se eligieron las ventanas donde más se mueve la boca respecto a la cabeza. Ahora hablar = entrada (del reposo a postura de hablar) + bucle ida y vuelta sin pasar por la foto; la segunda versión (hablando2) entra directo en bucle.
- Se oculta el subtítulo "Habla de lo que quieras" cuando hay video (tapaba los ojos de Levo).
- Archivos renombrados clip4-levo-* (los clip3 ya no se usan). sw v163.

## Actualización 113 — Más precisión en los empalmes (clips5)
- Al final de cada gesto ahora se alinea también la CABEZA (además del torso) con la postura del reposo, así no se ve la cabeza "montada" (doble imagen) cuando el gesto se mueve de más.
- El clip de hablar anterior movía demasiado la cabeza y el cuerpo: se quitó. Mientras llega el nuevo, al hablar Levo sigue en reposo respirando con el aro verde.
- Archivos renombrados clip5-levo-* para que los celulares no usen los viejos guardados. sw v164.

## Actualización 114 — Clip de hablar nuevo (clip5-levo-hablando)
- Nuevo video de hablar (cabeza casi quieta, solo la boca): se cortaron los guiños, se igualó luz/bordes con el reposo, y se armó como ENTRADA (0.33 s, del reposo a hablar) + BUCLE ida y vuelta de ~5 s sin pasar por la postura de reposo. clips.js usa siempre hablando_in -> hablando mientras Levo habla y se desvanece a reposo al terminar. sw v166.
- Encuadre de pecho para arriba (zoom 1.2 desde arriba, solo código) aplicado a todos los clips.

## Actualización 115 — Sin "montajes": cambios solo en momentos seguros + 2.º clip de hablar + saludo
- Causa de los "montajes": al cambiar de estado (escuchar/pensar/hablar) a mitad de un gesto se mezclaban dos poses distintas. Ahora cada clip trae la lista de momentos (en segundos) en que Levo está en la postura de reposo (calculados contra el video de reposo). Si hay que cambiar a mitad de un gesto, el gesto se acelera (x2.4) hasta el siguiente momento seguro (máx. 1.8 s) y solo entonces se hace el cambio. Al empezar a hablar o dejar de hablar el cambio es inmediato (la cara es casi la misma).
- Si un gesto termina mientras ya cambió el estado (por ejemplo ya está escuchando), se aplica el estado pendiente al terminar.
- Dos versiones de hablar (clip5 hablando y clip6 hablando2, esta última del video de 3 s): se alternan en cada respuesta de Levo.
- Nuevo saludo (clip6-levo-saludo, video de 5 s con la mano): solo en práctica libre, al abrir la plática. En temas/lecciones guiadas ya no hay saludo en video. El adiós usa el gesto de ánimo. sw v167.

## Actualización 116 — Levo de lejos otra vez, saludo con la voz, fundidos suaves
- Se quitó el zoom/recorte: Levo vuelve a verse completo y de lejos como antes.
- Saludo de 5 s (clip6-levo-saludo): ya NO sale solo al abrir; se reproduce al tocar la bocinita del primer mensaje en práctica libre, a la vez que suena la voz. Durante esos 4 s no se cambia a "hablar" para que no se corte.
- Fundidos más largos (0.45 s) para que no se note ningún cambio. sw v168.

## Actualización 117 — Levo nuevo (fondo biblioteca blanca) con 4 videos
- Los 4 videos nuevos (reposo, hablar, escuchar, pensando) reemplazan TODOS los clips anteriores (clip5/clip6 ya no se usan). Fondo estático: medido, no se mueve; solo la cabeza se mueve unos píxeles.
- Se quitó la marca de agua y las esquinas redondeadas, se igualó el color y cada clip se hizo "ida y vuelta" (arranca y termina en la misma postura), así que repite sin salto.
- Cambios entre clips solo en momentos en que la cabeza está en la postura de reposo (lista medida por clip); fundidos de 0.45 s. El reposo se reinicia en la postura base mientras corre un gesto, así al volver coincide.
- El texto de Levo ya no aparece al recibirse: se muestra cuando su voz empieza (o a los 9 s si la voz falla). El primer mensaje de bienvenida sigue visible desde el inicio.
- Ya no hay saludo en video, ni celebra/ánimo/rasca (se quedaron en la foto anterior; hacen falta clips nuevos con el fondo blanco). sw v169.

## Actualización 118 — Ojos siempre abiertos, sin video de escuchar, regreso exacto al reposo
- El reposo original tenía partes con los ojos entrecerrados ("aburrido"). Se reemplazaron los ojos de TODOS los clips por los ojos abiertos de la foto base (seguidos con la cabeza) y se agregaron parpadeos cortos. Así ningún clip tiene una expresión distinta y no se nota el cambio.
- El reposo usa solo los primeros 3.5 s (antes de que la cabeza se acerque a la cámara), de ida y vuelta.
- Se quitó el clip de escuchar: al escuchar Levo se queda en reposo respirando.
- Bug corregido: el reposo seguía corriendo escondido mientras Levo hablaba y al volver caía en cualquier punto (a veces en la parte aburrida). Ahora se pausa en la postura base y se reanuda desde ahí al terminar de hablar.
- Archivos nuevos clip8-levo-*. sw v170.

## Actualización 119 — Parpadeo simétrico (sin guiño)
- El parpadeo anterior salía como guiño (un ojo cerrado y el otro a medias). Ahora el parpadeo usa un ojo cerrado real reflejado en el otro lado (simétrico), más corto (5 cuadros), con la máscara de ojos más ancha. Archivos clip9-levo-*. sw v171.

## Actualización 120 — Ojos naturales (sin ojos pegados)
- Los ojos que se pegaron encima (v10/v11) se veían montados y con miedo: el ojo quedaba desalineado con la cuenca. Se quitó ese método.
- El reposo ahora se arma con los tramos de los videos de CapCut donde los ojos YA están abiertos de forma natural (pensando 3.6–5.1 s y escuchando 3.8–5.1 s), de ida y vuelta, 5 s, que empieza y termina en la postura base. Parpadeo simétrico corto (2 por ciclo).
- Hablar: video original sin tocar los ojos. Pensando y escuchar ya no tienen clip propio: Levo sigue en reposo. Archivos clip10-levo-*. sw v172.

## Actualización 121 — Bucle del reposo sin salto
- Medido en la grabación del usuario: cada 5.0 s había un salto (cambio de imagen 7.0 contra un promedio de 0.7): el final del ciclo no coincidía con su inicio. Causa: al cerrar el bucle no había fundido entre el último y el primer cuadro (venían de clips distintos).
- Ahora el cierre del bucle se funde 10 cuadros (0.33 s); todos los empalmes internos también. Medido: salto del cierre 1.85 (promedio 1.08), sin picos.
- Se quitó el parpadeo sintético (se veía como ojos encimados). El reposo dura 4.2 s sin parpadeo; falta un video de reposo con parpadeos naturales (regenerar en CapCut). Archivos clip11-levo-*. sw v173.

## Actualización 122 — Videos nuevos con foto en inicio y final (reposo y hablar de 4 s)
- Los videos nuevos de CapCut (foto maestra en primer y último fotograma) sí cierran: la cabeza vuelve a su postura inicial (medido con ECC) y el fondo no se mueve.
- Reposo 3.7 s y hablar 3.7 s en bucle hacia adelante, cierre fundido 10 cuadros. Salto del cierre medido: reposo 0.52 (promedio 0.42, máx 0.89), hablar 0.40. Sin parpadeo ni ojos modificados.
- Se recortó marca de agua y esquinas, colores igualados. Salida de hablar a la postura de boca casi cerrada (espera máx. 1 s). Archivos clip12-levo-*. sw v174.

## Actualización 123 — Levo deja de mover la boca al terminar la voz
- Levo seguía hablando ~1.9 s después de terminar la voz (380 ms de espera de voz + hasta 1 s esperando postura segura + 0.5 s de fundido). Ahora: 180 ms + hasta 250 ms + fundido 0.35 s (≈0.8 s en el peor caso). sw v175.

## Actualización 124 — Interfaz de Levo: carga, posición, micrófono y puntitos
- Pantalla de carga desenfocada sobre el video: "Conectando con LEVO…" con tres puntitos; se quita (fundido) cuando el reposo ya está reproduciéndose (máx. 5 s).
- Levo baja ~40 px (1 cm): el video empieza 40 px más abajo con un fundido oscuro arriba, así las orejas cortadas por el borde del video se difuminan en vez de verse recortadas; el título y los botones quedan sobre esa franja.
- El temporizador se queda (moderación del uso de las API).
- Micrófono: botón con respiración suave en reposo; al grabar, anillo que pulsa, brillo que sigue el volumen real de la voz y fila de puntitos/barras que bailan con el nivel del micrófono (index.html: EvoRec.start ahora avisa onLevel). Sin medidor de nivel (reconocimiento del navegador) los puntitos bailan solos.
- "Levo está pensando…" con puntitos mejorados. Respeta reducir animaciones. sw v176.

## Actualización 125 — Leva con video (reposo y hablar)
- Leva usa el mismo método que Levo: 2 videos de 4 s con la foto maestra en primer y último fotograma. Se quitó marca de agua y esquinas, se igualó el color.
- Reposo de Leva: el video traía ~1.5 s con los ojos cerrados (se veía dormida). Se recortó el tramo cerrado y se empalmó cerrado→cerrado, así queda un parpadeo real y natural; ciclo de 2.9 s, respiración 1.25x más calmada. Cierre del bucle medido: 0.19 (promedio 0.47).
- Hablar de Leva: 3.7 s en bucle, cierre 0.44; sale a postura con boca casi cerrada (máx. 250 ms). Archivos clip13-leva-*. sw v177.

## Actualización 126 — Sin franja negra, recuadro más abajo, respiración calmada, interfaz renovada
- Se quitó la franja negra interna del video. Ahora TODO el recuadro del video baja ~38 px (más el área segura del teléfono) con las 4 esquinas redondeadas y sombra.
- Respiración: el torso de los videos subía ~10-12 px en cada inhalación (más que la cabeza, se veía "gelatina/montado"). Se estabilizó el torso un 65 %: movimiento pico 12 px → 4.5 px (medido). Aplicado a Levo y Leva (clip14-*).
- Interfaz: fondo con degradado verde suave, burbujas de Levo con borde verde y sombra, burbujas del alumno con degradado azul-violeta, entrada animada de mensajes, panel inferior flotante de cristal, micrófono de 96 px, botones de teclado e idioma redondos. sw v178.
