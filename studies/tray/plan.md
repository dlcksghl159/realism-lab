# The last tooth · plan before measurement

A tea tray opens beneath three cups. On the same cue as the cup painted with a moon, half the patterned front rail falls away, rolls and breaks a second time. The cups are empty. The left part of the rail stays on the frame. The time control can stop the scene anywhere.

This tests [E1](../origins/explainers.md#e1--what-holds-the-grain-on-a-broken-piece) and [S3](../origins/screen.md#s3--which-support-goes-first), the [second pairing](../origins/README.md#put-two-decisions-in-the-same-shot). We replace the tilted stack with three separate, level openings. A tilted stack could begin to tip or slide before its last contact disappeared. Here each remaining bank of teeth can carry its cup on its own. The moving rail is decorative. The forked tray carries the load.

## Before trying a fix

- In [Ian Hunter’s account of a miniature shoot](https://www.fxguide.com/fxpodcasts/inception/), release timing was rehearsed and adjusted. A [University of Toronto laboratory note](https://faraday.physics.utoronto.ca/IYearLab/Intros/FreeFall/FreeFall.html) explains why a switch command can be a poor clock for departure. Measure the geometry independently of both the animation event and the first obvious movement.
- [SideFX documents a topology requirement](https://www.sidefx.com/docs/houdini/nodes/sop/rest.html) for a reference mesh. A second cut creates points that the old mesh never had. Test their source coordinates directly.
- [Honma’s workshop and museum](https://www.yoseki-museum.com/about/yosegizaiku-qu/) describe both a thin decorative facing and objects made from the patterned stock itself. Give two rails the same outer pattern. The correct treatment of the cut depends on their construction.
- The [miniature](../../skills/realism-lab/references/miniatures.md), [release](../../skills/realism-lab/references/release.md) and [asset](../../skills/realism-lab/references/build.md) guides already ask for credible supports, motion at departure and detached interiors. Our test concerns the last of multiple contacts and the history of a surface created after departure.

## Three cups and a clock

Use millimetres and milliseconds. Positive y points down. Contact starts at y = 0. The Sun, Flower and Moon stand at x = −96, 0 and 96. Each has a solid 52 × 52 × 14 base centered at z = 0. Keep the cup within its footprint. Each support bank is a set of four 5 mm thick teeth, mirrored about both x and z through the cup center. Within a bank use x intervals 15–22 mm from center for the outer teeth or 4–11 mm for the inner teeth.

Both ends retract. The inner edge of each tooth is at absolute z = q + min(t,100)/4. The outer end is beyond the base. At equality with the edge of the base the overlap area is zero. Contact needs positive area. At rest the vertical line through the load is inside the convex hull of either bank’s patches. Neglect friction and lateral forces. Deliberately stay within the case where the symmetrical contacts supply a sufficient reaction until clearance. With one off-center ledge, a remaining contact alone would be inconclusive.

| Tray | Outer q, Sun to Moon | Inner q, Sun to Moon |
| --- | --- | --- |
| Parallel teeth | 6, 11, 16 | 6, 11, 16 |
| Longer catch | 6, 11, 16 | 6, 11, 3.5 |
| One bar | 11, 11, 11 | 11, 11, 11 |

Keep these alternatives, including the failed runs.

1. Cue the cups in the original front view’s left-to-right order at 40, 60 and 80 ms. Keep these assignments in the rear view.
2. Cue all three at 60 ms. A single brittle release may warrant this.
3. Use the first bank to clear each base.
4. Wait for the last bank to clear each base.

Every release uses the same vertical flight at the same age. For age s ≥ 0, use d = 49 s² / 10000 mm, from rest with [gravity alone](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/motion-of-free-falling-object/). Keep the cup upright. Stop before landing. Derive the first empty footprint from the tooth edges. Independently intersect each moving base with the live teeth. Count the duration of positive-volume overlap and the duration of a stationary unsupported base. Sum cup-milliseconds separately, keep the worst vertical error and check the first cup by identity. Check short intervals against presentation at 24, 30 and 60 Hz with shifted phases. An empty sampled count cannot eliminate a geometric conflict.

## Two breaks in one rail

Center the rail section on y = 12, z = 80. Original stock coordinates run from −144 to 144 along x, −16 to 16 down y and −8 to 8 across z. At the Moon cue break at x = 0. The right half moves outward by 0.15 s and down by d(s). Roll its cross-section about x with cosine (1 − u²)/(1 + u²) and sine 2u/(1 + u²), where u = s/80. This authored turn gives exact rational poses. It makes no prediction about fracture torque.

At s = 80 split again at original x = 72. Keep both children’s roll and downward motion. Add −0.10(s − 80) to the inner child’s x offset and +0.10(s − 80) to the tip’s. This preserves the midpoint of the two equal lengths. Leave the first piece’s neighbor attached throughout.

For an invented laminated pattern classify the phase

```
(4 y + 2 |(x mod 48) − 24| + z + 1/3) mod 64
```

into distinct colors starting at 0, 17, 20, 30, 40 and 44. Use a nonnegative remainder and include each lower endpoint. The two broad faces carry the pattern. The thin long edges have a separate trim. The through pattern continues into either new cut. A veneer version has a plain core on both cuts.

- **Room.** Sample the current position in the original stationary frame.
- **At each cut.** Keep old coordinates on existing surfaces. Assign only new faces their coordinates in that frame at birth.
- **Original stock.** Carry the initial coordinates onto both sides of every cut.
- **Construction control.** Keep original coordinates and try both a patterned cut and a plain core against both constructions.

Compare material identities before lighting, independent of highlights, aging and camera. Use a 2 mm grid of cell centers on both broad faces, both mates of each exposed cut and the stationary portion. Keep the signed or absolute underlying phase change separate from the color matches. Compare paired samples in their original alignment, freezing the values they have while apart. Check ages 0, 20, 40, 60, 80, 100 and 120 ms. Include birth even if the opening is too narrow to see.

## Where the two decisions meet

At t = 0 require identical appearance across the timing and coordinate choices for the same tray. At t = 80 and 140 ms compare different Moon cues on the same wall clock. Compare again at the same ages after the cue. A later release can keep a faulty surface out of view. Use front and rear oblique views and record visible material differences in a flat identification pass at 960 × 720 and 320 × 240. Keep the support clocks and geometry identical between the material passes. Retain a bad frame and compare the same pose with its alternative.

For the longer catch, reject an otherwise successful timing rule if it moves through the remaining bank. For the second break, reject a stable pattern if the two faces match each other but disagree with the original material. If the session never exposes a difference at its actual display distance, try a cheaper asset there. Repeat with the thinner surface layer before recommending a volume everywhere.

No score combines these tests. Geometric contact, material identity, visible coverage and a player’s reading of the shot are separate questions. The last one would need viewers. Keep the example free of dust, blur, flashes and automatic motion. Publish a stand-alone replay, saved measurements and an independent offline check.
