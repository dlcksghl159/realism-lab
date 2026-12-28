# When can we skip a target?

[Protocol](candidates-plan.md) · [Fixture generator](crowd.py) · [Runner](crowd.gd) · [Candidate lists and clocks](crowd-runs.json.gz) · [Independent contacts](crowd-truth.json.gz) · [Score](crowd.json)

A guard lunges just as the attacker steps in. The target is outside reach when the windup ends. Should we even run a detailed test? In a list with one guaranteed hit, a starting-distance filter threw away **five of the 24** targets.

## What to keep

Generate 24 moving swings. Give each one a known hit as its first target. Use priority-free lists of 1, 8, 32 or 128 targets. Place the others within ±1.5 m on each horizontal axis, then repeat the same draws with the limits at ±8 m. Smaller lists are prefixes of the largest. All methods check the full list even after a hit. The first target is the same in both arrangements.

Test each method in each order position after a capture pass. Time 24 attacks as a group and divide by 24. Include preparing the filter and exact queries, collecting counts and testing every candidate. Exclude file access, fixture generation, engine physics broad phase, animation, effects and rendering. This is stock Godot 4.8 on one Windows desktop running headless. Work per attack is a different unit from work per rendered frame.

| Filter at 128 targets | Tight group, kept / missed | Open space, kept / missed |
| --- | ---: | ---: |
| All targets | 3,072 / 0 | 3,072 / 0 |
| Within reach at the start | 2,005 / 49 | 77 / 10 |
| Box around the moving pivot plus reach | 2,882 / 0 | 220 / 0 |
| Single chord bound | 2,556 / 0 | 626 / 0 |
| Four matching time slices | 1,123 / 0 | 71 / 0 |

The [full query](../../skills/realism-lab/scripts/swing.gd) reported 386 contacts in the tight group and 35 in open space, matching the scalar reference. A **candidate** still needs that query. In open space, 36 of the 71 remaining pairs with four slices were clear.

## How to do less work

For a rotating capsule, a box around just the two endpoint poses misses the arc. The [filter](../../skills/realism-lab/scripts/swing_gate.gd) grows each box by the shape radius, an allowance for native vectors and the same bounded deviation from a straight chord as the [precision study](space.md). For each subinterval the other capsule gets its own box covering the same time span. A pair survives if any matching boxes intersect. Dividing a span by four divides the curvature allowance by sixteen.

At a large rotation one chord can be worse than a plain reach bound. Compare 626 and 220 in the open arrangement. More subdivision also means more work per input. Check both effects before adding the filter.

| Targets per attack | Tight, all → four slices | Open, all → four slices |
| ---: | ---: | ---: |
| 1 | 0.202 → 0.209 ms | 0.199 → 0.208 ms |
| 8 | 0.669 → 0.515 ms | 0.451 → 0.239 ms |
| 32 | 2.347 → 1.464 ms | 1.322 → 0.307 ms |
| 128 | 8.835 → 5.254 ms | 4.681 → 0.552 ms |

These are medians of five passes at each setting. At one target the filter was slower in three of five paired passes in the tight arrangement and four of five in open space. At every larger size it was faster in all five passes here. The one-target test always had a real overlap. A lone distant miss may behave differently.

In a game, start with the engine's own spatial query using a bound that covers both motions. Save the list before and after filtering. Verify the actual **identities** of the hits. Two wrong decisions can leave the total unchanged. Use the fitted path only over intervals where its assumptions hold. If the attack covers more than one tick, never deal damage for a future point before that point becomes authoritative.
