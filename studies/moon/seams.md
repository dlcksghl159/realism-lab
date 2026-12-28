# A bright floor with a hole in it

The beetle is under the beam. The [sensor](../../web/moon/dial.js) knows. Can the player see it? There are two questions here. Does the renderer even cover the right part of the floor? Can a person read the finished image? This study checks the first one.

## Check the interior first

Draw a binary floor pass through three perspective cameras. Project a separate double-precision ray through each pixel centre, intersect the floor and ask the actual simulation. Leave out the rim and floor points under solid objects. A **false safe** sample is lit by the rule but missing on screen. An **extra** is bright outside the rule. Count an error as **interior** only when all eight neighboring pixel centres are eligible and give the same reference answer as the centre.

First sweep, Chromium 145.0.7632.6 with D3D11 requested. Two stationary birds, 18 headings per bird per view. There were 13,356,504 eligible comparisons per method, including 420,273 lit points. Fourteen of the 108 cases had no reference footprint on screen.

| Mask | False safe | Extra | Interior errors | Worst case, all errors | Triangles per case |
| --- | ---: | ---: | ---: | ---: | ---: |
| 12 angular intervals | 2,021 | 853 | 876 | 210 | 12 |
| 48 angular intervals | 649 | 187 | 11 | 68 | 48 |
| Split at box corners | 15 | 9 | 7 | 2 | 12–22 |
| Direct test in the floor shader | 11 | 4 | 0 | 2 | 2 for the floor |

Casting more rays helps. It still joins two endpoints with a straight segment across a jump in visible depth. Testing corners changes which surface can set that depth. A [developer's field of view notes](https://stevelilley.com/2019/01/17/field-of-view-tutorial-e02-fov-mesh-by-sebastian-lague/) describe jitter at obstacle edges. [Red Blob Games](https://www.redblobgames.com/articles/visibility/) and [Tile Based Worlds](https://tilebasedworlds.com/tutorial/a-darker-world/visibility-polygons/) explain why wall endpoints are useful angular events.

The split version adds every box corner in the sector, asks which face comes first between events, clips to that face and applies the exact circular range in the fragment. Each original gap chose a cap that enclosed the arc. The gaps on either side of a shared ray sometimes chose different end distances. Even collinear sides can leave a T-junction when drawn.

## Give both triangles the same segment

We changed only the triangulation after clipping. For each shared ray, insert the closer endpoint on the longer side. Reuse a single vertex position for nearly coincident ends. Where a side gains a vertex, triangulate from a point **inside** the clipped polygon so no added split is skipped. Keep the per-pixel radius check.

The first 108 cases replayed with identical baseline masks. The next 108 use headings halfway between the original directions. Same cameras and layout. In the new sweep 424,784 of 13,356,504 samples were lit and 13 cases had no footprint.

| Sweep | Method | False safe | Extra | Interior | Total triangles |
| --- | --- | ---: | ---: | ---: | ---: |
| Original | Separate wedges | 15 | 9 | 7 | 1,647 |
| Original | Joined | 7 | 8 | 0 | 2,772 |
| Original | Direct | 11 | 4 | 0 | 216 |
| New headings | Separate wedges | 55 | 12 | 43 | 1,656 |
| New headings | Joined | 10 | 12 | 0 | 2,862 |
| New headings | Direct | 9 | 8 | 0 | 216 |

The seven old holes were gone. The worst new case for separate wedges, the west bird at 175° in the portrait view, had 32 total differences. The joined version had at most one difference in any new case. Those changes are consistent with the seam hypothesis. We did not instrument subpixel rounding on the GPU.

### What changed on another browser launch?

These are more captures on the same Windows computer. Pairs show the first and new heading sets. Default launch is the Playwright configuration in [the browser helper](../../tests/engines.mjs). A launch option alone does not prove which hardware or driver executed each call.

| Launch | Separate, interior | Joined, interior | Direct, interior | Joined, all errors | Direct, all errors |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chromium 145 with D3D11 requested | 7 / 43 | 0 / 0 | 0 / 0 | 15 / 22 | 15 / 17 |
| Chromium 145 default | 126 / 132 | 0 / 0 | 0 / 0 | 273 / 251 | 164 / 151 |
| Firefox 146.0.1 default | 7 / 43 | 0 / 0 | 0 / 0 | 15 / 22 | 15 / 17 |
| WebKit 26.0 default | 7 / 43 | 0 / 0 | 0 / 0 | 15 / 22 | 15 / 17 |

**Decision.** Use the [direct floor test](../../web/moon/warning.glsl) here. We have just two lights, nine fixed boxes and world position in hand. Use the [joined geometry helper](../../skills/realism-lab/scripts/footprint.mjs) where a separate mesh fits the engine. It averaged 25.7 and 26.5 triangles per mask and reached 67 triangles in one original case. The direct method tests occluders in the fragment stage. Triangle count cannot compare those costs. Measure both with the scene and device you care about.

A single floor sample is not an alarm. The game checks nine marks and [integrates evidence over time](hunt.md). This test excludes antialiasing, the colored fringe, tone mapping, overlying characters, depth fighting, captions and human recognition. A perfect binary mask could still make a poor warning.

## Repeat the measurement

[First plan](cone-plan.md) · [Second plan](seam-plan.md) · [Renderer](cone-browser.js) · [First sweep](cone.json) · [Joined sweeps](seam.json) · [Bring this to your game](../../skills/realism-lab/references/detection.md#draw-the-warning)

Rescore the stored observations using Python 3.10+ and the standard library. Every mismatch location is an integer pixel index, counted left to right from the bottom row, as returned by WebGL. Each row also gives the total eligible points, lit points and triangle count.

```sh
python -S studies/moon/cone_score.py
python -S studies/moon/seam_score.py
node tests/footprint.mjs
```

The standalone JavaScript test compares 129,600 off-grid points with an independent segment test, including a seam at a full turn. For the actual rasterizer, run `npm ci`, install the appropriate Playwright browser and try the following. The browser harness runs without a server. `--compare` prints counts on your renderer. Omit it for an exact match including the browser version. GPU and launch choices can change the result.

```sh
node studies/moon/cone.mjs --compare
node studies/moon/cone.mjs --seams --compare
```

Set `LAB_GPU=1` for the original Chromium launch. For the extra captures use the default launch, set `LAB_ENGINE` to `chromium`, `firefox` or `webkit` and add `--seams --backend`. [First rows](cone-runs.json.gz) · [Second rows](seam-runs.json.gz) · Defaults for [Chromium](seam-chromium-runs.json.gz), [Firefox](seam-firefox-runs.json.gz) and [WebKit](seam-webkit-runs.json.gz).
