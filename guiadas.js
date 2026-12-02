/* ==========================================================================
   EVO ENGLISH — PRÁCTICA GUIADA (datos)
   Lecciones habladas paso a paso de A1 a C2, para hacer con LEVO o LEVA.
   Los objetivos se basan en los descriptores públicos del Marco Común Europeo
   (CEFR, Consejo de Europa). Todo el texto es original de EVO ENGLISH.
   Para agregar una lección: copia una línea G(...) y cámbiala. Nada más.
   ========================================================================== */
(function () {
 "use strict";
 var LISTA = [];
 function par(s) { var a = String(s).split("|"); return [a[0].trim(), (a[1] || "").trim()]; }
 // G(nivel, id, título, objetivo, saludo en inglés, saludo en español, frases["en|es"], pasos["en|es"])
 function G(lv, id, n, obj, open, es, fr, st) {
  LISTA.push({ id: lv.toLowerCase() + "-" + id, lv: lv, n: n, obj: obj, open: open, es: es, fr: fr.map(par), st: st.map(par) });
 }

 /* ------------------------------ A1 ------------------------------ */
 G("A1", "saludos", "Saludar y decir tu nombre", "Saludar, decir tu nombre y preguntar el de otra persona.",
  "Hi! I'm your tutor. What's your name?", "¡Hola! Soy tu tutor. ¿Cómo te llamas?",
  ["Hello, my name is…|Hola, me llamo…", "Nice to meet you.|Mucho gusto.", "What's your name?|¿Cómo te llamas?", "How are you? I'm fine, thanks.|¿Cómo estás? Bien, gracias."],
  ["Greet each other and ask the student's name.|Saludar y decir tu nombre", "Teach 'Nice to meet you' and make the student say it.|Decir 'Nice to meet you'", "Ask the student to ask YOUR name.|Preguntar el nombre del tutor", "Ask 'How are you?' and let the student answer.|Preguntar y responder cómo estás"]);
 G("A1", "origen", "¿De dónde eres?", "Decir de qué país y ciudad eres y preguntar lo mismo.",
  "Hello! I'm from the United States. Where are you from?", "¡Hola! Soy de Estados Unidos. ¿De dónde eres tú?",
  ["I'm from Mexico.|Soy de México.", "I live in…|Vivo en…", "Where are you from?|¿De dónde eres?", "It's a big city / a small town.|Es una ciudad grande / un pueblo."],
  ["Ask where the student is from.|Decir de dónde eres", "Ask where they live now.|Decir dónde vives", "Have the student ask you the same questions.|Hacer las mismas preguntas", "Describe their city with 'It's a…'.|Describir tu ciudad en una frase"]);
 G("A1", "familia", "Mi familia", "Decir quiénes forman tu familia y cuántos años tienen.",
  "Hi! Tell me about your family. Do you have brothers or sisters?", "¡Hola! Cuéntame de tu familia. ¿Tienes hermanos o hermanas?",
  ["I have two brothers.|Tengo dos hermanos.", "My mother is 45 years old.|Mi mamá tiene 45 años.", "This is my sister.|Ella es mi hermana.", "Do you have children?|¿Tienes hijos?"],
  ["Ask who is in the student's family.|Nombrar a tu familia", "Teach numbers for ages and have them say one age.|Decir una edad", "Ask 'How old is…?' about a family member.|Preguntar la edad de alguien", "Have the student ask you about YOUR family.|Preguntar por la familia del tutor"]);
 G("A1", "precios", "¿Cuánto cuesta?", "Preguntar precios y entender números hasta 100.",
  "Welcome to my shop! Can I help you?", "¡Bienvenido a mi tienda! ¿Te ayudo?",
  ["How much is this?|¿Cuánto cuesta esto?", "It's twelve dollars.|Cuesta doce dólares.", "That's too expensive.|Es muy caro.", "I'll take it.|Me lo llevo."],
  ["The student asks the price of an item.|Preguntar el precio", "Say a price and check the student understands the number.|Entender un precio", "The student says it's too expensive and bargains.|Decir que es caro", "The student decides to buy and pays.|Decidir y pagar"]);
 G("A1", "bebida", "Pedir algo de tomar", "Pedir una bebida y algo de comer de forma amable.",
  "Hi! Welcome to the café. What would you like?", "¡Hola! Bienvenido a la cafetería. ¿Qué te gustaría?",
  ["I'd like a coffee, please.|Quisiera un café, por favor.", "Can I have a sandwich?|¿Me da un sándwich?", "Nothing else, thanks.|Nada más, gracias.", "How much is it?|¿Cuánto es?"],
  ["Take the student's drink order.|Pedir una bebida", "Offer food and let them choose.|Pedir algo de comer", "Ask 'Anything else?' and let them answer.|Responder 'algo más'", "Ask for the bill and pay.|Pedir la cuenta"]);
 G("A1", "rutina", "Mi día", "Contar tu rutina diaria con frases cortas.",
  "Hello! What time do you wake up every day?", "¡Hola! ¿A qué hora te despiertas todos los días?",
  ["I wake up at six.|Me despierto a las seis.", "I go to work by bus.|Voy al trabajo en autobús.", "I eat lunch at two.|Como a las dos.", "I go to bed at eleven.|Me acuesto a las once."],
  ["Ask the morning routine with times.|Contar tu mañana", "Ask how they get to work or school.|Decir cómo te transportas", "Ask about lunch and dinner.|Hablar de comidas", "Ask what they do at night.|Contar tu noche"]);
 G("A1", "gustos", "Lo que me gusta", "Decir lo que te gusta y lo que no.",
  "Hi! I love pizza and music. What do you like?", "¡Hola! Me encantan la pizza y la música. ¿Qué te gusta a ti?",
  ["I like soccer.|Me gusta el fútbol.", "I don't like spiders.|No me gustan las arañas.", "Do you like music?|¿Te gusta la música?", "My favorite food is…|Mi comida favorita es…"],
  ["Ask what food they like.|Decir una comida que te gusta", "Ask for something they don't like.|Decir algo que no te gusta", "Ask about music or sports.|Hablar de música o deportes", "Have the student ask you the same.|Preguntar al tutor"]);
 G("A1", "direcciones", "¿Dónde está…?", "Preguntar dónde está un lugar y entender indicaciones simples.",
  "Excuse me! Are you lost? Can I help you?", "¡Disculpa! ¿Estás perdido? ¿Te ayudo?",
  ["Where is the bank?|¿Dónde está el banco?", "Turn left / turn right.|Gira a la izquierda / a la derecha.", "Go straight.|Sigue derecho.", "It's next to the park.|Está al lado del parque."],
  ["The student asks where a place is.|Preguntar dónde está un lugar", "Give simple directions with left, right, straight.|Entender izquierda, derecha, derecho", "The student repeats the directions back.|Repetir las indicaciones", "Switch roles: the student gives directions.|Dar indicaciones tú"]);

 /* ------------------------------ A2 ------------------------------ */
 G("A2", "fin", "Mi fin de semana", "Contar lo que hiciste el fin de semana en pasado simple.",
  "Hey! How was your weekend? What did you do?", "¡Hola! ¿Cómo estuvo tu fin de semana? ¿Qué hiciste?",
  ["I visited my grandparents.|Visité a mis abuelos.", "We watched a movie.|Vimos una película.", "I didn't go out.|No salí.", "It was really fun.|Estuvo muy divertido."],
  ["Ask about Saturday using past simple.|Contar el sábado", "Ask a follow-up: who, where, what.|Dar detalles", "Teach a negative sentence with 'didn't'.|Decir algo que no hiciste", "Ask for their opinion with 'It was…'.|Opinar: 'It was…'"]);
 G("A2", "persona", "Describir a una persona", "Describir cómo es y cómo luce una persona.",
  "Hi! Can you describe your best friend to me?", "¡Hola! ¿Puedes describirme a tu mejor amigo o amiga?",
  ["He is tall and has short hair.|Es alto y tiene el pelo corto.", "She's very friendly.|Es muy amable.", "She's wearing a red dress.|Lleva un vestido rojo.", "We like the same music.|Nos gusta la misma música."],
  ["Ask about looks: height, hair, age.|Describir cómo luce", "Ask about personality.|Describir su personalidad", "Ask what they usually wear.|Describir la ropa", "Ask why they are friends.|Explicar por qué son amigos"]);
 G("A2", "planes", "Planes para el futuro", "Hablar de planes con 'going to' y hacer invitaciones.",
  "Hi! What are you going to do this weekend?", "¡Hola! ¿Qué vas a hacer este fin de semana?",
  ["I'm going to visit my family.|Voy a visitar a mi familia.", "Would you like to come?|¿Te gustaría venir?", "Let's meet at six.|Quedemos a las seis.", "Sorry, I can't.|Lo siento, no puedo."],
  ["Ask about plans for this weekend.|Contar tus planes", "Invite the student to something.|Invitar a alguien", "The student accepts or politely declines.|Aceptar o rechazar", "Agree on time and place.|Acordar hora y lugar"]);
 G("A2", "ropa", "Comprar ropa", "Preguntar por tallas, colores y probarte ropa.",
  "Hello! Welcome to our clothing store. What are you looking for?", "¡Hola! Bienvenido a nuestra tienda de ropa. ¿Qué buscas?",
  ["Do you have this in a medium?|¿Lo tiene en talla mediana?", "Can I try it on?|¿Puedo probármelo?", "It's too small / too big.|Me queda chico / grande.", "Do you accept cards?|¿Aceptan tarjeta?"],
  ["Say what item and color you want.|Pedir una prenda y color", "Ask for the right size.|Pedir tu talla", "Try it on and say how it fits.|Decir cómo te queda", "Ask the price and how to pay.|Preguntar precio y pago"]);
 G("A2", "doctor", "En el consultorio", "Explicar un síntoma sencillo y entender un consejo.",
  "Good morning. What seems to be the problem?", "Buenos días. ¿Cuál es el problema?",
  ["I have a headache.|Me duele la cabeza.", "I've felt sick since yesterday.|Me siento mal desde ayer.", "You should rest.|Deberías descansar.", "Take this twice a day.|Tómalo dos veces al día."],
  ["The student says what hurts.|Decir qué te duele", "Ask how long they have felt this way.|Decir desde cuándo", "Give advice with 'should'.|Entender un consejo", "Repeat the instructions to confirm.|Repetir las indicaciones"]);
 G("A2", "hotel", "Llegar al hotel", "Hacer el check-in y pedir algo a la recepción.",
  "Good evening! Welcome to the hotel. Do you have a reservation?", "¡Buenas noches! Bienvenido al hotel. ¿Tiene una reservación?",
  ["I have a reservation under…|Tengo una reservación a nombre de…", "What time is breakfast?|¿A qué hora es el desayuno?", "The air conditioning doesn't work.|El aire no funciona.", "Could you wake me up at seven?|¿Podría despertarme a las siete?"],
  ["Check in with name and nights.|Hacer el check-in", "Ask about breakfast and wifi.|Preguntar servicios", "Report a small problem in the room.|Reportar un problema", "Ask for a wake-up call or a taxi.|Pedir un favor"]);
 G("A2", "llamada", "Una llamada y un mensaje", "Contestar una llamada y dejar un recado.",
  "Ring, ring! Hello, this is Sam. Who's calling, please?", "¡Ring! Hola, habla Sam. ¿Quién llama, por favor?",
  ["Can I speak to…?|¿Puedo hablar con…?", "Can you call me back?|¿Puedes devolverme la llamada?", "Could you repeat that, please?|¿Podría repetirlo, por favor?", "I'll send you a message.|Te mando un mensaje."],
  ["The student introduces themself and asks for someone.|Pedir hablar con alguien", "Say the person is not available.|Entender que no está", "The student leaves a message.|Dejar un recado", "Confirm phone number or time.|Confirmar datos"]);
 G("A2", "comparar", "Comparar cosas", "Comparar dos lugares, personas o cosas.",
  "Hi! Which is better for you: the city or the countryside?", "¡Hola! ¿Cuál es mejor para ti: la ciudad o el campo?",
  ["The city is bigger than the village.|La ciudad es más grande que el pueblo.", "It's more expensive.|Es más caro.", "This one is the best.|Este es el mejor.", "It's as good as that one.|Es tan bueno como ese."],
  ["Compare two places with -er.|Comparar con -er", "Use 'more…than' with a long adjective.|Comparar con 'more…than'", "Say which one is the best.|Usar el superlativo", "Give a reason for the choice.|Dar una razón"]);

 /* ------------------------------ B1 ------------------------------ */
 G("B1", "anecdota", "Cuenta una anécdota", "Narrar un evento del pasado con pasado simple y continuo.",
  "I love good stories! Tell me about a funny or surprising thing that happened to you.", "¡Me encantan las buenas historias! Cuéntame algo gracioso o sorprendente que te pasó.",
  ["I was walking when…|Iba caminando cuando…", "Suddenly, …|De repente…", "In the end, …|Al final…", "I couldn't believe it.|No lo podía creer."],
  ["Set the scene: when, where, who.|Ubicar la historia", "Ask what was happening (past continuous).|Contar qué pasaba", "Ask what happened next.|Contar el evento", "Ask for the ending and a feeling.|Cerrar y dar tu reacción"]);
 G("B1", "entrevista", "Entrevista de trabajo", "Hablar de tu experiencia y tus fortalezas en una entrevista.",
  "Thanks for coming in. Please, take a seat. Why are you interested in this job?", "Gracias por venir. Siéntate, por favor. ¿Por qué te interesa este trabajo?",
  ["I have three years of experience in…|Tengo tres años de experiencia en…", "I'm good at working in a team.|Soy bueno trabajando en equipo.", "One of my weaknesses is…|Una de mis debilidades es…", "When can I start?|¿Cuándo puedo empezar?"],
  ["Explain why they want the job.|Explicar por qué quieres el puesto", "Talk about experience.|Hablar de tu experiencia", "Strengths and one honest weakness.|Fortalezas y una debilidad", "Ask the interviewer two questions.|Hacer preguntas al entrevistador"]);
 G("B1", "viaje", "Problemas en un viaje", "Resolver problemas de viaje: maleta perdida, vuelo retrasado.",
  "Good afternoon. Customer service. How can I help you?", "Buenas tardes. Servicio al cliente. ¿En qué le ayudo?",
  ["My luggage didn't arrive.|Mi maleta no llegó.", "My flight has been delayed.|Mi vuelo se retrasó.", "Could you check for me?|¿Podría revisarlo por mí?", "What are my options?|¿Cuáles son mis opciones?"],
  ["Explain the problem clearly.|Explicar el problema", "Answer questions about the luggage or flight.|Responder preguntas", "Ask for a solution politely.|Pedir una solución", "Confirm what will happen next.|Confirmar los siguientes pasos"]);
 G("B1", "opinion", "Dar tu opinión", "Dar tu opinión, estar de acuerdo y no estarlo con educación.",
  "Here's a question: is it better to live in a big city or a small town? What do you think?", "Una pregunta: ¿es mejor vivir en una ciudad grande o en un pueblo? ¿Qué opinas?",
  ["In my opinion, …|En mi opinión…", "I agree / I don't agree.|Estoy de acuerdo / no estoy de acuerdo.", "That's a good point, but…|Buen punto, pero…", "For example, …|Por ejemplo…"],
  ["Give an opinion with a reason.|Dar opinión y razón", "The tutor disagrees; the student answers politely.|Responder un desacuerdo", "Add an example.|Agregar un ejemplo", "Reach a conclusion together.|Llegar a una conclusión"]);
 G("B1", "futuro", "Predicciones y posibilidades", "Hablar del futuro con will, might y first conditional.",
  "Let's think about the future! What do you think your life will be like in ten years?", "¡Pensemos en el futuro! ¿Cómo crees que será tu vida en diez años?",
  ["I think I will…|Creo que voy a…", "I might travel abroad.|Quizá viaje al extranjero.", "If I save money, I'll buy…|Si ahorro, compraré…", "I hope that…|Espero que…"],
  ["Make predictions with 'will'.|Hacer predicciones", "Express possibility with 'might'.|Hablar de posibilidades", "Build a first conditional sentence.|Usar 'if' + futuro", "Share a hope or goal.|Decir un deseo o meta"]);
 G("B1", "consejos", "Salud y consejos", "Dar y pedir consejos con should, must y had better.",
  "You look tired today. Is everything OK? Do you want some advice?", "Te ves cansado hoy. ¿Todo bien? ¿Quieres un consejo?",
  ["You should sleep more.|Deberías dormir más.", "You'd better see a doctor.|Más vale que veas a un doctor.", "Why don't you try…?|¿Por qué no pruebas…?", "It's important to…|Es importante…"],
  ["Describe a health or stress problem.|Describir el problema", "Give two pieces of advice.|Dar dos consejos", "React to the advice.|Reaccionar al consejo", "Make a small plan.|Hacer un plan"]);
 G("B1", "queja", "Quejarte con educación", "Presentar una queja y pedir una solución sin ser grosero.",
  "Hello, is everything OK with your meal?", "Hola, ¿todo bien con su comida?",
  ["I'm afraid there's a problem.|Me temo que hay un problema.", "This isn't what I ordered.|Esto no es lo que pedí.", "Could you change it, please?|¿Podría cambiarlo, por favor?", "I'd like a refund.|Quisiera un reembolso."],
  ["Politely say there is a problem.|Decir que hay un problema", "Explain exactly what is wrong.|Explicar qué está mal", "Ask for a solution.|Pedir una solución", "Accept the apology and close.|Aceptar la disculpa"]);
 G("B1", "experiencias", "¿Alguna vez has…?", "Hablar de experiencias de vida con el presente perfecto.",
  "Let's talk about experiences! Have you ever traveled to another country?", "¡Hablemos de experiencias! ¿Has viajado alguna vez a otro país?",
  ["Have you ever…?|¿Alguna vez has…?", "I've never been to…|Nunca he estado en…", "I've been to…twice.|He estado en… dos veces.", "It was the best trip I've ever had.|Fue el mejor viaje que he tenido."],
  ["Ask 'Have you ever…?' about travel.|Preguntar y contestar 'Have you ever'", "Contrast present perfect and past simple.|Pasar a pasado simple", "Ask about food, sports or jobs.|Hablar de otras experiencias", "Share a 'first time' memory.|Contar una primera vez"]);

 /* ------------------------------ B2 ------------------------------ */
 G("B2", "debate", "Debate: redes sociales", "Defender una postura y responder a argumentos contrarios.",
  "Let's debate! Some people say social media does more harm than good. What's your view?", "¡Debatamos! Algunos dicen que las redes sociales hacen más daño que bien. ¿Qué piensas?",
  ["On the one hand… on the other hand…|Por un lado… por otro…", "I see your point, however…|Entiendo tu punto, sin embargo…", "The evidence suggests that…|La evidencia sugiere que…", "That's a valid argument, but…|Es un argumento válido, pero…"],
  ["State a clear position with two reasons.|Plantear tu postura", "Answer a counter-argument.|Responder un contraargumento", "Concede a point and keep your view.|Conceder un punto", "Summarise and conclude.|Resumir y concluir"]);
 G("B2", "reunion", "Reunión de trabajo", "Proponer ideas, negociar y llegar a un acuerdo.",
  "OK team, thanks for joining. We need to decide how to launch the new project. Any ideas?", "Bien, equipo, gracias por venir. Hay que decidir cómo lanzar el nuevo proyecto. ¿Ideas?",
  ["I'd suggest that we…|Sugeriría que…", "What if we…?|¿Y si…?", "I'm not convinced that…|No estoy convencido de que…", "Let's compromise.|Lleguemos a un punto medio."],
  ["Propose an idea with reasons.|Proponer una idea", "Handle an objection.|Manejar una objeción", "Negotiate a compromise.|Negociar", "Agree on next steps and deadlines.|Acordar siguientes pasos"]);
 G("B2", "grafica", "Describir una tendencia", "Describir datos y tendencias con vocabulario preciso.",
  "Imagine a chart showing online shopping growing every year. How would you describe it?", "Imagina una gráfica donde las compras en línea crecen cada año. ¿Cómo la describirías?",
  ["There was a sharp increase.|Hubo un aumento fuerte.", "It remained stable.|Se mantuvo estable.", "It dropped slightly.|Bajó ligeramente.", "This is due to…|Esto se debe a…"],
  ["Describe the overall trend.|Describir la tendencia general", "Use adverbs: sharply, slightly, steadily.|Usar adverbios", "Explain a cause.|Explicar una causa", "Predict what happens next.|Predecir lo que sigue"]);
 G("B2", "hipotesis", "Si yo fuera…", "Hablar de situaciones imaginarias con el second conditional.",
  "Let's imagine! If you won a million dollars tomorrow, what would you do?", "¡Imaginemos! Si ganaras un millón de dólares mañana, ¿qué harías?",
  ["If I were you, I would…|Si yo fuera tú, yo…", "If I had more time, I'd…|Si tuviera más tiempo…", "I wish I could…|Ojalá pudiera…", "What would happen if…?|¿Qué pasaría si…?"],
  ["Answer the imaginary question.|Responder la pregunta imaginaria", "Give advice with 'If I were you'.|Dar un consejo hipotético", "Express a wish.|Expresar un deseo", "Ask the tutor a 'what if'.|Hacer una pregunta 'what if'"]);
 G("B2", "reportar", "Contar lo que dijeron", "Reportar lo que alguien dijo con el estilo indirecto.",
  "Did you talk to your boss yesterday? What did he or she say?", "¿Hablaste con tu jefe ayer? ¿Qué dijo?",
  ["She said that she would call me.|Dijo que me llamaría.", "He told me to wait.|Me dijo que esperara.", "They asked if I was ready.|Preguntaron si estaba listo.", "Apparently, …|Al parecer…"],
  ["Report a statement: said that…|Reportar una frase", "Report a question: asked if…|Reportar una pregunta", "Report an order or request: told me to…|Reportar una orden", "Retell a short conversation.|Narrar una conversación"]);
 G("B2", "conflicto", "Resolver un conflicto", "Hablar de un problema con alguien y buscar solución con tacto.",
  "Hey, can we talk? There's something that has been bothering me lately.", "Oye, ¿podemos hablar? Algo me ha estado molestando últimamente.",
  ["I feel frustrated when…|Me frustra cuando…", "Could we find a solution?|¿Podemos encontrar una solución?", "I understand where you're coming from.|Entiendo tu punto de vista.", "From now on, let's…|De ahora en adelante…"],
  ["Explain the problem calmly.|Explicar el problema", "Listen to the other side and respond.|Escuchar la otra versión", "Suggest two possible solutions.|Proponer soluciones", "Agree and rebuild trust.|Llegar a un acuerdo"]);
 G("B2", "extranjero", "Estudiar en el extranjero", "Presentar ventajas y desventajas de una decisión.",
  "I've been thinking about studying abroad. What are the pros and cons, in your opinion?", "He pensado en estudiar en el extranjero. ¿Cuáles son los pros y contras, en tu opinión?",
  ["One advantage is…|Una ventaja es…", "A major drawback is…|Una gran desventaja es…", "All things considered, …|Considerándolo todo…", "It depends on…|Depende de…"],
  ["List advantages with connectors.|Dar ventajas", "List disadvantages.|Dar desventajas", "Weigh both sides.|Comparar ambos lados", "Make a recommendation.|Hacer una recomendación"]);
 G("B2", "noticia", "Contar una noticia", "Contar una noticia o un hecho usando voz pasiva.",
  "Did you hear the news today? Tell me about something interesting that happened in the world.", "¿Supiste las noticias de hoy? Cuéntame algo interesante que pasó en el mundo.",
  ["It was announced that…|Se anunció que…", "The bridge was built in 1998.|El puente fue construido en 1998.", "According to the report, …|Según el informe…", "It is said that…|Se dice que…"],
  ["Give the headline in one sentence.|Dar el titular", "Use passive voice for an event.|Usar voz pasiva", "Add details: who, when, why.|Dar detalles", "Give your reaction.|Dar tu reacción"]);

 /* ------------------------------ C1 ------------------------------ */
 G("C1", "pitch", "Presentar una idea (pitch)", "Persuadir a un público con una presentación clara y estructurada.",
  "You have two minutes to convince me to invest in your idea. Go ahead, I'm listening.", "Tienes dos minutos para convencerme de invertir en tu idea. Adelante, te escucho.",
  ["What sets us apart is…|Lo que nos distingue es…", "The market is ripe for…|El mercado está listo para…", "To put it into perspective, …|Para ponerlo en perspectiva…", "I'm confident that…|Estoy seguro de que…"],
  ["Open with a hook and the problem.|Abrir con un gancho", "Present the solution and its value.|Presentar la solución", "Handle a tough question.|Responder una pregunta difícil", "Close with a call to action.|Cerrar con un llamado a la acción"]);
 G("C1", "ia", "Ética de la inteligencia artificial", "Discutir un tema complejo con matices y argumentos sólidos.",
  "AI is changing everything. Do you think its benefits outweigh the risks?", "La IA lo está cambiando todo. ¿Crees que sus beneficios superan los riesgos?",
  ["It raises serious concerns about…|Plantea serias dudas sobre…", "There is no doubt that…|No hay duda de que…", "To a certain extent, …|Hasta cierto punto…", "That being said, …|Dicho esto…"],
  ["Take a nuanced position.|Plantear una postura matizada", "Support it with evidence or examples.|Apoyarla con ejemplos", "Respond to a challenging objection.|Responder una objeción", "Propose a balanced solution.|Proponer una solución equilibrada"]);
 G("C1", "tacto", "Una conversación difícil", "Dar una mala noticia o crítica con tacto y diplomacia.",
  "I wanted to speak with you about the report. Do you have a minute?", "Quería hablar contigo sobre el informe. ¿Tienes un minuto?",
  ["I don't mean to criticise, but…|No quiero criticar, pero…", "Perhaps it would be better to…|Quizá sería mejor…", "I appreciate your effort; however…|Aprecio tu esfuerzo; sin embargo…", "How do you see it?|¿Cómo lo ves tú?"],
  ["Open softly and set the context.|Abrir con suavidad", "Give feedback with a positive first.|Dar retroalimentación", "Handle a defensive reaction.|Manejar una reacción defensiva", "Agree on a plan.|Acordar un plan"]);
 G("C1", "cultura", "Cultura e identidad", "Hablar de cultura y valores con vocabulario rico.",
  "I've always been curious about how people see their own culture. What defines Mexican identity for you?", "Siempre me ha dado curiosidad cómo la gente ve su cultura. ¿Qué define la identidad mexicana para ti?",
  ["It's deeply rooted in…|Está profundamente arraigado en…", "A common misconception is…|Un error común es…", "It varies from region to region.|Varía de una región a otra.", "It shapes the way we…|Moldea la manera en que…"],
  ["Explain a tradition and its meaning.|Explicar una tradición", "Challenge a stereotype.|Cuestionar un estereotipo", "Compare with another culture.|Comparar con otra cultura", "Reflect on how it is changing.|Reflexionar sobre el cambio"]);
 G("C1", "concesion", "Argumentar y conceder", "Defender una postura reconociendo los puntos válidos del otro.",
  "I strongly believe remote work is better than office work. Convince me otherwise.", "Creo firmemente que trabajar a distancia es mejor que en oficina. Convénceme de lo contrario.",
  ["I take your point, but…|Entiendo tu punto, pero…", "Granted, …|Concedido…", "Even so, …|Aun así…", "The crux of the matter is…|El meollo del asunto es…"],
  ["Present your counter-argument.|Presentar tu contraargumento", "Concede one point gracefully.|Conceder un punto", "Reinforce with a strong example.|Reforzar con un ejemplo", "Summarise where you agree and disagree.|Resumir acuerdos y desacuerdos"]);
 G("C1", "abstracto", "Ideas abstractas", "Explicar conceptos abstractos como éxito, libertad o felicidad.",
  "What does 'success' really mean to you? And has your definition changed over time?", "¿Qué significa realmente 'éxito' para ti? ¿Tu definición ha cambiado con el tiempo?",
  ["For me, it boils down to…|Para mí, se reduce a…", "It's a matter of…|Es cuestión de…", "Over time, my perspective has shifted.|Con el tiempo mi perspectiva cambió.", "In the long run, …|A la larga…"],
  ["Define the concept in your own words.|Definir el concepto", "Illustrate it with a personal example.|Ilustrarlo con un ejemplo", "Contrast it with the common view.|Contrastarlo", "Explain how it has changed.|Explicar tu cambio"]);
 G("C1", "puesto", "Entrevista para un puesto senior", "Hablar de liderazgo, logros y decisiones difíciles.",
  "Thank you for coming. Tell me about a time you led a team through a difficult situation.", "Gracias por venir. Cuéntame de una vez que lideraste a un equipo en una situación difícil.",
  ["I spearheaded…|Encabecé…", "We managed to turn things around.|Logramos darle la vuelta.", "The key takeaway was…|La lección clave fue…", "I take full responsibility for…|Asumo toda la responsabilidad de…"],
  ["Describe a leadership situation (STAR method).|Contar una situación", "Explain the decision and the result.|Explicar decisión y resultado", "Talk about a mistake and the lesson.|Hablar de un error", "Say what you'd bring to the role.|Decir qué aportarías"]);
 G("C1", "modismos", "Contar con modismos", "Usar modismos y phrasal verbs para contar una historia natural.",
  "Tell me about the most hectic day you've had lately. Try to use some idioms!", "Cuéntame tu día más agitado reciente. ¡Intenta usar algunos modismos!",
  ["I was swamped with work.|Estaba hasta el cuello de trabajo.", "It was a blessing in disguise.|Fue una bendición disfrazada.", "Out of the blue, …|De la nada…", "In the end, it all worked out.|Al final todo salió bien."],
  ["Start the story with a natural idiom.|Abrir con un modismo", "Tutor explains an idiom the student could use.|Aprender un modismo nuevo", "The student uses a phrasal verb.|Usar un phrasal verb", "Wrap the story with a punchy ending.|Cerrar con fuerza"]);

 /* ------------------------------ C2 ------------------------------ */
 G("C2", "improvisar", "Discurso improvisado", "Hablar con fluidez y estructura sobre un tema inesperado.",
  "I'll give you a topic and you speak for a minute with no preparation. Your topic is: 'The best advice I never took.' Ready?", "Te doy un tema y hablas un minuto sin preparación. Tu tema: 'El mejor consejo que nunca seguí'. ¿Listo?",
  ["Let me start by saying…|Permíteme empezar diciendo…", "What struck me was…|Lo que me llamó la atención fue…", "Which brings me to…|Lo cual me lleva a…", "If I may sum up…|Si me permiten resumir…"],
  ["Open with a strong first line.|Abrir con fuerza", "Develop two ideas smoothly.|Desarrollar dos ideas", "Use a vivid example.|Usar un ejemplo vívido", "Conclude with a memorable closing.|Cerrar de forma memorable"]);
 G("C2", "ironia", "Humor e ironía", "Entender y usar ironía, humor y sobreentendidos.",
  "Oh, fantastic. Another Monday morning meeting. Just what I needed. Wouldn't you agree?", "Oh, fantástico. Otra junta de lunes por la mañana. Justo lo que necesitaba. ¿No crees?",
  ["Tell me about it!|¡Ni me lo digas!", "That's putting it mildly.|Eso es decirlo suavemente.", "I could do without that.|Me las pasaría sin eso.", "It's not exactly my cup of tea.|No es precisamente lo mío."],
  ["Recognise sarcasm in the tutor's line.|Detectar el sarcasmo", "Reply with light irony.|Responder con ironía", "Explain a joke or double meaning.|Explicar un doble sentido", "Keep the banter going naturally.|Mantener la charla ligera"]);
 G("C2", "mediar", "Mediar entre dos posturas", "Explicar y conciliar dos puntos de vista opuestos.",
  "Two colleagues disagree: one wants to cut costs, the other wants to invest. Can you mediate between them?", "Dos colegas no coinciden: uno quiere recortar costos, el otro invertir. ¿Puedes mediar?",
  ["Both sides have a point.|Ambos tienen razón en algo.", "What I'm hearing is…|Lo que escucho es…", "Is there common ground?|¿Hay un terreno común?", "Let me reframe this.|Déjenme replantearlo."],
  ["Summarise both positions fairly.|Resumir ambas posturas", "Identify what they really need.|Identificar lo que necesitan", "Propose a creative middle path.|Proponer un punto medio", "Close with a clear agreement.|Cerrar con un acuerdo"]);
 G("C2", "parafrasear", "Resumir y parafrasear", "Resumir ideas complejas con tus propias palabras.",
  "I'll explain a complex idea quickly, and you paraphrase it simply. Here we go: 'Behavioural economics challenges the assumption that humans make rational choices.'", "Te explicaré una idea compleja y tú la parafraseas de forma sencilla. Aquí va: 'La economía conductual cuestiona la suposición de que los humanos eligen racionalmente.'",
  ["In other words, …|En otras palabras…", "What this boils down to is…|Todo esto se reduce a…", "Put simply, …|Dicho de forma sencilla…", "The gist of it is…|La idea central es…"],
  ["Paraphrase a dense sentence.|Parafrasear una frase densa", "Summarise a longer idea in two lines.|Resumir en dos líneas", "Explain it to a ten-year-old.|Explicarlo a un niño", "Check meaning with a clarifying question.|Verificar el significado"]);
 G("C2", "registro", "Cambiar de registro", "Pasar de un tono formal a uno casual según el contexto.",
  "Let's play with tone! First, tell me how you'd ask your boss for a day off. Then how you'd ask your best friend.", "¡Juguemos con el tono! Primero, dime cómo le pedirías a tu jefe un día libre. Luego, cómo se lo pedirías a tu mejor amigo.",
  ["I was wondering if it would be possible to…|Me preguntaba si sería posible…", "Any chance I could…?|¿Habrá chance de que…?", "Would you mind if I…?|¿Te importaría si…?", "Hey, can you cover for me?|Oye, ¿me cubres?"],
  ["Make a formal request.|Pedir algo formalmente", "Make the same request casually.|Pedirlo de forma casual", "Explain the differences in tone.|Explicar la diferencia", "Do a third version for an email.|Hacer una versión por correo"]);
 G("C2", "critica", "Reseñar con sutileza", "Hacer una crítica matizada de una película, libro o idea.",
  "Think of a film or a book that divided opinion. Give me a thoughtful review: what worked, what didn't?", "Piensa en una película o libro que dividió opiniones. Hazme una reseña reflexiva: ¿qué funcionó y qué no?",
  ["It's a bold piece, though somewhat uneven.|Es una obra audaz, aunque algo irregular.", "The pacing drags in places.|El ritmo decae en partes.", "What lingers is…|Lo que perdura es…", "It rewards a second viewing.|Merece verse otra vez."],
  ["Set out your overall verdict.|Dar tu veredicto", "Praise a strength with precise language.|Elogiar con precisión", "Criticise a weakness diplomatically.|Criticar con tacto", "Say who would enjoy it.|Decir a quién se lo recomiendas"]);
 G("C2", "negociar", "Negociación importante", "Negociar un acuerdo difícil con firmeza y diplomacia.",
  "Our budgets don't match. You're asking for much more than we can offer. How do you propose we proceed?", "Nuestros presupuestos no coinciden. Pides mucho más de lo que podemos ofrecer. ¿Cómo propones que sigamos?",
  ["I'm prepared to meet you halfway.|Estoy dispuesto a llegar a la mitad.", "That's a non-starter for us.|Eso es inaceptable para nosotros.", "What if we phased it in?|¿Y si lo hacemos por etapas?", "We have a deal.|Tenemos un trato."],
  ["State your position and your limits.|Plantear tu postura", "Respond to a firm refusal.|Responder a una negativa", "Offer a creative trade-off.|Ofrecer un intercambio", "Seal the deal and confirm terms.|Cerrar el trato"]);
 G("C2", "matices", "Matices: atenuar y enfatizar", "Usar atenuación y énfasis para expresar matices exactos.",
  "Let's practice nuance. Give me an opinion about something and make it sound softer. Then make it sound stronger.", "Practiquemos los matices. Dame una opinión sobre algo y hazla sonar más suave. Luego, más fuerte.",
  ["It seems to me that…|Me parece que…", "I'd be inclined to say…|Me inclinaría a decir…", "There's no question that…|No hay duda de que…", "Arguably, …|Podría decirse que…"],
  ["Soften an opinion with hedging.|Suavizar una opinión", "Strengthen it with emphasis.|Reforzarla", "Choose the right level for a situation.|Elegir el nivel adecuado", "Self-correct and rephrase smoothly.|Corregirte con naturalidad"]);

 /* ---------------- Sesión sorpresa: situaciones al azar ---------------- */
 var SORPRESA = [
  "you lost your passport in a foreign city and must explain it at the police station",
  "your neighbour plays loud music at night and you have to talk to them",
  "you are at a job fair talking to a company recruiter",
  "you are returning a broken phone at an electronics store",
  "you are on a first date at a restaurant",
  "you are helping a tourist who asks for directions to the museum",
  "you are booking a table for a birthday dinner by phone",
  "you are at the pharmacy asking for medicine for a cold",
  "you are in a taxi and want to change the destination",
  "you are asking your teacher for more time to finish homework",
  "you are chatting with a stranger on a long bus trip",
  "you are at the bank opening a new account",
  "you are planning a surprise party with a friend",
  "you are renting an apartment and talking to the landlord",
  "you are explaining your favourite series to a friend who has never seen it",
  "you are at the gym asking about membership and classes",
  "you are on a video call with a new client from another country",
  "you are at the airport and your flight was cancelled",
  "you are describing a problem with your internet to technical support",
  "you are asking a coworker to swap shifts with you"
 ];

 window.EvoGuiadas = {
  niveles: ["A1", "A2", "B1", "B2", "C1", "C2"],
  todas: function () { return LISTA.slice(); },
  por: function (lv) { return LISTA.filter(function (g) { return g.lv === lv; }); },
  buscar: function (id) { return LISTA.filter(function (g) { return g.id === id; })[0] || null; },
  /* Una sesión nueva cada vez, a nivel dado: es lo que hace que parezca infinito. */
  sorpresa: function (lv) {
   var sit = SORPRESA[Math.floor(Math.random() * SORPRESA.length)];
   return {
    id: "sorpresa-" + lv, lv: lv, n: "Sesión sorpresa", sorpresa: true,
    obj: "Una situación nueva cada vez, a tu nivel " + lv + ".",
    open: "Surprise time! Imagine " + sit + ". I'll start. Are you ready?",
    es: "¡Es hora de la sorpresa! Imagina que " + (sit.indexOf("you ") === 0 ? "tú " + sit.slice(4) : sit) + ". Yo empiezo. ¿Listo?",
    fr: [], st: [["Set the scene in this surprise situation: " + sit, "Entrar en la situación"], ["Let the conversation flow with real-life complications.", "Resolver la situación"], ["Add one unexpected twist.", "Resolver un giro inesperado"], ["Wrap up and close the situation naturally.", "Cerrar la situación"]]
   };
  }
 };
})();
