# Which part of the bird should touch the branch?

A foot should stay planted during a head turn. The claws have to open before liftoff. A wing can hit wood on the hidden side. Keeping a point on the perch only tests the first of these.

## Hold the grip through a body motion

The [perch](../../web/reed/perch.mjs) supplies both the cross section of the intact bark and the placement of the toe joints. A point on the centerline of a pad sits one pad radius above the bark with a small allowance for compression. At bind time the nearest vertices in 272 pad rings sat 0.015 to 0.033 mm inside that analytical surface. The hard claw tips and the torso have different roles. We did not try to drive every distance to zero.

The [actor](../../web/reed/actor.mjs) stores the 4,435 lower vertices that start at or below 1.87 mm in the branch's frame, along with the rest of the leg mesh. Each tick maps those targets through the inverse trunk motion. Higher vertices blend back into the moving body. During release the toes first move around and away from the cylindrical support. The leg then follows the trunk, which draws it toward the tail. This authored rig is specific to the perch. A changing surface needs a fresh contact frame.

## Try to break it

[Track](../../web/reed/track.mjs) defines the intended contact intervals independently of the triangle query. [Grip](grip.mjs) builds an acceleration tree for each part, refits it when its vertex buffer changes, refreshes its bounding box and tests it against the branch in the same coordinate system. It uses the full bark, broken twigs and lichen. No material cutout discards a triangle in this test.

| Run | Full | Lower detail |
| --- | ---: | ---: |
| Detail setting | 1 | 0.55 |
| Six body meshes / support triangles | 167,259 / 66,560 | 115,057 / 31,658 |
| Sampling step | 1 ms | 1 ms |
| Poses | 11,200 | 11,200 |
| Poses with planned foot contact | 9,011 | 9,011 |
| Contact missed or extra | 0 | 0 |
| Other part versus branch, poses with a crossing | 0 | 0 |
| Largest movement of any pinned vertex | < 0.000001 mm | < 0.000001 mm |
| Body crossings after restoring a deeper dip | **65** | **0** |

The foot triangles touched during [0, 7.550] and [9.740, 11.200) seconds at full detail. As a sensitivity check we restored only the amplitude of the damped dip just after touchdown, from 1.12 to 2.29 mm. In the full model we found a crossing 11 to 75 ms after touchdown. The lower-detail version missed the problem even at the same pose times. Its shorter, sparser coat changes the surfaces being tested. Check each shipping mesh separately.

A clean run here is a finite set of triangle tests. It can miss between-sample crossings, containment, contacts between body parts, feet losing individual toes, or deformation that stretches the leg too much. The blink membrane is outside the six tested parts. This is a rendering rig. It does not model the forces in a real landing.

```sh
node tests/perch.mjs
node tests/kingfisher.mjs
node studies/reed/grip.mjs 1 1
node studies/reed/grip.mjs 1 0.55
```

[Inspect contact in another game](../../skills/realism-lab/references/contact.md) · [Check other moving pairs](../../skills/realism-lab/references/clearance.md) · [Inspect a wingbeat](cadence.md)
