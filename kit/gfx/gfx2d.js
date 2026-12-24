/* Graphics kit for the illustrated (SVG) games. The scene stays as it is; one see-through WebGL layer on top adds light:
   bloom, sun shafts and window light (volumetric), soft shadows / ambient occlusion, moving refractive water with caustics,
   glossy floors, a lens vignette. The scene is photographed into a texture only when it changes, so each frame is cheap.
   Mark shapes in the scene art:  data-gfx="water" | "gloss" (floor) | "sun" | "window" | "ripple" (old wave lines, hidden).
   Also: SGFX2.tree() (space colonization) and SGFX2.facade() (shape grammar), which return SVG text.
   Address options: ?gfx=off, ?gfx=low (no movement), ?gfx=high (never step down). */
window.SGFX2 = window.SGFX2 || (() => {
const mode = new URLSearchParams(location.search).get('gfx') || '';
const rnd = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };

/* ---------- trees: branches grow toward points scattered through the crown, then leaves sit on the thin twigs ---------- */
const TREES = {}, sunlit = (c, k) => { const n = parseInt(c.slice(1), 16), w = [255, 226, 120]; return '#' + [n >> 16, n >> 8 & 255, n & 255].map((v, i) => Math.round(v * (1 - k) + Math.min(255, v * 1.5 + w[i] * .25) * k).toString(16).padStart(2, '0')).join(''); };
function tree(x, y, h, { seed = 1, color = '#2F7A4A', wood = '#5A3E2B', spread = .42, trunk = .34, fruit = '', lit = -1 } = {}) {
  const key = [seed, color, wood, spread, trunk, fruit, lit].join();
  if (!TREES[key]) {   // grown once in a 100-unit box, reused at any size
    const r = rnd(seed * 97 + 5), cy = -100 * (trunk + (1 - trunk) / 2), ry = 100 * (1 - trunk) / 2, rx = 100 * spread, A = [];
    while (A.length < 130) { const a = r() * 6.283, d = Math.sqrt(r()); A.push([Math.cos(a) * d * rx, cy + Math.sin(a) * d * ry]); }
    const N = [[0, 0, -1, 0, 0]]; for (let k = 1; k * 5 < trunk * 100; k++) N.push([(r() - .5) * 2, -k * 5, k - 1, 0, 0]);
    for (let it = 0; it < 40 && A.length; it++) {
      const pull = new Map();
      for (const a of A) { let b = 0, bd = 1e9; N.forEach((n, i) => { const d = (n[0] - a[0]) ** 2 + (n[1] - a[1]) ** 2; if (d < bd) { bd = d; b = i; } }); const l = Math.sqrt(bd) || 1, v = pull.get(b) || [0, 0]; v[0] += (a[0] - N[b][0]) / l; v[1] += (a[1] - N[b][1]) / l; pull.set(b, v); }
      for (const [i, v] of pull) { v[0] += (r() - .5) * .5; v[1] += (r() - .5) * .5; const l = Math.hypot(...v) || 1; N.push([N[i][0] + v[0] / l * 4.5, N[i][1] + v[1] / l * 4.5, i, 0, 0]); }
      for (let k = A.length - 1; k >= 0; k--) if (N.some(n => (n[0] - A[k][0]) ** 2 + (n[1] - A[k][1]) ** 2 < 42)) A.splice(k, 1);
    }
    N.forEach(n => { if (n[2] >= 0) N[n[2]][3]++; });
    for (let i = N.length - 1; i > 0; i--) { const n = N[i]; n[4] = n[3] ? Math.sqrt(n[4]) : .62; N[n[2]][4] += n[4] * n[4]; } N[0][4] = Math.sqrt(N[0][4]);
    const B = {}; N.forEach((n, i) => { if (!i) return; const p = N[n[2]], w = Math.max(1, Math.round(n[4] * 1.5)); (B[w] = B[w] || []).push(`M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${n[0].toFixed(1)} ${n[1].toFixed(1)}`); });
    const L = [[], [], [], []], F = [];
    N.forEach(n => { if (n[4] > 1.6 || n[1] > -100 * trunk) return; for (let k = 0; k < 7; k++) {
      const px = n[0] + (r() - .5) * 15, py = n[1] + (r() - .5) * 14, s = 2.2 + r() * 2, a = r() * 6.283, c = Math.cos(a) * s, d = Math.sin(a) * s * .8;
      const sun = lit * px / rx * .5 - (py - cy) / ry * .6 + (r() - .5) * .9, q = k === 0 ? 0 : sun < -.25 ? 1 : sun < .42 ? 2 : 3;
      L[q].push(`M${(px - c).toFixed(1)} ${(py - d).toFixed(1)}q${(c - d * .7).toFixed(1)} ${(d + c * .7).toFixed(1)} ${(2 * c).toFixed(1)} ${(2 * d).toFixed(1)}q${(-c + d * .7).toFixed(1)} ${(-d - c * .7).toFixed(1)} ${(-2 * c).toFixed(1)} ${(-2 * d).toFixed(1)}`); }
      if (fruit && r() < .13) F.push(`<circle cx="${(n[0] + (r() - .5) * 10).toFixed(1)}" cy="${(n[1] + 3).toFixed(1)}" r="2.1" fill="${fruit}"/>`); });
    TREES[key] = `<ellipse cx="${-lit * 8}" cy="0" rx="${(rx * .8).toFixed(1)}" ry="3.4" fill="#0B0820" opacity=".22"/><ellipse cx="${-lit * 2}" cy="0" rx="9" ry="1.8" fill="#0B0820" opacity=".35"/>`
      + `<path d="${L[0].join('')}" fill="${mix(color, -.42)}" stroke="${mix(color, -.42)}" stroke-width="3.4" stroke-linejoin="round"/><g stroke="${wood}" fill="none" stroke-linecap="round">${Object.keys(B).map(w => `<path stroke-width="${w}" d="${B[w].join('')}"/>`).join('')}</g>`
      + `<path d="${L[1].join('')}" fill="${mix(color, -.18)}"/><path d="${L[2].join('')}" fill="${color}"/><path d="${L[3].join('')}" fill="${sunlit(color, .6)}"/>${F.join('')}`;
  }
  return `<g transform="translate(${x} ${y}) scale(${(h / 100).toFixed(3)})">${TREES[key]}</g>`;
}

/* ---------- facades: wall → floors → bays → door / window / balcony, each chosen by a rule ---------- */
function facade(x, y, w, h, { wall = '#D9A05A', trim = '#F4F1EA', door = '#6A3E28', glass = '#2A2152', glow = '#FFC77A', floors = 2, bays = 2, seed = 1, shutters = '#3E7A6A', lit = .5, arch = true } = {}) {
  const r = rnd(seed * 31 + 7), R = (a, b, c, d, f, o = '') => `<rect x="${a.toFixed(1)}" y="${b.toFixed(1)}" width="${c.toFixed(1)}" height="${d.toFixed(1)}" fill="${f}" ${o}/>`;
  const fh = h / floors, bw = w / bays, dk = 'opacity=".18"', mid = r() * bays | 0;
  let s = R(x, y, w, h, wall) + R(x, y + h - h * .05, w, h * .05, mix(wall, -.35)) + R(x + w - w * .05, y, w * .05, h, '#000', 'opacity=".13"');
  s += R(x - 2, y - 5, w + 4, 6, trim) + R(x, y + 1, w, 5, '#000', dk); for (let d = x + 3; d < x + w - 3; d += 6) s += R(d, y + 1, 2.6, 2.6, mix(trim, -.12));
  for (let f = 0; f < floors; f++) {
    const fy = y + f * fh, ground = f === floors - 1;
    if (f) s += R(x, fy - 1.5, w, 3, trim) + R(x, fy + 1.5, w, 3, '#000', dk);
    for (let b = 0; b < bays; b++) {
      const cx = x + (b + .5) * bw, isDoor = ground && b === mid, ww = Math.min(bw * .42, fh * .42), top = fy + fh * (ground ? .24 : .2), bot = isDoor ? fy + fh : ground ? fy + fh * .74 : fy + fh * .84, hh = bot - top, on = !isDoor && r() < lit, a = arch ? ww / 2 : 1;
      const shape = (g, fill, o = '') => `<path d="M${(cx - ww / 2 - g).toFixed(1)} ${(bot + (isDoor ? 0 : g)).toFixed(1)}V${(top + a - g * .2).toFixed(1)}Q${(cx - ww / 2 - g).toFixed(1)} ${(top - g).toFixed(1)} ${cx.toFixed(1)} ${(top - g).toFixed(1)}T${(cx + ww / 2 + g).toFixed(1)} ${(top + a - g * .2).toFixed(1)}V${(bot + (isDoor ? 0 : g)).toFixed(1)}Z" fill="${fill}" ${o}/>`;
      s += shape(2.4, trim) + shape(0, isDoor ? door : on ? glow : glass) + `<path d="M${cx.toFixed(1)} ${top.toFixed(1)}V${bot.toFixed(1)}M${(cx - ww / 2).toFixed(1)} ${(top + hh * .4).toFixed(1)}h${ww.toFixed(1)}" stroke="${isDoor ? mix(door, -.4) : trim}" stroke-width="1.2" opacity=".8"/>`;
      if (!isDoor && shutters && bw - ww > 16) for (const k of [-1, 1]) { const sx = k < 0 ? cx - ww / 2 - 2.4 - ww * .42 : cx + ww / 2 + 2.4; s += R(sx, top + a * .5, ww * .42, hh - a * .5, shutters); for (let q = top + a * .5 + 2; q < bot - 1; q += 3) s += R(sx + 1, q, ww * .42 - 2, 1, '#000', dk); }
      if (!ground) { const bx = cx - bw * .42, L = bw * .84; s += R(bx, bot, L, 2.6, trim) + R(bx, bot + 2.6, L, 4, '#000', dk) + R(bx, bot - fh * .22, L, 1.3, '#1D1833'); let p = ''; for (let q = bx + .6; q <= bx + L; q += 3.4) p += `M${q.toFixed(1)} ${(bot - fh * .22).toFixed(1)}V${bot.toFixed(1)}`; s += `<path d="${p}" stroke="#1D1833" stroke-width=".8"/>`; }
      else if (!isDoor) s += R(cx - ww / 2 - 4, bot + 2, ww + 8, 2.6, trim) + R(cx - ww / 2 - 4, bot + 4.6, ww + 8, 2, '#000', dk);
    }
  }
  return s;
}

/* ---------- the light layer ---------- */
const VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const HEAD = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D A,M,L0,L1;uniform vec2 R;uniform vec3 S;uniform vec4 W[3],K[3];uniform float T,F,H,Q;
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
`;   // everything below works with y pointing down, 0..1
const FS_LIGHT = HEAD + `
vec3 soft(vec2 u,float l){vec2 e=exp2(l)/vec2(textureSize(A,0))*.6;return (textureLod(A,u+e,l).rgb+textureLod(A,u-e,l).rgb+textureLod(A,u+e*vec2(1,-1),l).rgb+textureLod(A,u+e*vec2(-1,1),l).rgb)*.25;}
vec3 br(vec3 c,float t){return c*smoothstep(t,t+.35,max(c.r,max(c.g,c.b)));}
void main(){ vec2 u=vec2(v.x,1.-v.y);float avg=lum(textureLod(A,vec2(.5),9.).rgb),dark=1.-smoothstep(.18,.6,avg),asp=R.x/R.y;
  vec3 a=vec3(0.);for(int i=0;i<4;i++){float l=2.5+float(i)*1.1;a+=br(soft(u,l),.62-float(i)*.06)*(.42-float(i)*.06);}
  a*=mix(.05,.42,dark);
  if(S.z>0.){ vec2 d=(S.xy-u)/44.,q=u+d*h2(u*R);float w=1.;vec3 s=vec3(0.);for(int i=0;i<44;i++){s+=br(textureLod(A,q,2.).rgb,.5)*w;w*=.962;q+=d;}
    float r=length((S.xy-u)*vec2(asp,1.));s/=18.;a+=(s*exp(-r*2.1)*.55+vec3(1.,.72,.42)*exp(-r*5.)*.16)*S.z*mix(.5,1.,dark);}
  for(int i=0;i<3;i++){ vec4 k=K[i];if(k.z<=0.)continue; // light falling in from a window, tinted by what is seen through it
    float dir=k.x+k.z*.5>.5?-1.:1.;for(int j=0;j<10;j++){float t=(float(j)+h2(u*R+float(j)))/10.*.85;vec2 q=u-vec2(dir*.62/asp,1.)*t;
      vec2 e=smoothstep(vec2(0.),k.zw*.12,q-k.xy)*smoothstep(vec2(0.),k.zw*.12,k.xy+k.zw-q);a+=textureLod(A,q,3.).rgb*e.x*e.y*(1.-t)*.028*step(k.y+k.w*.3,u.y);}}
  float me=lum(textureLod(A,u,1.).rgb),sh=0.;for(int i=0;i<12;i++){float f=float(i),g=f*2.4,r=(.004+.0022*f);vec2 q=u+vec2(cos(g),sin(g))*r*vec2(1./asp,1.)*1.6-vec2(.004/asp,.009);sh+=max(0.,me-lum(textureLod(A,q,2.).rgb)-.12);}
  sh=min(.3,sh/12.*.62);
  vec3 b0=textureLod(A,u,1.5).rgb;a*=1.-.82*smoothstep(.25,.95,max(b0.r,max(b0.g,b0.b)));  // already-bright paint keeps its colour
  o=vec4(a,sh);}`;
const FS = HEAD + `
float wv(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*ns(p+vec2(T*.35,T*.12)*float(i+1)*.6);p=mat2(1.6,1.2,-1.2,1.6)*p;w*=.5;}return a;}
float caus(vec2 p){float c=1.;vec2 i=p;for(int n=0;n<4;n++){float t=T*.55*(1.-3.5/float(n+4));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/.006),p.y/(cos(i.y+t)/.006)));}c=1.17-pow(c/4.,1.4);return pow(abs(c),8.);}
void main(){ vec2 u=vec2(v.x,1.-v.y);float asp=R.x/R.y;vec4 l=mix(texture(L0,v),texture(L1,v),F);
  float f=1.;if(S.z>0.){vec2 d=u-S.xy;float a=atan(d.y,d.x*asp);f=.82+.36*ns(vec2(a*7.+T*.05,T*.11));}
  vec3 add=l.rgb*f;float dk=l.a;vec2 c=(u-.5)*vec2(1.,.92);dk=1.-(1.-dk)*(1.-smoothstep(.36,.82,length(c))*.3);
  vec3 col=add+vec3(.07,.04,.13)*dk*.35;float al=dk;
  if(H>0.){ vec3 m=texture(M,u).rgb;float wm=smoothstep(.35,.8,min(m.r,m.b)-m.g),gm=smoothstep(.5,.9,min(m.g,m.b)-m.r);
    if(wm+gm>.01) for(int i=0;i<3;i++){ vec4 w=W[i];if(w.z<=0.||u.x<w.x-.01||u.x>w.x+w.z+.01||u.y<w.y-.005||u.y>w.y+w.w+.005)continue;
      float d=clamp((u.y-w.y)/w.w,0.,1.),z=1./(d*w.w*2.2+.09);
      if(wm>.01){ vec2 p=vec2((u.x-.5)*asp*z*1.1,z*3.4);float e=.08,n0=wv(p),nx=(wv(p+vec2(e,0.))-n0)/e,ny=(wv(p+vec2(0.,e))-n0)/e;vec2 n=vec2(nx,ny);
        vec2 q=u+n*vec2(.012/asp,.016)*(.25+d);vec3 mq=texture(M,q).rgb;if(min(mq.r,mq.b)-mq.g<.6)q=u;
        vec3 b=texture(A,q).rgb;float bl=lum(b);
        vec2 rq=vec2(u.x+n.x*.03*(.3+d),w.y-(u.y-w.y)*.8-abs(n.y)*.02-.004);vec3 rf=textureLod(A,clamp(rq,.002,.998),1.5).rgb;
        float fr=mix(.5,.13,smoothstep(0.,.8,d))*smoothstep(-.02,.06,rq.y);
        vec3 s=mix(b*(.86+n0*.3),rf,fr);
        s+=mix(b,vec3(.75,1.,.95),.45)*min(1.,caus(p*vec2(2.6,3.4)))*.2*smoothstep(.1,.9,d)*(.3+bl);
        float crest=smoothstep(.6,.78,n0+nx*.05);s+=vec3(.8,.93,1.)*crest*.1*(.3+bl);
        if(S.z>0.){float g=exp(-pow(abs(u.x-S.x)*asp/(.05+d*.16),2.));s+=vec3(1.,.78,.5)*g*smoothstep(.5,.66,n0+ny*.03)*.5*S.z;}
        float k=wm*Q;col=mix(col,s*(1.-dk)+add*.6,k);al=mix(al,1.,k);
      } else { vec2 rq=vec2(u.x+(ns(u*R*.12)-.5)*.004,w.y-(u.y-w.y)*.95);vec3 rf=textureLod(A,clamp(rq,.002,.998),2.4+d*1.6).rgb;float k=gm*(1.-d*.75)*.2*smoothstep(-.02,.05,rq.y);col=mix(col,rf*(1.-dk),k);al=mix(al,1.,k); }
      break; } }
  col+=(h2(u*R+fract(T))-.5)*.008;o=vec4(clamp(col,0.,1.),clamp(al,0.,1.));}`;

let gl, cv, P1, P2, tex = {}, cur = null, dirty = true, busy = false, dead = mode === 'off', fade = 1, level = 2, cost = 0, last = 0, t0 = 0, slow = 0, nextShot = 0, css = null, vars = null, mark = { S: [0, 0, 0], W: [], K: [], water: false }, ob = null, G = {};
const still = () => mode === 'low' || level === 0 || matchMedia('(prefers-reduced-motion: reduce)').matches;
const PICK = 'svg#patio,svg#house,svg#sceneSvg,svg#flatSvg,svg#detailSvg,svg#stageSvg,svg#park,svg.scene';
function setup() {
  cv = document.createElement('canvas'); cv.className = 'sgfx'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:absolute;pointer-events:none;margin:0;padding:0;border:0;max-width:none;background:none';
  gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) { dead = true; return; }
  cv.addEventListener('webglcontextlost', () => { dead = true; cv.remove(); document.documentElement.classList.remove('sgfx-on'); });
  const prog = fs => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn('gfx2d', gl.getShaderInfoLog(x)); gl.attachShader(p, x); }); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) dead = true; const c = {}; return { p, u: n => n in c ? c[n] : (c[n] = gl.getUniformLocation(p, n)) }; };
  P1 = prog(FS_LIGHT); P2 = prog(FS);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const mk = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  tex = { A: mk(), M: mk(), L0: mk(), L1: mk() }; G.fb = gl.createFramebuffer();
  const st = document.createElement('style'); st.textContent = '.sgfx-on [data-gfx=ripple]{visibility:hidden}'; document.head.appendChild(st);
}
function styles() {
  if (css !== null) return; css = '';
  for (const s of document.styleSheets) try { for (const r of s.cssRules) if (r.type === 1 || r.type === 4) css += r.cssText + '\n'; } catch (e) { /* another site's sheet: fonts only */ }
  vars = [...new Set(css.match(/--[\w-]+(?=\s*:)/g) || [])];
}
const load = (node, w, h) => new Promise((ok, no) => { const u = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(node)], { type: 'image/svg+xml' })), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error('scene image')); }; im.width = w; im.height = h; im.src = u; });
async function shoot() {
  if (!cur || busy) return; busy = true; dirty = false; const svg = cur, t = performance.now();
  try {
    styles(); const b = svg.getBoundingClientRect(); if (b.width < 40) return;
    const mk = [...svg.querySelectorAll('[data-gfx]')], rect = e => { const q = e.getBoundingClientRect(); return [(q.left - b.left) / b.width, (q.top - b.top) / b.height, q.width / b.width, q.height / b.height]; }, of = k => mk.filter(e => e.dataset.gfx === k).map(rect).filter(q => q[2] > 0 && q[0] < 1 && q[0] + q[2] > 0);
    const sun = of('sun')[0], surf = [...of('water'), ...of('gloss')], m = { S: sun ? [sun[0] + sun[2] / 2, sun[1] + sun[3] / 2, 1] : [0, 0, 0], W: surf.slice(0, 3), K: of('window').slice(0, 3), water: of('water').length > 0 };
    const k = Math.min(m.water ? 1100 : 800, b.width * (m.water ? Math.min(1.5, devicePixelRatio || 1) : .8)) / b.width, w = Math.round(b.width * k), h = Math.round(b.height * k);
    const c = svg.cloneNode(true), cs = getComputedStyle(svg); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', b.width); c.setAttribute('height', b.height);
    c.style.cssText += ';' + vars.map(n => `${n}:${cs.getPropertyValue(n)}`).join(';') + `;position:static;transform:none;filter:none;color:${cs.color};font-family:sans-serif;width:${b.width}px;height:${b.height}px`;
    const df = document.createElementNS('http://www.w3.org/2000/svg', 'defs'), have = new Set([...c.querySelectorAll('[id]')].map(e => e.id));   // gradients that live in another svg on the page
    for (let k = 0, src = c.outerHTML; k < 3; k++) { let add = ''; for (const [, a, b2] of src.matchAll(/url\((?:&quot;|"|')?#([\w-]+)|href="#([\w-]+)"/g)) { const id = a || b2, e = !have.has(id) && document.getElementById(id); if (e) { have.add(id); const q = e.cloneNode(true); df.appendChild(q); add += q.outerHTML; } } if (!add) break; src = add; }
    if (df.firstChild) c.insertBefore(df, c.firstChild);
    const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = css + '*{animation:none!important;transition:none!important}[data-gfx=ripple],.spark,.ring,.halo,.star{display:none!important}'; c.insertBefore(st, c.firstChild);
    const A = await load(c, w, h); let M = null;
    if (m.W.length) { c.querySelectorAll('[data-gfx=water],[data-gfx=gloss]').forEach(e => { const f = e.dataset.gfx === 'water' ? '#f0f' : '#0ff'; for (const q of [e, ...e.querySelectorAll('*')]) { q.style.setProperty('fill', f, 'important'); q.style.setProperty('opacity', '1', 'important'); } }); M = await load(c, w, h); }
    if (svg !== cur || dead) return;
    G.pad = G.pad || document.createElement('canvas'); const pad = G.pad, g = pad.getContext('2d', { willReadFrequently: false }); pad.width = w; pad.height = h;
    const up = (t, im) => { g.clearRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pad); };
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); up(tex.A, A); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (M) up(tex.M, M);
    mark = m; [tex.L0, tex.L1] = [tex.L1, tex.L0];
    const lw = Math.max(160, Math.round(b.width / 3)), lh = Math.round(lw * b.height / b.width); gl.bindTexture(gl.TEXTURE_2D, tex.L1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, lw, lh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, G.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex.L1, 0); draw(P1, lw, lh, b); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    fade = G.seen === svg ? 0 : 1; G.seen = svg; place(true); cv.style.visibility = 'visible'; document.documentElement.classList.toggle('sgfx-on', m.water && level > 0);
    cost = performance.now() - t; G.shots = (G.shots || 0) + 1; nextShot = performance.now() + Math.max(900, cost * 14); G.need = true;
  } catch (e) { G.fail = (G.fail || 0) + 1; G.err = String(e); if (G.fail > 2) { dead = true; cv.remove(); document.documentElement.classList.remove('sgfx-on'); } } finally { busy = false; }
}
function draw(P, w, h, b) {
  gl.viewport(0, 0, w, h); gl.useProgram(P.p); gl.disable(gl.BLEND); const f = n => { const a = new Float32Array(12); mark[n].forEach((q, i) => a.set(q, i * 4)); return a; };
  ['A', 'M', 'L0', 'L1'].forEach((n, i) => { if (P === P1 && n[0] === 'L') return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.uniform1i(P.u(n), i); }); gl.activeTexture(gl.TEXTURE0);
  gl.uniform2f(P.u('R'), b.width, b.height); gl.uniform3fv(P.u('S'), mark.S); gl.uniform4fv(P.u('W[0]'), f('W')); gl.uniform4fv(P.u('K[0]'), f('K'));
  gl.uniform1f(P.u('T'), t0); gl.uniform1f(P.u('F'), fade); gl.uniform1f(P.u('H'), mark.W.length ? 1 : 0); gl.uniform1f(P.u('Q'), .94); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function place(force) {   // keep the layer exactly over the scene
  const p = cur.parentElement, b = cur.getBoundingClientRect(), q = p.getBoundingClientRect(), k = [b.left - q.left - p.clientLeft + p.scrollLeft, b.top - q.top - p.clientTop + p.scrollTop, b.width, b.height].map(v => Math.round(v * 10) / 10), s = k.join();
  if (s === G.at && !force) return b; if (s !== G.at) { if (G.at) dirty = true; G.at = s; }
  ['left', 'top', 'width', 'height'].forEach((n, i) => cv.style[n] = k[i] + 'px'); cv.style.borderRadius = getComputedStyle(cur).borderRadius;
  const d = mark.water ? Math.min(1.25, devicePixelRatio || 1) * (level > 1 ? 1 : .6) : .5; cv.width = Math.max(2, Math.round(Math.min(1100, b.width * d))); cv.height = Math.max(2, Math.round(cv.width * b.height / b.width)); G.need = true; return b;
}
function find() {
  if (dead) return; let best = null, area = 2e4;
  document.querySelectorAll(PICK).forEach(s => { if (s.closest('[data-gfx-skip]')) return; const b = s.getBoundingClientRect(), a = b.width * b.height; if (b.width > 280 && b.height > 90 && a > area && getComputedStyle(s).visibility !== 'hidden') { area = a; best = s; } });
  if (best === cur && (!best || cv.parentElement === best.parentElement)) return;
  if (best !== cur) { const swap = cv && best && G.host === best.parentElement && (!mark.water || best.querySelector('[data-gfx=water]')); cur = best; if (cv && !swap) cv.style.visibility = 'hidden';   // a redrawn scene keeps its light until the new picture is ready
    if (ob) ob.disconnect(); if (cur) { ob = ob || new MutationObserver(() => { dirty = true; }); ob.observe(cur, { childList: true, subtree: true, attributes: true, characterData: true }); } nextShot = performance.now() + (swap ? 0 : 60); if (!swap) G.at = ''; }
  if (!cur) { cv && cv.remove(); return; }
  if (!cv) { setup(); if (dead) return; cv.style.visibility = 'hidden'; }
  const p = cur.parentElement; if (getComputedStyle(p).position === 'static') p.style.position = 'relative'; cur.after(cv); dirty = true;
  if (G.host !== p) { G.host = p; if (G.po) G.po.disconnect(); (G.po = new MutationObserver(() => { if (!cv.isConnected || !cur || !cur.isConnected) { find(); G.need = true; } })).observe(p, { childList: true }); }
}
function tick(now) {
  if (dead) return; requestAnimationFrame(tick); const dt = now - last; last = now; if (document.hidden) return;
  if (now > (G.f || 0)) { G.f = now + 300; find(); if (dead) return; }
  if (!cur || !cur.isConnected) return; if (dirty && !busy && now > nextShot) shoot();
  if (!G.shots) return; const live = !still();
  G.t1 = G.t1 || now; if (live && dt < 400 && mode !== 'high' && now - G.t1 > 5000) { slow = slow * .97 + dt * .03; if (slow > 34 && now > (G.hold || 0)) { level--; slow = 16; G.hold = now + 4000; G.at = ''; if (!level) document.documentElement.classList.remove('sgfx-on'); } }
  G.beat = (G.beat || 0) + 1; if (live ? G.beat % (slow > 21 ? 3 : 2) : !G.need && fade >= 1) return;   // 30 pictures a second is plenty for slow light
  const b = place(); if (b.bottom < 0 || b.top > innerHeight) return; if (live) t0 = now / 1000; fade = live ? Math.min(1, fade + .08) : 1; G.need = false; draw(P2, cv.width, cv.height, b);
}
if (!dead) { const go = () => { addEventListener('resize', () => dirty = true); requestAnimationFrame(tick); }; document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go(); }
return { tree, facade, state: () => ({ dead, level, shots: G.shots, cost: Math.round(cost), err: G.err, fps: Math.round(1000 / Math.max(1, slow)), scene: cur && (cur.id || cur.getAttribute('class')), mark }), refresh: () => { dirty = true; } };
})();
