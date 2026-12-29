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
