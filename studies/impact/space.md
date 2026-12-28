# A grazing blow in three dimensions

[Planar swing](arc.md) · [Moving protocol](space-plan.md) · [Second seed and direction change](follow-plan.md) · [Precision protocol](digits-plan.md) · [Results](space.json)

On the first panel we got every verdict right. One of those verdicts still came with a warning. Row 1,597 had spent the entire budget of 96 pose evaluations. We knew the shapes overlapped but could not narrow down when they first met to the requested tolerance.

At phase 0.392195, both closest points were inside the lengths of the rods. The surfaces were about 0.0001 mm apart. The contact was so shallow that the rods could keep turning with hardly any change to the gap.

## What the solver is allowed to assume

During one active span, the pivot translates linearly. The blade rotates through a signed angle about a fixed axis. Its endpoints are offsets from the pivot. Each end of the target capsule has the same linear displacement. Fit short spans to the actual animation and measure the fit between samples. A pivot that accelerates, a second independent rotation or a curved path needs another bound.

The [JavaScript module](../../skills/realism-lab/scripts/swing.mjs) subtracts target translation so the target is stationary. At a sampled time, find the closest pair on the two axis segments. The difference between their distance and the sum of radii gives a signed gap. For exclusion, try the direction from target to blade at one of the endpoints or the middle of the time interval.

Each spinning endpoint has a bounded second derivative. In normalized phase its magnitude is at most the length perpendicular to the rotation axis times the squared total angle in radians. Multiply this by the squared subinterval width and divide by eight. That bounds how far an endpoint can deviate from the chord that joins its sampled positions. A convex combination covers the interior of the rod.

Project the two chords and the target on a fixed direction. If the smallest projected gap exceeds both radii together plus the error allowance, there is no need to test that interval again. Otherwise split, visit the earlier half first and require a sampled overlap before calling a hit. Keep the earliest unresolved lower bound if the budget runs out.

## Let the direction turn

Take unit directions `n0` and `n1` at the two ends. Interpolate them linearly. The intermediate length cannot exceed one in real arithmetic. For each blade-end and target-end pair let `x0` and `x1` be the relative endpoint positions. Project the relative chord onto that varying direction. The projected distance is a quadratic with three Bernstein coefficients.

```text
n0 · x0
(n0 · x1 + n1 · x0) / 2
n1 · x1
```

A quadratic in this basis is a convex combination of the three coefficients over the interval. If every coefficient for every endpoint pair clears the same threshold, discard the interval. If the direction almost cancels, this test may prove nothing. Retain the previous tests. This is a model-specific exclusion rule. Rounding, inaccurate collider shapes and motion outside the model remain possible failure modes.

## Did the extra test pay for itself?

Two 240 ms panels each contain 4,096 moving pairs. The primary reference is [a scalar gap search](swing_cases.py) with a relative speed bound. It applies a quaternion to both endpoints. The [second implementation](moving.mjs) uses a fixed axis and trigonometric decomposition. A [direct test](../../tests/swing.mjs) adds reversal, tangency, shared drift, rigid transforms, active boundaries and exhaustion.

| Quantity | First seed | Fresh seed |
| --- | ---: | ---: |
| Confirmed contacts | 2,836 | 2,849 |
| Already touching at the start | 1,251 | 1,228 |
| Whole-pose misses at 60 Hz | 29 | 45 |
| Maximum poses before → after | 96 → 31 | 96 → 27 |
| Fewer evaluations with the new test | 149 | 161 |
| More evaluations | 0 | 0 |
| Changed hit or miss verdicts | 0 | 0 |

The difficult hit now takes **22** poses. Keeping the old rule and allowing 128 poses took 101. In eight alternating blocks of three passes over both panels, the median cost per pair went from 4.154 to 4.142 µs in Node 22 on this machine. Four blocks went each way in ordering. Treat this as a reduction in worst work with a similar observed median. [Raw clocks](cost.json) exclude object preparation.

**A reference failure.** On fresh row 320, the independent reference stopped at a gap of about 10⁻¹¹ m. The [original row](fresh-truth.json.gz) remains marked uncertain. All intervals before its lower bound had been excluded. A subsequent check 0.00000005 of a span after that bound found an overlap of about 35 nm. This brackets the first contact within the intended reference tolerance. We include that extra witness in the results and log it separately in [the scorer](space_score.py). The 60 Hz samples cycle through four phases across groups of four cases. These are mechanical tests, with deliberately frequent contacts.

## A second reader in Godot

Godot [Vector3](https://docs.godotengine.org/en/stable/classes/class_vector3.html) uses single precision in the stock build. Compare a [native implementation](native.gd) using [closest points between segments](https://docs.godotengine.org/en/stable/classes/class_geometry3d.html) with the [portable GDScript query](../../skills/realism-lab/scripts/swing.gd) using double-precision scalars internally. Test the latter with both numeric arrays and native vectors.

| Input and implementation | Wrong verdict | Wider than requested | Brackets disjoint from matched reference | Worst absolute timing error | Median µs per prepared pair |
| --- | ---: | ---: | ---: | ---: | ---: |
| Native vectors and native geometry | 0 | 1,274 | 1 | 0.105 ms, approximately | 26.46 |
| Native vectors and scalar math | 0 | 0 | 0 | 0.00182 ms | 99.44 |
| Original coordinates and scalar math | 0 | 0 | 0 | 0.00182 ms | 98.13 |

The first two rows use a reference computed from the [same rounded inputs](digits.py). Both panels together have 8,192 rows. The 0.05 ms target was chosen for the study. The internal query tolerance was stricter at 0.0024 ms. The worst native case used all 96 evaluations on the fresh panel. Quantizing just the inputs shifted reference entry by at most 0.00046 ms. Comparing the scalar math fed native vectors with the **original** coordinates instead of matched coordinates produced six disjoint brackets. Inputs matter even when all hit decisions agree.

The [clock](expense.gd) cycles through all six orders after warmup. It excludes setup, file reads and rendering. [Times](expense.json) are specific to these inputs and the stock Godot 4.8 executable. The two language implementations have different harnesses. For a list of moving opponents [measure the attack including setup](crowd.md).
