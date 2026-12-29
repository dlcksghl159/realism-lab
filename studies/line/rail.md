# Two axles, a link and an S bend

A path that passes through a cart's pivot can miss its wheels. Test the smallest correction that matters for the intended view. This experiment uses [the same track](../../web/line/rail.mjs) and the same starting stations in each condition. See the [plan and sources](rail-plan.md), [portable example](../../skills/realism-lab/references/miniatures.md) and [raw measurements](rail.json).

| Rule on the back siding | Axle centre miss | Tread miss | Link length error | Least projected gap | Path calls per pose of three vehicles |
| --- | ---: | ---: | ---: | ---: | ---: |
| Centre tangent | 0.8925 | 0.9266 | 1.4970 | 2.9383 | 3 |
| Rigid wheelbase | <0.000001 | 0.0344 | 0.7692 | 2.6457 | 16.75 |
| Wheelbase and rigid link | <0.000001 | 0.0344 | <0.000001 | 2.2110 | 59.14 |

Distances are in **millimetres on the model**. Miss and error are maxima over the sampled sweep. Path calls are averages, with a peak of 104 in the last row. Calls include both axles and both links, excluding the independent scoring pass. A call count measures work in the solver, not elapsed frame time. The centre tangent also reads a heading per vehicle.

Two equal circular arcs of opposite curvature connect parallel straights 110 mm apart. Each has a 235 mm radius in the game. The facing rail edges are 16.5 mm apart on the straight, and each head is 0.9 mm wide. Start the engine 205 mm before the bend. Sample every 0.5 mm to 68 mm past the exit, exclusive. Each of the two curved routes has 1,203 samples per rule. Repeat on the straight and on bends with smaller radii. Evaluate both ends of a 41 mm wheelbase and two 38 mm wheelbases. Mark each axle midpoint and the two treads at ±8.7 mm. For each mark find the minimum Euclidean distance in plan to its own analytic route, including restricted arcs and the two straight extensions. Measure each 14 mm link separately.

The smallest miss on the axle centreline is not the miss at the tread. Even with the axles centred, their normal generally differs from the local track normal. Tread marks on a rigid axle can fall slightly inside or outside the ideal curve. On this bend the residual fits within half the width of a rail head. The model does not simulate friction or contact patches.

## The cost of closing the gap

Solving the two links tightens the spacing on the inner curve. At each sample, project the **entire** 86 × 34 mm and 64 × 32 mm body rectangles onto the bisector of the neighbouring headings. Include the buffers. The space left on this projection fell to 0.4893 mm at 180 mm radius and became negative at 128 mm. The latter case loses this separation guarantee. Another axis can still separate two projected rectangles. Keep the wider bend and check the actual geometry independently.

Enumerate all ordered pairs of different sidings, counts at each end and legal cut lengths. This gives 150 count cases. Compare 900 internal handoffs, including the two changes of ownership and the resting switch. Inspect 102,140 poses at 144 Hz and compare commands at 25,728 coincident draw times at 24, 60 and 144 Hz. The signed crank throws retain their 90° phase difference and the connecting rod stays at 48.5 mm. These tests sample a deterministic clock. They do not measure frame delivery or input latency.

Run from the root with Node.js. The first command compares the stored table and the second asserts invariants independent of that table.

```sh
node studies/line/rail.mjs --check
node tests/rail.mjs
```

## Does the rendered rail carry the wheel?

The [NMRA glossary](https://www.nmra.org/beginners-glossary) and [turnout diagrams](https://potomac-nmra.org/PDnewsite/Clinics/NigelPhillips/ModifyBuildTurnouts.pdf#page=8) distinguish the moving points from the crossing. This toy uses two separate tapered blades and a short rotating insert at each crossing. [The game curves](../../web/line/rail.mjs) supply the [rail profiles](plot.mjs), [triangle meshes](track.py) and [moving joints](../../web/line/pose.mjs).

An early layout put the beginnings of the two turnouts 70 mm apart. The first crossing was 90.43 mm from its turnout, already past the start of the second. Moving the beginnings to −264 and −160 mm gives a 104 mm interval. The last buffer of the longest cut stops 11 mm before the first turnout when the points change. At the nearest four-wagon pickup the front engine axle lands about 6.34 mm past the end of the second curve. Repeat both station sweeps and handoffs with the new positions.

[The surface test](turnouts.mjs) decodes the packed meshes with the browser's loader. Sweep both models down each route at 0.5 mm station spacing. At each nominal tread mark, send a vertical ray from 0.016 mm above the rail to 0.032 mm below it. At a miss, measure distance from the ideal mark to the nearest rail-group triangle. Test all transformed wheel triangles for intersection with sleepers and fittings, and with the rail group outside ±0.004 mm of the rolling plane. A blocked pose has at least one such intersection. It counts once regardless of tessellation.

| Mesh and switch setting | Marks | Ray misses | Farthest missed mark from a triangle | Blocked poses out of 10,874 |
| --- | ---: | ---: | ---: | ---: |
| [Close](turnouts.json) | 43,496 | 14 | 0.03486 mm | 0 |
| [Reduced](turnouts-s.json) | 43,496 | 12 | 0.03486 mm | 0 |
| [Close, both reversed](turnouts-inverted.json) | 43,496 | 1,790 | 1.63601 mm | 1,423 |
| [Reduced, both reversed](turnouts-s-inverted.json) | 43,496 | 1,718 | 1.62525 mm | 1,469 |

The reversed setting deliberately inverts both switch bits, including unreachable states. It checks whether the test detects misrouting. The correctly aligned insert still has a small break at each end. Blade tops sit up to 0.02609 mm below the reference plane after quantization. A ray miss is a sample of a gap, not proof that an entire tyre lost support. The sampled mark can be at a different height from the lowest vertex on a faceted wheel. The triangle test cannot rule out an intersection between poses. It does not measure suspension or vertical dynamics.

After rebuilding the locomotive and freight, run the following from the root. Use `--quick` in place of `--check` for a reduced smoke test. Omit `--local` to check the packed release models.

```sh
python studies/line/patterns.py track
node studies/line/turnouts.mjs --local --check
node studies/line/turnouts.mjs --local --check --small
node studies/line/turnouts.mjs --local --check --inverted
node studies/line/turnouts.mjs --local --check --small --inverted
```
