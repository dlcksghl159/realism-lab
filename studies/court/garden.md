# Does a garden hide an attack?

A bright background, its reflection and the shade it casts can all change what sits next to a blade. Test them as separate switches. On this court their combined effect on the weak-edge statistic was larger than the sum of the two isolated changes.

## Four builds of the same frame

Keep the far mountains and their 8,044 conifers, terrace, hall, fighters, lens and light direction. Switch the 267 nearer rock masses, 20 foreground trees and 16,280 leafy sprays in two places. The first switch affects the main and reflected cameras. The second affects the static sun atlas. The two partial scenes are debugging controls. In one, a tree can cast a shadow without appearing in the scene.

Use the [396 matched views](edges.md) and compute the share of pairs below 0.08 on each visible blade, then average the frame fractions. Each row below uses the same four treatments specified before dressing the garden. The model is a diagnostic. Color also affects reflected radiance, glare and local contrast. The shadow switch includes self-shadow on the added objects.

| Finish | Neither | Scenery in both cameras | Shadows only | Both | Interaction in points |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ordinary | 26.90% | 28.75% | 27.56% | 31.55% | +2.14 |
| Focus | 35.81% | 35.40% | 36.13% | 37.29% | +1.57 |
| Split finish | 8.06% | 13.30% | 8.51% | 15.98% | +2.23 |
| Optional keyline | 0.063% | 0.051% | 0.016% | 0.008% | +0.005 |

For the last column subtract the two single-switch scores from the combined score, then add the baseline. This describes the response of a nonlinear screen statistic. It cannot tell us how much the player noticed or how much sunlight reached the trees.

With the ordinary blade, 248 frames got worse, 119 improved and 29 tied. On the reverse camera at 640 × 360 and tick 694, the increase reached 51.76 percentage points. In portrait on the same shoulder at tick 481 it fell 30.34 points. Visible coverage, solo area, pair counts and the 24 visibility flags matched across all four builds. Moving the camera to chase an occlusion would target the wrong cause in these comparisons.

**Keep the color and landmark.** Retain the high-visibility option and the separate windup cue. A prominent dark and light pair around a visible surface will naturally do well on the statistic it changes. Test the response with players before judging the effect on play.

## How the setting was built

- The far conifers use two crossed projections anchored on the actual triangle split of the slope. A bilinear height can miss the surface between opposite corners. [Billboard clouds](https://www.vrvis.at/en/publications/pdfs/PB-VRVis-2005-025.pdf#page=9) provide context on representing distant trees with multiple textured planes. These are independent, much simpler stands.
- The nearby bark uses a curved centerline, tilted limbs, short shoots and a cylindrical chart. A dominant stem carries the fan-shaped leaves. The branching maples have more spread. See Oregon State's descriptions of [ginkgo](https://landscapeplants.oregonstate.edu/plants/ginkgo-biloba) and [Japanese maple](https://landscapeplants.oregonstate.edu/plants/acer-palmatum) and Yale's note on [forked veins](https://naturewalk.yale.edu/trees/ginkgoaceae/ginkgo-biloba/ginkgo-41). [leaves.py](leaves.py) draws the masks and colors. [grove.py](grove.py) places and bends the sprays. The forms and leaf counts are artistic approximations. Some secondary twigs are implicit in the texture.
- Control broad movement by height and world position. Give the tip of each spray a second phase with vanishing weight at the attachment. [GPU Gems 3 on vegetation](https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis) separates stem and detail movement. Its [tree animation chapter](https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-6-gpu-generated-procedural-wind-animations-trees) discusses correlation between branches. The shadow atlas in this treatment is static. Large gusts reveal the offset. Clamp the bend or update the affected shadows if the camera moves close.
- A two-sided lighting term estimates transmission in the direction of the sun. [Epic's foliage model](https://dev.epicgames.com/documentation/unreal-engine/shading-models-in-unreal-engine?application_version=5.9) explains the role of transmission color. The [garden shader](../../web/court/garden.glsl) is a simple artistic response. Its values were not measured from leaves.
- [outcrops.py](outcrops.py) rounds intersecting support planes, cuts bands, and keeps each projection clear of the slab and crossings. The higher clusters have smaller fragments whose height is limited by footprint. A first attempt let narrow offshoots rise as high as the central rock, leaving isolated spikes.

## Recheck the record

Run `python -S studies/court/scenery.py` to compare the [four compressed tables](steel/) with the earlier stone scene. The baseline statistics match. One projected length differed by less than 0.00000001 pixel between the separate capture batches. The ordering within the original batch differs.

To capture again, use the build at 2e0bccb. After baking the other court assets run the following. The browser harness serves only the local bundle and generated assets through Playwright's route handler. This is an offline measurement once the inputs and dependencies are present.

```sh
python studies/court/leaves.py
python studies/court/outcrops.py --samples 28
python studies/court/grove.py --samples 24
node studies/court/press.mjs crag timber crown
node studies/court/edge-frames.mjs all grove-bare bare
node studies/court/edge-frames.mjs all grove-color color
node studies/court/edge-frames.mjs all grove-shadow shadow
node studies/court/edge-frames.mjs all grove-both both
python -S studies/court/edges.py grove-both --save grove-both
```

Repeat the last scoring command with each remaining label. The four new rows of results per pose are repeated measurements on the same choreography. They are not independent trials.
