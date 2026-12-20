(() => {
'use strict';
const CFG = window.GAME;
const N_ROUNDS = 20;
const $ = id => document.getElementById(id);

const S = window.SEASONAL, TH = S.THEMES[CFG.theme], SHAPES = S.SHAPES, shapeSvg = S.svg;
document.documentElement.style.setProperty('--night2', TH.bg[0]);
document.documentElement.style.setProperty('--night', TH.bg[1]);
document.documentElement.style.setProperty('--gold', TH.accent);
$('startShapes').innerHTML = TH.shapes.map(k => shapeSvg(k).replace('<svg ', `<svg style="--c:${SHAPES[k].c[0]}" `)).join('');

/* ---------- board ---------- */
const board = $('board');
let tiles = [];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.random() * (b - a);

function buildBoard() {
  board.innerHTML = ''; tiles = [];
  // longest words go in the roomiest shapes; the tightest shapes get the shortest words
  const kinds = shuffle(Array.from({ length: CFG.words.length }, (_, i) => TH.shapes[i % TH.shapes.length]));
  const need = w => Math.max(Math.max(...w.word.split(' ').map(t => t.length)), w.word.length / 2); // rough width needed, allowing two lines
  const byLen = shuffle(CFG.words.map((w, i) => ({ ...w, i }))).sort((p, q) => need(q) - need(p));
  const slots = kinds.map((k, s) => s).sort((p, q) => SHAPES[kinds[p]].room - SHAPES[kinds[q]].room || Math.random() - .5);
  const slotWord = new Array(kinds.length);
  slots.forEach((s, n) => slotWord[s] = byLen[n]);
  kinds.forEach((k, s) => {
    const w = slotWord[s], S = SHAPES[k];
    const cell = document.createElement('div'); cell.className = 'cell';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tok k-' + k + (S.dark ? ' dk' : '');
    b.style.setProperty('--r', rnd(-16, 16).toFixed(1) + 'deg');
    b.style.setProperty('--dx', rnd(-4, 4).toFixed(1) + '%'); b.style.setProperty('--dy', rnd(-4, 4).toFixed(1) + '%');
    b.style.setProperty('--c', S.c[Math.random() * S.c.length | 0]);
    b.setAttribute('aria-label', w.word);
    b.innerHTML = shapeSvg(k);
    const lab = document.createElement('span'); lab.className = 'w'; lab.textContent = w.word;
    const [x, y, bw, bh] = S.box;
    Object.assign(lab.style, { left: x + '%', top: y + '%', width: bw + '%', height: bh + '%' });
    b.appendChild(lab);
    b.addEventListener('click', () => pick(w.i, b));
    cell.appendChild(b); board.appendChild(cell);
    tiles[w.i] = b;
  });
  fitAll();
}
function fitAll() {
  tiles.forEach(b => {
    const lab = b.querySelector('.w'), w = lab.clientWidth, h = lab.clientHeight;
    if (!w) return;
    const fit = wrap => {
      lab.style.whiteSpace = wrap ? 'normal' : 'nowrap';
      let fs = Math.min(h * (wrap ? .78 : .9), 30);
      lab.style.fontSize = fs + 'px';
      while (fs > 7 && (lab.scrollWidth > w + 1 || lab.scrollHeight > h + 1)) { fs -= .5; lab.style.fontSize = fs + 'px'; }
      return (lab.scrollWidth > w + 1 || lab.scrollHeight > h + 1) ? 0 : fs;
    };
    const one = fit(false);
    if (/\s/.test(lab.textContent)) { const two = fit(true); if (one && two < one * 1.2) fit(false); }
  });
}
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fitAll, 120); });
if (document.fonts) document.fonts.ready.then(fitAll);

/* ---------- sound + haptics ---------- */
let ac;
function audio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} return ac; }
function tone(freq, t0, dur, type, vol) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
}
function chime() { [[1046.5, 0], [1318.5, .09], [1568, .18]].forEach(([f, d]) => { tone(f, d, .7, 'sine', .22); tone(f * 2, d, .3, 'sine', .05); }); }
function buzz() { tone(110, 0, .42, 'sawtooth', .22); tone(116, 0, .42, 'square', .12); tone(82, .02, .4, 'square', .1); }
function haptic() { try { if (navigator.vibrate) navigator.vibrate([90, 50, 120]); } catch (e) {} }

/* ---------- voice: target language only, never an English voice ---------- */
let voice = null;
function chooseVoice() {
  const vs = (speechSynthesis && speechSynthesis.getVoices()) || [];
  const score = v => {
    const L = v.lang.replace('_', '-').toLowerCase();
    if (!L.startsWith(CFG.lang)) return -1;
    let s = 0;
    CFG.locales.forEach((loc, i) => { if (L === loc) s += (CFG.locales.length - i) * 10; });
    if (/natural|online/i.test(v.name)) s += 100; else if (/google/i.test(v.name)) s += 50;
    return s;
  };
  voice = vs.map(v => [score(v), v]).filter(p => p[0] >= 0).sort((a, b) => b[0] - a[0]).map(p => p[1])[0] || null;
  $('say').hidden = !voice;
}
if ('speechSynthesis' in window) { chooseVoice(); speechSynthesis.onvoiceschanged = chooseVoice; }
function speak(text) {
  if (!voice || !$('voiceOn').checked) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = .9; speechSynthesis.speak(u); } catch (e) {}
}
$('say').addEventListener('click', () => { if (cur) { const v = $('voiceOn'); const was = v.checked; v.checked = true; speak(cur.hint); v.checked = was; } });

/* ---------- game ---------- */
let queue = [], qi = 0, ok = 0, cur = null, missed = [];
function start() {
  audio(); $('start').hidden = true; $('end').hidden = true;
  buildBoard();
  queue = shuffle(CFG.words.map((_, i) => i)).slice(0, N_ROUNDS);
  qi = 0; ok = 0; missed = [];
  $('ok').textContent = '0';
  next();
}
function next() {
  document.body.classList.remove('wait');
  if (qi >= queue.length) return finish();
  cur = CFG.words[queue[qi]]; cur.i = queue[qi];
  $('qChip').textContent = (qi + 1) + ' / ' + N_ROUNDS;
  $('hintLbl').textContent = CFG.hintWord + ' ' + (qi + 1);
  $('hintTxt').textContent = cur.hint;
  const c = $('hintCard'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
  speak(cur.hint);
}
function pick(i, b) {
  if (!cur || document.body.classList.contains('wait') || b.disabled) return;
  document.body.classList.add('wait');
  const right = tiles[cur.i];
  if (i === cur.i) {
    ok++; $('ok').textContent = ok;
    b.classList.add('won'); b.disabled = true; chime();
    qi++; setTimeout(next, 750);
  } else {
    buzz(); haptic();
    b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig');
    missed.push(cur);
    setTimeout(() => { b.classList.remove('wig'); right.classList.add('show'); }, 450);
    setTimeout(() => { right.classList.remove('show'); right.classList.add('gone'); right.disabled = true; qi++; next(); }, 2200);
  }
}
function finish() {
  cur = null; document.body.classList.add('wait');
  $('hintLbl').textContent = ' '; $('hintTxt').textContent = CFG.doneLine;
  const pct = ok / N_ROUNDS, st = pct >= .9 ? 3 : pct >= .7 ? 2 : pct >= .5 ? 1 : 0;
  $('res').textContent = ok + ' / ' + N_ROUNDS;
  $('stars').innerHTML = [0, 1, 2].map(k => k < st ? '★' : '<span class="off">★</span>').join('');
  $('msg').textContent = CFG.msgs[st];
  $('missWrap').innerHTML = missed.length ? '<p><b>Words to review:</b></p><ul class="miss">' +
    missed.map(m => `<li><b>${m.word}</b> <i>(${m.en})</i><br>${m.hint}</li>`).join('') + '</ul>' : '<p><b>' + CFG.perfect + '</b></p>';
  $('end').hidden = false;
  if (st >= 2) chime();
}
$('go').addEventListener('click', start);
$('again').addEventListener('click', start);
buildBoard();

S.backdrop($('snow'), TH.fx);
})();
