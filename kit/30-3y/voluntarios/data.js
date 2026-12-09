/* ============ CONTENT (data only: swap or extend freely) ============ */

/* ---- 1 · the team: four of six teammates each game. days = how long they have been here (for the hace questions) ---- */
const TEAM = [
  { id: 'camila', name: 'Camila', from: 'Quito', fem: true, pitch: 1.12, rate: .96, days: 730, role: 'tortugas',
    look: { skin: '#C99272', hairC: '#2B1B14', style: 'long', shirtC: '#2BB673' },
    lines: ['¡Hola! Me llamo Camila y soy de Quito.', 'Hace dos años que vivo aquí, en Santa Cruz.', 'Vine para estudiar las tortugas gigantes. Sé mucho de reptiles.', 'Pero no me pidas subir a un barco: ¡me mareo muchísimo!'] },
  { id: 'mateo', name: 'Mateo', from: 'Guayaquil', fem: false, pitch: .9, rate: .97, days: 90, role: 'lancha',
    look: { skin: '#A7714F', hairC: '#1E1612', style: 'short', shirtC: '#3D7BE0' },
    lines: ['Buenas, soy Mateo, de Guayaquil.', 'Llegué hace tres meses.', 'Estoy aquí por mi abuelo: él era pescador en estas islas.', 'Sé manejar la lancha y conozco muy bien el mar.'] },
  { id: 'valentina', name: 'Valentina', from: 'Córdoba, Argentina', fem: true, pitch: 1.05, rate: .98, days: 365, role: 'fotos',
    look: { skin: '#F0C9A8', hairC: '#8A4A22', style: 'long', shirtC: '#FF9F43' },
    lines: ['¡Hola! Soy Valentina, de Córdoba, en Argentina.', 'Hace un año que trabajo en la estación.', 'Vine para sacar fotos de los animales: las iguanas, los piqueros…', 'Eso sí, no me gusta el agua fría. Prefiero trabajar en tierra.'] },
  { id: 'diego', name: 'Diego', from: 'Valencia, España', fem: false, pitch: .96, rate: 1.0, days: 14, role: 'buceo',
    look: { skin: '#E3B48F', hairC: '#3A2418', style: 'curly', shirtC: '#E2483D' },
    lines: ['¿Qué tal? Soy Diego, de Valencia, en España.', 'Llegué hace solo dos semanas.', 'Vine para aprender a bucear. Nado muy bien y me encanta el océano.', 'Quiero contar los peces y los tiburones debajo del agua.'] },
  { id: 'sofia', name: 'Sofía', from: 'Puebla, México', fem: true, pitch: 1.16, rate: .97, days: 180, role: 'guia',
    look: { skin: '#D7A07A', hairC: '#1A1A1A', style: 'short', shirtC: '#9B5DE5' },
    lines: ['¡Hola a todos! Me llamo Sofía y soy de Puebla, en México.', 'Hace seis meses que estoy aquí.', 'Vine para trabajar con los turistas. Hablo español, inglés y francés.', 'Me encanta explicar por qué estas islas son tan especiales.'] },
  { id: 'andres', name: 'Andrés', from: 'Puerto Ayora', fem: false, pitch: .84, rate: .95, days: 3650, role: 'limpieza',
    look: { skin: '#B98263', hairC: '#2B1B14', style: 'short', shirtC: '#2E5E9E', beard: true },
    lines: ['Hola, soy Andrés. Yo nací aquí, en Puerto Ayora.', 'Hace diez años que hago trabajo voluntario.', 'Conozco todas las playas de la isla.', 'Por eso organizo las limpiezas de playa con los vecinos.'] },
];
const ROLES = [
  { id: 'tortugas', es: 'Centro de crianza de tortugas', ic: '🐢', note: 'Cuidar a las tortugas bebé' },
  { id: 'lancha', es: 'Capitán de la lancha', ic: '🚤', note: 'Llevar al equipo a las otras islas' },
  { id: 'fotos', es: 'Fotografía de fauna', ic: '📷', note: 'Fotos de animales, en tierra' },
  { id: 'buceo', es: 'Monitoreo submarino', ic: '🤿', note: 'Contar peces debajo del agua' },
  { id: 'guia', es: 'Guía para turistas', ic: '🗺️', note: 'Explicar las islas en varios idiomas' },
  { id: 'limpieza', es: 'Limpiezas de playa', ic: '♻️', note: 'Organizar a los vecinos' },
];

/* ---- 2 · antes y ahora: Don Aurelio's island fifty years ago. Each fact matches a part of the harbour scene ---- */
const ANTES = [
  { id: 'casas', say: 'Antes había muy pocas casas, y todas eran de madera. Ahora mira cuántos hoteles hay.', en: 'Few wooden houses → hotels' },
  { id: 'barcos', say: 'Antes no había barcos de turistas. Solo había botes de pesca, como el mío.', en: 'Only fishing boats → tourist boats' },
  { id: 'cerro', say: 'En los cerros había cabras. Se comían todas las plantas y el cerro estaba seco.', en: 'Goats on the hills → green hills' },
  { id: 'muelle', say: 'El muelle era pequeño y de madera. Los niños saltaban al agua desde ahí.', en: 'Small wooden pier → big concrete dock' },
  { id: 'luz', say: 'De noche no había luz en las calles. Caminábamos con lámparas de aceite.', en: 'Oil lamps → street lights' },
  { id: 'playa', say: 'En la playa no había basura de plástico. Eso es nuevo, y es un problema.', en: 'No plastic → plastic on the beach' },
];

/* ---- 3a · the beach clean-up: items with a place, and the bin they go to ---- */
const PLACES = {
  rocas: { es: 'por las rocas negras', x: 210, y: 400 }, iguanas: { es: 'cerca de las iguanas', x: 420, y: 355 },
  lobo: { es: 'junto al lobo marino', x: 770, y: 452 }, manglar: { es: 'debajo del manglar', x: 980, y: 352 },
  orilla: { es: 'en la orilla, donde llegan las olas', x: 520, y: 488 }, cartel: { es: 'al lado del cartel del parque', x: 915, y: 440 },
};
const BINS = [{ id: 'plastico', es: 'plástico', c: '#F2C14E' }, { id: 'vidrio', es: 'vidrio', c: '#2BB673' }, { id: 'metal', es: 'metal', c: '#9AA3AE' }, { id: 'redes', es: 'redes y cuerdas', c: '#3D7BE0' }];
const ITEMS = [
  { id: 'botella', es: 'una botella de vidrio', bin: 'vidrio' }, { id: 'bolsa', es: 'una bolsa de plástico', bin: 'plastico' },
  { id: 'lata', es: 'una lata', bin: 'metal' }, { id: 'red', es: 'un pedazo de red de pesca', bin: 'redes' },
  { id: 'tapa', es: 'una tapa de plástico', bin: 'plastico' }, { id: 'frasco', es: 'un frasco de vidrio', bin: 'vidrio' },
  { id: 'cuerda', es: 'una cuerda vieja', bin: 'redes' }, { id: 'pajita', es: 'una pajita de plástico', bin: 'plastico' },
];

/* ---- 3b · the tortoise count in the highlands ---- */
const ZONES = {
  laguna: { es: 'en la laguna', box: [470, 390, 760, 470] }, sendero: { es: 'en el sendero', box: [90, 440, 400, 520] },
  arboles: { es: 'debajo de los árboles', box: [820, 400, 1120, 470] }, pasto: { es: 'en el pasto, cerca de la cerca de madera', box: [130, 350, 420, 410] },
};

/* ---- Datos de Galápagos (sparkles in the scenes) ---- */
const GEMS = [
  { id: 'galapago', t: 'Galápago = tortuga', es: 'Las islas se llaman Galápagos por las tortugas gigantes: «galápago» es una palabra antigua para «tortuga». Pueden vivir más de cien años.', en: 'The islands are named after the giant tortoises: galápago is an old Spanish word for a tortoise. They can live over 100 years.' },
  { id: 'george', t: 'El Solitario George', es: 'El Solitario George era la última tortuga de la isla Pinta. Vivió en la estación de Santa Cruz y murió en 2012.', en: 'Lonesome George, the last tortoise from Pinta Island, lived at the station on Santa Cruz and died in 2012.' },
  { id: 'iguanas', t: 'Iguanas marinas', es: 'Las iguanas marinas son las únicas iguanas del mundo que nadan en el mar. Comen algas.', en: 'Marine iguanas are the only lizards in the world that swim in the sea. They eat algae.' },
  { id: 'darwin', t: 'Darwin, 1835', es: 'Charles Darwin visitó las islas en 1835, en el barco Beagle. Lo que observó aquí lo ayudó a escribir su teoría de la evolución.', en: 'Darwin visited in 1835 on HMS Beagle; what he saw here helped shape his theory of evolution.' },
  { id: 'piqueros', t: 'Piqueros de patas azules', es: 'El piquero de patas azules hace un baile y levanta las patas para mostrar su color.', en: 'The blue-footed booby dances and lifts its feet to show off their colour.' },
  { id: 'isabela', t: 'Proyecto Isabela', es: 'A principios de los años 2000, el Proyecto Isabela sacó las cabras de varias islas. Así las plantas y las tortugas se recuperaron.', en: 'In the early 2000s, Project Isabela removed feral goats from several islands, so plants and tortoises recovered.' },
];

const VOCAB = ['el voluntario, la voluntaria', 'el medio ambiente', 'proteger', 'reciclar', 'la basura', 'el contenedor', 'la tortuga gigante', 'la iguana marina', 'el lobo marino', 'la lancha', 'bucear', 'la playa', 'el compromiso', 'antes había…', 'hace dos años que…'];
