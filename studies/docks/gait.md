# A shoe that stays on the boat

**Match the stride on a straight walk. Keep the sole relative to its support when turning.** On this rig, speed scaling alone kept even the worst straight contact within 0.01 mm. With changing speed or direction the median slip grew to 18.45 mm. Storing the plant in deck space brought all 496 such contacts below 0.005 mm at the sampled poses. Those small values describe numerical agreement on an ideal rigid plane. They say little about the last pixel of an animated boot.

![One left leg over its first flat stance in the 60 Hz moving weave. The four peak displacements are 41.10, 31.74, 284.41 and less than 0.01 millimetres.](gait.svg)

Ten successive solved poses, 150 ms from first to last. The top row is an orthographic view of hip, knee, ankle and one tread point. The lower row recentres each first contact at the white circle and shows XZ at the same enlarged scale across all four panels. The illustrated world lock holds the foot as the boat leaves it behind. [Redraw this interval](gait_figure.py).

## What to change

1. First verify [the body and its supporting surface](../landing/README.md). A good leg solver can hide incorrect body carry for only a fraction of a stride.
2. During stance, use speed relative to the supporting surface. A 1.6 m/s walk and a 0.3 s stance require about 0.48 m of backward sweep. If speed or facing changes, that estimate can become stale before toe-off.
3. At contact, save the intended sole pose in the support's frame. Each tick, transform it back through the current support and the inverse character pose. Work in metres and use the same time for all transforms. [Foot code](../../examples/harbor/src/foot.gd) blends the constraint out around the toe pivot.
4. Use the sole offset and heel or toe pivot to recover the ankle. Bound the pelvis using both legs, solve each knee, then measure the resulting tread. Watch the exit into swing even if a flat-stance trace looks perfect. Clear stale anchors on a jump or support change. [Rig and two-link solve](../../examples/harbor/src/skipper.gd).

## Matched contact intervals

The [advance plan and sources](https://github.com/dlcksghl159/realism-lab/blob/5b20bda/studies/docks/gait-plan.md) specify six paths, two decks and four rates. The [fixture](gait.gd) drives one root and four instances of the same imported 19-joint skeleton, for 22,464 sampled times across 48 paths. The fixture feeds speed directly with full gait weight. In play, speed and start/stop weight ease in. The pelvis can lower to reach a goal. The root trajectory stays fixed.

The marker lies at the centre of a tread edge shared by two triangles, 112 mm below the ankle at rest. Both endpoints weight the boot bone fully. We recover its world position from the final bone transform and transform back to deck metres. The [mesh test](../../tests/test_gait.py) checks both boots. This is a kinematic measurement before display interpolation.

A flat interval spans 16% to 68% of stance. The metric is the largest XZ distance from the first sample within each uninterrupted interval of at least two samples. Each method has 496 intervals on varying speed, circles and weaves plus two isolated samples. The straight controls have 484 intervals and four isolated samples per method. Quantiles pool intervals within each group. They are correlated samples from one rig.

| Varying or turning | Median mm | p95 mm | Worst mm | Worst absolute plane gap mm | Flat samples reach-limited | Worse than stride |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Fixed 0.65 m sweep | 47.188 | 97.647 | 133.011 | <0.001 | 0 | 464 |
| Speed-scaled stride | 18.448 | 48.477 | 70.543 | <0.001 | 0 | — |
| World anchor | 6.757 | 427.081 | 599.761 | 545.475 | 1,307 | 248 |
| Deck anchor | 0.00049 | 0.00250 | 0.00486 | <0.001 | 0 | 0 |

The world method wins on a stationary floor. Its pooled median obscures a severe failure on the moving deck. It hits reach limits 3,187 times across all phases of the primary paths.

| Constant, straight | Median mm | p95 mm | Worst mm | Worse than stride | Worse by more than 1 mm |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fixed | 44.012 | 56.715 | 56.715 | 484 | 484 |
| Stride | 0.00095 | 0.00450 | 0.00989 | — | — |
| World | 7.875 | 505.919 | 809.089 | 257 | 242 |
| Deck | 0.00012 | 0.00313 | 0.00658 | 124 | 0 |

Of the 124 straight regressions for Deck all are below 0.01 mm. An absolute tolerance matters here. On a production rig, a visible contact may span dozens of tread points and a changing slope.

## Does the knee snap on release?

We compute knee flexion from the measured hip, knee and ankle, then take absolute changes over **every** consecutive sample, including release. The nearest-rank p95 is in degrees per second. Peaks are degrees per tick.

| Hz | Primary p95 stride → deck | Primary peak stride → deck | Straight p95 stride → deck | Straight peak stride → deck |
| ---: | ---: | ---: | ---: | ---: |
| 24 | 407.7 → 397.2 | 24.15 → 24.15 | 511.6 → 472.2 | 24.87 → 24.87 |
| 30 | 431.1 → 418.5 | 21.18 → 21.18 | 487.5 → 460.0 | 21.95 → 21.93 |
| 60 | 463.5 → 446.5 | 12.51 → 12.51 | 511.6 → 473.1 | 12.32 → 12.23 |
| 120 | 482.8 → 461.8 | 7.16 → 7.16 | 528.7 → 487.2 | 6.54 → 6.35 |

Deck clears the stated median, p95, knee rate and 60 Hz peak checks. Keep it for this moving route. Recheck with real acceleration, contacts near a ledge, different proportions, sloped ground and the actual rendered poses. A single flexion angle misses twist and a forward-facing knee can still point in the wrong direction.

## Reproduce

From the repo root, the first three commands use Python 3.10+ with the standard library. The last two optionally make a fresh run with a Godot 4.8 executable.

```sh
python -S studies/docks/gait.py
python -S studies/docks/markers.py
python -S studies/docks/gait_figure.py
python studies/docks/capture.py --godot godot
python -S studies/docks/gait.py --local
```

[Column layout, engine and hashes](gait.json) · [binary32 world poses](gait.f32.gz) · [scoring](gait.py) · [rig](../../examples/harbor/art/Skipper.glb)

The CSV path reconstructs a quaternion from each recorded deck basis and checks all 3,920 intervals and 24 isolated samples through the [installed contact tool](../../skills/realism-lab/scripts/contacts.py). The largest difference in peak drift or absolute height was under 0.0000001 mm. This is an implementation cross-check on the same coordinates. Inspect the exported 60 Hz weave in `.local/docks/example/` after running `markers.py`. Two local engine captures produced the same binary pose history.
