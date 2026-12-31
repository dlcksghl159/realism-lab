# Check attachment, shape and the finished frame

[Findings](README.md) · [What we specified in advance](https://github.com/dlcksghl159/realism-lab/blob/1a652918c4f7c4f9dabff78ab73d0fea9ca8d69f/studies/above/before.md) · [First files](sources.json) · [Additional labels and fonts](extra.json)

## Replay

From the root with Python 3.10 or later, `python -B -S studies/above/check.py` works offline. The check searches integer heights independently, counts the recorded configurations and checks the browser tables. It does not render fonts. To repeat the original measurements, install [uharfbuzz](https://pypi.org/project/uharfbuzz/) 0.56.4 with HarfBuzz 15.0.0 in a separate Python environment. The browser scripts use this project's Playwright, a local Chrome, Firefox and WebKit. See the [recorded versions](execution.json).

```sh
python -B studies/above/probe.py --verify
python -B studies/above/more.py
node studies/above/reveal.mjs chrome firefox webkit --verify
node studies/above/joins.mjs chrome firefox webkit --verify
```

These commands retrieve the exact [Google Fonts revision](https://github.com/google/fonts/tree/d50d12f162efc7bde4ce60f64b03949c56c9f317/ofl) files in memory. Both readers verify size and SHA-256 before loading a face. The default variable font axes or the regular static files are used. The two PNGs show rendered text. No font binaries are included.

For a browser comparison on another device, omit `--verify` to see counts without requiring identical pixels. Use `chromium` alone if that is the installed browser. To make new local records, use `--write` on probe, bound, more, reveal and joins in that order. Use chrome, firefox and webkit in the order above for writing. Different rasterizers can produce different counts. Keep the original tables as a separate baseline.

## Which edge moved?

[probe.py](probe.py) uses a [HarfBuzz buffer](https://harfbuzz.github.io/working-with-harfbuzz-clusters.html) at monotone character cluster level, left to right, Thai language and script. We map a tone back only if all input code points have ordered, distinct cluster indices and the last glyph has a measurable box. All 1,680 passed. The font design has positive y up. We add each glyph’s positioned origin to its extent. For the last mark use

```text
bottom = y_offset + y_bearing + height
twice_center = 2 × (pen_x + x_offset + x_bearing) + width
pixel = floor(bottom × pixels_per_em / units_per_em + 0.5)
```

These quantities include the selected shape. A mark's offset alone is insufficient. Bounds, hinted ink and the pixels after alpha blending answer different questions. See [HarfBuzz shaping](https://harfbuzz.github.io/shaping-and-shape-plans.html) and [OpenType Thai features](https://learn.microsoft.com/en-us/typography/script-development/thai).

We use two deliberate feature changes. In `no_mkmk` disable mark-to-mark. In `no_mark_or_mkmk` disable both mark-to-base and mark-to-mark. Compare the **entire** run with its default. A changed glyph sequence takes precedence over a change to source index, origins or advances. Neither switch changed glyph sequences in these samples. Mark-to-mark alone changed placement in 960 runs, the combination in 1,523. Across vowel contexts all 240 base and tone groups selected more than one tone glyph. The two switches explore different operations from changing the vowel.

[bound.py](bound.py) computes the best possible maximum absolute height error for each group. If two targets are `d` pixels apart, one integer point cannot be closer than `ceil(d / 2)` to both. Either central integer attains that bound. With two groups, take the larger of the two independent errors. In the transfer check use ก, never a target base, to obtain the two placement examples. Reuse that font and tone. See [all errors](calibration.tsv). No bounds here measure reading accuracy.

## What survived a skip?

[reveal.mjs](reveal.mjs) uses a transparent 224 × 144 canvas. The word begins at x = 38. Row baselines are y = 54 and 118. Compare complete coverage arrays at 16 and 32 px per em. The row translation check aligns **all** draws over the 64 px shift and checks empty margins. Count every unequal alpha sample against a full draw. A repeat is the equality control. The programs assert nonempty ink away from all four edges.

Draw individual code points, or [segment](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter) into graphemes and draw each independently. Either way, anchor each next call at the measured advance of the entire preceding prefix. In the third method erase the row and draw the current prefix as one string each time. That last method necessarily sees the whole string at completion. This is a control for the **last** frame. It cannot tell us whether the line jumps during reveal.

## The additional words

The first five Thai strings were specified before counting. Afterward we tried 26 Thai strings drawn from common menu and game vocabulary. We saw discrepancies in the coordinates before adding ten Arabic strings chosen to probe joining. We include every such example. This is a search for counterexamples. There is no random sample of games or words.

[more.py](more.py) compares fully shaped text to isolated graphemes placed at the same prefix advances used in the canvas test. For Arabic, advance each prefix from the right edge. Position the isolated part to its left. Compare glyph IDs in visual order before measuring the largest absolute coordinate shift in either dimension. Run again with `kern` off on both sides. The small splitter covers these test strings only. [joins.mjs](joins.mjs) verifies all recorded boundaries with the platform segmenter.

We repeated the canvas test at a single row per size on a 336 × 96 surface with 32 px from the starting side and baseline 60. For the additional words we kept only the grapheme draw and prefix control. `measure_change` is the sum of separately measured grapheme advances minus the intact width, rounded to **thousandths** of a CSS pixel. The two counters ending in `pixels` compare alpha values at the final frame. Browsers can differ in how they round small positions. Treat joins, total width and visible ink separately. See the [Arabic joining forms](https://www.w3.org/TR/alreq/) and [Thai script notes](https://www.w3.org/TR/thai-lreq/).
