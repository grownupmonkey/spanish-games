/* ============ ART: traffic signs (2D SVG, one light from the top left) ============ */
const SIGN_ART = {
  pare: `<defs><linearGradient id="gPare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0524B"/><stop offset="1" stop-color="#A9161C"/></linearGradient></defs>
    <polygon points="35,6 65,6 94,35 94,65 65,94 35,94 6,65 6,35" fill="url(#gPare)" stroke="#fff" stroke-width="5"/>
    <text x="50" y="60" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="25" fill="#fff">PARE</text>`,
  ceda: `<polygon points="8,14 92,14 50,90" fill="#fff" stroke="#D3242B" stroke-width="9" stroke-linejoin="round"/><polygon points="30,24 70,24 50,60" fill="#F2F2F2"/>`,
  vel50: `<circle cx="50" cy="50" r="42" fill="#fff" stroke="#D3242B" stroke-width="10"/><text x="50" y="62" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="34" fill="#17122E">50</text>`,
  escuela: `<defs><linearGradient id="gEsc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE15A"/><stop offset="1" stop-color="#E8B400"/></linearGradient></defs>
    <polygon points="50,4 96,50 50,96 4,50" fill="url(#gEsc)" stroke="#17122E" stroke-width="4"/>
    <g fill="#17122E"><circle cx="40" cy="32" r="6"/><path d="M34 40 h12 l3 18 h-5 l-2 14 h-4 l-2 -14 h-5z"/><circle cx="60" cy="38" r="5"/><path d="M55 45 h10 l3 14 h-4 l-2 12 h-4 l-2 -12 h-4z"/></g>`,
  noizq: `<circle cx="50" cy="50" r="42" fill="#fff" stroke="#D3242B" stroke-width="10"/><path d="M58 78 V46 q0 -10 -10 -10 H34" stroke="#17122E" stroke-width="9" fill="none"/><polygon points="22,36 38,24 38,48" fill="#17122E"/><line x1="22" y1="22" x2="78" y2="78" stroke="#D3242B" stroke-width="9"/>`,
  rotonda: `<defs><linearGradient id="gRot" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A8DF0"/><stop offset="1" stop-color="#1E4FA8"/></linearGradient></defs>
    <circle cx="50" cy="50" r="44" fill="url(#gRot)"/><g fill="none" stroke="#fff" stroke-width="7"><path d="M50 24 a26 26 0 0 1 24 18"/><path d="M70 66 a26 26 0 0 1 -34 6"/><path d="M27 60 a26 26 0 0 1 8 -32"/></g>
    <g fill="#fff"><polygon points="78,36 76,50 66,40"/><polygon points="30,80 28,66 40,70"/><polygon points="32,20 46,22 38,32"/></g>`,
  peatones: `<defs><linearGradient id="gPea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A8DF0"/><stop offset="1" stop-color="#1E4FA8"/></linearGradient></defs>
    <rect x="6" y="6" width="88" height="88" rx="10" fill="url(#gPea)"/><polygon points="50,14 88,84 12,84" fill="#fff"/>
    <g fill="#17122E"><circle cx="52" cy="38" r="5"/><path d="M48 46 l8 2 l4 12 l-4 1 l-3 -8 l-2 8 l5 10 l-4 2 l-6 -11 l-4 11 l-4 -1 l4 -14z"/><rect x="24" y="76" width="8" height="4"/><rect x="38" y="76" width="8" height="4"/><rect x="52" y="76" width="8" height="4"/><rect x="66" y="76" width="8" height="4"/></g>`,
  noest: `<circle cx="50" cy="50" r="42" fill="#4A8DF0" stroke="#D3242B" stroke-width="10"/><text x="50" y="64" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="40" fill="#fff">E</text><line x1="22" y1="22" x2="78" y2="78" stroke="#D3242B" stroke-width="9"/>`,
};
const signSVG = (id, size = 74) => `<svg class="sign" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><ellipse cx="54" cy="96" rx="30" ry="3" fill="#000" opacity=".22"/>${SIGN_ART[id]}<path d="M20 20 q14 -10 30 -10" stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/></svg>`;

/* ---- portraits for the witnesses and the carabinero (bust from the series) ---- */
function bustSVG(c, cls = '') {
  const sk = c.skin, hr = c.hair;
  let back = '', front = '';
  if (c.style === 'long') back = `<path d="M128 170 q-34 210 8 320 h188 q42 -110 8 -320z" fill="${hr}"/>`;
  if (c.style === 'ponytail') back = `<path d="M318 140 q80 40 46 220 q-30 -46 -54 -70z" fill="${hr}"/>`;
  if (c.style === 'bun') back = `<circle cx="230" cy="90" r="46" fill="${hr}"/>`;
  if (c.style === 'bald') front = `<path d="M134 214 q-6 -46 26 -70 M326 214 q6 -46 -26 -70" stroke="${hr}" stroke-width="22" fill="none" stroke-linecap="round"/>`;
  else if (c.style === 'curly') front = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * 1.02 + i / 14 * Math.PI * .96; return `<circle cx="${230 + Math.cos(a) * 104}" cy="${212 + Math.sin(a) * 100}" r="34" fill="${hr}"/>`; }).join('');
  else front = `<path d="M124 226 q-8 -128 106 -134 q114 6 106 134 q-30 -74 -106 -80 q-76 6 -106 80z" fill="${hr}"/>`;
  const brow = c.style === 'bald' ? '#8A8A90' : hr;
  const eyes = `<ellipse cx="190" cy="236" rx="12" ry="15" fill="#17122E"/><ellipse cx="270" cy="236" rx="12" ry="15" fill="#17122E"/><circle cx="194" cy="230" r="4" fill="#fff"/><circle cx="274" cy="230" r="4" fill="#fff"/><path d="M172 206 q18 -10 36 -2 M252 204 q18 -8 36 2" stroke="${brow}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const glasses = c.glasses ? `<g fill="none" stroke="#2E2A45" stroke-width="6"><circle cx="190" cy="236" r="30"/><circle cx="270" cy="236" r="30"/><path d="M220 236 h20"/></g>` : '';
  const ear = c.earrings ? `<circle cx="128" cy="276" r="9" fill="#FFD25A"/><circle cx="332" cy="276" r="9" fill="#FFD25A"/>` : '';
  const beard = c.beard ? `<path d="M134 234 q-4 140 96 146 q100 -6 96 -146 q-8 40 -26 62 q-70 26 -140 0 q-18 -22 -26 -62z" fill="${hr}" opacity=".92"/>` : '';
  const mouth = `<g class="mouth"><path class="m-shut" d="M206 310 q24 18 48 0" stroke="#7A2E3A" stroke-width="7" fill="none" stroke-linecap="round"/><g class="m-open"><ellipse cx="230" cy="314" rx="22" ry="15" fill="#5A1E2C"/><ellipse cx="230" cy="322" rx="12" ry="5" fill="#E8586E"/><rect x="214" y="301" width="32" height="6" rx="3" fill="#fff"/></g></g>`;
  const s = `${back}<path d="M50 560 q10 -170 180 -180 q170 10 180 180z" fill="${c.top}"/><path d="M182 392 q48 40 96 0 l-10 -40 h-76z" fill="${sk}"/><rect x="198" y="300" width="64" height="84" fill="${sk}"/>
    <ellipse cx="230" cy="240" rx="104" ry="118" fill="${sk}"/><ellipse cx="128" cy="248" rx="16" ry="26" fill="${sk}"/><ellipse cx="332" cy="248" rx="16" ry="26" fill="${sk}"/>
    <ellipse cx="166" cy="280" rx="20" ry="12" fill="#FF6F8A" opacity=".25"/><ellipse cx="294" cy="280" rx="20" ry="12" fill="#FF6F8A" opacity=".25"/>
    <path d="M226 250 q-10 34 4 40" stroke="#17122E" stroke-width="4" fill="none" opacity=".35"/>${front}${eyes}${glasses}${ear}${beard}${mouth}`;
  return `<svg class="bust ${cls}" viewBox="0 0 460 560" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

const PEOPLE = {
  patricio: { skin: '#C99272', hair: '#4A4A52', style: 'bald', top: '#2E5E9E', beard: false, glasses: true },
  examinadora: { skin: '#E3B48F', hair: '#2B1B14', style: 'bun', top: '#5B5F80', glasses: false },
  carabinero: { skin: '#B98263', hair: '#1E1612', style: 'short', top: '#2F5D3A', beard: false },
};
const WIT_STYLES = [
  { skin: '#E8BFA0', hair: '#6B6B70', style: 'bun', top: '#9B5DE5' }, { skin: '#A7714F', hair: '#1E1612', style: 'short', top: '#E2483D', beard: true },
  { skin: '#D7A07A', hair: '#3A2418', style: 'curly', top: '#2BB673' }, { skin: '#F0C9A8', hair: '#8A4A22', style: 'long', top: '#FF9F43', earrings: true },
  { skin: '#C68B63', hair: '#2B1B14', style: 'short', top: '#3D7BE0', glasses: true }, { skin: '#E3B48F', hair: '#1A1A1A', style: 'ponytail', top: '#E05297' },
];
