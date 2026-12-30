# The twitching needle

**Which marks can wobble without inventing a pressure change?** Here two illustrated rigs share five units of steam. The left tank has two and the right has three. Read each red pointer against its own black notch. Red to the right means high.

![A pair of brass instruments against a mountain sunset. The red pointer sits to the right of the black notch on A’s right gauge and B’s left gauge.](comparison.png)

**A says right. B says left.** The red pointers agree exactly across the two rigs. The black notches make the difference.

[**Try the two gauges**](https://dlcksghl159.github.io/realism-lab/steam/) · [Save the single HTML file](index.html) to play offline. It starts paused at tick 12.

- Press **Next ink**. The steam stays put while B changes its answer. Step again.
- Press **Pump right**. One more unit moves to the right tank. Try both drawings again. The extra distance from the threshold hides the fault.
- Choose **Short pulse** and switch between **Live** and **Held**. This time even A can miss a real change.

With focus on the drawing, the arrows pump, Space steps one tick, D advances the ink and F toggles full screen. Use the slider to leave manual pressure. Playback is opt-in. Reduced motion keeps the scenery still.

The language menu keeps the pressure and current tick. Open the file directly in [English](index.html#en), [한국어](index.html#ko), [日本語](index.html#ja), [简体中文](index.html#zh-Hans), [繁體中文](index.html#zh-Hant), [Español](index.html#es), [Português do Brasil](index.html#pt-BR), [Deutsch](index.html#de) or [Français](index.html#fr).

## Keep the ink moving

Each mark has two drawings. In A the pointer and notch on the same face shift together. In B the notch shifts equally far the other way. Both redraw every 12 ticks at 60 ticks per second. Repeated drawings can hold for longer.

With pressure fixed for the first 120 ticks, these checks give **identical results on both rigs**.

| Measurement across each rig’s two reading windows | A and B |
| --- | ---: |
| Total ink, four marks | 1,080 pixels |
| Combined ink center in local panel coordinates | (312, 257) |
| Horizontal path length of each mark | 88 px |
| Absolute horizontal gap on each face | 11 px |
| Changed pixels on each of eight moving steps | 1,680 |
| Changed pixels summed over the hold | 13,440 |

A keeps the right tank high. B flips eight times and gives the wrong tank for 60 ticks. Combining the two faces hides their opposite movements. Even measuring the gap on each face loses which mark sits on which side.

**Check the signed gap.** Subtract the notch center from the red center on each drawing, then compare the sign with the tank that actually has three or more units. On the left face the correct gap is `11 × (2p − 5)` pixels for left pressure `p`. On the shifted drawing B adds 22 px. At two units that converts −11 to +11. At one unit it converts −33 to −11 and preserves the low reading. The right face mirrors the left. [Inspect all twelve combinations of pressure and drawing.](atlas.png)

## A real change between drawings

The six-second recording changes the high tank at ticks 179, 245, 255, 261, 276 and 324. **Live** applies pressure every tick. **Held** redraws the whole gauge, pressure included, only on multiples of 12. An on-time switch must occur on the exact tick in the correct direction.

| Rig and timing | Wrong ticks of 360 | Displayed switches | On time of 6 |
| --- | ---: | ---: | ---: |
| A · Live | 0 | 6 | 6 |
| B · Live | 91 | 16 | 3 |
| A · Held | 14 | 4 | 2 |
| B · Held | 96 | 14 | 2 |

![The left tank briefly goes high from tick 255 through 260. Shared live ink follows the pulse. Shared held ink stays on the right. Split live ink switches too early and stays left too long.](pulse.png)

A · Held passes the entire quiet test. It also catches the two switches at 276 and 324 exactly. Yet it samples low at both 252 and 264, losing all six ticks of the pulse between them. B · Live gives the correct tank throughout the pulse by switching three ticks early and returning three ticks late. Checking a still from the pulse would reward that mistake.

Moving the same 100 ms pulse through all twelve possible start positions gives six complete misses for A · Held. The other six first appear after zero through five ticks. These counts describe the chosen timings. They give no estimate of how often a player would notice the pulse.

## How far should the artist move the notch?

Try shifting only B’s displaced notches toward A’s positions at two units. At native resolution 11 px leaves a tie and 12 px gives the correct sign. A one-pixel lead is fragile.

![Enlarged pointer crops. At native size a 12 pixel notch shift separates the marks. At one third size, two of three horizontal sample origins tie. A 14 pixel shift separates every shown pair.](repair.png)

For this extra test, keep every third pixel in each direction. Read each mark halfway between its outermost surviving columns. Across the nine possible grid origins, a 12 px correction ties **6 of 9** times per face. At 13 px it ties 3 times. At 14 px the sign holds everywhere. The picture shows the three horizontal origins at one fixed vertical origin. This is a specified nearest-neighbor export test. Browser scaling and filtered artwork can give different results.

For this instrument I would keep **A · Live**. Sharing the full 22 px correction restores the 11 px native gap and leaves at least three output pixels in the small export. The two marks can still shift on each drawing. Only the pressure decides when they cross.

## Why try an unstable drawing?

- [Matthew Newcombe at ustwo games](https://medium.com/@ustwogames/technical-art-in-assemble-with-care-9b31792add10) compares three ways of moving a cup’s vertices in *Assemble With Care*. In the vertex displacement and brush stroke sections he describes retaining local shape with noise and stepping both geometry and painted texture offsets at 5 Hz.
- [ConcatGames on the opening alley in Hue-manity](https://concatgames.itch.io/huemanity/devlog/1118433/blending-hand-drawn-art-photography) describes fitting photographed textures to the drawn perspective. The final Moho paragraphs explain how changing outlines every four frames made the photos look repeatedly drawn.
- [Lucas Pope’s November 2017 log](https://dukope.com/devlogs/obra-dinn/tig-32/) pursues stability for inspecting a scene. In the dither stabilization section he shows how mapping dots directly to geometry introduced aliasing. His [August 2018 reply about camera movement](https://dukope.com/devlogs/obra-dinn/tig-34/) distinguishes the rotation he stabilized from the translation he left unresolved.

Those artists describe different visual aims. This gauge, its pressure trace and the signed-gap test are original constructions. The experiment measures which side a drawing encodes at each simulation tick. Browser playback can skip frames. There are no player recognition, comfort or response-time data.

## Reproduce the readings

From the repository root run `python -B -S studies/steam-gauge/check.py`. The read-only check uses the standard library. It decodes the RGB marks from the sheet, checks the opening scene, matches every recorded window signature in [samples.csv](samples.csv), reconstructs the events from the embedded score and verifies the pulse chart and reduced crops.

To exercise the actual browser again, run `node studies/steam-gauge/bake.cjs` with Node 22 and the project’s Playwright Chromium. It compares fresh pixel captures with the saved signatures and tests the controls, six viewport widths and the pulse sweep. Add `--write` to regenerate the four figures and CSV. Only the four 165 × 61 ink windows enter each signature, in A-left, A-right, B-left, B-right order. Browser fonts outside those windows can differ.

Run `node studies/steam-gauge/editions.cjs` for the language checks. It opens each direct link, checks the gauge lettering and readings, tests the layout at seven combinations of width and text size, and switches languages during manual use and playback.

Keep the offline page and `docs/steam/index.html` identical. With the site running, set `LAB_URL` to its root URL ending in a slash and run `npm run test:ink` to check both pages in this study and [Snowline](../palette-roles/). Repeat with `LAB_ENGINE` set to `firefox` and `webkit`.

Code under MIT. Original art, text and results under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
