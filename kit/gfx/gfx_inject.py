#!/usr/bin/env python3
"""Put the current graphics kit into finished game pages (between the sg-gfx markers). Re-running replaces the earlier copy.
   python3 kit/gfx/gfx_inject.py 30-3y/fallas.html [more pages]      gfx3d.js goes in pages that load three.js, gfx2d.js in the rest."""
import pathlib, re, sys
HERE = pathlib.Path(__file__).parent
A, Z = '<!-- sg-gfx -->', '<!-- /sg-gfx -->'
THREE = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'

def inject(page, want=None):
    page = re.sub(re.escape(A) + '.*?' + re.escape(Z) + r'\n?', '', page, flags=re.S)
    kinds = want or (['3d'] if THREE in page else ['2d'])
    code = '\n'.join((HERE / f'gfx{k}.js').read_text() for k in kinds)
    block = f'{A}<script>\n{code}</script>{Z}\n'
    if THREE in page and '3d' in kinds: return page.replace(THREE + '\n', THREE + '\n' + block, 1)
    i = page.index('<script>', max(0, page.find('<body')))   # before the game's own first script
    return page[:i] + block + page[i:]

if __name__ == '__main__':
    for f in sys.argv[1:]:
        p = pathlib.Path(f); s = p.read_text(); both = 'las-siete-ciudades' in p.name
        p.write_text(inject(s, ['3d', '2d'] if both else None)); print(p.name, len(p.read_text()))
