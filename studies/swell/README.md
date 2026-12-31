# The ripples turn when the camera moves

[Play both cameras](https://dlcksghl159.github.io/realism-lab/current/#en) · [Change the wave itself](https://dlcksghl159.github.io/realism-lab/current/#en/cross) · [Controls, equations and offline page](../../web/current/)

A boat runs right. From its deck, the little waves seem to come back at you while the big crests run ahead. **Would you turn the ripples around?** First replay the same stretch from shore.

![Signed motion versus camera speed. Both wave components go right. At seven metres per second the fine detail scores minus 0.18 and the broad crests plus 0.50.](view.svg)

Give the water two rightward waves. The short one travels at about 5 m/s, the long one at 14.14 m/s. A camera moving at 7 m/s overtakes only the short one. It can produce the same pair of signs as a stationary camera watching two waves move apart.

The lines show the motion of the **combined height field** after two different amounts of smoothing. The fine line crosses zero at 5.94 m/s because the longer wave still contributes. This score uses the spatial slope and rate of change along a strip of water. It describes a cue in the geometry before any reflections or foam. Whether a player notices it is a separate question.

## A check for a game

1. Save a few seconds on a straight stretch. Keep the same waves, phases, timestamps and heading. Inspect height alone with a stationary orthographic camera. Then track the boat at its usual speed.
2. Compare the full detail with a softened version at **each** speed. If only the tracking view reverses, check how fast the camera crosses the surface. If the reversal survives at rest, inspect which wavelengths carry which directions.
3. Repeat at twice the time and space sampling density. Our [first attempt](grid.md) got the signs right and still failed its error bound. Keep a time strip through the same point. A feature advancing over half a wavelength per sample can give a misleading direction.
4. Put back the actual projection, displacement, normal maps and lighting one at a time. If the sparkle changes direction while height stays put, inspect its own sampling and reflection. Check a [fixed post](../ripples/) separately.

The [installed helper](../../skills/realism-lab/scripts/encounter.mjs) predicts the average cue for linear waves with independent phases. It accepts a camera velocity in world XZ and the axis along which you read the strip. Use metres and seconds. Positive means motion along the axis.

```js
import { encounter } from './scripts/encounter.mjs'

const water = [
  { length: 128, amplitude: 1 },
  { length: 16, amplitude: 0.5 }
]
for (const sigma of [2, 12]) {
  const view = encounter(water, { sigma, velocity: [7, 0] })
  console.log(view.fixed, view.moving, view.zeroSpeed)
}
```

The helper assumes an isotropic Gaussian with standard deviation `sigma` metres. `zeroSpeed` is the tracking speed **along that axis** that would balance the cue. It can be negative. Use `spacing` in metres and `step` in seconds to predict a central difference reading in `sampled`. A risk flag reports a component at or beyond a sampling limit. Very weak components can trigger it. Measure the filtered signal strength too.

## Would two headings help?

We tried this question with wave measurements from two oceans. We used each frequency’s observed direction statistics, then tried replacing them with one average or two averages split at 0.125 Hz. This lets us count how often those shortcuts keep both directions at rest. We separately moved the camera across the full model.

| 2023 source | Clear pairs at rest | Errors with one group | Errors with two | Opposite signs restored exactly |
| --- | ---: | ---: | ---: | ---: |
| [South Hatteras](atlantic.md) | 1,159 | 167 | 132 | 36 of 120 |
| [West Oregon](pacific.md) | 893 | 67 | 46 | 22 of 47 |

Two groups reduced the error rate by 3.02 and 2.35 percentage points. They also broke seven and six pairs that had worked before. **Neither restored half the reversals**, the minimum in our [plan](before.md#decide-what-to-change). Keep the split as a control. These results give little reason to choose it whenever a surface feels wrong. Other splits and more detailed spectra remain open.

| Speed from 0 to 7 m/s | Clear at both speeds | New reversals | Lost | Retained | Neither |
| --- | ---: | ---: | ---: | ---: | ---: |
| Atlantic | 824 | 20 | 97 | 2 | 705 |
| Pacific | 572 | 42 | 13 | 13 | 504 |

Camera travel alone introduced reversals on 19 Atlantic dates and 39 Pacific dates. Both spanned nine months. This cleared our rule for a stationary replay. The balance of gains and losses changed coasts. Use both views before making an edit.

The count depends on the test. Moving the blur widths closer, to 3 and 9 m, reduced the new reversals to three and thirteen. Raising only the required strength from 0.10 to 0.20 left one per site and too few clear Pacific pairs to apply the rule. This is a diagnostic for the chosen conditions.

## How much evidence is here?

We used one near-noon UTC observation and four screen directions per date. Those four views share a sea. Each site had 1,460 scheduled pairs. In Oregon, 99 dates gave no eligible time. We kept all 396 corresponding pairs unknown. Counting none or all as reversals gives a range of 47 to 443 at rest. Comparing coastal prevalence from these totals would be misleading.

The buoys measured wave spectra. We supplied the game surface. [NOAA/NDBC](https://www.ndbc.noaa.gov/faq/measdes.shtml) reports where waves come from. We converted directions and archival units, used linear deep-water dispersion, and kept the first and second projected moments. Many different seas can share those numbers. This game exercise cannot predict conditions at sea.

## Reproduce the result

We [published the question](https://github.com/dlcksghl159/realism-lab/commit/3a880a0030fa66ab65fb86211b609ad7bd945019), [recorded a numerical failure](https://github.com/dlcksghl159/realism-lab/commit/7a139870ce33a2ff6f7addb0d01c50a5e1076dbf) and [froze the Atlantic calculation](https://github.com/dlcksghl159/realism-lab/commit/5eed6c67fe1941e371323eee354337386a13fa21) before opening the Pacific tables.

Run these commands from the repository root with Python 3.10+ and Node. No packages or connection are needed.

```sh
python -X utf8 -B -S studies/swell/both.py
python -X utf8 -B -S studies/swell/chart.py
node studies/swell/encounter.mjs
```

[Source search](search.md) · [Atlantic inputs](41002-sources.tsv) · [Pacific inputs](46002-sources.tsv) · [Checks in vector coordinates](vectors.py) · [Signal math](signal_math.py)

The observations come from NOAA/NDBC. The extractions, analysis, game example and conclusions are ours. No endorsement is implied.
