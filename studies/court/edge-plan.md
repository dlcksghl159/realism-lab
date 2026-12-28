# Can the player see the attack?

At the first side cut in 52f1ce3 the opponent's blade crosses the railing. Wall tick 154 and the straight-on views in the development log motivated this study. Treat the entire first cut as development data.

## Separate the questions

1. How much of the blade between the collar and point survives projection and depth testing?
2. When it does survive, how different are the edge and its immediate neighbor in the displayed frame?
3. Can someone see which response is needed in time?

Only the first two can be answered by rendering. [Walshe and Geisler](https://doi.org/10.1167/jov.20.13.14) examined opaque targets in natural backgrounds with controlled luminance, contrast and similarity. Their study included pattern, shape and edge cues. [Fixation Behavior in a Computer Game](https://www-sop.inria.fr/reves/Basilic/2008/SSWR08/APGV08.pdf#page=1) describes weak task-specific prediction from low-level saliency. [Bernhard and colleagues](https://www.cg.tuwien.ac.at/research/publications/2011/bernhard-2011-maicg/bernhard-2011-maicg-paper.pdf#page=1) varied a feature shared with a search target. None supplies a universal contrast cutoff for this sword.

## Cases and controls

Use the scripted bout at 120 simulation ticks per second. Record every fourth wall tick from 112 through 180 (first side cut), 377 through 493 (overhead) and 694 through 762 (later side cut). Use both camera shoulders, snapping the regular framing solution at each sample. Draw at 1280 × 720, 640 × 360 and 360 × 780, device scale one. This gives 396 pose and camera pairs. Keep the same poses, lens, time, lighting and four-sample antialiasing. Exclude HUD, coaching, audio and any flying particles. Report asset stage with each run. Repeat the chosen comparison when the setting changes.

Render three aligned passes. One shows the final sRGB color after tone mapping. A second renders the steel alone into a linear coverage mask. A third keeps every opaque or cutout blocker. Use the same deformed mesh, camera, raster size and sample positions for both masks. A covered pixel in the third must also be covered in the second, subject to byte rounding. Compare the summed coverage. Separately divide the projected axis between heel and tip into 24 equal spans and count how many retain less than one quarter of their solo coverage. Separate missing or subpixel spans from blocked ones. Foreshortening can give a tiny projected area with no obstruction.

Test four options. Keep a reference with no adjustment. Try a small amount of background defocus. Try a second finish on the steel, preserving the outside shape. Finally try selective light and dark edges on the visible steel during an attack. [Riot's material breakdown](https://www.riotgames.com/en/news/valorant-shaders-and-gameplay-clarity) suggests a useful distinction between general environment lighting and highlighting gameplay actors. The treatments here target just the weapon. Freeze the settings using the first cut, then report the remaining two attacks separately. Check for a change in occlusion or a visible cue through a nearer surface.

## Comparisons

Measure absolute linear luminance difference from an inside pixel with at least half coverage to an exterior pixel two raster steps away on an outward cardinal ray. Skip rays that re-enter the mask or cross the viewport. Report weak pairs below 0.08, median difference, missing pairs, and the fraction where background variation over the next two steps equals or exceeds the edge. The 0.08 line is a diagnostic choice. Repeat the weak-pair comparison at 0.04 and 0.16. Give each valid frame equal weight. Report separate results for short edges, masks too thin for pairs and the three screen sizes.

Prefer an intervention that reduces weak pairs on both later attacks across sizes, without drawing a hidden weapon. Check regressions frame by frame. Review flicker, cost, loss of spatial context and false contours by eye before using it as a default. An optional high-visibility setting can still be useful when an effect is too conspicuous in the ordinary view. A clean measurement does not answer the third question. For that, use counterbalanced clips and play, record response choices as well as time, and repeat without prompts.
