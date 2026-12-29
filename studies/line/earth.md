# What touches the ground?

One static tractor, nine sets of static receivers, and a moving camera. The same scene exposes three different mistakes. The tyre can enter the dirt, the dirt can look detached in shade, and the camera can hide the vehicle anyway.

## Place the wheels

The road is the triangulated surface in the game. Read the grid **after** quantization. Locate the triangle under each lower tyre vertex. Interpolate its three heights using the actual diagonal. For a wheel take the minimum of vertex height minus surface height. A negative number indicates penetration. Measure from tread blocks too. The axle centre and a nominal radius miss them.

[Fit three arrangements](harvest.py) with the same horizontal position and heading. First place the level tractor at the road height under the body origin. Next fit height, pitch and roll by minimizing the sum of squared gaps on the four wheels. Finally let the front beam and its two wheels rock about the longitudinal pin. Solve again with that fourth parameter. Apply the resulting rigid transforms, round the vertices to 1/69 mm and recompute the four signed minima. The mechanical idea comes from comparing [a real oscillating joint](https://bcsagri.com/en-150/technology/os-frame-chassis/) with [a front axle arrangement](https://patents.justia.com/patent/5460236). The miniature uses its own dimensions and a single front pin. The prop is parked. There is no tyre compression model.

| Terrain and tyres | Level, worst absolute gap | Rigid fit | With front pivot |
| --- | ---: | ---: | ---: |
| Close | 0.920715 mm | 0.031862 mm | 0.006464 mm |
| Small | 0.616234 mm | 0.070207 mm | 0.007491 mm |

The two versions have different terrain triangles and lugs. The best-fit pin angle even changes sign. Keep the model and road tiers paired. See [per-wheel gaps and poses](grounding.json). A real design with a rigid axle, three feet or a rocking table has different degrees of freedom. Do not give it this hinge.

**Cross-check.** [Read the packed files independently](grounding.mjs). First fire vertical rays at the decoded terrain under each candidate vertex in four contact regions. Then clip each touching tyre triangle to the horizontal projection of each overlapping road triangle. Inside a clipped polygon the difference in heights is affine, so measure its extrema at the corners. This includes seams between vertex samples. In this pose the signed minima agreed within 0.00004 mm of the recorded samples. A constructed ridge catches a case where testing only the vertices would fail. Lowering the vehicle by 0.5 mm also trips the test. The check is local to this prop and this height field. It says nothing about a moving vehicle's stability.

## Bake after assembly

A rail has already been darkened by its own section. Will a sleeper below it change anything? Trace exactly the same deterministic cosine-weighted directions twice per receiver vertex. The first scene contains only the receiver mesh. The second includes the fixed case, rail, sleepers, terrain, two bridges, buildings, fence, market, pebbles and closed plant cores. Exclude leaf cards, small decorative grass, moving blades, rolling stock, water and the turning wheel. A fully opaque rectangle around a sparse leaf would give the wrong shadow. Use separate [moving contact](occlusion.md) on the track.

For a ray with first return at distance `d`, use `1 − (1 + d / reach)⁻²`. A miss approaches one. Both runs share origins, normal bias, radius, direction sequence and coordinate system. [The baker](together.py) stores the two resulting means in separate byte values on the same geometry. In the viewer switch `assembly` between 0 and 1 with the camera and sun held fixed. The comparison changes the shade and the material weathering driven by cavities.

| Set | Receiver vertices before deduplication | Rays per treatment | Vertices losing more than 0.1 visibility |
| --- | ---: | ---: | ---: |
| [Close](together.json) | 711,322 | 97,925,376 | 109,694 |
| [Small](together-s.json) | 221,364 | 15,864,704 | 42,597 |

The fine terrain alone moved from 0.9943 to 0.7856 mean visibility. The depot shifted only from 0.4359 to 0.4286. Detailed models already contain many self-occluders. The result weights **vertices**, including creases and seams, so a tiny bevel can contribute more than a field. These figures locate missed neighbours. They do not measure the accuracy of global illumination, a change in average screen brightness or player preference.

## Keep the train in sight

Start with a fixed-width camera looking between the engine and its load. [The revised path](../../web/line/survey.mjs) pulls toward a side view on one bend, rises before a line of trees and fits the corners of the vehicles inside a region that reserves space for the playback controls. Keep the same time, train pose and decorative geometry. Width, angle, height and recentering change together.

[Render IDs](sight.mjs) at 512 × 288, 96 times per siding for three routes and two camera paths. At each pose render twice. Keep the train, track, bridge, terrain and vehicle-to-vehicle occlusion in both views. Add the trees, buildings, grass, fences and other dressing only in the second view. Count visible samples per vehicle. Test the reference mask separately against edge bands of 2.5% and a bottom band of 10.1%.

| Camera | Largest engine loss to dressing | Samples in time with engine loss above 8% | Poses touching a reserved band |
| --- | ---: | ---: | ---: |
| Initial | 18.116% | 36 / 288 | 85 / 288 |
| Revised | 1.104% | 0 / 288 | 0 / 288 |

[Per-pose counts](sight-device.json) use Chromium with ANGLE D3D11 on an RTX 4060. This is an inspection loop with two wagons. A more distant camera can make a subject smaller. For example, the smallest baseline engine mask on the first track went from 13,690 to 9,205 samples. The check uses one depth sample and a hard threshold on the leaf mask. A zero loss cannot detect a vehicle hidden by another vehicle in both passes, a vehicle outside both images, or disorientation from camera movement. Review the actual footage too.

## Run it

From the repository root after [building the layout](README.md), run `python studies/line/grounding.py` to repeat the fit against the raw staging meshes. Run `node studies/line/grounding.mjs` and `node studies/line/sight.mjs --device` for the published files. Add `--local` to use a staged build. Omit `--device` for Chromium software rendering. `--quick` uses eight times on one route for a smoke check. Record the backend when changing platforms.
