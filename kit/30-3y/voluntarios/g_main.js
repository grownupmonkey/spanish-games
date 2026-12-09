/* ============ 6 · PANELS ============ */
const MISSIONS = [['equipo', 'El equipo'], ['antes', 'Antes y ahora'], ['jornada', 'La jornada'], ['compromiso', 'El compromiso']];
function renderMissions(cur) { $id('missionList').innerHTML = MISSIONS.map(([id, t]) => { const m = session.missions.find(x => x.id === id); return `<li class="${m ? 'done' : id === cur ? 'cur' : ''}"><span>${esc(t)}</span><span class="stars">${m ? starStr(m.stars) : ''}</span></li>`; }).join(''); }
function finishMission(id, stars) { stars = Math.max(1, Math.min(3, stars)); session.missions.push({ id, title: MISSIONS.find(m => m[0] === id)[1], stars }); renderMissions(); try { SFX.play('mission'); } catch (e) {} }
function renderVocab() { $id('vocabList').innerHTML = VOCAB.map(w => `<li class="wb"><button type="button" class="aplay small" data-w="${esc(w)}">▶</button><span>${esc(w)}</span></li>`).join(''); $id('vocabList').querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => talk([b.dataset.w], CAST.lucia, { replay: true }))); }
const found = new Set();
function renderGems() { $id('gemCount').textContent = `${found.size}/6`; $id('gemList').innerHTML = GEMS.map(g => `<li class="${found.has(g.id) ? 'on' : ''}">${found.has(g.id) ? '✦' : '·'} ${found.has(g.id) ? esc(g.t) : '???'}</li>`).join(''); document.querySelectorAll('.scene .gem').forEach(n => n.classList.toggle('found', found.has(n.dataset.gem))); }
function openGem(id) { const g = GEMS.find(x => x.id === id); if (!g) return; found.add(id); renderGems(); $id('gemEs').textContent = g.es; $id('gemEn').textContent = g.en; $id('gemCard').hidden = false; talk([g.es], CAST.lucia, { replay: true }); try { SFX.play('star'); } catch (e) {} }
function setScene(svg) {
  $id('sceneHost').innerHTML = svg;
  document.querySelectorAll('.scene .gem').forEach(g => { g.addEventListener('click', e => { e.stopPropagation(); openGem(g.dataset.gem); }); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGem(g.dataset.gem); } }); });
  renderGems();
}
function onSpeak(who, on) { const id = who.member || who.fig; if (id) document.querySelectorAll(`.fig[data-who="${id}"], .mcard[data-id="${id}"]`).forEach(n => n.classList.toggle('speaking', on)); }
const place = t => { $id('place').textContent = t; };
const memberVoice = m => ({ name: m.name, pitch: m.pitch, rate: m.rate, member: m.id });
CAST.lucia.fig = 'lucia'; CAST.aurelio.fig = 'aurelio'; CAST.guarda.fig = 'guarda';

/* drag-or-click helper: items move into zones (from game 6) */
function dragify(root, itemSel, zoneSel, onDrop, onPick) {
  root.querySelectorAll(itemSel).forEach(el => { el.addEventListener('click', e => { if (e.detail === 0 && !e.target.closest('button.aplay')) onPick(el.dataset.id); }); if (el.tagName !== 'BUTTON') el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); onPick(el.dataset.id); } }); });
  root.querySelectorAll(itemSel).forEach(el => el.addEventListener('pointerdown', e => {
    if (e.button > 0 || e.target.closest('button.aplay')) return;
    e.preventDefault(); const x0 = e.clientX, y0 = e.clientY, r0 = el.getBoundingClientRect(); let ghost = null, over = null;
    const zoneAt = (x, y) => { const t = document.elementFromPoint(x, y); return t && t.closest(zoneSel); };
    const mv = ev => {
      if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      if (!ghost) { ghost = el.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r0.width + 'px'; document.body.appendChild(ghost); el.classList.add('dragging'); }
      ghost.style.left = (ev.clientX - (x0 - r0.left)) + 'px'; ghost.style.top = (ev.clientY - (y0 - r0.top)) + 'px';
      const z = zoneAt(ev.clientX, ev.clientY); if (z !== over) { over && over.classList.remove('over'); over = z; over && over.classList.add('over'); }
    };
    const up = ev => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (!ghost) { onPick(el.dataset.id); return; }
      ghost.remove(); ghost = null; el.classList.remove('dragging'); over && over.classList.remove('over');
      onDrop(el.dataset.id, zoneAt(ev.clientX, ev.clientY));
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }));
}

/* ============ 7 · THE WEEK ============ */
const RUN = {};
async function startGame() {
  session = newSession(); found.clear(); clearFb(); ia(''); hideGo();
  $id('summary').hidden = true; $id('summary').innerHTML = '';
  Object.keys(RUN).forEach(k => delete RUN[k]);
  RUN.team = shuffle(TEAM).slice(0, 4);
  renderMissions('equipo');
  await missionEquipo();
  await missionAntes();
  await missionJornada();
  await missionCompromiso();
  endSession();
}

/* ---- 1 · meet the team, give everyone a job, hace + time ---- */
const DUR = { camila: 'dos años', mateo: 'tres meses', valentina: 'un año', diego: 'dos semanas', sofia: 'seis meses', andres: 'diez años' };
async function missionEquipo() {
  renderMissions('equipo'); clearFb(); ia(''); place('Puerto Ayora · Isla Santa Cruz · la estación'); setScene(estacionSVG(RUN.team));
  await titleCard('Misión 1', 'El equipo', 'La estación de voluntarios');
  await talk(['¡Hola! ¡Bienvenido a las islas Galápagos!', 'Estamos en Puerto Ayora, en la isla Santa Cruz. Esta semana somos voluntarios en la estación.', 'Te presento al equipo. Escucha bien: después tienes que darle un trabajo a cada persona.'], CAST.lucia);
  setTask('Meet the team. Each person tells you <b>how long</b> they’ve been here, <b>why</b> they came and what they can or can’t do. Click the sparkles ✦ to find <i>Datos de Galápagos</i>.', 'El equipo');
  for (const m of RUN.team) await talk(m.lines, memberVoice(m));
  const checks = await roleBoard();
  clearFb();
  await talk(['¡Perfecto! Ahora una pregunta: ¿quién lleva más tiempo aquí?'], CAST.lucia);
  setHelp(lvl => ['Hace dos años que vivo aquí = I’ve lived here for two years. Llegué hace dos semanas = I arrived two weeks ago.', 'Compare: diez años > dos años > un año > seis meses > tres meses > dos semanas.'][Math.min(lvl, 1)]);
  const T = RUN.team, most = T.reduce((a, b) => a.days > b.days ? a : b), least = T.reduce((a, b) => a.days < b.days ? a : b), any = pick(T);
  const Qs = [
    { q: '¿Quién lleva más tiempo en las islas?', opts: T.map(m => ({ label: m.name, ok: m === most })) },
    { q: '¿Quién llegó hace menos tiempo?', opts: T.map(m => ({ label: m.name, ok: m === least })) },
    { q: `¿Hace cuánto tiempo que ${any.name} está aquí?`, opts: shuffle([any, ...shuffle(TEAM.filter(m => m !== any)).slice(0, 2)]).map(m => ({ label: `Hace ${DUR[m.id]}.`, ok: m === any })) },
  ];
  let qm = 0;
  for (const [n, Q] of Qs.entries()) {
    setTask(`${esc(Q.q)} <span class="cnt">${n + 1}/3</span><br><small class="keyhelp">Listen again with the ▶ buttons on the team cards if you need to.</small>`, '¿Hace cuánto?'); window.__q = Q;
    if (n) talk([Q.q], CAST.lucia);
    qm += await choice(Q.opts);
  }
  window.__q = null; ia('');
  session.details.equipo = { checks, qm }; session.stats.misses += qm;
  finishMission('equipo', checks === 1 && qm === 0 ? 3 : checks <= 2 && qm <= 2 ? 2 : 1);
}
function roleBoard() {
  const team = RUN.team, placed = {}, ok = new Set(), bad = new Set(); let sel = null, checks = 0;
  setTask('Give each person the right job: <b>drag them onto a job</b> (or click a person, then a job). Two jobs stay empty. Then <b>Comprobar</b>.', 'El equipo');
  setHelp(lvl => ['Listen for what each person can or can’t do: sé…, nado muy bien, me mareo en los barcos, no me gusta el agua fría, hablo tres idiomas…', 'Press ▶ on a card to hear that person again.'][Math.min(lvl, 1)]);
  return new Promise(resolve => {
    const card = (m, locked) => `<div class="mcard${locked ? ' locked' : ''}${sel === m.id ? ' sel' : ''}" data-id="${m.id}" tabindex="0"><span class="mav">${headSVG(m.look)}</span><b>${esc(m.name)}</b><button class="aplay small" type="button" data-play="${m.id}" aria-label="Escuchar a ${esc(m.name)}">▶</button></div>`;
    const draw = () => {
      ia(`<div class="mboard"><div class="mapps"><h4>El equipo</h4>${team.filter(m => !Object.values(placed).includes(m.id)).map(m => card(m)).join('') || '<p class="keyhelp">Everyone has a job. Press Comprobar.</p>'}</div>
        <div class="mjobs">${ROLES.map(r => { const m = team.find(x => placed[r.id] === x.id); return `<div class="mjob${m && ok.has(r.id) ? ' good' : ''}${m && bad.has(r.id) ? ' bad' : ''}" data-role="${r.id}"><div class="mjt"><span class="ric">${r.ic}</span><div><b>${esc(r.es)}</b><small>${esc(r.note)}</small></div></div><div class="mslot">${m ? card(m, ok.has(r.id)) : '<span class="ph">Arrastra aquí</span>'}</div></div>`; }).join('')}</div></div>
        <div class="row"><button class="btn primary" type="button" id="checkMatch"${Object.keys(placed).length < team.length ? ' disabled' : ''}>Comprobar</button></div>`);
      const root = $id('ia');
      root.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const m = TEAM.find(x => x.id === b.dataset.play); session.stats.replays++; talk(m.lines, memberVoice(m), { replay: true }); }));
      root.querySelectorAll('.mjob').forEach(z => z.addEventListener('click', e => { if (sel && !e.target.closest('[data-play]')) drop(sel, z); }));
      dragify(root, '.mcard:not(.locked)', '.mjob, .mapps', drop, id => { sel = sel === id ? null : id; draw(); });
      const cb = $id('checkMatch'); if (cb) cb.addEventListener('click', check);
    };
    const drop = (id, zone) => {
      const from = Object.keys(placed).find(k => placed[k] === id); if (from && ok.has(from)) return;
      if (!zone || zone.classList.contains('mapps')) { if (from) { delete placed[from]; bad.delete(from); } sel = null; draw(); return; }
      const rid = zone.dataset.role; if (ok.has(rid)) return;
      const prev = placed[rid]; if (from) delete placed[from]; if (prev && from) placed[from] = prev;
      placed[rid] = id; bad.delete(rid); if (from) bad.delete(from); sel = null; try { SFX.play('soft'); } catch (e) {} draw();
    };
    const check = async () => {
      checks++; bad.clear(); let right = 0;
      Object.entries(placed).forEach(([rid, mid]) => { if (TEAM.find(m => m.id === mid).role === rid) { ok.add(rid); right++; } else bad.add(rid); });
      if (right === team.length) { draw(); $id('checkMatch').disabled = true; fb('ok', '¡Perfecto!', checks === 1 ? 'Everyone has the right job, first try.' : `All right after ${checks} tries.`); await wait(900); resolve(checks); return; }
      try { SFX.play('wrong'); } catch (e) {}
      if (checks >= 3) { team.forEach(m => { Object.keys(placed).forEach(k => { if (placed[k] === m.id) delete placed[k]; }); placed[m.role] = m.id; ok.add(m.role); }); bad.clear(); draw(); $id('checkMatch').disabled = true; fb('info', 'Las respuestas', 'Here are the right jobs.'); await goButton('Siguiente →'); hideGo(); resolve(checks); return; }
      fb('warn', `${right}/${team.length}`, 'The glowing ones are in the wrong job. Green ones are locked. Listen again and move the others.'); draw();
    };
    window.__roles = { placed, drop: (mid, rid) => drop(mid, rid ? document.querySelector(`.mjob[data-role="${rid}"]`) : null), team };
    draw();
  });
}

/* ---- 2 · Don Aurelio: the island fifty years ago (imperfect) ---- */
async function missionAntes() {
  renderMissions('antes'); clearFb(); ia(''); place('Puerto Ayora · el muelle'); RUN.mode = 'ahora'; setScene(puertoSVG('ahora'));
  await titleCard('Misión 2', 'Antes y ahora', 'Don Aurelio, pescador');
  await talk(['Buenas tardes, joven. Me llamo Aurelio. Nací aquí, en Puerto Ayora, hace setenta años.', 'Cuando yo era niño, la isla era muy diferente. Te voy a contar cómo era.', 'Escucha, y toca en el dibujo la parte que cambió.'], CAST.aurelio);
  setHelp(lvl => ['Había = there was / there were. Era = it was. No había = there wasn’t / there weren’t.', 'Use the Antes / Ahora switch to compare the two pictures.'][Math.min(lvl, 1)]);
  const facts = shuffle(ANTES); let misses = 0;
  const toggle = () => `<div class="row"><div class="seg modeSeg" role="group"><button type="button" data-mode="antes"${RUN.mode === 'antes' ? ' class="on"' : ''}>Antes</button><button type="button" data-mode="ahora"${RUN.mode === 'ahora' ? ' class="on"' : ''}>Ahora</button></div></div>`;
  for (const [n, F] of facts.entries()) {
    setTask(`Listen to Don Aurelio and <b>tap the part of the picture</b> he is talking about. Switch between <b>Antes</b> and <b>Ahora</b> to compare. <span class="cnt">${n + 1}/6</span>`, 'Antes y ahora');
    window.__fact = F;
    const drawToggle = () => { ia(toggle()); $id('ia').querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { RUN.mode = b.dataset.mode; setScene(puertoSVG(RUN.mode)); wireZones(); drawToggle(); })); };
    let resolveFact;
    const done = new Promise(r => { resolveFact = r; });
    const wireZones = () => document.querySelectorAll('.scene .zone').forEach(z => z.addEventListener('click', async () => {
      if (z.dataset.zone === F.id) { z.classList.add('hit'); try { SFX.play('correct'); } catch (e) {} fb('ok', '¡Eso es!', F.en); resolveFact(); }
      else { misses++; z.classList.remove('miss'); void z.getBBox; z.classList.add('miss'); setTimeout(() => z.classList.remove('miss'), 500); try { SFX.play('wrong'); } catch (e) {} fb('warn', 'Mmm…', 'Not that part. Listen again.'); talk([F.say], CAST.aurelio, { replay: true }); }
    }));
    setScene(puertoSVG(RUN.mode)); drawToggle(); wireZones();
    talk([F.say], CAST.aurelio);
    await done; await wait(700); clearFb();
  }
  window.__fact = null;
  await talk(['Así era mi isla. Ahora tú: ¿cómo era tu ciudad, o tu escuela, cuando eras pequeño?', '¿Qué había? ¿Qué hacías?'], CAST.aurelio);
  setTask('Tell Don Aurelio what <b>your town or school was like</b> when you were little. Use the <b>imperfect</b> (two or more verbs: <i>había, era, vivía, jugaba…</i>).', 'Antes y ahora');
  setHelp(lvl => ['Imperfect: -aba (jugaba, caminaba), -ía (vivía, tenía, hacía). Había = there was / were. Era = it was.', 'Example pattern: Cuando era pequeño/a, vivía en… Había… En mi escuela…'][Math.min(lvl, 1)]);
  composer({ multiline: true, rows: 3, placeholder: 'Cuando era pequeño/a, …' });
  let tries = 0, wrote = null;
  await waitSubmit(async raw => {
    youSaid(raw); session.stats.messages++; logLine('Tú', raw);
    if (looksEnglish(norm(raw))) { fb('warn', 'En español, por favor', ''); await talk(['¿Cómo? En español, por favor.'], CAST.aurelio); return false; }
    tries++; const I = countImperfect(raw);
    I.a.slips.slice(0, 3).forEach(s => fb('err', `<span class="fix"><s>${esc(s.wrote)}</s> → ${esc(s.fix)}</span>`, s.note || ''));
    accentTips(raw);
    const met = I.n >= 2 && words(raw).length >= 8;
    fb(I.n >= 2 ? 'ok' : 'warn', `Imperfecto: ${I.n}`, I.n >= 2 ? esc(I.forms.slice(0, 4).join(', ')) : 'Two or more: había, era, vivía, jugaba…');
    if (met || tries >= 3) { wrote = raw; session.writing.push({ scene: 'Antes (Don Aurelio)', text: raw }); ia(''); await talk([met ? '¡Qué bonito! Todo cambia, ¿verdad? Por eso hay que cuidar lo que tenemos.' : 'Ya veo. Gracias, joven.'], CAST.aurelio); return { met }; }
    await talk(['Cuéntame más: ¿qué había en tu ciudad? ¿Qué hacías con tus amigos?'], CAST.aurelio);
    return false;
  });
  const met = wrote && countImperfect(wrote).n >= 2;
  session.details.antes = { misses, met }; session.stats.misses += misses;
  finishMission('antes', misses <= 1 && met ? 3 : misses <= 3 ? 2 : 1);
}

/* ---- 3 · the clean-up and the tortoise count (radio instructions with por / para) ---- */
async function missionJornada() {
  renderMissions('jornada'); clearFb(); ia('');
  await titleCard('Misión 3', 'La jornada', 'Limpieza de playa y censo de tortugas');
  /* (a) the beach */
  place('Bahía Tortuga · limpieza de playa');
  const spots = shuffle(Object.keys(PLACES)), items = shuffle(ITEMS);
  const dup = items[0]; const pickItems = [dup, dup, ...items.slice(1, 5)];
  const placed = shuffle(pickItems).map((it, k) => ({ uid: 'i' + k, id: it.id, es: it.es, bin: it.bin, place: spots[k], x: PLACES[spots[k]].x, y: PLACES[spots[k]].y, taken: false }));
  RUN.placed = placed; setScene(playaSVG(placed));
  await talk(['¡Hola, equipo! Aquí Andrés, por la radio.', 'Hoy limpiamos la playa. Yo te digo qué recoger y dónde está. Después, lo pones en el contenedor correcto.'], CAST.radio);
  setHelp(lvl => ['Por las rocas = around the rocks. Cerca de = near. Junto a / al lado de = next to. Debajo de = under. En la orilla = at the water’s edge.', 'Es para el contenedor de vidrio = it goes in (is for) the glass bin.'][Math.min(lvl, 1)]);
  let cm = 0; const order = shuffle(placed);
  for (const [n, it] of order.entries()) {
    const B = BINS.find(b => b.id === it.bin);
    const line = `${pick(['Busca', 'Hay que recoger', 'Recoge'])} ${it.es} que está ${PLACES[it.place].es}. Es para el contenedor de ${B.es}.`;
    window.__item = it;
    setTask(`Listen to Andrés on the radio. <b>Tap the item</b> he means on the beach, then <b>the right bin</b>. <span class="cnt">${n + 1}/6</span>`, 'Limpieza de playa');
    let chosen = null;
    const drawBins = () => { ia(`<div class="bins">${BINS.map(b => `<button type="button" class="bin" data-bin="${b.id}" style="--bc:${b.c}"${chosen ? '' : ' disabled'}><span class="lid"></span><b>${esc(b.es)}</b></button>`).join('')}</div><p class="keyhelp">${chosen ? 'Now choose the bin.' : 'First tap the item on the beach.'}</p>`); };
    drawBins();
    talk([line], CAST.radio);
    await new Promise(resolve => {
      const wireItems = () => document.querySelectorAll('.scene .item').forEach(g => g.addEventListener('click', () => {
        if (g.dataset.item === it.uid) { chosen = it.uid; document.querySelectorAll('.scene .item').forEach(x => x.classList.toggle('sel', x === g)); try { SFX.play('soft'); } catch (e) {} drawBins(); wireBins(); }
        else { cm++; g.classList.remove('miss'); void g.getBBox; g.classList.add('miss'); try { SFX.play('wrong'); } catch (e) {} fb('warn', 'Esa no…', 'Listen for the place: por las rocas, cerca de…, junto a…'); talk([line], CAST.radio, { replay: true }); }
      }));
      const wireBins = () => $id('ia').querySelectorAll('[data-bin]').forEach(b => b.addEventListener('click', async () => {
        if (b.dataset.bin === it.bin) { it.taken = true; b.classList.add('ok'); try { SFX.play('correct'); } catch (e) {} fb('ok', '¡Bien!', `${it.es} → ${B.es}`); setScene(playaSVG(placed)); await wait(600); clearFb(); resolve(); }
        else { cm++; b.classList.add('no'); try { SFX.play('wrong'); } catch (e) {} fb('warn', 'Mmm…', '¿Es de ese material? Listen to the end: “Es para el contenedor de…”'); }
      }));
      wireItems(); window.__wireItems = wireItems;
    });
  }
  window.__item = null; ia('');
  await talk(['¡Excelente trabajo! La playa está limpia. Ahora vamos a la parte alta de la isla.'], CAST.radio);
  /* (b) the highlands */
  place('Santa Cruz · la parte alta · reserva de tortugas');
  const zoneKeys = Object.keys(ZONES); let torts = [];
  const uniqCount = ts => { const c = {}; ts.forEach(t => { const k = t.zone + t.big; c[k] = (c[k] || 0) + 1; }); return Object.values(c).filter(v => v === 1).length; };
  do { torts = []; for (let k = 0; k < 9; k++) { const z = zoneKeys[k % 4], b = ZONES[z].box; let px, py, tries = 0; do { px = b[0] + 40 + Math.random() * (b[2] - b[0] - 80); py = b[1] + Math.random() * (b[3] - b[1]); tries++; } while (tries < 40 && torts.some(o => Math.hypot(o.x - px, (o.y - py) * 1.6) < 95)); torts.push({ zone: z, big: Math.random() < .55, x: px, y: py, flip: Math.random() < .5 ? 1 : -1 }); } } while (uniqCount(torts) < 3);
  torts.sort((a, b) => a.y - b.y); RUN.torts = torts; setScene(alturasSVG(torts));
  await talk(['Hola, soy la guardaparques. Hoy contamos las tortugas gigantes de la reserva.', 'Yo te digo cuál buscar. ¡Pero no las toques! Solo míralas y tócalas en la pantalla.'], CAST.guarda);
  setHelp(lvl => ['Grande = big, pequeña = small. En la laguna, en el sendero, debajo de los árboles, en el pasto cerca de la cerca de madera.', 'Count carefully: only the tortoises in the place she names.'][Math.min(lvl, 1)]);
  const combos = {}; torts.forEach((t, k) => { const key = t.zone + (t.big ? 'G' : 'P'); (combos[key] = combos[key] || []).push(k); });
  const uniq = shuffle(Object.entries(combos).filter(([, v]) => v.length === 1)).slice(0, 3);
  let tm = 0;
  for (const [n, [key, [idx]]] of uniq.entries()) {
    const t = torts[idx], line = `Busca una tortuga ${t.big ? 'grande' : 'pequeña'} ${ZONES[t.zone].es}.`;
    setTask(`<b>Tap the tortoise</b> she describes. <span class="cnt">${n + 1}/${uniq.length + 1}</span>`, 'Censo de tortugas'); window.__tort = idx;
    talk([line], CAST.guarda);
    await new Promise(resolve => {
      document.querySelectorAll('.scene .tort').forEach(g => g.addEventListener('click', () => {
        if (+g.dataset.t === idx) { g.classList.add('hit'); try { SFX.play('correct'); } catch (e) {} fb('ok', '¡Esa es!', `${t.big ? 'Grande' : 'Pequeña'} · ${ZONES[t.zone].es}`); setTimeout(resolve, 700); }
        else { tm++; try { SFX.play('wrong'); } catch (e) {} fb('warn', 'No…', 'Check the size and the place.'); talk([line], CAST.guarda, { replay: true }); }
      }, { once: false }));
    });
    clearFb(); setScene(alturasSVG(torts));
  }
  window.__tort = null;
  const cz = pick(zoneKeys), count = torts.filter(t => t.zone === cz).length;
  const cq = `Última pregunta: ¿cuántas tortugas hay ${ZONES[cz].es}?`;
  setTask(`Count, then answer. <span class="cnt">${uniq.length + 1}/${uniq.length + 1}</span>`, 'Censo de tortugas');
  talk([cq], CAST.guarda); window.__q = { opts: [] };
  const nums = shuffle([...new Set([count, count + 1, Math.max(0, count - 1), count + 2])]).slice(0, 3); if (!nums.includes(count)) nums[0] = count;
  const opts = shuffle(nums).map(v => ({ label: `Hay ${v}.`, ok: v === count })); window.__q = { opts };
  tm += await choice(opts); window.__q = null;
  await talk(['¡Muy bien! Gracias por tu ayuda. Hace veinte años había muchas menos tortugas aquí.'], CAST.guarda);
  session.details.jornada = { clean: cm, torts: tm }; session.stats.misses += cm + tm;
  finishMission('jornada', cm + tm <= 2 ? 3 : cm + tm <= 5 ? 2 : 1);
}

/* ---- 4 · pledges (future) and a post for the club page (hace, imperfect, por/para) ---- */
async function missionCompromiso() {
  renderMissions('compromiso'); clearFb(); ia(''); place('La estación · el muro de compromisos'); RUN.notes = []; setScene(muroSVG([]));
  await titleCard('Misión 4', 'El compromiso', 'El muro de la estación');
  await talk(['¡Qué semana! Antes de irnos, cada voluntario escribe sus compromisos en el muro.', '¿Qué harás tú para proteger el medio ambiente cuando vuelvas a casa?'], CAST.lucia);
  setTask(`Write <b>three pledges</b> for the wall: what <b>will</b> you do? Use the <b>simple future</b> (three or more verbs), and <b>para</b> at least once (<i>…para proteger el mar</i>).`, 'Mis compromisos');
  setHelp(lvl => ['Simple future: infinitive + é: reciclaré, usaré, caminaré, ayudaré. Irregular: haré, tendré, podré, saldré.', 'Para + infinitive gives the reason: para proteger…, para ahorrar…, para no contaminar…'][Math.min(lvl, 1)]);
  composer({ multiline: true, rows: 4, placeholder: 'Reciclaré… Usaré… para…' });
  let tries = 0, pl = null;
  await waitSubmit(async raw => {
    youSaid(raw); session.stats.messages++; logLine('Tú', raw);
    if (looksEnglish(norm(raw))) { fb('warn', 'En español, por favor', ''); return false; }
    tries++; const F = analyzeFuture(raw), P = analyzePorPara(raw);
    F.slips.slice(0, 3).forEach(s => fb('err', `<span class="fix"><s>${esc(s.wrote)}</s> → ${esc(s.fix)}</span>`, 'Irregular future stem'));
    F.accents.slice(0, 2).forEach(s => fb('warn', `<span class="fix"><s>${esc(s.wrote)}</s> → ${esc(s.fix)}</span>`, 'Future endings have an accent: -é, -á, -án'));
    P.slips.slice(0, 2).forEach(s => fb('err', `<span class="fix"><s>${esc(s.wrote)}</s> → ${esc(s.fix)}</span>`, s.note));
    if (F.irA.length) fb('info', 'Futuro simple', '“Voy a reciclar” is correct, but here use the simple future: reciclaré.');
    accentTips(raw);
    fb(F.fut.length >= 3 ? 'ok' : 'warn', `Futuro: ${F.fut.length}`, F.fut.length >= 3 ? esc(F.fut.slice(0, 4).map(f => f.w).join(', ')) : 'Three or more: reciclaré, usaré, ayudaré…');
    fb(P.para.length ? 'ok' : 'warn', 'Para', P.para.length ? '✓' : 'Add a reason: para proteger…, para ahorrar…');
    RUN.notes = raw.split(/(?<=[.!?])\s+|\n+/).map(t => t.trim()).filter(Boolean).slice(0, 4); setScene(muroSVG(RUN.notes));
    const met = F.fut.length >= 3 && P.para.length >= 1;
    if (met || tries >= 3) { pl = { met, slips: F.slips.length + P.slips.length }; session.writing.push({ scene: 'Mis compromisos', text: raw }); ia(''); return raw; }
    return false;
  });
  await talk([pl.met ? '¡Me encantan tus compromisos! Ya están en el muro.' : 'Gracias. Ya están en el muro.', 'Último paso: escribe una publicación para la página del club. Cuéntales cuánto tiempo hace que estás aquí, cómo eras antes y qué aprendiste.'], CAST.lucia);
  clearFb();
  setTask(`Write a <b>post for the club page</b> (about <b>40 words</b>).
    <ul class="checklist"><li><b>Hace + time</b>: <i>Hace una semana que estoy en Galápagos…</i></li><li>The <b>imperfect</b> for before: <i>Antes no sabía… / Antes pensaba…</i></li><li><b>Por</b> at least once: <i>por la playa, por la mañana, por eso…</i></li></ul>`, 'La publicación');
  setHelp(lvl => ['Hace + time + que + present: Hace cinco días que estoy aquí. Or a past action: Llegué hace cinco días.', 'Antes + imperfect: Antes no reciclaba. Antes creía que… Por: caminé por la playa, por la mañana, por eso…'][Math.min(lvl, 1)]);
  composer({ multiline: true, rows: 5, placeholder: 'Hace … que estoy en Galápagos. Antes…' });
  tries = 0; let post = null;
  await waitSubmit(async raw => {
    youSaid(raw); session.stats.messages++; logLine('Tú', raw);
    if (looksEnglish(norm(raw))) { fb('warn', 'En español, por favor', ''); return false; }
    tries++; const Hc = analyzeHace(raw), I = countImperfect(raw), P = analyzePorPara(raw);
    [...Hc.slips, ...P.slips, ...I.a.slips].slice(0, 4).forEach(s => fb('err', `<span class="fix"><s>${esc(s.wrote)}</s> → ${esc(s.fix)}</span>`, s.note || ''));
    accentTips(raw);
    fb(Hc.uses.length ? 'ok' : 'warn', 'Hace + tiempo', Hc.uses.length ? esc(Hc.uses[0]) : 'Add: Hace … que estoy aquí / Llegué hace …');
    fb(I.n >= 1 ? 'ok' : 'warn', `Imperfecto: ${I.n}`, I.n >= 1 ? '✓' : 'Add how things were before: Antes no sabía…');
    fb(P.por.length ? 'ok' : 'warn', 'Por', P.por.length ? '✓' : 'Add por: por la playa, por la mañana, por eso…');
    if (words(raw).length < 30) fb('warn', 'Más, por favor', `A little longer (${words(raw).length} words).`);
    const met = Hc.uses.length >= 1 && I.n >= 1 && P.por.length >= 1 && words(raw).length >= 30;
    if (met || tries >= 3) { post = { met, slips: Hc.slips.length + P.slips.length + I.a.slips.length }; session.writing.push({ scene: 'Publicación del club', text: raw }); ia(''); return raw; }
    return false;
  });
  session.details.compromiso = { pledges: pl, post };
  const both = pl.met && post.met, slips = pl.slips + post.slips;
  finishMission('compromiso', both ? (slips <= 1 ? 3 : 2) : 1);
  await talk(['¡Qué orgullo! Gracias por todo, voluntario.', 'Ha sido un viaje increíble: Antigua, Montevideo, Valencia, La Habana, Medellín, Barcelona, Santiago… ¡y ahora Galápagos!', 'Muy pronto te cuento mi próxima aventura. ¡Va a ser la más grande de todas!'], CAST.lucia);
}

/* ============ 8 · END OF SESSION ============ */
function endSession() {
  stopSpeech(); hideGo();
  const mins = Math.max(1, Math.round((Date.now() - session.started) / 60000)), total = session.missions.reduce((a, m) => a + m.stars, 0), D = session.details;
  const badges = [
    ['Datos de Galápagos', 'Found all six facts about the Galápagos', found.size >= 6],
    ['Buen jefe de equipo', 'Every job right on the first check, and every hace question right', D.equipo && D.equipo.checks === 1 && D.equipo.qm === 0],
    ['Oído de pescador', 'Matched all six of Don Aurelio’s memories without a miss', D.antes && D.antes.misses === 0],
    ['Playa limpia', 'Clean-up and tortoise count with no mistakes', D.jornada && D.jornada.clean + D.jornada.torts === 0],
  ];
  const el = $id('summary');
  el.innerHTML = `
    <div><p class="eyebrow">Fin de la semana · Galápagos</p><h2>¡Hasta pronto, Galápagos!</h2></div>
    <div class="stats">
      <div class="stat"><div class="v">${total}/12</div><div class="k">Estrellas</div></div>
      <div class="stat"><div class="v">${found.size}/6</div><div class="k">Datos de Galápagos</div></div>
      <div class="stat"><div class="v">${RUN.placed ? RUN.placed.filter(p => p.taken).length : 0}</div><div class="k">Cosas recogidas</div></div>
      <div class="stat"><div class="v">${mins}</div><div class="k">Minutos</div></div>
    </div>
    <div class="mrows">${session.missions.map(m => `<div class="mrow"><span>${esc(m.title)}</span><span class="stars">${starStr(m.stars)}</span></div>`).join('')}</div>
    <div class="badges">${badges.map(([t, d, on]) => `<span class="badge${on ? '' : ' off'}" title="${esc(d)}">★ ${esc(t)}</span>`).join('')}</div>
    <div><h3 class="lbl">Lo que escribiste</h3><ol class="transcript" style="margin-top:8px">${session.writing.map(w => `<li><b>${esc(w.scene)}:</b> ${esc(w.text)}</li>`).join('')}</ol></div>
    <p class="outcomes">${session.textShown ? 'Text was turned on during this session' + (session.textReason === 'novoice' ? ' (no Spanish voice on this computer).' : session.textReason === 'accommodation' ? ' (accommodation link).' : '.') + ' · ' : 'Played audio-only. · '}Outcomes practised (30-3Y): LC–1.3 a (the environment; relationships) · LC–1.4 b (imperfect, simple future, por/para, hace + time) · LC–2.1 a · LC–2.3 a · LC–3.1 a · LC–3.2 a · LC–4.1 b · A–4.4 b.</p>
    <div class="row"><button class="btn primary" type="button" id="againBtn" data-again>Jugar otra vez</button></div>`;
  el.hidden = false;
  try { SFX.celebrate(0); } catch (e) {}
  $id('againBtn').addEventListener('click', () => { el.hidden = true; window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); startGame(); });
  el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  setTask('That’s the end of the week. Your summary and report are below.', 'Fin'); ia('');
}

/* ============ 9 · BOOT ============ */
function syncSpeed() { document.querySelectorAll('[data-speed]').forEach(b => b.classList.toggle('on', b.dataset.speed === SETTINGS.speed)); }
function wireUI() {
  $id('introFace').innerHTML = luciaSVG('happy');
  setScene(estacionSVG(shuffle(TEAM).slice(0, 4)));
  $id('startBtn').addEventListener('click', () => { $id('intro').hidden = true; try { SFX.play('whoosh', { force: true }); } catch (e) {} startGame(); });
  $id('testVoice').addEventListener('click', () => talk(['¡Hola! Bienvenido a las islas Galápagos.'], CAST.lucia, { replay: true }));
  $id('replay').addEventListener('click', replay);
  $id('helpBtn').addEventListener('click', onHelp);
  $id('gemClose').addEventListener('click', () => $id('gemCard').hidden = true);
  document.querySelectorAll('[data-speed]').forEach(b => b.addEventListener('click', () => { SETTINGS.speed = b.dataset.speed; saveSettings(); syncSpeed(); }));
  $id('slow').addEventListener('click', () => { if (!lastSpoken) return; const sp = SETTINGS.speed; SETTINGS.speed = 'lento'; session && session.stats.slow++; talk(lastSpoken.lines, lastSpoken.who, { replay: true }).then(() => { SETTINGS.speed = sp; }); });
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
  document.addEventListener('keydown', e => { if (e.key === 'r' && e.altKey) replay(); });
  initVoices();
  session = newSession();
  if (ACCOMMODATION) setText(true, 'accommodation');
  renderMissions(); renderGems(); renderVocab();
}
wireUI();
window.__galapagos = { get session() { return session; }, RUN, TEAM, setScene, estacionSVG, puertoSVG, playaSVG, alturasSVG, muroSVG, PLACES, ITEMS, ZONES, analyzeHace, countImperfect, analyzeFuture, analyzePorPara, startGame, setText, endSession, openGem };
