# Can a correct ticket starve a chase?

In the [first course](moving-plan.md), a guard rejected stale routes. With a moving target, fresh information arrived before the preceding answer. One 60 Hz reacquisition rejected 17 results in a row. The character finally got going once the target stopped. This test keeps the target moving.

[Recast's corridor documentation](https://recastnav.com/classdtPathCorridor.html) is a useful model of how a path can survive local motion. Here we try a smaller solution for one flat course and compare its parts. This plan precedes the first follow run.

## Course and counterexamples

Reuse the glass case, mesh, capsule, starts and speed from [moving.gd](moving.gd). Keep the case transparent and solid. Check four real paths before starting. Fix the Godot 4.8 Jolt backend because both backends returned identical movement rows in the first complete run without a collision. Test 24, 30, 60, 90, 120 and 144 Hz, all four starts, both target directions and target speeds of 0.9 and 1.8 m/s. Sample the true target each physics tick in mm. It moves laterally on Z = 6 in a triangle wave of amplitude 1.8 m, starting on the centreline. Run for 10 s.

- **Follow.** One continuous engagement for all ten seconds.
- **Switch.** At 2 s clear the engagement, discard steering and idle until 2.5 s. At 2.5 s start a new engagement with the opposite target X at the same elapsed time. Do not accept a path from the earlier engagement. Count this as a new context even if the location is identical.

Answers arrive either one tick late or after 1/8 or 1/4 s rounded up to the next physics tick. Each reply contains a real navigation path from the requesting pose. No pose prediction or hidden sensory change. Consume any return for a live engagement before issuing another request in the same tick. For the strict control, compare to the current point before accepting a return.

## Policies

1. **Strict.** Invalidate route and pending answers whenever the observed point changes. Submit every changed location. This reproduces the strict freshness rule.
2. **Threshold.** As in strict, but hold the submitted goal until its X differs by at least 0.3 m. Also refresh a changed point on arrival when no request is pending. Clear on every new request.
3. **Queue.** One pending request at a time. Keep walking while waiting. Once free, request if the point has moved by 0.1 m since submission, or changed at all after arrival. Accept returns for the current engagement. Begin each returned path at index zero. This checks whether the old start position pulls the agent back.
4. **Join.** Same queue. Join the furthest path point reachable by a straight, clear segment from the current centre. Use a conservative planar obstacle expanded to include the capsule plus 0.05 m. When no segment passes, cancel the route, record the event and retry from the current pose. Fail closed on an invalid, empty or unreachable answer. This shortcut assumes a rectangular course with one obstruction and no floor gaps. It must not bridge off-mesh links in other levels.

## Scoring

Treat mirrored and repeated-rate runs as paired engineering checks. For each method count complete approaches to within 0.35 m, the first approach time and the average distance during seconds 6 through 10. Include a miss as a miss. Report min, median and max across runs, a paired count against each alternative and the worst disadvantage. Show results by delay and speed. Report queries, activations from the wrong engagement, motion during idle, an invalid returned path, collisions and movement away from the target. For the latter, compare each actual step to the direction toward the current target, count a negative dot product below −1 mm in projection, and also count it beyond the case at Z > 3.55 m.

A useful follow policy must keep the body still in every idle interval and avoid collisions, failed paths and earlier-engagement activations. Prefer lower late distance to the target under these conditions. Disclose the cost and the cases where a competing policy wins. Any modification after seeing the first results gets its own score.
