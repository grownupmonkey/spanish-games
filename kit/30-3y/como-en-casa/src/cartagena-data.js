/* ===== Como en casa · Cartagena, Colombia (Español 30-3Y extra, report id 40) =====
   Ported from the French 20-3Y stop "La teranga" (Dakar): a host family, a gift for each person before the big dinner.
   Spanish 30-3Y focus: relationships (a host family, getting along, respect: tú / usted); possessive adjectives (mi, tu, su, nuestro)
   and long-form possessives / possessive pronouns (mío, tuyo, suyo, el mío, la tuya…); comparatives and superlatives
   (más / menos … que, tan … como, mejor, peor, mayor, menor, el más … de, -ísimo).
   Culture: costeño Spanish, Getsemaní and the walled city, Bazurto market, the mochila wayuu, San Basilio de Palenque and Benkos Biohó,
   champeta, la Selección Colombia, arroz con coco and the palenqueras.
   Text markup: [[word|standard Spanish|English]] (costeño words), {masc|fem}, [nom]. */
const GAME={id:'cartagena', title:'Como en casa', place:'Cartagena', eyebrow:'Español 30-3Y · Extra · Cartagena, Colombia',
 introName:'Llegada a Cartagena', mapAria:'Mapa de Cartagena y de San Basilio de Palenque', playerExtra:{noHat:true, scarf:'', coat:'cream'},
 mapLabels:`<span class="maplabel river" style="left:3%;top:8%">mar Caribe</span><span class="maplabel" style="left:26%;top:16%">la ciudad amurallada</span><span class="maplabel" style="left:58%;top:4%;font-size:1.3cqw">hacia Palenque (50 km) →</span>`,
 lede:"Tu familia anfitriona, los Palacios, te recibe con los brazos abiertos. ¡Encuentra un regalo para cada persona antes de la gran cena del viernes!",
 ledeEn:"Your host family, the Palacios, welcome you with open arms. Find a gift for each person before Friday's big dinner!",
 endText:"Gracias a ti, cada persona de la familia Palacios recibió un regalo, y la cena duró toda la noche. Ahora tienes una familia en Cartagena.",
 endTextEn:"Thanks to you, everyone in the Palacios family got a gift, and dinner lasted all night. Now you have a family in Cartagena."};

const INTRO={who:'vale', steps:[
 {t:'npc', text:"¡Bienvenid{o|a} a Cartagena, [nom]! Soy Valentina, tu hermana anfitriona. Pero todo el mundo me dice Vale. [[¿Qué más?|¿Qué tal? (Colombia)|What's up?]]", en:"Welcome to Cartagena, [nom]! I'm Valentina, your host sister. But everyone calls me Vale. What's up?"},
 {t:'choice', prompt:"Contesta a Vale.", en:"Answer Vale.", opts:[
  {txt:"¡Todo bien, gracias! Es mi primera visita a Colombia.", ok:true},
  {txt:"¡Todo bien, gracias! Es mío primera visita a Colombia.", why:"Antes del nombre va la forma corta: mi primera visita. Mío va después del nombre o solo (una visita mía, es la mía).", whyEn:"Before a noun, use the short form mi. Mío goes after the noun or alone."},
  {txt:"¡Todo bien, gracias! Es mis primera visita a Colombia.", why:"Mis es para el plural. Una visita: mi primera visita.", whyEn:"Mis is plural. Use mi."}]},
 {t:'npc', text:"[[¡Ajá!|Sí, claro (costeño)|Yeah!]] Aquí en la costa somos así: alegres y muy familiares. Mi familia te está esperando en la casa. ¡Mi casa es tu casa!", en:"Yeah! Here on the coast we're like that: cheerful and very family-oriented. My family is waiting for you at home. My house is your house!"},
 {t:'npc', text:"El viernes, mi mamá va a preparar una cena grandísima para ti. ¡Va a ser tu fiesta!", en:"On Friday, my mom is making a huge dinner for you. It'll be your party!"},
 {t:'choice', prompt:"Quieres darle las gracias a la familia. Díselo a Vale.", en:"You want to thank the family. Tell Vale.", opts:[
  {txt:"Quiero comprarle un regalo a cada persona de tu familia.", ok:true},
  {txt:"Quiero comprarle un regalo a cada persona de tuya familia.", why:"Antes del nombre: tu familia. Tuya va después del nombre o solo (la familia tuya, la tuya).", whyEn:"Before a noun, use tu. Tuya goes after the noun or alone."},
  {txt:"Quiero comprarle un regalo a cada persona de su familia.", why:"Le hablas a Vale de tú: tu familia. Su familia sería la familia de otra persona (o de usted).", whyEn:"You talk to Vale with tú: tu familia."}]},
 {t:'npc', text:"¡Qué detalle! Yo te ayudo. ¡Vamos, [[mi llave|mi amigo, mi amiga (costeño)|my friend]]! Primero, a la casa.", en:"How thoughtful! I'll help you. Come on, my friend! First, home."},
 {t:'card', title:"Cartagena de Indias", text:"Cartagena está en la costa del Caribe, en el norte de Colombia. Su centro histórico está rodeado por una muralla de piedra de más de diez kilómetros, construida para proteger la ciudad de los piratas. Desde 1984, el puerto, las fortalezas y el centro histórico son patrimonio de la humanidad de la UNESCO. En la costa, la gente habla un español rápido y musical: el español costeño.", en:"Cartagena is on the Caribbean coast in northern Colombia. Its historic centre is surrounded by a stone wall over ten kilometres long, built to protect the city from pirates. Since 1984, the port, fortresses and historic centre have been a UNESCO World Heritage Site. On the coast, people speak a fast, musical Spanish: costeño Spanish."}
]};

const STOPS=[
{id:'casa', name:'La casa de los Palacios', sub:'La familia anfitriona', who:'yolanda', toast:'Rumbo a la casa de los Palacios, en Getsemaní…',
 steps:[
 {t:'npc', text:"¡Bienvenid{o|a} a nuestra casa, [nom]! Yo soy Yolanda, la mamá de Vale. Estás en tu casa.", en:"Welcome to our home, [nom]! I'm Yolanda, Vale's mom. Make yourself at home."},
 {t:'choice', prompt:"La señora Palacios es una adulta. Contesta con respeto.", en:"Mrs. Palacios is an adult. Answer respectfully.", opts:[
  {txt:"Muchas gracias, señora. ¡Su casa es preciosa!", ok:true},
  {txt:"Muchas gracias, señora. ¡Tu casa es preciosa!", why:"Con una adulta que no conoces bien, usa usted: su casa.", whyEn:"With an adult you don't know well, use usted: su casa."},
  {txt:"Muchas gracias, señora. ¡Su casa es precioso!", why:"Casa es femenino: preciosa.", whyEn:"Casa is feminine: preciosa."}]},
 {t:'npc', text:"Mira la foto. Este es mi esposo, Wilson. Es músico y toca en un grupo de champeta. Este es nuestro hijo, Samuel: tiene diez años y vive para el fútbol. Y esta es la abuela Carmen, la mamá de Wilson.", en:"Look at the photo. This is my husband, Wilson. He's a musician and plays in a champeta band. This is our son, Samuel: he's ten and lives for soccer. And this is Grandma Carmen, Wilson's mother."},
 {t:'fill', prompt:"Habla de Samuel.", en:"Talk about Samuel.", before:"Samuel vive para el fútbol.", after:"equipo favorito es la Selección Colombia.", opts:['Su','Sus','Suyo'], ans:'Su',
  why:{'Sus':"Sus es para el plural. Un equipo: su equipo.", 'Suyo':"Suyo va después del nombre o solo (el equipo suyo, el suyo). Antes del nombre: su equipo."}},
 {t:'fill', prompt:"Habla de Wilson y Yolanda.", en:"Talk about Wilson and Yolanda.", before:"Wilson y Yolanda tienen dos hijos.", after:"hijos se llaman Vale y Samuel.", opts:['Sus','Su','Suyos'], ans:'Sus',
  why:{'Su':"Hijos es plural: sus hijos.", 'Suyos':"Suyos va después del nombre (los hijos suyos). Antes del nombre: sus hijos."}},
 {t:'choice', prompt:"Yolanda te pregunta por tu familia. Compara.", en:"Yolanda asks about your family. Compare.", opts:[
  {txt:"Mi hermana es mayor que yo, y mi hermano es menor.", ok:true},
  {txt:"Mi hermana es mayor de yo, y mi hermano es menor.", why:"Para comparar dos personas, usa que: mayor que yo.", whyEn:"To compare two people, use que."},
  {txt:"Mi hermana es más mayor que yo, y mi hermano es menor.", why:"Mayor ya es comparativo: no digas más mayor. Es mayor que yo.", whyEn:"Mayor is already comparative: don't say más mayor."}]},
 {t:'npc', text:"¡Qué bonito! Aquí la abuela vive con nosotros. Ella es la persona más sabia de la familia, ¡y la más madrugadora!", en:"How lovely! Here, Grandma lives with us. She's the wisest person in the family, and the earliest riser!"},
 {t:'choice', prompt:"Usa el superlativo para hablar de tu familia.", en:"Use the superlative to talk about your family.", opts:[
  {txt:"En mi familia, mi abuelo es el más divertido de todos.", ok:true},
  {txt:"En mi familia, mi abuelo es el más divertido que todos.", why:"En el superlativo, el grupo va con de: el más divertido de todos.", whyEn:"In the superlative, the group takes de."},
  {txt:"En mi familia, mi abuelo es la más divertida de todos.", why:"Abuelo es masculino: el más divertido.", whyEn:"Abuelo is masculine: el más divertido."}]},
 {t:'npc', who:'vale', text:"(En voz baja) Oye, a mi mamá le encantan las mochilas wayuu. ¡Vamos al mercado de Bazurto, es el mercado más grande de la ciudad!", en:"(Quietly) Hey, my mom loves Wayuu bags. Let's go to Bazurto market, it's the biggest market in the city!"},
 {t:'clue', text:"Regalo para Yolanda: una mochila wayuu, en el mercado de Bazurto."},
 {t:'card', title:"La familia en la costa", text:"En la costa caribe de Colombia, muchas familias son grandes y unidas. Es normal que los abuelos vivan con sus hijos y sus nietos. Los domingos, la familia se reúne a comer, y por la tarde los vecinos sacan las sillas a la puerta de la casa para conversar. A los adultos que no conoces bien, se les habla de usted.", en:"On Colombia's Caribbean coast, many families are big and close. It's normal for grandparents to live with their children and grandchildren. On Sundays the family gets together to eat, and in the afternoon neighbours bring chairs out to the front door to chat. You use usted with adults you don't know well."}
 ]},
{id:'bazurto', name:'El mercado de Bazurto', sub:'Comparar y regatear', who:'dona', toast:'Rumbo al mercado de Bazurto…',
 steps:[
 {t:'npc', text:"¡Buenas, [[mi amor|cariño (forma amable de hablar en la costa)|honey]]! ¿Qué buscas? Tengo las mochilas más lindas de Bazurto.", en:"Hi, honey! What are you looking for? I have the prettiest bags in Bazurto."},
 {t:'npc', who:'vale', text:"Doña Rosa siempre dice eso. ¡Pero es verdad! Mira los precios.", en:"Doña Rosa always says that. But it's true! Look at the prices."},
 {t:'npc', text:"La mochila roja cuesta ciento veinte mil pesos. La azul cuesta noventa mil, y la verde también noventa mil.", en:"The red bag costs 120,000 pesos. The blue one costs 90,000, and the green one also 90,000."},
 {t:'choice', prompt:"Compara los precios.", en:"Compare the prices.", opts:[
  {txt:"La mochila azul es tan cara como la verde.", ok:true},
  {txt:"La mochila azul es más cara que la verde.", why:"Cuestan lo mismo (noventa mil): tan cara como.", whyEn:"They cost the same: tan cara como."},
  {txt:"La mochila azul es tan cara que la verde.", why:"Con tan, se usa como: tan cara como.", whyEn:"Tan takes como, not que."}]},
 {t:'choice', prompt:"¿Cuál es la más cara?", en:"Which is the most expensive?", opts:[
  {txt:"La roja es la más cara de las tres.", ok:true},
  {txt:"La roja es la más cara que las tres.", why:"En el superlativo, el grupo va con de: la más cara de las tres.", whyEn:"In the superlative, the group takes de."},
  {txt:"La roja es la menos cara de las tres.", why:"La roja cuesta ciento veinte mil: es la más cara, no la menos cara.", whyEn:"The red one costs the most."}]},
 {t:'fill', prompt:"Le dices a Doña Rosa cuál prefieres.", en:"You tell Doña Rosa which one you prefer.", before:"La azul es bonita, pero la roja es", after:"bonita que la azul.", opts:['más','tan','mejor'], ans:'más',
  why:{'tan':"Tan va con como (tan bonita como). Aquí comparas con que: más bonita que.", 'mejor':"No se dice mejor bonita. Con un adjetivo: más bonita que."}},
 {t:'npc', text:"¡Tienes buen ojo! La tejieron mujeres wayuu en La Guajira. Para ti, ciento diez mil.", en:"You have a good eye! Wayuu women wove it in La Guajira. For you, 110,000."},
 {t:'npc', who:'vale', text:"(En voz baja) En el mercado se regatea. Pide un precio mejor, pero con cariño.", en:"(Quietly) At the market you bargain. Ask for a better price, but kindly."},
 {t:'choice', prompt:"Regatea con Doña Rosa, con respeto.", en:"Bargain with Doña Rosa, respectfully.", opts:[
  {txt:"Está un poco cara. ¿Me la puede dejar en un precio mejor, señora?", ok:true},
  {txt:"Está un poco cara. ¿Me la puede dejar en un precio más mejor, señora?", why:"Mejor ya es comparativo: no digas más mejor. Di: un precio mejor.", whyEn:"Mejor is already comparative: don't say más mejor."},
  {txt:"Está un poco cara. ¿Me la puede dejar en un precio peor, señora?", why:"Peor es más malo. ¡Tú quieres un precio mejor (más bajo)!", whyEn:"Peor means worse. You want a better price."}]},
 {t:'npc', text:"[[¡Eche!|¡Vaya! (costeño)|Wow!]] Bueno, cien mil, porque eres la visita de los Palacios. Y para la abuela, llévale café de la Sierra Nevada. ¡Es el mejor café de Colombia!", en:"Wow! OK, 100,000, because you're the Palacios's guest. And for Grandma, take her coffee from the Sierra Nevada. It's the best coffee in Colombia!"},
 {t:'clue', text:"Tienes la mochila wayuu para Yolanda y café para la abuela Carmen. Próxima parada: San Basilio de Palenque."},
 {t:'card', title:"La mochila wayuu", text:"Los wayuu son un pueblo indígena de La Guajira, en el norte de Colombia y en Venezuela. Las mujeres wayuu tejen a mano las mochilas, con colores vivos y dibujos geométricos llamados kanaas. Una mochila grande puede tardar varias semanas. En los mercados de Colombia es normal regatear, siempre con una sonrisa. La moneda es el peso colombiano.", en:"The Wayuu are an Indigenous people of La Guajira, in northern Colombia and Venezuela. Wayuu women hand-weave the bags in bright colours with geometric designs called kanaas. A big bag can take several weeks. In Colombian markets bargaining is normal, always with a smile. The currency is the Colombian peso."}
 ]},
{id:'palenque', name:'San Basilio de Palenque', sub:'La música y la memoria', who:'ruben', toast:'En bus hacia San Basilio de Palenque…', sign:'Tambores', signPos:[6.3,22.2,22.9,5.6],
 steps:[
 {t:'npc', text:"Bienvenid{o|a} a Palenque. Yo hago tambores, como mi papá y mi abuelo. Este es el tambor alegre, ¡el que más se escucha en las fiestas!", en:"Welcome to Palenque. I make drums, like my dad and my grandfather. This is the tambor alegre, the one you hear most at parties!"},
 {t:'npc', text:"Mira la estatua de la plaza. Es Benkos Biohó. Hace más de cuatrocientos años, él y otras personas esclavizadas escaparon de Cartagena y fundaron este pueblo libre.", en:"Look at the statue in the square. It's Benkos Biohó. Over four hundred years ago, he and other enslaved people escaped from Cartagena and founded this free town."},
 {t:'choice', prompt:"Hazle una pregunta a Rubén sobre la historia del pueblo.", en:"Ask Rubén a question about the town's history.", opts:[
  {txt:"¿Por qué es tan importante Benkos Biohó para ustedes?", ok:true},
  {txt:"¿Por qué es tanto importante Benkos Biohó para ustedes?", why:"Delante de un adjetivo se usa tan: tan importante. Tanto va con verbos o nombres (tanto como, tantos tambores).", whyEn:"Before an adjective, use tan, not tanto."},
  {txt:"¿Por qué es tan importante Benkos Biohó para vosotros?", why:"En Colombia (y en toda América Latina) se usa ustedes, no vosotros: para ustedes.", whyEn:"In Colombia, use ustedes, not vosotros."}]},
 {t:'npc', text:"Porque es el símbolo de nuestra libertad. Aquí hablamos también palenquero, nuestra lengua, que mezcla el español con lenguas de África. Es un lugar de memoria y de orgullo.", en:"Because he's the symbol of our freedom. Here we also speak Palenquero, our language, which mixes Spanish with African languages. It's a place of memory and pride."},
 {t:'npc', who:'vale', text:"Mi papá es músico… ¡Un tambor de Palenque sería el regalo perfecto para él!", en:"My dad is a musician… A drum from Palenque would be the perfect gift for him!"},
 {t:'choice', prompt:"Rubén te muestra dos tambores. Elige uno para Wilson.", en:"Rubén shows you two drums. Choose one for Wilson.", opts:[
  {txt:"Me llevo este tambor. Suena mejor que el otro.", ok:true},
  {txt:"Me llevo este tambor. Suena más bien que el otro.", why:"El comparativo de bien es mejor: suena mejor que el otro.", whyEn:"The comparative of bien is mejor."},
  {txt:"Me llevo este tambor. Suena mejor como el otro.", why:"Con mejor, se usa que: mejor que el otro.", whyEn:"Mejor takes que, not como."}]},
 {t:'npc', text:"¡Buena elección! ¿Y para tu hermana anfitriona? También tengo manillas de colores.", en:"Good choice! And for your host sister? I also have colourful bracelets."},
 {t:'npc', who:'vale', text:"¡Ay, qué lindas! Pero [nom], tú ya tienes una manilla, ¿no? ¿Esta roja es tuya?", en:"Oh, how pretty! But [nom], you already have a bracelet, right? Is this red one yours?"},
 {t:'fill', prompt:"Contesta a Vale. La manilla roja es de Rubén; la tuya es azul.", en:"Answer Vale. The red bracelet is Rubén's; yours is blue.", before:"No, esa es de Rubén.", after:"es la azul.", opts:['La mía','Mi','El mío'], ans:'La mía',
  why:{'Mi':"Mi va antes de un nombre (mi manilla). Sin nombre, usa el pronombre: la mía.", 'El mío':"Manilla es femenino: la mía."}},
 {t:'clue', text:"Tienes un tambor para Wilson y una manilla para Vale. ¡Falta el regalo de Samuel!"},
 {t:'card', title:"San Basilio de Palenque", text:"Cartagena fue uno de los puertos más importantes del comercio de personas esclavizadas en América. Muchas personas escaparon y formaron pueblos libres llamados palenques. San Basilio de Palenque, a unos cincuenta kilómetros de Cartagena, fue reconocido como pueblo libre en 1713: es considerado el primer pueblo libre de América. En 2005, la UNESCO lo declaró Obra Maestra del Patrimonio Oral e Inmaterial de la Humanidad. Su lengua, el palenquero, es una lengua criolla con base en el español y en lenguas bantúes.", en:"Cartagena was one of the most important ports of the trade in enslaved people in the Americas. Many people escaped and formed free towns called palenques. San Basilio de Palenque, about 50 km from Cartagena, was recognized as a free town in 1713: it is considered the first free town in the Americas. In 2005, UNESCO declared it a Masterpiece of the Oral and Intangible Heritage of Humanity. Its language, Palenquero, is a creole based on Spanish and Bantu languages."}
 ]},
{id:'cancha', name:'La cancha del barrio', sub:'Fútbol con Samuel', who:'samuel', toast:'De vuelta en Cartagena, rumbo a la cancha…',
 steps:[
 {t:'npc', text:"¡Ey, [nom]! ¿Juegas con nosotros? ¡Yo soy el mejor jugador del barrio!", en:"Hey, [nom]! Want to play with us? I'm the best player in the neighbourhood!"},
 {t:'choice', prompt:"Samuel corre rapidísimo. Compárate con él.", en:"Samuel runs super fast. Compare yourself with him.", opts:[
  {txt:"¡Listo! Pero tú corres más rápido que yo.", ok:true},
  {txt:"¡Listo! Pero tú corres más rápido que mí.", why:"Después de que, se usa yo: más rápido que yo.", whyEn:"After que, use yo, not mí."},
  {txt:"¡Listo! Pero tú corres más rápido de yo.", why:"Para comparar, usa que: más rápido que yo.", whyEn:"To compare, use que."}]},
 {t:'fill', prompt:"Samuel habla de su jugador favorito.", en:"Samuel talks about his favourite player.", before:"Para mí, Luis Díaz es el", after:"jugador de Colombia.", opts:['mejor','más bueno','bueno más'], ans:'mejor',
  why:{'más bueno':"Para hablar de calidad, el superlativo de bueno es el mejor.", 'bueno más':"El superlativo de bueno es el mejor: el mejor jugador."}},
 {t:'npc', text:"¡Ay, se me perdió la pelota! ¿Esa es la tuya o la mía? Las dos son blancas…", en:"Oh, I lost track of the ball! Is that one yours or mine? They're both white…"},
 {t:'choice', prompt:"La pelota con estrellas es de Samuel. Díselo.", en:"The ball with stars is Samuel's. Tell him.", opts:[
  {txt:"La de las estrellas es la tuya. La mía no tiene dibujos.", ok:true},
  {txt:"La de las estrellas es el tuyo. El mío no tiene dibujos.", why:"Pelota es femenino: la tuya, la mía.", whyEn:"Pelota is feminine: la tuya, la mía."},
  {txt:"La de las estrellas es tu. Mi no tiene dibujos.", why:"Sin nombre, usa el pronombre posesivo: la tuya, la mía.", whyEn:"Without a noun, use the possessive pronoun."}]},
 {t:'npc', text:"Mi sueño es tener la camiseta amarilla de la Selección. Pero es carísima…", en:"My dream is to have the yellow national team jersey. But it's super expensive…"},
 {t:'npc', text:"¡Mira, un vendedor! Esta camiseta cuesta ochenta mil pesos, y esa otra cuesta ochenta mil también.", en:"Look, a seller! This jersey costs 80,000 pesos, and that other one costs 80,000 too."},
 {t:'choice', prompt:"Compara las dos camisetas.", en:"Compare the two jerseys.", opts:[
  {txt:"Esta camiseta cuesta tanto como esa.", ok:true},
  {txt:"Esta camiseta cuesta tan como esa.", why:"Con un verbo (cuesta), se dice tanto como.", whyEn:"With a verb, use tanto como."},
  {txt:"Esta camiseta cuesta más que esa.", why:"Cuestan lo mismo (ochenta mil): cuesta tanto como esa.", whyEn:"They cost the same: tanto como."}]},
 {t:'clue', text:"Compraste una camiseta amarilla de la Selección para Samuel. ¡Ya tienes todos los regalos!"},
 {t:'card', title:"El fútbol en Colombia", text:"En Colombia, el fútbol se juega en todas partes: en la calle, en la playa y en las canchas de los barrios. Cuando juega la Selección Colombia, mucha gente se pone la camiseta amarilla. Luis Díaz nació en Barrancas, en La Guajira, y empezó a jugar en torneos de su región antes de llegar a los grandes clubes de Europa.", en:"In Colombia, people play soccer everywhere: in the street, on the beach and on neighbourhood fields. When the national team plays, lots of people wear the yellow jersey. Luis Díaz was born in Barrancas, La Guajira, and started playing in local tournaments before reaching Europe's big clubs."}
 ]},
{id:'cena', name:'La gran cena', sub:'Los regalos', who:'yolanda', night:true, toast:'De vuelta a casa para la cena…',
 steps:[
 {t:'npc', text:"¡A la mesa! Hay pescado frito, arroz con coco y patacones. Aquí comemos todos juntos en el patio.", en:"Dinner's ready! There's fried fish, coconut rice and patacones. Here we all eat together on the patio."},
 {t:'choice', prompt:"Yolanda te pregunta: «¿Qué tal la comida?»", en:"Yolanda asks: How's the food?", opts:[
  {txt:"¡Está deliciosa! Es la mejor comida de mi viaje.", ok:true},
  {txt:"¡Está deliciosa! Es la más buena comida que mi viaje.", why:"El superlativo de buena es la mejor, y el grupo va con de: la mejor comida de mi viaje.", whyEn:"Use la mejor … de."},
  {txt:"¡Está deliciosa! Es el mejor comida de mi viaje.", why:"Comida es femenino: la mejor comida.", whyEn:"Comida is feminine: la mejor."}]},
 {t:'choice', prompt:"Dale la mochila a Yolanda (le hablas de usted).", en:"Give the bag to Yolanda (you use usted with her).", opts:[
  {txt:"Señora Yolanda, este es su regalo: una mochila wayuu.", ok:true},
  {txt:"Señora Yolanda, este es tu regalo: una mochila wayuu.", why:"Le hablas de usted: su regalo.", whyEn:"You use usted with her: su."},
  {txt:"Señora Yolanda, este es suyo regalo: una mochila wayuu.", why:"Antes del nombre va la forma corta: su regalo. (Suyo va solo: este regalo es suyo.)", whyEn:"Before a noun, use su."}]},
 {t:'fill', prompt:"Dale la camiseta a Samuel (le hablas de tú).", en:"Give the jersey to Samuel (you use tú with him).", before:"Samuel, esta camiseta es", after:"!", opts:['tuya','tu','suya'], ans:'tuya',
  why:{'tu':"Después del verbo ser, sin nombre, usa la forma larga: es tuya.", 'suya':"Samuel tiene diez años: le hablas de tú, así que es tuya."}},
 {t:'fill', prompt:"Dale el café a la abuela Carmen (le hablas de usted, con respeto).", en:"Give the coffee to Grandma Carmen (use usted, respectfully).", before:"Abuela Carmen, este café es para", after:"desayuno.", opts:['su','sus','tu'], ans:'su',
  why:{'sus':"Desayuno es singular: su desayuno.", 'tu':"A las personas mayores se les habla de usted por respeto: su desayuno."}},
 {t:'npc', who:'wilson', text:"¡Un tambor alegre de Palenque! [nom], este es el regalo más bonito que me han dado. ¡Ya verás cómo suena!", en:"A tambor alegre from Palenque! [nom], this is the nicest gift I've ever been given. You'll see how it sounds!"},
 {t:'fill', prompt:"Samuel quiere tocar el tambor. Wilson le contesta.", en:"Samuel wants to play the drum. Wilson answers him.", before:"No, Samuel, este tambor no es tuyo, es", after:". ¡Pero te lo presto!", opts:['mío','mi','mía'], ans:'mío',
  why:{'mi':"Mi va antes de un nombre. Después de ser, sin nombre: es mío.", 'mía':"Tambor es masculino: es mío."}},
 {t:'npc', who:'vale', text:"¿Y para mí? ¡Una manilla! Gracias, [nom]. ¡Es el regalo más lindo del mundo!", en:"And for me? A bracelet! Thanks, [nom]. It's the prettiest gift in the world!"},
 {t:'order', prompt:"Cuéntale tu semana a la familia, en orden.", en:"Tell the family about your week, in order.", done:"¡Muy bien! Toda la familia aplaude.", items:[
  "Llegué a la casa de los Palacios, en Getsemaní.",
  "Compré una mochila wayuu en el mercado de Bazurto.",
  "Tomé el bus a San Basilio de Palenque.",
  "Jugué al fútbol con Samuel en la cancha del barrio.",
  "Les di los regalos en la cena."]},
 {t:'write', prompt:"Wilson levanta su vaso: «¡Un brindis! [nom], ¿unas palabras?» Escribe tu brindis para la familia (unas 30 palabras).", en:"Wilson raises his glass: \"A toast! [nom], a few words?\" Write your toast to the family (about 30 words).",
  need:[['comp','a comparative or superlative (más … que, tan … como, mejor, el más …)'],['pos','a possessive (mi, su, nuestra, la mía, la suya…)'],['len','about 30 words']],
  model:"Gracias por todo. Esta semana fue la mejor de mi vida. Su familia es tan cariñosa como la mía, y Cartagena es la ciudad más bonita que conozco. ¡Ahora esta casa también es mía!"},
 {t:'npc', text:"Gracias, [nom]. Ahora eres parte de nuestra familia. Cuando quieras, aquí tienes tu casa.", en:"Thank you, [nom]. Now you're part of our family. Whenever you want, this is your home."},
 {t:'card', title:"El arroz con coco y las palenqueras", text:"En la costa caribe, el arroz con coco acompaña el pescado frito y los patacones (rodajas de plátano verde fritas). En las calles de Cartagena se ven las palenqueras, mujeres de San Basilio de Palenque que venden frutas con vestidos de colores y una ponchera en la cabeza. Son un símbolo de la ciudad y de la cultura afrocolombiana.", en:"On the Caribbean coast, coconut rice goes with fried fish and patacones (fried green plantain slices). In Cartagena's streets you see palenqueras, women from San Basilio de Palenque who sell fruit in colourful dresses with a bowl balanced on their head. They are a symbol of the city and of Afro-Colombian culture."}
 ]}
];
