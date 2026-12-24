# Graphics kit

Two self-contained scripts that upgrade the look of the games without touching how they play.

| File | For | What it adds |
|---|---|---|
| `gfx3d.js` | three.js (r128) games | soft shadows (PCSS), ambient occlusion, volumetric sun and lamp halos, bloom, colour grade, triplanar material detail, translucent leaves and paper, refractive water with caustics, `GFX.tree` (space colonization), `GFX.facade` / `dressBox` (shape grammar, instanced) |
| `gfx2d.js` | SVG games | a see-through light layer over the scene: bloom, sun shafts, window light, soft shadows, moving refractive water with caustics, glossy floors, vignette; `SGFX2.tree` and `SGFX2.facade` return SVG text |

**After any `assemble.py` / `build.py`, run** `python3 kit/gfx/gfx_inject.py <built page>`. It puts the current kit between the `sg-gfx` markers and replaces any older copy. Edit the kit files here, never the copy inside a page.

- 3D: `const GFX = SGFX3.create({ renderer, scene, camera, sun, cfg })`, then call `GFX.render()` instead of `renderer.render(...)`. Use `naive: true` in pages that don't set `outputEncoding = sRGBEncoding`. Mood per scene: `Object.assign(GFX.cfg, { vol, exposure, bloom, ... })`. Keep `vol` low outdoors (0.05 to 0.5): it is what washes a scene out.
- 2D: mark shapes in the scene art with `data-gfx="water"`, `"gloss"` (a floor), `"sun"`, `"window"`, or `"ripple"` (old painted wave lines, hidden while the water moves). Art functions should fall back when `window.SGFX2` is missing.
- Both step their quality down by themselves on a slow computer. To test: `?gfx=off`, `?gfx=low`, `?gfx=high`. "Reduce motion" stops the 2D movement.
- Not used where it adds nothing: Primer encuentro (chat), La maleta, El taller de alebrijes, La historieta del verano (a comic), Se me rompió (its own drawing engine).
