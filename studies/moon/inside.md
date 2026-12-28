# The knee that passed the floor test

Bring the feet in to improve reach. The [ankle measurements](slide.md#put-the-beetle-back-in) get better. The machine can still put a shin through its own face. Contact against the world, contact between moving parts and response to input need independent checks.

[Test the delivered character](ports.md) · [Check a moving mesh](../../skills/realism-lab/references/clearance.md) · [Build the walk](../../skills/realism-lab/references/stride.md) · [Export and replay](keys.md)

## Make the checker see a known defect

We moved the original surfaces through a second collision implementation. It reads the glTF with Three.js and uses a [triangle hierarchy](surface.mjs) for each rigid piece. Of 240 pairs, two must stay connected and the other 238 should clear. This covers the legs against each other, the front feelers, the lower links against the body, both wing covers, the hands and the gear train. The planned list excludes adjacent joints, hip mounts and contact between individual gear teeth.

On the original one-second clips we counted samples where **a leg touched a cover**. The low, medium and high results were 180, 184 and 185 out of 241 on Sweep and zero on Ease. They match the [Blender check](fit.md#3-make-the-exported-animation-fail-on-purpose) on this measure. Defects in the earlier Sweep model also include a body overlap, so counting any bad pair gives 241 in all three cases.

Now take the fitted shell. Change **only the foot placement** between two live eased openings with the same moving clock. The original stance cleared at every sample. The compact stance crossed a rear leg at 15, 15 and 17 instants respectively. Closing is the same cover and leg path in reverse here. The clock angles follow the supplied time. No history is stored by the pose function.

## The moving rig

With the compact stance in the [export turn](bake-plan.md), all three detail levels had 11 affected poses out of 769. The front shin hit the body, and some of the same poses also involved a feeler. Even a perfect match to this motion would faithfully reproduce those crossings.

| Room walk at high detail | Paths with contact / 12 | Poses with contact / 15,852 | Shin or shoe against body | Leg against feeler | Different legs |
| --- | ---: | ---: | ---: | ---: | ---: |
| Compact, 15 swings/s | 10 | 145 | 123 | 49 | 28 |
| Original, 20 swings/s | 5 | 18 | 18 | 0 | 0 |

Seeds 985–996, physics ticks and half ticks. Columns on the right count poses for each family, so they can overlap. Motion between those samples remains untested. In seed 988, on the last part of a sharp turn, the right front ankle moved inboard of its hip relative to the body. The knee went around the eye.

[Question and pairs](self-plan.md) · [Replay](self.mjs) · [Hits by pose](self-runs.json.gz) · [Per-pair intervals](self.json) · [Scorer](self_score.py)

## Change the feet without changing the input

Keep the original open stance. Move only the front pair outwards in local X. Try three shifts and three swing durations. Every setting sees the same root trajectory. The first column of results includes the export route and the twelve earlier room paths. The second uses 24 additional room paths. The high-detail mesh is sampled on ticks and half ticks. The wall screen now includes half ticks too.

| Swings/s | Shift per front foot | Defective routes / 13 | Defective routes / 24 | What went wrong |
| ---: | ---: | ---: | ---: | --- |
| 20 | 0 mm | 5 | 6 | 38 affected poses across both groups |
| **20** | **2 mm** | **0** | **0** | No observed defect |
| 20 | 4 mm | 1 | 3 | Reach limit and a shoe through a wall |
| 24 | 0, 2 or 4 mm | 0 each | 1 each | Same wall crossing on seed 1017 |
| 30 | 0, 2 or 4 mm | 0 each | 0 each | No failure over tolerance |

All three openings cleared. At 30 swings/s the deepest observed shoe intrusion was 0.038 mm, below the 0.1 mm threshold. At 24 it reached 0.152 mm in the new batch. Simply increasing cadence did not make every sample safer.

We chose 20 swings/s with a 2 mm shift. Across 48,325 moving poses this setting had no observed hits, stance clamps, failed shoe corrections or failed moves. Peak speeds were 49.60 cm/s at the knee in body space and 109.11 cm/s for the swinging ankle in support space. This choice uses all 37 routes. The later 24 are new inputs from the same generator, so repeat the test on the **actual level**.

For the walk, the case and lift stay fixed in the body frame. Clock angles depend only on elapsed time. We reused the results for those pairs and checked the moving leg pairs each time. The previous twelve baseline paths matched the uncached run including pair identities and times. The controller path was identical for all nine settings per seed.

[Plan](fore-plan.md) · [Game controller](../../web/moon/walker.js) · [Replay](fore.mjs) · [Hits and measurements](fore-runs.json.gz) · [Full splits](fore.json) · [Scoring](fore_score.py)

**Limits.** This is a finite surface test. It can miss containment, crossings between samples and a wall passing through a triangle with no tested shoe hull vertex inside. Penetration depth and visible screen area of a self-contact are separate questions. The moving case has no dynamic tilt, feelers are still and we did not check struts against every wall. The earlier compact walks remain useful failure fixtures.
