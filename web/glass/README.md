# Inside Glasshouse

[Try a delivery](https://dlcksghl159.github.io/realism-lab/glass/) · [Change the turn by one tick](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=timing) · [Mirror the camera](https://dlcksghl159.github.io/realism-lab/glass/#en&mode=sight) · [Study](../../studies/threshold/)

![A trolley approaching the threshold between two rooms in the glasshouse.](../../studies/threshold/glass.webp)

A single command drives a 3D trolley, a 2D plan, a magnified cut through the crate and an inspection of the sign. Switch views in the middle of the same run. Press **K** to pause, **V** to change the view and **←** or **→** to step. Use shortcuts away from form controls. The controls also work by touch. Copy a link to compare the same instant.

The [offline build](../../skills/realism-lab/scripts/glass.html) contains the code, artwork, all nine editions and software notices. Download and open it in a browser. It uses system fonts and makes no requests on startup. Copy link gives a public demo URL with the settings in the fragment. The hosted edition also loads fonts from this project.

## Change the right layer

| Change | Start here | Keep a control |
| --- | --- | --- |
| Turning, clearances or deadline | [motion](motion.mjs), [session](session.mjs), [timing study](../../studies/threshold/sources/turn.md) | Check a direct slice through the four edges. Re-derive the analytic closest point if the dimensions, rate or travel change. |
| A button feels late | [app](app.mjs), [event study](../../studies/threshold/clock.md) | Hold across a transition, then try the same button through a click with no pointer. |
| Follow, shoulder or crop | [lens](lens.mjs), [stage](stage.mjs) | Save the camera settings and the frame dimensions. A link stores the former. The device chooses the latter. |
| Overhead inspection | [plan](plan.mjs), [corner and sign diagrams](diagrams.mjs) | Compare the magnified edge with the number beneath it. The sign diagram uses ideal geometry when 3D is unavailable. |
| Cart and tires | [cart](cart.mjs), [rigid rolling](../../studies/rolling/) | Reverse at the instant when the lowest tread changes. |
| Walls and plants | [house](house.mjs), [garden](garden.mjs), [mesh helpers](mill.mjs), [citrus study](../../studies/citrus/) | Check both detail levels with the same seed. Preserve the post that occludes the order. |
| Material and light | [renderer](render.mjs), [surface](surface.frag), [display pass](grade.frag) | Hold the mask fixed. Change the light, then compare the shaded sign with a blank panel in the same scene. |
| Words, focus and layout | [copy](words/), [structure](index.html), [styles](glass.css) | Check the longest text at twice its size. Keep the action in place when it changes roles. |

The [mask experiment](../../studies/threshold/ink/) binds its recorded readings to the renderer inputs. If a source change affects that record, capture again and inspect the differences before updating the fixture.

## Make the weight visible

1. Build a cart with real slats, an axle and raised tread. Attach the crate motion to its pivot. One meter of travel advances the tread by one meter along the rolling section. The four wheels share phase and follow a level floor. The opening test uses only the rectangle at crate height.
2. Give the brass a tight moving reflection and the wood a broader highlight. Use a warm direct source and a cooler roof, with a warm lift near the floor. The [microfacet treatment in PBRT](https://pbr-book.org/4ed/Reflection_Models/Roughness_Using_Microfacet_Theory) and [Filament's material guide](https://google.github.io/filament/main/filament.html) explain why roughness changes highlight shape. Here sky reflection, bounce and leaf transmission are art-directed approximations.
3. Keep the sun camera fixed in world space. The surface pass averages ten [depth comparisons](https://developer.nvidia.com/gpugems/gpugems/part-ii-lighting-and-shadows/chapter-11-shadow-map-antialiasing) to soften shadow edges. Planter footprints, wall bases and the moving cart shape local ambient light. The full display pass samples nearby depth fourteen times to darken small contacts. Check grazing angles and screen edges for halos. [Ambient occlusion](https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-17-ambient-occlusion) can help indicate depth and can also double-darken an already shaded seam.
4. Inspect the result in motion. Full requests four samples with a 3072² shadow map. Light drops multisampling, skips the depth contact pass and uses a 1024² map. The stage caps their widescreen render widths at 1728 and 960. A 4∶3 test retains the height. If WebGL 2 is unavailable the plan stays playable. The recorded [single-sample mask counts](../../studies/threshold/ink/) describe only their recorded settings.

## Pause on a corner

The [26-second film](https://dlcksghl159.github.io/realism-lab/glass/film.html) opens the same time and command in the game. The offline game links out to the film only on request. The [player](film/) and [edit list](../../studies/threshold/film/) share the shot boundaries. Frame 452 has two buttons because the corners reach the brass at different times.

## Replay the checks

From the repository root, install the dependencies once with `npm ci` and prepare a Playwright browser as in [the project guide](../../CONTRIBUTING.md). Run `python tools/serve.py --port 4178` in a separate terminal. The browser checks also accept `LAB_URL` pointing to a site root.

```sh
npm run build:glass
npm run test:glass
node studies/citrus/check.mjs --preview
python -B -S studies/threshold/sources/check.py
python -B -S studies/threshold/verify_camera.py
python -B -S studies/threshold/engine/check.py
python -B -S studies/threshold/ink/check.py --sources
python -B -S studies/threshold/metal/check.py
python -B -S studies/threshold/film/check.py
python -B -S studies/rolling/check.py
```

The build writes the web and offline games, the web film page and nine timed text tracks. The test rebuilds in memory, verifies the motion and shared links, samples the cart mesh, checks the plants, runs the delivery and changes the type size in every edition. Run with `LAB_ENGINE` set to `firefox` or `webkit` for another installed browser. Keep a WebGL run alongside the fallback test. [Godot acquisition](../../studies/threshold/engine/) and [GPU acquisition](../../studies/threshold/ink/) are separate from checking their published readings.
