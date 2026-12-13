# KERN — premium interactive 3D landing page

A single-page site for a placeholder architecture and design studio. No build step, no network:
open `index.html` in any modern browser and it runs, offline.

## What is in here

```
index.html                 all markup and copy
assets/css/fonts.css       self-hosted Inter Tight + Instrument Serif (base64, SIL OFL)
assets/css/base.css        design tokens, type, nav, hero, buttons
assets/css/sections.css    page sections, responsive rules
assets/js/hero.bundle.js   the WebGL hero (Three.js bundled in, no CDN)
assets/js/site.js          nav, reveals, counters, testimonial slider, FAQ accordion
assets/img/*.svg           project drawings and the studio section
assets/img/hero-poster.jpg static fallback used when WebGL is unavailable
legal.html                 privacy, terms, colophon
```

## The 3D hero

A cantilevered massing model built from real geometry in Three.js: chamfered concrete floor
plates, a glazed screen, a concrete service core and a brass crown, lit by a key light with
soft shadows plus a studio environment map for reflections. Concrete has a procedurally
generated grain and bump map, so there are no texture files to load.

- pointer parallax and drag to rotate, with inertia
- click (or Enter on the hint) lifts the plates apart and settles them back
- scroll nudges the model and the camera
- fewer shadows, lower pixel ratio and a wider camera on phones
- pauses when the hero is off screen or the tab is hidden
- `prefers-reduced-motion` renders one composed frame and stops
- if WebGL is missing the poster image is shown instead

## Reskinning it

1. **Colour** — every colour is a token at the top of `assets/css/base.css` (`--bone`, `--paper`,
   `--ink`, `--clay`, `--olive`, `--line`). Change those five and the whole page follows.
2. **Type** — `--sans` and `--serif` in the same block. Swap the two `@font-face` families in
   `assets/css/fonts.css` if you want different faces.
3. **Copy** — all text lives in `index.html`, in document order: nav, hero, studio, services,
   why, numbers, work, process, clients, questions, contact, footer.
4. **3D** — the model layout is the `FLOORS` loop plus the `addSlab(...)` calls in
   `src/hero.js` (`_build` folder). Materials are defined just above it.
5. **Images** — `assets/img/work-*.svg` are the four project drawings; replace them with
   photography at the same aspect ratio (4:3 for Nordhavn and Kalk, 3:4 for Silt and Vardø).

## Notes

- The four projects, the people quoted and the studio details are invented placeholders.
- Social links point at the platform home pages; swap them for real profiles.
- Tested in Chrome at 1440, 1024, 768 and 390 wide.
