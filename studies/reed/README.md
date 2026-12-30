# Reedlight

[**Play in your browser**](https://dlcksghl159.github.io/realism-lab/reed/) · [Explore the bird in 3D](https://dlcksghl159.github.io/realism-lab/reed/model.html) · [Watch the 24-second film](https://dlcksghl159.github.io/realism-lab/reed/film.html) · [Change five rendering choices](https://dlcksghl159.github.io/realism-lab/reed/bench.html) · [Source](../../web/reed/)

[![A kingfisher on the bank, the eye and blue crown held in focus](../../docs/media/reed/lens.webp)](https://dlcksghl159.github.io/realism-lab/reed/)

Bring home a portrait, an open wing in flight and a landing. Take them in any order. The fourth photograph is the hardest. Catch the bill near the surface with the eye still visible. The bird repeats its 11.2 second flight and waits on the branch between attempts.

## Start at the branch

Drag to aim, pinch or scroll to zoom and tap the shutter. With a keyboard use the arrows, **+** and **−**, then **Space**. Press **F** to find the bird again. On a controller use the right stick, triggers and bottom face button. **J** opens the journal. Use **L** or the globe to [change language](../../i18n/) without moving the camera.

For a closer look, track **Touchdown** in the journal. Press **P** to freeze, **T** to find the approach and **.** to step forward 10 ms. Step back with **,**. **S** switches to quarter speed. Sound is optional with **M**. Use the on-screen controls for touch. You can download a clean PNG of a shot and a sheet from the journal. Local saves depend on browser storage.

## Pick the moment you want to build

| What goes wrong | Replay | Take into your game |
| --- | --- | --- |
| The bird blinked after I pressed the shutter. | [Compare the two draws](shutter.md) | [Identify the image an action belongs to](../../skills/realism-lab/references/shutter.md) |
| The time bar covers the bird's feet. | [Keep the shot and move the controls](field/) | [Test the HUD against projected landmarks](../../skills/realism-lab/references/hud.md#check-the-shot-under-the-controls) |
| A successful photo tells me to try again. | [Look at the next objective](goal.md) | [Separate confirmation and advice](../../skills/realism-lab/references/feedback.md#a-result-and-the-next-objective) |
| I cleared the journal and a photo came back. | [Finish four encodes out of order](clear.md) | [Check the save boundary](../../skills/realism-lab/references/history.md) |
| A tiny turn disappears when I zoom in. | [Move the stick](https://dlcksghl159.github.io/realism-lab/look/) | [Map input exactly once](../../skills/realism-lab/references/look.md) |
| The wing looks like a single sheet. | [Scrub through a beat](https://dlcksghl159.github.io/realism-lab/reed/bench.html#wing) · [Shape](shape.md) · [Coverage](coverage.md) | [Measure which surface wins](../../skills/realism-lab/references/layers.md) |
| The feet come loose as the body turns. | [Measure the claws, toes and wood](grip.md) | [Hold and release a contact](../../skills/realism-lab/references/contact.md) |
| The eye loses its sparkle. | [Compare catchlights](portrait.md) · [Turn the light](light.md) | [Protect bright detail](../../skills/realism-lab/references/surface.md) |
| A reed hides the bird in the wrong photograph. | [Compare the lens](lens.md) · [Look through a real aperture model](pupil.md) · [Separate layers](layers.md) | [Choose the film gate and focus distance](../../skills/realism-lab/references/optics.md) |
| The wing looks stationary. | [Sample the same flight at different rates](cadence.md) | [Check repeated motion](../../skills/realism-lab/references/temporal.md) |
| A drop sticks to the bird in midair. | [Inspect the release](film/release.md) · [Change the draw order](film/order.md) | [Carry velocity through a release](../../skills/realism-lab/references/release.md) |
| The splash sounds late in slow motion. | [Move a sound cue through the edit](film/sound.md) | [Map events across clocks](../../skills/realism-lab/references/markers.md) |
| The wing changes shape on export. | [Check the import in Blender and Godot](transfer/) | [Fit the motion and test at new times](../../skills/realism-lab/references/carrier.md) |

## Three views of one frame

| [![Pale bird, visible feather edges and sharp reeds](../../docs/media/reed/clay.webp)](../../docs/media/reed/clay.webp) | [![Blue and orange plumage over the same reeds](../../docs/media/reed/color.webp)](../../docs/media/reed/color.webp) | [![The eye remains crisp as background reeds soften](../../docs/media/reed/lens.webp)](../../docs/media/reed/lens.webp) |
| :---: | :---: | :---: |
| Clay | Color | Lens |

[Frame 264](film/) with the projection shifted right by 12.1% of the image width for the title. All three images keep the same geometry, feather cutouts, lighting, shadows, shutter and print settings. The clay view replaces the final shading on the bird, including the eye. The color view restores that material. Both use the center of the pupil. The lens view keeps the eye in focus and samples across the opening. The film and this comparison spend 384 draws on each image. The [playable view](../../web/reed/wetland.mjs) uses a faster approximation. [Check the tradeoff](layers.md).

## Reproduce a test

From the repository root with the locked Node dependencies and Playwright Chromium installed, run `node web/build-reed.mjs --check` to compare source and published bundles. Run `python tools/serve.py` in one terminal and the following in another.

```sh
node tests/kingfisher.mjs
node tests/reed.mjs
node tests/reed-input.mjs
node tests/reed-storage.mjs
node tests/reed-gallery.mjs
```

The [original plan](plan.md) links anatomical and optical references. The [film notes](film/) include the camera, timing, image and sound procedures. `node web/reed/hero.mjs` regenerates the three views, replacing their WebP files. Use `--d3d11` on a supported Windows GPU. Expect differences across drivers. The bird, flight, water and sound are authored approximations. The controls and rendering tests use synthetic inputs and captured frames. Player comfort and first-time comprehension still need direct observation.
