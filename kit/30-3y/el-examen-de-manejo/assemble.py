import pathlib, sys, os
HERE = pathlib.Path(__file__).resolve().parent
REPO_KIT = HERE.parent.parent                     # spanish-games/kit (report_inject.py, report.js)
sys.path.insert(0, str(REPO_KIT))
from report_inject import inject
K = pathlib.Path(os.environ.get('KIT_PARTS', '/home/claude/kit/parts'))   # shared parts: sfx.js, base.css, theme.css, band.html
B = HERE
sfx = (K/'sfx.js').read_text(); SFXJS = sfx[:sfx.index('const CAST = {')]
css = (K/'base.css').read_text() + '\n' + (K/'theme.css').read_text() + '\n' + (B/'game.css').read_text()
js = SFXJS + ''.join((B/f).read_text() + '\n' for f in ['g_head.js', 'g_lang.js', 'g_ui.js', 'data.js', 'art.js', 'drive.js', 'g_main.js'])
page = f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>El examen de manejo · Santiago de Chile</title>
<meta name="sg-game" content="37">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Unbounded:wght@500;600;700;800&display=swap">
<style>
{css}
</style>
</head>
<body>
{(K/'band.html').read_text()}
{(B/'body.html').read_text()}
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script>
(() => {{
'use strict';
{js}
}})();
</script>
</body>
</html>
"""
page = inject(page, 37)
out = pathlib.Path(os.environ.get('OUT', '/home/claude/out/el-examen-de-manejo.html'))
out.parent.mkdir(parents=True, exist_ok=True); out.write_text(page); print(out, len(page))
