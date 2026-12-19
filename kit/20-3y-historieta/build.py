#!/usr/bin/env python3
"""Build 20-3y/la-historieta-del-verano.html (Spanish 20-3Y extra, report id 30).
Ported from the French 20-3Y kit (grownupmonkey/french-games kit/fr20, "La BD de l'été"): art.js, base.css, game.css and engine.js
come from there, translated; the story, art and pronoun steps are rewritten for Mexico City. Run: python3 build.py"""
import pathlib, subprocess, sys
H = pathlib.Path(__file__).parent
S = H / 'src'
ROOT = H.parent.parent
sys.path.insert(0, str(ROOT / 'kit'))
from report_inject import inject
r = lambda n: (S / n).read_text()
defs = subprocess.run(['node', '-e', r('art.js') + '\nprocess.stdout.write(svgDefs());'], capture_output=True, text=True, check=True).stdout

def band():
    """Dusk skyline of Mexico City: Torre Latinoamericana, the cathedral, the Ángel, papel picado string."""
    s = ['<defs><linearGradient id="bandSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2A6B"/><stop offset=".6" stop-color="#8A4373"/><stop offset="1" stop-color="#E9866A"/></linearGradient></defs>',
         '<rect width="1200" height="90" fill="url(#bandSky)"/><circle cx="930" cy="78" r="26" fill="#FFC27A" opacity=".9"/>']
    import random
    rnd = random.Random(7)
    x = 0
    while x < 1200:
        w = rnd.randint(28, 60); h = rnd.randint(14, 38)
        s.append(f'<rect x="{x}" y="{90-h}" width="{w}" height="{h}" fill="#1E1840"/>')
        for k in range(rnd.randint(0, 3)):
            s.append(f'<rect x="{x+4+k*9}" y="{90-h+6}" width="4" height="5" fill="#FFC27A" opacity=".7"/>')
        x += w + rnd.randint(0, 6)
    # Torre Latinoamericana
    s.append('<path d="M300,90 V26 L306,20 H322 L328,26 V90 Z" fill="#17122E"/><rect x="312" y="6" width="4" height="14" fill="#17122E"/>')
    s += [f'<rect x="304" y="{y}" width="20" height="1.5" fill="#5FE0C8" opacity=".5"/>' for y in range(30, 88, 6)]
    # cathedral
    s.append('<path d="M560,90 V52 H572 V40 Q578,30 584,40 V52 H632 V40 Q638,30 644,40 V52 H656 V90 Z" fill="#17122E"/><path d="M596,52 Q608,34 620,52 Z" fill="#17122E"/>')
    # Ángel de la Independencia
    s.append('<rect x="1060" y="34" width="8" height="56" fill="#17122E"/><rect x="1054" y="84" width="20" height="6" fill="#17122E"/><path d="M1064,34 l-10,-8 l10,2 l10,-2 Z" fill="#FFC27A"/><circle cx="1064" cy="24" r="3" fill="#FFC27A"/>')
    # papel picado string
    cols = ['#E3417A', '#FFC27A', '#5FE0C8', '#8E5FC9', '#4FA34A']
    s.append('<path d="M0,6 Q300,18 600,8 T1200,8" stroke="#F5F1FF" stroke-width="1" fill="none" opacity=".6"/>')
    for i in range(30):
        px = 10 + i * 40; py = 8 + 6 * __import__('math').sin(i / 4.8)
        s.append(f'<path d="M{px},{py:.1f} h22 v14 l-4,3 l-3,-3 l-4,3 l-4,-3 l-3,3 l-4,-3 Z" fill="{cols[i % 5]}" opacity=".9"/>')
    return ''.join(s)

html = r('game.html')
parts = {'/*TITLE*/': 'La historieta del verano · Español 20-3Y', '/*BASE_CSS*/': r('base.css'), '/*GAME_CSS*/': r('game.css'), '/*THEME_CSS*/': r('theme.css'),
         '<!--DEFS-->': defs, '<!--BAND-->': band(), '/*ART*/': r('art.js'), '/*PROFILE*/': r('profile.js'),
         '/*SCENES*/': r('cdmx-scenes.js'), '/*DATA*/': r('cdmx-data.js'), '/*ENGINE*/': r('steps.js') + r('engine.js')}
for k, v in parts.items():
    assert k in html, k
    html = html.replace(k, v)
html = inject(html, 30)
out = ROOT / '20-3y' / 'la-historieta-del-verano.html'
out.write_text(html)
print(out, len(html))
