/* ============ CONTENT (data only: swap or extend freely) ============ */

/* ---- 1 · traffic signs: Don Patricio describes one, the student taps it ---- */
const SIGNS = [
  { id: 'pare', name: 'PARE', say: 'Esta señal es roja y tiene ocho lados. Aquí tienes que parar completamente, aunque no venga nadie.' },
  { id: 'ceda', name: 'Ceda el paso', say: 'Es un triángulo blanco con un borde rojo, con la punta hacia abajo. No tienes que parar siempre, pero los otros autos pasan primero.' },
  { id: 'vel50', name: 'Velocidad máxima 50', say: 'Es un círculo blanco con un borde rojo y un número. En la ciudad no puedes ir a más de cincuenta kilómetros por hora.' },
  { id: 'escuela', name: 'Zona de escuela', say: 'Es amarilla y tiene dos niños que caminan. Cerca de las escuelas hay que ir muy despacio, porque los niños cruzan la calle.' },
  { id: 'noizq', name: 'No virar a la izquierda', say: 'Tiene una flecha que dobla a la izquierda, con una línea roja encima. Aquí no se puede doblar a la izquierda.' },
  { id: 'rotonda', name: 'Rotonda', say: 'Es azul y tiene tres flechas blancas que forman un círculo. Significa que viene una rotonda.' },
  { id: 'peatones', name: 'Paso de peatones', say: 'Tiene una persona que camina sobre unas rayas. Aquí cruzan los peatones, y tienes que dejarlos pasar.' },
  { id: 'noest', name: 'No estacionar', say: 'Tiene una letra E dentro de un círculo, con una línea roja. Aquí no se puede estacionar.' },
];

/* ---- 1b · Don Patricio's tips: por or para? (written: a reading task; the full sentence is then spoken) ---- */
const PORPARA = [
  { s: 'Para llegar al centro, pasa ___ la rotonda.', a: 'por', why: 'through a place' },
  { s: 'Maneja muy despacio ___ la zona de escuela.', a: 'por', why: 'through a place' },
  { s: 'Sigue derecho ___ la Alameda hasta la plaza.', a: 'por', why: 'along a street' },
  { s: 'Ayer practicaste ___ dos horas. ¡Muy bien!', a: 'por', why: 'how long' },
  { s: 'Gracias ___ llegar temprano a la clase.', a: 'por', why: 'thanks for' },
  { s: '___ la noche hay menos tráfico en Santiago.', a: 'Por', why: 'part of the day' },
  { s: 'Mañana te llamo ___ teléfono.', a: 'por', why: 'by means of' },
  { s: '___ la lluvia, hay que frenar antes.', a: 'Por', why: 'because of' },
  { s: 'Pagaste mucho dinero ___ las clases.', a: 'por', why: 'in exchange for' },
  { s: 'Las luces sirven ___ ver de noche.', a: 'para', why: 'purpose (in order to)' },
  { s: 'Este semáforo es ___ los peatones.', a: 'para', why: 'for someone' },
  { s: 'Necesitas todos los papeles ___ el lunes.', a: 'para', why: 'deadline' },
  { s: 'Doblamos a la izquierda ___ ir al hospital.', a: 'para', why: 'purpose (in order to)' },
  { s: 'Mañana salimos ___ la Dirección de Tránsito a las nueve.', a: 'para', why: 'destination' },
  { s: '___ manejar bien, hay que dormir bien.', a: 'Para', why: 'purpose (in order to)' },
  { s: 'El cinturón de seguridad es ___ tu protección.', a: 'para', why: 'purpose' },
  { s: 'Usa el espejo ___ cambiar de pista.', a: 'para', why: 'purpose (in order to)' },
  { s: 'Este auto es ___ los alumnos de la escuela.', a: 'para', why: 'for someone' },
];

/* ---- 2 · the city: a simplified grid with real downtown street names (not a real map) ---- */
const STREETS_EW = ['la Alameda', 'Moneda', 'Agustinas', 'Huérfanos', 'Merced'];   // j = 0 (south) … 4 (north)
const STREETS_NS = ['San Martín', 'Amunátegui', 'Teatinos', 'Morandé', 'Bandera']; // i = 0 (west) … 4 (east)
const LANDMARKS = [
  { id: 'farmacia', es: 'la farmacia', sign: 'FARMACIA', color: '#2BB673' },
  { id: 'banco', es: 'el banco', sign: 'BANCO', color: '#3D7BE0' },
  { id: 'iglesia', es: 'la iglesia', sign: 'IGLESIA', color: '#D9C7A3' },
  { id: 'supermercado', es: 'el supermercado', sign: 'SUPERMERCADO', color: '#E2483D' },
  { id: 'bomberos', es: 'los bomberos', sign: 'BOMBEROS', color: '#C8242B' },
  { id: 'metro', es: 'la estación de metro', sign: 'METRO', color: '#E05297' },
  { id: 'completos', es: 'el local de completos', sign: 'COMPLETOS', color: '#FF9F43' },
  { id: 'hospital', es: 'el hospital', sign: 'HOSPITAL', color: '#F2F2F2' },
];

/* ---- 3 · the crash on the way back (one picked per playthrough; never the student's fault) ---- */
const CRASHES = [
  { id: 'taxi', vehicle: 'un taxi', vword: ['taxi'], color: 'negro con el techo amarillo', cwords: ['negro', 'amarillo'], verb: 'chocó', vkeys: ['choco', 'golpeo', 'pego'],
    what: 'Usted estaba parado en el semáforo en rojo. Un taxi venía detrás, no frenó a tiempo y le chocó por detrás.',
    q4: { q: '¿Qué hizo el otro conductor?', ok: 'No frenó a tiempo y me chocó por detrás.', bad: ['Se pasó el PARE y me chocó por un lado.', 'Retrocedió sin mirar y me golpeó.'] },
    light: 'rojo', lightQ: true,
    witnesses: [
      { who: 'Una señora en la parada de la micro', pitch: 1.12, lines: ['Yo estaba en la parada de la micro, esperando.', 'El auto de la escuela estaba parado en el semáforo, que estaba en rojo.', 'Un taxi negro venía muy rápido y no frenó. ¡Le chocó por detrás!'], wrong: null },
      { who: 'Un vendedor del kiosco', pitch: .86, lines: ['Yo lo vi todo desde mi kiosco.', 'El taxista iba mirando el celular, creo.', 'Pero el semáforo estaba en verde, ¿cachai? El auto de la escuela tenía que avanzar.'], wrong: { k: 'light', note: 'He says the light was green. It was red.' } },
    ] },
  { id: 'moto', vehicle: 'una moto de reparto', vword: ['moto', 'motocicleta', 'motoneta', 'repartidor'], color: 'roja', cwords: ['roja', 'rojo'], verb: 'se pasó el PARE', vkeys: ['paso', 'choco', 'golpeo', 'cruzo'],
    what: 'Usted cruzaba la esquina con cuidado. Una moto de reparto venía por la calle de la derecha, se pasó el PARE sin parar y le chocó por un lado.',
    q4: { q: '¿Qué hizo el otro conductor?', ok: 'Se pasó el PARE y me chocó por un lado.', bad: ['No frenó a tiempo y me chocó por detrás.', 'Retrocedió sin mirar y me golpeó.'] },
    light: null,
    witnesses: [
      { who: 'Un estudiante en la esquina', pitch: 1.0, lines: ['Yo iba caminando al metro.', 'La moto venía rapidísimo, con una caja grande de comida.', 'No paró en el PARE. ¡Pasó derecho y chocó con el auto!'], wrong: null },
      { who: 'Una vecina en la ventana', pitch: 1.15, lines: ['Yo estaba en mi ventana, regando las plantas.', 'Vi una moto azul que pasó muy rápido.', 'El auto también iba rápido, me parece.'], wrong: { k: 'color', note: 'She says the motorbike was blue. It was red.' } },
    ] },
  { id: 'camioneta', vehicle: 'una camioneta', vword: ['camioneta', 'furgoneta', 'van'], color: 'blanca', cwords: ['blanca', 'blanco'], verb: 'retrocedió', vkeys: ['retrocedio', 'salio', 'choco', 'golpeo'],
    what: 'Usted iba despacio por la calle. Una camioneta blanca estaba estacionada, retrocedió sin mirar y le golpeó por un lado.',
    q4: { q: '¿Qué hizo el otro conductor?', ok: 'Retrocedió sin mirar y me golpeó.', bad: ['No frenó a tiempo y me chocó por detrás.', 'Se pasó el PARE y me chocó por un lado.'] },
    light: null,
    witnesses: [
      { who: 'Un señor que paseaba al perro', pitch: .84, lines: ['Yo paseaba a mi perro por la vereda.', 'La camioneta blanca estaba estacionada aquí.', 'De repente, salió para atrás sin mirar. ¡Y pum! Chocó con el auto.'], wrong: null },
      { who: 'Una joven en bicicleta', pitch: 1.18, lines: ['Yo pasaba en bicicleta por la otra pista.', 'Vi un camión grande que salió de repente.', 'El auto de la escuela no podía hacer nada, po.'], wrong: { k: 'vehicle', note: 'She says it was a big truck (un camión). It was a van (una camioneta).' } },
    ] },
];
const VEHICLE_OPTS = ['Un taxi', 'Una moto de reparto', 'Una camioneta', 'Una micro'];
const COLOR_OPTS = { taxi: ['Negro con el techo amarillo', 'Blanco', 'Verde'], moto: ['Roja', 'Azul', 'Negra'], camioneta: ['Blanca', 'Gris', 'Roja'] };

/* ---- Datos de Chile (3D sparkles in the city) ---- */
const GEMS = [
  { id: 'andes', t: 'La cordillera de los Andes', es: 'Santiago está al pie de la cordillera de los Andes. En invierno, desde la ciudad se ven las montañas con nieve.', en: 'Santiago sits at the foot of the Andes. In winter you can see the snowy peaks from the city.' },
  { id: 'cachai', t: '¿Cachai?', es: 'En Chile la gente dice «¿cachai?» para preguntar «¿entiendes?», y «sí, po» en vez de «sí, pues».', en: 'Chileans say “¿cachai?” for “do you get it?”, and “sí, po” (from pues).' },
  { id: 'completo', t: 'El completo', es: 'El completo es el hot dog chileno. El «italiano» lleva palta, tomate y mayonesa: los colores de la bandera de Italia.', en: 'The completo is Chile’s hot dog. The “italiano” has avocado (palta), tomato and mayo, the colours of Italy’s flag.' },
  { id: 'micro', t: 'La micro', es: 'En Santiago, el bus de la ciudad se llama «la micro». Las paradas de micro están por todas partes.', en: 'In Santiago the city bus is called “la micro”.' },
  { id: 'carabineros', t: 'Los carabineros', es: 'La policía nacional de Chile se llama Carabineros de Chile. Llevan uniforme verde.', en: 'Chile’s national police force is Carabineros de Chile, in green uniforms.' },
  { id: 'sismos', t: 'Ciudad de terremotos', es: 'Chile tiene muchos sismos. Por eso los edificios se construyen con normas especiales para resistir terremotos.', en: 'Chile has frequent earthquakes, so buildings follow strict earthquake-resistant codes.' },
];

const VOCAB = ['manejar', 'el examen de manejo', 'la licencia de conducir', 'doblar a la derecha / a la izquierda', 'seguir derecho', 'la esquina', 'la cuadra', 'la rotonda', 'el semáforo', 'el peatón', 'frenar', 'estacionar', 'el choque', 'el testigo', 'el carabinero', 'la micro'];
