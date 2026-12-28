# When a guard turns into a cut

During a parry, both hands turn. Holding either blade still changes the contact. We extended [the single swing](../impact/space.md) and asked where we could check the answer independently.

[Plan](crossing-plan.md) · [Portable query](../../skills/realism-lab/scripts/swing.mjs) · [Use it with two rigid poses](../../web/court/contact.js) · [Guide](../../skills/realism-lab/references/impact.md#when-both-shapes-turn)

## What changes?

The two endpoints of each capsule travel on circles plus linear translation. Over a phase interval of width `h`, the largest distance of a rotating endpoint from its chord is bounded by `r × turn² × h² / 8`. Here `r` is its perpendicular distance from the axis. The bound follows by integrating the second derivative or applying the linear interpolation remainder to the projection on a unit direction. Take the larger lever arm on each object. **Add** the two bounds for a relative vector.

For a fixed separating direction, check the gap on it at both times, including both target endpoints. A direction that turns across the interval can reject more empty space. The [earlier construction](../impact/space.md) uses a linearly varying vector with length at most one. Its dot product with a chord is quadratic. Test the two endpoint coefficients and the mixed coefficient against the padded radius. The mixed term now needs the **opposite endpoint in time** on the rotating target too. If separation is unproven, split and search in time order. A finite budget can still end with an uncertain interval.

## The test

| Pairs | Known contacts | Largest query in fixed directions | Largest with the additional direction | 95th percentile, fixed → both |
| --- | ---: | ---: | ---: | ---: |
| 4,096 common pivots | 1,051 | 63 | 46 | 24 → 24 |
| 4,096 independent motions | 2,048 | 180 | 29 | 24 → 23 |

Counts measure sampled poses on the first full query in the original order. They say little about elapsed time. Computing a second bound has its own cost. The maximum changes more than the 95th percentile here.

- **Common pivots.** Both segments start at the same radial distance `r` from a shared axis. Let `z` be their axial offset. Their minimum squared distance is `z² + 4r² sin²(Δ/2)` at relative angle Δ. Both inner endpoints minimize it because increasing a common radius increases the chord and mismatched radii add a nonnegative squared difference. Python solves the angular windows. Node also changes to a frame riding the second hub and calls the original one-rotation path.
- **Independent pivots.** Half the motions overlap by construction at an interior phase. The others have disjoint swept bounding balls. Swap the two actors, then split both paths at the middle and run the two queries separately in each order. A guaranteed interior contact checks existence. Agreement of the splits is weaker than a known first time.

The readers found no wrong classifications or exhausted intervals in either panel at a budget of 192. All common-pivot first-time intervals enclosed the analytic answer to within 10⁻¹⁰ in phase. The largest late endpoint was under 0.000001 of the span. Reversing the actor order at the same contact time moved the corresponding witness points by less than 10⁻⁹ m where normals were defined. A separate exact tangent produced a witness on this build. A near tangent in another scale or precision may remain unresolved.

## Repeat

```sh
node studies/court/crossing.mjs
python -S studies/court/crossing_score.py
```

[Node](crossing.mjs) regenerates the motions and verifies [the rows](crossing.json.gz). [Python](crossing_score.py) checks the angle intervals, known labels, overlap among first-contact brackets and the counts above. Use `--write` on the Node command to rebuild the rows. Each record starts with the analytic inputs or the construction flag and witness phase. Each of the next two groups contains the contact-point discrepancy and the ordered traces with or without the additional bound. Each trace stores its decision, sample count, low phase and high phase. A split trace adds sample counts from both halves.

The web adapter recovers a shortest turn between adjacent quaternions. An extra revolution disappears in that representation. Bound angular travel from animation data before using it. This test checks two rigid segments. It leaves the choice of blade proxy, offsets between animation samples and the guard rule to the game.
