/* Cuerda · el curso: 10 niveles, de cero a experto. Cada lección = un día de meta mínima. */
'use strict';
(function () {
  // Constructores de pasos
  const say = t => ({ k: 'say', t });
  const learn = (h, t, img) => ({ k: 'learn', h, t, img });
  const chord = (c, tip) => ({ k: 'chord', c, tip });
  const notes = (tab, t, bpm) => ({ k: 'notes', tab, t, bpm });
  const changes = (a, b, target) => ({ k: 'changes', a, b, target: target || 20 });
  const strum = (p, c, bpm, t) => ({ k: 'strum', p, c, bpm: bpm || 70, t });
  const quiz = (q, o, a, w) => ({ k: 'quiz', q, o, a, w });
  const ear = (mode, n) => ({ k: 'ear', mode, n: n || 5 });
  const tune = () => ({ k: 'tune' });
  const song = id => ({ k: 'song', id });
  const timer = (m, t, drone) => ({ k: 'timer', m, t, drone });
  const scale = (name, tab, t, bpm) => ({ k: 'notes', tab, t, bpm: bpm || 60, name, scale: true });
  const T = s => s.trim().split(/\s+/).map(x => x.split(':').map(Number)); // "6:0 6:3" -> [[6,0],[6,3]]

  const PENTA_A = T('6:5 6:8 5:5 5:7 4:5 4:7 3:5 3:7 2:5 2:8 1:5 1:8');
  const PENTA_E = T('6:0 6:3 5:0 5:2 4:0 4:2 3:0 3:2 2:0 2:3 1:0 1:3');
  const BLUES_A = T('6:5 6:8 5:5 5:6 5:7 4:5 4:7 3:5 3:7 3:8 2:5 2:8 1:5 1:8');
  const C_MAJ = T('5:3 4:0 4:2 4:3 3:0 3:2 2:0 2:1');
  const G_MAJ = T('6:3 6:5 5:2 5:3 5:5 4:2 4:4 4:5 3:2 3:4 3:5 2:3 2:5 1:2 1:3');
  const A_MIN_NAT = T('6:5 6:7 6:8 5:5 5:7 5:8 4:5 4:7 3:4 3:5 3:7 2:5 2:6 2:8 1:5');

  const LEVELS = [
    { id: 1, name: 'Primeros pasos', sub: 'Tu guitarra, afinar y tus primeros acordes', icon: 'seed' },
    { id: 2, name: 'Ritmo y canciones', sub: 'Rasgueos, cambios rápidos y tus primeras canciones', icon: 'wave' },
    { id: 3, name: 'Teoría que suena', sub: 'Notas, escalas, tonalidades y el capo', icon: 'book' },
    { id: 4, name: 'La cejilla', sub: 'Fa, Si menor y los acordes móviles', icon: 'bar' },
    { id: 5, name: 'Dedos que cantan', sub: 'Arpegios y fingerstyle', icon: 'hand' },
    { id: 6, name: 'Guitarra solista', sub: 'Pentatónica, ligados, bends y tus primeros solos', icon: 'bolt' },
    { id: 7, name: 'Armonía intermedia', sub: 'Tríadas, CAGED, séptimas e inversiones', icon: 'grid' },
    { id: 8, name: 'Estilos del mundo', sub: 'Reggae, funk, bossa, cumbia, vallenato, rumba', icon: 'globe' },
    { id: 9, name: 'Nivel avanzado', sub: 'Modos, arpegios, jazz, afinaciones abiertas', icon: 'star' },
    { id: 10, name: 'Maestría', sub: 'Improvisar, componer, transcribir y tocar en vivo', icon: 'crown' }
  ];

  const L = [];
  const add = (lvl, title, skill, mins, steps) => L.push({ id: 'l' + (L.length + 1), n: L.length + 1, lvl, title, skill, mins, steps });

  /* ================= NIVEL 1 · PRIMEROS PASOS ================= */
  add(1, 'Conoce tu guitarra', 'teoria', 10, [
    say('¡Hola! Qué emoción empezar contigo. Hoy no necesitas saber nada: solo conocer a tu nueva compañera.'),
    learn('Las partes de la guitarra', 'La <b>cabeza</b> tiene las <b>clavijas</b>, que tensan cada cuerda. La <b>cejuela</b> es la pieza blanca donde empiezan las cuerdas. El <b>mástil</b> tiene <b>trastes</b>: las barritas de metal. El <b>cuerpo</b> tiene la <b>boca</b> (el agujero), que hace sonar la guitarra, y el <b>puente</b>, donde se amarran las cuerdas.', 'guitar'),
    learn('Cómo sentarte', 'Siéntate al borde de una silla sin brazos, espalda recta y hombros sueltos. La guitarra descansa sobre tu pierna derecha (si eres diestro), con el mástil un poco hacia arriba. Tu brazo derecho abraza el cuerpo y tu mano derecha queda sobre la boca. Nada debe doler: si te tensas, respira y suelta.'),
    learn('La púa o los dedos', 'Puedes tocar con púa (uñeta) o con el pulgar. Si usas púa, sostenla entre el pulgar y el lado del índice, dejando ver solo la puntita. Una púa delgada (0,5–0,7 mm) es la más amable para empezar.'),
    learn('Los números de tus dedos', 'Para leer acordes, cada dedo de la mano que pisa las cuerdas (la izquierda si eres diestro) tiene un número: <b>1</b> el índice, <b>2</b> el medio, <b>3</b> el anular y <b>4</b> el meñique. El pulgar no lleva número: descansa detrás del mástil. En los diagramas de acordes verás estos números dentro de los puntos, así sabrás qué dedo poner en cada lugar.'),
    quiz('¿Qué número tiene el dedo anular?', ['1', '2', '3', '4'], 2, 'Índice 1, medio 2, anular 3 y meñique 4. El pulgar no lleva número.'),
    quiz('En un diagrama ves un punto con el número 1. ¿Qué dedo usas?', ['El pulgar', 'El índice', 'El meñique'], 1, 'El 1 siempre es el índice.'),
    quiz('¿Cómo se llaman las barritas de metal del mástil?', ['Clavijas', 'Trastes', 'Puentes', 'Cejuelas'], 1, 'Los trastes dividen el mástil: cada uno sube la nota medio tono.'),
    quiz('¿Para qué sirven las clavijas?', ['Para afinar las cuerdas', 'Para sostener la púa', 'Para subir el volumen'], 0, 'Al girarlas tensas o aflojas la cuerda, y así cambias su nota.'),
    say('¡Listo el día uno! Mañana afinamos juntos. Por hoy, deja la guitarra a la vista: verla te recuerda tocar.')
  ]);
  add(1, 'Las 6 cuerdas y la afinación', 'oido', 12, [
    say('Hoy vas a afinar tu guitarra con el micrófono. Una guitarra afinada hace que todo suene bonito desde el primer día.'),
    learn('Los nombres de las cuerdas', 'Se cuentan de abajo hacia arriba: la <b>1ª</b> es la más delgada (Mi agudo) y la <b>6ª</b> la más gruesa (Mi grave). De la 6ª a la 1ª: <b>Mi · La · Re · Sol · Si · Mi</b> (en inglés E A D G B E). Truco para recordarlo: <i>“Mi Lado Rebelde Siempre Sabe Mimar”</i>.', 'strings'),
    learn('Cómo se afina', 'Toca una cuerda al aire y mira la aguja. Si marca a la izquierda (bemol), la nota está baja: aprieta la clavija. Si marca a la derecha (sostenido), está alta: afloja. Gira despacito y vuelve a tocar. Consejo de experto: si te pasas, baja un poco y vuelve a subir: así la cuerda se queda quieta.'),
    tune(),
    quiz('¿Cuál es la cuerda número 1?', ['La más gruesa', 'La más delgada', 'La del medio'], 1, 'La 1ª es la más delgada y aguda: Mi agudo.'),
    say('¡Tu guitarra ya está afinada! Afina siempre antes de practicar; en unas semanas lo harás en menos de un minuto.')
  ]);
  add(1, 'La mano izquierda y tus primeras notas', 'tecnica', 12, [
    learn('Los números de los dedos', 'En la mano que pisa: <b>1</b> índice, <b>2</b> medio, <b>3</b> anular, <b>4</b> meñique. El pulgar va detrás del mástil, relajado, más o menos detrás del dedo 2.', 'hand'),
    learn('Cómo pisar bien', 'Pisa con la <b>yema</b>, justo detrás del traste (no encima ni en el centro del espacio). Uña corta, dedo arqueado como un puente. No hace falta fuerza: solo la necesaria para que no zumbe. Es normal que las yemas duelan los primeros días: practica poco y seguido y se forman los callos.'),
    learn('Cómo leer tablatura', 'La tablatura dibuja las 6 cuerdas como líneas: la de arriba es la 1ª (Mi agudo). El número dice qué traste pisar; el 0 es cuerda al aire. Así de simple.', 'tab'),
    notes(T('1:0 1:1 1:3 1:1 1:0'), 'Toca en la 1ª cuerda: al aire, traste 1, traste 3, traste 1, al aire. Una nota cada vez; yo te escucho.', 60),
    notes(T('2:0 2:1 2:3 2:1 2:0'), 'Ahora en la 2ª cuerda (Si): al aire, 1, 3, 1, al aire.', 60),
    say('¡Muy bien! Estás entrenando los dedos para que pisen limpio. Eso es la base de todo.')
  ]);
  add(1, 'Tu primer acorde: Mi menor', 'acordes', 12, [
    say('Hoy tocas tu primer acorde. Mi menor (Em) solo usa dos dedos y suena precioso y un poquito melancólico.'),
    learn('Cómo leer un diagrama de acorde', 'El diagrama es el mástil de frente: las líneas verticales son las cuerdas (la 6ª a la izquierda) y las horizontales los trastes. Los círculos dicen dónde pisar y el número, con qué dedo. Una <b>O</b> arriba es cuerda al aire y una <b>X</b>, cuerda que no se toca.', 'chordbox'),
    chord('Em', 'Dedo 2 en el traste 2 de la 5ª cuerda y dedo 3 en el traste 2 de la 4ª. Rasguea las 6 cuerdas.'),
    learn('La práctica del acorde perfecto', 'Pon los dedos, toca cuerda por cuerda y escucha: cada una debe sonar clara. Si una zumba, arquea más ese dedo o acércalo al traste. Luego quita la mano, sacúdela y vuelve a formarlo. Repetir la forma es lo que la graba en tu memoria.'),
    chord('Em', 'Otra vez desde cero: forma el acorde sin mirar mucho y rasguea.'),
    say('¡Ya tocas un acorde de verdad! Mañana aprendemos su compañero: La menor.')
  ]);
  add(1, 'La menor y tu primer cambio', 'acordes', 15, [
    chord('Am', 'Dedo 1 en el traste 1 de la 2ª cuerda, dedo 2 en el traste 2 de la 4ª y dedo 3 en el traste 2 de la 3ª. La 6ª cuerda no se toca.'),
    learn('Cambios de un minuto', 'El ejercicio más famoso para cambiar rápido entre acordes: durante un minuto cambias entre dos acordes tocando una vez cada uno, y cuentas cuántos cambios hiciste. Anota tu número y supéralo cada día. La meta a largo plazo son unos 60 por minuto.'),
    learn('El secreto: mover los dedos juntos', 'De Em a Am, los dedos 2 y 3 se mueven en bloque, una cuerda hacia abajo, y el dedo 1 se suma. Piensa en la <b>forma</b>, no en cada dedo por separado.'),
    changes('Em', 'Am', 12),
    say('Lo que acabas de hacer es lo que más cuesta al principio. ¡Vas muy bien!')
  ]);
  add(1, 'El pulso y el rasgueo', 'ritmo', 12, [
    learn('¿Qué es el pulso?', 'El pulso es el latido de la música: lo que marcas con el pie sin pensar. La mayoría de canciones van en <b>4/4</b>: cuatro pulsos por compás (1, 2, 3, 4). El <b>tempo</b> se mide en BPM, pulsos por minuto.', 'pulse'),
    learn('Marca el pie', 'Tocar marcando el pie es la manera más rápida de tener buen ritmo. Hoy cada rasgueo cae justo con el clic y con tu pie.'),
    strum('D.D.D.D.', ['Em'], 60, 'Un rasgueo hacia abajo por cada pulso, en Em. Mantén la muñeca suelta, como sacudiendo agua de la mano.'),
    strum('D.D.D.D.', ['Em', 'Am'], 60, 'Ahora cambia: un compás de Em y uno de Am. Si no llegas, toca las cuerdas al aire en el último pulso mientras cambias: los profesionales también lo hacen.'),
    say('¡Ritmo y acordes juntos! Eso ya es música.')
  ]);
  add(1, 'Tu primera canción', 'repertorio', 15, [
    say('Hoy tocas tu primera canción completa con Em y Am. ¡Sí, ya puedes!'),
    song('primera'),
    say('¡Tocaste una canción! Guarda este momento: dentro de unos meses vas a escuchar lo lejos que llegaste.')
  ]);
  add(1, 'El acorde de Re', 'acordes', 12, [
    chord('D', 'Dedos 1, 3 y 2 forman un triangulito en las tres cuerdas delgadas. Rasguea solo desde la 4ª cuerda (Re).'),
    learn('Rasguea solo las cuerdas que tocan', 'En Re no tocas la 6ª ni la 5ª. Apunta la púa a la 4ª cuerda. Con el tiempo, el pulgar de la mano izquierda puede apagar la 6ª.'),
    chord('D', 'Otra vez: forma, rasguea, escucha cada cuerda.'),
    changes('Em', 'D', 15)
  ]);
  add(1, 'El acorde de La', 'acordes', 12, [
    chord('A', 'Dedos 1, 2 y 3 en fila en el traste 2 de las cuerdas 4, 3 y 2. Se aprietan un poquito: está bien. La 6ª no se toca.'),
    learn('Dedo guía', 'De La a Re, tu dedo 1 se queda casi en el mismo traste: muévelo poquito, sin despegarlo del todo. A eso se le llama <b>dedo guía</b>, y hace los cambios mucho más rápidos.'),
    changes('A', 'D', 20),
    say('A–D es la pareja que más canciones del mundo usa. ¡Ya la tienes!')
  ]);
  add(1, 'El acorde de Mi mayor', 'acordes', 12, [
    chord('E', 'Es la forma de Am, pero una cuerda más arriba: dedo 1 en la 3ª, dedos 2 y 3 en la 5ª y 4ª. Suenan las 6 cuerdas.'),
    learn('Mayor y menor', 'Escucha la diferencia: los acordes <b>mayores</b> suenan luminosos y los <b>menores</b> suenan más tristes o nostálgicos. Mi mayor y Mi menor solo cambian un dedo.'),
    ear('majmin', 5),
    changes('E', 'A', 20)
  ]);
  add(1, 'Tres acordes, mil canciones', 'repertorio', 15, [
    learn('La magia de I–IV–V', 'La, Re y Mi forman la familia más famosa de la música popular: con ellos se tocan miles de canciones de rock, reggae, blues y folk.'),
    strum('D.D.D.D.', ['A', 'D', 'E', 'A'], 66, 'Un compás de cada uno: A, D, E, A.'),
    song('birds'),
    say('Mira qué lejos llegaste en pocos días. ¡Sigue así!')
  ]);
  add(1, 'Corcheas: abajo y arriba', 'ritmo', 12, [
    learn('Contar “y”', 'Entre pulso y pulso hay un “y”: <b>1 y 2 y 3 y 4 y</b>. Esas son las corcheas. La mano baja en los números y sube en las “y”, como un péndulo que nunca se detiene.', 'pulse'),
    strum('DUDUDUDU', ['Em'], 60, 'Abajo–arriba constante. La subida solo roza las cuerdas delgadas.'),
    strum('DUDUDUDU', ['A', 'D'], 64, 'Ahora con cambios A–D, dos compases cada uno si lo necesitas.')
  ]);
  add(1, 'El acorde de Sol', 'acordes', 12, [
    chord('G', 'Dedo 2 en el traste 3 de la 6ª, dedo 1 en el traste 2 de la 5ª y dedo 3 en el traste 3 de la 1ª. Suena grande y alegre.'),
    learn('Otra digitación de Sol', 'Muchos guitarristas usan dedos 3 y 4 en las cuerdas 2 y 1 (traste 3). Suena más rico y los cambios a Do son más fáciles. Más adelante la practicaremos.'),
    changes('G', 'D', 20),
    changes('G', 'Em', 20)
  ]);
  add(1, 'El acorde de Do', 'acordes', 14, [
    chord('C', 'Dedo 3 en el traste 3 de la 5ª, dedo 2 en el traste 2 de la 4ª y dedo 1 en el traste 1 de la 2ª. La 6ª no suena.'),
    learn('El estiramiento', 'Do pide abrir la mano. Gira un poquito la muñeca y deja el pulgar bajo, detrás del mástil. Si la 1ª cuerda no suena, el dedo 1 la está tocando: arquéalo más.'),
    changes('C', 'G', 15),
    changes('C', 'Am', 25)
  ]);
  add(1, 'Rasgueo de las canciones', 'ritmo', 14, [
    learn('El patrón universal', 'Este patrón suena en miles de canciones: <b>Abajo · Abajo-Arriba · Arriba-Abajo-Arriba</b>. Se cuenta <b>1 · 2 y · y 4 y</b>. El secreto: la mano no se detiene nunca; en los silencios pasa sin tocar.', 'pulse'),
    strum('D.DU.UDU', ['G'], 60, 'Patrón universal en Sol, lento.'),
    strum('D.DU.UDU', ['G', 'C', 'D', 'G'], 66, 'Ahora con G, C, D, G.')
  ]);
  add(1, 'Canción con G, D, Am y C', 'repertorio', 15, [
    song('knockin'),
    say('¡Tocas una canción legendaria! Esta progresión es de las más versionadas de la historia.')
  ]);
  add(1, 'Repaso: los 8 acordes esenciales', 'acordes', 15, [
    say('Repaso del nivel. Ya conoces Em, Am, D, A, E, G y C. Hoy sumamos Re menor y los repasamos todos.'),
    chord('Dm', 'Como Re, pero el dedo 1 baja al traste 1 de la 1ª cuerda. Suena dulce y triste.'),
    changes('Dm', 'Am', 25),
    quiz('¿Cuál de estos acordes es menor?', ['G', 'D', 'Am', 'E'], 2, 'La “m” significa menor: Am es La menor.'),
    quiz('En el patrón D.DU.UDU, ¿qué pasa con la mano en los silencios?', ['Se detiene', 'Sigue moviéndose sin tocar', 'Toca más fuerte'], 1, 'La mano es un péndulo constante: así nunca pierdes el ritmo.'),
    say('¡Completaste el Nivel 1! Ya eres guitarrista. De verdad.')
  ]);

  /* ================= NIVEL 2 · RITMO Y CANCIONES ================= */
  add(2, 'Do y Sol con fluidez', 'acordes', 12, [
    changes('C', 'G', 30), changes('Am', 'Em', 35),
    song('letitbe')
  ]);
  add(2, 'Fa fácil (Fmaj7)', 'acordes', 12, [
    learn('Un Fa amigable', 'El Fa completo usa cejilla y lo veremos en el Nivel 4. Hoy aprendes <b>Fmaj7</b>: es como Do, pero con los dedos 3 y 2 una cuerda más arriba. Suena soñador y reemplaza a Fa en casi cualquier canción.'),
    chord('Fmaj7', 'Dedo 3 en el traste 3 de la 4ª, dedo 2 en el traste 2 de la 3ª, dedo 1 en el traste 1 de la 2ª. Rasguea desde la 4ª.'),
    changes('C', 'Fmaj7', 30),
    song('loved')
  ]);
  add(2, 'Acordes de séptima', 'acordes', 14, [
    learn('¿Qué es una séptima?', 'Un acorde de séptima (A7, D7, E7…) suma una nota que crea tensión y “quiere” resolver. Es el sonido del blues, del bolero y del son.'),
    chord('E7', 'Como Mi, quitando el dedo 3: la 4ª cuerda queda al aire.'),
    chord('A7', 'Como La, quitando el dedo del medio: la 3ª cuerda queda al aire.'),
    chord('D7', 'Un triángulo al revés: dedos 2, 1 y 3 en las tres cuerdas delgadas.'),
    changes('A7', 'D7', 25), changes('E7', 'A7', 25)
  ]);
  add(2, 'El blues de 12 compases', 'repertorio', 15, [
    learn('La forma más importante del blues', 'El blues de 12 compases usa tres acordes: 4 compases de A7, 2 de D7, 2 de A7, luego E7, D7, A7 y E7 para volver a empezar. Esta forma es la base del rock and roll.'),
    learn('Ritmo shuffle', 'El blues se toca con swing: las corcheas no son iguales, la primera es larga y la segunda corta: <i>taaa-ta, taaa-ta</i>, como un caballo galopando.'),
    song('blues12')
  ]);
  add(2, 'Tu primer riff', 'tecnica', 12, [
    learn('¿Qué es un riff?', 'Un riff es una frase corta y pegajosa que se repite. Muchos riffs famosos se tocan en una sola cuerda.'),
    notes(T('4:0 4:3 4:5 4:0 4:3 4:6 4:5 4:0 4:3 4:5 4:3 4:0'), 'Riff clásico en la 4ª cuerda: 0-3-5, 0-3-6-5, 0-3-5-3-0. Uno de los riffs más famosos del rock.', 80),
    song('nation')
  ]);
  add(2, 'Melodías en la primera posición', 'tecnica', 12, [
    notes(T('1:0 1:0 1:1 1:3 1:3 1:1 1:0 2:3 2:1 2:1 2:3 1:0 1:0 2:3 2:3'), 'Himno de la alegría (Beethoven, dominio público). Lee la tablatura y toca nota por nota.', 70),
    notes(T('3:0 3:0 3:2 3:0 2:1 2:0 3:0 3:0 3:2 3:0 2:3 2:1'), 'Cumpleaños feliz (primeras frases). ¡Ya puedes tocarlo en la próxima fiesta!', 80)
  ]);
  add(2, 'Acordes de potencia (power chords)', 'tecnica', 12, [
    learn('Power chords', 'Un power chord usa solo la raíz y la quinta: no es mayor ni menor. Se escribe con un 5: E5, A5, G5. Son el corazón del rock y el punk. Se mueven por el mástil con la misma forma.'),
    chord('E5', 'Dedo 1 y 2 (o 1 y 3) en el traste 2 de las cuerdas 5 y 4, con la 6ª al aire. Solo tres cuerdas.'),
    chord('A5', 'Lo mismo, una cuerda más abajo: 5ª al aire y traste 2 en 4ª y 3ª.'),
    learn('Silenciar con la palma', 'El <b>palm mute</b>: apoya el canto de la mano derecha sobre las cuerdas, justo encima del puente. El sonido se vuelve corto y grueso. ¡Pruébalo!'),
    song('spirit')
  ]);
  add(2, 'Acordes suspendidos', 'acordes', 12, [
    learn('Sus2 y sus4', 'Los acordes suspendidos cambian la tercera por una segunda o una cuarta. No son ni felices ni tristes: suenan abiertos y en movimiento. Los guitarristas los usan para adornar: D → Dsus4 → D → Dsus2.'),
    chord('Dsus4', 'Re con el dedo 4 en el traste 3 de la 1ª cuerda.'),
    chord('Dsus2', 'Re quitando el dedo de la 1ª cuerda: queda al aire.'),
    strum('D.DU.UDU', ['D', 'Dsus4', 'D', 'Dsus2'], 70, 'Adorna: D, Dsus4, D, Dsus2. ¿Lo reconoces de alguna canción?')
  ]);
  add(2, 'Dinámica y acentos', 'ritmo', 12, [
    learn('Tocar con emoción', 'La dinámica es tocar suave o fuerte. Un verso suave y un coro fuerte hacen que una canción respire. Y los <b>acentos</b> son golpes más fuertes en ciertos tiempos: acentuar el 2 y el 4 hace que todo suene con groove.'),
    strum('D.DU.UDU', ['Am', 'F', 'C', 'G'], 72, 'Toca suave dos vueltas, luego fuerte dos vueltas. Escucha cómo cambia la emoción. (Si no tienes F, usa Fmaj7).'),
    song('zombie')
  ]);
  add(2, 'El capo, tu súper poder', 'teoria', 14, [
    learn('¿Qué hace el capo?', 'El capo es una cejilla artificial: aprieta todas las cuerdas en un traste. Cada traste sube todo medio tono. Así puedes usar formas fáciles (G, C, D, Em) y sonar en la tonalidad original de la canción.'),
    learn('Cómo leer “capo 2”', 'Si una canción dice <b>capo 2</b> y forma de <b>G</b>, pones el capo en el traste 2 y haces la forma de Sol: suena La. En esta app eliges el capo y te mostramos las formas fáciles automáticamente.'),
    quiz('Con capo en el traste 2, si haces la forma de G, ¿qué acorde suena?', ['G', 'A', 'F', 'B'], 1, 'G sube dos semitonos (G → G# → A): suena La.'),
    quiz('¿Por qué usar capo?', ['Para afinar', 'Para usar formas fáciles en cualquier tonalidad', 'Para que suene más fuerte'], 1, 'El capo te deja cantar en tu tono usando los acordes que ya dominas.'),
    song('standby')
  ]);
  add(2, 'Wonderwall y los acordes “ancla”', 'acordes', 14, [
    learn('Acordes con dedos ancla', 'Algunas canciones dejan los dedos 3 y 4 fijos en las cuerdas 1 y 2, traste 3, mientras cambia el resto. Esas notas “ancla” unen los acordes y suenan muy modernas.'),
    chord('Em7', 'Como Em, añadiendo dedos 3 y 4 en el traste 3 de las cuerdas 2 y 1.'),
    chord('Cadd9', 'Como Do, pero con los dedos 3 y 4 en el traste 3 de las cuerdas 2 y 1.'),
    song('wonderwall')
  ]);
  add(2, 'Repertorio del nivel', 'repertorio', 20, [
    say('Hoy eliges: toca dos canciones de la sección Canciones que te gusten. El objetivo es divertirte y terminar cada canción sin detenerte, aunque haya errores.'),
    timer(15, 'Toca tus canciones favoritas. Si te equivocas, no te detengas: sigue con el ritmo. Esa es la regla de oro para tocar con otros.'),
    say('¡Nivel 2 completo! Ya tocas canciones enteras. Lo que viene te va a volar la cabeza: entender por qué la música funciona.')
  ]);

  /* ================= NIVEL 3 · TEORÍA QUE SUENA ================= */
  add(3, 'Las 12 notas', 'teoria', 12, [
    learn('El alfabeto musical', 'Solo hay 12 notas: <b>Do, Do♯, Re, Re♯, Mi, Fa, Fa♯, Sol, Sol♯, La, La♯, Si</b> y vuelve a empezar. Entre Mi–Fa y Si–Do no hay sostenido. En inglés: C D E F G A B. Un ♯ (sostenido) sube medio tono y un ♭ (bemol) lo baja: Do♯ y Re♭ son la misma nota.', 'notes12'),
    learn('Un traste = medio tono', 'Cada traste sube la nota medio tono (un semitono). Dos trastes = un tono.'),
    quiz('¿Qué nota hay entre Mi y Fa?', ['Mi♯', 'Ninguna, están a medio tono', 'Fa♭'], 1, 'Mi–Fa y Si–Do están a medio tono: no hay nota intermedia.'),
    quiz('¿Re♯ es la misma nota que…?', ['Mi♭', 'Do♯', 'Fa'], 0, 'Son la misma nota con dos nombres (notas enarmónicas).')
  ]);
  add(3, 'Las notas en la 6ª y 5ª cuerda', 'teoria', 14, [
    learn('El mapa del mástil', 'Si conoces las notas de las cuerdas 6 y 5, puedes encontrar cualquier acorde con cejilla. En la 6ª: Mi(0), Fa(1), Sol(3), La(5), Si(7), Do(8), Re(10), Mi(12). En la 5ª: La(0), Si(2), Do(3), Re(5), Mi(7), Fa(8), Sol(10), La(12). Los puntos del mástil (3, 5, 7, 9, 12) son tus señales.', 'fretboard'),
    notes(T('6:0 6:1 6:3 6:5 6:7 6:8 6:10 6:12'), 'Recorre la 6ª cuerda diciendo el nombre de cada nota en voz alta: Mi, Fa, Sol, La, Si, Do, Re, Mi.', 60),
    notes(T('5:0 5:2 5:3 5:5 5:7 5:8 5:10 5:12'), 'Ahora la 5ª: La, Si, Do, Re, Mi, Fa, Sol, La.', 60)
  ]);
  add(3, 'Intervalos: la distancia entre notas', 'oido', 12, [
    learn('¿Qué es un intervalo?', 'Es la distancia entre dos notas. Los más importantes: <b>3ª mayor</b> (4 semitonos, alegre), <b>3ª menor</b> (3, triste), <b>5ª justa</b> (7, firme y poderosa) y <b>octava</b> (12, la misma nota más aguda).'),
    ear('interval', 6),
    quiz('¿Cuántos semitonos tiene una quinta justa?', ['5', '7', '4', '12'], 1, 'La quinta justa son 7 semitonos: es la base del power chord.')
  ]);
  add(3, 'La escala mayor', 'teoria', 14, [
    learn('La fórmula', 'La escala mayor sigue la fórmula <b>T T S T T T S</b> (tono, tono, semitono…). Desde Do: Do Re Mi Fa Sol La Si Do. Es el “do re mi” que todos conocemos.', 'scale'),
    scale('Do mayor', C_MAJ, 'Escala de Do mayor en primera posición. Despacio y parejo.', 60),
    ear('pitch', 6)
  ]);
  add(3, 'Tonalidades y acordes de la tonalidad', 'teoria', 15, [
    learn('Cada nota de la escala tiene su acorde', 'Si construyes un acorde sobre cada nota de la escala mayor obtienes: <b>I mayor, ii menor, iii menor, IV mayor, V mayor, vi menor, vii disminuido</b>. En Do: C, Dm, Em, F, G, Am, Bdim. En Sol: G, Am, Bm, C, D, Em, F♯dim.'),
    learn('Por qué funciona', 'Por eso C, G, Am y F suenan tan bien juntos: son de la misma familia (Do mayor). Si sabes la tonalidad de una canción, sabes qué acordes esperar.'),
    quiz('En Sol mayor, ¿cuál es el acorde V?', ['C', 'D', 'Em', 'A'], 1, 'G(I) A(ii) B(iii) C(IV) D(V).'),
    quiz('¿Qué acorde es el vi en Do mayor?', ['Am', 'Em', 'Dm', 'F'], 0, 'C D E F G A: la sexta nota es La → Am.')
  ]);
  add(3, 'Números de Nashville y transponer', 'teoria', 14, [
    learn('Pensar en números', 'Los músicos de sesión escriben las progresiones como números: <b>I–V–vi–IV</b> es la progresión pop más famosa. En Do es C–G–Am–F; en Sol es G–D–Em–C. Así puedes cambiar de tonalidad al instante.'),
    learn('Transponer', 'Transponer es subir o bajar todos los acordes la misma distancia. Si una canción en La te queda muy aguda para cantar, bájala a Sol: cada acorde baja un tono.'),
    quiz('I–V–vi–IV en Re mayor es…', ['D A Bm G', 'D G A Bm', 'D A Em G'], 0, 'Re(I) La(V) Si menor(vi) Sol(IV).'),
    song('perfect')
  ]);
  add(3, 'Oído: mayor, menor y séptima', 'oido', 12, [
    ear('majmin', 8),
    ear('chordq', 6),
    say('Entrenar el oído es como entrenar la vista: al principio cuesta distinguir, y de repente lo escuchas en todas partes.')
  ]);
  add(3, 'Ritmos con semicorcheas', 'ritmo', 12, [
    learn('Contar 1 e y a', 'Las semicorcheas dividen cada pulso en cuatro: <b>1 e y a 2 e y a</b>. La mano se mueve el doble de rápido, pero más corto. Es la base del funk y del pop moderno.'),
    strum('DUDUDUDU', ['Em'], 50, 'A 50 BPM, piensa cada abajo–arriba como dos semicorcheas.'),
    song('shape')
  ]);
  add(3, 'Repaso de teoría', 'teoria', 12, [
    quiz('¿Cuántas notas diferentes existen?', ['7', '12', '8', '24'], 1, '12 notas, que se repiten en octavas.'),
    quiz('La fórmula de la escala mayor es…', ['T T S T T T S', 'T S T T S T T', 'S T T T S T T'], 0, 'Tono, tono, semitono, tono, tono, tono, semitono.'),
    quiz('Con capo 4 y forma de Am, ¿qué acorde suena?', ['C♯m', 'Bm', 'Dm', 'Em'], 0, 'A sube 4 semitonos: A → A♯ → B → C → C♯.'),
    say('¡Nivel 3 completo! Ahora entiendes la música por dentro.')
  ]);

  /* ================= NIVEL 4 · LA CEJILLA ================= */
  add(4, 'Preparando la cejilla', 'tecnica', 12, [
    learn('Qué es la cejilla', 'En la cejilla el dedo 1 pisa varias cuerdas a la vez. El truco no es la fuerza: es usar el <b>lado</b> del índice (un poco girado hacia la cabeza), mantener el codo cerca del cuerpo y dejar que el peso del brazo haga el trabajo.'),
    notes(T('1:1 2:1 3:1'), 'Mini‑cejilla: dedo 1 acostado en el traste 1 sobre las cuerdas 1, 2 y 3. Toca cada cuerda: deben sonar limpias.', 50),
    chord('Fmaj7', 'Repasa Fmaj7; ahora intenta acostar el dedo 1 sobre las cuerdas 1 y 2 a la vez.')
  ]);
  add(4, 'El Fa completo', 'acordes', 15, [
    chord('F', 'Cejilla en el traste 1 con el dedo 1 y la forma de Mi con los dedos 2, 3 y 4. Toca cuerda por cuerda y corrige las que zumban.'),
    learn('Paciencia', 'El Fa es el gran reto de todo guitarrista: a casi todos nos tomó semanas. Practícalo 2–3 minutos al día y nunca más de eso si duele. Un día, de pronto, sonará.'),
    changes('C', 'F', 15)
  ]);
  add(4, 'Si menor', 'acordes', 14, [
    chord('Bm', 'Cejilla en el traste 2 desde la 5ª cuerda, y la forma de Am dos trastes más arriba con los dedos 2, 3 y 4.'),
    changes('G', 'Bm', 15), changes('D', 'Bm', 15)
  ]);
  add(4, 'Acordes móviles: forma de Mi', 'acordes', 14, [
    learn('Una forma, 12 acordes', 'La cejilla forma de Mi (como el Fa) se puede mover: la raíz está en la 6ª cuerda. En el traste 3 es Sol, en el 5 es La, en el 7 es Si. Usa el mapa de la 6ª cuerda que ya aprendiste.'),
    chord('Gm', 'Forma de Mi menor con cejilla en el traste 3: Sol menor.'),
    chord('F#m', 'Cejilla en el traste 2, forma de Mi menor: Fa♯ menor.'),
    song('standby')
  ]);
  add(4, 'Acordes móviles: forma de La', 'acordes', 14, [
    learn('Raíz en la 5ª cuerda', 'La forma de La con cejilla tiene la raíz en la 5ª cuerda. Traste 1 = Si♭, traste 2 = Si, traste 3 = Do. Con las dos formas (Mi y La) puedes tocar cualquier acorde mayor o menor.'),
    chord('B', 'Cejilla en el traste 2 y los dedos 2, 3 y 4 en el traste 4 (o una mini‑cejilla con el dedo 3).'),
    chord('Cm', 'Forma de La menor con cejilla en el traste 3: Do menor.'),
    song('creep')
  ]);
  add(4, 'Cambios con cejilla', 'acordes', 15, [
    changes('F', 'G', 15), changes('Bm', 'A', 15),
    song('hotel')
  ]);
  add(4, 'Repaso del nivel', 'repertorio', 15, [
    quiz('¿Dónde está la raíz en la forma de Mi con cejilla?', ['En la 6ª cuerda', 'En la 5ª cuerda', 'En la 1ª cuerda'], 0, 'En la 6ª: por eso conocer sus notas es clave.'),
    quiz('Cejilla forma de La en el traste 5 (menor) es…', ['Dm', 'Em', 'Am', 'Cm'], 0, 'En la 5ª cuerda, el traste 5 es Re: Re menor.'),
    song('despacito'),
    say('¡Dominaste la cejilla! Este es uno de los saltos más grandes de todo el camino.')
  ]);

  /* ================= NIVEL 5 · DEDOS QUE CANTAN ================= */
  add(5, 'P, I, M, A', 'tecnica', 12, [
    learn('Los dedos de la mano derecha', 'En fingerstyle: <b>p</b> pulgar (cuerdas 6, 5, 4), <b>i</b> índice (3ª), <b>m</b> medio (2ª), <b>a</b> anular (1ª). Cada dedo tiene su cuerda. La mano flota sobre la boca, relajada.'),
    notes(T('5:3 3:0 2:1 1:0 2:1 3:0'), 'Arpegio en Do: p en la 5ª, luego i, m, a, m, i. Mantén el acorde de Do pisado.', 60),
    notes(T('6:0 3:0 2:0 1:0 2:0 3:0'), 'Arpegio en Em: p en la 6ª, i, m, a, m, i.', 60)
  ]);
  add(5, 'Patrones de arpegio', 'tecnica', 14, [
    notes(T('5:0 3:2 2:1 1:0 2:1 3:2'), 'Am arpegiado (p-i-m-a-m-i).', 64),
    notes(T('4:0 3:2 2:3 1:2 2:3 3:2'), 'D arpegiado desde la 4ª cuerda.', 64),
    song('hallelujah')
  ]);
  add(5, 'Travis picking', 'tecnica', 15, [
    learn('El bajo alternado', 'En el Travis picking el pulgar alterna entre dos cuerdas graves como un bajo constante (6ª y 4ª en Em/G; 5ª y 4ª en C), mientras los dedos tocan melodía encima. Es el sonido del folk y el country.'),
    notes(T('5:3 4:2 5:3 4:2'), 'Solo el pulgar en Do: 5ª, 4ª, 5ª, 4ª. Constante como un reloj.', 70),
    notes(T('5:3 2:1 4:2 3:0 5:3 2:1 4:2 3:0'), 'Pulgar + dedos: bajo, aguda, bajo, media… en Do.', 66),
    timer(5, 'Practica el patrón en C, G y Am cambiando cada 4 tiempos. Empieza muy lento.')
  ]);
  add(5, 'Melodía y acompañamiento', 'tecnica', 15, [
    learn('Tocar dos cosas a la vez', 'El fingerstyle hace sonar el bajo y la melodía al mismo tiempo. Empieza tocando la melodía sola, luego el bajo solo, y por último únelos muy despacio.'),
    notes(T('6:0 1:0 4:2 1:0 5:2 2:0 4:2 2:0'), 'Ejercicio: bajo en las cuerdas graves y notas de la melodía en las agudas, en Em.', 60),
    song('fixyou')
  ]);
  add(5, 'Repaso fingerstyle', 'repertorio', 15, [
    timer(10, 'Elige una canción que ya rasgueas y tócala arpegiada con p-i-m-a. Los mismos acordes cambian totalmente de color.'),
    say('¡Nivel 5 completo! Tus dedos ya cantan.')
  ]);

  /* ================= NIVEL 6 · GUITARRA SOLISTA ================= */
  add(6, 'La pentatónica menor', 'tecnica', 15, [
    learn('La escala del rock y el blues', 'La pentatónica menor tiene 5 notas y casi no tiene notas “equivocadas”: por eso es la escala de improvisación favorita. La forma 1 de La menor empieza en el traste 5 de la 6ª cuerda.', 'scale'),
    scale('Pentatónica de La menor', PENTA_A, 'Sube nota por nota: dedo 1 en el traste 5 y dedo 4 (o 3) en los trastes 7 y 8.', 60),
    scale('Pentatónica de Mi menor', PENTA_E, 'La misma forma con cuerdas al aire: Mi menor.', 60)
  ]);
  add(6, 'Púa alternada', 'tecnica', 12, [
    learn('Abajo–arriba', 'Púa alternada: una nota hacia abajo, la siguiente hacia arriba, siempre. Es la base de la velocidad. Movimientos pequeños desde la muñeca.'),
    notes(T('1:5 1:5 1:5 1:5 1:8 1:8 1:8 1:8 2:5 2:5 2:5 2:5 2:8 2:8 2:8 2:8'), 'Cada nota cuatro veces con púa alternada.', 70),
    scale('Pentatónica de La menor', PENTA_A, 'Toda la escala con púa alternada, al ritmo del metrónomo.', 80)
  ]);
  add(6, 'Hammer-on y pull-off', 'tecnica', 12, [
    learn('Ligados', '<b>Hammer-on</b>: tocas una nota y “martillas” otro dedo más arriba sin volver a tocar la cuerda. <b>Pull-off</b>: lo contrario, tiras del dedo hacia abajo para que suene la nota de atrás. Dan fluidez a los solos.'),
    notes(T('3:5 3:7 3:5 2:5 2:8 2:5'), 'Practica ligados: 5→7 (hammer), 7→5 (pull-off) en la 3ª cuerda; luego 5→8→5 en la 2ª.', 60)
  ]);
  add(6, 'Slides y vibrato', 'tecnica', 12, [
    learn('Deslizar y hacer vibrar', 'El <b>slide</b> desliza el dedo de un traste a otro sin soltar la cuerda. El <b>vibrato</b> hace oscilar la nota moviendo el dedo arriba y abajo: es la “voz” del guitarrista. Un buen vibrato es lento y parejo.'),
    notes(T('3:7 3:9 3:7 2:8 2:10'), 'Slides en la 3ª cuerda (7→9→7) y en la 2ª (8→10). Termina con vibrato en el 10.', 60)
  ]);
  add(6, 'Bends', 'tecnica', 12, [
    learn('Estirar la cuerda', 'En un bend empujas la cuerda hacia arriba para subir la nota. Usa tres dedos juntos para tener fuerza, y gira la muñeca como abriendo una perilla. En guitarra acústica los bends son más cortos (medio tono): está bien.'),
    notes(T('3:7 3:9 2:8 2:10'), 'Toca el traste 7 de la 3ª y luego el 9: ese es el tono al que debe llegar tu bend desde el 7. Luego haz el bend y compara.', 50)
  ]);
  add(6, 'Tu primer solo de blues', 'creatividad', 15, [
    learn('La escala de blues', 'Si agregas una nota a la pentatónica (la “blue note”, la quinta disminuida) obtienes la escala de blues. Esa nota tensa es el alma del blues.'),
    scale('Blues en La', BLUES_A, 'Escala de blues en La, forma 1.', 60),
    timer(6, 'Improvisa sobre el blues: toca frases cortas, deja silencios, repite lo que te guste. No hay errores, solo decisiones.', 45)
  ]);
  add(6, 'Frases y licks', 'creatividad', 15, [
    learn('Pensar como cantante', 'Un buen solo se parece a una conversación: pregunta (frase que sube) y respuesta (frase que resuelve en la nota raíz). Toca frases que podrías cantar.'),
    notes(T('2:8 2:5 3:7 3:5 4:7 4:5 5:7 6:5'), 'Lick descendente clásico en La menor pentatónica.', 70),
    timer(6, 'Pregunta y respuesta: toca 2 compases y responde con 2 compases que terminen en La.', 45)
  ]);
  add(6, 'Repaso solista', 'creatividad', 15, [
    song('blues12'),
    say('¡Nivel 6! Ya puedes improvisar. Eso es libertad musical.')
  ]);

  /* ================= NIVEL 7 · ARMONÍA INTERMEDIA ================= */
  add(7, 'Tríadas en las cuerdas agudas', 'teoria', 14, [
    learn('Acordes pequeños', 'Una tríada son 3 notas: raíz, tercera y quinta. En las cuerdas 1, 2 y 3 forman acordes pequeños y brillantes, ideales para tocar con otro guitarrista o para el reggae y el funk.'),
    notes(T('3:0 2:1 1:0'), 'Tríada de Do en segunda inversión (la quinta, Sol, abajo): Sol-Do-Mi en las cuerdas 3-2-1.', 60),
    notes(T('3:5 2:5 1:3'), 'Do en posición fundamental, más arriba en el mástil: Do-Mi-Sol.', 60),
    notes(T('3:9 2:8 1:8'), 'Do en primera inversión (la tercera, Mi, abajo): Mi-Sol-Do.', 60)
  ]);
  add(7, 'El sistema CAGED', 'teoria', 15, [
    learn('Cinco formas, un mástil', 'CAGED dice que cualquier acorde se toca con las 5 formas abiertas C, A, G, E, D movidas por el mástil. Por ejemplo, Do se puede tocar como forma de C (traste 0), de A (traste 3), de G (traste 5), de E (traste 8) y de D (traste 10). Esas formas se conectan como piezas de un rompecabezas.', 'fretboard'),
    quiz('En CAGED, el Do con forma de A tiene cejilla en el traste…', ['1', '3', '5', '8'], 1, 'La raíz Do en la 5ª cuerda está en el traste 3.'),
    chord('C', 'Forma de C abierta. Ahora busca Do con forma de A (cejilla traste 3) y de E (cejilla traste 8).')
  ]);
  add(7, 'Acordes de séptima mayor y menor', 'acordes', 14, [
    chord('Cmaj7', 'Do quitando el dedo 1: la 2ª suena al aire. Suena suave y elegante.'),
    chord('Am7', 'La menor quitando el dedo 3.'),
    chord('Dm7', 'Re menor con una mini‑cejilla en el traste 1 de las cuerdas 1 y 2.'),
    strum('D.DU.UDU', ['Cmaj7', 'Am7', 'Dm7', 'G7'], 70, 'Progresión I–vi–ii–V con séptimas. Suena a balada romántica.')
  ]);
  add(7, 'Inversiones y bajos', 'acordes', 14, [
    learn('Acordes con barra', 'G/B significa: acorde de Sol con Si en el bajo. Las inversiones crean líneas de bajo que caminan suavecito: G → G/B → C.'),
    chord('G/B', 'Sol con Si en el bajo: dedo 1 en el traste 2 de la 5ª, y no toques la 6ª.'),
    chord('D/F#', 'Re con Fa♯ en el bajo: el pulgar o el dedo 1 pisa el traste 2 de la 6ª.'),
    strum('D.DU.UDU', ['G', 'D/F#', 'Em', 'C'], 70, 'G, D/F♯, Em, C: escucha cómo el bajo baja: Sol, Fa♯, Mi, Do.')
  ]);
  add(7, 'Funciones armónicas', 'teoria', 12, [
    learn('Reposo, tensión y movimiento', 'Los acordes cumplen funciones: <b>tónica</b> (I, vi: reposo, casa), <b>subdominante</b> (IV, ii: salir de casa) y <b>dominante</b> (V, V7: tensión que quiere volver). Casi toda la música es un viaje: casa → salida → tensión → casa.'),
    quiz('¿Qué acorde crea más tensión hacia Do mayor?', ['F', 'G7', 'Am', 'C'], 1, 'G7 es el dominante: su séptima pide resolver en Do.'),
    ear('chordq', 6)
  ]);
  add(7, 'Repaso de armonía', 'repertorio', 15, [
    song('imagine'),
    say('¡Nivel 7! Tu mano izquierda ya habla un idioma rico en colores.')
  ]);

  /* ================= NIVEL 8 · ESTILOS DEL MUNDO ================= */
  add(8, 'Reggae: el skank', 'ritmo', 12, [
    learn('Tocar en el contratiempo', 'En el reggae la guitarra toca acordes cortos en los tiempos 2 y 4 (o en cada “y”), silenciándolos enseguida con la mano izquierda. Es un golpe seco: <i>chak</i>.'),
    strum('..D...D.', ['Am', 'D'], 72, 'Golpes cortos solo en el 2 y el 4. Silencia levantando un poco los dedos.'),
    song('nowoman')
  ]);
  add(8, 'Funk: semicorcheas y ghost notes', 'ritmo', 12, [
    learn('Groove', 'En el funk la mano derecha no para de moverse en semicorcheas, y muchas son “ghost notes”: rasgueos apagados (cuerdas silenciadas con la mano izquierda) que suenan como percusión.'),
    strum('DUDUDUDU', ['Em7'], 80, 'Semicorcheas continuas en Em7, alternando golpes sonoros y apagados.')
  ]);
  add(8, 'Bossa nova', 'ritmo', 14, [
    learn('El balanceo brasileño', 'En la bossa nova el pulgar toca el bajo en los tiempos 1 y 3 (y sus anticipaciones), y los dedos i-m-a pellizcan el acorde con síncopas. Usa acordes de séptima: Am7, Dm7, Gmaj7, Cmaj7.'),
    song('bossa')
  ]);
  add(8, 'Cumbia', 'ritmo', 14, [
    learn('El ritmo de Colombia para el mundo', 'La cumbia en guitarra marca el bajo en el tiempo 1 y el acorde corto en el contratiempo: <i>bum‑chi, bum‑chi</i>. Suena alegre y bailable, y nació en la costa caribe colombiana.'),
    song('cumbia')
  ]);
  add(8, 'Vallenato', 'ritmo', 14, [
    learn('Paseo vallenato', 'El vallenato (acordeón, caja y guacharaca) en guitarra se acompaña con un rasgueo que imita la guacharaca: bajo en el 1 y rasgueos cortos rápidos. Las progresiones suelen ser I–IV–V.'),
    song('vallenato')
  ]);
  add(8, 'Rumba flamenca', 'ritmo', 14, [
    learn('El ventilador', 'La rumba usa un rasgueo con golpe (la mano golpea las cuerdas para apagarlas) en el 2 y el 4. El “ventilador” es un rasgueo circular de la mano. Empieza muy lento.'),
    strum('D.DUXUDU', ['Am', 'G', 'F', 'E'], 80, 'Am, G, F, E: la cadencia andaluza. La X es un golpe apagado con la palma. (Si no tienes F, usa Fmaj7).')
  ]);
  add(8, 'Balada y bolero', 'ritmo', 14, [
    learn('Arpegios con sentimiento', 'El bolero y la balada usan acordes de séptima y novena con arpegios suaves. El bolero tiene un ritmo característico de bajo en el 1 y acordes sincopados.'),
    strum('D..DU.D.', ['Am7', 'Dm7', 'G7', 'Cmaj7'], 66, 'Ritmo de bolero con ii–V–I en Do.')
  ]);
  add(8, 'Repaso: estilos', 'repertorio', 15, [
    timer(10, 'Toca la misma progresión (Am – Dm – G – C) en tres estilos distintos: balada, cumbia y reggae.'),
    say('¡Nivel 8! Ya hablas varios dialectos musicales.')
  ]);

  /* ================= NIVEL 9 · AVANZADO ================= */
  add(9, 'Escala mayor en todo el mástil', 'tecnica', 15, [
    scale('Sol mayor (2 octavas)', G_MAJ, 'Escala de Sol mayor en segunda posición, dos octavas. Usa un dedo por traste.', 70),
    learn('Un dedo por traste', 'En posición, cada dedo cuida un traste: el dedo 1 el traste 2, el dedo 2 el 3, el dedo 3 el 4 y el dedo 4 el 5. Así la mano casi no se mueve.')
  ]);
  add(9, 'Modos: dórico y mixolidio', 'teoria', 15, [
    learn('Los colores de los modos', 'Los modos son la escala mayor empezando en otra nota. El <b>dórico</b> (desde el 2º grado) es menor con una sexta brillante: suena a jazz, funk y Santana. El <b>mixolidio</b> (desde el 5º grado) es mayor con séptima menor: suena a blues‑rock y música de la costa.'),
    scale('La menor natural (eólico)', A_MIN_NAT, 'Primero la escala menor natural de La, para comparar.', 70),
    timer(6, 'Improvisa sobre un bordón de Re usando las notas de Do mayor: eso es Re dórico. Escucha el color.', 50)
  ]);
  add(9, 'Arpegios', 'tecnica', 14, [
    learn('Tocar el acorde nota por nota', 'Un arpegio es tocar las notas de un acorde por separado. En un solo, tocar el arpegio del acorde que suena hace que cada nota “encaje” perfecto.'),
    notes(T('5:3 4:2 3:0 2:1 1:0 1:3'), 'Arpegio de Do mayor: Do, Mi, Sol, Do, Mi, Sol.', 70),
    notes(T('6:5 5:3 5:7 4:7 3:5 2:5 1:5'), 'Arpegio de La menor en la posición 5.', 70)
  ]);
  add(9, 'Jazz: ii–V–I', 'acordes', 15, [
    learn('La progresión del jazz', 'ii–V–I (Dm7 – G7 – Cmaj7 en Do) es la columna vertebral del jazz y el bolero. Practicarla en varias tonalidades te abre las puertas de la armonía avanzada.'),
    song('iivi')
  ]);
  add(9, 'Armónicos y percusión', 'tecnica', 12, [
    learn('Sonidos de campana', 'Un <b>armónico natural</b> se toca rozando (sin pisar) la cuerda justo encima del traste 12, 7 o 5 y soltando enseguida. La <b>percusión</b>: golpear la caja o las cuerdas con la mano derecha, como en el pop acústico moderno.'),
    timer(5, 'Toca armónicos en los trastes 12, 7 y 5 de todas las cuerdas. Luego alterna rasgueo y golpe en la caja.')
  ]);
  add(9, 'Afinaciones abiertas', 'tecnica', 14, [
    learn('Drop D, DADGAD y Sol abierto', 'En <b>Drop D</b> bajas la 6ª cuerda a Re: power chords con un dedo y un sonido enorme. <b>DADGAD</b> suena celta y modal. <b>Sol abierto</b> (D G D G B D) es el sonido del slide y del rock clásico. Cambia la afinación en el afinador de la app.'),
    tune(),
    timer(6, 'Explora la afinación que elegiste: toca cuerdas al aire y busca acordes moviendo un solo dedo.')
  ]);
  add(9, 'Repaso avanzado', 'repertorio', 15, [
    quiz('¿Desde qué grado de la escala mayor empieza el modo dórico?', ['1º', '2º', '5º', '6º'], 1, 'Dórico = 2º grado; mixolidio = 5º; eólico (menor natural) = 6º.'),
    quiz('¿Qué es un arpegio?', ['Un acorde con cejilla', 'Las notas de un acorde tocadas por separado', 'Una escala de 5 notas'], 1, 'Por eso suenan tan bien sobre su acorde.'),
    say('¡Nivel 9! Estás en territorio de músico serio.')
  ]);

  /* ================= NIVEL 10 · MAESTRÍA ================= */
  add(10, 'Improvisar con notas del acorde', 'creatividad', 15, [
    learn('Apuntar a las notas del acorde', 'El secreto de los grandes solistas: mientras usan la escala, caen en una nota del acorde (raíz, tercera o quinta) cuando cambia la armonía. Así el solo “dibuja” la progresión.'),
    timer(8, 'Improvisa sobre Am – G – F – E. Al cambiar el acorde, cae en una de sus notas.', 45)
  ]);
  add(10, 'Velocidad con método', 'tecnica', 15, [
    learn('El método del metrónomo', 'Busca la velocidad máxima a la que tocas algo <b>perfecto y relajado</b>. Practica ahí. Cuando salga 3 veces seguidas, sube 4–5 BPM. Si se ensucia, baja. Más vale lento y limpio: el cerebro aprende lo que repites.'),
    scale('Pentatónica de La menor', PENTA_A, 'Toca la escala a tu velocidad cómoda y después súbela de a poco.', 90)
  ]);
  add(10, 'Sacar canciones de oído', 'oido', 15, [
    learn('Transcribir', 'Transcribir es el ejercicio más poderoso para tu oído: escucha una frase corta, cántala, y búscala en la guitarra. Empieza por la nota del bajo de cada acorde, y luego decide si el acorde es mayor o menor.'),
    ear('interval', 8),
    timer(10, 'Elige una canción que te guste y saca de oído su primer acorde y su primera frase. Usa la nota del bajo como guía.')
  ]);
  add(10, 'Componer tu canción', 'creatividad', 20, [
    learn('Tu primera canción propia', 'Elige una tonalidad, escoge 4 acordes de su familia (por ejemplo I–V–vi–IV), inventa un ritmo y tararea una melodía encima. Una canción simple y sincera vale más que una complicada.'),
    timer(15, 'Escribe tu progresión, grábate con el celular y escúchate. ¡Felicidades: compusiste música!')
  ]);
  add(10, 'Tocar en vivo y grabarte', 'repertorio', 15, [
    learn('Del cuarto al escenario', 'Grabarte es el mejor maestro: escuchas cosas que mientras tocas no notas. Toca para alguien de confianza: los nervios bajan con la práctica. Y recuerda: el público no nota los errores si tú sigues tocando con ritmo.'),
    timer(10, 'Graba una canción completa de principio a fin, sin detenerte.')
  ]);
  add(10, 'Tu plan para seguir creciendo', 'teoria', 12, [
    learn('Practicar como experto', 'Las investigaciones sobre aprendizaje musical coinciden: progresa más quien practica con <b>objetivos concretos</b>, se <b>autoevalúa</b>, corrige errores con calma y practica <b>seguido</b> (mejor 20 minutos diarios que 3 horas un domingo). Divide tu práctica: técnica, repertorio, oído y creatividad.'),
    say('Completaste el curso entero. Ya no eres alguien que aprende guitarra: eres guitarrista. Sigue tocando todos los días: la música nunca se termina.')
  ]);

  /* ================= CANCIONES ================= */
  // c: compases (cada palabra = 1 compás; "G:2" = 2 tiempos). Solo progresiones de acordes (sin letras).
  const SONGS = [
    { id: 'primera', t: 'Mi primera canción', a: 'Cuerda', g: ['Ejercicio'], lvl: 1, bpm: 64, bpb: 4, strum: 'D.D.D.D.', key: 'Em', sec: [['Verso', 'Em Em Am Am Em Em Am Am'], ['Coro', 'Am Am Em Em Am Am Em Em']] },
    { id: 'birds', t: 'Three Little Birds', a: 'Bob Marley', g: ['Reggae'], lvl: 1, bpm: 74, bpb: 4, strum: '..D...D.', key: 'A', sec: [['Coro', 'A A D A A A D A'], ['Verso', 'A E A D A E D A']] },
    { id: 'knockin', t: "Knockin' on Heaven's Door", a: 'Bob Dylan', g: ['Rock', 'Folk', 'Clásicos'], lvl: 1, bpm: 68, bpb: 4, strum: 'D.DU.UDU', key: 'G', sec: [['Verso', 'G D Am Am G D C C'], ['Coro', 'G D Am Am G D C C']] },
    { id: 'standby', t: 'Stand By Me', a: 'Ben E. King', g: ['Soul', 'Clásicos'], lvl: 2, bpm: 118, bpb: 4, strum: 'D.DU.UDU', key: 'A', sec: [['Verso', 'A A F#m F#m D E A A'], ['Coro', 'A A F#m F#m D E A A']] },
    { id: 'letitbe', t: 'Let It Be', a: 'The Beatles', g: ['Pop', 'Rock', 'Clásicos'], lvl: 2, bpm: 72, bpb: 4, strum: 'D.D.D.DU', key: 'C', sec: [['Verso', 'C G Am F C G F C'], ['Coro', 'Am G F C C G F C']] },
    { id: 'zombie', t: 'Zombie', a: 'The Cranberries', g: ['Rock'], lvl: 2, bpm: 84, bpb: 4, strum: 'D.DU.UDU', key: 'Em', sec: [['Verso', 'Em C G D Em C G D']] },
    { id: 'perfect', t: 'Perfect', a: 'Ed Sheeran', g: ['Pop', 'Balada'], lvl: 2, bpm: 63, bpb: 3, strum: 'D.DUDU', key: 'Ab', sec: [['Verso', 'Ab Ab Fm Fm Db Db Eb Eb']] },
    { id: 'someonelike', t: 'Someone Like You', a: 'Adele', g: ['Pop', 'Balada'], lvl: 2, bpm: 67, bpb: 4, strum: 'DUDUDUDU', key: 'A', sec: [['Verso', 'A E/G# F#m D']] },
    { id: 'loved', t: 'Someone You Loved', a: 'Lewis Capaldi', g: ['Pop', 'Balada'], lvl: 2, bpm: 110, bpb: 4, strum: 'D.D.D.D.', key: 'Db', sec: [['Verso', 'Db Ab Bbm Gb']] },
    { id: 'counting', t: 'Counting Stars', a: 'OneRepublic', g: ['Pop'], lvl: 2, bpm: 122, bpb: 4, strum: 'D.DU.UDU', key: 'C#m', sec: [['Verso', 'C#m E B A']] },
    { id: 'riptide', t: 'Riptide', a: 'Vance Joy', g: ['Pop', 'Folk', 'Indie'], lvl: 2, bpm: 101, bpb: 4, strum: 'D.DU.UDU', key: 'Am', sec: [['Verso', 'Am G C C Am G C C']] },
    { id: 'wonderwall', t: 'Wonderwall', a: 'Oasis', g: ['Rock', 'Pop'], lvl: 2, bpm: 87, bpb: 4, strum: 'DUDUDUDU', key: 'F#m', sec: [['Verso', 'F#m7 A Esus4 B7sus4']] },
    { id: 'hallelujah', t: 'Hallelujah', a: 'Leonard Cohen', g: ['Folk', 'Balada', 'Clásicos'], lvl: 3, bpm: 56, bpb: 3, strum: 'D.DUDU', key: 'C', sec: [['Verso', 'C Am C Am F G C G']] },
    { id: 'nowoman', t: 'No Woman, No Cry', a: 'Bob Marley', g: ['Reggae'], lvl: 2, bpm: 76, bpb: 4, strum: '..D...D.', key: 'C', sec: [['Coro', 'C G Am F C F C G']] },
    { id: 'despacito', t: 'Despacito', a: 'Luis Fonsi', g: ['Latino', 'Reguetón', 'Pop'], lvl: 2, bpm: 89, bpb: 4, strum: 'D.DU.UDU', key: 'Bm', sec: [['Coro', 'Bm G D A']] },
    { id: 'labamba', t: 'La Bamba', a: 'Tradicional mexicana', g: ['Latino', 'Rock', 'Tradicional'], lvl: 1, bpm: 140, bpb: 4, strum: 'D.DU.UDU', key: 'C', sec: [['Todo', 'C F G G']] },
    { id: 'shape', t: 'Shape of You', a: 'Ed Sheeran', g: ['Pop'], lvl: 3, bpm: 96, bpb: 4, strum: 'DUDUDUDU', key: 'C#m', sec: [['Verso', 'C#m F#m A B']] },
    { id: 'vivavida', t: 'Viva la Vida', a: 'Coldplay', g: ['Pop', 'Rock'], lvl: 2, bpm: 138, bpb: 4, strum: 'D.DU.UDU', key: 'Ab', sec: [['Verso', 'Db Eb Ab Fm']] },
    { id: 'fixyou', t: 'Fix You', a: 'Coldplay', g: ['Pop', 'Rock', 'Balada'], lvl: 3, bpm: 69, bpb: 4, strum: 'D.D.D.D.', key: 'Eb', sec: [['Verso', 'Eb Gm Cm Bb']] },
    { id: 'creep', t: 'Creep', a: 'Radiohead', g: ['Rock', 'Indie'], lvl: 4, bpm: 92, bpb: 4, strum: 'D.DU.UDU', key: 'G', sec: [['Verso', 'G B C Cm']] },
    { id: 'hotel', t: 'Hotel California', a: 'Eagles', g: ['Rock', 'Clásicos'], lvl: 4, bpm: 74, bpb: 4, strum: 'D.DU.UDU', key: 'Bm', sec: [['Verso', 'Bm F# A E G D Em F#']] },
    { id: 'alabama', t: 'Sweet Home Alabama', a: 'Lynyrd Skynyrd', g: ['Rock', 'Clásicos'], lvl: 2, bpm: 98, bpb: 4, strum: 'D.DU.UDU', key: 'D', sec: [['Riff', 'D:2 C:2 G G']] },
    { id: 'spirit', t: 'Smells Like Teen Spirit', a: 'Nirvana', g: ['Rock', 'Grunge'], lvl: 2, bpm: 117, bpb: 4, strum: 'DDUUDDUU', key: 'F', sec: [['Riff', 'F5 Bb5 Ab5 Db5']] },
    { id: 'imagine', t: 'Imagine', a: 'John Lennon', g: ['Pop', 'Clásicos', 'Balada'], lvl: 2, bpm: 75, bpb: 4, strum: 'D.D.D.D.', key: 'C', sec: [['Verso', 'C Cmaj7 F F C Cmaj7 F F']] },
    { id: 'jetplane', t: 'Leaving on a Jet Plane', a: 'John Denver', g: ['Folk', 'Clásicos'], lvl: 1, bpm: 96, bpb: 4, strum: 'D.DU.UDU', key: 'G', sec: [['Verso', 'G C G C G C D D']] },
    { id: 'jolene', t: 'Jolene', a: 'Dolly Parton', g: ['Country', 'Folk'], lvl: 2, bpm: 110, bpb: 4, strum: 'DUDUDUDU', key: 'Am', sec: [['Coro', 'Am C G Am G Em Am Am']] },
    { id: 'badmoon', t: 'Bad Moon Rising', a: 'Creedence', g: ['Rock', 'Clásicos'], lvl: 1, bpm: 89, bpb: 4, strum: 'D.DU.UDU', key: 'D', sec: [['Verso', 'D A:2 G:2 D D'], ['Coro', 'G G D D A G D D']] },
    { id: 'rain', t: 'Have You Ever Seen the Rain', a: 'Creedence', g: ['Rock', 'Clásicos'], lvl: 2, bpm: 116, bpb: 4, strum: 'D.DU.UDU', key: 'C', sec: [['Verso', 'C C G C'], ['Coro', 'F G C Am F G C C']] },
    { id: 'browneyed', t: 'Brown Eyed Girl', a: 'Van Morrison', g: ['Rock', 'Clásicos'], lvl: 1, bpm: 75, bpb: 4, strum: 'D.DU.UDU', key: 'G', sec: [['Verso', 'G C G D']] },
    { id: 'soulsister', t: 'Hey, Soul Sister', a: 'Train', g: ['Pop'], lvl: 2, bpm: 97, bpb: 4, strum: 'D.DU.UDU', key: 'E', sec: [['Verso', 'E B C#m A']] },
    { id: 'cielito', t: 'Cielito lindo', a: 'Tradicional mexicana', g: ['Latino', 'Tradicional'], lvl: 1, bpm: 120, bpb: 3, strum: 'D.DUDU', key: 'C', sec: [['Coro', 'C C G7 G7 G7 G7 C C']] },
    { id: 'blues12', t: 'Blues de 12 compases en La', a: 'Cuerda', g: ['Blues', 'Ejercicio'], lvl: 2, bpm: 78, bpb: 4, strum: 'D.DUD.DU', key: 'A', sec: [['Blues', 'A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7']] },
    { id: 'bossa', t: 'Bossa en Do', a: 'Cuerda', g: ['Bossa nova', 'Jazz', 'Ejercicio'], lvl: 7, bpm: 120, bpb: 4, strum: 'D..D.D..', key: 'C', sec: [['Forma', 'Am7 D7 Dm7 G7 Cmaj7 Cmaj7 Am7 E7']] },
    { id: 'cumbia', t: 'Cumbia en La menor', a: 'Cuerda', g: ['Cumbia', 'Latino', 'Ejercicio'], lvl: 3, bpm: 92, bpb: 4, strum: '.D.D.D.D', key: 'Am', sec: [['Forma', 'Am Am Dm Dm G G C E7']] },
    { id: 'vallenato', t: 'Paseo vallenato en Sol', a: 'Cuerda', g: ['Vallenato', 'Latino', 'Ejercicio'], lvl: 3, bpm: 100, bpb: 4, strum: 'D.DUDUDU', key: 'G', sec: [['Forma', 'G G C C D D G G']] },
    { id: 'iivi', t: 'ii–V–I en Do', a: 'Cuerda', g: ['Jazz', 'Bolero', 'Ejercicio'], lvl: 7, bpm: 80, bpb: 4, strum: 'D...D...', key: 'C', sec: [['Forma', 'Dm7 G7 Cmaj7 Cmaj7']] },
    { id: 'nation', t: 'Seven Nation Army (riff)', a: 'The White Stripes', g: ['Rock'], lvl: 2, bpm: 124, bpb: 4, key: 'Em', riff: [[5, 7, 1.5], [5, 7, 0.5], [5, 10, 0.75], [5, 7, 0.75], [5, 5, 0.5], [5, 3, 2], [5, 2, 2]] },
    { id: 'smoke', t: 'Smoke on the Water (riff)', a: 'Deep Purple', g: ['Rock', 'Clásicos'], lvl: 2, bpm: 112, bpb: 4, key: 'Gm', riff: [[4, 0, 1], [4, 3, 1], [4, 5, 1.5], [4, 0, 1], [4, 3, 1], [4, 6, 0.5], [4, 5, 2], [4, 0, 1], [4, 3, 1], [4, 5, 1.5], [4, 3, 1], [4, 0, 2]] },
    { id: 'oda', t: 'Himno de la alegría', a: 'Beethoven', g: ['Clásica', 'Tradicional'], lvl: 1, bpm: 90, bpb: 4, key: 'C', riff: [[1, 0, 1], [1, 0, 1], [1, 1, 1], [1, 3, 1], [1, 3, 1], [1, 1, 1], [1, 0, 1], [2, 3, 1], [2, 1, 1], [2, 1, 1], [2, 3, 1], [1, 0, 1], [1, 0, 1.5], [2, 3, 0.5], [2, 3, 2]] },
    { id: 'cumple', t: 'Cumpleaños feliz', a: 'Tradicional', g: ['Tradicional'], lvl: 1, bpm: 100, bpb: 3, key: 'C', riff: [[3, 0, 0.75], [3, 0, 0.25], [3, 2, 1], [3, 0, 1], [2, 1, 1], [2, 0, 2], [3, 0, 0.75], [3, 0, 0.25], [3, 2, 1], [3, 0, 1], [2, 3, 1], [2, 1, 2]] }
  ];

  const PHRASES = {
    ok: ['¡Eso es!', '¡Sonó precioso!', '¡Muy bien!', '¡Perfecto!', '¡Así se hace!', '¡Qué limpio sonó!', '¡Vas volando!'],
    near: ['¡Casi! Revisa que cada dedo pise con la yema.', 'Muy cerca. Arquea un poco más los dedos.', 'Ya casi: presiona justo detrás del traste.', 'Bien intento. Toca cuerda por cuerda para encontrar la que no suena.'],
    lesson: ['¡Lección completada! Cada día tus dedos recuerdan más.', '¡Lo lograste! Así se construye un guitarrista: día a día.', '¡Excelente sesión! Tu cerebro sigue aprendiendo mientras descansas.', '¡Qué orgullo! Hoy sonaste mejor que ayer.'],
    goal: ['¡Meta del día cumplida! ¿Seguimos un poquito más o descansas tus dedos?', '¡Meta cumplida! Si quieres, la siguiente lección ya está lista.'],
    streak: n => n > 1 ? `¡${n} días seguidos! La constancia es tu súper poder.` : '¡Primer día de tu racha! Mañana vuelve por el segundo.'
  };

  const FAQ = [
    [/duel|dolor|yema|callo/, 'Es normal que las yemas duelan las primeras 2 o 3 semanas mientras se forman callos. Practica varias sesiones cortas, pisa justo detrás del traste y sin más fuerza de la necesaria. Si duele la muñeca o el brazo, para y descansa: eso no es normal.'],
    [/zumb|trast|no suena|apagad/, 'Si una cuerda zumba: pisa más cerca del traste, arquea el dedo para que no toque la cuerda de al lado y usa la yema, no la parte plana del dedo. Toca cuerda por cuerda para encontrar la culpable.'],
    [/cejilla|\bfa\b|barre/, 'Para la cejilla: gira un poco el índice para usar su lado (más duro), baja el codo, pon el pulgar detrás del dedo 2 y deja que el peso del brazo tire hacia atrás. Practica 2 minutos al día; tarda semanas, y es normal.'],
    [/afin/, 'Abre Herramientas → Afinador, toca una cuerda al aire y gira la clavija hasta que la aguja quede en el centro verde. Si la nota está baja (aguja a la izquierda), aprieta la clavija.'],
    [/capo/, 'El capo sube todas las cuerdas a la vez: cada traste sube medio tono. Con capo 2, la forma de G suena como A. En cada canción puedes cambiar el capo y te muestro las formas fáciles.'],
    [/ritmo|rasgu|tempo|metr/, 'El secreto del ritmo: la mano derecha nunca se detiene (abajo en los números, arriba en las “y”) y marcas el pulso con el pie. Empieza lento con el metrónomo y sube de 5 en 5 BPM.'],
    [/cuánto|cuanto|tiempo|practicar|hora/, 'Mejor 15–30 minutos todos los días que mucho tiempo un solo día. La práctica corta y frecuente, con objetivos concretos, es lo que más hace progresar según la investigación.'],
    [/cuerda.*(romp|cambi)|cambiar cuerdas/, 'Las cuerdas se cambian cada 2–3 meses si tocas seguido (o cuando suenan opacas). Cámbialas de una en una para mantener la tensión del mástil.']
  ];

  window.Course = { LEVELS, LESSONS: L, SONGS, PHRASES, FAQ };
})();
