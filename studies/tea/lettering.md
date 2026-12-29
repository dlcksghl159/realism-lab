# Where does a cream letter land?

[Play day four](https://dlcksghl159.github.io/realism-lab/tea/?day=4) · [Matched results](lettering.json) · [Second test plan](type-plan.md) · [Second test results](type-trial.json) · [Adapt the procedure](../../skills/realism-lab/references/hud.md#check-the-background-under-the-letters)

The same cream text can cross a dark sleeve of wood or the bright rim of a cup. An accessibility checker left the contrast of this textured scene unresolved. A screenshot reduced to a single average background color would also miss the crossing.

| Earlier | Revised |
| --- | --- |
| ![The first letter of Choose one garnish over bright fruit and porcelain.](../../docs/teahouse/ink/before.png) | ![A short shadow behind the lettering and a stronger disabled control.](../../docs/teahouse/ink/after.png) |

Look at the line above the dishes. At 320 × 568 its lowest sampled contrast rose from **2.96 to 5.88**. We added a short, dark shadow under the title and the instruction. We darkened the inactive text on paper, used a dashed rim where a control has a border and limited the fade on unused dishes to the picture. The backing of the entire room stayed in place. This comparison tests those edits together.

## Sixty pairs of views

The first service of day four, in Chromium 145.0.7632.6 on Windows. Six CSS viewports from 320 × 568 to 1920 × 1080, scale one. Default and high contrast palettes. Order and reply in the still view, order, pour at 1.47 s and reply in the live view. The renderer used a GeForce RTX 4060 with ANGLE D3D11. We disabled GPU rasterization for the page to reduce single-pixel variation and used the same game clock for both conditions.

**A miss** means at least one sampled background under the text would give the intended opaque ink a ratio below our internal target of 4.5. We apply that target to all measured text, including inactive controls and large headings. It is a project choice. WCAG makes distinctions for [inactive controls, text size and other cases](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum).

| Stroke coverage cutoff | Earlier misses / 1,680 | Revised misses / same 1,680 | Earlier lowest | Revised lowest |
| --- | ---: | ---: | ---: | ---: |
| 25% | 44 | 0 | 2.962 | 5.073 |
| 50% | 44 | 0 | 3.012 | 5.073 |
| 75% | 44 | 0 | 3.012 | 5.110 |

Of the 44 misses at 25%, **40 were inactive controls or key hints**. The other four were the title twice, the instruction and its replacement during a pour. A single miss in the instruction exposed the original camera problem. Another 48 occurrences were inside partly transparent groups in the earlier version. The estimator excluded them because it assumes solid text. The revised view has 1,728 measurable occurrences. The extra 48 pass but are excluded from the paired counts. The same short words can occur many times. These are repeated inspections of a scene.

## A different service

We wrote the [second plan](type-plan.md) after tuning the first set and before capturing day two. Four new layouts at twice the CSS resolution, single switch enabled, default palette, three different moments during a pour, an ineligible garnish, a shortage and an ending. All **527 occurrences in 24 views** met the target at each cutoff. The lowest value was **4.993** on the disabled Pour Mint button in the 360 × 740 layout. We made no changes between tuning and this trial. [All 24 views in numbers](type-trial.json)

## How to repeat it

1. Use the repository setup and serve `docs` on loopback port 4178. Install the Chromium build for the pinned Playwright and make Python with NumPy and Pillow available. Set `LAB_GPU=1` for the Windows hardware route. The default uses a software WebGL device. Do not compare its timing to hardware.
2. Run `node studies/tea/type.mjs --before` and `node studies/tea/type.mjs`. The harness uses local CSS overrides to restore the earlier styling. It stops time between explicit steps. Each candidate includes original, transparent, black and white fills and another original. The first and last originals must be identical. A changing capture or reversed fill can trigger up to two fresh attempts. The recorded runs rejected four attempts before and six after, retaining one accepted set per condition. No failing contrast value triggers a retry.
3. Run `python studies/tea/lettering.py`. The [capture helper](../../skills/realism-lab/scripts/mattes.mjs) returns text rectangles and measured CSS colors. The [scorer](../../skills/realism-lab/scripts/hud.py) uses the difference between white and black in the same scene to estimate coverage. Sample the transparent-fill frame at covered locations, keeping the shadow as a backing. Pair matching text at the same device rectangle, then repeat with higher cutoffs.
4. Run `node studies/tea/type.mjs --challenge` and `python studies/tea/lettering.py --challenge`. Use `--save` on a Python command only to replace the corresponding report. Full captures stay local. [Download one complete pair of label inputs](../../docs/teahouse/ink/labels.json) with its adjacent PNG files or run `python skills/realism-lab/scripts/hud.py docs/teahouse/ink/labels.json` from a checkout.

We measure an intended solid foreground over the actual local backing. Thin strokes, blur, outlines, group compositing, subpixel position, clipped text, icons, CSS-generated separators, labels inside a canvas, HDR, motion and reading comfort need their own checks. A high ratio cannot guarantee that a player can follow a request. Test the [accessible controls](switch.md) and observe a person playing.

## One more use for the same check

The [film page](https://dlcksghl159.github.io/realism-lab/teahouse/#film) places controls over an MP4. We captured the poster, five paused times (0, 2.85, 5.7, 8.1 and 11.9 seconds) and a deliberate white replacement for the whole movie area. There were five viewport sizes from 390 × 844 to 1440 × 910, with the same time, layout and label text in each pair. We widened the side shade, backed the chapter label and added short shadows to the timer and eyebrow. Some label positions move slightly with padding. We used a 25% stroke cutoff and the same target of 4.5 throughout.

| Background | Earlier misses | Revised misses | Earlier low | Revised low |
| --- | ---: | ---: | ---: | ---: |
| Poster | 2 / 79 | 0 / 79 | 4.006 | 9.130 |
| Decoded video samples | 4 / 395 | 0 / 395 | 3.071 | 6.884 |
| White replacement | 17 / 79 | 0 / 79 | 2.118 | 4.668 |

[Readings and worst points](titles.json). With the same loopback setup, run `node studies/tea/titles.mjs --before`, then `node studies/tea/titles.mjs`, then `python studies/tea/titles.py`. The browser must support H.264. This samples the resting controls and chapter names. Other movie frames, active subtitles and keyboard focus need their own inspection. The white plate tests a possible bright surface. Keep it separate from actual film exposures.
