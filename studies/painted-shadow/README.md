# Violet on the night tram

**Let the courier take on the street colors. Keep violet only where the two shadows meet.** The fold in the parcel blocks one light. A passing post blocks the other. Both versions below match the first three paper swatches.

![Two views of an illustrated heron carrying mail. The same patch on the envelope is slate under two lights and violet under the painted rule. The swatches show all four lighting states.](crossing.png)

## What came from the team?

**B07.** In [4Gamer’s interview with the Neverness to Everness team](https://www.4gamer.net/games/817/G081722/20261127029/), search for カラーランプ. The developers describe color ramps for different lighting conditions, including a shadow on an already unlit surface. They control contributions from local and indirect light to fit the city while keeping the character art.

**Our inference.** Ask for the intended color of the overlap before adjusting the whole figure. Then watch the first and last slivers of that color during a crossing.

**Our test.** We drew the courier and chose all four swatches. The interview gives no such scene, formula or measurements.

## Which version would you keep?

The camera stays with the courier as the light changes. The top row keeps the daylight palette, including violet. The middle uses two diffuse lights and ambient. The bottom follows the city and paints the overlap violet.

![Six positions along the route at one-third size. The top row stays warm. The middle loses violet. The bottom introduces it as the shadows meet, then clears it.](ride.png)

Against the bottom row, ordinary lighting wins over the whole figure and even over the unprinted paper. Yet it loses the one color the artist reserved. The overlap occupies **1.0046%** of the silhouette across 41 positions.

| Mean absolute linear RGB difference | Figure | Paper | Overlap only |
| --- | ---: | ---: | ---: |
| Hold the palette | 0.038299 | 0.120010 | 0 |
| Two lights and ambient | 0.002896 | 0.017369 | 0.288270 |

The last column counts only the paper samples in both shadows. In the ordinary model, `both = fold + post − clear` in linear light. Matching the first three fixes the fourth at slate. To preserve the violet, change the overlap response alone.

## A filter can paint a false seam

Track one pixel on the right edge of the fold. At **t = 0** the shadows cover opposite halves. At **t = 36** they cover the same half. Each mask averages to ½ in both views. Multiplying those averages gives ¼ twice.

![Enlarged paper samples. Filtering each mask first gives the same color at both positions. Averaging the actual overlap gives zero violet on contact and half violet at alignment.](edges.png)

**Choose the swatch at each sample, then filter the colors.** If shading happens later, keep the fraction covered by both shadows. On unprinted paper let `a` and `b` be the fold and post fractions and `q` their actual overlap. Mix clear, fold, post and violet with weights `1−a−b+q`, `a−q`, `b−q` and `q`. Keep ink and background samples separate.

The wrong order invents a quarter pixel of violet at first contact. At alignment it cuts the band from 36 to 35.5 pixels at full size and from 12 to 11.5 at one-third size. Shift both shadows half a full-size pixel and the error vanishes at full size. At one-third size a pixel can still be off by 2/9.

## Repeat offline

Run `python -B -S studies/painted-shadow/check.py` from the repository root. Rebuild with `python -B studies/painted-shadow/build.py` using NumPy and Pillow. Local caption fonts can vary.

[The drawing](ink.py) uses 4 × 4 samples per full-size pixel. [The post](light.py) moves left by three full-size pixels per step. Its displacement t runs from −24 to 96. The lights change outside the crossing and hold steady from 0 to 72. The checker reads the PNGs, tests an unprinted line at y = 271.5 and compares linear colors before sRGB encoding. Errors within a channel never change sign for either edit, so area averaging preserves the whole-figure score when normalized by covered area. These are tests of the chosen colors. No player judgments were collected.
