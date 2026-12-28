# The button was sharp. The letters were soft.

Look at the key label in each row. The top row shows a phone-sized canvas. In the lower row the same label already has enough samples and the default is closer to the reference.

![Glyph coverage at two output sizes. The phone text gains definition with fixed oversampling. The higher density badge has slightly lower error at the engine default.](type.png)

**Use an explicit raster scale of 2 for this HUD.** In 12 held-out portrait phone crops, median absolute coverage error fell from 0.838 to 0.175 per unit of reference ink. Across all 48 held-out crops, 44 improved. The four regressions came from a different part of the display range. If those sizes matter more to a project, repeat the test with that audience's hardware before choosing a scale.

[Plan published before scoring](https://github.com/dlcksghl159/realism-lab/blob/21ecfbe/studies/docks/type-plan.md) · [All 324 comparisons](type.csv) · [Display and font manifest](type.json) · [Use your own PNGs](../../skills/realism-lab/references/hud.md#check-the-glyphs-at-display-size)

## What changed

Farwater lays out the HUD in logical units. It adds a local draw transform to keep a useful touch area when the engine fits a landscape canvas into a portrait viewport. A glyph rendered too small before that local enlargement stays blurry. An opaque rectangle drawn from vertices can still look crisp. Here the change fits in the last argument of [Godot's text drawing call](https://docs.godotengine.org/en/stable/classes/class_canvasitem.html).

```gdscript
draw_string(face, origin, text, HORIZONTAL_ALIGNMENT_LEFT, -1, font_size, color,
    3, TextServer.DIRECTION_AUTO, TextServer.ORIENTATION_HORIZONTAL, 2.0)
```

We compared the default (0), fixed 2 and a scale matched to physical pixels per UI unit, rounded **up** to a quarter with a minimum of 1. Each got the same font, logical layout, origin and backing store. The reference on the right was rendered in a larger viewport and reduced with an exact box average. The figure shows the black and white masks we measured. Its first row repeats each pixel in a 2 × 2 square. The second shows a cropped label at 1:1 in the PNG.

## Results

Each sample contains a Barlow Condensed heading, an Instrument Sans instruction and an inverted key label. We used Chromium 145.0.7632.6 on Windows with WebGL 2 and Godot 4.8 stable. The 16 unseen configurations pair four CSS sizes with two orientations and two device pixel ratios. **Phone** means the two smaller portrait sizes, 360 × 800 and 412 × 892, at both ratios. Each string gets equal weight. Repeated logical sizes can have identical glyph masks. This is a finite display grid with correlated observations.

| Group | Setting | Median error | Worst | Ink ratio | Partial ink | Better / tied / worse against default |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| Phone | Default | 0.838 | 1.103 | 0.995 | 0.953 | 0 / 12 / 0 |
| Phone | Fixed 2 | 0.175 | 0.342 | 1.002 | 0.461 | 12 / 0 / 0 |
| Phone | Matched | 0.224 | 0.308 | 0.992 | 0.568 | 12 / 0 / 0 |
| All unseen | Default | 0.398 | 1.103 | 0.997 | 0.836 | 0 / 48 / 0 |
| All unseen | Fixed 2 | 0.183 | 0.362 | 0.997 | 0.460 | 44 / 0 / 4 |
| All unseen | Matched | 0.220 | 0.363 | 1.000 | 0.593 | 38 / 6 / 4 |
| Two pilot views | Default | 0.702 | 1.117 | 1.067 | 0.955 | 0 / 6 / 0 |
| Two pilot views | Fixed 2 | 0.253 | 0.297 | 1.009 | 0.576 | 6 / 0 / 0 |
| Two pilot views | Matched | 0.254 | 0.334 | 0.982 | 0.848 | 6 / 0 / 0 |

The fixed and matched methods both cleared the phone and pooled thresholds in the plan. Fixed 2 had the lower pooled median. Matched had lower worst error in the phone subset. With a 3× reference in place of 4×, pooled medians became 0.400, 0.187 and 0.232 respectively. The decision held.

**Where the default wins.** At 1600 × 900 with device pixel ratio 2, the canvas already used 2.5 physical pixels per unit. Forcing 2 raised the heading error from 0.065 to 0.072, the instruction from 0.188 to 0.202 and the badge from 0.221 to 0.251. At 1024 × 768 and ratio 2, the badge moved from 0.217 to 0.229. These are the four fixed-scale losses against the 4× reference. No exception was tuned on these cases.

## What the score means

Ink is an estimate from black and white code values. Compare each candidate pixel with its 4 × 4 reference mean. Sum absolute differences over the whole rectangle and divide by total reference ink. This value can exceed 1. A shift in position also increases it. Ink ratio compares the sums. Partial ink is the share of a mask's ink in pixels with coverage between 10% and 90%, inclusive. Both columns show medians. The reference median partial share is 0.392 for the phones, 0.385 for all unseen sizes and 0.783 for the pilot. Sharp stair steps can also reduce partial ink.

This checks raster reproduction in one renderer. We did not measure glyph cache residency, stalls on new characters, physical device performance, reading time or comprehension. Other scripts, font fallback, hinting, scaling after composition and MSDF rendering all need their own comparison.

## Replay

Read the packed measurements without a renderer or third-party Python packages.

```sh
python -S studies/docks/type_score.py
python -S -m unittest discover -s tests -p test_type.py
```

The [capture](type.bin.gz) contains the three 8-bit masks per display in order and two little-endian 16-bit reference sum planes (3×, then 4×). All are row-major at output size. The manifest records the crop rectangles and split rows. Three capture runs, including a separate project with only the two fonts, produced the same unpacked bytes here. The [skill tool](../../skills/realism-lab/scripts/ink.py) independently read original PNG crops and matched every row to seven decimal places.

To recapture, use Godot 4.8 stable with the matching Web release templates, Python 3.10+, NumPy, Pillow, Node and the repository's Playwright installation with Chromium. Set `LAB_GPU=1` to request the Windows D3D11 path used here. The build and raw captures stay under `.local/docks/type`. The figure command redraws the tracked illustration from the published data.

```sh
python studies/docks/type_build.py --godot godot
node studies/docks/type_capture.mjs
python studies/docks/type_pack.py
python -S studies/docks/type_score.py --base .local/docks/type
python studies/docks/type_recheck.py
node studies/docks/type_figure.mjs
```

`type_recheck.py` intentionally fails when the local capture differs from the published table. Inspect differences before moving a result into a project. See the [font credits](../../ATTRIBUTION.md).
