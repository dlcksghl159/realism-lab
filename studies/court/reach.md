# A reach fix that changed the cut

A sword stayed in its owner's glove. The tip still missed its intended position by **67.9 mm**. The hand and the whole blade had moved together to keep the elbow connected.

The first twenty targets included five unreachable poses. We changed only those five, moving three sword grips, one free wrist and the height of a salute. Then we tested the 190 possible pose pairs. [Plan and model references](reach-plan.md)

| Pose set and method | Pairs needing an arm correction | Interior poses needing one | Largest arm correction inside a transition | Tip moves over 30 mm |
| --- | ---: | ---: | ---: | ---: |
| First targets, blend the grip | 47 | 534 | 64.993 mm | 243 |
| Adjusted targets, blend the grip | 1 | 1 | 1.222 mm | 0 |
| Adjusted targets, blend the wrist offset from the shoulder | 1 | 2 | 2.387 mm | 3,172 |

Each row includes 11,970 interior samples. The last column compares the resulting tip with that row's intended grip path. Both adjusted rows share the same intended path. These are deliberately broad combinations. Many never occur in play.

## The remaining failure

Blend from the end of the horizontal cut, `through`, to the high windup, `gather`. Both hands reach at either end. Around phase 0.45, the **free hand gets too close** to its shoulder. Two links of 307 mm and 263 mm can fold to 44 mm, with a 0.1 mm reserve in this solver. Inspect the inside of the reach interval as carefully as the outside.

Interpolating the wrist offset in common axes preserves the maximum reach of feasible endpoints. The line between two points inside a ball stays inside that ball. The same line can cut through the inner hole.

## Why keep the grip path?

Changing to wrist offsets moved the blade tip **99.214 mm** halfway between `overhead` and `down` even though both methods could reach the poses. Orientation was the same. The difference came from when we applied the rotation of the torso and the offset from the grip to the wrist. A hand that follows its own plausible path can take the weapon out of its target.

We kept the adjusted grip keys. The troublesome free hand must travel around the torso or recover through another pose. We check the final game path separately. This test only measures reach. It cannot tell us whether the elbow clears the body, a cuff pokes through a sleeve or the contact is readable from the game camera.

## Repeat

```sh
node studies/court/reach.mjs
python -S studies/court/reach_score.py
```

[The live solver](../../web/court/rig.js) uses two-link geometry and a pole direction. [The Node test](reach.mjs) checks solved lengths and measures actual blade displacement. [An independent calculation](reach_score.py) expands the shoulder rotations and checks radial limits without invoking the solver. Both check [the recorded results](reach.json). Use `--write` on the Node command to regenerate them.

[First targets](rough.json) and [adjusted targets](adjusted.json) are frozen. The runtime can tune different poses without rewriting this experiment. The last three arrays in the results contain two key names, four counts of interior misses (weapon arm, free arm, right leg, left leg), four peak interior errors in mm, counts for either arm and any limb, maximum tip shift in mm including endpoints, its first phase index out of 64, and the interior count over 30 mm. A miss requires more than 10 nm of correction. Values are rounded to 0.001 mm for comparison, independent of the runtime asset precision.
