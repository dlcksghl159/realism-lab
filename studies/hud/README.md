# HUD Check

[How a title can fit yet leave one letter alone](headings/) · [See the line breaks in three browsers](headings/#count-what-actually-broke)

[Open the tool](https://dlcksghl159.github.io/realism-lab/hud/) · [한국어](https://dlcksghl159.github.io/realism-lab/hud/#ko) · [All nine languages](../../i18n/) · [Read the game study](../reed/field/) · [Measure in code](../../skills/realism-lab/references/hud.md#run-a-check-in-code)

Drag a control away from a detail the player needs to see. Change frames. Did you just cover something else?

[![Two placements of the time bar on the same landing and wingbeat. Both details are obscured in A and visible in B.](compare.en.webp)](https://dlcksghl159.github.io/realism-lab/hud/)

[View the same sheet in Korean](compare.ko.webp) · [Watch the 20-second comparison](#watch-the-20-second-comparison)

## Start with the feet

1. Choose **Touchdown** and compare **A** with **B**. Turn off **Guides** to see the result without the circle.
2. Switch to **Wingtip**. The same rectangle stays in place. A covers the target by 4.88 px. B leaves 51.21 px.
3. Return to A and select **Find room in every frame**. This tries to keep the current control size. Compare the proposed B to the design that was there before. Use Undo or reset to revisit it.

The example uses two clean images from [Reedlight](https://dlcksghl159.github.io/realism-lab/reed/), the game's target projections and the actual bounds of its time bar in two layouts. The movable bar is a diagram. The sample uses the 667 × 375 CSS viewport. Its clean renders measure 1067 × 600 because the game scales the drawing buffer. The [full interface comparison](../reed/field/) also tests other controls and text. Its Japanese flight pair uses a different screen size.

## Bring a scene

Open the [single HTML file in the skill](../../skills/realism-lab/scripts/hud.html) in a current browser. Choose **Open frames**. The same file runs on the site. Its language selector works offline.

- Collect up to eight images at the **same size**. Keep the framing, camera settings and action consistent. Choose informative moments such as the start of a swing, its widest extension and a return through the same space. Use a clean capture without the UI when possible. Pixels already in an image stay there.
- Put one disk over the important detail in each frame. Drag the circle, tap a new position or enter a center and radius. The margin is shared. An off-screen disk has its own warning.
- Set the control rectangle for A and B. Both are editable. Try a longer translation or a larger target. A custom control image fills the box. Transparent padding counts. Drag the small square to resize. Select a handle and use the arrow keys for one pixel or hold Shift for ten. Use Escape to cancel a drag. Undo covers the last 50 geometry edits in this set.
- **Save PNG** captures the current view and any guides still visible. **A/B sheet** puts all the frames together. Share only imagery you can publish. **JSON** saves numbers without filenames or pixels. To resume, select the report with the same frames in the same order or open it after loading them. You can reload separate control art as needed.

The tool accepts PNG, JPEG and WebP files up to 16 MB each, 16–4096 px per side and up to 24 megapixels combined for the frames. It measures a still image. Export individual frames first if timing matters. Files stay in memory in the tab. Closing or reloading it clears the current session.

## Understand a gap

The [measurement function](../../skills/realism-lab/scripts/landmarks.mjs) finds the signed distance from a point to an axis-aligned rectangle and subtracts the radius. A rectangle approaching a corner follows Euclidean distance. With the center inside the rectangle, the disk has to cross its nearest edge and then move another radius.

| Result | What to inspect |
| --- | --- |
| Negative | The shortest translation to bring the two shapes to contact. Look at the actual pixels. |
| Zero | A tangent. Check after pixel rounding and at another scale. |
| Positive through the margin | A small movement, outline or change of font could matter. |
| Greater than the margin | The two measured shapes have breathing room at this pose. Check nearby silhouettes, other controls and reach. |

The [position suggestion](../../web/hud/measure.mjs) reuses the [waypoint solver](../../skills/realism-lab/scripts/marker.mjs). Each target reserves a square around its radius, margin and a small extra step of 1/128 px. The solver seeks a nearby placement of the same size, checks every pose and writes a valid result to B. A diagonal gap that fits the disk can fail this square test. **No suggestion** leaves your work intact. All manual placements use the actual disk distance.

A good geometric result can still put the command out of reach or distract from the scene. Verify the real HUD in play, at different text sizes and on target devices. These tests make no claim about human performance.

## Exchange measurements

The exported JSON uses version 1, top-left coordinates, positive Y down, two layouts and a one-based index per frame. The example uses `css-px`. For your own images use `image-px`. With a single 640 × 360 image open, this minimal report places the control 4 px into a disk in A and 14 px clear in B.

```json
{
  "version": 1,
  "width": 640,
  "height": 360,
  "units": "image-px",
  "origin": "top-left",
  "margin": 6,
  "layouts": [
    { "x": 140, "y": 206, "width": 300, "height": 44 },
    { "x": 140, "y": 224, "width": 300, "height": 44 }
  ],
  "frames": [
    { "index": 1, "target": { "x": 320, "y": 200, "radius": 10 } }
  ]
}
```

Select a JSON file up to 64 KiB in **Open frames**. The tool checks size, units, count and bounds. It recalculates any saved checks. Image identity and order are yours to verify. For more controls or multiple target disks in a frame, use [the module directly](../../skills/realism-lab/references/hud.md#run-a-check-in-code).

## Reproduce

From a checkout with the locked Node dependencies and Playwright browsers installed, start `python tools/serve.py` and run `npm run test:hud` in a second terminal. The [capture script](capture.mjs) checks the four gaps against the live game and the [archived geometry](sample.json). To update the example deliberately, use `node studies/hud/capture.mjs --write` followed by `npm run build:hud`. The archived capture used Chromium with `LAB_GPU=1` on Windows.

- [Placement tests](../../tests/hud-suggest.mjs) exercise exact contact, clipped disks, a full-screen panel and 5,000 generated problems. The conservative solver returned 2,906 checked placements and 2,094 cases to inspect manually.
- [Browser tests](../../tests/hud.mjs) run against both the hosted and local files. They cover nine languages, text at 133% and 200%, keyboard edits, touch, canceled drags, failed imports, local artwork, PNGs and replay with altered verdicts. Repeat with `LAB_ENGINE=firefox` and `LAB_ENGINE=webkit`.
- The scripts and original controls use the [MIT license](../../LICENSE). The two original Reedlight frames and comparison sheets are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) by Realism Lab contributors.

## Watch the 20-second comparison

[English](https://dlcksghl159.github.io/realism-lab/hud/hud.mp4) · [한국어](https://dlcksghl159.github.io/realism-lab/hud/hud.ko.mp4) · [日本語](https://dlcksghl159.github.io/realism-lab/hud/hud.ja.mp4) · [简体中文](https://dlcksghl159.github.io/realism-lab/hud/hud.zh-Hans.mp4) · [繁體中文](https://dlcksghl159.github.io/realism-lab/hud/hud.zh-Hant.mp4) · [Español](https://dlcksghl159.github.io/realism-lab/hud/hud.es.mp4) · [Português (Brasil)](https://dlcksghl159.github.io/realism-lab/hud/hud.pt-BR.mp4) · [Deutsch](https://dlcksghl159.github.io/realism-lab/hud/hud.de.mp4) · [Français](https://dlcksghl159.github.io/realism-lab/hud/hud.fr.mp4)

- **0–5.2 s** · The bird slows down as it reaches for the branch. In the paused game, the bar in A crosses the circle around its toes by 11.41 CSS px.
- **5.2–15 s** · The same pose opens in HUD Check. Select B to leave 10.65 px. Change frames. At the wingtip, A overlaps by 4.88 px and B clears by 51.21 px. Switch back to the feet.
- **15–20 s** · The game shows B at the same instant, 9.741 s. The feet stay visible as the wing folds.

The [recorder](tour.mjs) visits the game and the tool in each language. It checks the bar bounds and the displayed gaps before recording. The moving shots come from the 3D scene at 1920 × 1080. The paused views use the actual interface in a 667 × 375 viewport, recorded at 3× and scaled to the movie. The tool uses 1280 × 720 at 1.5×. It shows a diagram of the control. The [edit](edit.mjs) adds titles, rings, readings and a pointer at the click coordinates. The slow motion illustrates contact. It cannot establish the game's frame rate or input latency.

With the local server still running, use Chromium and FFmpeg with libx264 to reproduce a cut. The default uses software WebGL. Set `LAB_GPU=1` for the Windows D3D11 run. Choose a machine with the fonts for the requested scripts. These silent films use original game footage and are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) by Realism Lab contributors.

```sh
node studies/hud/tour.mjs ko
python -S studies/hud/check_tour.py ko
```

Omit `ko` for all nine editions. Add `--preview` to the recorder for 18 stills per edition. A complete run also writes the stills to `.local/hud-tour/`. Use `--reuse` to share the same locally rendered 180 motion frames between cuts while the scene and shot times stay unchanged. The [checker](check_tour.py) decodes all 600 frames and compares the 18 selected frames to the stills. Its `--published` flag also checks the copy in `docs/hud/`. GPU output and font rasterization can differ across systems.

The nine published 1080p files total 47,459,714 bytes. At 30 frames per second, each has 600 decoded frames. Across 18 samples in each edition, mean SSIM ranged from 0.99450 to 0.99461 against the corresponding 4:2:0 reference frames. The lowest sample was 0.98292 on frame 60 in Simplified Chinese. This checks encoding fidelity on a sample. It does not assess readability or translation quality.
