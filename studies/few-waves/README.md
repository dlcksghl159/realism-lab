# Where did the motion go between levels of detail?

A boat moves southeast. At three levels of detail the cheap sea agrees almost perfectly with the expensive one. Scrub between them and the motion cue weakens, then strengthens. A test at just those three distances would miss both changes.

![Continuous score curves for 156 and 21 waves. They meet at width 0, 4 and 12 m. At 2 m the scores differ by 0.152.](levels.svg)

This is a **displacement check** for a game. We model distance by a world-space filter width. Here the horizontal direction on screen bears 207.2° and the camera travels at 9 m/s. The drawing uses the worst sampled camera move on 11 May 2024, chosen after scoring the eastern Caribbean. The score stays negative. Even a test for the direction alone would miss this change. [Draw the curve](levels.mjs)

## How to catch it

1. Take one crossing with a clear reference such as a wake or fixed marker. Keep the boat, projection, phase clock and path the same. Save the height pass before shading. A [stationary replay](../swell/) separates travel across the pattern from motion of the waves.
2. Try the actual filter widths in your game. Then try at least one width **between every pair used in tuning**. For each comparison record height variation, slope and the average motion along the view. Include a diagonal run. If the input is linear waves, [encounter.mjs](../../skills/realism-lab/scripts/encounter.mjs) can check the signed score.
3. Watch for a repeated swell where the full version feels irregular. Compare delayed height correlation at a fixed point. Then play the actual phases back alongside a floating prop. Neither average motion nor average height pins a wave under its hull.
4. Restore perspective, light, foam and reflection. Compare the moving specular highlights separately. An equal wave count only controls one part of the rendering cost.

## The comparison

We used two 2024 buoy records to make game inputs with 128 to 180 independent linear waves on eligible dates. We tried keeping the highest waves, those with greatest slope variance, an iterative fit and a [positive subset](thin.mjs) that preserves seven sums at each fitted filter width. We repeated the last calculation in reverse order. Each method had the same component cap in a comparison.

A 14-component budget fits the sums at widths 0 and 12 m. A 21-component budget also fits 4 m. These are choices for this exercise. We tested the other four widths, 2, 3, 6 and 9 m. A day passes when the motion error bound for travel up to 9 m/s stays within 0.10 and the relative height error stays within 5% at all four. These tolerances have no claim to be human detection thresholds.

| Sample | Eligible dates | Height alone at 14 | Both at 14 | Both at 21 | Both at 21 in reverse order |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Near Hawaii](hawaii.md) | 366 / 366 | 366 | 61 | 360 | 358 |
| [Eastern Caribbean](caribbean.md) | 183 / 366 | 183 | 24 | 162 | 160 |

**Neither budget met our two-site rule.** The larger one fell three dates short of the 90% requirement in the Caribbean. The second half of that year lacks usable measurements there. Treating every unknown day as a pass or as a failure gives 162 to 345 successes out of 366. We have no basis to fill those gaps.

At 21 the proposed fit beat the two simple rankings on the motion bound on every eligible day. Its 95th percentile beat the iterative fit at both sites. It produced no strong sign reversals in the tested moves. Still, on 298 Hawaii and 156 Caribbean dates at least one clear reference sign fell into the weak range. The threshold between strong and weak moves the count. Keeping the highest waves also gave smaller median errors in delayed height correlation at both sites. The alternatives protect different features of a sea.

## Why seven numbers?

For each blur keep height variance, a normalizing sum, two components of signed travel and the three distinct entries of a symmetric slope matrix. The camera can travel in any direction. The [formula](before.md#what-to-preserve) combines those seven numbers with its velocity and a chosen screen axis. Preserving them preserves that average cue, even when the fit uses very few components.

When the support has more waves than features, their feature columns must be linearly dependent. Shift energy along that dependence until a component reaches zero. Repeat. This is a numerical use of [positive quadrature](search.md#from-many-components-to-a-few). At a new blur the columns change. No such exact match follows. [One measured direction](implementation.md#a-missed-direction) also shows why testing four axes can miss an impossible input.

## Reproduce

We published the [plan](https://github.com/dlcksghl159/realism-lab/commit/d1a071a1d7ad00bd23294cebf360f5254552aca5), [implementation](https://github.com/dlcksghl159/realism-lab/commit/4ed01388a5ad63f736aed5e85b28ffcd07d75b3c), [first results](https://github.com/dlcksghl159/realism-lab/commit/f4bdadedaec2015f09d96408d20b496571bf1a3a) and [second results](https://github.com/dlcksghl159/realism-lab/commit/a2a44ff98120e759aa134c8004d58375c2455b88) in that order. [Search notes](search.md) explain which prior studies shaped the choice.

Run from the repository root with Python 3.10+ and Node 22.17.0. The Python check audits selection and scoring against saved numbers. The JS commands recompute the wave fits and chart. Both work offline.

```sh
python -X utf8 -B -S studies/few-waves/check.py
node studies/few-waves/proof.mjs
node studies/few-waves/replay.mjs 51001
node studies/few-waves/replay.mjs 42059
node studies/few-waves/levels.mjs
```

To compare the annual source tables as well, run `python -X utf8 -B -S studies/few-waves/sample.py 51001 --fetch` and repeat with `42059`. That optional step downloads missing inputs to a private cache. Historical files can change.

Measurements from [NOAA/NDBC](https://www.ndbc.noaa.gov/faq/measdes.shtml). The wave realizations and calculations are ours. No endorsement is implied. This is unsuitable for marine prediction.
