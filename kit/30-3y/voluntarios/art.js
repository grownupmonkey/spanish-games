/* ============ ART: 2D SVG scenes (one light from the top left, three tones, contact shadows) ============ */
const lg = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rg = (id, stops, cx = .35, cy = .3) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".75">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
let SEED = 7; const srnd = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };
const W = 1200, H = 560;
const DEFS = `<defs>
  ${lg('sky', [[0, '#3E5FA8'], [.5, '#8FB8E6'], [.82, '#F3D3AE'], [1, '#F8BF8A']])}
  ${lg('skyOld', [[0, '#5A6FA0'], [.5, '#A9BEDB'], [.85, '#EAD6B8'], [1, '#E6C29A']])}
  ${lg('sea', [[0, '#3A9AC8'], [.5, '#2272A2'], [1, '#174E78']])}
  ${lg('sand', [[0, '#F6E2B8'], [1, '#DDBB82']])}
  ${lg('wetsand', [[0, '#D9BE8A'], [1, '#B99A66']])}
  ${lg('deck', [[0, '#C9925A'], [1, '#8A5A30']])}
  ${lg('wall', [[0, '#E9D7B6'], [1, '#C9AD84']], 1, 0)}
  ${lg('roof', [[0, '#8FA1B2'], [1, '#5E6E7E']])}
  ${lg('lava', [[0, '#5A5560'], [1, '#26222C']])}
  ${lg('hillDry', [[0, '#B8925E'], [1, '#8A6A40']])}
  ${lg('hillGreen', [[0, '#7FB35C'], [1, '#4C8638']])}
  ${lg('grass', [[0, '#8CC063'], [1, '#4F8A3A']])}
  ${lg('pond', [[0, '#5DAFC9'], [1, '#2E7C97']])}
  ${lg('shell', [[0, '#7A6A55'], [1, '#3E3428']])}
  ${lg('board', [[0, '#3A2C6E'], [1, '#221B44']])}
  ${rg('sunG', [[0, '#FFF6D8'], [.35, '#FFD58A', .75], [1, '#FFB86B', 0]], .5, .5)}
  ${rg('pad', [[0, '#9AD06E'], [.6, '#5E9A42'], [1, '#3C6E2C']])}
  ${rg('leaf', [[0, '#7FBF5A'], [.7, '#3E7A32'], [1, '#2A5A24']])}
  ${rg('dome', [[0, '#A08C6E'], [.55, '#6B5A44'], [1, '#33291E']])}
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
</defs>`;
const shadow = (x, y, rx, ry = rx * .22, o = .3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#0B0820" opacity="${o}" filter="url(#soft)"/>`;
function sparkleG(id, x, y) {
  return `<g class="gem" data-gem="${id}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="Dato de Galápagos">
    <circle r="30" fill="#fff" opacity=".001"/><circle class="halo" r="19" fill="#FFF6D8" opacity=".35"/>
    <path class="star" d="M0 -17 L4.2 -4.2 L17 0 L4.2 4.2 L0 17 L-4.2 4.2 L-17 0 L-4.2 -4.2Z" fill="#FFFDF4"/></g>`;
}
const svgWrap = (inner, cls = '') => `<svg class="scene ${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${DEFS}${inner}</svg>`;

/* ---------- shared full-body figures (feet at y = 34) ---------- */
function shade(hex, f) { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255]; return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))).toString(16).padStart(2, '0')).join(''); }
function famSVG(p) {
  const skin = p.skin, hair = p.hairC, shirt = p.shirtC, fem = !!p.fem, skinD = shade(skin, -0.16), shirtD = shade(shirt, -0.25), hairD = shade(hair, -0.28), pants = p.pantsC || (fem ? '#2F3A6B' : '#2E2A45');
  let s = '';
  if (p.style === 'long') s += `<path d="M-15 -30 C-19 -12 -17 0 -12 6 L12 6 C17 0 19 -12 15 -30 Z" fill="${hairD}"/>`;
  if (fem) { s += `<rect x="-8" y="16" width="5.5" height="16" rx="2.5" fill="${skinD}"/><rect x="2.5" y="16" width="5.5" height="16" rx="2.5" fill="${skinD}"/><path d="M-13 8 L13 8 L16.5 23 Q0 26 -16.5 23 Z" fill="${pants}"/>`; }
  else s += `<rect x="-9" y="9" width="7.5" height="23" rx="3" fill="${pants}"/><rect x="1.5" y="9" width="7.5" height="23" rx="3" fill="${shade(pants, -.2)}"/>`;
  s += `<ellipse cx="-5.5" cy="32.5" rx="5.5" ry="2.8" fill="#2A1D17"/><ellipse cx="5.5" cy="32.5" rx="5.5" ry="2.8" fill="#2A1D17"/>`;
  s += `<rect x="-19" y="-6" width="6.5" height="21" rx="3.2" fill="${skin}"/><rect x="12.5" y="-6" width="6.5" height="21" rx="3.2" fill="${skinD}"/>`;
  s += `<path d="M-13 -8 Q0 -12 13 -8 L14 14 Q0 16.5 -14 14 Z" fill="${shirt}" stroke="${shirtD}" stroke-width="1.2"/><path d="M-9 -5 Q-11 3 -10 11" stroke="#FFFFFF" stroke-opacity=".22" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M9 -5 Q11 3 10 11" stroke="#000000" stroke-opacity=".16" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M-13 -8 L-20 -3 L-19.5 5 L-13 5 Z M13 -8 L20 -3 L19.5 5 L13 5 Z" fill="${shirt}" stroke="${shirtD}" stroke-width="1.2" stroke-linejoin="round"/>`;
  s += `<rect x="-3.5" y="-14" width="7" height="6" fill="${skinD}"/><circle cx="-12.6" cy="-25" r="3" fill="${skinD}"/><circle cx="12.6" cy="-25" r="3" fill="${skinD}"/>`;
  s += `<ellipse cx="0" cy="-26" rx="12.5" ry="13.5" fill="${skin}"/><path d="M9 -31 Q13 -25 11 -17" stroke="${skinD}" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>`;
  if (p.style === 'short') s += `<path d="M-13 -24 C-15.5 -43 15.5 -43 13 -24 C11 -32 6 -35 -1 -33 C-6 -35 -11 -31 -13 -24 Z" fill="${hair}"/>`;
  else if (p.style === 'long') s += `<path d="M-13.8 -20 C-17 -45 17 -45 13.8 -20 C12.5 -30 8 -34 3 -35.5 C-2 -31 -8 -31 -13.8 -20 Z" fill="${hair}"/>`;
  else if (p.style === 'curly') s += `<g fill="${hair}">` + [[-11, -34, 6], [-4, -39, 6.5], [4, -39, 6.5], [11, -34, 6], [-14, -27, 4.5], [14, -27, 4.5], [0, -35, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('') + `</g>`;
  s += `<path d="M-8 -30.8 q3 -2 6 0 M2 -30.8 q3 -2 6 0" stroke="${hairD}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="-5" cy="-25.5" rx="1.9" ry="2.3" fill="#1D1410"/><ellipse cx="5" cy="-25.5" rx="1.9" ry="2.3" fill="#1D1410"/><circle cx="-4.4" cy="-26.4" r=".7" fill="#fff"/><circle cx="5.6" cy="-26.4" r=".7" fill="#fff"/>`;
  s += `<circle cx="-8.6" cy="-20.5" r="2.6" fill="#E0705E" opacity=".35"/><circle cx="8.6" cy="-20.5" r="2.6" fill="#E0705E" opacity=".35"/>`;
  if (p.beard) s += `<path d="M-12.4 -25 Q-12.5 -10 0 -9 Q12.5 -10 12.4 -25 Q10 -16 5 -16.5 Q0 -18.5 -5 -16.5 Q-10 -16 -12.4 -25 Z" fill="${hair}"/>`;
  s += `<g class="mouth"><path class="m-shut" d="M-3.6 -18.6 q3.6 3 7.2 0" stroke="${p.beard ? '#F2D9C4' : '#7A3B2A'}" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse class="m-open" cx="0" cy="-17.6" rx="3" ry="2.2" fill="#5A1E2C"/></g>`;
  if (p.hat) s += `<g><ellipse cx="0" cy="-37" rx="21" ry="4.6" fill="#C9A45E"/><path d="M-12 -37 Q-11 -52 0 -52 Q11 -52 12 -37 Z" fill="#E0BE76"/><path d="M-12 -40 h24" stroke="#7A4A22" stroke-width="3"/><path d="M-8 -48 Q-4 -51 2 -50" stroke="#fff" stroke-width="1.6" opacity=".45" fill="none"/></g>`;
  if (p.flower) s += `<g transform="translate(9 -37)"><g fill="#F06C8E">${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-3.2" rx="2.6" ry="3.4" transform="rotate(${r})"/>`).join('')}</g><circle r="1.8" fill="#FFC27A"/></g>`;
  if (p.cap) s += `<g><path d="M-13 -33 Q-12 -46 0 -46 Q12 -46 13 -33 Z" fill="${p.cap}"/><path d="M-1 -34 Q12 -35 21 -31 Q12 -29 -1 -31 Z" fill="${shade(p.cap, -.25)}"/></g>`;
  return `${shadow(0, 34, 16, 3.6, .34)}${s}`;
}
const personFig = (look, x, y, sc = 2.2, who = '') => `<g class="fig" data-who="${who}" transform="translate(${x} ${y - 34 * sc}) scale(${sc})"><g class="bob">${famSVG(look)}</g></g>`;
const headSVG = look => `<svg viewBox="-22 -50 44 44" aria-hidden="true"><rect x="-30" y="-60" width="60" height="70" fill="#3A2C6E"/><circle cx="0" cy="-28" r="20" fill="#6A3F7E" opacity=".6"/>${famSVG(look)}</svg>`;
const LUCIA = { skin: '#C68B63', hairC: '#2B1B14', style: 'long', shirtC: '#5FE0C8', fem: true, flower: true };
const AURELIO = { skin: '#A7714F', hairC: '#ECE7E0', style: 'short', shirtC: '#D9C7A3', pantsC: '#3E4A5E', beard: true, hat: true };
const RANGER = { skin: '#D7A07A', hairC: '#2B1B14', style: 'long', shirtC: '#6B7F3A', fem: true, cap: '#4A5A2A' };

/* ---------- props ---------- */
const cactus = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 40, 8)}<path d="M-6 0 Q-8 -60 -2 -110 L6 -110 Q10 -60 8 0 Z" fill="#8A6A46"/><path d="M4 -10 Q7 -60 6 -108" stroke="#5E4630" stroke-width="3" fill="none"/>
  ${[[-30, -120, 18, 26, -20], [24, -128, 17, 25, 18], [-4, -150, 18, 27, 4], [-46, -150, 14, 21, -36], [40, -160, 14, 20, 30], [6, -184, 14, 21, -6]].map(([px, py, rx, ry, r]) => `<ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="url(#pad)" transform="rotate(${r} ${px} ${py})"/><ellipse cx="${px - 4}" cy="${py - 8}" rx="${rx * .35}" ry="${ry * .3}" fill="#C9EBA0" opacity=".35" transform="rotate(${r} ${px} ${py})"/>`).join('')}</g>`;
const mangrove = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 70, 10)}<g stroke="#5E4630" stroke-width="4" fill="none">${[-40, -20, 0, 20, 40].map(dx => `<path d="M${dx} 0 Q${dx * .6} -30 ${dx * .3} -60"/>`).join('')}</g><ellipse cx="0" cy="-90" rx="90" ry="50" fill="url(#leaf)"/><ellipse cx="-40" cy="-108" rx="44" ry="28" fill="#5E9A42" opacity=".55"/><ellipse cx="34" cy="-74" rx="48" ry="22" fill="#24502A" opacity=".45"/></g>`;
const scalesia = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 0, 60, 9)}<path d="M-5 0 Q-7 -70 -2 -120 L6 -120 Q8 -70 6 0 Z" fill="#6B4B32"/><path d="M0 -110 L-50 -140 M2 -112 L50 -144" stroke="#6B4B32" stroke-width="5"/><ellipse cx="0" cy="-160" rx="92" ry="40" fill="url(#leaf)"/><ellipse cx="-30" cy="-174" rx="46" ry="18" fill="#7FBF5A" opacity=".5"/><ellipse cx="30" cy="-146" rx="56" ry="16" fill="#24502A" opacity=".4"/></g>`;
const seaLion = (x, y, s = 1, flip = 1) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">${shadow(0, 2, 62, 10)}<path d="M-60 0 Q-58 -26 -20 -30 Q20 -34 40 -52 Q52 -60 60 -50 Q64 -40 52 -30 Q44 -16 46 0 Z" fill="#8A6A52"/><path d="M-56 -4 Q-40 -22 -6 -24" stroke="#B89A80" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/><path d="M10 -6 Q20 -2 30 0 L10 2 Z" fill="#6B5040"/><circle cx="54" cy="-47" r="2.6" fill="#1A1410"/><path d="M60 -44 l8 -1 M60 -42 l8 2" stroke="#3A2A20" stroke-width="1"/><path d="M-60 0 l-14 -8 l4 10 z" fill="#6B5040"/></g>`;
const iguana = (x, y, s = 1, flip = 1) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">${shadow(0, 2, 40, 6)}<path d="M-50 -4 Q-30 -8 -10 -10 Q10 -16 26 -14 Q38 -14 42 -8 Q40 -2 28 -2 L-10 0 Q-34 2 -50 -4 Z" fill="#3A3640"/><path d="M-10 -11 l3 -6 l3 6 l3 -7 l3 7 l3 -7 l3 7 l3 -6 l3 6" stroke="#5A5560" stroke-width="2" fill="none"/><path d="M-6 -1 l-6 8 M14 -2 l4 8" stroke="#2A2630" stroke-width="3" stroke-linecap="round"/><circle cx="34" cy="-10" r="1.8" fill="#E8E0B0"/><path d="M-40 -6 Q-20 -10 0 -12" stroke="#7A7480" stroke-width="2" opacity=".55" fill="none"/></g>`;
const booby = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 2, 16, 4)}<path d="M-6 0 l-3 5 h8 z M4 0 l-1 5 h8 z" fill="#3FB8E8"/><ellipse cx="0" cy="-18" rx="11" ry="17" fill="#F2EEE6"/><path d="M-11 -22 Q-16 -6 -6 -2 Q-2 -16 -11 -22 Z" fill="#7A5A3E"/><path d="M8 -14 Q12 -24 6 -30" stroke="#C9C2B4" stroke-width="2" fill="none"/><circle cx="0" cy="-36" r="7" fill="#E8E2D6"/><path d="M5 -36 l12 3 l-12 2 z" fill="#5E8AA8"/><circle cx="2" cy="-38" r="1.5" fill="#1A1410"/></g>`;
const frigate = (x, y, s = 1) => `<path d="M${x - 30 * s} ${y} Q${x - 14 * s} ${y - 12 * s} ${x} ${y} Q${x + 14 * s} ${y - 12 * s} ${x + 30 * s} ${y}" stroke="#1E1A28" stroke-width="${3.2 * s}" fill="none" stroke-linecap="round"/>`;
function tortoise(x, y, s = 1, flip = 1, id = '') {
  return `<g class="tort" ${id !== '' ? `data-t="${id}" tabindex="0" role="button"` : ''} transform="translate(${x} ${y}) scale(${s * flip} ${s})">${shadow(0, 2, 58, 10, .34)}
    <rect x="-38" y="-14" width="14" height="16" rx="6" fill="#5A4A3A"/><rect x="22" y="-14" width="14" height="16" rx="6" fill="#4A3C2E"/>
    <path d="M40 -26 Q62 -40 70 -30 Q74 -20 62 -18 Q50 -18 40 -14 Z" fill="#6B5A48"/><circle cx="64" cy="-29" r="2.2" fill="#1A1410"/>
    <path d="M-52 -8 Q-56 -62 0 -66 Q56 -62 52 -8 Z" fill="url(#dome)"/>
    <g stroke="#2A2218" stroke-width="2.2" fill="none" opacity=".75"><path d="M-22 -60 L-30 -10 M22 -60 L30 -10 M-48 -30 Q0 -40 48 -30"/><path d="M-14 -48 h28 l6 14 h-40 z"/></g>
    <path d="M-34 -48 Q-20 -60 0 -60" stroke="#C9B490" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>
    <path d="M-52 -8 Q0 -2 52 -8" stroke="#2A2218" stroke-width="3" fill="none"/></g>`;
}

/* ---------- 1 · the station deck ---------- */
function estacionSVG(team, speaking) {
  SEED = 11; let s = `<rect width="${W}" height="${H}" fill="url(#sky)"/><circle data-gfx="sun" cx="980" cy="250" r="120" fill="url(#sunG)"/>`;
  s += `<path d="M0 300 Q160 280 300 296 Q420 270 560 292 L560 320 L0 320 Z" fill="#6A7FA8" opacity=".6"/><path d="M700 300 Q820 276 960 292 Q1080 282 1200 298 L1200 320 L700 320 Z" fill="#7A8CB0" opacity=".55"/>`;
  s += `<rect data-gfx="water" y="300" width="${W}" height="120" fill="url(#sea)"/>${Array.from({ length: 16 }, () => `<path data-gfx="ripple" d="M${srnd() * W} ${310 + srnd() * 90} q12 -4 24 0" stroke="#BFE3F2" stroke-width="2" opacity=".45" fill="none"/>`).join('')}`;
  s += frigate(380, 120, 1.2) + frigate(470, 90, .8) + frigate(820, 140, .9);
  /* the station building */
  s += `<g>${shadow(170, 380, 190, 18)}<rect x="10" y="190" width="320" height="190" fill="url(#wall)"/><path d="M0 196 L170 120 L340 196 Z" fill="url(#roof)"/><path d="M0 196 L170 120 L180 126 L14 200 Z" fill="#B7C6D3" opacity=".6"/>
    <rect x="40" y="250" width="70" height="60" fill="#2E4E6E"/><rect x="44" y="254" width="30" height="24" fill="#8FC3E6" opacity=".55"/><rect x="230" y="236" width="70" height="144" fill="#7A4A22"/><circle cx="288" cy="310" r="4" fill="#FFD25A"/>
    <rect x="80" y="204" width="222" height="34" rx="6" fill="#2E5E9E"/><text x="191" y="227" text-anchor="middle" font-family="Manrope, Arial" font-weight="800" font-size="17" fill="#fff">Estación de Voluntarios</text>
    <rect x="128" y="258" width="86" height="104" rx="6" fill="#F4EFE3" stroke="#7A4A22" stroke-width="4"/>${tortoise(171, 332, .45)}<text x="171" y="352" text-anchor="middle" font-family="Georgia" font-size="11" fill="#3A2A1A">George</text></g>`;
  s += cactus(1120, 390, .95);
  /* the deck */
  s += `<rect y="380" width="${W}" height="${H - 380}" fill="url(#deck)"/>${Array.from({ length: 9 }, (_, k) => `<path d="M0 ${392 + k * 20} H${W}" stroke="#6B4424" stroke-width="2" opacity=".55"/>`).join('')}<path d="M0 381 H${W}" stroke="#E6B47E" stroke-width="3" opacity=".6"/>`;
  s += `<g>${[60, 360, 660, 960].map(x => `<rect x="${x}" y="350" width="8" height="40" fill="#7A4A22"/>`).join('')}<path d="M0 352 H${W}" stroke="#8A5A30" stroke-width="6"/></g>`;
  s += `<g>${shadow(380, 386, 26, 5)}<rect x="376" y="300" width="8" height="86" fill="#6B4B32"/><rect x="334" y="292" width="92" height="44" rx="6" fill="#8A6A3E"/><rect x="338" y="296" width="84" height="36" rx="4" fill="#B8893E"/><text x="380" y="311" text-anchor="middle" font-family="Georgia" font-weight="700" font-size="11" fill="#3A2A12">CHARLES DARWIN</text><text x="380" y="326" text-anchor="middle" font-family="Georgia" font-size="11" fill="#3A2A12">1835</text><path d="M342 298 h40" stroke="#F2D49A" stroke-width="2" opacity=".6"/></g>`;
  s += seaLion(625, 528, .85, -1);
  const xs = [290, 505, 735, 905], all = team.map((t, k) => personFig(t.look, xs[k], 520, 2.6, t.id)).join('');
  s += personFig(LUCIA, 1060, 528, 2.6, 'lucia') + all;
  s += sparkleG('george', 171, 290) + sparkleG('darwin', 380, 278);
  return svgWrap(s, speaking ? 'speaking-' + speaking : '');
}

/* ---------- 2 · the harbour, antes and ahora ---------- */
function puertoSVG(mode, found = new Set()) {
  const old = mode === 'antes'; SEED = old ? 21 : 22;
  let s = `<rect width="${W}" height="${H}" fill="url(#${old ? 'skyOld' : 'sky'})"/><circle cx="160" cy="120" r="90" fill="url(#sunG)" opacity="${old ? .7 : 1}"/>`;
  /* hill (goats → green) */
  s += `<g class="zone" data-zone="cerro"><path d="M560 300 Q700 120 860 150 Q1000 120 1200 230 L1200 320 L560 320 Z" fill="url(#${old ? 'hillDry' : 'hillGreen'})"/><path d="M640 250 Q720 170 830 168" stroke="#fff" stroke-width="6" opacity=".18" fill="none"/>
    ${old ? [[760, 210], [830, 196], [905, 222], [980, 210]].map(([x, y]) => `<g transform="translate(${x} ${y})">${shadow(0, 8, 14, 3)}<rect x="-12" y="-10" width="24" height="12" rx="5" fill="#F2EEE6"/><rect x="-10" y="0" width="3" height="9" fill="#5A4A3A"/><rect x="7" y="0" width="3" height="9" fill="#5A4A3A"/><circle cx="14" cy="-12" r="6" fill="#E8E2D6"/><path d="M12 -18 l-3 -6 M17 -18 l2 -6" stroke="#7A6A55" stroke-width="2"/></g>`).join('')
      : Array.from({ length: 14 }, () => { const x = 620 + srnd() * 560, y = 200 + srnd() * 90; return `<ellipse cx="${x}" cy="${y}" rx="${18 + srnd() * 14}" ry="${10 + srnd() * 6}" fill="#3E7A32" opacity=".7"/>`; }).join('')}</g>`;
  s += `<rect data-gfx="water" y="300" width="${W}" height="110" fill="url(#sea)"/>${Array.from({ length: 14 }, () => `<path data-gfx="ripple" d="M${srnd() * W} ${312 + srnd() * 80} q12 -4 24 0" stroke="#BFE3F2" stroke-width="2" opacity=".45" fill="none"/>`).join('')}`;
  s += `<path d="M0 296 H540 Q590 330 560 412 H0 Z" fill="url(#sand)"/><path d="M0 298 H540" stroke="#FFF0CC" stroke-width="3" opacity=".5"/>`;
  /* houses → hotels */
  s += `<g class="zone" data-zone="casas">${old ? [[40, 70], [140, 60], [230, 74], [330, 64]].map(([x, w]) => `<g>${shadow(x + w / 2, 312, w * .6, 5)}<rect x="${x}" y="262" width="${w}" height="50" fill="url(#deck)"/><path d="M${x - 6} 264 L${x + w / 2} 236 L${x + w + 6} 264 Z" fill="#7A6A55"/><rect x="${x + w * .4}" y="282" width="14" height="30" fill="#4A2F18"/></g>`).join('')
      : [[20, 120, 120], [150, 100, 150], [262, 130, 104], [400, 110, 132]].map(([x, w, h]) => `<g>${shadow(x + w / 2, 312, w * .6, 5)}<rect x="${x}" y="${312 - h}" width="${w}" height="${h}" fill="url(#wall)"/><rect x="${x + w - 18}" y="${312 - h}" width="18" height="${h}" fill="#000" opacity=".12"/>${Array.from({ length: Math.floor(h / 26) }, (_, r) => Array.from({ length: Math.floor(w / 26) }, (_, c) => `<rect x="${x + 8 + c * 26}" y="${312 - h + 10 + r * 26}" width="16" height="14" fill="#2E4E6E"/><rect x="${x + 9 + c * 26}" y="${312 - h + 11 + r * 26}" width="6" height="5" fill="#BFE3F2" opacity=".6"/>`).join('')).join('')}<rect x="${x}" y="${312 - h - 8}" width="${w}" height="8" fill="#8E8A82"/></g>`).join('')}</g>`;
  /* lamps */
  s += `<g class="zone" data-zone="luz">${[80, 250, 420].map(x => old ? `<g>${shadow(x, 384, 10, 3)}<rect x="${x - 2}" y="340" width="4" height="44" fill="#4A3A2A"/><path d="M${x - 9} 330 h18 l-3 14 h-12 z" fill="#3A2A1A"/><rect x="${x - 6}" y="332" width="12" height="10" fill="#FFC27A" opacity=".85"/></g>` : `<g>${shadow(x, 384, 10, 3)}<rect x="${x - 3}" y="300" width="6" height="84" fill="#5E6E7E"/><path d="M${x} 302 q20 -10 32 0" stroke="#5E6E7E" stroke-width="5" fill="none"/><rect x="${x + 22}" y="300" width="20" height="7" rx="3" fill="#E8EEF4"/><rect x="${x + 24}" y="306" width="16" height="3" fill="#FFF3C4"/></g>`).join('')}</g>`;
  /* pier */
  s += `<g class="zone" data-zone="muelle">${old ? `${shadow(700, 352, 120, 6)}<rect x="590" y="330" width="220" height="14" fill="url(#deck)"/>${[600, 650, 700, 750, 800].map(x => `<rect x="${x}" y="344" width="8" height="40" fill="#5E4630"/>`).join('')}` : `${shadow(760, 356, 210, 8)}<rect x="560" y="326" width="400" height="26" fill="#C9C2B4"/><rect x="560" y="346" width="400" height="10" fill="#8E8A82"/><path d="M560 326 h400" stroke="#E8E2D6" stroke-width="3"/>${[600, 700, 800, 900].map(x => `<rect x="${x}" y="356" width="14" height="30" fill="#7A746C"/>`).join('')}`}</g>`;
  /* boats */
  s += `<g class="zone" data-zone="barcos">${old ? [[880, 360], [1010, 380], [1110, 350]].map(([x, y]) => `<g transform="translate(${x} ${y})">${shadow(0, 8, 46, 5, .2)}<path d="M-44 -6 L44 -6 L32 10 L-32 10 Z" fill="#9A5A30"/><path d="M-44 -6 L44 -6" stroke="#E2C38C" stroke-width="3"/><rect x="-2" y="-56" width="4" height="50" fill="#5E4630"/><path d="M2 -54 L30 -12 L2 -12 Z" fill="#F2EEE6"/></g>`).join('')
      : [[900, 352], [1070, 372]].map(([x, y]) => `<g transform="translate(${x} ${y})">${shadow(0, 10, 80, 6, .2)}<path d="M-80 -8 L80 -8 L66 14 L-70 14 Z" fill="#F6F6F2"/><path d="M-80 -8 L80 -8" stroke="#2E5E9E" stroke-width="4"/><rect x="-50" y="-34" width="90" height="26" rx="4" fill="#E8EEF4"/><rect x="-44" y="-30" width="70" height="12" fill="#2E4E6E"/><rect x="-26" y="-50" width="50" height="16" rx="3" fill="#F6F6F2"/></g>`).join('')}</g>`;
  /* the beach */
  s += `<path d="M0 410 Q300 396 600 404 Q900 396 1200 410 L1200 ${H} L0 ${H} Z" fill="url(#sand)"/>`;
  s += `<g class="zone" data-zone="playa"><rect x="560" y="420" width="420" height="100" fill="#fff" opacity=".001"/>${old ? `<path d="M620 470 q20 -6 40 0 M760 490 q20 -6 40 0" stroke="#C9A870" stroke-width="3" fill="none"/>` : `<g>${shadow(650, 470, 14, 3)}<rect x="636" y="456" width="30" height="12" rx="5" fill="#7FC8E8" opacity=".85" transform="rotate(-18 650 462)"/><path d="M760 486 q12 -14 28 -4 q10 8 -6 12 q-14 2 -22 -8 z" fill="#F2EEE6" opacity=".9"/>${shadow(890, 500, 10, 2)}<circle cx="890" cy="494" r="6" fill="#E2483D"/><rect x="820" y="460" width="22" height="9" rx="3" fill="#3D7BE0" transform="rotate(30 831 465)"/></g>`}</g>`;
  s += `<g>${shadow(120, 486, 70, 9)}<path d="M50 486 Q60 440 110 440 Q170 436 190 486 Z" fill="url(#lava)"/><path d="M70 470 Q90 448 120 448" stroke="#7A7480" stroke-width="3" fill="none" opacity=".6"/></g>` + iguana(110, 446, .9);
  s += personFig(AURELIO, 470, 540, 2.6, 'aurelio');
  s += sparkleG('iguanas', 120, 418) + sparkleG('isabela', 1000, 170);
   s += `<text x="600" y="48" text-anchor="middle" font-family="Unbounded, Manrope, Arial" font-weight="700" font-size="30" fill="${old ? '#5A4630' : '#17122E'}" opacity=".75">${old ? 'ANTES · hace 50 años' : 'AHORA'}</text>`;
  if (old) s += `<rect width="${W}" height="${H}" fill="#C9A06A" opacity=".16" pointer-events="none"/>`;
  return svgWrap(s, old ? 'antes' : 'ahora');
}

/* ---------- 3a · the beach clean-up ---------- */
const ITEM_ART = {
  botella: `<rect x="-6" y="-26" width="12" height="30" rx="5" fill="#3E9A62"/><rect x="-3" y="-34" width="6" height="10" fill="#2E7A4A"/><rect x="-4" y="-22" width="3" height="18" fill="#C9F0D6" opacity=".55"/>`,
  frasco: `<rect x="-10" y="-22" width="20" height="24" rx="5" fill="#9FD8E8" opacity=".9"/><rect x="-11" y="-28" width="22" height="7" rx="2" fill="#8A6A46"/><rect x="-7" y="-18" width="4" height="14" fill="#fff" opacity=".55"/>`,
  bolsa: `<path d="M-14 0 Q-18 -24 -8 -26 L-6 -32 Q0 -36 6 -32 L8 -26 Q18 -24 14 0 Z" fill="#F2EEE6" opacity=".92"/><path d="M-8 -20 Q-10 -8 -8 -2" stroke="#fff" stroke-width="2" fill="none"/>`,
  lata: `<rect x="-8" y="-20" width="16" height="22" rx="3" fill="#C8242B"/><ellipse cx="0" cy="-20" rx="8" ry="2.6" fill="#E8E8EC"/><rect x="-6" y="-16" width="3" height="14" fill="#fff" opacity=".45"/>`,
  red: `<g stroke="#2E7AB8" stroke-width="2" fill="none"><path d="M-22 0 Q-10 -16 0 -10 Q10 -18 22 -2"/><path d="M-18 -6 L-6 4 M-6 -12 L6 2 M6 -14 L16 -2 M-14 2 L14 -12"/></g>`,
  tapa: `<ellipse cx="0" cy="0" rx="8" ry="4" fill="#3D7BE0"/><rect x="-8" y="-6" width="16" height="6" fill="#3D7BE0"/><ellipse cx="0" cy="-6" rx="8" ry="4" fill="#6FA6F0"/>`,
  cuerda: `<path d="M-24 -2 Q-12 -14 0 -4 Q12 6 24 -6" stroke="#C9A45E" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-24 -2 Q-12 -14 0 -4" stroke="#8A6A46" stroke-width="1.5" fill="none" stroke-dasharray="2 3"/>`,
  pajita: `<rect x="-2" y="-28" width="4" height="30" rx="2" fill="#F06C8E" transform="rotate(30)"/><rect x="-2" y="-28" width="2" height="30" fill="#fff" opacity=".4" transform="rotate(30)"/>`,
};
function playaSVG(placed) {
  SEED = 33; let s = `<rect width="${W}" height="${H}" fill="url(#sky)"/><circle data-gfx="sun" cx="1050" cy="110" r="100" fill="url(#sunG)"/>`;
  s += `<rect data-gfx="water" y="250" width="${W}" height="140" fill="url(#sea)"/>${Array.from({ length: 16 }, () => `<path data-gfx="ripple" d="M${srnd() * W} ${262 + srnd() * 110} q12 -4 24 0" stroke="#BFE3F2" stroke-width="2" opacity=".45" fill="none"/>`).join('')}`;
  s += frigate(300, 90, 1.1) + frigate(620, 130, .8);
  s += `<path d="M0 380 Q300 360 600 372 Q900 360 1200 380 L1200 ${H} L0 ${H} Z" fill="url(#sand)"/><path d="M0 470 Q300 456 600 466 Q900 456 1200 470 L1200 520 Q900 506 600 516 Q300 506 0 520 Z" fill="url(#wetsand)" opacity=".7"/><path d="M0 520 Q300 506 600 516 Q900 506 1200 520 L1200 ${H} L0 ${H} Z" fill="#7FC8E8" opacity=".45"/>`;
  s += `<g>${shadow(200, 420, 150, 14)}<path d="M60 420 Q80 340 180 336 Q300 330 340 420 Z" fill="url(#lava)"/><path d="M90 400 Q120 352 190 346" stroke="#7A7480" stroke-width="4" fill="none" opacity=".55"/></g>`;
  s += booby(130, 352, 1.1) + booby(170, 344, .95);
  s += iguana(380, 370, 1) + iguana(450, 378, .85, -1) + iguana(410, 390, .7);
  s += seaLion(660, 440, 1.05);
  s += mangrove(1000, 380, 1.15);
  s += `<g>${shadow(860, 408, 26, 5)}<rect x="856" y="340" width="8" height="68" fill="#6B4B32"/><rect x="812" y="320" width="96" height="44" rx="6" fill="#2E5E9E"/><text x="860" y="339" text-anchor="middle" font-family="Manrope, Arial" font-weight="800" font-size="12" fill="#fff">PARQUE NACIONAL</text><text x="860" y="355" text-anchor="middle" font-family="Manrope, Arial" font-weight="700" font-size="11" fill="#FFE1A0">GALÁPAGOS</text></g>`;
  s += placed.map(it => it.taken ? '' : `<g class="item" data-item="${it.uid}" tabindex="0" role="button" transform="translate(${it.x} ${it.y})">${shadow(0, 4, 22, 4, .3)}<circle r="34" fill="#fff" opacity=".001"/><g class="ib">${ITEM_ART[it.id]}</g></g>`).join('');
  s += sparkleG('piqueros', 150, 300);
  return svgWrap(s, 'playa');
}

/* ---------- 3b · the highlands and the tortoises ---------- */
function alturasSVG(torts) {
  SEED = 44; let s = `<rect width="${W}" height="${H}" fill="url(#sky)"/><path d="M0 250 Q240 170 460 220 Q700 150 940 210 Q1080 180 1200 230 L1200 330 L0 330 Z" fill="#6E9A62" opacity=".7"/>`;
  s += `<rect y="300" width="${W}" height="${H - 300}" fill="url(#grass)"/>${Array.from({ length: 70 }, () => { const x = srnd() * W, y = 320 + srnd() * 230; return `<path d="M${x} ${y} l3 -9 l3 9" stroke="#3E7A32" stroke-width="2" fill="none" opacity=".6"/>`; }).join('')}`;
  s += scalesia(880, 400, .9) + scalesia(1040, 392, 1.05) + scalesia(960, 380, .7);
  s += `<g>${shadow(615, 470, 170, 12, .2)}<ellipse cx="615" cy="430" rx="170" ry="48" fill="url(#pond)"/><ellipse cx="560" cy="418" rx="70" ry="12" fill="#BFE3F2" opacity=".45"/></g>`;
  s += `<path d="M40 540 Q200 470 400 480 Q500 486 560 540" stroke="#D9BE8A" stroke-width="54" fill="none" stroke-linecap="round"/><path d="M60 532 Q200 472 400 482" stroke="#F0DCB0" stroke-width="10" fill="none" opacity=".5"/>`;
  s += `<g>${[150, 220, 290, 360, 430].map(x => `<rect x="${x}" y="340" width="7" height="40" fill="#7A4A22"/>`).join('')}<path d="M146 352 H440 M146 368 H440" stroke="#8A5A30" stroke-width="5"/></g>`;
  s += torts.map((t, k) => tortoise(t.x, t.y, t.big ? .9 : .5, t.flip, k)).join('');
  s += personFig(RANGER, 1085, 540, 2.4, 'guarda');
  s += sparkleG('galapago', 760, 330);
  return svgWrap(s, 'alturas');
}

/* ---------- 4 · the pledge wall ---------- */
function muroSVG(notes) {
  SEED = 55; let s = `<rect width="${W}" height="${H}" fill="url(#sky)"/><rect y="380" width="${W}" height="${H - 380}" fill="url(#deck)"/>`;
  s += `${shadow(250, 470, 30, 6)}${shadow(950, 470, 30, 6)}<rect x="236" y="380" width="26" height="90" fill="#6B4424"/><rect x="936" y="380" width="26" height="90" fill="#5A381C"/>`;
  s += `${shadow(600, 400, 460, 16)}<rect x="130" y="60" width="940" height="330" rx="14" fill="#8A5A30"/><rect x="146" y="76" width="908" height="298" rx="8" fill="#D9B98F"/>`;
  s += `<text x="600" y="118" text-anchor="middle" font-family="Unbounded, Manrope, Arial" font-weight="700" font-size="28" fill="#5A3A1E">Nuestros compromisos</text>`;
  const COLS = ['#FFE58A', '#BDF0C8', '#FFC9D6', '#C9E0FF', '#FFD6A8', '#E3D0FF'];
  const fixed = ['Recogeré la basura de la playa cada sábado.', 'Usaré una botella reutilizable.', 'No tocaré a los animales.', 'Enseñaré a mis amigos a reciclar.'];
  const all = [...fixed.map(t => ({ t, mine: false })), ...notes.map(t => ({ t, mine: true }))].slice(-8);
  s += all.map((n, k) => { const col = k % 4, row = Math.floor(k / 4), x = 190 + col * 220, y = 150 + row * 110, r = (srnd() - .5) * 6;
    const lines = n.t.match(/.{1,26}(\s|$)/g) || [n.t];
    return `<g transform="rotate(${r} ${x + 90} ${y + 45})">${shadow(x + 94, y + 96, 80, 6, .25)}<rect x="${x}" y="${y}" width="180" height="92" fill="${n.mine ? '#FFFFFF' : COLS[k % COLS.length]}" ${n.mine ? 'stroke="#5FE0C8" stroke-width="4"' : ''}/><circle cx="${x + 90}" cy="${y + 8}" r="6" fill="#E2483D"/>${lines.slice(0, 4).map((l, i) => `<text x="${x + 12}" y="${y + 30 + i * 17}" font-family="'Comic Sans MS', 'Segoe Print', Manrope, sans-serif" font-size="14" fill="#2A2433">${esc(l.trim())}</text>`).join('')}</g>`; }).join('');
  s += personFig(LUCIA, 1085, 530, 2.4, 'lucia');
  return svgWrap(s, 'muro');
}
