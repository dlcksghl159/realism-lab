# How three screens can erase a moth

Two striped sheets cover a paper moth. Each layer uses a pattern of opaque pixels and holes to suggest half opacity. Up close, a checker with two-texel squares erases the moth. Three-texel squares bring it back. **Pull the camera back and the choice reverses.**

![The original amber moth and two masked versions at the same scale. At depth 240 only the three-texel checker leaves moth pixels. At depth 360 only the two-texel checker does.](moth.svg)

A texel here is one cell in the [original drawing](motif.py). The front and middle screens stay fixed in the image. The checker moves with the moth. All three masks operate at the same pixel centers. Only the nearest passing layer supplies color. The counts measure how much of the projected moth survives.

We borrowed the question from printing. [Amidror and Hersch, pp. 269–270](https://lspwww.epfl.ch/publications/colour/naddaiinsfcp_00.pdf#page=3) show why shifting one printing screen can change the combined ink coverage even when each screen keeps its own coverage. Here a passing fragment can hide everything behind it. The useful connection is **which samples coincide**. The [search record](route.md) traces how that led us past a two-layer test.

## What a pair misses

On a flat patch, keep alternating two-pixel columns in front and two-pixel rows in the middle. Now put the rear ink wherever exactly one of those patterns has ink. Each mask keeps half the samples. Every pair shares a quarter. **All the rear ink is already covered.**

![An enlarged 4 by 4 mask example shows how the amber checker misses the openings. In a pan on a 12 by 12 patch its visible share cycles from zero to 12.5 to 25 to 12.5 percent.](registration.svg)

For three separate half-opacity layers, ordinary [source-over compositing, §9.1.4](https://www.w3.org/TR/2024/CRD-compositing-1-20240321/#porterduffcompositingoperators_srcover) assigns 50% to the front, 25% to the middle, 12.5% to the rear and 12.5% to the backing. We use those weights as area targets. The two curves above **both average 12.5%**. A loses the rear entirely at three of the twelve positions.

Over all [144 relative offsets](phases.tsv) on a 12 × 12 patch, A lost the rear 18 times and gave it twice its intended share 18 times. B always met the target. On an aligned 4 × 4 detail B lost the rear **32 times** and A lost it 18 times. Averaged over every crop origin the two tied on that detail. A test that only uses one crop can choose for you.

## Follow the same artwork in motion

We measured the [error at each pose](observations.tsv) before averaging. Smaller numbers mean closer to the 12.5% area target. They are percentage points of the projected moth. Changing the checker moves pixels even where the area stays the same.

| Motion | A, 2 texels | B, 3 texels |
| --- | ---: | ---: |
| 2D sprite, horizontal pan | 6.299 | **0.086** |
| 2D sprite, vertical pan | 6.268 | **0.098** |
| 3D card, depth 240 | 6.299 | **0.086** |
| 3D card, depth 360 | **0.130** | 6.343 |
| 3D card, depth 480 | **0.176** | 1.590 |
| 3D card, depth 720 | 6.275 | **0.286** |

At depth 360 the three-texel squares project to two pixels, recreating the alignment that erased A up close. The table shows front-facing cards. See the [tilted views and one-texel control](method.md) for other ways to lose the drawing.

## What to change first

- **A transparent overlay.** Compare with a sorted, blended frame. If the style calls for opaque dots, save all three masks before depth rejection and [count the joint states](method.md#check-a-capture). Inspect the full silhouette and one important detail in motion.
- **A printed pattern on the object.** Follow one painted point through the pan. A [screen-space correction](address.md) preserved some moth pixels at all 87 tested poses, but flipped half the rear decisions on the artwork during horizontal motion.
- **Two models exchanging detail.** Where both cover the same intended solid surface, assign each sample to one model. [Cesium’s transition](https://cesium.com/blog/2022/10/20/smoother-lod-transitions-in-cesium-for-unreal/#complementary-dithering) uses complementary masks. Our [paired control](pairs.tsv) leaves no backing visible with this choice. Separate transparent sheets should let some through.

These are original single-sample software rasters. We did not measure a device, response time, visual comfort or recognition.

## Replay

From the repository root, run `python -B -S studies/print-screen/check.py`. Python 3.10+ checks eight tables and both illustrations offline. It writes no files. See the [initial plan](plan.md), [follow-up plan](address-plan.md) and [calculation](method.md).

Realism Lab contributors. Original writing, measured plates and drawing under [CC BY 4.0](../../ATTRIBUTION.md). [Code under MIT](../../LICENSE).
