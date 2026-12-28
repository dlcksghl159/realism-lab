# The glove turns before the catch

| Glove fixed to the weapon | Glove turns and the sleeve follows the plate |
| --- | --- |
| ![The palm folds against the forearm. Pale cloth passes through the plate.](../../docs/court/frames/fold.webp) | ![The fingers wrap around the same shaft. The cuff has space to turn.](../../docs/court/frames/grip.webp) |

Same character, camera and tick 164. These are renders from the game. The pictures combine a change in the glove and a change in the sleeve. The numbers below separate the two.

[Plan and amendment](grip-plan.md) · [Arm measurements](grip.json) · [Between frames](in-between.json) · [Sleeve contacts](cuff-check.csv) · [Portable recipe](../../skills/realism-lab/references/animation.md)

## A dot in the right place

The weapon is an input to the pose. Both versions keep the point between the fingers on the shaft. Yet 14 of 20 authored poses turn the wrist more than 60° from the line of the forearm. The worst reaches 168.061°. The early estimate in the plan used the glove axis. The measure here uses the actual vector from wrist to grip, including its 8 mm axial offset. The threshold is our screen for ugly poses on this model.

We first give the forearm a temporary extension the length of the hand. That elbow suggests how a hand would approach the handle. We turn the glove around the shaft, choose a pitch in 7–45°, put the wrist 81.4 mm from the grip and solve the original links toward it with the guide elbow as a hint. The fingers stay at the socket. A second joint near the cuff takes up the difference.

That fixes the bend at all 20 keys. The maximum falls to 31.829°. Across 190 unordered pairs at 65 phases each, all 12,350 free rolls meet the bend threshold. Two changes in orientation still exceed 60° between adjacent samples. The worst turn reaches 85.256°. The free solve has no memory. Looking straight down the arm leaves almost no projected direction to aim for.

## Leave room for the next pose

The [game](../../web/court/grip.js) looks at up to five samples of the current clip including the present. It never reads a future button. Each sample gives a band of possible local spins. Transport the previous orientation into the new socket, work backwards through the bands and start turning while the hand still has room. Try 16° of **extra** twist per tick. Relax that preference to keep the grip. Recheck the real arm at the chosen roll because the cone around the guide is only an approximation.

The [small planner](../../skills/realism-lab/scripts/twist.mjs) also runs outside the game. In [6,144 manufactured cases](../../tests/twist.mjs) with aligned angular windows, a separate 16-position enumeration bracketed the required limit to within a grid step. 1,938 cases needed relaxation beyond tolerance. Reversing the sign of 6,144 unit quaternions preserved their closest roll. Those are numerical checks of a one-axis model.

For live movement we used the two scripted fights and 16 early mixed routes to develop the fix, then ran 64 new seeds. Each new route runs for 1,050 fixed steps. Count two actors and include held poses. Compare full glove orientation in character space on consecutive steps of the same actor and route.

| 64 held-out routes | Fixed socket | Free turn | Planned turn |
| --- | ---: | ---: | ---: |
| Bends above 60° in 134,400 samples | 90,068 | 0 | 0 |
| Largest bend | 168.061° | 57.635° | 58.769° |
| Turns above 60° in 134,272 changes | 0 | 548 | 0 |
| Largest turn per tick | 33.375° | 147.920° | 43.519° |
| Elbow changes over 90 mm | 3,608 | 3,550 | 3,237 |
| Largest elbow change | 212.387 mm | 202.449 mm | 202.449 mm |

Across these routes the original and planned runs agreed on both weapon transforms and character roots every step and all 6,556 emitted events. The authored fights show four fast turns with the free solve and none with planning. Reach needs care. The original error includes clamping the initial target. The new solve starts from that already resolved handle. Neither version exceeded 1 mm in the held-out fixed samples. The elbow can still move a fifth of a metre in a single tick. Rapid clip transitions deserve a separate test.

## The renderer catches another failure

The first check at halfway points found 55 bends over 60° in the 64 routes. All were on the way into the same guard pose. We kept those results and added a presentation check. When the interpolated roll fails, move it back toward the guide and test the arm again. The new 32 routes below were reserved for this change. Count eight phases ending at the current tick, skipping held intervals.

| Seeds | Samples | Violations before → after | Largest correction | Largest turn over one eighth before → after |
| --- | ---: | ---: | ---: | ---: |
| 6200–6215 | 259,376 | 74 → 0 | 3.384° | 5.527° → 7.058° |
| 31001–31064 | 1,035,520 | 278 → 0 | 3.630° | 5.527° → 7.197° |
| 45101–45132 | 519,168 | 187 → 0 | 3.630° | 5.527° → 7.197° |

The extra check makes the worst short step larger. No measured step exceeded 15°. This is a finite sampling test. It cannot certify an arbitrary animation or continuity between the samples.

## The sleeve needs a different measure

Use the fitted glove on both runs. Blend the upper sleeve toward the plate, reduce the pale fabric near the joints and leave the trim radius alone. Test the 1,134 pale sleeve triangles on each arm against the 8,320 shoulder and 3,072 forearm triangles. Count both arms at the 20 keys and every sixth tick of the two authored fights.

Every arm touches both metal pieces in all 40 key and 1,184 live samples, before and after. As an exploratory follow-up, count each intersected metal triangle once per arm sample. The live shoulder sum falls from 434,734 to 73,560. The forearm sum falls from 186,376 to 142,189. Triangle density matters and internal seams still intersect. These counts cannot tell us how much bright cloth is visible outside the shell. Inspect the paired views as well.

## Trace the work

Run `npm ci` then `npm run test:grip` at the repository root. [Capture the stills](thumb.mjs) with `node studies/court/thumb.mjs` using Playwright Chromium with WebGL 2. Pixel output depends on the renderer.

[Daniel Holden on measuring joint ranges](https://www.theorangeduck.com/page/joint-limits) and [Jonathan Blow on quaternion limits](https://number-none.com/product/IK%20with%20Quaternion%20Joint%20Limits/) give two ways to think about feasible orientations. [Unity's two-bone job](https://docs.unity3d.com/ja/Packages/com.unity.animation.rigging%401.2/api/UnityEngine.Animations.Rigging.TwoBoneIKConstraintJob.html) exposes a hint separately from the target. [GameMakers' Japanese report on helper joints at CEDEC](https://gamemakers.jp/article/2022_09_06_16709/) shows how production teams separate deformation from the primary pose. The turn windows, thresholds, costumes and results on this page are specific to this experiment.
