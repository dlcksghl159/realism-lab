# Two ways to check the same landing

[Illustration and procedure](README.md) · [Conditions fixed before the runs](plan.md)

## An opening is a segment

Draw the origin at the center of the opening on the floor. Measure the foot pivot along two perpendicular axes in the floor plan. Call inward distance `u` and sideways distance `v`. Rotate these axes with each stair. If working from a screen coordinate, first undo the projection at the **known support height**. A bridge and the ground beneath it can project to the same pixel.

For a straight update from `(u0, v0)` to `(u1, v1)`, enter only when `u0 ≤ 0 < u1`. This convention leaves control with the player when the move ends on the line. Interpolate before snapping to the art grid.

```text
fraction = −u0 / (u1 − u0)
crossing = v0 + fraction × (v1 − v0)
left + radius ≤ crossing ≤ right − radius
```

Require a connected landing and the intended approach direction. The base test accepts `abs(v1 − v0) ≤ u1 − u0`. That is a 45° cone around the inward axis. For a rectangular or rotated footprint use its actual extent across this opening. This check locates the handoff. The game still needs its normal swept collision test along the approach and across the stair.

**A crossing the endpoint gets wrong.** The allowed center range here is ±13/16. Start at (−1/16, 7/8) and end at (3/16, 3/4). The final position fits a quarter-tile trigger. The actual crossing is at 27/32, outside by 1/32. On a different move, going from −3/16 straight to 9/16 crosses safely but never ends in that trigger.

| Base rule | Missed of 384 wanted | Caught of 480 unwanted |
| --- | ---: | ---: |
| Broad overlap at the end | 0 | 480 |
| Directed quarter-tile band at the end | 120 | 36 |
| Directed crossing at the opening | 0 | 0 |

The same 864 constructed approaches exercise each rule. The broad overlap is a deliberately weak control that lacks the support and angle checks. The band and crossing share those checks. The targets encode the chosen assisted behavior. Perfect agreement with them cannot establish that the steering feels right.

- **A solid post.** Restrict the upper opening’s positive edge to 7/8 instead of 1. With a 3/16 half-width the largest legal center is now 11/16. Reusing the painted width triggered 96 unwanted entries. Updating the edge removed them.
- **An ambiguous diagonal.** Accepting sideways travel up to 1.5 times the inward distance trades 96 unintended climbs for 96 recovered turns when the goal changes. The two tasks use identical traces.
- **A hidden reversal.** A move from −1/8 to 1/8 and back begins and ends outside. One segment between endpoints records nothing. The two segments enter and leave through the lower opening.

[Approach counts](entrances.tsv) report all accepted updates whose unassisted endpoint would lie outside the lane in `outside_at_end`. [The travel replay](walk.py) separately checks three lanes at four travel distances, including four tiles in one update. It preserves unspent longitudinal movement, records both crossed edges and samples the occupied tread. An art team could animate a smooth body path over those steps while testing actual shoe contact separately.

## Find a legal drawing position

Keep the scenery in its existing draw order. Number its opaque groups from 1. Let the actor’s slot be the number of groups drawn before it. At a marked pixel, find the **last** overlapping scenery group, k.

- To see the actor, the slot must be at least k.
- To hide the actor, the slot must be less than k.

Intersect these requirements across the marks. If the highest required minimum exceeds the lowest allowed maximum, splitting a group, changing its coverage or using a depth mask can open a slot. Equal keys need a deterministic tie rule. This test only concerns binary visibility of the actor. Check the identity of the foreground object separately when two props overlap.

In the illustrated pose the deck and rail together need the actor both before and after group 1. With stone in group 1 and the rail in group 2, slot 1 works. To inspect another scene, mark a hem, boot, weapon and one truly hidden detail. Repeat near the outer edge of a tread, under a canopy and on the return trip.

## How the measurements were made

The two ground axes are `s` uphill and `v` across. Height is `z`. For the 64 × 32 diamond, screen coordinates relative to the origin are

```text
X = 32(s + v)
Y = 16(v − s) − 32z
```

The courier is a vertical cutout through the foot at height 1.5. An occupied pixel center offset by `dx` right and `dy` up from the foot maps to `(s + dx/64, v + dx/64, 1.5 + dy/32)`. The line through that point toward the camera adds `(−t, t, t)`. Substitution leaves X and Y unchanged.

1. **Reference.** Intersect that line with each box in the [fixture](order.py). For point `(a,b,c)` and bounds `[s0,s1], [v0,v1], [z0,z1]`, the allowed t interval starts at `max(a−s1, v0−b, z0−c)` and ends at `min(a−s0, v1−b, z1−c)`. A nonempty interval with positive upper end puts scenery in front.
2. **Draw-order check.** Project each box’s eight corners and fill their convex hull at pixel centers. Paint the sprite and groups in the candidate order. Compare the resulting visibility with the line test. The boxes and projection are shared. The two calculations use different geometry.
3. **Offset sweep.** With larger Y drawn later, put the courier after the merged art when `footY + bias ≥ deckCenterY`. Each pose changes its answer at just one bias. Test all such cuts and a value below the smallest. Choosing either order afresh at every pose gives a stronger lower bound on remaining errors.

Each pose contains 583 opaque sprite samples. The base route has 2,379 shoe samples that should show. The raw pivot rule lost 1,134 of them. The illustration uses s = 4.5, v = 0. For the right boot inspect column 16, row 37. For the covered coat inspect column 12, row 27. Counts start at zero at the sprite’s upper left. The enlarged drawings retain the measured occluders and omit scenery decoration.

[Per-pose counts](poses.tsv) · [Order totals](orders.tsv). Numeric rules are offsets in pixels. `last` paints the courier last, `free` chooses the lower error of the two merged orders at each pose, `props` puts every prop in front, and `split` puts only the near rail and its posts in front. Shoe losses are included in hidden samples. The test uses opaque surfaces with no filtering, translucent edges, changing camera orientation or moving props.
