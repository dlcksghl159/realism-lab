# An elbow changed the rules of the duel

[Play](https://dlcksghl159.github.io/realism-lab/court/) · [Bend guide](../../skills/realism-lab/references/animation.md#when-the-elbow-flips) · [Earlier collision study](armour.md) · [Checks](elbow_score.py)

| Project a moving guide | Carry a bend from the torso |
| --- | --- |
| ![The elbow points down. The forearm bends backwards behind the red guard.](../../docs/court/frames/pole.webp) | ![The elbow sits behind the upper arm. The palm hangs below the elbow.](../../docs/court/frames/carry.webp) |

Follow the red guard's **empty** hand. At tick 497 both versions aim for the same wrist point. The elbow can reach it in many ways. At tick 538½ a vertex of the old palm drifts [169 mm between exported keys](skin-pole.json). On the way there the sleeve buckles and the shoulder plate turns. That last part can cost the player a point.

## Stabilise the original motion

When a guide lines up with the shoulder–wrist axis, its perpendicular projection becomes very short. Normalizing it amplifies small changes. Sample at subframes, draw that projected length and record the largest palm and elbow displacements. Increasing the animation sample rate alone leaves the original motion intact.

Use a reference in **torso space**. Start with down. Rotate a backward guide by an authored angle about down. Apply the shortest rotation that takes down to the current shoulder–wrist direction. The result remains perpendicular to the reach. Give it to the [two-link solver](../../web/court/rig.js). This uses only the current pose and survives arbitrary seeks. The opposite of down is a new singularity. Here the minimum sampled value of one plus the direction dot product was 0.689. A climbing animation needs its own review.

See [Little Polygon on projecting the guide](https://blog.littlepolygon.com/posts/twobone/) and [Elias and Wen on arm reference directions](https://arxiv.org/abs/2307.13122) for related geometry. Our [first plan](elbow-plan.md) and [choice](elbow-pick.md) explain the alternative angles and the twenty [authored poses](../../web/court/poses.js).

| Route | Peak palm speed, old → new (m/s) | Samples within 60 mm of chest, old → new |
| --- | ---: | ---: |
| Twelve action curves | 179.22 → 20.89 | 1 → 0 |
| Demo, first 600 ticks | 114.75 → 18.92 | 1 → 0 |
| One defeat and 48 interrupted practice routes | 180.48 → 26.36 | 32 → 0 |
| Straight blends of every pose pair over ten ticks | 289.73 → 63.98 | **30 → 67** |

[Old curves](elbow-pole.json) · [New curves](elbow-carry.json) · [Old routes](elbow-pole-check.json) · [New routes](elbow-carry-check.json) · [Final collision enabled](elbow-carry-inset.json)

All speeds are chord lengths in a character frame divided by 1/960 s. The count tests the elbow centre against three chest capsules. The final routes gave 858,274 sampled poses across both actors. None tripped the 30 m/s palm or 60 mm clearance warnings. These are alarms chosen for this rig. The worst artificial transition runs from gathering an overhead attack straight to the follow-through of a side cut. The hand takes a shortcut through the body. Moving the elbow alone makes some such paths worse. Author an intermediate pose or reject the blend.

## Keep the new pose fixed and check the rules

Changing the [arm alone](elbow-play.json) moved one of 1,750 first decisions by a tick. All 322 practice contacts kept their type and order, eleven changed tick. But [12 of 309 body contacts](elbow-gaps.json) now had over 30 mm between steel and scoring triangles at the accepted moment, up from nine. Eleven of the twelve were on one shoulder strip. The other thirteen contacts were parries.

1. [Lift the second capsule](shell-pick.md). It narrows the gap but allows five new sidesteps. Four pass clear. One blade runs along the curved lower edge of the shoulder.
2. [Add a thin strip](lip-plan.md). It restores the hit at age 69 but charges a hit one tick earlier as well.
3. [Inset that strip](inset-plan.md). Mirror it across the body and front to back. Now the two cases stay distinct. At observed age 68 the closest sampled gap is 2.183 mm. At 69 the triangle surfaces intersect on 138 consecutive samples, at 240 intervals per tick. These two ages helped tune the shape.

## Check fresh approaches

[1,024 moving cases](inset-move-hold.json), seed 911240. Same new elbow for every row. The reference samples actual blade and scoring triangles at eight intervals per tick. A short miss has one to three intersecting samples across the attack. Extra means the proxy claimed a hit without a sampled intersection. Gaps are measured at the proxy's first contact. P95 is nearest rank over accepted hits.

| Shape | Hits | Missed short / longer | Extra | Over 30 mm | P95 / max (mm) | Distance samples |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original rim | 727 | 4 / 5 | 14 | 6 | 21.439 / 40.620 | 47,530 |
| Lift | 726 | 4 / 5 | 13 | 1 | 18.976 / 34.380 | 47,481 |
| Lip | 727 | 4 / 5 | 14 | 1 | 18.976 / 34.380 | 49,625 |
| Inset | 726 | 4 / 5 | 13 | 1 | 18.976 / 34.380 | 49,326 |

In [96 fresh practice routes](inset-play-hold.json), body claims over 30 mm fell from 8 of 617 to 0 of 616. Route 714 lost a hit. That is a change of outcome. Inset matches Lift on these aggregate measures. The known edge case is why the extra shapes stayed.

[Local cost](inset-cost.json) on a Ryzen 5 7500F, Windows x64, Node 22.17. With the same new elbow and moving bounds filter, the median batch mean rose from 22.37 µs to 26.71 µs per span. Without the filter the change was 141.69 to 174.50 µs. The query goes from 15 to 19 body capsules against five pieces of steel. Rotating order, three warm-ups then ten passes over 1,656 single-tick spans. Only the query was timed. Rerun on target hardware.

## Audit the inputs that agreed

The [playable configuration](../../web/court/round.js) includes the elbow and Inset. Against the original pair the [1,750 commands](inset-release.json) change four results, two trajectories each requested in two ways. Left or neutral step at side-cut ages 47 and 48 now escapes. Fifteen more decisions shift by one tick. The side-cut parry works at observed ages 37–80, the overhead neutral step at 65–108. All 49 counter trials agree. In practice route 45 a hit at tick 865 gives way to a score at 882.

Disable reactions and [sweep all 1,575 evasions](inset-grid.json) against the final geometry, leaving out parry inputs. Test 48 intervals per tick through the active part of each attack. Count choices, including repeated trajectories and commands arriving too late.

| Live result | Sampled touch | No sampled touch |
| --- | ---: | ---: |
| Hit | 925 | 6 |
| Miss | 3 | 641 |

**All nine disagreements were on inputs with the same result before and after the change.** A test limited to changed scores would miss every one of them. [Increasing to 240 intervals](inset-review.json) on these nine preserves the disagreements. The six early claims show 11.863–29.548 mm of clearance at registration. The three uncredited touches are brief chest grazes. No finite scan rules out an even shorter contact. These are first moves against one opponent, with fixed start positions and no latency. The samples are highly dependent.

When applying this to a different game, define which parts of a silhouette should count. Compare the intended rule, the visible surfaces and what players call a fair hit separately. A readable hurtbox can intentionally leave out a sleeve. Decide which direction to favour on a graze and retest player and enemy attacks separately.

## Reproduce

Use the checked-in gear and `npm ci` at the repository root. `python -S studies/court/elbow_score.py` checks the saved data. To run the experiments again, start a fresh process per row. Add `--write` to replace the associated outputs locally.

```sh
node studies/court/elbow.mjs pole
node studies/court/elbow.mjs carry
node studies/court/elbow.mjs pole --check
node studies/court/elbow.mjs carry --check
node studies/court/elbow.mjs carry --check --inset
node studies/court/elbow-play.mjs
node studies/court/elbow-gaps.mjs
node studies/court/elbow-play.mjs --release
node studies/court/shell-review.mjs
node studies/court/elbow-play.mjs --lip
node studies/court/elbow-play.mjs --inset
node studies/court/shell.mjs --inset rim lift lip inset
node studies/court/shell.mjs --inset --play rim lift lip inset
node studies/court/armour-cost.mjs --inset
node studies/court/inset-grid.mjs
node studies/court/shell-review.mjs --inset
```

The final two audits read saved decisions. The high density check also reads the saved grid. Keep those records together when testing a new revision. For the opening pair use [lens.mjs](lens.mjs) at tick 497 with the fitted glove, original rim, effects off, eye `[1.917, 1.3, -0.15]`, focus `[0.2, 1, -0.337]`, FOV 40, aperture zero and `bend` off then on.
