# What survives when the light moves?

**A different source of maps changed the decision.** We kept the same shader model, introduced independent sub-footprint shading and swept a small light across the mirror direction. We measured both how bright a highlight got and how its brightness changed between adjacent steps.

| Candidate vs reference method | Lower error on both outcomes | Median radiance error change | Median step error change |
| --- | ---: | ---: | ---: |
| Four quadrant means vs one mean | 48 / 48 | −22.883% | −22.580% |
| Length adjustment vs one mean | 37 / 48 | −45.737% | −41.347% |
| Four quadrants vs length adjustment | 17 / 48 | +49.243% | +25.489% |

Lower is better. A vote is one material after averaging both axes and both footprint sizes. The four-sample candidate won against the plain mean on 48/48 at 4×4 but only **38/48** at 16×16. [Fabric005](https://ambientcg.com/a/Fabric005) had the largest relative increase in 16×16 radiance error. A change to the denominator, the light path or the material set can change a winner.

**Decision** — try additional shading samples when tiny highlights matter, then vary the footprint and compare to a cheap, tuned alternative. Verify the cost on the actual render path. A comparison of three isolated GPU passes is [available separately](../runtime). Neither study establishes what a player would notice.

## Method

Read the [design record](design.md) for the sampling plan, decision rule and limits. It was written before running this cohort, with no external registration. All 48 [ambientCG](https://ambientcg.com/) map pairs were available. No replacement or coefficient fit was needed. Each material was tested at a 45° view and 49 light positions, from −65° to −25°, along both tangent axes. The reference shades **every** texel using the [same dielectric model](../filter#how-the-comparison-works) and then averages. Four samples shade four sub-block means independently before averaging. The other candidates shade one mean.

For prediction `P` and per-texel reference average `R` at position `t`, let `e(t) = P(t) − R(t)`.

- `value` averages `abs(e(t))` over footprints and then over 49 positions.
- `difference` averages `abs(e(t) − e(t−1))` over footprints and then over 48 steps. This retains the sign of the two brightness changes before subtraction.
- `max_frame` and `max_step` keep the largest spatial mean seen during that arc. [576 measurement rows](snapshot/measurements.csv) retain one summary per material, axis, footprint and method.
- [Aggregates](snapshot/summary.json) include the ratio of pooled mean errors, the median per-material change, losses and ties. Treat ratios near zero baseline with caution. The sweep is over illumination angles. It has no real-time sampling, history, motion vectors, display mapping or human observer.

The cohorts and angular grids in this and the [64-material experiment](../filter) differ. The reversal for the length heuristic cannot be attributed to the asset provider alone.

## Replay

```sh
python studies/sweep/analyze.py
```

A new run uses NumPy and Pillow with approximately 309 MiB of [pinned CC0 archives](inputs.json). The downloader checks the archive and both member hashes and reads only the two named maps. It does not unpack the archive to disk.

```sh
python studies/sweep/fetch.py --download
python studies/sweep/run.py
python studies/sweep/analyze.py --live-cache
```

Use `--resume` on `run.py` only if no inputs or computation changed. See `.local/ambient` for outputs.
