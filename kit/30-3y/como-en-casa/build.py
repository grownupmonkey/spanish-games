#!/usr/bin/env python3
"""Build 30-3y/como-en-casa.html (Spanish 30-3Y extra, Cartagena, report id 40).
Ported from the French 20-3Y stop "La teranga" (Dakar; grownupmonkey/french-games kit/fr20) through the engine already
translated for La historieta del verano (kit/20-3y-historieta). Adds choice / fill / order / write steps and audio-first text.
Run: python3 build.py"""
import pathlib, subprocess, sys, random, math
H = pathlib.Path(__file__).parent
S = H / 'src'
ROOT = H.parent.parent.parent
sys.path.insert(0, str(ROOT / 'kit'))
from report_inject import inject
r = lambda n: (S / n).read_text()
defs = subprocess.run(['node', '-e', r('art.js') + '\nprocess.stdout.write(svgDefs());'], capture_output=True, text=True, check=True).stdout

def band():
    """Dusk over Cartagena: the city wall with its sentry boxes, the Torre del Reloj, the cathedral dome, palms, the sea."""
    s = ['<defs><linearGradient id="bandSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2A6B"/><stop offset=".6" stop-color="#9A4A72"/><stop offset="1" stop-color="#F08A5D"/></linearGradient></defs>',
         '<rect width="1200" height="90" fill="url(#bandSky)"/><circle cx="880" cy="80" r="28" fill="#FFC27A" opacity=".92"/>',
         '<rect y="78" width="1200" height="12" fill="#2A6E8A" opacity=".8"/>']
    rnd = random.Random(11)
    x = 0
    while x < 1200:   # houses behind the wall
        w = rnd.randint(26, 50); h = rnd.randint(22, 40)
        s.append(f'<rect x="{x}" y="{78-h}" width="{w}" height="{h}" fill="#1E1840"/>')
        if rnd.random() < .6: s.append(f'<rect x="{x+6}" y="{78-h+8}" width="5" height="6" fill="#FFC27A" opacity=".75"/>')
        x += w + rnd.randint(0, 4)
    s.append('<rect x="0" y="66" width="1200" height="14" fill="#17122E"/>')   # the wall
    for gx in (120, 420, 760, 1080):   # garitas (sentry boxes)
        s.append(f'<path d="M{gx},66 V52 H{gx+16} V66 Z M{gx-2},52 Q{gx+8},40 {gx+18},52 Z" fill="#17122E"/>')
    s.append('<path d="M300,66 V30 H322 V66 Z M298,30 L311,18 L324,30 Z" fill="#17122E"/><circle cx="311" cy="40" r="5" fill="#FFC27A" opacity=".85"/>')   # Torre del Reloj
    s.append('<path d="M560,66 V40 H600 V66 Z M566,40 Q580,22 594,40 Z" fill="#17122E"/><rect x="578" y="16" width="4" height="10" fill="#17122E"/>')   # cathedral
    for px, sc in ((200, 1), (680, .9), (980, 1.1)):
        s.append(f'<path d="M{px},66 C{px+2},50 {px},38 {px+5},{66-34*sc}" stroke="#17122E" stroke-width="3" fill="none"/>')
        for dx, dy in ((-14, 4), (-8, -4), (0, -6), (8, -4), (14, 4)):
            s.append(f'<path d="M{px+5},{66-34*sc} q{dx*.6},{dy-4} {dx},{dy+6}" stroke="#17122E" stroke-width="3" fill="none" stroke-linecap="round"/>')
    return ''.join(s)

html = r('game.html')
parts = {'/*TITLE*/': 'Como en casa · Español 30-3Y', '/*BASE_CSS*/': r('base.css'), '/*GAME_CSS*/': r('game.css'), '/*THEME_CSS*/': r('theme.css'),
         '<!--DEFS-->': defs, '<!--BAND-->': band(), '/*ART*/': r('art.js'), '/*PROFILE*/': r('profile.js'),
         '/*SCENES*/': r('cartagena-scenes.js'), '/*DATA*/': r('cartagena-data.js'), '/*ENGINE*/': r('steps.js') + r('engine.js')}
for k, v in parts.items():
    assert k in html, k
    html = html.replace(k, v)
html = inject(html, 40)
out = ROOT / '30-3y' / 'como-en-casa.html'
out.write_text(html)
js = html[html.rindex('<script>') + 8:html.rindex('</script>')]
print(out, len(html) // 1024, 'KB')
import re
for m in re.findall(r'<script>(.*?)</script>', html, re.S):
    p = subprocess.run(['node', '--check', '-'], input=m, text=True, capture_output=True)
    if p.returncode: print(p.stderr[:600]); break
else: print('SYNTAX_OK')
