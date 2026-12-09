/* ============ 3 · TEXT ANALYSIS ============ */
const ENGLISH = new Set(['the', 'is', 'are', 'i', 'you', 'my', 'want', 'we', 'will', 'go', 'went', 'and', 'it', 'was', 'to', 'of', 'they', 'this', 'that', 'with', 'on', 'see', 'saw']);
const looksEnglish = n => { const w = n.split(' '), e = w.filter(x => ENGLISH.has(x)).length; return e >= 2 && e / w.length > .3; };
const ACCENT_WORDS = { tambien: 'también', despues: 'después', ingles: 'inglés', frances: 'francés', aleman: 'alemán', catalan: 'catalán', musica: 'música', numero: 'número', telefono: 'teléfono', aqui: 'aquí', alli: 'allí', dificil: 'difícil', facil: 'fácil', informatica: 'informática', ultimo: 'último', ultima: 'última', mas: 'más', jardin: 'jardín', practica: 'práctica', camarero: 'camarero', sabado: 'sábado', miercoles: 'miércoles', guitarra: 'guitarra', ademas: 'además', tambièn: 'también', vacaciones: 'vacaciones', nino: 'niño', ninos: 'niños', nina: 'niña', ninas: 'niñas', ano: 'año', anos: 'años', manana: 'mañana', espanol: 'español', espanola: 'española', espana: 'España', pequeno: 'pequeño', pequena: 'pequeña', ensenar: 'enseñar', dinero: 'dinero', paella: 'paella', socorrista: 'socorrista', rapido: 'rápido', habia: 'había', tenia: 'tenía', vivia: 'vivía', comia: 'comía', jugaba_: 'jugaba', reciclare: 'reciclaré', usare: 'usaré', ayudare: 'ayudaré', protegere: 'protegeré', ire: 'iré', comprare: 'compraré', tirare: 'tiraré', llevare: 'llevaré', limpiare: 'limpiaré', plastico: 'plástico', oceano: 'océano', isla: 'isla', arbol: 'árbol', arboles: 'árboles', tiburon: 'tiburón', tiburones: 'tiburones', energia: 'energía', rapidamente: 'rápidamente', semaforo: 'semáforo', camion: 'camión', esquina: 'esquina', telefono: 'teléfono', celular: 'celular', vehiculo: 'vehículo', policia: 'policía', transito: 'tránsito', detras: 'detrás', despues: 'después', freno: 'freno', peaton: 'peatón', peatones: 'peatones', examen: 'examen', mas: 'más', rapida: 'rápida', estacion: 'estación', rotonda: 'rotonda', carabinero: 'carabinero', choco: 'chocó', freno_: 'frenó', paso_: 'pasó', retrocedio: 'retrocedió', golpeo: 'golpeó', salio: 'salió', vio: 'vio' };
function reviewAccents(raw) {
  const out = [];
  words(raw).forEach(w => { const k = keyOf(w), t = ACCENT_WORDS[k]; if (!t || w.toLowerCase() === t.toLowerCase() || (k === 'crema' && !/la crema/i.test(raw))) return; if (k === 'papa' && /\bla papa\b/i.test(raw)) return; if (!out.some(x => x.fix === t)) out.push({ wrote: w, fix: t }); });
  if (raw.includes('?') && !raw.includes('¿')) out.push({ wrote: '?', fix: '¿…?', punct: true });
  return out.slice(0, 3);
}



/* ============ 3b · FUTURE AND PAST (from the series) ============ */
/* ---- simple future ---- */
const FUT_REG = 'ir ver comer beber llevar visitar mirar tomar escuchar pasear caminar comprar cenar merendar bailar celebrar disfrutar encontrar quedar volver regresar acompañar llegar conocer entregar probar buscar votar dar estar ser ofrecer quemar invitar ayudar cantar sacar pedir vivir escribir subir abrir empezar terminar jugar aprender correr esperar descansar dormir levantar ducharse quedarse vestir saludar hablar viajar oír admirar gritar pagar desayunar almorzar mojar sentar trabajar ahorrar estudiar ganar cuidar practicar usar enseñar organizar nadar cocinar preparar vender atender servir mejorar leer compartir decidir intentar llamar pasar cambiar recibir conducir limpiar ayudar comprar explicar mandar enviar contestar pensar necesitar invertir guardar reciclar proteger plantar reducir separar recoger apagar cerrar contaminar cuidar respetar participar donar caminar evitar consumir reutilizar desconectar ahorrar sembrar apoyar'.split(' ');
const FUT_IRR = { hacer: 'har', tener: 'tendr', poder: 'podr', salir: 'saldr', venir: 'vendr', poner: 'pondr', decir: 'dir', querer: 'querr', saber: 'sabr', haber: 'habr', valer: 'valdr' };
const FUT_END = ['é', 'ás', 'á', 'emos', 'éis', 'án'], PERS = ['yo', 'tu', '3s', 'nos', 'vos', '3p'];
const FUT = new Map(), FUT_SLIP = new Map();
(function buildFuture() {
  const add = (m, f, v) => { m.set(keyOf(f), Object.assign({ form: f }, v)); };
  FUT_REG.forEach(inf => { const base = inf.replace(/se$/, ''); FUT_END.forEach((e, i) => add(FUT, base + e, { inf: base, p: PERS[i] })); });
  Object.entries(FUT_IRR).forEach(([inf, st]) => FUT_END.forEach((e, i) => { add(FUT, st + e, { inf, p: PERS[i] }); add(FUT_SLIP, inf + e, { inf, p: PERS[i], fix: st + e }); }));
  // common slips: -er/-ir stems of irregulars with a vowel, and a missing -r-
  [['hacer', 'hacier'], ['tener', 'tenir'], ['poder', 'podir'], ['salir', 'salier'], ['venir', 'venier'], ['poner', 'ponir'], ['decir', 'decir'], ['querer', 'querir']].forEach(([inf, bad]) => FUT_END.forEach((e, i) => { if (!FUT_SLIP.has(keyOf(bad + e))) add(FUT_SLIP, bad + e, { inf, p: PERS[i], fix: FUT_IRR[inf] + e }); }));
})();
const IR_A = /(?:^| )(voy|vas|va|vamos|vais|van) a ([a-z]*(?:ar|er|ir))(?= |$)/g;
const PRES_PLAN = { vamos: 'iremos', vemos: 'veremos', comemos: 'comeremos', llevamos: 'llevaremos', visitamos: 'visitaremos', salimos: 'saldremos', hacemos: 'haremos', tenemos: 'tendremos', tomamos: 'tomaremos', bebemos: 'beberemos', miramos: 'miraremos', pedimos: 'pediremos', voy: 'iré', veo: 'veré', como: null, llevo: 'llevaré', visito: 'visitaré', hago: 'haré', salgo: 'saldré' };
const NOT_FUT = new Set(['ira', 'cena', 'para', 'sera', 'vera', 'era', 'pena', 'hora', 'ahora', 'fuera', 'tierra']);
function analyzeFuture(raw) {
  const r = { fut: [], slips: [], accents: [], irA: [], present: [] }, n = norm(raw);
  words(raw).forEach(w => {
    const k = keyOf(w), lw = w.toLowerCase();
    if (FUT_SLIP.has(k) && !FUT.has(k)) { const s = FUT_SLIP.get(k); r.slips.push({ wrote: w, fix: s.fix }); r.fut.push({ w, inf: s.inf }); return; }
    const f = FUT.get(k); if (!f) { if (PRES_PLAN[k]) r.present.push({ wrote: w, fix: PRES_PLAN[k] }); return; }
    if (NOT_FUT.has(k) && lw === k) return;
    r.fut.push({ w, inf: f.inf, p: f.p });
    if (f.form !== stripMarks(f.form) && lw === stripMarks(lw)) r.accents.push({ wrote: w, fix: f.form });
  });
  let m; IR_A.lastIndex = 0; while ((m = IR_A.exec(n))) r.irA.push(m[0].trim());
  if (r.irA.length) r.present = r.present.filter(p => !/^(voy|vas|va|vamos|vais|van)$/.test(keyOf(p.wrote)));
  r.verbs = [...new Set(r.fut.map(f => f.inf))];
  return r;
}

/* ---- preterite (tables from the series engine) ---- */
const VERBS = {
  ar: 'caminar llegar entrar tomar comprar visitar pagar buscar mirar hablar escuchar bailar cantar gritar regresar encontrar dejar llevar quedar pasar sacar tocar trabajar viajar usar jugar empezar cruzar ayudar terminar esperar preguntar contestar mostrar sentar almorzar cenar desayunar probar pensar llamar ganar votar entregar disfrutar merendar celebrar quemar admirar saludar explotar acabar durar lanzar mojar invitar preparar levantar acostar despertar encantar gustar asustar emocionar arder derramar tropezar frenar resbalar saltar agarrar dañar cargar calentar guardar secar limpiar apagar regalar olvidar golpear bajar cuidar cocinar nadar estudiar ahorrar enseñar organizar practicar intentar cambiar mejorar participar colaborar repartir_ explicar pescar saltar nadar bucear reciclar recoger plantar cazar habitar existir_'.split(' ').filter(v => !/_$/.test(v)),
  er: 'comer beber correr perder ver aprender conocer volver romper caer leer creer morder prender recoger meter parecer aparecer desaparecer ofrecer responder esconder sorprender vender mover entender encender atender proteger'.split(' '),
  ir: 'salir vivir subir abrir escribir recibir decidir descubrir seguir pedir sentir dormir repetir servir preferir compartir oir vestir existir'.split(' ')
};
const IRR_STEM = { tener: 'tuv', estar: 'estuv', andar: 'anduv', poder: 'pud', poner: 'pus', saber: 'sup', querer: 'quis', venir: 'vin', hacer: 'hic', decir: 'dij', traer: 'traj' };
const E_I = { pedir: 1, sentir: 1, repetir: 1, servir: 1, preferir: 1, vestir: 1, seguir: 1 }, O_U = { dormir: 1 };
const Y_VERBS = { caer: 'ca', leer: 'le', creer: 'cre', oir: 'o' };
const FORMS = new Map(), PRET_NOS = {};
function addForm(form, inf, tense, person) { const k = keyOf(form); if (!FORMS.has(k)) FORMS.set(k, []); FORMS.get(k).push({ form, inf, tense, person, acc: form !== stripMarks(form) }); }
(function buildPret() {
  const P = ['yo', 'tu', '3s', 'nos', '3p'];
  const all = [...VERBS.ar.map(v => [v, 'ar']), ...VERBS.er.map(v => [v, 'er']), ...VERBS.ir.map(v => [v, 'ir']), ...Object.keys(IRR_STEM).map(v => [v, 'irr'])];
  for (const [inf, cls] of all) {
    const stem = inf.slice(0, -2); let pret;
    if (IRR_STEM[inf]) { const s = IRR_STEM[inf], j = /j$/.test(s); pret = [s + 'e', s + 'iste', inf === 'hacer' ? 'hizo' : s + 'o', s + 'imos', s + (j ? 'eron' : 'ieron')]; }
    else if (cls === 'ar') { const yo = /car$/.test(inf) ? stem.slice(0, -1) + 'qué' : /gar$/.test(inf) ? stem + 'ué' : /zar$/.test(inf) ? stem.slice(0, -1) + 'cé' : stem + 'é'; pret = [yo, stem + 'aste', stem + 'ó', stem + 'amos', stem + 'aron']; }
    else if (Y_VERBS[inf]) { const b = Y_VERBS[inf]; pret = [b + 'í', b + 'íste', b + 'yó', b + 'ímos', b + 'yeron']; }
    else { let s3 = stem; if (E_I[inf]) s3 = stem.replace(/e(?=[^e]*$)/, 'i'); if (O_U[inf]) s3 = stem.replace(/o(?=[^o]*$)/, 'u'); pret = inf === 'ver' ? ['vi', 'viste', 'vio', 'vimos', 'vieron'] : [stem + 'í', stem + 'iste', s3 + 'ió', stem + 'imos', s3 + 'ieron']; }
    pret.forEach((f, i) => addForm(f, inf, 'pret', P[i])); PRET_NOS[inf] = pret[3];
    const imp = cls === 'ar' || inf === 'estar' || inf === 'andar' ? ['aba', 'abas', 'aba', 'ábamos', 'aban'] : ['ía', 'ías', 'ía', 'íamos', 'ían'];
    if (inf !== 'ver') imp.forEach((e, i) => addForm((inf === 'oir' ? 'o' : stem) + e, inf, 'imp', P[i]));
  }
  [['fui', 'yo'], ['fuiste', 'tu'], ['fue', '3s'], ['fuimos', 'nos'], ['fueron', '3p']].forEach(([f, p]) => addForm(f, 'ir/ser', 'pret', p)); PRET_NOS.ir = 'fuimos'; PRET_NOS.ser = 'fuimos';
  [['di', 'yo'], ['diste', 'tu'], ['dio', '3s'], ['dimos', 'nos'], ['dieron', '3p']].forEach(([f, p]) => addForm(f, 'dar', 'pret', p)); PRET_NOS.dar = 'dimos';
  ['era', 'eras', 'era', 'éramos', 'eran'].forEach((f, i) => addForm(f, 'ser', 'imp', P[i]));
  ['iba', 'ibas', 'iba', 'íbamos', 'iban'].forEach((f, i) => addForm(f, 'ir', 'imp', P[i]));
  ['veía', 'veíamos', 'veían'].forEach(f => addForm(f, 'ver', 'imp', '3s'));
  addForm('había', 'haber', 'imp', '3s'); addForm('hubo', 'haber', 'pret', '3s'); PRET_NOS.haber = 'hubo';
})();
const SLIPS = {
  fuemos: 'fuimos', fueimos: 'fuimos', hacimos: 'hicimos', hacemos_: 'hicimos', tenimos: 'tuvimos', teniamos_: 'tuvimos', estuvemos: 'estuvimos', podimos: 'pudimos', ponimos: 'pusimos', venimos_: 'vinimos', decimos_: 'dijimos', pidimos: 'pedimos', durmimos: 'dormimos',
  hacio: 'hizo', tenio: 'tuvo', ponio: 'puso', venio: 'vino', pudio: 'pudo', estuvio: 'estuvo', pedio: 'pidió', dormio: 'durmió', seguio: 'siguió', leio: 'leyó', caio: 'cayó', creio: 'creyó', oio: 'oyó',
  llege: 'llegué', page: 'pagué', juge: 'jugué', busce: 'busqué', toce: 'toqué', sace: 'saqué', empeze: 'empecé', cruze: 'crucé', almorze: 'almorcé', lanze: 'lancé',
  hacieron: 'hicieron', tenieron: 'tuvieron', poderon: 'pudieron', venieron: 'vinieron', pedieron: 'pidieron', dijieron: 'dijeron', trajieron: 'trajeron',
  hize: 'hice', teni: 'tuve', estuvi: 'estuve', podi: 'pude', poni: 'puse', hici: 'hice', vini: 'vine', andi: 'anduve', ande: 'anduve', pidi: 'pedí'
};
const SLIP_ACCENT = { fué: 'fue', fuí: 'fui', dió: 'dio', vió: 'vio' };
const NOT_VERBS = new Set(['duro', 'dura', 'caja', 'cuido_', 'cena', 'nada', 'hora', 'paso', 'camino', 'baile', 'viaje', 'noche', 'calle', 'parte', 'pasa', 'mira', 'queda', 'llega', 'trabajo', 'compra', 'visita', 'cambio', 'vista', 'como', 'bajo', 'llamo', 'gusto', 'helado', 'hecho', 'a', 'llevo', 'paseo', 'canto', 'grito', 'pago', 'gana', 'vuelta']);
function analyzePast(raw) {
  const r = { pret: [], imp: [], present: [], slips: [], accents: [], future: [] }, seen = new Set();
  words(raw).forEach(w => {
    const k = keyOf(w), lw = w.toLowerCase();
    if (SLIP_ACCENT[lw]) r.accents.push({ wrote: w, fix: SLIP_ACCENT[lw], note: 'One-syllable preterites have no accent.' });
    if (SLIPS[k]) { r.slips.push({ wrote: w, fix: SLIPS[k] }); r.pret.push(SLIPS[k]); return; }
    const fut = FUT.get(k); if (fut && !NOT_FUT.has(k) && !FORMS.has(k)) { r.future.push({ wrote: w, fix: PRET_NOS[fut.inf] || null }); return; }
    const c = FORMS.get(k); if (!c) return;
    const hasAcc = w !== stripMarks(w);
    if (NOT_VERBS.has(k) && !hasAcc) return;
    const pret = c.filter(x => x.tense === 'pret'), imp = c.filter(x => x.tense === 'imp');
    if (imp.length && !pret.length) { r.imp.push(w); return; }
    if (pret.length) {
      r.pret.push(pret[0].inf + ':' + k);
      const acc = pret.find(x => x.acc); if (acc && !hasAcc && !pret.some(x => !x.acc) && !seen.has(k)) { seen.add(k); r.accents.push({ wrote: w, fix: acc.form }); }
    }
  });
  r.distinct = new Set(r.pret.map(p => p.split(':')[0])).size;
  return r;
}

/* ---- por / para (30-3Y LC–1.4 b) ----
   Counts uses that are clearly right, and flags the classic mix-ups. Ambiguous uses are neither counted nor flagged. */
const MOTION = /^(iba|ibamos|fui|fuimos|pase|pasamos|pasaba|maneje|manejaba|manejamos|camine|caminaba|segui|seguia|doble|doblaba|cruce|cruzaba|circulaba|avanzaba|bajaba|bajamos|subia|venia|vino|venian|pasaba|paso|maneja|manejo|iban|corria|corrio|anduve|andaba|pasar|ir|manejar|seguir|caminar|cruzar|entrar|entre|entramos|sali|salimos)$/;
const ROUTE_N = /^(la|el|una|un|esa|esta|toda)$/;
const ROUTE_W = /^(calle|avenida|alameda|rotonda|plaza|esquina|centro|cruce|tunel|puente|parque|zona|cuadra|ciudad|carretera|pista|derecha|izquierda|merced|huerfanos|agustinas|moneda|bandera|teatinos|morande|amunategui|san)$/;
const TIME_PART = /^(manana|tarde|noche|mananas|tardes|noches)$/;
const DURATION = /^(dos|tres|cuatro|cinco|diez|quince|veinte|treinta|unos|unas|un|una|media|mucho|poco|varios|varias)$/;
const DUR_UNIT = /^(minutos?|horas?|segundos?|dias?|semanas?|meses|rato|tiempo)$/;
const CAUSE_W = /^(lluvia|niebla|trafico|ruido|culpa|eso|suerte|accidente|choque|celular|telefono|prisa|apuro)$/;
const PURPOSE_INF = /^(ir|llegar|comprar|ver|visitar|buscar|evitar|estacionar|doblar|recoger|dejar|hacer|aprender|tomar|pasar|sacar|manejar|practicar|celebrar|comer|almorzar|trabajar|estudiar|volver|regresar|ayudar|cruzar|esperar|dar|pedir)$/;
const isInfinitive = k => /^[a-z]+(ar|er|ir)(lo|la|los|las|me|te|se|nos)?$/.test(k) && !NOT_INF2.test(k);
const NOT_INF2 = /^(mar|lugar|hogar|bar|par|azar|mujer|ayer|placer|taller|alrededor|sur|interior|exterior|mayor|menor|mejor|peor|color|amor|calor|favor|dolor|actor|profesor|director|conductor|motor|lunar|militar|popular|particular|regular|semaforo|seguir_)$/;
function analyzePorPara(raw) {
  const toks = words(raw), K = toks.map(keyOf), r = { por: [], para: [], slips: [] };
  K.forEach((k, i) => {
    const n1 = K[i + 1] || '', n2 = K[i + 2] || '', p1 = K[i - 1] || '', p2 = K[i - 2] || '';
    const span = toks.slice(i, i + 3).join(' ');
    if (k === 'por') {
      if (n1 === 'favor') return;                                            // por favor: fine, not counted
      if (isInfinitive(n1) && PURPOSE_INF.test(n1.replace(/(lo|la|los|las|me|te|se|nos)$/, '')) && !/^(llegar)$/.test(n1) && /^(ir|fui|fuimos|iba|sali|salimos|vine|vino|doble|frene|pare|llame|llamamos|corri|maneje|manejaba|estacione|tome|pase)$/.test(p1 + '') ) {
        r.slips.push({ wrote: `${toks[i]} ${toks[i + 1]}`, fix: `para ${toks[i + 1]}`, note: 'Purpose (in order to): para + infinitive.' }); return;
      }
      if (n1 === 'eso' || TIME_PART.test(n2) && ROUTE_N.test(n1) || CAUSE_W.test(n1) || CAUSE_W.test(n2) || n1 === 'telefono' || n1 === 'celular' || n1 === 'detras' || n1 === 'delante' || n1 === 'aqui' || n1 === 'ahi' || n1 === 'alli' || n1 === 'fin' || n1 === 'suerte' || n1 === 'ejemplo' ||
          (ROUTE_N.test(n1) && ROUTE_W.test(n2)) || (DURATION.test(n1) && DUR_UNIT.test(n2)) || p1 === 'gracias' || (MOTION.test(p1) && /^[a-z]/.test(n1) && !/^(la|el)$/.test(n1) && ROUTE_W.test(n1)))
        r.por.push(span);
      return;
    }
    if (k === 'para') {
      if (p1 === 'gracias') { r.slips.push({ wrote: `gracias para`, fix: 'gracias por', note: 'Thanks for something: gracias por.' }); return; }
      if (/^pas(e|ar|o|amos|aba|aste|ando)$/.test(p1) && ROUTE_N.test(n1) && ROUTE_W.test(n2)) { r.slips.push({ wrote: `${toks[i - 1]} para ${toks[i + 1]} ${toks[i + 2]}`, fix: `${toks[i - 1]} por ${toks[i + 1]} ${toks[i + 2]}`, note: 'Through or along a place: pasar por la rotonda, iba por la Alameda.' }); return; }
      if (DURATION.test(n1) && DUR_UNIT.test(n2)) { r.slips.push({ wrote: `para ${toks[i + 1]} ${toks[i + 2]}`, fix: `por ${toks[i + 1]} ${toks[i + 2]}`, note: 'How long something lasted: por (or durante) diez minutos.' }); return; }
      if (TIME_PART.test(n2) && ROUTE_N.test(n1) && !/^(las|el)$/.test(n1)) { r.slips.push({ wrote: `para ${toks[i + 1]} ${toks[i + 2]}`, fix: `por ${toks[i + 1]} ${toks[i + 2]}`, note: 'Part of the day: por la mañana, por la tarde.' }); return; }
      if (CAUSE_W.test(n2) && ROUTE_N.test(n1)) { r.slips.push({ wrote: `para ${toks[i + 1]} ${toks[i + 2]}`, fix: `por ${toks[i + 1]} ${toks[i + 2]}`, note: 'Because of: por la lluvia, por el tráfico.' }); return; }
      if (isInfinitive(n1) || /^(el|la|los|las|mi|su|tu|un|una)$/.test(n1) || /^(ir|alla|aca|casa|mi|ti|mi|el|ella|ellos|usted|que)$/.test(n1)) r.para.push(span);
    }
  });
  return r;
}

/* ---- hace + time (30-3Y LC–1.4 b) ---- */
const H_NUM = /^(un|una|unos|unas|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta|cincuenta|cien|mucho|muchos|muchas|poco|pocos|pocas|varios|varias|algunos|algunas|\d+)$/;
const H_UNIT = /^(segundos?|minutos?|horas?|dias?|semanas?|mes|meses|anos?|siglos?|rato|tiempo)$/;
function analyzeHace(raw) {
  const toks = words(raw), K = toks.map(keyOf), r = { uses: [], slips: [] };
  K.forEach((k, i) => {
    const isH = k === 'hace', isHacen = k === 'hacen' || k === 'hacia' || k === 'hizo';
    if (!isH && !isHacen) return;
    let j = i + 1; if (H_NUM.test(K[j] || '') && (K[j] === 'mucho' || K[j] === 'poco') && H_UNIT.test(K[j + 1] || '') === false) { if (K[j + 1] === 'tiempo') j = j; }
    const num = K[j] || '', unit = H_UNIT.test(num) ? num : K[j + 1] || '';
    const ok = (H_NUM.test(num) && H_UNIT.test(unit)) || (num === 'mucho' && unit === 'tiempo') || (num === 'poco' && unit === 'tiempo');
    if (!ok) return;
    if (k === 'hacen') { r.slips.push({ wrote: `${toks[i]} ${toks[j]} ${toks[j + 1] || ''}`.trim(), fix: `hace ${toks[j]} ${toks[j + 1] || ''}`.trim(), note: 'Hace + time never changes: hace dos años (not hacen).' }); return; }
    if (isH) r.uses.push(toks.slice(i, j + 2).join(' '));
  });
  return r;
}
function countImperfect(raw) { const a = analyzePast(raw); return { n: a.imp.length, forms: a.imp, pret: a.pret.length, a }; }
