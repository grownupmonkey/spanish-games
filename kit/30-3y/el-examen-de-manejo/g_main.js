/* ============ 6 · PANELS ============ */
const MISSIONS = [['teoria', 'La clase teórica'], ['examen', 'El examen'], ['testigos', 'Los testigos'], ['parte', 'La declaración']];
function renderMissions(cur) { $id('missionList').innerHTML = MISSIONS.map(([id, t]) => { const m = session.missions.find(x => x.id === id); return `<li class="${m ? 'done' : id === cur ? 'cur' : ''}"><span>${esc(t)}</span><span class="stars">${m ? starStr(m.stars) : ''}</span></li>`; }).join(''); }
function finishMission(id, stars) { stars = Math.max(1, Math.min(3, stars)); session.missions.push({ id, title: MISSIONS.find(m => m[0] === id)[1], stars }); renderMissions(); try { SFX.play('mission'); } catch (e) {} }
function renderVocab() { $id('vocabList').innerHTML = VOCAB.map(w => `<li class="wb"><button type="button" class="aplay small" data-w="${esc(w)}">▶</button><span>${esc(w)}</span></li>`).join(''); $id('vocabList').querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => talk([b.dataset.w], CAST.patricio, { replay: true }))); }
const found = new Set();
function renderGems() { $id('gemCount').textContent = `${found.size}/6`; $id('gemList').innerHTML = GEMS.map(g => `<li class="${found.has(g.id) ? 'on' : ''}">${found.has(g.id) ? '✦' : '·'} ${found.has(g.id) ? esc(g.t) : '???'}</li>`).join(''); Drive.markGems(found); }
function openGem(id) { const g = GEMS.find(x => x.id === id); if (!g) return; found.add(id); renderGems(); $id('gemEs').textContent = g.es; $id('gemEn').textContent = g.en; $id('gemCard').hidden = false; if (!Drive.DR.active) talk([g.es], CAST.lucia, { replay: true }); try { SFX.play('star'); } catch (e) {} }
window.onGem = openGem;
function onSpeak(who, on) { if (who.wit !== undefined) document.querySelectorAll(`.wit[data-w="${who.wit}"]`).forEach(n => n.classList.toggle('playing', on)); }
const place = t => { $id('place').textContent = t; };

/* ============ 7 · THE DAY ============ */
const RUN = {};
async function startGame() {
  session = newSession(); found.clear(); clearFb(); ia(''); hideGo();
  $id('summary').hidden = true; $id('summary').innerHTML = '';
  Object.keys(RUN).forEach(k => delete RUN[k]);
  RUN.weather = Math.random() < .4 ? 'rain' : 'sun'; RUN.crash = pick(CRASHES);
  Drive.resetWorld(); Drive.setWeather(RUN.weather); renderMissions('teoria'); renderGems(); place('Santiago · la Alameda · Escuela de conductores');
  await talk(['¡Hola! ¡Saludos desde Santiago de Chile!', 'Hoy es un día importante: ¡tu examen de manejo!', 'Estamos frente a la escuela de conductores, en la Alameda. ¿Ves la cordillera de los Andes al fondo? ¡Qué lindo!', RUN.weather === 'rain' ? 'Hoy llueve un poco. Vas a tener que manejar con cuidado.' : 'Hace un día precioso para manejar.', 'Primero, una última clase con tu instructor, Don Patricio. ¡Suerte!'], CAST.lucia);
  await missionTeoria();
  await missionExamen();
  await missionTestigos();
  await missionParte();
  endSession();
}

/* ---- 1 · signs by ear, then por / para ---- */
async function missionTeoria() {
  renderMissions('teoria'); clearFb(); ia(''); Drive.setCam('tour'); await titleCard('Misión 1', 'La clase teórica', 'Las señales de tránsito');
  await talk(['¡Hola! Soy Patricio, tu instructor. Antes del examen, vamos a repasar las señales de tránsito.', 'Yo te describo una señal, y tú la tocas. ¿Listo?'], CAST.patricio);
  setTask('While you listen, the camera tours the city: <b>click the sparkles</b> ✦ to find the <i>Datos de Chile</i>.', 'La clase teórica');
  setHelp(lvl => ['Listen for colours (roja, amarilla, azul, blanco), shapes (ocho lados, triángulo, círculo) and what is on the sign (un número, una flecha, dos niños, una letra E).', 'Press ⟲ Repetir to hear the description again, or 🐢 Lento to hear it slowly.'][Math.min(lvl, 1)]);
  const asked = shuffle(SIGNS).slice(0, 6), got = new Set(); let misses = 0;
  const grid = () => ia(`<div class="row"><button class="btn ghost small askrep" type="button" id="askRep">🔁 ¿Puede repetir, Don Patricio?</button></div><div class="signgrid">${SIGNS.map(s => `<button type="button" class="signbtn${got.has(s.id) ? ' got' : ''}" data-s="${s.id}">${signSVG(s.id, 70)}<small>${got.has(s.id) ? esc(s.name) : ''}</small></button>`).join('')}</div>`);
  for (const [n, S] of asked.entries()) {
    setTask(`Listen to Don Patricio and <b>tap the sign</b> he describes. <span class="cnt">${n + 1}/6</span>`, 'La clase teórica');
    grid(); window.__sign = S.id;
    const said = talk([S.say], CAST.patricio);
    $id('askRep').addEventListener('click', () => { session.stats.replays++; talk([S.say], CAST.patricio, { replay: true }); });
    await new Promise(resolve => {
      $id('ia').querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', async () => {
        if (b.dataset.s === S.id) { got.add(S.id); b.classList.add('got'); b.querySelector('small').textContent = S.name; fb('ok', '¡Eso!', S.name); try { SFX.play('correct'); } catch (e) {} await said; await wait(400); resolve(); }
        else { misses++; b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); try { SFX.play('wrong'); } catch (e) {} fb('warn', 'No…', 'Not that one. Listen again.'); talk([S.say], CAST.patricio, { replay: true }); }
      }));
    });
  }
  window.__sign = null; clearFb();
  await talk(['¡Muy bien! Ahora, unos consejos para el examen. Completa cada consejo con «por» o «para».'], CAST.patricio);
  const items = shuffle([...shuffle(PORPARA.filter(x => /^por$/i.test(x.a))).slice(0, 4), ...shuffle(PORPARA.filter(x => /^para$/i.test(x.a))).slice(0, 4)]);
  setHelp(lvl => ['Por: through or along a place (por la rotonda), how long (por dos horas), because of (por la lluvia), by means of (por teléfono), thanks for (gracias por), part of the day (por la noche).', 'Para: purpose, in order to (para llegar), for someone (para los peatones), a deadline (para el lunes), a destination (para la Dirección de Tránsito).'][Math.min(lvl, 1)]);
  let ppMiss = 0;
  for (const [n, it] of items.entries()) {
    setTask(`Read Don Patricio’s tip. Does it need <b>por</b> or <b>para</b>? <span class="cnt">${n + 1}/8</span>`, '¿Por o para?');
    window.__pp = it;
    const full = it.s.replace('___', it.a);
    ia(`<div class="ppcard">${esc(it.s).replace('___', '<span class="gap">?</span>')}</div><div class="ppbtns"><button type="button" data-a="por">por</button><button type="button" data-a="para">para</button></div>`);
    await new Promise(resolve => {
      $id('ia').querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', async () => {
        if (b.dataset.a === it.a.toLowerCase()) {
          b.classList.add('ok'); $id('ia').querySelector('.gap').textContent = it.a; try { SFX.play('correct'); } catch (e) {}
          fb('ok', `${it.a.toLowerCase()} ✓`, it.why); await talk([full], CAST.patricio); await wait(300); clearFb(); resolve();
        } else { ppMiss++; b.classList.add('no'); b.disabled = true; try { SFX.play('wrong'); } catch (e) {} fb('warn', 'Mmm…', `Think: is this ${it.a.toLowerCase() === 'por' ? 'a route, a time span, a cause or a means' : 'a purpose, a person, a deadline or a destination'}?`); }
      }));
    });
  }
  window.__pp = null; ia('');
  session.details.teoria = { signs: misses, pp: ppMiss }; session.stats.misses += misses + ppMiss;
  finishMission('teoria', misses + ppMiss <= 2 ? 3 : misses + ppMiss <= 5 ? 2 : 1);
  Drive.setCam('orbit');
  await talk(['¡Excelente! Estás listo. Ahí viene la examinadora. ¡Mucha suerte!'], CAST.patricio);
}

/* ---- 2 · the drive ---- */
async function missionExamen() {
  renderMissions('examen'); clearFb(); ia(''); await titleCard('Misión 2', 'El examen', 'Las calles del centro de Santiago');
  place('Santiago · el centro');
  await talk(['Buenos días. Soy la examinadora. Vamos a empezar el examen práctico.', 'Yo le voy a dar las indicaciones. Usted señaliza, frena y elige la velocidad. El auto de la escuela hace el resto.', 'Abróchese el cinturón, por favor.'], CAST.examinadora);
  setTask(`<b>Abróchese el cinturón</b>: fasten your seatbelt to start.`, 'El examen');
  ia(`<div class="row"><button class="btn primary" type="button" id="beltBtn">🔒 Abrocharse el cinturón</button></div>`);
  await new Promise(r => { $id('beltBtn').addEventListener('click', r); window.__belt = r; });
  try { SFX.play('soft'); } catch (e) {} ia('');
  setTask(`<ul class="checklist"><li>Listen to every direction. <b>Before each corner</b>, signal: <b>⬅ ⬆ ➡</b> (or the arrow keys). At the roundabout, choose the exit.</li><li>If you haven’t chosen, the car <b>waits at the line</b>. No rush: press ⟲ Repetir.</li><li><b>Brake</b> (hold Space or FRENO) for red lights, PARE signs and pedestrians.</li><li>School zone? Switch to <b>30</b> (key 3); back to <b>50</b> with key 5.</li><li>At the end, brake to park in front of the place she names.</li></ul>`, 'El examen');
  setHelp(lvl => ['Doble a la derecha ➡ · doble a la izquierda ⬅ · siga derecho ⬆ · en la próxima esquina = at the next corner · en la segunda esquina = at the second corner (go straight at the first).', 'En la rotonda, tome la primera salida (1ª) · la segunda (2ª) · la tercera (3ª). Estaciónese frente a… = park in front of…', 'Street names and shop signs are on the corners: FARMACIA, BANCO, METRO…'][Math.min(lvl, 2)]);
  const res = await Drive.runExam();
  RUN.exam = res; session.details.exam = res;
  finishMission('examen', res.points >= 90 ? 3 : res.points >= 75 ? 2 : 1);
  await talk([`Muy bien. Usted sacó ${res.points} puntos.`, res.passed ? '¡Felicitaciones! Aprobó el examen práctico.' : 'Lo siento, esta vez no aprobó: necesita setenta y cinco puntos. Puede volver a intentarlo en unos días.'], CAST.examinadora);
}

/* ---- 3 · the crash, the witnesses and the carabinero ---- */
async function missionTestigos() {
  renderMissions('testigos'); clearFb(); ia('');
  const R = Drive.planReturn(), C = RUN.crash;
  setTask('Back to the driving school. <b>Watch the road.</b>', 'De vuelta');
  await talk([`Ahora volvamos a la escuela por ${R.street} para terminar.`], CAST.examinadora);
  const truth = await Drive.runCrash(C); RUN.truth = truth;
  await talk(['¡Ay! ¿Está bien? ¡Qué susto!', 'No fue su culpa. Voy a llamar a los carabineros.'], CAST.examinadora);
  await titleCard('Misión 3', 'Los testigos', 'Escucha y responde al carabinero');
  place(`Santiago · ${R.street}`);
  const W = C.witnesses.map((w, k) => Object.assign({}, w, { k, style: WIT_STYLES[(k * 2 + CRASHES.indexOf(C)) % WIT_STYLES.length] }));
  const witVoice = w => ({ name: w.who, pitch: w.pitch, rate: .95, wit: w.k });
  setTask('Two witnesses saw the crash. <b>Listen to both</b> (▶). One of them gets a detail wrong. Then answer the carabinero.', 'Los testigos');
  setHelp(lvl => ['Listen for the vehicle (un taxi, una moto, una camioneta), its colour, and what the driver did (no frenó, se pasó el PARE, retrocedió).', 'You saw it happen. If a witness says something different from what you saw, they are wrong.'][Math.min(lvl, 1)]);
  ia(`<div class="witrow">${W.map(w => `<div class="wit" data-w="${w.k}"><div class="bustwrap">${bustSVG(w.style)}</div><div><b>${esc(w.who)}</b><div class="row" style="margin-top:6px"><button class="aplay small" type="button" data-play="${w.k}" aria-label="Escuchar">▶</button></div></div></div>`).join('')}</div>`);
  $id('ia').querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', () => { session.stats.replays++; const w = W[+b.dataset.play]; talk(w.lines, witVoice(w), { replay: true }); }));
  for (const w of W) await talk(w.lines, witVoice(w));
  await goButton('Hablar con el carabinero →'); hideGo();
  const cara = CAST.carabinero, cv = Object.assign({}, cara);
  await talk(['Buenos días. Carabineros de Chile. Necesito hacerle unas preguntas.'], cv);
  const otherStreets = shuffle([...STREETS_EW, ...STREETS_NS].filter(s => s !== truth.street)).slice(0, 2);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const Qs = [
    { q: '¿Por qué calle iba usted?', opts: shuffle([truth.street, ...otherStreets]).map(s => ({ label: `Iba por ${s}.`, ok: s === truth.street })) },
    { q: '¿Qué vehículo le chocó?', opts: VEHICLE_OPTS.map(v => ({ label: v + '.', ok: v.toLowerCase() === C.vehicle })) },
    { q: '¿De qué color era?', opts: shuffle(COLOR_OPTS[C.id]).map(c => ({ label: c + '.', ok: c.toLowerCase() === C.color })) },
    { q: C.q4.q, opts: shuffle([C.q4.ok, ...C.q4.bad]).map(t => ({ label: t, ok: t === C.q4.ok })) },
  ];
  if (C.light) Qs.push({ q: '¿Y cómo estaba el semáforo?', opts: shuffle(['Estaba en rojo.', 'Estaba en verde.', 'Estaba en amarillo.']).map(t => ({ label: t, ok: t === 'Estaba en rojo.' })) });
  let misses = 0;
  for (const [n, Q] of Qs.entries()) {
    setTask(`Answer the carabinero. <span class="cnt">${n + 1}/${Qs.length}</span>`, 'El carabinero'); window.__q = Q;
    talk([Q.q], cv);
    misses += await choice(Q.opts.map(o => Object.assign({}, o, { onWrong: () => { try { SFX.play('wrong'); } catch (e) {} fb('warn', 'Mmm…', 'Think about what you saw, not what a witness said.'); talk(['¿Está seguro? Piénselo bien.'], cv); } })));
    clearFb(); await talk([pick(['Muy bien.', 'Entiendo.', 'Ya, anotado.', 'Perfecto, gracias.'])], cv);
  }
  window.__q = null;
  const wrong = W.find(w => w.wrong); if (wrong) fb('info', 'Un testigo se equivocó', `${esc(wrong.who)}: ${esc(wrong.wrong.note)}`);
  session.details.testigos = misses; session.stats.misses += misses;
  finishMission('testigos', misses === 0 ? 3 : misses <= 2 ? 2 : 1);
  await talk(['Gracias. Ahora, por favor, escriba su declaración: qué pasó, con todos los detalles.'], cv);
}

/* ---- 4 · the written statement, checked against what happened ---- */
function declCheck(raw, T) {
  const n = ' ' + norm(raw) + ' ', C = T.crash, past = analyzePast(raw), pp = analyzePorPara(raw);
  const streetKey = keyOf(T.street.replace(/^la /, '')).split(' ').pop();
  const has = list => list.some(w => n.includes(' ' + keyOf(w) + ' ') || n.includes(' ' + keyOf(w)));
  const r = {
    pret: past.pret.length >= 3, por: pp.por.length >= 1, para: pp.para.length >= 1,
    street: n.includes(streetKey), vehicle: has(C.vword), color: has(C.cwords), action: has(C.vkeys.concat(C.id === 'taxi' ? ['frenar', 'freno'] : [])),
    len: words(raw).length >= 35, _: { past, pp },
  };
  const toks = norm(raw).split(' ');
  const otherV = ['taxi', 'moto', 'camioneta', 'camion', 'micro', 'bus'].filter(v => !C.vword.some(w => keyOf(w) === v) && toks.includes(v));
  const COLORS = ['negro', 'negra', 'blanco', 'blanca', 'rojo', 'roja', 'azul', 'verde', 'gris', 'amarillo', 'amarilla'];
  const otherC = [...new Set(toks.filter((t, i) => COLORS.includes(t) && !/^(en|luz|semaforo)$/.test(toks[i - 1] || '') && !C.cwords.includes(t) && !(C.id === 'taxi' && /^amarill/.test(t))))];
  r.wrongV = otherV; r.wrongC = otherC; r.wrongLight = C.light && / (en verde|estaba verde)/.test(n);
  return r;
}
async function missionParte() {
  renderMissions('parte'); clearFb(); ia('');
  const T = RUN.truth, C = T.crash, now = new Date(), hh = 11, mm = 20 + Math.floor(Math.random() * 30);
  setTask(`Write your <b>statement</b> for the carabinero (about <b>40 words</b>).
    <ul class="checklist"><li>What happened, in the <b>preterite</b> (three or more verbs: <i>iba… frené, chocó, salí…</i>)</li><li>At least one <b>por</b> and one <b>para</b> (<i>iba por…, para llegar a…</i>)</li><li>The details: the <b>street</b>, the <b>vehicle</b>, its <b>colour</b> and <b>what the driver did</b></li></ul>`, 'La declaración');
  setHelp(lvl => ['Start like this: Yo iba por … para … . De repente, …', `Use what you saw: the street (${T.street}), the vehicle, its colour, and what the other driver did. Verbs: frené, paré, chocó, no frenó, se pasó, retrocedió, salí del auto, llamé…`, 'Por: iba por la calle…, por la lluvia, por detrás. Para: para volver a la escuela, para terminar el examen.'][Math.min(lvl, 2)]);
  const head = `<div class="decl"><div class="dh"><b>CARABINEROS DE CHILE</b><small>Declaración del conductor</small></div><div class="df"><span>Fecha: ${now.toLocaleDateString('es-CL')}</span><span>Hora: ${hh}:${String(mm).padStart(2, '0')}</span><span>Lugar: ${esc(capFirst(T.street))}, Santiago</span><span>Clima: ${RUN.weather === 'rain' ? 'lluvia' : 'despejado'}</span></div></div>`;
  composer({ multiline: true, rows: 6, placeholder: 'Yo iba por… para… De repente…' });
  $id('ia').insertAdjacentHTML('afterbegin', head);
  let tries = 0;
  await waitSubmit(async raw => {
    youSaid(raw); session.stats.messages++; logLine('Tú', raw);
    if (looksEnglish(norm(raw))) { fb('warn', 'En español, por favor', ''); return false; }
    tries++; const c = declCheck(raw, T);
    const slips = [...c._.past.slips, ...c._.pp.slips];
    slips.slice(0, 4).forEach(s => fb('err', `<span class="fix"><s>${esc(s.wrote)}</s> → ${esc(s.fix)}</span>`, s.note || ''));
    c._.past.accents.slice(0, 2).forEach(s => fb('warn', `<span class="fix"><s>${esc(s.wrote)}</s> → ${esc(s.fix)}</span>`, s.note || 'Accent'));
    accentTips(raw);
    fb(c.pret ? 'ok' : 'warn', `Pretérito: ${c._.past.pret.length}`, c.pret ? '✓' : 'Three or more: frené, chocó, llamé…');
    fb(c.por && c.para ? 'ok' : 'warn', 'Por · Para', c.por && c.para ? '✓' : !c.por ? 'Add por: iba por la calle…, por la lluvia…' : 'Add para: para volver a la escuela, para terminar…');
    const det = [['street', '¿Por qué calle?'], ['vehicle', '¿Qué vehículo?'], ['color', '¿De qué color?'], ['action', '¿Qué hizo el otro conductor?']].filter(([k]) => !c[k]);
    fb(det.length ? 'warn' : 'ok', 'Los detalles', det.length ? det.map(d => d[1]).join(' · ') : '✓');
    if (c.wrongV.length) fb('err', 'Revisa', `It wasn’t a ${esc(c.wrongV[0])}: you saw ${esc(C.vehicle)}.`);
    if (c.wrongC.length) fb('err', 'Revisa', `Check the colour: it was ${esc(C.color)}.`);
    if (c.wrongLight) fb('err', 'Revisa', 'The light was red, not green.');
    if (!c.len) fb('warn', 'Más, por favor', `A little longer (${words(raw).length} words).`);
    const met = c.pret && c.por && c.para && !det.length && !c.wrongV.length && !c.wrongC.length && !c.wrongLight && c.len;
    if (met || tries >= 3) {
      session.writing.push({ scene: 'Declaración', text: raw }); session.details.parte = { met, slips: slips.length };
      finishMission('parte', met ? (slips.length <= 1 ? 3 : 2) : 1); ia('');
      await talk([met ? 'Muy bien, su declaración está completa. Muchas gracias.' : 'Gracias. Con esto es suficiente.'], CAST.carabinero);
      return raw;
    }
    return false;
  });
  await talk(['¡Me contaron lo del choque! ¿Estás bien? ¡Qué susto!', RUN.exam && RUN.exam.passed ? '¡Pero aprobaste el examen! ¡Felicitaciones!' : 'Y el examen… ¡la próxima vez seguro que lo apruebas!', 'Vamos a celebrar con una once: té, pan con palta… ¿cachai?', 'Mi próximo destino: las islas Galápagos. ¡Allí te espera un club de voluntarios!'], CAST.lucia);
}

/* ============ 8 · END OF SESSION ============ */
function endSession() {
  stopSpeech(); hideGo();
  const mins = Math.max(1, Math.round((Date.now() - session.started) / 60000)), total = session.missions.reduce((a, m) => a + m.stars, 0), D = session.details, E = D.exam || { points: 0, faults: [] };
  const badges = [
    ['Datos de Chile', 'Found all six facts about Chile', found.size >= 6],
    ['Ojo de águila', 'Every sign and every por/para tip right first time', D.teoria && D.teoria.signs + D.teoria.pp === 0],
    ['Licencia en mano', 'Passed the driving test with no faults', E.points === 100],
    ['Buen testigo', 'Every carabinero question right first time', D.testigos === 0],
  ];
  const el = $id('summary');
  el.innerHTML = `
    <div><p class="eyebrow">Fin del día · Santiago</p><h2>¡Chao, Santiago!</h2></div>
    <div class="stats">
      <div class="stat"><div class="v">${total}/12</div><div class="k">Estrellas</div></div>
      <div class="stat"><div class="v">${E.points}</div><div class="k">Puntos del examen</div></div>
      <div class="stat"><div class="v">${found.size}/6</div><div class="k">Datos de Chile</div></div>
      <div class="stat"><div class="v">${mins}</div><div class="k">Minutos</div></div>
    </div>
    <div class="mrows">${session.missions.map(m => `<div class="mrow"><span>${esc(m.title)}</span><span class="stars">${starStr(m.stars)}</span></div>`).join('')}</div>
    <div class="badges">${badges.map(([t, d, on]) => `<span class="badge${on ? '' : ' off'}" title="${esc(d)}">★ ${esc(t)}</span>`).join('')}</div>
    ${E.faults.length ? `<div><h3 class="lbl">Hoja del examen</h3><ol class="transcript" style="margin-top:8px">${E.faults.map(f => `<li>${esc(f.t)} (−${f.p})</li>`).join('')}</ol></div>` : ''}
    <div><h3 class="lbl">Lo que escribiste</h3><ol class="transcript" style="margin-top:8px">${session.writing.map(w => `<li><b>${esc(w.scene)}:</b> ${esc(w.text)}</li>`).join('')}</ol></div>
    <p class="outcomes">${session.textShown ? 'Text was turned on during this session' + (session.textReason === 'novoice' ? ' (no Spanish voice on this computer).' : session.textReason === 'accommodation' ? ' (accommodation link).' : '.') + ' · ' : 'Played audio-only (the por/para tips are always written). · '}Driving test: ${E.points}/100${E.passed ? ' (passed)' : ''}. Outcomes practised (30-3Y): LC–1.3 a (driving) · LC–1.4 b (preterite, por/para) · LC–2.1 a · LC–2.3 a · LC–3.1 a · LC–3.2 a · LC–4.1 b · A–4.2 b.</p>
    <div class="row"><button class="btn primary" type="button" id="againBtn" data-again>Jugar otra vez</button></div>`;
  el.hidden = false;
  try { SFX.celebrate(0); } catch (e) {}
  $id('againBtn').addEventListener('click', () => { el.hidden = true; window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); startGame(); });
  el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  setTask('That’s the end of the day. Your summary and report are below.', 'Fin'); ia('');
}

/* ============ 9 · BOOT ============ */
function syncSpeed() { document.querySelectorAll('[data-speed]').forEach(b => b.classList.toggle('on', b.dataset.speed === SETTINGS.speed)); }
function wireUI() {
  $id('introFace').innerHTML = luciaSVG('happy');
  $id('startBtn').addEventListener('click', () => { $id('intro').hidden = true; try { SFX.play('whoosh', { force: true }); } catch (e) {} startGame(); });
  $id('testVoice').addEventListener('click', () => talk(['¡Hola! Bienvenido a Santiago de Chile.'], CAST.lucia, { replay: true }));
  $id('replay').addEventListener('click', () => { if (Drive.DR.active && Drive.lastInstr) { session.stats.replays++; talk([Drive.lastInstr], CAST.examinadora, { replay: true }); } else replay(); });
  $id('helpBtn').addEventListener('click', onHelp);
  $id('gemClose').addEventListener('click', () => $id('gemCard').hidden = true);
  document.querySelectorAll('[data-speed]').forEach(b => b.addEventListener('click', () => { SETTINGS.speed = b.dataset.speed; saveSettings(); syncSpeed(); }));
  $id('slow').addEventListener('click', () => { const L = Drive.DR.active && Drive.lastInstr ? { lines: [Drive.lastInstr], who: CAST.examinadora } : lastSpoken; if (!L) return; const sp = SETTINGS.speed; SETTINGS.speed = 'lento'; session && session.stats.slow++; talk(L.lines, L.who, { replay: true }).then(() => { SETTINGS.speed = sp; }); });
  syncSpeed();
  $id('settingsBtn').addEventListener('click', () => { const d = $id('settingsDlg'); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); });
  $id('closeSettings').addEventListener('click', () => { const d = $id('settingsDlg'); if (d.close) d.close(); else d.removeAttribute('open'); });
  $id('optText').addEventListener('change', e => setText(e.target.checked, 'student'));
  $id('voiceSel').addEventListener('change', e => { SETTINGS.voice = e.target.value; saveSettings(); loadVoices(); talk(['Esta es mi voz.'], CAST.lucia, { replay: true }); });
  const setMute = m => { try { SFX.setMuted(m); } catch (e) {} $id('sfxOn').checked = !m; $id('optSfx').checked = !m; };
  try { setMute(SFX.muted()); } catch (e) {}
  $id('sfxOn').addEventListener('change', e => setMute(!e.target.checked));
  $id('optSfx').addEventListener('change', e => setMute(!e.target.checked));
  document.querySelectorAll('.libtabs button').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('.libtabs button').forEach(x => x.classList.toggle('on', x === b)); document.querySelectorAll('.libpane').forEach(p => p.hidden = p.id !== b.dataset.pane); }));
  document.addEventListener('keydown', e => { if (e.key === 'r' && e.altKey) $id('replay').click(); });
  initVoices();
  session = newSession();
  if (ACCOMMODATION) setText(true, 'accommodation');
  renderMissions(); renderGems(); renderVocab();
}
wireUI();
window.__santiago = { get session() { return session; }, RUN, Drive, CRASHES, analyzePorPara, analyzePast, declCheck, startGame, setText, endSession, openGem };
