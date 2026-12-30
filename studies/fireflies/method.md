# One light on both sides of glass

[Firefly crossing](README.md) · [Plan](plan.md) · [Scene in metres](scene.js) · [Per pose](views.tsv) · [By treatment](errors.tsv)

## Which center moved?

At 30° the distances from the eye to the two emitter pivots are 11.515 and 14.804 m. The center of the whole pane is 13.242 m away. A back-to-front sort draws the far swarm before the pane. Turning 180° interchanges the two distances. The same error now travels to the other end. Every disc remains entirely above the glass throughout the first test.

**Four pieces beat sixteen at 45°.** Keep the stone centered. Four equal strips along the length give zero errors here. Sixteen give 439. Take pixel (90, 106) of light 8 in the first swarm, indexed from the top left at zero. The ray meets that light before it reaches the pane at z = 2.110 m. The swarm pivot is 12.020 m away. With four strips the relevant strip center is 12.127 m away, so the strip draws first. With sixteen its center is 11.878 m away. Even an infinitesimal strip spanning the full width would put that center about 12.000 m away. The center stays on the midline of the path.

Across the 65 high poses, splitting still helped in aggregate. The versions with four and sixteen strips dimmed 28,695 and 16,943 samples. Switching the whole pane and emitters from radial distance to forward depth dimmed 39,273. These rules keep opaque depth throughout.

## Reference and lower bound

[The model](rays.py) projects two groups of 14 circular cards into a perspective view. The camera stays above the sheet. Each ray starts at the eye and reaches a particular card at parameter 1. Solve for its intersection with the bounded glass plane and the first face of the opaque box. A nearer stone suppresses that light. A surviving light beyond the glass contributes a fraction `1 − opacity`. Otherwise it contributes fully. Ignore a sheet hidden behind stone. Count each contributing disc separately even when their halos overlap.

For each pose and swarm, count the unblocked, overlapping samples that need the light first and those that need it last. The smaller count is an unavoidable error for any single key. Repeat per disc. Draw late on ties. This bound is attainable here because the lights add and the sheet is the only translucent surface. In the lowered case **all 130 swarm visits** and **999 of 1,820 disc visits** required both orders. At (107, 119) and (107, 120) the first swarm’s seventh disc needs opposite orders. Its center lies exactly on the sheet.

The [error table](errors.tsv) separates missing light, excess light and leaks through stone. For each disc, squared radius fraction `s < 1` gives linear red `2.3 exp(−45s) + 0.32 (1 − s)³`. Divide total missing or excess red by all reference red for that group of 65 poses, before tone mapping. The counts and energy answer different questions. Sorting by range lost 29.16% of reference red in the high test. After lowering, sorting by each light’s height missed 22,327 contributions. The best per-disc orders missed 22,233.

| Center samples | Above | Lowered |
| --- | ---: | ---: |
| All disc samples | 139,325 | 135,065 |
| Blocked by stone | 5,987 | 5,822 |
| Unblocked with no visible glass | 5,840 | 0 |
| Unblocked in front of glass | 127,498 | 73,939 |
| Unblocked behind glass | 0 | 55,304 |

In [the pose table](views.tsv), `phase_px` shifts both sample coordinates from pixel center. At +¼ pixel, the per-disc lower bound after lowering was 22,321. The split still had zero errors. With the stone removed, distance sorting still dimmed 10,054 samples in 13 high views. With opacity zero, changing the order alone made no difference. A transparent sheet that still wrote depth could erase the lights below it.

## Try it in a renderer

1. Capture the actual submission order, bounds, blend state and depth state. Check the priority available in that build. The [LayaAir renderer API](https://www.layaair.com/docs/api/BaseRender.html) lists `renderOrder` and `sortingFudge`. The [material guide](https://www.layaair.com/docs/ide/assets/lmat/) separates the queue and depth controls. We tested our own WebGL 2 implementation.
2. Render solids first. For lights and an eye confined to one side of a flat pane, try the pane followed by both additive effects. Change neither simulation nor depth test. Keep depth writes off for all transparent draws.
3. If a card crosses the sheet, draw each swarm twice. In the first pass keep fragments with world y < 0. Draw the glass with source-over blending. Then keep fragments with y ≥ 0. The [shader](pond.js) reconstructs the sample from the projected center and pixel position. Swap sides for an eye beneath the pane. This study used a fixed eye height.
4. With several panes, curved surfaces, refractive glass or smoke, revisit the reference. A single plane test can miss a second intersection. For absorbing lights their mutual order can matter too. [Khronos’s per-pixel lists](https://docs.vulkan.org/samples/latest/samples/api/oit_linked_lists/README.html) illustrate the memory and sorting tradeoff.

For a quick test before rendering, bound each circular card’s vertical reach. Here the camera has no roll, so a card of radius `r` and center height `y` spans `y ± r × |cameraUp.y|`. If the entire range for a swarm stays on one side, a single draw on that side suffices. Include the visible halo in the radius.

## Replay and limits

The [offline check](check.py) replays both traversal orders. It casts 1,250 additional rays through all cards, intersects the six box faces separately and checks a depth-sorted blend on dark and bright backgrounds by removing each contributing light. The [meter](meter.js) shows the fixed analytical sample counts at every display size.

The optional [browser check](verify.mjs) uses the repository’s locked Playwright package and Chromium. It opens a local file. Run the first two commands for read-only comparisons. Append `--record` to either to replace that renderer’s discrepancy table. The last two commands replace the model measurements and illustrations.

```sh
node studies/fireflies/verify.mjs
node studies/fireflies/verify.mjs --d3d11
python -B -S studies/fireflies/rays.py --save
node studies/fireflies/verify.mjs --d3d11 --render
```

Each backend drew 130 center-sampled poses with six policies in Chromium 145.0.7632.6 on Windows. The [probe](probe.py) removes garden decoration. One 8-bit channel per swarm records 8 units per exposed sample and 1 per transmitted sample after rounding. Fewer than eight discs overlap in a swarm. Compare both channels per pixel. This measures contribution counts within each swarm. An exchange between two members could cancel.

| Renderer | Pixel-channel differences in 780 draws | Worst draw | Largest distance to nearest edge |
| --- | ---: | ---: | ---: |
| [GeForce RTX 4060, ANGLE D3D11](d3d11.tsv) | 15 | 1 | 0.000111 px |
| [ANGLE SwiftShader](swiftshader.tsv) | 33 | 2 | 0.020145 px |

All remaining differences lay beside the projected post or pane. An early build interpolated the local coordinates across rasterized triangles. We switched to flat disc parameters and evaluated the profile at the pixel center. This also keeps a center exactly on the plane from switching sides. The replay prints edge locations and rejects differences at least 0.05 px from an edge. We chose that guard after inspection.

The art uses a 16-bit float surface, manual grading and a 2× render along each axis for the WebPs. The browser can fall back to 8-bit color, which can clip additive light. We kept jade glass after also trying amber because the warm points stood out more clearly to us. The rigid stone, square reflections and painted water are stylized. The probes omit those shading choices. We tested keyboard input and emulated touch, including 200% text at 320 and 375 CSS pixels. No physical phone, frame budget, player recognition or LayaAir build was tested.
