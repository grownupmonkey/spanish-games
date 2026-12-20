# Spanish games

Interactive Spanish games for the Alberta Spanish classes (10-3Y, 20-3Y, 30-3Y). Each game is one self-contained HTML file. Open `index.html` for the hub, or open a game directly from its folder.

## Layout

- `10-3y/`, `20-3y/`, `30-3y/`: built game pages, one file per game.
- `kit/`: the starter kit and design guide (`README.md`), the 10-3Y/20-3Y source bundles, the 20-3Y final's source (`kit/20-3y-final/`, see its `NOTES.md`), the 30-3Y build folders (`kit/30-3y/<game>/`, run `python3 assemble.py`), and the shared end-of-session report (`report.js`, `report.css`, `report_inject.py`; games 1–9, 21–29 and 31–38).
- `index.html`: the hub page that links every game.

## Games

### Spanish 10-3Y

| Game | File | Artifact link |
|---|---|---|
| Primer encuentro con Lucía | `10-3y/primer-encuentro.html` | https://claude.ai/artifact/YDDovM7kiV8ELRJCkhf6A8 |
| Una tarde en Guadalajara (2D) | `10-3y/una-tarde-en-guadalajara.html` | https://claude.ai/artifact/JEpHugbBozQEu1hwfVZRsT |
| Una tarde en Guadalajara 3D | `10-3y/una-tarde-en-guadalajara-3d.html` | https://claude.ai/artifact/D9RTmN3efij7FiqBz2dsvm |
| Quién se comió el pastel | `10-3y/quien-se-comio-el-pastel.html` | https://claude.ai/artifact/KRTVcvVqLWPGZuWATPy7tt |
| Los quehaceres de Abuela Rosa | `10-3y/los-quehaceres.html` | https://claude.ai/artifact/GKgXFT8VFXiUV9E4dxuFnP |
| La maleta de Lucía | `10-3y/la-maleta.html` | https://claude.ai/artifact/UZ3AFGKycyiyhuokzkjm9A |
| El primer día de clases | `10-3y/el-primer-dia-de-clases.html` | https://claude.ai/artifact/5RHxGjS4xoUGZngShTWArd |
| La fiesta de Lucía | `10-3y/la-fiesta-de-lucia.html` | https://claude.ai/artifact/Fsi6SoMDZT5sjnEzUhU2ja |
| El taller de alebrijes | `10-3y/el-taller-de-alebrijes.html` | https://claude.ai/artifact/EZAVZimakgk2Zud7L1813p |

### Spanish 20-3Y

| Game | City | File | Artifact link |
|---|---|---|---|
| Otra vez tarde | Bogotá | `20-3y/otra-vez-tarde.html` | https://claude.ai/artifact/STVpHPQLk9bPxp3aHi9fzi |
| ¿Quedamos? | San Juan | `20-3y/quedamos.html` | https://claude.ai/artifact/ARJWu2Lbf1jsw7EKt5nX3D |
| El mercado | Oaxaca | `20-3y/el-mercado.html` | https://claude.ai/artifact/2uABqaf9ECJvpJc2q7MQjz |
| ¿Moda o no moda? | Madrid | `20-3y/moda.html` | https://claude.ai/artifact/QfrwfQhSWKDWa1bzMth1xG |
| ¡Gol! | Buenos Aires | `20-3y/gol.html` | https://claude.ai/artifact/NKta7r92RwGUd8GVMgXspQ |
| La farmacia de guardia | Puerto Viejo, Costa Rica | `20-3y/la-farmacia.html` | https://claude.ai/artifact/KfaGtdWtuVrzWzVEUU4KfX |
| Conexión perdida | Lima | `20-3y/conexion-perdida.html` | https://claude.ai/artifact/WZkdHmGafPrrF6ZAE8ncmd |
| Mismo idioma, otro mundo | Lethbridge | `20-3y/mismo-idioma.html` | https://claude.ai/artifact/WxJEoQgXyXwUTLW3YcxNCy |
| Las siete ciudades de oro (final, 60–90 min) | 7 cities + Granada | `20-3y/las-siete-ciudades.html` | https://claude.ai/artifact/87LwUa78nQXpZrLEvBVTu3 |
| La historieta del verano (extra; ported from the French site; source in `kit/20-3y-historieta`, report id 30) | Ciudad de México | `20-3y/la-historieta-del-verano.html` | GitHub Pages only |

### Spanish 30-3Y

| Game | File | Artifact link |
|---|---|---|
| Noche de leyendas (Antigua Guatemala) | `30-3y/noche-de-leyendas.html` | Not yet published |
| Cuando era pequeño (Montevideo) | `30-3y/cuando-era-pequeno.html` | Not yet published |
| ¡Fallas! (Valencia, 3D) | `30-3y/fallas.html` | GitHub Pages only |
| Radio Habana (La Habana, 3D) | `30-3y/radio-habana.html` | GitHub Pages only |
| Se me rompió (Medellín, 2D · PixiJS) | `30-3y/se-me-rompio.html` | GitHub Pages only |
| Se busca (Barcelona, phone app) | `30-3y/se-busca.html` | GitHub Pages only |
| El examen de manejo (Santiago de Chile, 3D) | `30-3y/el-examen-de-manejo.html` | GitHub Pages only |
| Voluntarios (Galápagos, 2D) | `30-3y/voluntarios.html` | GitHub Pages only |
| Como en casa (extra; Cartagena + San Basilio de Palenque; ported from the French site; source in `kit/30-3y/como-en-casa`, report id 40) | `30-3y/como-en-casa.html` | GitHub Pages only |

## Seasonal

`seasonal.html` is the Seasonal page, linked from the ❄ Seasonal button in the hub's top bar. It marks whichever game is in season. All seasonal games are hint-and-find: a hint pops up in the target language, students click the matching word among 50 themed shapes, one try each, 20 random hints, score at the end.

Shared files in `seasonal/`: `shapes.js` (shapes, themes, background effects), `game.js` (game logic), `game.css`. Each game page only holds its 50 words and hints.

| Game | File |
|---|---|
| ¡Otoño! | `seasonal/otono.html` |
| ¡Halloween! (incl. Día de Muertos) | `seasonal/halloween.html` |
| ¡Navidad! | `seasonal/navidad.html` |
| ¡Primavera! | `seasonal/primavera.html` |
| ¡Felices Pascuas! | `seasonal/pascua.html` |
| ¡Verano! | `seasonal/verano.html` |

## Rebuilding

The source bundles are in `kit/` as base64-encoded gzip. The unpacking steps are in `kit/README.md`.
