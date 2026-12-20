/* Seasonal hint-and-find games: shapes and themes.
   Every shape is drawn in a 100 x 100 viewBox.
   box  = where the word sits, in % of the shape [x, y, w, h]
   room = 0 roomy (longest words go here), 1 medium, 2 tight
   c    = fill colours when the word is found
   dark = use dark text on the coloured fill
   Classes: body (filled on a win), lab (label that stays cream), ln (line), dot (small detail), ink (solid dark) */
(function () {
  'use strict';
  const f = n => n.toFixed(1);
  const STAR = (cx, cy, R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = (-90 + i * 180 / n) * Math.PI / 180, q = i % 2 ? r : R; return f(cx + q * Math.cos(a)) + ',' + f(cy + q * Math.sin(a)); }).join(' ');
  const zig = (y, hw, amp = 2.6) => { let d = `M${f(50 - hw)} ${y}`; for (let i = 1; i <= 10; i++) d += ` L${f(50 - hw + 2 * hw * i / 10)} ${f(y + (i % 2 ? -amp : amp))}`; return d; };
  const TREE = [[0,.40],[.22,.15],[.14,.15],[.38,-.08],[.25,-.08],[.54,-.38],[-.54,-.38],[-.25,-.08],[-.38,-.08],[-.14,.15],[-.22,.15]].map(([x, y]) => f(50 + x * 86) + ',' + f(48 - y * 86)).join(' ');
  const rays = (cx, cy, r1, r2, n) => Array.from({ length: n }, (_, i) => {
    const a = i * 2 * Math.PI / n, w = Math.PI / n * .55;
    return `<polygon class="body" points="${f(cx + r1 * Math.cos(a - w))},${f(cy + r1 * Math.sin(a - w))} ${f(cx + r2 * Math.cos(a))},${f(cy + r2 * Math.sin(a))} ${f(cx + r1 * Math.cos(a + w))},${f(cy + r1 * Math.sin(a + w))}"/>`;
  }).join('');
  const petals = (cx, cy, d, rx, ry, n) => Array.from({ length: n }, (_, i) => { const a = i * 360 / n; return `<ellipse class="body" cx="${cx}" cy="${f(cy - d)}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${cx} ${cy})"/>`; }).join('');

  const SHAPES = {
    /* ---- Christmas ---- */
    ball: { room: 0, box: [17, 40, 66, 33], c: ['#E5484D', '#3E7BD9', '#8E5BD6', '#E0773A'],
      svg: `<circle class="ln" cx="50" cy="7" r="4"/><rect class="body" x="43" y="10" width="14" height="9" rx="2"/><circle class="body" cx="50" cy="56" r="38"/><path class="ln" d="${zig(32, 26)}"/><path class="ln" d="${zig(80, 26)}"/>` },
    tree: { room: 2, box: [24, 63, 52, 18], c: ['#2E9E5B', '#1F8A6E'],
      svg: `<rect class="body" x="44" y="80" width="12" height="12" rx="1"/><polygon class="body" points="${TREE}"/><polygon class="ink" style="fill:#F2C14E" points="${STAR(50, 11, 8, 3.8)}"/><circle class="dot" cx="43" cy="30" r="2.3"/><circle class="dot" cx="57" cy="26" r="2.3"/><circle class="dot" cx="36" cy="47" r="2.3"/><circle class="dot" cx="64" cy="45" r="2.3"/><circle class="dot" cx="51" cy="42" r="2.3"/>` },
    star: { room: 1, box: [27, 45, 46, 22], c: ['#F2C14E'], dark: true,
      svg: `<polygon class="body" points="${STAR(50, 54, 50, 26)}"/>` },
    gift: { room: 0, box: [19, 52, 62, 27], c: ['#E5484D', '#2E9E5B', '#3E7BD9'], dark: true,
      svg: `<path class="body" d="M50 28 C40 10 24 12 31 26 Z"/><path class="body" d="M50 28 C60 10 76 12 69 26 Z"/><rect class="body" x="12" y="38" width="76" height="54" rx="2"/><rect class="body" x="8" y="27" width="84" height="12" rx="2"/><rect class="ln" x="45" y="27" width="10" height="65"/><rect class="lab" x="16" y="50" width="68" height="31" rx="7"/>` },

    /* ---- Easter ---- */
    egg: { room: 0, box: [18, 40, 64, 32], c: ['#E86A9A', '#4BA3E3', '#9B7BE0', '#3DB38A'],
      svg: `<ellipse class="body" cx="50" cy="54" rx="34" ry="44"/><path class="ln" d="${zig(29, 25)}"/><path class="ln" d="${zig(81, 24)}"/><circle class="dot" cx="40" cy="20" r="2.4"/><circle class="dot" cx="60" cy="20" r="2.4"/><circle class="dot" cx="50" cy="91" r="2.4"/>` },
    bunny: { room: 1, box: [22, 60, 56, 22], c: ['#A98BD6', '#E08AB0', '#C08A5A'],
      svg: `<ellipse class="body" cx="36" cy="24" rx="9.5" ry="22" transform="rotate(-8 36 24)"/><ellipse class="body" cx="64" cy="24" rx="9.5" ry="22" transform="rotate(8 64 24)"/><ellipse class="ln" cx="36" cy="25" rx="4" ry="14" transform="rotate(-8 36 25)"/><ellipse class="ln" cx="64" cy="25" rx="4" ry="14" transform="rotate(8 64 25)"/><circle class="body" cx="50" cy="64" r="33"/><circle class="ink" cx="39" cy="49" r="3.2"/><circle class="ink" cx="61" cy="49" r="3.2"/><path class="ln" d="M47 55 L53 55 L50 58 Z"/>` },
    chick: { room: 0, box: [20, 54, 60, 26], c: ['#F2C14E'], dark: true,
      svg: `<path class="ln" d="M46 20 C44 12 48 8 50 14 C52 8 57 10 54 20"/><path class="ln" d="M40 94 L38 99 M44 94 L44 99 M60 94 L62 99 M56 94 L56 99"/><circle class="body" cx="50" cy="58" r="37"/><circle class="ink" cx="40" cy="38" r="3"/><circle class="ink" cx="60" cy="38" r="3"/><path class="ink" style="fill:#E8742A;stroke:#1A1F2E;stroke-width:2" d="M44 44 L56 44 L50 51 Z"/><path class="ln" d="M14 58 C20 66 24 70 30 70"/><path class="ln" d="M86 58 C80 66 76 70 70 70"/>` },
    basket: { room: 0, box: [20, 57, 60, 24], c: ['#C98A4B', '#B5753A'],
      svg: `<path class="ln" style="stroke-width:5" d="M20 47 C20 2 80 2 80 47"/><path class="body" d="M12 52 L88 52 L78 94 L22 94 Z"/><rect class="body" x="8" y="44" width="84" height="11" rx="5"/><path class="ln" d="M20 86 L80 86"/><ellipse class="dot" cx="34" cy="42" rx="7" ry="9"/><ellipse class="dot" cx="66" cy="42" rx="7" ry="9"/>` },

    /* ---- Halloween ---- */
    pumpkin: { room: 1, box: [24, 45, 52, 28], c: ['#E8742A', '#F08A24'],
      svg: `<path class="ln" style="stroke:#5B7F3A;stroke-width:4" d="M52 22 C54 12 62 10 66 14"/><rect class="ink" style="fill:#5B7F3A;stroke:#1A1F2E;stroke-width:2.5" x="45" y="12" width="9" height="14" rx="2"/><ellipse class="body" cx="50" cy="58" rx="45" ry="36"/><path class="ln" d="M28 25 C14 42 14 76 28 92"/><path class="ln" d="M72 25 C86 42 86 76 72 92"/>` },
    ghost: { room: 1, box: [22, 52, 56, 24], c: ['#BFE3F5', '#D9C8F5'], dark: true,
      svg: `<path class="body" d="M18 92 L18 44 C18 14 82 14 82 44 L82 92 L72 84 L61 92 L50 84 L39 92 L28 84 Z"/><ellipse class="ink" cx="39" cy="38" rx="4.5" ry="6.5"/><ellipse class="ink" cx="61" cy="38" rx="4.5" ry="6.5"/>` },
    tomb: { room: 0, box: [22, 40, 56, 38], c: ['#8A94A8', '#7B8597'],
      svg: `<path class="ln" d="M4 94 L96 94"/><path class="body" d="M18 94 L18 40 C18 10 82 10 82 40 L82 94 Z"/><path class="ln" d="M66 20 L62 27 L67 31"/><path class="ln" d="M24 86 C28 82 32 86 36 82"/>` },
    cauldron: { room: 0, box: [20, 50, 60, 26], c: ['#6B4FA0', '#2E9E5B'],
      svg: `<circle class="ln" cx="32" cy="22" r="5"/><circle class="ln" cx="48" cy="14" r="4"/><circle class="ln" cx="64" cy="22" r="6"/><path class="ln" d="M24 88 L18 98 M76 88 L82 98"/><path class="body" d="M12 42 L88 42 C94 72 78 94 50 94 C22 94 6 72 12 42 Z"/><rect class="body" x="6" y="34" width="88" height="12" rx="6"/>` },

    /* ---- Spring ---- */
    flower: { room: 1, box: [27, 37, 46, 26], c: ['#E86A9A', '#9B7BE0', '#F08A3A'],
      svg: `${petals(50, 50, 32, 16, 15, 8)}<path class="ln" style="stroke:#2E7D4F;stroke-width:4" d="M50 82 L50 100"/><circle class="lab" cx="50" cy="50" r="29"/>` },
    umbrella: { room: 1, box: [15, 28, 70, 20], c: ['#E5484D', '#3E7BD9', '#F2C14E'],
      svg: `<path class="ln" style="stroke-width:4" d="M50 54 L50 86 C50 97 37 97 37 87"/><path class="body" d="M4 56 C4 6 96 6 96 56 C90 49 80 49 73 56 C66 49 57 49 50 56 C43 49 34 49 27 56 C20 49 10 49 4 56 Z"/><circle class="ink" cx="50" cy="8" r="3"/>` },
    cloud: { room: 0, box: [14, 52, 72, 24], c: ['#7CB7E8', '#9AA7C7'],
      svg: `<path class="body" d="M20 82 C4 82 4 56 20 54 C17 34 42 28 48 40 C54 18 84 22 82 46 C98 46 98 82 80 82 Z"/>` },
    drop: { room: 1, box: [21, 57, 58, 26], c: ['#3E7BD9', '#2AA3C7'],
      svg: `<path class="body" d="M50 4 C50 4 85 48 85 66 C85 86 69 97 50 97 C31 97 15 86 15 66 C15 48 50 4 50 4 Z"/><path class="ln" d="M28 62 C28 54 32 46 37 40"/>` },

    /* ---- Summer ---- */
    sun: { room: 1, box: [24, 38, 52, 24], c: ['#F2C14E', '#F6A93B'], dark: true,
      svg: `${rays(50, 50, 33, 49, 12)}<circle class="body" cx="50" cy="50" r="31"/>` },
    icecream: { room: 1, box: [17, 32, 66, 18], c: ['#F28DB2', '#7FD1AE', '#9C6B4E'],
      svg: `<path class="ink" style="fill:#E0A45A;stroke:#1A1F2E;stroke-width:3;stroke-linejoin:round" d="M27 54 L73 54 L50 98 Z"/><path class="ln" d="M36 62 L58 82 M50 58 L64 70 M64 60 L42 82 M50 58 L36 70"/><path class="body" d="M12 56 C6 16 94 16 88 56 C82 50 74 59 68 53 C62 59 54 57 48 53 C42 59 32 57 28 53 C22 59 15 60 12 56 Z"/><circle class="ink" style="fill:#E5484D;stroke:#1A1F2E;stroke-width:2.5" cx="52" cy="14" r="5.5"/>` },
    popsicle: { room: 1, box: [26, 24, 48, 38], c: ['#E5484D', '#F08A3A', '#8E5BD6'],
      svg: `<rect class="ink" style="fill:#E0B27A;stroke:#1A1F2E;stroke-width:3" x="44" y="68" width="12" height="28" rx="5"/><rect class="body" x="22" y="4" width="56" height="70" rx="26"/><path class="ln" d="M30 66 C36 60 40 68 46 62"/>` },
    pail: { room: 0, box: [24, 50, 52, 30], c: ['#3E7BD9', '#E5484D', '#2E9E5B'],
      svg: `<path class="ln" style="stroke-width:4" d="M18 38 C18 4 82 4 82 38"/><path class="body" d="M18 42 L82 42 L74 95 L26 95 Z"/><rect class="body" x="13" y="34" width="74" height="11" rx="5"/><path class="ln" d="M26 87 L74 87"/>` },

    /* ---- Fall ---- */
    leaf: { room: 1, box: [23, 38, 54, 24], c: ['#D9483B', '#E8742A', '#E0A82E'],
      svg: `<path class="ln" style="stroke-width:3.5" d="M50 84 L50 99"/><path class="body" d="M50 3 C90 14 102 52 50 88 C-2 52 10 14 50 3 Z"/><path class="ln" d="M50 11 L50 32 M50 22 L40 14 M50 22 L60 14 M50 68 L50 84 M50 74 L36 64 M50 74 L64 64"/>` },
    acorn: { room: 2, box: [28, 47, 44, 24], c: ['#B5753A', '#C98A4B'],
      svg: `<path class="ln" style="stroke-width:4" d="M50 20 L54 6"/><path class="body" d="M22 42 L78 42 C78 72 64 94 50 97 C36 94 22 72 22 42 Z"/><path class="ink" style="fill:#7A5230;stroke:#1A1F2E;stroke-width:3;stroke-linejoin:round" d="M12 44 C12 18 88 18 88 44 Z"/><path class="ln" style="stroke:#F3E3C8;stroke-width:1.6" d="M28 40 L40 24 M44 41 L56 22 M60 41 L70 27 M24 30 L32 41 M42 26 L54 41 M60 24 L72 40"/>` },
    apple: { room: 0, box: [16, 42, 68, 28], c: ['#D9483B', '#7DB343'],
      svg: `<path class="ln" style="stroke-width:4" d="M50 27 L54 8"/><path class="ink" style="fill:#5B9B3A;stroke:#1A1F2E;stroke-width:2.5" d="M55 16 C62 4 78 6 80 10 C72 18 62 20 55 16 Z"/><path class="body" d="M50 27 C70 12 96 22 94 50 C92 82 70 98 50 90 C30 98 8 82 6 50 C4 22 30 12 50 27 Z"/>` },
    mushroom: { room: 1, box: [12, 35, 76, 17], c: ['#D9483B', '#B5753A'],
      svg: `<rect class="lab" x="34" y="52" width="32" height="42" rx="9"/><path class="body" d="M4 57 C4 12 96 12 96 57 Z"/><circle class="dot" cx="30" cy="27" r="5"/><circle class="dot" cx="51" cy="20" r="4"/><circle class="dot" cx="71" cy="28" r="5"/>` }
  };

  const THEMES = {
    christmas: { shapes: ['ball', 'tree', 'star', 'gift'], bg: ['#1C2D52', '#0F1A33'], accent: '#F2C14E', fx: 'snow' },
    easter: { shapes: ['egg', 'bunny', 'chick', 'basket'], bg: ['#4A3A78', '#221838'], accent: '#F7B2D0', fx: 'petals' },
    halloween: { shapes: ['pumpkin', 'ghost', 'tomb', 'cauldron'], bg: ['#2C1A45', '#0E0818'], accent: '#FF8A2A', fx: 'fireflies' },
    spring: { shapes: ['flower', 'umbrella', 'cloud', 'drop'], bg: ['#1F4D3C', '#0C261D'], accent: '#F7D774', fx: 'rain' },
    summer: { shapes: ['sun', 'icecream', 'popsicle', 'pail'], bg: ['#0B5D7A', '#062C40'], accent: '#FFD166', fx: 'bubbles' },
    fall: { shapes: ['leaf', 'acorn', 'apple', 'mushroom'], bg: ['#5A2A14', '#241008'], accent: '#F2A541', fx: 'leaves' }
  };

  const svg = k => `<svg viewBox="0 0 100 100" aria-hidden="true">${SHAPES[k].svg}</svg>`;

  /* background effects: one animated canvas per page */
  function backdrop(canvas, fx) {
    const cx = canvas.getContext('2d'), rnd = (a, b) => a + Math.random() * (b - a);
    let parts = [];
    const COL = { petals: ['#F7B2D0', '#FFFFFF', '#E8D5FF'], leaves: ['#D9483B', '#E8742A', '#E0A82E', '#B5753A'], fireflies: ['#FF8A2A', '#FFD166'] };
    function size() {
      canvas.width = innerWidth; canvas.height = innerHeight;
      const n = Math.round(innerWidth / ({ snow: 18, rain: 12, bubbles: 40, fireflies: 45, petals: 40, leaves: 45 }[fx] || 20));
      parts = Array.from({ length: n }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: rnd(.8, 2.6), v: rnd(.3, 1), s: rnd(0, 6), a: rnd(0, 6.3), c: (COL[fx] || ['#fff'])[Math.random() * (COL[fx] || [1]).length | 0] }));
    }
    size(); addEventListener('resize', size);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function draw(t) {
      const W = canvas.width, H = canvas.height;
      cx.clearRect(0, 0, W, H);
      for (const p of parts) {
        if (!still) {
          if (fx === 'bubbles') { p.y -= p.v * .8; p.x += Math.sin(t / 900 + p.s) * .3; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; } }
          else if (fx === 'fireflies') { p.x += Math.sin(t / 2100 + p.s) * .4; p.y += Math.cos(t / 2600 + p.s) * .3; }
          else if (fx === 'rain') { p.y += p.v * 7; p.x -= p.v * 1.2; if (p.y > H + 10) { p.y = -10; p.x = Math.random() * (W + 100); } }
          else { p.y += p.v * (fx === 'snow' ? 1 : .8); p.x += Math.sin(t / 1400 + p.s) * (fx === 'snow' ? .3 : .7); p.a += .01 * p.v; if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; } }
        }
        cx.save(); cx.translate(p.x, p.y);
        if (fx === 'snow') { cx.fillStyle = 'rgba(255,255,255,.75)'; cx.beginPath(); cx.arc(0, 0, p.r, 0, 7); cx.fill(); }
        else if (fx === 'rain') { cx.strokeStyle = 'rgba(190,225,255,.35)'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(-2, 12 + p.r * 3); cx.stroke(); }
        else if (fx === 'bubbles') { cx.strokeStyle = 'rgba(255,255,255,.4)'; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(0, 0, p.r * 2.6, 0, 7); cx.stroke(); }
        else if (fx === 'fireflies') { const g = .35 + .65 * Math.abs(Math.sin(t / 900 + p.s * 3)); cx.globalAlpha = still ? .7 : g; cx.fillStyle = p.c; cx.shadowColor = p.c; cx.shadowBlur = 8; cx.beginPath(); cx.arc(0, 0, p.r * .9, 0, 7); cx.fill(); }
        else { cx.rotate(p.a); cx.globalAlpha = .7; cx.fillStyle = p.c; cx.beginPath(); cx.ellipse(0, 0, p.r * (fx === 'leaves' ? 3.4 : 2.6), p.r * (fx === 'leaves' ? 1.7 : 1.4), 0, 0, 7); cx.fill(); }
        cx.restore();
      }
      if (!still) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  window.SEASONAL = { SHAPES, THEMES, svg, backdrop };
})();
