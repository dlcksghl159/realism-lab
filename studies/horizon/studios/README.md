# Can a painted shadow pass across a cheek?

Follow the centre of the ring. The artist wants **light → dark → light → dark** as a small mark passes and the broad shading catches up. A single threshold can only turn the spot dark once. In our combined drawing that shader gets over 98% of the whole patch right and still misses **78.57% of the moving detail**.

![Four light angles across a cheek patch. At 22.5 degrees the ring is dark in the drawing and bright in the single-threshold version. At 31.5 degrees the split encoding still holds it dark.](sweep.svg)

The figure shows four held-out directions from an original 48 × 32 mask, fitted at 256 other directions. A light cell is clear and a plum cell is shadowed. The large jump to 67.5° lets the broad shadow reach the ring. These are binary coverage samples. A person has yet to judge this shading on a moving face.

[How the question arose](questions.md) · [32 archive readings](ranked.md) · [Production accounts](reading.md) · [Test design](method.md) · [All measurements](results.md)

## What the outside search changed

We chose three signals before searching the notebook. Find a detail an artist controls, a change in representation that could erase it, and a counterexample we can measure. A fixed stride through [NDC Replay](ranked.md) found leads on animation, production tools and interfaces. None of the 32 descriptions identified the one-way facial shadow comparison. The focused route did. [Hanbyori's Korean example](https://hanbyori.github.io/ToonShader/) and the [MEANTS shading note](https://meants.dev/blog/ue5-toonlit-substrate-shading-model) give enough detail to isolate a final comparison between a light parameter and a stored value. Our encodings and measurements are independent of the projects in those accounts.

We then compared the [first 1,000 field notes](../../../docs/notebook.json). Of the 117 entries labelled Korean, two credit NDC Replay, `p479` and `p845`. Neither is in the ranked slice. Exact URL comparison against the 47 distinct links in the [rank table and archive introduction](ranked.md) and [case readings](reading.md), including site and profile links, found one match. Different URLs can refer to the same work.

| Outside lead | What already exists | Decision |
| --- | --- | --- |
| An icon that follows a low-resolution sprite | `p648` already uses [Medeiros's example](https://saint11.art/blog/consistency/). [Rooftop Post](../../pixel/) studies rounding and [Frame Check](../../frame/) measures the loss of a small outline. | Keep the existing advice. A moving anchor crossing two resolutions could extend it. |
| Bright particles after a lighting change | `n53` already proposes the same bright and dark background control. | Reuse the control. A different studio reporting the symptom adds context. |
| A retimed animation and its root path | [The walk across two readers](../../moon/ports.md) and [the moving support study](../../docks/gait.md) already test motion after import and sliding feet. | A separately cached server path remains a useful extension. |
| Shadows that change with a character's pose or light | `q281` tests baked highlights on skin, `q288` checks facial layers at oblique views, `p642` moves a light past a sprite, and `p678` follows an accent on a turning form. [The canopy test](../../foliage/) isolates losses in local coverage. | Add a question about the **number of times** a single texel can switch, even at full resolution. |

For the last row, we read 59 candidate records. In the combined `tag`, `en` and optional `keywords` fields, case-insensitive whole-word groups for facial terms found 21 notes, shadow terms 38 and toon, animation-style or SDF terms one. Only `n130` hit both the facial and shadow groups, through mesh face orientation. The SDF match was `p557` on cutout filtering. The [exact expressions](check.py) deliberately admit some irrelevant hits. This review covers the notes and nearby experiments. It cannot rule out another term or a discussion deep in a linked source.

## Count the changes at one point

At texel `(10, 15)`, the drawing at the four angles in the figure is `0101` with 1 meaning dark. Threshold byte 188 gives `0001`. Split byte 200 gives `0111` at those angles. It does return to light later, so even counting which texels have a return can conceal a late release. Three full timing bytes `50, 85, 188` give `0101` here.

Given every held-out answer, even a perfectly placed single advancing threshold at every texel would still make **14,428 wrong decisions** in this drawing. The fitted byte makes 15,206. More precision in that one number cannot recover the missing transitions. The [counting argument and reference geometry](method.md#what-one-threshold-can-do) explain the bound.

## Spend the byte on the right detail

The comparison below uses the dense fit and 510 separate test directions. The first four rows store one byte per texel. Two need an additional small shared table. The final row uses more space to isolate the cost of angular precision.

| Encoding | Broad shape alone, error | Combined patch, error | Moving detail missed | Returns kept out of 282 |
| --- | ---: | ---: | ---: | ---: |
| Threshold | **0.099%** | 1.941% | 78.569% | 0 |
| Eight independent bits | 3.190% | 4.256% | 30.046% | 186 |
| Eleven switch positions | 2.263% | 3.055% | **21.360%** | 246 |
| Split byte | 0.247% | **1.532%** | 27.697% | 192 |
| Three timing bytes | 0.099%* | 0.135% | 0.926% | 280 |

\* For a single change the extra two bytes both encode “never”, giving the same answer as Threshold. The [larger control](results.md#three-threshold-bytes) tests combined and thin drawings.

The choice depends on what a mistake costs. With a broad edge alone the simple threshold wins among the byte fits. Eleven preserves more moving detail in the combined drawing but shifts large regions of the broad edge. Split spends most of its angular precision on texels that only change once. It has the smallest whole-patch error of the four there.

**Make the mark narrower.** Changing its horizontal radius from four texels to one defeats all four dense byte fits. They preserve **zero of 300** returns. A short pulse can occupy less than half of an angular bin. Under equal error costs, keeping that whole bin clear can be cheaper than darkening it. Three timing bytes preserve all 300 with dense keys. Give them only 12 keys and they keep 86, missing 65.319% of the thin detail despite reproducing every supplied key exactly. Check the authoring samples as well as the texture format.

**Try two passes.** A second moving mark leaves 184 texels with more than three changes. Even three precise switches cannot describe those histories. Use a separate moving layer or more states if that motion is important.

## Try it in a game

1. Pin a texel on the source drawing and scrub one direction of the light. Mark every bright-to-dark and dark-to-bright crossing. Confirm that these are intentional by checking neighbouring texels and the artist's drawings.
2. **For a 2D portrait**, step the parameter directly. When a sprite changes pose or facing, verify that the sampled point still belongs to the cheek. Keep an asymmetric fringe on its intended side. Measure both the full drawing and the tiny version used in dialogue.
3. **For a 3D head**, use an orthonormal right and forward basis from the animated head pose. With a unit vector `L` pointing towards the light, take `r = dot(L, right)`, `f = dot(L, forward)`. On the front-right quadrant only, `u = atan2(r, f) / (π/2)`. Test another side explicitly. Near vertical light both components vanish, so define a fallback or author elevation separately. Check UV seams and the pose time before blaming the encoding. [Studio Raming describes both direction and UV controls](https://studioraming.github.io/mingtoon-site/ko/posts/developing-mingtoon/).
4. **At small sizes**, decode each label before combining coverage. In our [two by two reduction](results.md#two-by-two-reduction), averaging Split bytes first flipped 5,264 groups even though all four decoded texels agreed. [A hand example](method.md#why-four-agreeing-texels-can-flip) needs just two labels.
5. Test in the intended renderer with a moving light and camera. Check soft edges, silhouettes, frame-to-frame changes, texture import, storage and shader cost independently. This CPU trial measures binary agreement for one sweep on a fixed patch.

## Reproduce the comparison

Run from the repository root with Python 3.10 or later. The default action is offline, read-only and returns a nonzero status on a mismatch.

```text
python -S studies/horizon/studios/check.py
python -S studies/horizon/studios/check.py --trace 10 15
python -S studies/horizon/studios/check.py --notes
```

The trace prints 45 evenly spaced directions for inspection. The test uses the separate grid in [the method](method.md). The script checks the archive ranks from saved IDs, the note screen, the analytic fixture, encoding invariants, all [result tables](results.md) and the [diagram](sweep.svg). It can print the tables with `--report` or the SVG with `--chart`. The [mask and decoder code](atlas.py) uses only integers. All drawings come from the equations here.
